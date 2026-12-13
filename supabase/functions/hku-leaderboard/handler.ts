import {
 isDeviceId,isDeviceSecret,normalizeNickname,parseLeaderboardEntry,parseLeaderboardPage,parseLeaderboardSubmission,
 type LeaderboardEntry,type LeaderboardSubmission,
} from '../../../src/game/leaderboard-contract-v82.ts';

export type LeaderboardBackendError='invalid-device'|'nickname-taken'|'nickname-locked'|'run-conflict'|'rate-limited'|'invalid-run'|'service-unavailable';
export interface LeaderboardBackendStore {
 register(input:{deviceId:string;secretHash:string;nickname:string;nameKey:string}):Promise<unknown>;
 global(offset:number,limit:number):Promise<unknown>;
 me(deviceId:string,secretHash:string):Promise<unknown>;
 submit(deviceId:string,secretHash:string,run:LeaderboardSubmission):Promise<unknown>;
}
export interface LeaderboardHandlerOptions {
 store:LeaderboardBackendStore;allowedOrigins:readonly string[];now?:()=>number;
 crypto?:Pick<Crypto,'subtle'>;
}
const object=(raw:unknown):raw is Record<string,unknown>=>!!raw&&typeof raw==='object'&&!Array.isArray(raw);
const integer=(value:unknown,min=0,max=Number.MAX_SAFE_INTEGER):value is number=>typeof value==='number'&&Number.isSafeInteger(value)&&value>=min&&value<=max;
const ERROR_STATUS:Record<LeaderboardBackendError,number>={
 'invalid-device':401,'nickname-taken':409,'nickname-locked':409,'run-conflict':409,
 'rate-limited':429,'invalid-run':400,'service-unavailable':503,
};
const BODY_LIMIT=16_384;

/** This handler is independent of Deno, so the actual HTTP boundary is tested
 * with Requests and an injected store. No database/admin credential is public. */
export function createLeaderboardHandler(options:LeaderboardHandlerOptions){
 const now=options.now??Date.now,cryptoApi=options.crypto??globalThis.crypto;
 const allowed=new Set(options.allowedOrigins.filter(value=>{try{return new URL(value).origin===value&&value!=='null'}catch{return false}}));
 const digest=async(secret:string)=>Array.from(new Uint8Array(await cryptoApi.subtle.digest('SHA-256',new TextEncoder().encode(secret)))).map(byte=>byte.toString(16).padStart(2,'0')).join('');
 return async function leaderboardHandler(request:Request):Promise<Response>{
  const origin=request.headers.get('Origin');
  const headers:Record<string,string>={'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Vary':'Origin'};
  if(origin&&allowed.has(origin))headers['Access-Control-Allow-Origin']=origin;
  const json=(body:unknown,status=200,extra:Record<string,string>={})=>new Response(JSON.stringify(body),{status,headers:{...headers,...extra}});
  const fail=(error:string,status=400)=>json({version:1,error},status,error==='rate-limited'?{'Retry-After':'1'}:{});
  if(origin&&!allowed.has(origin))return fail('origin-not-allowed',403);
  if(request.method==='OPTIONS'){
   if(!origin||!allowed.has(origin))return fail('origin-not-allowed',403);
   return new Response(null,{status:204,headers:{...headers,'Access-Control-Allow-Methods':'GET, POST, OPTIONS','Access-Control-Allow-Headers':'authorization, content-type, x-device-id','Access-Control-Max-Age':'600'}});
  }
  try{
   const url=new URL(request.url),marker='/hku-leaderboard',at=url.pathname.lastIndexOf(marker);
   const route=(at>=0?url.pathname.slice(at+marker.length):url.pathname).replace(/\/$/,'');
   if([...url.searchParams.keys()].some(key=>/secret|token|authorization|deviceid/i.test(key)))return fail('credentials-must-use-headers');
   if(route==='/global'){
    if(request.method!=='GET')return fail('method-not-allowed',405);
    const offsetText=url.searchParams.get('offset')??'0',limitText=url.searchParams.get('limit')??'25';
    if(!/^\d+$/.test(offsetText)||!/^\d+$/.test(limitText))return fail('invalid-pagination');
    const offset=Number(offsetText),limit=Number(limitText);
    if(!integer(offset,0,1_000_000_000)||!integer(limit,1,100))return fail('invalid-pagination');
    const raw=await options.store.global(offset,limit);
    if(object(raw)&&typeof raw.error==='string'&&Object.hasOwn(ERROR_STATUS,raw.error))return fail(raw.error,ERROR_STATUS[raw.error as LeaderboardBackendError]);
    if(!object(raw)||!Array.isArray(raw.entries)||raw.entries.length>limit||!integer(raw.total)||raw.offset!==offset||raw.limit!==limit)return fail('service-unavailable',503);
    const page=parseLeaderboardPage({version:1,entries:raw.entries,offset,limit,total:raw.total,hasMore:offset+raw.entries.length<raw.total,updatedAt:now()});
    if(!page)return fail('service-unavailable',503);
    return json({version:1,...page});
   }
   const readBody=async():Promise<Record<string,unknown>|null>=>{
    if(!/^application\/json(?:\s*;|$)/i.test(request.headers.get('Content-Type')||''))return null;
    const declared=request.headers.get('Content-Length');
    if(declared&&(!/^\d+$/.test(declared)||Number(declared)>BODY_LIMIT))return null;
    const reader=request.body?.getReader();if(!reader)return null;
    const chunks:Uint8Array[]=[];let size=0;
    while(true){const next=await reader.read();if(next.done)break;size+=next.value.byteLength;if(size>BODY_LIMIT){await reader.cancel();return null}chunks.push(next.value)}
    const buffer=new Uint8Array(size);let position=0;for(const chunk of chunks){buffer.set(chunk,position);position+=chunk.byteLength}
    try{const raw:unknown=JSON.parse(new TextDecoder().decode(buffer));return object(raw)?raw:null}catch{return null}
   };
   if(route==='/players'){
    if(request.method!=='POST')return fail('method-not-allowed',405);
    const body=await readBody(),name=normalizeNickname(body?.nickname);
    if(!body||body.version!==1||!isDeviceId(body.deviceId)||!isDeviceSecret(body.deviceSecret)||!name)return fail('invalid-profile');
    const raw=await options.store.register({deviceId:body.deviceId.toLowerCase(),secretHash:await digest(body.deviceSecret.toLowerCase()),...name});
    if(object(raw)&&typeof raw.error==='string'&&Object.hasOwn(ERROR_STATUS,raw.error))return fail(raw.error,ERROR_STATUS[raw.error as LeaderboardBackendError]);
    const player=object(raw)&&object(raw.player)?raw.player:null,parsedName=normalizeNickname(player?.nickname);
    if(!player||!isDeviceId(player.playerId)||!parsedName||parsedName.nickname!==player.nickname)return fail('service-unavailable',503);
    return json({version:1,player:{playerId:player.playerId,nickname:player.nickname}});
   }
   if(route!=='/me'&&route!=='/best')return fail('not-found',404);
   if(request.method!==(route==='/me'?'GET':'POST'))return fail('method-not-allowed',405);
   const deviceId=request.headers.get('X-Device-Id'),bearer=request.headers.get('Authorization')?.match(/^Bearer ([a-f0-9]{64})$/i)?.[1];
   if(!isDeviceId(deviceId)||!isDeviceSecret(bearer))return fail('invalid-device',401);
   const secretHash=await digest(bearer.toLowerCase());
   if(route==='/me'){
    const raw=await options.store.me(deviceId.toLowerCase(),secretHash);
    if(object(raw)&&typeof raw.error==='string'&&Object.hasOwn(ERROR_STATUS,raw.error))return fail(raw.error,ERROR_STATUS[raw.error as LeaderboardBackendError]);
    if(!object(raw)||!Object.hasOwn(raw,'entry'))return fail('service-unavailable',503);
    const entry=raw.entry===null?null:parseLeaderboardEntry(raw.entry);if(raw.entry!==null&&!entry)return fail('service-unavailable',503);
    return json({version:1,entry});
   }
   const body=await readBody(),run=body?.version===1?parseLeaderboardSubmission(body.run):null;
   if(!run||run.completedAt>now()+300_000)return fail('invalid-run');
   const raw=await options.store.submit(deviceId.toLowerCase(),secretHash,run);
   if(object(raw)&&typeof raw.error==='string'&&Object.hasOwn(ERROR_STATUS,raw.error))return fail(raw.error,ERROR_STATUS[raw.error as LeaderboardBackendError]);
   const entry=object(raw)?parseLeaderboardEntry(raw.entry):null;
   if(!object(raw)||raw.accepted!==true||typeof raw.improved!=='boolean'||!entry)return fail('service-unavailable',503);
   return json({version:1,accepted:true,improved:raw.improved,entry});
  }catch{
   // Deliberately omit upstream SQL, request bodies and tokens from responses.
   return fail('service-unavailable',503);
  }
 };
}

/** Only server-side callers receive this adapter. The new sb_secret key is an
 * apikey, not a user JWT; the legacy service-role JWT remains a fallback. */
export function createSupabaseLeaderboardStore(options:{supabaseUrl:string;serverKey:string;fetch?:typeof fetch;timeoutMs?:number}):LeaderboardBackendStore{
 const url=new URL(options.supabaseUrl);
 if(url.protocol!=='https:'||url.username||url.password||url.search||url.hash||url.pathname!=='/'&&url.pathname!=='')throw new Error('Invalid Supabase server URL');
 if(!options.serverKey)throw new Error('Missing server credential');
 const fetcher=options.fetch??fetch;
 const rpc=async(name:string,body:Record<string,unknown>)=>{
  const abort=new AbortController(),timer=setTimeout(()=>abort.abort(),options.timeoutMs??8000);
  try{
   const headers:Record<string,string>={'apikey':options.serverKey,'Content-Type':'application/json'};
   if(!options.serverKey.startsWith('sb_secret_'))headers.Authorization='Bearer '+options.serverKey;
   const response=await fetcher(new URL('/rest/v1/rpc/'+name,url),{method:'POST',headers,body:JSON.stringify(body),signal:abort.signal});
   if(!response.ok)return{error:'service-unavailable'};
   return await response.json() as unknown;
  }catch{return{error:'service-unavailable'}}finally{clearTimeout(timer)}
 };
 return{
  register:input=>rpc('hku_lb_register_player',{p_device_id:input.deviceId,p_secret_hash:input.secretHash,p_nickname:input.nickname,p_name_key:input.nameKey}),
  global:(offset,limit)=>rpc('hku_lb_global',{p_offset:offset,p_limit:limit}),
  me:(deviceId,secretHash)=>rpc('hku_lb_me',{p_device_id:deviceId,p_secret_hash:secretHash}),
  submit:(deviceId,secretHash,run)=>rpc('hku_lb_submit_best',{p_device_id:deviceId,p_secret_hash:secretHash,p_run:run}),
 };
}

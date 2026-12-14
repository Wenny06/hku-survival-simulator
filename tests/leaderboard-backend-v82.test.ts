import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createLeaderboardHandler,createSupabaseLeaderboardStore,type LeaderboardBackendStore} from '../supabase/functions/hku-leaderboard/handler.ts';
import {LEADERBOARD_CHAPTERS,leaderboardRunCompare,type LeaderboardEntry,type LeaderboardSubmission} from '../src/game/leaderboard-contract-v82.ts';
import {calculateRunRating,normalizeChapterRating107} from '../src/game/run-rating-v87.ts';

const ORIGIN='https://example.github.io',API='https://example.supabase.co/functions/v1/hku-leaderboard',NOW=1_797_163_200_000;
const secret='ab'.repeat(32),otherSecret='cd'.repeat(32);
const device=(n:number)=>`12345678-1234-4234-8234-${String(n).padStart(12,'0')}`;
const publicId=(n:number)=>`abcdefab-abcd-4abc-8abc-${String(n).padStart(12,'0')}`;
const submission=(id='run-1',stars=4,score=80,extra:Partial<LeaderboardSubmission>={}):LeaderboardSubmission=>{
 const run:LeaderboardSubmission={runId:id,studentId:'M01',skillId:'shield',routeId:'admiralty',bossDifficulty:'standard',stars,score,completedAt:NOW-1000,gameVersion:'8.2',chapters:Object.fromEntries(LEADERBOARD_CHAPTERS.map(chapter=>[chapter,{stars,score,mode:'standard'}])) as LeaderboardSubmission['chapters'],kind:'standard',assistedChapters:[],skippedChapters:[],...extra};
 if(run.bossDifficulty==='hell'){
  const boss=normalizeChapterRating107('boss',run.chapters.boss,false,'hell');run.chapters={...run.chapters,boss:{stars:boss.stars,score:boss.score,baseStars:boss.baseStars,baseScore:boss.baseScore,mode:'standard'}};
  const rating=calculateRunRating(run.chapters,'hell');run.stars=rating.stars;run.score=rating.score;
 }
 return run;
};
type Player={playerId:string;deviceId:string;secretHash:string;nickname:string;nameKey:string};
class MemoryStore implements LeaderboardBackendStore{
 players=new Map<string,Player>();best=new Map<string,LeaderboardSubmission>();runs=new Map<string,LeaderboardSubmission>();registers:unknown[]=[];
 entry(player:Player):LeaderboardEntry|null{return this.ranked().find(entry=>entry.playerId===player.playerId)||null}
 ranked(){
  const rows=[...this.best].map(([id,run])=>({player:[...this.players.values()].find(player=>player.playerId===id)!,run})).sort((a,b)=>leaderboardRunCompare(a.run,b.run)||a.player.playerId.localeCompare(b.player.playerId));
  return rows.map(({player,run},index)=>({rank:rows.findIndex(item=>item.run.stars===run.stars&&item.run.score===run.score)+1,playerId:player.playerId,nickname:player.nickname,run:{runId:run.runId,studentId:run.studentId,skillId:run.skillId,routeId:run.routeId,bossDifficulty:run.bossDifficulty,stars:run.stars,score:run.score,completedAt:run.completedAt,gameVersion:run.gameVersion}}));
 }
 async register(input:{deviceId:string;secretHash:string;nickname:string;nameKey:string}){
  this.registers.push(structuredClone(input));let player=this.players.get(input.deviceId);
  if(player){if(player.secretHash!==input.secretHash)return{error:'invalid-device'};return{version:1,player:{playerId:player.playerId,nickname:player.nickname}}}
  if([...this.players.values()].some(player=>player.nameKey===input.nameKey))return{error:'nickname-taken'};
  player={...input,playerId:publicId(this.players.size+1)};this.players.set(input.deviceId,player);
  return{version:1,player:{playerId:player.playerId,nickname:player.nickname}};
 }
 async global(offset:number,limit:number){const all=this.ranked();return{version:1,entries:all.slice(offset,offset+limit),offset,limit,total:all.length}}
 auth(id:string,hash:string){const player=this.players.get(id);return player?.secretHash===hash?player:null}
 async me(id:string,hash:string){const player=this.auth(id,hash);return player?{version:1,entry:this.entry(player)}:{error:'invalid-device'}}
 async submit(id:string,hash:string,run:LeaderboardSubmission){
  const player=this.auth(id,hash);if(!player)return{error:'invalid-device'};
  const key=player.playerId+':'+run.runId,prior=this.runs.get(key);
  if(prior&&JSON.stringify(prior)!==JSON.stringify(run))return{error:'run-conflict'};
  const old=this.best.get(player.playerId),improved=!prior&&(!old||run.stars>old.stars||run.stars===old.stars&&run.score>old.score);
  this.runs.set(key,structuredClone(run));if(improved)this.best.set(player.playerId,structuredClone(run));
  return{version:1,accepted:true,improved,entry:this.entry(player)};
 }
}
const setup=(store:LeaderboardBackendStore=new MemoryStore())=>({store,handler:createLeaderboardHandler({store,allowedOrigins:[ORIGIN],now:()=>NOW})});
const request=(path:string,options:{body?:unknown;method?:string;id?:string;token?:string;origin?:string|null;headers?:Record<string,string>}={})=>new Request(API+path,{
 method:options.method??(options.body===undefined?'GET':'POST'),
 headers:{...(options.origin===null?{}:{Origin:options.origin??ORIGIN}),...(options.body===undefined?{}:{'Content-Type':'application/json'}),...(options.id?{'X-Device-Id':options.id,Authorization:'Bearer '+(options.token??secret)}:{}),...options.headers},
 ...(options.body===undefined?{}:{body:JSON.stringify(options.body)}),
});
const register=async(handler:(request:Request)=>Promise<Response>,n=1,nickname='Player '+n)=>{
 const response=await handler(request('/players',{body:{version:1,deviceId:device(n),deviceSecret:secret,nickname}}));assert.equal(response.status,200);return response.json();
};

test('registration normalizes a nickname, hashes the secret, and binds one canonical alias to a device',async()=>{
 const store=new MemoryStore(),{handler}=setup(store);
 const first=await register(handler,1,'  Ｐlayer　One  ');assert.equal(first.player.nickname,'Player One');
 const stored=store.players.get(device(1))!;assert.equal(stored.nickname,'Player One');assert.equal(stored.nameKey,'player one');assert.match(stored.secretHash,/^[a-f0-9]{64}$/);assert.notEqual(stored.secretHash,secret);
 const retry=await register(handler,1,'Changed Alias');assert.deepEqual(retry,first);assert.equal(store.players.size,1);
 assert.equal((await handler(request('/players',{body:{version:1,deviceId:device(1),deviceSecret:otherSecret,nickname:'Player One'}}))).status,401);
 assert.equal((await handler(request('/players',{body:{version:1,deviceId:device(2),deviceSecret:secret,nickname:'player one'}}))).status,409);
 assert.doesNotMatch(JSON.stringify(first),/secret|deviceId|nameKey/);
});

test('write and personal endpoints reject missing, wrong, query-string or malformed device credentials',async()=>{
 const {handler}=setup();await register(handler);
 for(const req of [request('/me'),request('/best',{body:{version:1,run:submission()}}),request('/me',{id:device(1),token:otherSecret}),request('/me',{id:'not-a-device'}),request('/me?deviceSecret='+secret,{id:device(1)})]){
  const response=await handler(req);assert.ok([400,401].includes(response.status));assert.doesNotMatch(await response.text(),new RegExp(secret));
 }
 assert.deepEqual(await (await handler(request('/me',{id:device(1)}))).json(),{version:1,entry:null});
});

test('global best spans characters, skills and maps while retaining exactly one current entry per device',async()=>{
 const {handler}=setup();await register(handler);
 const post=(run:LeaderboardSubmission)=>handler(request('/best',{id:device(1),body:{version:1,run}}));
 let response=await post(submission());assert.equal(response.status,200);assert.equal((await response.json()).improved,true);
 const better=submission('run-2',5,89,{studentId:'U10',skillId:'ant',routeId:'hku',bossDifficulty:'hell',score:95});
 response=await post(better);const changed=await response.json();assert.equal(changed.improved,true);assert.equal(changed.entry.run.studentId,'U10');assert.equal(changed.entry.run.skillId,'ant');assert.equal(changed.entry.run.routeId,'hku');
 assert.equal((await (await post(submission('run-3',4,85))).json()).improved,false);
 assert.equal((await (await post(better)).json()).improved,false);
 const page=await (await handler(request('/global'))).json();assert.equal(page.total,1);assert.equal(page.entries.length,1);assert.equal(page.entries[0].run.runId,'run-2');assert.equal(page.entries[0].run.stars,5);assert.equal(page.entries[0].run.score,100);
 const me=await (await handler(request('/me',{id:device(1)}))).json();assert.deepEqual(me.entry,page.entries[0]);
});

test('reusing an accepted run ID with a different valid snapshot is a conflict, not a score edit',async()=>{
 const {handler}=setup();await register(handler);
 await handler(request('/best',{id:device(1),body:{version:1,run:submission()}}));
 const changed=submission('run-1',5,100,{studentId:'U08',skillId:'cannon'});
 const response=await handler(request('/best',{id:device(1),body:{version:1,run:changed}}));assert.equal(response.status,409);assert.equal((await response.json()).error,'run-conflict');
 const me=await (await handler(request('/me',{id:device(1)}))).json();assert.equal(me.entry.run.score,80);
});

test('global pagination covers all players and competition ties do not expose private identity or credentials',async()=>{
 const store=new MemoryStore(),{handler}=setup(store);
 for(let n=1;n<=28;n++){await register(handler,n);const stars=n<=2?5:4,score=n<=2?95:80;await handler(request('/best',{id:device(n),body:{version:1,run:submission('run-'+n,stars,score,{completedAt:NOW-100_000+n})}}));}
 const first=await (await handler(request('/global?offset=0&limit=25'))).json();assert.equal(first.total,28);assert.equal(first.entries.length,25);assert.equal(first.hasMore,true);assert.deepEqual(first.entries.slice(0,3).map((entry:LeaderboardEntry)=>entry.rank),[1,1,3]);
 const last=await (await handler(request('/global?offset=25&limit=25'))).json();assert.equal(last.entries.length,3);assert.equal(last.hasMore,false);assert.equal(new Set([...first.entries,...last.entries].map(entry=>entry.playerId)).size,28);
 assert.doesNotMatch(JSON.stringify(first),/deviceId|secretHash|nameKey|chapters|assistedChapters/);assert.doesNotMatch(JSON.stringify(first),new RegExp(secret));
 for(const query of ['?offset=-1','?limit=0','?limit=101','?offset=1.5','?limit=hello'])assert.equal((await handler(request('/global'+query))).status,400);
});

test('only complete claims with canonical chapter scores and matching final modes can be submitted',async()=>{
 const {handler}=setup();await register(handler);
 const invalid:unknown[]=[{...submission(),stars:4.9},{...submission(),score:99},{...submission(),kind:'assisted'},{...submission(),assistedChapters:['boss']},{...submission(),skippedChapters:['runner']},{...submission(),chapters:{alarm:{stars:4,score:80,mode:'standard'}}},{...submission(),skillId:'fake-shield'},{...submission(),studentId:'diy-unknown'},{...submission(),completedAt:NOW+300_001},null];
 for(const run of invalid){const response=await handler(request('/best',{id:device(1),body:{version:1,run}}));assert.equal(response.status,400,JSON.stringify(run));}
 const legacy=submission('legacy-known-result',4,80,{skillId:null});assert.equal((await handler(request('/best',{id:device(1),body:{version:1,run:legacy}}))).status,200);
 const me=await (await handler(request('/me',{id:device(1)}))).json();assert.equal(me.entry.run.skillId,null);
});

test('CORS permits only configured origins and handles preflight without wildcard credentials',async()=>{
 const {handler}=setup();
 let response=await handler(request('/global',{method:'OPTIONS'}));assert.equal(response.status,204);assert.equal(response.headers.get('Access-Control-Allow-Origin'),ORIGIN);assert.match(response.headers.get('Access-Control-Allow-Headers')! ,/x-device-id/);assert.equal(response.headers.get('Access-Control-Allow-Credentials'),null);
 response=await handler(request('/global',{origin:'https://untrusted.example'}));assert.equal(response.status,403);assert.equal(response.headers.get('Access-Control-Allow-Origin'),null);
 response=await handler(request('/players',{origin:'https://untrusted.example',body:{version:1,deviceId:device(1),deviceSecret:secret,nickname:'Player One'}}));assert.equal(response.status,403);
 assert.equal((await handler(request('/global',{method:'OPTIONS',origin:null}))).status,403);
 assert.equal((await handler(request('/global',{origin:null}))).status,200);
});

test('HTTP validation bounds request size and methods before the store receives data',async()=>{
 const store=new MemoryStore(),{handler}=setup(store);
 assert.equal((await handler(request('/players',{method:'GET'}))).status,405);
 assert.equal((await handler(request('/global',{body:{}}))).status,405);
 assert.equal((await handler(request('/unknown'))).status,404);
 assert.equal((await handler(request('/players',{body:{version:1,nickname:'x'.repeat(20_000)}}))).status,400);
 assert.equal((await handler(new Request(API+'/players',{method:'POST',headers:{Origin:ORIGIN,'Content-Type':'text/plain'},body:'{}'}))).status,400);
 assert.equal((await handler(new Request(API+'/players',{method:'POST',headers:{Origin:ORIGIN,'Content-Type':'application/json'},body:'{broken'}))).status,400);
 assert.equal(store.registers.length,0);
});

test('server or database failures expose a stable error without internal SQL, URL or credentials',async()=>{
 const base=new MemoryStore(),broken={...base,register:async()=>{throw new Error('database password '+secret)},global:async()=>{throw new Error('SQL failure')},me:base.me.bind(base),submit:base.submit.bind(base)};
 const {handler}=setup(broken);
 for(const req of [request('/global'),request('/players',{body:{version:1,deviceId:device(1),deviceSecret:secret,nickname:'Player One'}})]){
  const response=await handler(req);assert.equal(response.status,503);assert.deepEqual(await response.json(),{version:1,error:'service-unavailable'});
 }
 const limited={...broken,submit:async()=>({error:'rate-limited'})};const handler2=createLeaderboardHandler({store:limited,allowedOrigins:[ORIGIN],now:()=>NOW});
 const response=await handler2(request('/best',{id:device(1),body:{version:1,run:submission()}}));assert.equal(response.status,429);assert.equal(response.headers.get('Retry-After'),'1');
});

test('the REST adapter keeps the privileged key on the server and sends opaque secret keys as apikeys',async()=>{
 const calls:Array<{url:string;options:RequestInit}>=[],serverKey='sb_secret_server-only-test';
 const store=createSupabaseLeaderboardStore({supabaseUrl:'https://example.supabase.co',serverKey,fetch:async(input,options)=>{calls.push({url:String(input),options:options!});return Response.json({ok:true})}});
 await store.register({deviceId:device(1),secretHash:'12'.repeat(32),nickname:'Player One',nameKey:'player one'});await store.global(25,25);await store.me(device(1),'12'.repeat(32));await store.submit(device(1),'12'.repeat(32),submission());
 assert.equal(calls.length,4);assert.deepEqual(calls.map(call=>new URL(call.url).pathname),['/rest/v1/rpc/hku_lb_register_player','/rest/v1/rpc/hku_lb_global','/rest/v1/rpc/hku_lb_me','/rest/v1/rpc/hku_lb_submit_best']);
 for(const call of calls){const headers=call.options.headers as Record<string,string>;assert.equal(headers.apikey,serverKey);assert.equal(headers.Authorization,undefined);assert.doesNotMatch(call.url,/secret|deviceId/);assert.ok(call.options.signal)}
 assert.throws(()=>createSupabaseLeaderboardStore({supabaseUrl:'http://insecure.example',serverKey}));
 assert.throws(()=>createSupabaseLeaderboardStore({supabaseUrl:'https://example.supabase.co?key=unsafe',serverKey}));
 const failing=createSupabaseLeaderboardStore({supabaseUrl:'https://example.supabase.co',serverKey,fetch:async()=>new Response('private database failure',{status:500})});assert.deepEqual(await failing.global(0,25),{error:'service-unavailable'});
});

test('migration access guards keep tables and RPCs inaccessible to anonymous and ordinary signed-in clients',()=>{
 const sql=readFileSync(new URL('../supabase/migrations/202612130001_hku_leaderboard.sql',import.meta.url),'utf8');
 for(const table of ['players','submissions','best'])assert.ok(sql.includes(`alter table public.hku_lb_${table} enable row level security;`));
 assert.match(sql,/revoke all on public\.hku_lb_players,public\.hku_lb_submissions,public\.hku_lb_best from public,anon,authenticated/);
 for(const name of ['register_player','global','me','submit_best'])assert.ok(sql.includes('revoke all on function public.hku_lb_'+name));
 assert.match(sql,/rank\(\) over \(order by b\.stars_tenths desc,b\.score desc\)/);assert.match(sql,/where device_id=p_device_id for update/);assert.match(sql,/v_old\.payload<>p_run/);
});

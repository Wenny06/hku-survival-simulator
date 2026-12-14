import {parseRunRecord,compareRunRecords,type RunRecord} from './run-records-v67.ts';
import type {ProgressStorage} from './device-progress.ts';
import {LEADERBOARD_CHAPTERS,normalizeNickname,isDeviceId,isDeviceSecret,isPlayerId,parseLeaderboardRun,parseLeaderboardEntry,parseLeaderboardPage,parseLeaderboardSubmission,leaderboardRunCompare,type LeaderboardRun,type LeaderboardSubmission,type LeaderboardEntry,type LeaderboardPage} from './leaderboard-contract-v82.ts';
export type {LeaderboardRun,LeaderboardSubmission,LeaderboardEntry,LeaderboardPage} from './leaderboard-contract-v82.ts';

export const LEADERBOARD_PROFILE_KEY='hku-leaderboard-profile-v82';
export interface LeaderboardPersonalEntry{rank:number;run:LeaderboardRun;recordId:string}
export type LeaderboardStatus='unconfigured'|'idle'|'busy'|'ready'|'error';
export interface LeaderboardSnapshot{
 profile:{nickname:string|null;registered:boolean;playerId:string|null;persistent:boolean};configured:boolean;status:LeaderboardStatus;error:string|null;
 personal:LeaderboardPersonalEntry[];global:LeaderboardPage|null;me:LeaderboardEntry|null;syncing:boolean;syncError?:string|null;
}
export interface LeaderboardClientOptions{
 storage:ProgressStorage|null;baseURL?:string;fetch?:typeof fetch;timeoutMs?:number;onChange?:()=>void;
 crypto?:Pick<Crypto,'getRandomValues'>;
}
interface DeviceProfile{version:1;deviceId:string;deviceSecret:string;nickname:string|null;registered:boolean;playerId:string|null}
type RequestSlot='register'|'global'|'me'|'sync';
type JsonResult={ok:true;data:unknown}|{ok:false;error:string;retryable:boolean};
const object=(value:unknown):value is Record<string,unknown>=>!!value&&typeof value==='object'&&!Array.isArray(value);
const clone=<T>(value:T):T=>structuredClone(value);
function asRun(record:RunRecord):LeaderboardRun|null{
 return parseLeaderboardRun({runId:record.id,studentId:record.studentId,skillId:record.loadout?.skill??null,routeId:record.routeId,bossDifficulty:record.bossDifficulty??record.report.bossDifficulty??'standard',stars:record.overall.stars,score:record.overall.score,completedAt:record.completedAt,gameVersion:record.gameVersion});
}
function eligible(records:readonly unknown[]):RunRecord[]{return records.map(parseRunRecord).filter((record):record is RunRecord=>!!record&&record.eligible).sort(compareRunRecords);}
function asSubmission(record:RunRecord):LeaderboardSubmission|null{
 const run=asRun(record);if(!run)return null;
 const chapters=Object.fromEntries(LEADERBOARD_CHAPTERS.map(chapter=>{const grade=record.report.chapterGrades[chapter]!;return[chapter,{stars:grade.stars,score:grade.score,mode:record.rescueModes[chapter],...(grade.baseStars!==undefined&&grade.baseScore!==undefined?{baseStars:grade.baseStars,baseScore:grade.baseScore}:{})}]}));
 return parseLeaderboardSubmission({...run,chapters,kind:record.kind,assistedChapters:record.assistedChapters,skippedChapters:[]});
}
export function personalTop10(records:readonly unknown[]):LeaderboardPersonalEntry[]{
 const entries:LeaderboardPersonalEntry[]=[];
 for(const record of eligible(records)){const submission=asSubmission(record);if(submission){const {chapters,kind,assistedChapters,skippedChapters,...run}=submission;entries.push({rank:entries.length+1,run,recordId:record.id});}if(entries.length===10)break;}
 return entries;
}
/** Only actual complete, unskipped records with consistent adjusted chapter totals
 * can be submitted. Old records retain an unknown skill as null. */
export function bestLeaderboardSubmission(records:readonly unknown[]):LeaderboardSubmission|null{
 for(const record of eligible(records)){
  const submission=asSubmission(record);if(submission)return submission;
 }
 return null;
}
function parseProfile(raw:string|null):DeviceProfile|null{
 try{const value:unknown=raw?JSON.parse(raw):null;if(!object(value)||value.version!==1||!isDeviceId(value.deviceId)||!isDeviceSecret(value.deviceSecret)||typeof value.registered!=='boolean')return null;
  const name=value.nickname===null?null:normalizeNickname(value.nickname);if(value.nickname!==null&&(!name||name.nickname!==value.nickname))return null;
  if(value.registered&&(!name||!isPlayerId(value.playerId)))return null;
  return{version:1,deviceId:value.deviceId,deviceSecret:value.deviceSecret,nickname:name?.nickname??null,registered:value.registered,playerId:value.registered?value.playerId as string:null};
 }catch{return null;}
}
function newProfile(crypto:Pick<Crypto,'getRandomValues'>|undefined):DeviceProfile|null{
 if(!crypto)return null;
 try{const bytes=crypto.getRandomValues(new Uint8Array(48));bytes[6]=(bytes[6]&15)|64;bytes[8]=(bytes[8]&63)|128;const hex=(part:Uint8Array)=>[...part].map(value=>value.toString(16).padStart(2,'0')).join(''),uuid=hex(bytes.slice(0,16));
  return{version:1,deviceId:`${uuid.slice(0,8)}-${uuid.slice(8,12)}-${uuid.slice(12,16)}-${uuid.slice(16,20)}-${uuid.slice(20)}`,deviceSecret:hex(bytes.slice(16)),nickname:null,registered:false,playerId:null};
 }catch{return null;}
}
function apiURL(raw:string|undefined):string|null{
 if(!raw?.trim())return null;
 try{const url=new URL(raw.trim());if(url.protocol!=='https:'&&!(url.protocol==='http:'&&['localhost','127.0.0.1','[::1]'].includes(url.hostname))||url.username||url.password||url.search||url.hash)return null;return url.href.replace(/\/+$/,'');}catch{return null;}
}
function errorCode(data:unknown,status:number):string{
 let code:unknown;if(object(data))code=typeof data.error==='string'?data.error:object(data.error)?data.error.code:data.code;
 const normalized=typeof code==='string'?code.toLowerCase().replaceAll('_','-'):'';
 if(['nickname-taken','name-taken'].includes(normalized))return'nickname-taken';
 if(['nickname-locked','already-registered'].includes(normalized))return'nickname-locked';
 if(['invalid-nickname','nickname-invalid'].includes(normalized))return'nickname-invalid';
 if(['run-conflict','rate-limited','invalid-run','service-unavailable','invalid-profile'].includes(normalized))return normalized;
 if(status===401||status===403)return'unauthorized';
 if(status===409)return'nickname-taken';
 return status>=500?'server':'bad-response';
}

/** Anonymous browser identity is random, persisted once and never exposed by
 * snapshot(), URLs, errors or callbacks. This adapter is inert without a URL. */
export class LeaderboardClient{
 private profile:DeviceProfile|null=null;private persistent=false;private storage:ProgressStorage|null;
 private baseURL:string|null;private transport:typeof fetch|undefined;private timeoutMs:number;private onChange:()=>void;
 private personal:LeaderboardPersonalEntry[]=[];private best:LeaderboardSubmission|null=null;private global:LeaderboardPage|null=null;private me:LeaderboardEntry|null=null;
 private status:LeaderboardStatus;private error:string|null=null;private syncError:string|null=null;private syncing=false;private disposed=false;
 private requests=new Map<RequestSlot,{controller:AbortController;token:number}>();private serial=0;private identityRevision=0;
 private syncPromise:Promise<boolean>|null=null;private registerPromise:Promise<boolean>|null=null;private acknowledged:string|null=null;
 constructor(options:LeaderboardClientOptions){
  this.storage=options.storage;this.baseURL=apiURL(options.baseURL);this.transport=options.fetch??globalThis.fetch?.bind(globalThis);this.timeoutMs=Math.max(1,Math.min(60000,options.timeoutMs??8000));this.onChange=options.onChange??(()=>{});this.status=this.baseURL?'idle':'unconfigured';
  const crypto=options.crypto??globalThis.crypto;
  if(this.storage)try{this.profile=parseProfile(this.storage.getItem(LEADERBOARD_PROFILE_KEY));if(!this.profile){this.profile=newProfile(crypto);if(this.profile)this.storage.setItem(LEADERBOARD_PROFILE_KEY,JSON.stringify(this.profile));}const saved=parseProfile(this.storage.getItem(LEADERBOARD_PROFILE_KEY));if(saved){this.profile=saved;this.persistent=true;}}catch{this.persistent=false;}
 }
 snapshot():LeaderboardSnapshot{return clone({profile:{nickname:this.profile?.nickname??null,registered:!!this.profile?.registered,playerId:this.profile?.playerId??null,persistent:this.persistent},configured:!!this.baseURL,status:this.status,error:this.error,personal:this.personal,global:this.global,me:this.me,syncing:this.syncing,syncError:this.syncError});}
 private changed(){if(!this.disposed)this.onChange();}
 private fail(code:string){this.error=code;this.status=this.baseURL?'error':'unconfigured';this.changed();return false;}
 reloadProfile(){
  if(!this.storage){this.persistent=false;return;}
  try{const saved=parseProfile(this.storage.getItem(LEADERBOARD_PROFILE_KEY));if(!saved){this.persistent=false;return;}
   const different=this.profile?.deviceId!==saved.deviceId||this.profile?.deviceSecret!==saved.deviceSecret;
   if(different){this.identityRevision++;for(const {controller}of this.requests.values())controller.abort();this.requests.clear();this.me=null;this.acknowledged=null;this.syncError=null;}
   this.profile=saved;this.persistent=true;
  }catch{this.persistent=false;}
 }
 refreshRecords(records:readonly unknown[]){this.reloadProfile();this.personal=personalTop10(records);this.best=bestLeaderboardSubmission(records);if(!this.best)this.syncError=null;this.changed();}
 setNickname(raw:unknown):boolean{
  if(this.disposed)return false;this.reloadProfile();const normalized=normalizeNickname(raw);if(!normalized)return this.fail('nickname-invalid');
  if(this.registerPromise)return this.fail('busy');
  if(this.profile?.registered&&this.profile.nickname!==normalized.nickname)return this.fail('nickname-locked');
  if(!this.profile||!this.persistent||!this.storage)return this.fail('storage-unavailable');
  const expected=this.profile;
  try{const current=parseProfile(this.storage.getItem(LEADERBOARD_PROFILE_KEY));if(!current||current.deviceId!==expected.deviceId||current.deviceSecret!==expected.deviceSecret){this.reloadProfile();return this.fail('storage-unavailable');}if(current.registered&&current.nickname!==normalized.nickname){this.profile=current;return this.fail('nickname-locked');}const next={...current,nickname:normalized.nickname};this.storage.setItem(LEADERBOARD_PROFILE_KEY,JSON.stringify(next));const saved=parseProfile(this.storage.getItem(LEADERBOARD_PROFILE_KEY));if(!saved||saved.nickname!==next.nickname||saved.deviceId!==next.deviceId||saved.deviceSecret!==next.deviceSecret||saved.registered!==next.registered||saved.playerId!==next.playerId)throw Error();this.profile=saved;this.error=null;this.status=this.baseURL?'idle':'unconfigured';this.changed();return true;}catch{this.persistent=false;return this.fail('storage-unavailable');}
 }
 private available(requireRegistered=false){
  this.reloadProfile();if(this.disposed)return false;if(!this.baseURL){this.status='unconfigured';this.error=null;this.changed();return false;}
  if(!this.profile||!this.persistent)return this.fail('storage-unavailable');
  if(requireRegistered&&!this.profile.registered)return false;
  return true;
 }
 private start(slot:RequestSlot){this.requests.get(slot)?.controller.abort();const request={controller:new AbortController(),token:++this.serial};this.requests.set(slot,request);return request;}
 private current(slot:RequestSlot,token:number,revision:number){return !this.disposed&&this.requests.get(slot)?.token===token&&revision===this.identityRevision;}
 private async request(path:string,init:RequestInit,controller:AbortController,retry=true):Promise<JsonResult>{
  if(!this.baseURL||!this.transport)return{ok:false,error:'network',retryable:true};
  for(let attempt=0;attempt<(retry?2:1);attempt++){
   if(controller.signal.aborted)return{ok:false,error:'aborted',retryable:false};
   const local=new AbortController();let timeout=false;const abort=()=>local.abort();controller.signal.addEventListener('abort',abort,{once:true});const timer=setTimeout(()=>{timeout=true;local.abort();},this.timeoutMs);
   let result:JsonResult;
   try{const response=await this.transport(this.baseURL+path,{...init,credentials:'omit',cache:'no-store',signal:local.signal});let data:unknown;try{data=await response.json();}catch{return{ok:false,error:'bad-response',retryable:false};}result=response.ok?{ok:true,data}:{ok:false,error:errorCode(data,response.status),retryable:response.status>=500};}
   catch{result={ok:false,error:controller.signal.aborted?'aborted':timeout?'timeout':'network',retryable:!controller.signal.aborted};}
   finally{clearTimeout(timer);controller.signal.removeEventListener('abort',abort);}
   if(result.ok||!result.retryable||attempt+1===(retry?2:1))return result;
  }
  return{ok:false,error:'network',retryable:true};
 }
 register():Promise<boolean>{
  if(this.registerPromise)return this.registerPromise;if(!this.available())return Promise.resolve(false);
  if(this.profile!.registered)return Promise.resolve(true);if(!this.profile!.nickname)return Promise.resolve(this.fail('nickname-invalid'));
  const profile={...this.profile!},revision=this.identityRevision,request=this.start('register');this.status='busy';this.error=null;this.changed();
  this.registerPromise=(async()=>{
   const result=await this.request('/players',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({version:1,deviceId:profile.deviceId,deviceSecret:profile.deviceSecret,nickname:profile.nickname})},request.controller);
   if(!this.current('register',request.token,revision))return false;if(!result.ok)return this.fail(result.error);
   const data=result.data,name=object(data)&&object(data.player)?normalizeNickname(data.player.nickname):null;
   if(!object(data)||data.version!==1||!object(data.player)||!isPlayerId(data.player.playerId)||!name||name.nickname!==data.player.nickname)return this.fail('bad-response');
   const confirmed:DeviceProfile={...profile,nickname:name.nickname,registered:true,playerId:data.player.playerId};
   try{const current=this.storage?parseProfile(this.storage.getItem(LEADERBOARD_PROFILE_KEY)):null;if(!current||current.deviceId!==profile.deviceId||current.deviceSecret!==profile.deviceSecret)return this.fail('storage-unavailable');this.storage!.setItem(LEADERBOARD_PROFILE_KEY,JSON.stringify(confirmed));const saved=parseProfile(this.storage!.getItem(LEADERBOARD_PROFILE_KEY));if(!saved||!saved.registered||saved.playerId!==confirmed.playerId)throw Error();this.profile=saved;this.persistent=true;}catch{this.persistent=false;return this.fail('storage-unavailable');}
   this.status='ready';this.error=null;this.changed();return true;
  })().finally(()=>{this.registerPromise=null;});return this.registerPromise;
 }
 private authHeaders(){return{'Content-Type':'application/json','X-Device-Id':this.profile!.deviceId,Authorization:'Bearer '+this.profile!.deviceSecret};}
 async loadGlobal(offset=0,limit=25):Promise<boolean>{
  if(this.disposed)return false;if(!this.baseURL){this.status='unconfigured';this.changed();return false;}
  if(!Number.isInteger(offset)||offset<0||offset>1e9||!Number.isInteger(limit)||limit<1||limit>100)return this.fail('bad-response');
  const revision=this.identityRevision,request=this.start('global');this.status='busy';this.error=null;this.changed();const result=await this.request(`/global?offset=${offset}&limit=${limit}`,{method:'GET'},request.controller);
  if(!this.current('global',request.token,revision))return false;if(!result.ok)return this.fail(result.error);const page=parseLeaderboardPage(result.data);if(!page||page.offset!==offset||page.limit!==limit)return this.fail('bad-response');
  this.global=page;this.status='ready';this.error=null;this.changed();return true;
 }
 async loadMe():Promise<boolean>{
  if(!this.available(true))return false;const revision=this.identityRevision,playerId=this.profile!.playerId,request=this.start('me');const result=await this.request('/me',{method:'GET',headers:this.authHeaders()},request.controller);
  if(!this.current('me',request.token,revision))return false;if(!result.ok)return this.fail(result.error);const data=result.data,entry=object(data)&&data.entry===null?null:object(data)?parseLeaderboardEntry(data.entry):null;
  if(!object(data)||data.version!==1||data.entry!==null&&!entry||entry&&entry.playerId!==playerId)return this.fail('bad-response');this.me=entry;if(entry&&this.best&&leaderboardRunCompare(this.best,entry.run)>=0)this.syncError=null;this.error=null;this.status='ready';this.changed();return true;
 }
 syncBest():Promise<boolean>{
  if(this.syncPromise)return this.syncPromise;if(!this.available(true)||!this.best)return Promise.resolve(false);
  const signature=(run:LeaderboardSubmission)=>JSON.stringify(run);
  if(this.acknowledged===signature(this.best)||this.me&&leaderboardRunCompare(this.best,this.me.run)>=0){if(this.syncError){this.syncError=null;this.changed();}return Promise.resolve(true);}
  this.syncing=true;this.error=null;this.changed();
  this.syncPromise=(async()=>{
   for(let n=0;n<8;n++){
    const candidate=this.best;if(!candidate)return true;const sent=signature(candidate),revision=this.identityRevision,playerId=this.profile!.playerId,request=this.start('sync');
    const result=await this.request('/best',{method:'POST',headers:this.authHeaders(),body:JSON.stringify({version:1,run:candidate})},request.controller);
    if(!this.current('sync',request.token,revision))return false;if(!result.ok){this.syncError=result.error;return this.fail(result.error);}const data=result.data,entry=object(data)?parseLeaderboardEntry(data.entry):null;
    if(!object(data)||data.version!==1||data.accepted!==true||typeof data.improved!=='boolean'||!entry||entry.playerId!==playerId){this.syncError='bad-response';return this.fail('bad-response');}
    this.me=entry;this.acknowledged=sent;this.status='ready';this.error=null;this.syncError=null;this.changed();
    if(!this.best||signature(this.best)===sent||leaderboardRunCompare(this.best,entry.run)>=0)return true;
   }
   return true;
  })().finally(()=>{this.syncPromise=null;this.syncing=false;this.changed();});return this.syncPromise;
 }
 dispose(){this.disposed=true;for(const {controller}of this.requests.values())controller.abort();this.requests.clear();}
}

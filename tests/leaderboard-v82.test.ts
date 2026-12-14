import test from 'node:test';
import assert from 'node:assert/strict';
import {LeaderboardClient,LEADERBOARD_PROFILE_KEY,personalTop10,bestLeaderboardSubmission} from '../src/game/leaderboard-v82.ts';
import {LEADERBOARD_CHAPTERS,LEADERBOARD_STUDENT_IDS,LEADERBOARD_SKILL_IDS,normalizeNickname,isDeviceId,isDeviceSecret,parseSubmission,parseLeaderboardRun,parseLeaderboardEntry,parseLeaderboardPage,leaderboardScoreImproves,type LeaderboardRun,type LeaderboardEntry} from '../src/game/leaderboard-contract-v82.ts';
import type {RunRecordInput} from '../src/game/run-records-v67.ts';
import type {ProgressStorage} from '../src/game/device-progress.ts';

class Storage implements ProgressStorage{
 values=new Map<string,string>();writes=0;
 getItem(key:string){return this.values.get(key)??null;}
 setItem(key:string,value:string){this.writes++;this.values.set(key,value);}
 profile(){return JSON.parse(this.getItem(LEADERBOARD_PROFILE_KEY)!);}
}
const baseURL='https://example.test/functions/v1/hku-leaderboard';
function record(id='run-1',index=0,score=80,stars=4,extra:Partial<RunRecordInput>={}):RunRecordInput{
 const studentId=LEADERBOARD_STUDENT_IDS[index%14];
 return{version:1,id,studentId,routeId:index%2?'hku':'admiralty',completedAt:1_800_000_000_000+index,gameVersion:'8.2',bossSeconds:35,
  report:{chapterGrades:Object.fromEntries(LEADERBOARD_CHAPTERS.map(chapter=>[chapter,{chapter,stars,score,parts:[]}])),earnedTitles:[],coinsEarned:100,totalTime:200,deaths:0,trainRemaining:10,checkinRemaining:20,energy:50,satiety:50,timesPicked:0,helpGiven:0},
  overall:{stars,score,titleId:'first-day'},kind:'standard',rescueModes:Object.fromEntries(LEADERBOARD_CHAPTERS.map(chapter=>[chapter,'standard'])),assistedChapters:[],skippedChapters:[],theme:'report-ticket',heroKey:`v49-${studentId}-peace`,...extra};
}
function run(id='run-1',score=80,stars=4):LeaderboardRun{return{runId:id,studentId:'M01',skillId:'shield',routeId:'hku',bossDifficulty:'standard',stars,score,completedAt:1_800_000_000_000,gameVersion:'8.2'};}

test('personal public summaries keep the actual final assisted clear mode',()=>{
 const aided=record('aided-badge',0,100,5,{kind:'assisted',assistedChapters:['runner'],rescueModes:{alarm:'standard',metro:'standard',runner:'assisted',classroom:'standard',boss:'standard'}});
 const rows=personalTop10([aided,record('plain-badge',1,80,4)]);
 assert.equal(rows.find(row=>row.recordId==='aided-badge')?.run.kind,'assisted');
 assert.equal(rows.find(row=>row.recordId==='plain-badge')?.run.kind,'standard');
 for(const row of rows){assert.ok(!('chapters' in row.run));assert.ok(!('assistedChapters' in row.run));}
});
function entry(value=run(),playerId='player-1',rank=1):LeaderboardEntry{return{rank,playerId,nickname:playerId==='player-1'?'玩家 One':'玩家 Two',run:value};}
function page(entries:LeaderboardEntry[],offset=0,limit=25,total=entries.length){return{version:1,entries,offset,limit,total,hasMore:offset+entries.length<total,updatedAt:1_800_000_000_000};}
const response=(value:unknown,status=200)=>new Response(JSON.stringify(value),{status,headers:{'Content-Type':'application/json'}});
const deferred=<T>()=>{let resolve!:(value:T)=>void;const promise=new Promise<T>(done=>resolve=done);return{promise,resolve};};
const fetcher=(handler:(url:string,init:RequestInit)=>Promise<Response>|Response)=>((url:RequestInfo|URL,init?:RequestInit)=>Promise.resolve(handler(String(url),init??{}))) as typeof fetch;
async function registered(handler:(url:string,init:RequestInit)=>Promise<Response>|Response,options:{storage?:Storage;timeoutMs?:number}={}){
 const storage=options.storage??new Storage(),client=new LeaderboardClient({storage,baseURL,timeoutMs:options.timeoutMs,fetch:fetcher((url,init)=>url.endsWith('/players')?response({version:1,player:{playerId:'player-1',nickname:'玩家 One'}}):handler(url,init))});
 assert.equal(client.setNickname('玩家 One'),true);assert.equal(await client.register(),true);return{client,storage};
}

test('personal Top10 merges fourteen characters, routes and exact skills and excludes unqualified or inconsistent totals',()=>{
 const records=LEADERBOARD_STUDENT_IDS.map((_,index)=>record(`character-${index}`,index,80+index,4,{loadout:{skill:LEADERBOARD_SKILL_IDS[index%8],victory:'victory-peace',report:'report-ticket'}}));
 const legacy=record('legacy',0,99,5);records.push(legacy);
 const assisted=record('assisted',1,100,5,{assistedChapters:['alarm'],rescueModes:{alarm:'assisted',metro:'standard',runner:'standard',classroom:'standard',boss:'standard'}}),skipped=record('skipped',2,100,5,{skippedChapters:['boss'],rescueModes:{alarm:'standard',metro:'standard',runner:'standard',classroom:'standard',boss:'story'}}),incomplete=record('incomplete',3,100,5);delete incomplete.report.chapterGrades.boss;
 const inconsistent=record('inconsistent',4,100,5);inconsistent.overall.score=99;
 const raw=[...records,assisted,skipped,incomplete,inconsistent,null,{...legacy,id:'practice',kind:'practice'}],before=structuredClone(raw),top=personalTop10(raw);
 assert.equal(top.length,10);assert.deepEqual(top.map(item=>item.recordId),['legacy','assisted',...Array.from({length:8},(_,i)=>`character-${13-i}`)]);assert.deepEqual(top.map(item=>item.rank),[1,2,3,4,5,6,7,8,9,10]);assert.equal(top[0].run.skillId,null);assert.ok(top.some(item=>item.run.routeId==='hku'));assert.ok(top.some(item=>item.run.routeId==='admiralty'));
 assert.deepEqual(raw,before);top[0].run.score=0;assert.equal(personalTop10(raw)[0].run.score,99);assert.equal(bestLeaderboardSubmission(raw)!.runId,'legacy');assert.equal(bestLeaderboardSubmission(raw)!.skillId,null);
});

test('ranking preserves paired stars and score and original completion order without regrading old records',()=>{
 const a=record('stars-win',0,70,5),b=record('points-lose',1,100,4),c=record('tie-earlier',2,70,5,{completedAt:1}),d=record('tie-later',3,70,5,{completedAt:2});
 const top=personalTop10([a,b,d,c]);assert.deepEqual(top.map(item=>item.recordId),['tie-earlier','tie-later','stars-win','points-lose']);assert.equal(top[0].run.score,70);assert.equal(a.overall.score,70);
 const old=record('old',0,80,4,{gameVersion:'6.2',bossSeconds:45});assert.equal(personalTop10([old])[0].run.bossDifficulty,'standard');assert.equal(personalTop10([record('hell',0,80,4,{bossDifficulty:'hell'})])[0].run.bossDifficulty,'hell');
});

test('shared submission parser validates all chapter totals and never trusts assistance flags or unknown identifiers',()=>{
 const good=bestLeaderboardSubmission([record()])!;assert.ok(good);assert.deepEqual(parseSubmission(good),good);
 for(const bad of [{...good,stars:4.1},{...good,score:81},{...good,skillId:'unknown'},{...good,studentId:'unknown'},{...good,kind:'assisted'},{...good,assistedChapters:['alarm']},{...good,skippedChapters:['boss']},{...good,chapters:{...good.chapters,alarm:{...good.chapters.alarm,mode:'assisted'}}},{...good,chapters:{...good.chapters,extra:good.chapters.alarm}}])assert.equal(parseSubmission(bad),null);
 const varied={...good,stars:3.8,score:76,chapters:{...good.chapters,boss:{stars:3,score:60,mode:'standard'}}};assert.ok(parseSubmission(varied));assert.equal(parseLeaderboardRun({...run(),skillId:undefined}),null);
 assert.equal(leaderboardScoreImproves(run('new',80,4),run('old',80,4)),false);assert.equal(leaderboardScoreImproves(run('new',81,4),run('old',80,4)),true);
});

test('nicknames normalize Unicode and whitespace, use one case key and reject unsafe or out of bounds names',()=>{
 assert.deepEqual(normalizeNickname('  ＡｂＣ\t同学  '),{nickname:'AbC 同学',nameKey:'abc 同学'});assert.deepEqual(normalizeNickname('玩家_一-2'),{nickname:'玩家_一-2',nameKey:'玩家_一-2'});
 for(const invalid of ['', 'a','x'.repeat(17),'👾游戏','a<script>','a\u0000b',{},null])assert.equal(normalizeNickname(invalid),null);
 assert.ok(normalizeNickname('同'.repeat(16)));assert.ok(isDeviceId('12345678-1234-4234-8234-123456789abc'));assert.ok(isDeviceSecret('a'.repeat(64)));assert.equal(isDeviceSecret('a'.repeat(63)),false);
});

test('unconfigured backend performs no requests while a persistent random identity and local ranking still work',async()=>{
 const storage=new Storage();let calls=0,randomCalls=0;
 const crypto={getRandomValues<T extends ArrayBufferView|null>(array:T):T{randomCalls++;if(array instanceof Uint8Array)array.forEach((_,i)=>array[i]=(i+13)%256);return array;}};
 const client=new LeaderboardClient({storage,crypto,fetch:fetcher(()=>{calls++;throw Error('never');})});client.refreshRecords([record()]);assert.equal(client.setNickname('  游戏同学 '),true);
 const saved=storage.profile();assert.ok(isDeviceId(saved.deviceId));assert.ok(isDeviceSecret(saved.deviceSecret));assert.notEqual(saved.deviceId.replaceAll('-',''),saved.deviceSecret.slice(0,32));
 assert.equal(await client.register(),false);assert.equal(await client.syncBest(),false);assert.equal(await client.loadGlobal(),false);assert.equal(await client.loadMe(),false);assert.equal(calls,0);assert.equal(client.snapshot().status,'unconfigured');assert.equal(client.snapshot().personal.length,1);assert.equal(client.snapshot().profile.nickname,'游戏同学');
 const again=new LeaderboardClient({storage,crypto});assert.equal(randomCalls,1);assert.deepEqual(storage.profile(),saved);assert.equal(again.snapshot().profile.persistent,true);const publicJSON=JSON.stringify(client.snapshot());assert.equal(publicJSON.includes(saved.deviceId),false);assert.equal(publicJSON.includes(saved.deviceSecret),false);assert.equal(publicJSON.includes('deviceSecret'),false);
});

test('failed identity persistence blocks authenticated APIs and retains local Top10',async()=>{
 for(const storage of [null,{getItem(){throw Error('blocked');},setItem(){throw Error('blocked');}},{getItem(){return null;},setItem(){throw Error('full');}}]){
  let calls=0;const client=new LeaderboardClient({storage,baseURL,fetch:fetcher(()=>{calls++;throw Error('never');})});client.refreshRecords([record()]);assert.equal(client.setNickname('玩家 One'),false);assert.equal(await client.register(),false);assert.equal(await client.syncBest(),false);assert.equal(await client.loadMe(),false);assert.equal(calls,0);assert.equal(client.snapshot().profile.persistent,false);assert.equal(client.snapshot().personal.length,1);assert.equal(client.snapshot().error,'storage-unavailable');
 }
});

test('device credentials only use HTTPS remotely and HTTP is limited to local development loopback',async()=>{
 for(const baseURL of ['http://remote.example/functions/v1/hku-leaderboard','javascript:alert(1)','https://user:secret@example.test/','https://example.test/?deviceSecret=bad','https://example.test/#secret']){
  let calls=0;const client=new LeaderboardClient({storage:new Storage(),baseURL,fetch:fetcher(()=>{calls++;return response(page([]));})});assert.equal(client.snapshot().configured,false);assert.equal(await client.loadGlobal(),false);assert.equal(calls,0);
 }
 for(const baseURL of ['https://remote.example/functions/v1/hku-leaderboard','http://localhost:54321/functions/v1/hku-leaderboard','http://127.0.0.1:54321/functions/v1/hku-leaderboard','http://[::1]:54321/functions/v1/hku-leaderboard'])assert.equal(new LeaderboardClient({storage:new Storage(),baseURL}).snapshot().configured,true);
});

test('nickname collisions preserve identity for a provisional retry, then lock the canonical registered name',async()=>{
 const storage=new Storage();let attempt=0;const bodies:Record<string,unknown>[]=[];
 const client=new LeaderboardClient({storage,baseURL,fetch:fetcher((_url,init)=>{bodies.push(JSON.parse(String(init.body)));return ++attempt===1?response({error:'nickname-taken'},409):response({version:1,player:{playerId:'player-1',nickname:'另一个名字'}});})});
 client.setNickname('第一个名字');const original=storage.profile();assert.equal(await client.register(),false);assert.equal(client.snapshot().error,'nickname-taken');assert.equal(client.setNickname('另一个名字'),true);assert.equal(await client.register(),true);assert.equal(bodies[0].deviceId,bodies[1].deviceId);assert.equal(bodies[0].deviceSecret,bodies[1].deviceSecret);assert.equal(storage.profile().deviceId,original.deviceId);assert.equal(client.setNickname('随意改名'),false);assert.equal(client.snapshot().error,'nickname-locked');
 const reloaded=new LeaderboardClient({storage,baseURL});assert.equal(reloaded.snapshot().profile.registered,true);assert.equal(reloaded.snapshot().profile.playerId,'player-1');assert.equal(reloaded.snapshot().profile.nickname,'另一个名字');
});

test('lost registration responses retry idempotently and accept the server canonical first nickname',async()=>{
 const storage=new Storage(),calls:{url:string;init:RequestInit}[]=[];
 const client=new LeaderboardClient({storage,baseURL,fetch:fetcher((url,init)=>{calls.push({url,init});if(calls.length===1)throw Error('offline '+storage.profile().deviceSecret);return response({version:1,player:{playerId:'player-1',nickname:'最初名字'}});})});client.setNickname('这次名字');
 assert.equal(await client.register(),true);assert.equal(calls.length,2);assert.equal(calls[0].init.body,calls[1].init.body);assert.equal(client.snapshot().profile.nickname,'最初名字');assert.equal(calls.some(call=>call.url.includes(storage.profile().deviceSecret)),false);
});

test('cross-tab registration is reloaded and cannot be downgraded by a simultaneous same-name save',()=>{
 const storage=new Storage(),client=new LeaderboardClient({storage});client.setNickname('玩家 One');
 let reads=0;const get=storage.getItem.bind(storage);storage.getItem=(key:string)=>{reads++;if(reads===2){const profile=JSON.parse(get(key)!);profile.registered=true;profile.playerId='player-1';storage.values.set(key,JSON.stringify(profile));}return get(key);};
 assert.equal(client.setNickname('玩家 One'),true);assert.equal(storage.profile().registered,true);assert.equal(storage.profile().playerId,'player-1');
 const other=new LeaderboardClient({storage});assert.equal(other.setNickname('另外的玩家'),false);client.refreshRecords([record()]);assert.equal(client.snapshot().profile.registered,true);
});

test('only the single best standard run syncs, auth stays in headers, and acknowledged runs do not upload again',async()=>{
 const posts:{url:string;init:RequestInit}[]=[];const {client,storage}=await registered((url,init)=>{posts.push({url,init});const payload=JSON.parse(String(init.body));return response({version:1,accepted:true,improved:true,entry:entry(payload.run)});});
 client.refreshRecords([record('low',1,70,3),record('best',2,98,5,{loadout:{skill:'cannon',victory:'victory-peace',report:'report-ticket'}}),record('assisted',3,100,5,{assistedChapters:['metro'],rescueModes:{alarm:'standard',metro:'assisted',runner:'standard',classroom:'standard',boss:'standard'}})]);assert.equal(await client.syncBest(),true);assert.equal(posts.length,1);assert.equal(JSON.parse(String(posts[0].init.body)).run.runId,'best');
 const headers=new Headers(posts[0].init.headers);assert.equal(headers.get('X-Device-Id'),storage.profile().deviceId);assert.equal(headers.get('Authorization'),'Bearer '+storage.profile().deviceSecret);assert.equal(posts[0].url.includes(storage.profile().deviceSecret),false);assert.equal(posts[0].init.credentials,'omit');assert.equal(client.snapshot().me!.run.skillId,'cannon');
 assert.equal(await client.syncBest(),true);client.refreshRecords([record('low',1,70,3),record('best',2,98,5,{loadout:{skill:'cannon',victory:'victory-peace',report:'report-ticket'}})]);assert.equal(await client.syncBest(),true);assert.equal(posts.length,1);
});

test('a new better run observed during an upload syncs next without concurrent duplicate writes',async()=>{
 const first=deferred<Response>(),submitted:string[]=[];const {client}=await registered((_url,init)=>{const value=JSON.parse(String(init.body));submitted.push(value.run.runId);return submitted.length===1?first.promise:response({version:1,accepted:true,improved:true,entry:entry(value.run)});});
 client.refreshRecords([record('first',0,80,4)]);const pending=client.syncBest();assert.equal(client.syncBest(),pending);client.refreshRecords([record('first',0,80,4),record('new-best',1,99,5)]);first.resolve(response({version:1,accepted:true,improved:true,entry:entry(run('first',80,4))}));assert.equal(await pending,true);assert.deepEqual(submitted,['first','new-best']);assert.equal(client.snapshot().me!.run.runId,'new-best');assert.equal(client.snapshot().syncing,false);
});

test('server observed best prevents lower uploads and invalid own-row responses are rejected',async()=>{
 let bestPosts=0;const {client}=await registered(url=>{if(url.endsWith('/best')){bestPosts++;return response({version:1,accepted:true,improved:false,entry:entry(run('foreign'), 'player-2')});}return response({version:1,entry:entry(run('server-best',99,5))});});
 assert.equal(await client.loadMe(),true);client.refreshRecords([record('local-low',0,80,4)]);assert.equal(await client.syncBest(),true);assert.equal(bestPosts,0);client.refreshRecords([record('newer-best',0,100,5)]);assert.equal(await client.syncBest(),false);assert.equal(client.snapshot().error,'bad-response');assert.equal(client.snapshot().me!.run.runId,'server-best');
});

test('a conflicting run ID reports run-conflict and never asks the player to rename',async()=>{
 const {client}=await registered(()=>response({error:'run-conflict'},409));client.refreshRecords([record()]);assert.equal(await client.syncBest(),false);assert.equal(client.snapshot().error,'run-conflict');assert.equal(client.snapshot().profile.nickname,'玩家 One');assert.equal(client.snapshot().profile.registered,true);
});

test('successful ranking and own-row reads preserve a failed best upload until a successful retry',async()=>{
 let uploadFails=true,posts=0;
 const {client}=await registered((url,init)=>{
  if(url.endsWith('/best')){posts++;return uploadFails?response({error:'service-unavailable'},503):response({version:1,accepted:true,improved:true,entry:entry(JSON.parse(String(init.body)).run)});}
  if(url.includes('/global?'))return response(page([]));
  return response({version:1,entry:null});
 });
 client.refreshRecords([record()]);
 assert.equal(await client.syncBest(),false);assert.equal(client.snapshot().syncError,'service-unavailable');
 assert.equal(await client.loadGlobal(),true);assert.equal(await client.loadMe(),true);
 const failed=client.snapshot();assert.equal(failed.status,'ready');assert.equal(failed.error,null);assert.equal(failed.syncError,'service-unavailable');assert.equal(failed.personal.length,1);
 uploadFails=false;assert.equal(await client.syncBest(),true);assert.equal(client.snapshot().syncError,null);assert.equal(client.snapshot().me!.run.runId,'run-1');
 const sent=posts;assert.equal(await client.syncBest(),true);assert.equal(posts,sent);assert.equal(client.snapshot().syncError,null);
});

test('an independently confirmed server best clears an earlier upload warning',async()=>{
 const local=record(),candidate=bestLeaderboardSubmission([local])!;
 const {client}=await registered(url=>url.endsWith('/best')?response({error:'run-conflict'},409):response({version:1,entry:entry(candidate)}));
 client.refreshRecords([local]);assert.equal(await client.syncBest(),false);assert.equal(client.snapshot().syncError,'run-conflict');
 assert.equal(await client.loadMe(),true);assert.equal(client.snapshot().syncError,null);assert.equal(await client.syncBest(),true);
});

test('upload warnings belong to one browser identity and do not survive its replacement',async()=>{
 const {client,storage}=await registered(()=>response({error:'run-conflict'},409));client.refreshRecords([record()]);assert.equal(await client.syncBest(),false);assert.equal(client.snapshot().syncError,'run-conflict');
 const replacement=new Storage();new LeaderboardClient({storage:replacement});storage.values.set(LEADERBOARD_PROFILE_KEY,replacement.getItem(LEADERBOARD_PROFILE_KEY)!);
 client.reloadProfile();assert.equal(client.snapshot().syncError,null);assert.equal(client.snapshot().profile.registered,false);
});

test('public pages accept competition ties, reject impossible totals and never expose unvalidated payloads',async()=>{
 const a=entry(run('z-first'), 'player-1',1),b=entry(run('a-second'),'player-2',1);assert.ok(parseLeaderboardPage(page([a,b])));
 for(const value of [page([a,a]),{...page([a]),total:0},{...page([]),total:3,hasMore:true},{...page([a]),hasMore:true},{...page([a]),version:2},page([{...a,rank:0}]),page([{...a,nickname:'<script>'}])])assert.equal(parseLeaderboardPage(value),null);
 assert.equal(parseLeaderboardEntry({...a,run:{...a.run,skillId:'nonexistent'}}),null);assert.equal(parseLeaderboardEntry({...a,rank:0}),null);
 const client=new LeaderboardClient({storage:new Storage(),baseURL,fetch:fetcher(()=>response({...page([a]),entries:[{...a,nickname:'<script>'}]}))});assert.equal(await client.loadGlobal(),false);assert.equal(client.snapshot().global,null);assert.equal(client.snapshot().error,'bad-response');
});

test('pagination aborts stale pages and only the latest response can update the visible table',async()=>{
 const old=deferred<Response>();let oldSignal:AbortSignal|undefined;const client=new LeaderboardClient({storage:new Storage(),baseURL,fetch:fetcher((url,init)=>{if(url.includes('offset=0&')){oldSignal=init.signal as AbortSignal;return old.promise;}return response(page([entry(run('next-page'),'player-2',26)],25,25,26));})});
 const first=client.loadGlobal(0,25);assert.equal(await client.loadGlobal(25,25),true);assert.equal(oldSignal!.aborted,true);old.resolve(response(page([entry(run('stale'))],0,25,26)));assert.equal(await first,false);assert.equal(client.snapshot().global!.offset,25);assert.equal(client.snapshot().global!.entries[0].run.runId,'next-page');
});

test('timeouts retry once, report a fixed safe error and disposal prevents late response changes',async()=>{
 let calls=0;const storage=new Storage(),client=new LeaderboardClient({storage,baseURL,timeoutMs:5,fetch:fetcher((_url,init)=>{calls++;return new Promise((_resolve,reject)=>init.signal!.addEventListener('abort',()=>reject(Error('private '+storage.profile().deviceSecret)),{once:true}));})});
 client.setNickname('玩家 One');assert.equal(await client.register(),false);assert.equal(calls,2);assert.equal(client.snapshot().error,'timeout');assert.equal(JSON.stringify(client.snapshot()).includes(storage.profile().deviceSecret),false);
 const delayed=deferred<Response>();let changes=0;const disposed=new LeaderboardClient({storage:new Storage(),baseURL,onChange:()=>changes++,fetch:fetcher(()=>delayed.promise)});const pending=disposed.loadGlobal();disposed.dispose();const before=changes;delayed.resolve(response(page([entry()])));assert.equal(await pending,false);assert.equal(changes,before);assert.equal(disposed.snapshot().global,null);
});

test('registered storage corruption or a replacement browser identity invalidates authenticated work',async()=>{
 const pending=deferred<Response>();const {client,storage}=await registered(()=>pending.promise);client.refreshRecords([record()]);const upload=client.syncBest();const replacement=new Storage();new LeaderboardClient({storage:replacement});storage.values.set(LEADERBOARD_PROFILE_KEY,replacement.getItem(LEADERBOARD_PROFILE_KEY)!);client.reloadProfile();pending.resolve(response({version:1,accepted:true,improved:true,entry:entry()}));assert.equal(await upload,false);assert.equal(client.snapshot().me,null);assert.equal(client.snapshot().profile.registered,false);
 storage.values.set(LEADERBOARD_PROFILE_KEY,'broken');client.reloadProfile();assert.equal(await client.syncBest(),false);assert.equal(client.snapshot().profile.persistent,false);
});

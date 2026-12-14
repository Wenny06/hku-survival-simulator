import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {LEADERBOARD_CHAPTERS,parseLeaderboardRun,parseLeaderboardEntry,parseLeaderboardPage,parseLeaderboardSubmission,type LeaderboardRun,type LeaderboardSubmission,type LeaderboardEntry} from '../src/game/leaderboard-contract-v82.ts';
import {calculateRunRating,normalizeChapterRating107} from '../src/game/run-rating-v87.ts';
import {createLeaderboardHandler,type LeaderboardBackendStore} from '../supabase/functions/hku-leaderboard/handler.ts';

const NOW=1_800_000_000_000;
const identity='12345678-1234-4234-8234-123456789abc';
const publicId='abcdefab-abcd-4abc-8abc-123456789abc';
const baseRun:LeaderboardRun={runId:'clear-mode-v109',studentId:'U09',skillId:'pulse',routeId:'hku',bossDifficulty:'standard',stars:3,score:60,completedAt:NOW-1000,gameVersion:'10.7'};

function claim(assisted:boolean,difficulty:'standard'|'hell'='standard'):LeaderboardSubmission{
 const chapters={} as LeaderboardSubmission['chapters'];
 for(const chapter of LEADERBOARD_CHAPTERS){
  const aided=assisted&&!(chapter==='boss'&&difficulty==='hell');
  const grade=normalizeChapterRating107(chapter,{stars:5,score:100},aided,difficulty);
  chapters[chapter]={stars:grade.stars,score:grade.score,mode:aided?'assisted':'standard',...(grade.baseStars!==undefined?{baseStars:grade.baseStars,baseScore:grade.baseScore}:{})};
 }
 const rating=calculateRunRating(chapters,difficulty,Object.fromEntries(LEADERBOARD_CHAPTERS.map(chapter=>[chapter,chapters[chapter].mode])));
 return{...baseRun,bossDifficulty:difficulty,stars:rating.stars,score:rating.score,chapters,kind:assisted?'assisted':'standard',assistedChapters:LEADERBOARD_CHAPTERS.filter(chapter=>chapters[chapter].mode==='assisted'),skippedChapters:[]};
}

test('public run, entry and page retain the saved clear mode while old responses stay unknown',()=>{
 for(const kind of ['standard','assisted'] as const){
  const run={...baseRun,kind};
  assert.deepEqual(parseLeaderboardRun(run),run);
  const entry={rank:1,playerId:publicId,nickname:'Player One',run};
  assert.deepEqual(parseLeaderboardEntry(entry),entry);
  const page={version:1,entries:[entry],offset:0,limit:25,total:1,hasMore:false,updatedAt:NOW};
  assert.equal(parseLeaderboardPage(page)!.entries[0].run.kind,kind);
 }
 const old=parseLeaderboardRun(baseRun)!;
 assert.deepEqual(old,baseRun);assert.equal(Object.hasOwn(old,'kind'),false);
 for(const kind of ['story','practice','ASSISTED',null,true,{},[]]){
  assert.equal(parseLeaderboardRun({...baseRun,kind}),null);
  assert.equal(parseLeaderboardEntry({rank:1,playerId:publicId,nickname:'Player One',run:{...baseRun,kind}}),null);
 }
});

test('retaining public clear mode leaves existing immutable submission JSON unchanged',()=>{
 for(const assisted of [false,true])for(const difficulty of ['standard','hell'] as const){
  const original=claim(assisted,difficulty);
  const expected=JSON.stringify(original);
  const parsed=parseLeaderboardSubmission(original)!;
  assert.ok(parsed);
  assert.equal(JSON.stringify(parsed),expected);
  assert.equal(JSON.stringify(parseLeaderboardSubmission(parsed)),expected);
  assert.equal(Object.hasOwn(parsed,'assisted'),false);
 }
});

test('global, own standing and successful submission replies preserve actual aided versus standard mode',async()=>{
 let saved:LeaderboardEntry|null=null;
 let expectedWire='';
 const store:LeaderboardBackendStore={
  register:async()=>({version:1,player:{playerId:publicId,nickname:'Player One'}}),
  global:async(offset,limit)=>({entries:saved?[saved]:[],offset,limit,total:saved?1:0}),
  me:async()=>({entry:saved}),
  submit:async(_device,_hash,run)=>{
   assert.equal(JSON.stringify(run),expectedWire);
   const {chapters,assistedChapters,skippedChapters,...publicRun}=run;
   saved={rank:1,playerId:publicId,nickname:'Player One',run:publicRun};
   return{accepted:true,improved:true,entry:saved};
  },
 };
 const handler=createLeaderboardHandler({store,allowedOrigins:[],now:()=>NOW});
 const request=(path:string,body?:unknown)=>new Request('https://example.test/functions/v1/hku-leaderboard'+path,{method:body===undefined?'GET':'POST',headers:{'Content-Type':'application/json','X-Device-Id':identity,Authorization:'Bearer '+'ab'.repeat(32)},...(body===undefined?{}:{body:JSON.stringify(body)})});
 for(const assisted of [false,true])for(const difficulty of ['standard','hell'] as const){
  const run=claim(assisted,difficulty);expectedWire=JSON.stringify(run);
  const submitted=await handler(request('/best',{version:1,run}));
  assert.equal(submitted.status,200);
  const reply=await submitted.json();
  assert.equal(reply.entry.run.kind,run.kind);assert.equal(reply.entry.run.bossDifficulty,difficulty);
  assert.equal(reply.entry.run.stars,run.stars);assert.equal(reply.entry.run.score,run.score);
  const global=await handler(request('/global'));assert.equal(global.status,200);
  const page=await global.json();assert.equal(page.entries[0].run.kind,run.kind);
  const own=await handler(request('/me'));assert.equal(own.status,200);
  assert.deepEqual((await own.json()).entry,page.entries[0]);
  assert.doesNotMatch(JSON.stringify(page),/deviceId|secretHash|assistedChapters|chapters|skippedChapters/);
 }
});

test('public projection keeps the saved kind and preserves score ordering and private access guards',()=>{
 const sql=readFileSync(new URL('../supabase/migrations/202612140003_hku_leaderboard_clear_mode.sql',import.meta.url),'utf8');
 assert.match(sql,/create or replace view public\.hku_lb_ranked/);
 assert.match(sql,/rank\(\) over \(order by b\.stars_tenths desc,b\.score desc\)/);
 assert.match(sql,/s\.payload - 'chapters' - 'assistedChapters' - 'skippedChapters' as run/);
 assert.doesNotMatch(sql,/-\s*'kind'/);
 assert.match(sql,/revoke all on public\.hku_lb_ranked from public,anon,authenticated/);
 assert.match(sql,/grant select on public\.hku_lb_ranked to service_role/);
 assert.doesNotMatch(sql,/\b(?:delete from|truncate|drop table|update public\.)\b/i);
});

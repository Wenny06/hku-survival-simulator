import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {LEADERBOARD_CHAPTERS,parseLeaderboardSubmission,type LeaderboardSubmission} from '../src/game/leaderboard-contract-v82.ts';
import {calculateRunRating,normalizeChapterRating107} from '../src/game/run-rating-v87.ts';
import {createLeaderboardHandler,type LeaderboardBackendStore} from '../supabase/functions/hku-leaderboard/handler.ts';

function claim(assisted:readonly (typeof LEADERBOARD_CHAPTERS[number])[]=[],difficulty:'standard'|'hell'='standard'):LeaderboardSubmission{
 const chapters={} as LeaderboardSubmission['chapters'];
 for(const chapter of LEADERBOARD_CHAPTERS){
  const normalized=normalizeChapterRating107(chapter,{stars:5,score:100},assisted.includes(chapter),difficulty);
  chapters[chapter]={stars:normalized.stars,score:normalized.score,mode:assisted.includes(chapter)?'assisted':'standard',...(normalized.baseStars!==undefined?{baseStars:normalized.baseStars,baseScore:normalized.baseScore}:{})};
 }
 const rating=calculateRunRating(chapters,difficulty,Object.fromEntries(LEADERBOARD_CHAPTERS.map(chapter=>[chapter,chapters[chapter].mode])));
 return{runId:'scoring-v107',studentId:'U10',skillId:'cannon',routeId:'hku',bossDifficulty:difficulty,stars:rating.stars,score:rating.score,completedAt:1_800_000_000_000,gameVersion:'10.7',chapters,kind:assisted.length?'assisted':'standard',assistedChapters:LEADERBOARD_CHAPTERS.filter(chapter=>assisted.includes(chapter)),skippedChapters:[]};
}

test('protocol ranks final assisted clears with a verified discount once, including all five aided chapters',()=>{
 for(const assisted of [[],['alarm'],['alarm','metro','runner','classroom','boss']] as const){
  const raw=claim(assisted),before=structuredClone(raw),parsed=parseLeaderboardSubmission(raw)!;
  assert.deepEqual(parsed,raw);assert.deepEqual(parseLeaderboardSubmission(parsed),parsed);assert.deepEqual(raw,before);
  for(const chapter of assisted){assert.equal(parsed.chapters[chapter].score,60);assert.equal(parsed.chapters[chapter].stars,3);assert.equal(parsed.chapters[chapter].baseScore,100);}
 }
 const one=parseLeaderboardSubmission(claim(['runner']))!;assert.equal(one.stars,4.6);assert.equal(one.score,92);assert.equal(one.kind,'assisted');
 const all=parseLeaderboardSubmission(claim(LEADERBOARD_CHAPTERS))!;assert.equal(all.stars,3);assert.equal(all.score,60);
});

test('unpenalized claims, mismatched mode declarations, missing chapters and skips remain invalid',()=>{
 const aided=claim(['runner']);
 const invalid:unknown[]=[
  {...aided,kind:'standard'},{...aided,assistedChapters:[]},{...aided,assistedChapters:['runner','runner']},{...aided,assistedChapters:['alarm']},{...aided,skippedChapters:['boss']},{...aided,kind:'story'},
  {...aided,stars:5,score:100},
  {...aided,chapters:{...aided.chapters,runner:{stars:5,score:100,baseStars:5,baseScore:100,mode:'assisted'}}},
  {...aided,chapters:{...aided.chapters,runner:{stars:3,score:60,mode:'assisted'}}},
  {...aided,chapters:{...aided.chapters,runner:{stars:3,score:60,baseStars:5,mode:'assisted'}}},
  {...aided,chapters:{...aided.chapters,runner:{...aided.chapters.runner,baseScore:101}}},
  {...aided,chapters:{...aided.chapters,runner:{...aided.chapters.runner,assisted:false}}},
  {...aided,chapters:{...aided.chapters,boss:{stars:0,score:0,mode:'story'}}},
  {...aided,chapters:{...aided.chapters,extra:aided.chapters.runner}},
 ];
 const missing=structuredClone(aided);delete (missing.chapters as Partial<LeaderboardSubmission['chapters']>).boss;invalid.push(missing);
 for(const raw of invalid)assert.equal(parseLeaderboardSubmission(raw),null,JSON.stringify(raw));
});

test('Hell Boss chapter must be full credit, total bonus is +1 / +10 capped, and assistance elsewhere is allowed',()=>{
 const hell=claim(['runner'],'hell');assert.equal(hell.chapters.boss.score,100);assert.equal(hell.chapters.boss.stars,5);assert.equal(hell.stars,5);assert.equal(hell.score,100);assert.deepEqual(parseLeaderboardSubmission(hell),hell);
 assert.equal(parseLeaderboardSubmission({...hell,chapters:{...hell.chapters,boss:{stars:4,score:80,mode:'standard'}}}),null);
 assert.equal(parseLeaderboardSubmission(claim(['boss'],'hell')),null);
 const low=claim([],'hell');for(const chapter of LEADERBOARD_CHAPTERS.filter(chapter=>chapter!=='boss'))low.chapters[chapter]={stars:2,score:40,mode:'standard'};
 const rating=calculateRunRating(low.chapters,'hell');low.stars=rating.stars;low.score=rating.score;
 assert.equal(low.stars,3.6);assert.equal(low.score,62);assert.deepEqual(parseLeaderboardSubmission(low),low);
});

test('HTTP write boundary passes only canonical aided and Hell records to its private store',async()=>{
 const received:LeaderboardSubmission[]=[];
 const store:LeaderboardBackendStore={register:async()=>null,global:async()=>null,me:async()=>null,submit:async(_id,_hash,run)=>{received.push(structuredClone(run));return{version:1,accepted:true,improved:true,entry:{rank:1,playerId:'player-v107',nickname:'Player One',run}}}};
 const handler=createLeaderboardHandler({store,allowedOrigins:[],now:()=>1_800_000_000_100});
 const post=(run:unknown)=>handler(new Request('https://example.test/functions/v1/hku-leaderboard/best',{method:'POST',headers:{'Content-Type':'application/json','X-Device-Id':'12345678-1234-4234-8234-123456789abc',Authorization:'Bearer '+'ab'.repeat(32)},body:JSON.stringify({version:1,run})}));
 for(const run of [claim(['runner']),claim(['alarm','classroom'],'hell')])assert.equal((await post(run)).status,200);
 assert.equal(received.length,2);assert.equal(received[0].chapters.runner.score,60);assert.equal(received[1].chapters.boss.score,100);
 assert.equal((await post({...claim(['runner']),score:100,stars:5})).status,400);assert.equal((await post({...claim(),skippedChapters:['boss']})).status,400);assert.equal(received.length,2);
});

test('new append-only SQL migration upgrades old Hell rows without clearing data or weakening write gates',()=>{
 const sql=readFileSync(new URL('../supabase/migrations/202612140001_hku_leaderboard_assisted_scoring.sql',import.meta.url),'utf8');
 assert.match(sql,/begin;/);assert.match(sql,/commit;/);assert.match(sql,/hku_lb_canonical_run_v107\(p_run jsonb,p_allow_legacy boolean default false\)/);
 assert.match(sql,/v_base_score::numeric\*0\.6/);assert.match(sql,/v_target_stars:=least\(3,v_base_stars/);assert.match(sql,/v_target_stars:=5;v_target_score:=100/);
 assert.match(sql,/v_expected_stars\+1/);assert.match(sql,/v_expected_score\+10/);
 assert.match(sql,/hku_lb_canonical_run_v107\(v_row\.payload,true\)/);assert.match(sql,/is distinct from v_row\.payload/);
 assert.match(sql,/insert into public\.hku_lb_best[\s\S]*select distinct on \(player_id\)/);assert.doesNotMatch(sql,/\b(?:delete from|truncate|drop table)\b/i);
 assert.match(sql,/where device_id=p_device_id for update/);assert.match(sql,/v_player\.secret_hash<>p_secret_hash/);assert.match(sql,/v_old\.payload<>v_run/);assert.match(sql,/last_submit_at>now\(\)-interval '1 second'/);
 assert.match(sql,/hku_lb_canonical_run_v107\(p_run,false\)/);assert.match(sql,/from public,anon,authenticated/);assert.match(sql,/to service_role/);
});

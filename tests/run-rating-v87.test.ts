import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {calculateRunRating,RUN_RATING_CHAPTERS,HELL_RUN_BONUS_STARS,HELL_RUN_BONUS_SCORE,type RunRatingGrades} from '../src/game/run-rating-v87.ts';
import {gradeRun,type ChapterGrade} from '../src/game/chapter-grades.ts';
import {parseLeaderboardSubmission,type LeaderboardSubmission} from '../src/game/leaderboard-contract-v82.ts';
import {createLeaderboardHandler,type LeaderboardBackendStore} from '../supabase/functions/hku-leaderboard/handler.ts';

const grades=(stars=4,score=80)=>Object.fromEntries(RUN_RATING_CHAPTERS.map(chapter=>[chapter,{chapter,stars,score,parts:[]}])) as Record<typeof RUN_RATING_CHAPTERS[number],ChapterGrade>;
function claim(difficulty:'standard'|'hell',chapters=grades()):LeaderboardSubmission{
 const rating=calculateRunRating(chapters,difficulty);
 return{runId:'run-v87',studentId:'M01',skillId:'shield',routeId:'hku',bossDifficulty:difficulty,stars:rating.stars,score:rating.score,completedAt:1_800_000_000_000,gameVersion:'8.7',chapters:Object.fromEntries(RUN_RATING_CHAPTERS.map(chapter=>[chapter,{stars:chapters[chapter].stars,score:chapters[chapter].score,mode:'standard'}])) as LeaderboardSubmission['chapters'],kind:'standard',assistedChapters:[],skippedChapters:[]};
}

test('ordinary means stay unchanged and complete Hell clears add 0.3 stars and 6 points once',()=>{
 assert.equal(HELL_RUN_BONUS_STARS,.3);assert.equal(HELL_RUN_BONUS_SCORE,6);
 const chapters=grades();chapters.alarm.stars=5;chapters.alarm.score=93;const before=structuredClone(chapters),normal=gradeRun(chapters,0),hell=gradeRun(chapters,0,'hell');
 assert.deepEqual(calculateRunRating(chapters),{complete:true,baseStars:4.2,baseScore:83,stars:4.2,score:83,bonusStars:0,bonusScore:0,hellBonus:false});
 assert.equal(normal.stars,4.2);assert.equal(normal.score,83);assert.equal(hell.stars,4.5);assert.equal(hell.score,89);assert.equal(hell.bonusStars,.3);assert.equal(hell.bonusScore,6);assert.equal(hell.hellBonus,true);
 assert.deepEqual(chapters,before);assert.deepEqual(gradeRun(chapters,0,'hell'),hell);
});

test('caps report the actual applied bonus and titles use the final difficulty-adjusted stars',()=>{
 const chapters=grades(5,98);chapters.alarm.stars=4;const rating=gradeRun(chapters,0,'hell');
 assert.equal(rating.baseStars,4.8);assert.equal(rating.stars,5);assert.equal(rating.score,100);assert.equal(rating.bonusStars,.2);assert.equal(rating.bonusScore,2);assert.equal(rating.titleId,'hku-legend');
 const capped=calculateRunRating(grades(5,100),'hell');assert.equal(capped.stars,5);assert.equal(capped.score,100);assert.equal(capped.bonusStars,0);assert.equal(capped.bonusScore,0);assert.equal(capped.hellBonus,true);
 const boostedTitle=grades(5,90);boostedTitle.alarm.stars=3;assert.equal(gradeRun(boostedTitle,0).titleId,'campus-pro');assert.equal(gradeRun(boostedTitle,0,'hell').titleId,'hku-legend');
});

test('missing, skipped or invalid chapter grades never receive a Hell bonus',()=>{
 for(const chapter of RUN_RATING_CHAPTERS){const incomplete:RunRatingGrades=grades();delete incomplete[chapter];const rating=calculateRunRating(incomplete,'hell');assert.equal(rating.complete,false);assert.equal(rating.hellBonus,false);assert.equal(rating.bonusStars,0);assert.equal(rating.bonusScore,0);}
 for(const bad of [{stars:NaN,score:80},{stars:4,score:Infinity},{stars:4.2,score:80},{stars:4,score:101}]){const invalid=grades();invalid.boss={chapter:'boss',parts:[],...bad};assert.equal(calculateRunRating(invalid,'hell').hellBonus,false);}
});

test('shared server validation accepts exactly the same capped Hell totals as frontend scoring',()=>{
 for(const chapters of [grades(),grades(5,98),grades(5,100)]){
  const payload=claim('hell',chapters);assert.deepEqual(parseLeaderboardSubmission(payload),payload);
  const base=calculateRunRating(chapters);if(base.stars!==payload.stars||base.score!==payload.score)assert.equal(parseLeaderboardSubmission({...payload,stars:base.stars,score:base.score}),null);
  assert.equal(parseLeaderboardSubmission({...payload,score:payload.score-1}),null);
 }
 const normal=claim('standard');assert.ok(parseLeaderboardSubmission(normal));assert.equal(parseLeaderboardSubmission({...normal,stars:4.3,score:86}),null);
 const hell=claim('hell');assert.equal(parseLeaderboardSubmission({...hell,chapters:{...hell.chapters,boss:{...hell.chapters.boss,mode:'assisted'}}}),null);assert.equal(parseLeaderboardSubmission({...hell,assistedChapters:['boss']}),null);
});

test('the HTTP boundary submits validated Hell bonuses and rejects a manually inflated ordinary claim',async()=>{
 const received:LeaderboardSubmission[]=[];
 const store:LeaderboardBackendStore={register:async()=>null,global:async()=>null,me:async()=>null,submit:async(_id,_hash,run)=>{received.push(run);return{version:1,accepted:true,improved:true,entry:{rank:1,playerId:'player-v87',nickname:'Player One',run}}}};
 const handler=createLeaderboardHandler({store,allowedOrigins:[],now:()=>1_800_000_000_100});
 const post=(run:unknown)=>handler(new Request('https://example.test/functions/v1/hku-leaderboard/best',{method:'POST',headers:{'Content-Type':'application/json','X-Device-Id':'12345678-1234-4234-8234-123456789abc',Authorization:'Bearer '+'ab'.repeat(32)},body:JSON.stringify({version:1,run})}));
 assert.equal((await post(claim('hell'))).status,200);assert.equal(received.length,1);assert.equal(received[0].stars,4.3);assert.equal(received[0].score,86);
 assert.equal((await post({...claim('standard'),stars:4.3,score:86})).status,400);assert.equal(received.length,1);
});

test('the append-only database migration mirrors the same complete-clear Hell formula and preserves access restrictions',()=>{
 const sql=readFileSync(new URL('../supabase/migrations/202612130002_hku_leaderboard_hell_bonus.sql',import.meta.url),'utf8');
 assert.match(sql,/create or replace function public\.hku_lb_submit_best/);assert.match(sql,/p_run->>'bossDifficulty'='hell'/);assert.match(sql,/v_expected_stars:=least\(5,v_expected_stars\+0\.3\)/);assert.match(sql,/v_expected_score:=least\(100,v_expected_score\+6\)/);
 assert.match(sql,/v_grade->>'mode'<>'standard'/);assert.match(sql,/from public,anon,authenticated/);assert.match(sql,/to service_role/);assert.match(sql,/v_old\.payload<>p_run/);assert.match(sql,/v_sum_stars::numeric\/5,1/);assert.match(sql,/v_sum_score::numeric\/5/);
});

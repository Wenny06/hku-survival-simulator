import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {calculateRunRating,calculateLegacyRunRating87,normalizeChapterRating107,RUN_RATING_CHAPTERS,HELL_RUN_BONUS_STARS,HELL_RUN_BONUS_SCORE,type RunRatingGrades} from '../src/game/run-rating-v87.ts';
import {gradeRun,gradeChapter,normalizeChapterGrade107,type ChapterGrade} from '../src/game/chapter-grades.ts';
import {parseLeaderboardSubmission,type LeaderboardSubmission} from '../src/game/leaderboard-contract-v82.ts';
import {createLeaderboardHandler,type LeaderboardBackendStore} from '../supabase/functions/hku-leaderboard/handler.ts';

const grades=(stars=4,score=80)=>Object.fromEntries(RUN_RATING_CHAPTERS.map(chapter=>[chapter,{chapter,stars,score,parts:[]}])) as Record<typeof RUN_RATING_CHAPTERS[number],ChapterGrade>;
function claim(difficulty:'standard'|'hell',chapters=grades()):LeaderboardSubmission{
 const normalized=Object.fromEntries(RUN_RATING_CHAPTERS.map(chapter=>[chapter,normalizeChapterRating107(chapter,chapters[chapter],chapters[chapter].assisted===true,difficulty)]));
 const modes=Object.fromEntries(RUN_RATING_CHAPTERS.map(chapter=>[chapter,chapters[chapter].assisted?'assisted':'standard'])) as Record<typeof RUN_RATING_CHAPTERS[number],'standard'|'assisted'>;
 const rating=calculateRunRating(normalized,difficulty,modes),assisted=RUN_RATING_CHAPTERS.filter(chapter=>modes[chapter]==='assisted');
 return{runId:'run-v87',studentId:'M01',skillId:'shield',routeId:'hku',bossDifficulty:difficulty,stars:rating.stars,score:rating.score,completedAt:1_800_000_000_000,gameVersion:'10.7',chapters:Object.fromEntries(RUN_RATING_CHAPTERS.map(chapter=>{const g=normalized[chapter];return[chapter,{stars:g.stars,score:g.score,mode:modes[chapter],...(g.baseStars===undefined?{}:{baseStars:g.baseStars,baseScore:g.baseScore})}]})) as LeaderboardSubmission['chapters'],kind:assisted.length?'assisted':'standard',assistedChapters:assisted,skippedChapters:[]};
}

test('ordinary means stay unchanged while Hell Boss earns full credit and a capped one-star ten-point run bonus',()=>{
 assert.equal(HELL_RUN_BONUS_STARS,1);assert.equal(HELL_RUN_BONUS_SCORE,10);
 const chapters=grades();chapters.alarm.stars=5;chapters.alarm.score=93;const before=structuredClone(chapters),normal=gradeRun(chapters,0),hell=gradeRun(chapters,0,'hell');
 assert.deepEqual(calculateRunRating(chapters),{complete:true,baseStars:4.2,baseScore:83,stars:4.2,score:83,bonusStars:0,bonusScore:0,hellBonus:false});
 assert.equal(normal.stars,4.2);assert.equal(normal.score,83);assert.equal(hell.baseStars,4.4);assert.equal(hell.baseScore,87);assert.equal(hell.stars,5);assert.equal(hell.score,97);assert.equal(hell.bonusStars,.6);assert.equal(hell.bonusScore,10);assert.equal(hell.hellBonus,true);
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
 const aided=grades();aided.runner.assisted=true;assert.ok(parseLeaderboardSubmission(claim('standard',aided)));assert.ok(parseLeaderboardSubmission(claim('hell',aided)));
});

test('the HTTP boundary submits validated Hell bonuses and rejects a manually inflated ordinary claim',async()=>{
 const received:LeaderboardSubmission[]=[];
 const store:LeaderboardBackendStore={register:async()=>null,global:async()=>null,me:async()=>null,submit:async(_id,_hash,run)=>{received.push(run);return{version:1,accepted:true,improved:true,entry:{rank:1,playerId:'player-v87',nickname:'Player One',run}}}};
 const handler=createLeaderboardHandler({store,allowedOrigins:[],now:()=>1_800_000_000_100});
 const post=(run:unknown)=>handler(new Request('https://example.test/functions/v1/hku-leaderboard/best',{method:'POST',headers:{'Content-Type':'application/json','X-Device-Id':'12345678-1234-4234-8234-123456789abc',Authorization:'Bearer '+'ab'.repeat(32)},body:JSON.stringify({version:1,run})}));
 assert.equal((await post(claim('hell'))).status,200);assert.equal(received.length,1);assert.equal(received[0].stars,5);assert.equal(received[0].score,94);
 assert.equal((await post({...claim('standard'),stars:4.3,score:86})).status,400);assert.equal(received.length,1);
});

test('the append-only database migration mirrors the same complete-clear Hell formula and preserves access restrictions',()=>{
 const sql=readFileSync(new URL('../supabase/migrations/202612130002_hku_leaderboard_hell_bonus.sql',import.meta.url),'utf8');
 assert.match(sql,/create or replace function public\.hku_lb_submit_best/);assert.match(sql,/p_run->>'bossDifficulty'='hell'/);assert.match(sql,/v_expected_stars:=least\(5,v_expected_stars\+0\.3\)/);assert.match(sql,/v_expected_score:=least\(100,v_expected_score\+6\)/);
 assert.match(sql,/v_grade->>'mode'<>'standard'/);assert.match(sql,/from public,anon,authenticated/);assert.match(sql,/to service_role/);assert.match(sql,/v_old\.payload<>p_run/);assert.match(sql,/v_sum_stars::numeric\/5,1/);assert.match(sql,/v_sum_score::numeric\/5/);
});


test('each final assisted chapter scores at sixty percent and no higher than three stars exactly once',()=>{
 for(const chapter of RUN_RATING_CHAPTERS)for(const [baseStars,baseScore,stars,score]of [[5,100,3,60],[4,80,2,48],[3,60,2,36],[2,40,1,24],[1,10,1,6],[2,100,2,60]]){
  const original={stars:baseStars,score:baseScore},adjusted=normalizeChapterRating107(chapter,original,true);
  assert.deepEqual(adjusted,{stars,score,baseStars,baseScore,assisted:true});
  assert.deepEqual(normalizeChapterRating107(chapter,adjusted,true),adjusted,'reload does not apply sixty percent again');
  const standard=normalizeChapterRating107(chapter,adjusted,false);assert.equal(standard.stars,baseStars);assert.equal(standard.score,baseScore);assert.equal(standard.assisted,false,'the winning attempt overrides old aid metadata');
  assert.deepEqual(original,{stars:baseStars,score:baseScore});
 }
});

test('real chapter score breakdowns retain one bounded deduction and Hell Boss retry losses are replaced by clear credit',()=>{
 for(const chapter of RUN_RATING_CHAPTERS){
  const input={remaining:100,escapeSeconds:2,helpGiven:2,energy:100,stamina:100,correctChoices:5,questions:5,survivalSeconds:35,retries:0};
  const standard=gradeChapter(chapter,input),aided=gradeChapter(chapter,{...input,assisted:true});
  assert.equal(aided.score,Math.round(standard.score*.6));assert.ok(aided.stars<=3);
  assert.equal(Math.round(aided.parts.reduce((sum,part)=>sum+part.points,0)),aided.score);
  assert.equal(aided.parts.filter(part=>part.id==='assistance-discount107').length,1);
  assert.deepEqual(normalizeChapterGrade107(aided,true),aided);
 }
 const hell=gradeChapter('boss',{bossDifficulty:'hell',bossTargetSeconds:45,survivalSeconds:45,retries:20,skillUsed:true,skillAt:0});
 assert.equal(hell.stars,5);assert.equal(hell.score,100);assert.equal(hell.baseScore,81);
 assert.deepEqual(hell.parts,[{id:'hell-clear107',en:'Hell challenge cleared',zh:'地狱挑战通关',points:100,max:100}]);
 assert.deepEqual(normalizeChapterGrade107(hell,false,'hell'),hell);
 const aidedHell=normalizeChapterGrade107(hell,true,'hell');assert.equal(aidedHell.score,49);assert.ok(aidedHell.stars<=3);
});

test('full-run means apply the aided chapter discount before the Hell bonus and skipped grades cannot claim it',()=>{
 const source=grades(3,60),mode={runner:'assisted'} as const;
 const normal=calculateRunRating(source,'standard',mode);assert.equal(normal.baseStars,2.8);assert.equal(normal.baseScore,55);assert.equal(normal.stars,2.8);assert.equal(normal.score,55);
 const hell=calculateRunRating(source,'hell',mode);assert.equal(hell.baseStars,3.2);assert.equal(hell.baseScore,63);assert.equal(hell.stars,4.2);assert.equal(hell.score,73);assert.equal(hell.bonusStars,1);assert.equal(hell.bonusScore,10);
 const blocked=calculateRunRating(source,'hell',{boss:'assisted'});assert.equal(blocked.hellBonus,false);assert.equal(blocked.bonusStars,0);assert.equal(blocked.bonusScore,0);
 const skipped=calculateRunRating(source,'hell',{metro:'story'});assert.equal(skipped.complete,false);assert.equal(skipped.hellBonus,false);
 assert.equal(calculateLegacyRunRating87(grades(),'hell').stars,4.3);assert.equal(calculateLegacyRunRating87(grades(),'hell').score,86,'old-card compatibility remains explicit and separate');
});

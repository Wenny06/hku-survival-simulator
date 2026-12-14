import test from 'node:test';
import assert from 'node:assert/strict';
import {gradeChapter,gradeRun,type GradeInput} from '../src/game/chapter-grades.ts';
import {BOSS_SECONDS,BOSS_HELL_SECONDS,bossDuration} from '../src/game/boss.ts';
import {CHAPTERS} from '../src/game/device-progress.ts';

test('the reported 98.7-point classroom clear rounds to99 and earns five stars without full energy',()=>{
 const input={energy:98,stamina:90,correctChoices:5,questions:5,timesPicked:0,retries:0};
 const grade=gradeChapter('classroom',input);
 assert.equal(grade.parts.find(part=>part.id==='resources')!.points,23.7);
 assert.equal(grade.score,99);assert.equal(grade.stars,5);
 const aided=gradeChapter('classroom',{...input,assisted:true});
 assert.equal(aided.baseScore,99);assert.equal(aided.baseStars,5);assert.equal(aided.score,59);assert.equal(aided.stars,3);
});

test('every successful ordinary chapter uses the same score thresholds without extra resource gates',()=>{
 const scores=new Set<number>();
 for(const chapter of CHAPTERS)for(const retries of [0,1,2,4,10])for(const energy of [0,25,50,75,98,99.9,100]){
  const input:GradeInput={hits:retries,escapeSeconds:2+retries,remaining:45-retries*10,bumps:retries*5,wrongAnswers:retries,helpGiven:2,retries,energy,stamina:80,correctChoices:5,questions:5,timesPicked:retries,survivalSeconds:BOSS_SECONDS};
  const grade=gradeChapter(chapter,input);scores.add(grade.score);
  const band=grade.score>=90?5:grade.score>=75?4:grade.score>=55?3:grade.score>=35?2:1;
  assert.equal(grade.stars,band,`${chapter}: ${grade.score} points, energy${energy}`);
 }
 for(const [min,max] of [[90,100],[75,89],[55,74],[35,54],[0,34]])assert.ok([...scores].some(score=>score>=min&&score<=max));
});

test('the new40-second Hell clear is full credit and keeps the existing capped whole-run bonus',()=>{
 assert.equal(BOSS_HELL_SECONDS,40);assert.equal(bossDuration('hell'),40);assert.equal(BOSS_SECONDS,35);
 for(const bossTargetSeconds of [undefined,40]){
  const boss=gradeChapter('boss',{bossDifficulty:'hell',bossTargetSeconds,survivalSeconds:40,retries:20,skillUsed:true,skillAt:0});
  assert.equal(boss.stars,5);assert.equal(boss.score,100);assert.equal(boss.parts[0].id,'hell-clear107');
  const ordinary=gradeChapter('classroom',{energy:50,stamina:50,correctChoices:5,questions:5});
  const grades=Object.fromEntries(CHAPTERS.map(chapter=>[chapter,chapter==='boss'?boss:{...ordinary,chapter}]));
  const hell=gradeRun(grades,0,'hell');
  assert.equal(hell.baseStars,4.2);assert.equal(hell.baseScore,90);
  assert.equal(hell.stars,5);assert.equal(hell.score,100);assert.equal(hell.bonusStars,.8);assert.equal(hell.bonusScore,10);
 }
 const premature=gradeChapter('boss',{bossDifficulty:'hell',bossTargetSeconds:40,survivalSeconds:35});
 assert.ok(!premature.parts.some(part=>part.id==='hell-clear107'));assert.ok(premature.score<100);
 const old=gradeChapter('boss',{bossTargetSeconds:45,survivalSeconds:35});
 assert.equal(old.parts.find(part=>part.id==='survival')!.points,38.9,'explicit historical45-second grading still uses its original target');
});

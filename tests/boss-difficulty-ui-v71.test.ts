import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Localizer} from '../src/i18n.ts';
import {bossDuration} from '../src/game/boss.ts';
import {bossDifficultyHTML,bossDifficultyName,bossTrainingGoal,bossDemoParameters} from '../src/boss-difficulty-v71.ts';

test('the finale offers two explicit, accessible choices with a standard default in both languages',()=>{
 for(const language of ['en','zh'] as const){
  const loc=new Localizer(language),initial=bossDifficultyHTML(loc);
  assert.equal((initial.match(/<button /g)||[]).length,2);
  assert.match(initial,/data-act="boss-difficulty:standard" aria-pressed="true"/);
  assert.match(initial,/data-act="boss-difficulty:hell" aria-pressed="false"/);
  assert.match(initial,/<fieldset[^>]+aria-describedby="bossDifficultyHint71"/);
  assert.match(initial,/<legend>[^<]+<\/legend>/);
  for(const difficulty of ['standard','hell'] as const){
   const html=bossDifficultyHTML(loc,difficulty),other=difficulty==='hell'?'standard':'hell';
   assert.ok(html.includes(bossDifficultyName(difficulty,loc)));
   assert.match(html,new RegExp(`data-act="boss-difficulty:${difficulty}" aria-pressed="true"`));
   assert.match(html,new RegExp(`data-act="boss-difficulty:${other}" aria-pressed="false"`));
   assert.ok(html.includes(String(bossDuration(difficulty))));
   assert.doesNotMatch(html,/data-act="begin|onclick=/,'choosing a difficulty cannot launch the challenge');
  }
 }
});

test('the story goal and demonstration finish use the selected production duration',()=>{
 assert.deepEqual(bossDemoParameters(),bossDemoParameters('standard'));
 const standard=bossDemoParameters('standard'),hell=bossDemoParameters('hell');
 assert.equal(standard.duration,35);assert.equal(hell.duration,40);
 assert.ok(hell.count>standard.count);assert.ok(hell.speed>standard.speed);
 for(const difficulty of ['standard','hell'] as const){
  const preview=bossDemoParameters(difficulty);assert.equal(preview.duration,bossDuration(difficulty));assert.equal(preview.loopSeconds,preview.duration+1);
  for(const language of ['en','zh'] as const){const goal=bossTrainingGoal(new Localizer(language),difficulty);assert.ok(goal.includes(String(bossDuration(difficulty))));assert.match(goal,language==='zh'?/两次/:/two skills/)}
 }
});

test('mode selection is confined to the Boss guide and its preview uses that mode throughout the loop',()=>{
 const ui=readFileSync(new URL('../src/training-ui.ts',import.meta.url),'utf8'),demo=readFileSync(new URL('../src/demo-guide.ts',import.meta.url),'utf8'),css=readFileSync(new URL('../src/boss-difficulty-v71.css',import.meta.url),'utf8');
 assert.match(ui,/boss\?bossDifficultyHTML\(loc,difficulty,skill\):''/);
 assert.match(ui,/boss\?bossTrainingGoal\(loc,difficulty,skill\):loc\.pick\(c\.goal\)/);
 assert.match(demo,/bossDifficulty\?:BossDifficulty/);
 assert.match(demo,/bossDemoParameters\(this\.selection\.bossDifficulty\)\.loopSeconds/);
 assert.match(demo,/this\.elapsed%this\.duration/);
 assert.match(demo,/until the \$\{preview\.duration\}-second finish/);
 assert.match(demo,/complete:t>preview\.duration-1/);
 assert.match(css,/grid-template-columns:repeat\(2,minmax\(0,1fr\)\)/);
 assert.match(css,/:focus-visible/);
});

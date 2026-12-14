import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Localizer} from '../src/i18n.ts';
import {TRAINING_COPY,TRAINING_CHAPTERS,trainingControlsText97,trainingControlsCode97} from '../src/game/training.ts';
import {ClassroomDemoPlayback,classroomDemoCue,CLASSROOM_DEMO_SECONDS} from '../src/demo-classroom.ts';
import {bossTrainingBeats,bossTrainingKeyboard} from '../src/boss-difficulty-v71.ts';

test('left-handed classroom captions and keycaps describe the same sleep and food controls throughout the real demonstration',()=>{
 const demo=new ClassroomDemoPlayback();let sleepSeen=false,eatSeen=false;
 for(let at=0;at<CLASSROOM_DEMO_SECONDS;at+=.25){
  demo.advanceTo(at);const cue=classroomDemoCue(demo);
  const shownKeys=cue.keys.map(key=>trainingControlsCode97(key,'classroom','left'));
  const pressed=demo.pressedKeys.map(key=>trainingControlsCode97(key,'classroom','left'));
  for(const code of shownKeys.concat(pressed))assert.ok(!['KeyZ','KeyE'].includes(code));
  for(const language of ['en','zh'] as const){
   const text=trainingControlsText97(cue[language],'classroom','left');
   assert.doesNotMatch(text,/\b[ZE]\b/);
   if(/\bZ\b/.test(cue[language])){sleepSeen=true;assert.match(text,/\bM\b/)}
   if(/\bE\b/.test(cue[language])){eatSeen=true;assert.match(text,/\bI\b/)}
  }
 }
 assert.equal(sleepSeen,true);assert.equal(eatSeen,true);
});

test('Boss guides use P on the left for both active skills and cannon; passive Ant stays automatic',()=>{
 const original=JSON.stringify(TRAINING_COPY);
 for(const language of ['en','zh'] as const){
  const loc=new Localizer(language);
  for(const skill of ['shield','laser','slow','pulse','aegis','supernova','cannon'] as const){
   const left=[...bossTrainingBeats(skill,'left')[language],bossTrainingKeyboard(loc,skill,'left')].join(' ');
   const right=[...bossTrainingBeats(skill)[language],bossTrainingKeyboard(loc,skill)].join(' ');
   assert.match(left,/\bP\b/);assert.doesNotMatch(left,/\bQ\b/);assert.match(right,/\bQ\b/);
  }
  for(const mode of ['right','left'] as const){
   const passive=[...bossTrainingBeats('ant',mode)[language],bossTrainingKeyboard(loc,'ant',mode)].join(' ');
   assert.doesNotMatch(passive,/\b[QP]\b/);
  }
 }
 assert.equal(JSON.stringify(TRAINING_COPY),original,'changing the controls cannot mutate shared default instructions');
});

test('control captions map full Latin key tokens beside Chinese too, without altering words, movement or incidental key games',()=>{
 const caption='Z 睡觉，E吃东西；按Z醒来 / ENERGY / SLEEP / WASD';
 assert.equal(trainingControlsText97(caption,'classroom','left'),'M 睡觉，I吃东西；按M醒来 / ENERGY / SLEEP / WASD');
 assert.equal(trainingControlsText97('Q开炮 / EQUIPPED SKILL','boss','left'),'P开炮 / EQUIPPED SKILL');
 for(const chapter of TRAINING_CHAPTERS){
  assert.equal(trainingControlsText97(caption,chapter,'right'),caption);
  for(const code of ['ArrowLeft','ArrowRight','KeyW','KeyA','KeyS','KeyD','Digit1','Space','Mouse'])assert.equal(trainingControlsCode97(code,chapter,'left'),code);
 }
 for(const chapter of ['alarm','metro','runner'] as const){
  assert.equal(trainingControlsText97(caption+' Q',chapter,'left'),caption+' Q');
  for(const key of ['KeyQ','KeyZ','KeyE'])assert.equal(trainingControlsCode97(key,chapter,'left'),key);
 }
 assert.equal(trainingControlsCode97('KeyQ','boss','left'),'KeyP');
 assert.equal(trainingControlsCode97('KeyZ','classroom','left'),'KeyM');
 assert.equal(trainingControlsCode97('KeyE','classroom','left'),'KeyI');
});

test('each introduction shares a visible Space start badge and preference sync keeps the demonstration timeline',()=>{
 const ui=readFileSync('src/training-ui.ts','utf8'),demo=readFileSync('src/demo-guide.ts','utf8');
 assert.match(ui,/class="button primary large training-start97" aria-keyshortcuts="Space" data-act="\$\{boss\?'begin-boss':'begin'\}"/);
 assert.match(ui,/\$\{pick\(loc,'begin'\)\}<\/span><kbd class="training-start-key97">Space<\/kbd>/);
 assert.match(ui,/controlKeys97\(handMode\)/);
 const sync=demo.slice(demo.indexOf(' sync(prefs:'),demo.indexOf(' restart(){'));
 assert.match(sync,/this\.prefs=\{\.\.\.prefs\}/);assert.match(sync,/this\.draw\(\)/);
 assert.doesNotMatch(sync,/restart\(|elapsed\s*=|new ClassroomDemoPlayback|new EncounterDemoPlayback|new RunnerDemoSchedule/);
 assert.match(demo,/handMode:this\.prefs\.handMode\?\?'right',controls:controlKeys97\(this\.prefs\.handMode\)/);
 assert.match(demo,/trainingControlsText97\(value,this\.chapter,this\.prefs\.handMode\)/);
});

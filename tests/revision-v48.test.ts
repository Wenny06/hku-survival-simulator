import test from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import {AssignmentBoss,BOSS_SKILL_COOLDOWN,BOSS_SKILL_USES} from '../src/game/boss.ts';
import {pointerActionAllowed} from '../src/game/input-policy.ts';
import {isolatedTrainingStorage,trainingChapter,TrainingCoach,TRAINING_COPY} from '../src/game/training.ts';
import {configureIPCharacters,IP_CHARACTERS} from '../src/game/ip-bank.ts';
import {RunnerV2,RUNNER_CONFIG} from '../src/game/runner-v2.ts';
import {QAPilot} from '../src/game/qa-pilot.ts';
const cards=['v3/ip','v4/ip-expansion','v48/ip-heroes','v48/ip-toons'].flatMap(dir=>JSON.parse(readFileSync('public/assets/'+dir+'/manifest.json','utf8')));
const advance=(boss:AssignmentBoss,seconds:number)=>{for(let i=0;i<Math.round(seconds*1000);i++){boss.moveTo(42,196);boss.hazards=[];boss.tick(.001)}};
const close=(a:number,b:number)=>assert.ok(Math.abs(a-b)<1e-6,`${a} != ${b}`);
test('two skills per boss attempt; second activates after the five-second effect and seven-second cooldown',()=>{
 assert.equal(BOSS_SKILL_COOLDOWN,7);assert.equal(BOSS_SKILL_USES,2);const b=new AssignmentBoss('F01',1);assert.equal(b.useSkill(),true);assert.equal(b.skillUsesLeft,1);assert.equal(b.useSkill(),false);advance(b,5);close(b.skillRemaining,0);assert.equal(b.useSkill(),false);close(b.skillCooldown,7);advance(b,6.999);assert.equal(b.useSkill(),false);advance(b,.001);assert.equal(b.skillReady,true);assert.equal(b.useSkill(),true);assert.equal(b.skillUsesLeft,0);advance(b,8);assert.equal(b.useSkill(),false);close(b.skillActivations[1],12);assert.equal(b.skillAt,0);
});
test('ordinary pause leaves cooldown and effect frozen; long skills still rest for seven seconds after expiry',()=>{
 const b=new AssignmentBoss('M01',1,true,'aegis');b.useSkill();advance(b,8);close(b.skillCooldown,0);close(b.skillRemaining,2);const paused=JSON.stringify(b);b.tick(0);b.tick(NaN);assert.equal(JSON.stringify(b),paused);assert.equal(b.useSkill(),false);advance(b,2);close(b.skillCooldown,7);assert.equal(b.useSkill(),false);advance(b,7);assert.equal(b.useSkill(),true);assert.equal(b.skillActivations.length,2);close(b.skillActivations[1],17);
});
test('retry restores both uses without sharing cooldown or effects with an earlier attempt',()=>{
 const old=new AssignmentBoss('M01',1);old.useSkill();advance(old,12);assert.equal(old.useSkill(),true);const fresh=new AssignmentBoss('M01',1);assert.equal(fresh.skillUsesLeft,2);assert.equal(fresh.skillCooldown,0);assert.equal(fresh.skillRemaining,0);assert.equal(fresh.useSkill(),true);
});
test('new image bank contains every requested character, five new Marvel heroes and no duplicate IDs',()=>{
 configureIPCharacters(cards);assert.equal(cards.length,36);assert.equal(IP_CHARACTERS.length,36);for(const id of ['iron-man','captain-america','thor','hulk','doctor-strange','dobby','olaf','chiikawa','peppa-pig','doraemon','patrick-star','spongebob','luffy','donald-trump'])assert.ok(cards.find(c=>c.id===id),id);assert.equal(new Set(cards.map(c=>c.id)).size,36);for(const c of cards){assert.ok(c.names.en&&c.names.zh&&c.category.en&&c.category.zh);assert.ok(c.silhouetteUrl&&c.revealUrl)}
});
test('expanded IP questions have four unique names, correct stable IDs and one-second queued penalties',()=>{
 configureIPCharacters(cards);const r=new RunnerV2(88,['sort','ip','football']),p=new QAPilot();for(let n=0;n<30000&&!(r.mode==='escalator'&&r.ip);n++){p.runner(r);r.tick(1/120)}assert.ok(r.ip);const q=r.ip!;assert.equal(new Set(q.choices.map(c=>c.id)).size,4);assert.ok(q.choices.some(c=>c.id===q.answerId));const wrong=q.choices.find(c=>c.id!==q.answerId)!.id,before=r.doorWait;assert.equal(r.answerIP(wrong),false);close(r.doorWait,before+1);assert.equal(RUNNER_CONFIG.memoryPreview,2);assert.equal(RUNNER_CONFIG.encounterSymbolTime,3);assert.equal(RUNNER_CONFIG.memoryInput,Infinity);
});
test('typing stays keyboard-only while sorting, face puzzles, choices and the boss accept pointer play',()=>{
 for(const action of ['step:Space','qte:KeyJ','action:sleep','action:eat'])for(const phase of ['alarm','metro','runner','classroom','boss'])assert.equal(pointerActionAllowed(action,phase,true),false,action+phase);
 for(const action of ['math:2','ip:olaf','rps:paper','sort:0','sort-check','piece:2','slot:3','match:0','balance:left','timing-tap'])assert.equal(pointerActionAllowed(action,'runner'),true);
 assert.equal(pointerActionAllowed('action:notes','classroom',true),true);assert.equal(pointerActionAllowed('action:notes','classroom',false),false);assert.equal(pointerActionAllowed('answer:p','classroom'),true);assert.equal(pointerActionAllowed('skill','boss'),true);assert.equal(pointerActionAllowed('skill','runner'),false);for(const action of ['training-play','begin','lang','pause','start','cast-view:U01'])assert.equal(pointerActionAllowed(action,'menu'),true);
});
test('the rehearsal uses a private storage snapshot and cannot alter coins, selection or completion records',()=>{
 const data=new Map([['coins','80'],['history','original']]),real={getItem:(k:string)=>data.get(k)??null,setItem:(k:string,v:string)=>{data.set(k,v)}};const mock=isolatedTrainingStorage(real);assert.equal(mock.getItem('coins'),'80');mock.setItem('coins','999');mock.setItem('history','changed');assert.equal(real.getItem('coins'),'80');assert.equal(real.getItem('history'),'original');assert.equal(mock.getItem('coins'),'999');assert.equal(trainingChapter('runner'),'runner');assert.equal(trainingChapter('bogus'),null);
});
test('coach only pauses the first appearance of a live mechanic, accepts its displayed keys, and has no next-step gating',()=>{
 const c=new TrainingCoach(),cue={id:'sort',en:'Swap',zh:'交换',keys:['Digit1'],x:640,y:600,wait:true};assert.equal(c.visit(cue,false),false);assert.equal(c.visit(cue,true),true);assert.equal(c.input('KeyX',cue),false);assert.equal(c.input('Digit1',cue),true);assert.equal(c.visit(cue,true),false);for(const copy of Object.values(TRAINING_COPY))assert.ok(copy.story.en&&copy.story.zh&&copy.goal.en&&copy.goal.zh);
 const main=readFileSync('src/main.ts','utf8'),ui=readFileSync('src/training-ui.ts','utf8');assert.match(main,/if\(rehearsal\)\{this.trainingWon=win/);assert.match(ui,/new DemoGuide/);assert.doesNotMatch(main,/TutorialPlayer|GuidedPractice|data-hold=|data-press=|guide-next/);assert.doesNotMatch(ui,/createElement\('iframe'\)|data-act=\"training-play\"|guide-next|Next step/);
});

test('visible movement aliases also release the matching continuous training cue',()=>{for(const [id,key,shown]of [['walk','ArrowUp','KeyW'],['dodge','ArrowLeft','KeyA'],['jump','ArrowUp','Space']]){const c=new TrainingCoach(),cue={id,en:'Move',zh:'移动',keys:[shown],x:0,y:0,wait:true};assert.ok(c.visit(cue,true));assert.ok(c.input(key,cue));assert.equal(c.waiting,null)}});

test('every new silhouette has exact reveal alpha, true transparency, and only Trump retains the red clue',()=>{const result=execFileSync('python',['-c',`import json,numpy as np;from PIL import Image
for folder in ['ip-heroes','ip-toons']:
 for c in json.load(open('public/assets/v48/'+folder+'/manifest.json')):
  a=np.array(Image.open('public'+c['silhouetteUrl']).convert('RGBA'));b=np.array(Image.open('public'+c['revealUrl']).convert('RGBA'))
  assert a.shape==(400,320,4) and np.array_equal(a[:,:,3],b[:,:,3]),c['id']
  assert a[:,:,3].min()==0 and a[:,:,3].max()==255,c['id']
  colors=np.any(a[:,:,:3]!=0,axis=2)&(a[:,:,3]>0)
  if c['id']=='donald-trump':assert colors.sum()>1000
  else:assert not colors.any(),c['id']
print('20 aligned transparent pairs')`],{encoding:'utf8'});assert.match(result,/20 aligned transparent pairs/)});

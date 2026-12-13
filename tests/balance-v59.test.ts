import test from 'node:test';
import assert from 'node:assert/strict';
import {RunnerV2,encounterStorySeconds,RUNNER_CONFIG,balanceParameters} from '../src/game/runner-v2.ts';
import {EncounterDemoPlayback} from '../src/demo-encounter.ts';
import {incidentHTML} from '../src/runner-view.ts';
import {Localizer} from '../src/i18n.ts';

function balance(seed=1,assisted=false){const r=new RunnerV2(seed);r.assisted=assisted;r.obstacles=[];r.distance=2449;r.tick(1/680);r.encounter!.game='balance';r.tick(.65+encounterStorySeconds(r.encounter!.kind)+RUNNER_CONFIG.eventInstructionTime);return r}

test('the enlarged green area grants stability at formerly outside positions without changing the decay beyond it',()=>{
 for(const assisted of [false,true])for(const side of [-1,1] as const){
  const r=balance(19,assisted),q=r.encounter!.balance!,p=balanceParameters(assisted);
  r.setBalanceDirection(side);r.setBalanceDirection(0);q.velocity=0;q.position=side*(assisted?.29:.24);q.progress=.2;
  r.tick(.001);assert.ok(q.progress>.2,'a point inside the newly widened region earns real progress');
  q.position=side*(p.steadyLimit+.08);q.velocity=0;q.progress=.2;r.tick(.001);
  assert.ok(Math.abs(q.progress-(.2-.001*p.decay))<1e-8,'outside the larger region keeps the existing decay rule');
 }
});

test('the widened live and demonstration rails are drawn from their actual scoring bounds',()=>{
 const loc=new Localizer('en');
 for(const assisted of [false,true]){
  const r=balance(17,assisted),p=balanceParameters(assisted),html=incidentHTML(r.encounter!,loc,()=>''),width=p.steadyLimit*88;
  assert.ok(html.includes(`left:${50-p.steadyLimit*44}%;width:${width}%`));
  assert.ok(width>(assisted?.24:.18)*88);
 }
 const demo=new EncounterDemoPlayback('balance'),p=balanceParameters();
 assert.equal(demo.encounter.balance!.steadyLimit,p.steadyLimit);
 assert.ok(incidentHTML(demo.encounter,loc,()=>'').includes(`left:${50-p.steadyLimit*44}%;width:${p.steadyLimit*88}%`));
});

test('green area covering the initial marker never automatically progresses without player steering',()=>{
 for(const assisted of [false,true])for(let seed=1;seed<=100;seed++){
  const r=balance(seed,assisted);assert.ok(Math.abs(r.encounter!.balance!.position)<r.encounter!.balance!.steadyLimit);
  for(let n=0;n<8*120;n++)r.tick(1/120);
  assert.notEqual(r.encounter!.stage,'outcome',`${seed}/${assisted}`);assert.equal(r.encounter!.balance!.progress,0);assert.equal(r.encounter!.balance!.acted,false);
 }
});

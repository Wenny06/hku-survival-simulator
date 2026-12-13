import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Localizer} from '../src/i18n.ts';
import {renderVitalsCoach,updateVitalsCoach,vitalsCoachView,type VitalsCoachModel} from '../src/vitals-coach-v70.ts';
import '../src/copy-v70.ts';

const model=(extra:Partial<VitalsCoachModel>={}):VitalsCoachModel=>({energy:100,stamina:100,blockedActions:[],mode:'playing',professor:'teaching',activeAction:null,...extra});

test('each inclusive 50 threshold shows exactly its own recovery key, and recovery above both hides the coach',()=>{
 for(const language of ['en','zh'] as const){
  const loc=new Localizer(language);
  assert.equal(vitalsCoachView(model(),loc).visible,false);
  for(const kind of ['energy','stamina'] as const){
   const other=kind==='energy'?'stamina':'energy';
   const view=vitalsCoachView(model({[kind]:50,blockedActions:['notes']}),loc);
   assert.equal(view.visible,true);assert.equal(view.rows.find(row=>row.kind===kind)!.visible,true);assert.equal(view.rows.find(row=>row.kind===other)!.visible,false);
   assert.equal(view.rows.find(row=>row.kind===kind)!.key,kind==='energy'?'Z':'E');assert.match(view.title,/1/);
   assert.match(view.rows.find(row=>row.kind===kind)!.instruction,kind==='energy'?/Z/:/E/);
   assert.equal(vitalsCoachView(model({[kind]:50.001}),loc).visible,false);
  }
  const both=vitalsCoachView(model({energy:20,stamina:10,blockedActions:['notes','water','thinking','laptop','book']}),loc);
  assert.deepEqual(both.rows.filter(row=>row.visible).map(row=>row.key),['Z','E']);assert.match(both.title,/5/);
  for(const mode of ['quiz','won','lost'])assert.equal(vitalsCoachView(model({energy:0,mode}),loc).visible,false);
 }
});

test('the reminder never asks for a forbidden nap or meal while the professor watches or while food is finishing',()=>{
 for(const language of ['en','zh'] as const){
  const loc=new Localizer(language);
  for(const professor of ['looking','question','feedback']){
   const view=vitalsCoachView(model({energy:40,stamina:40,professor}),loc);
   for(const row of view.rows){assert.equal(row.waiting,true);assert.equal(row.urgent,false);assert.match(row.instruction,language==='zh'?/等讲课时/:/Wait for the lecture/)}
  }
  const nap=vitalsCoachView(model({energy:40,activeAction:'sleep'}),loc).rows[0];assert.equal(nap.recovering,true);assert.match(nap.instruction,language==='zh'?/醒来/:/wake/);
  const bite=vitalsCoachView(model({stamina:40,activeAction:'eat'}),loc).rows[1];assert.equal(bite.recovering,true);assert.match(bite.instruction,language==='zh'?/等待.*吃完/:/finish/);
  for(const [kind,action,key] of [['energy','sleep','Z'],['stamina','eat','E']] as const){
   const row=vitalsCoachView(model({[kind]:40,activeAction:action,professor:'looking'}),loc).rows.find(row=>row.kind===kind)!;
   assert.equal(row.urgent,true);assert.equal(row.waiting,false);assert.equal(row.key,key);assert.match(row.instruction,language==='zh'?/立即按/:/Press/);
  }
 }
});

class FakeNode{
 hidden=false;
 writes=0;
 value='';
 style:{animationPlayState?:string}={};
 classes=new Set<string>();
 children=new Map<string,FakeNode>();
 classList={add:(name:string)=>this.classes.add(name),toggle:(name:string,force?:boolean)=>{const on=force??!this.classes.has(name);if(on)this.classes.add(name);else this.classes.delete(name);return on}};
 get textContent(){return this.value}
 set textContent(value:string){this.writes++;this.value=value}
 querySelector(selector:string){return this.children.get(selector)||null}
}
function fakeTree(){
 const root=new FakeNode(),coach=new FakeNode(),warning=new FakeNode(),heading=new FakeNode();
 root.children.set('#vitalsCoach70',coach);root.children.set('#vitalsWarning',warning);coach.children.set('[data-vital-heading]',heading);
 const rows=(['energy','stamina'] as const).map(kind=>{const row=new FakeNode(),title=new FakeNode(),instruction=new FakeNode();row.children.set('[data-vital-title]',title);row.children.set('[data-vital-instruction]',instruction);coach.children.set(`[data-vital-row="${kind}"]`,row);return{kind,row,title,instruction}});
 return{root,coach,warning,heading,rows};
}

test('per-frame updates preserve mounted animation elements and freeze paused/gentle alerts',()=>{
 const {root,coach,warning,heading,rows}=fakeTree(),loc=new Localizer('en'),state=model({energy:50,blockedActions:['notes']});
 updateVitalsCoach(root as unknown as ParentNode,state,loc);assert.equal(coach.hidden,false);assert.equal(warning.hidden,false);assert.ok(warning.classes.has('vitals-warning70'));assert.equal(warning.style.animationPlayState,'running');
 assert.equal(rows[0].row.hidden,false);assert.equal(rows[1].row.hidden,true);const words=rows.map(row=>[row.title.writes,row.instruction.writes]);const titleWrites=heading.writes;
 for(let n=0;n<120;n++)updateVitalsCoach(root as unknown as ParentNode,state,loc);
 assert.equal(heading.writes,titleWrites);assert.deepEqual(rows.map(row=>[row.title.writes,row.instruction.writes]),words);assert.equal(coach.children.get('[data-vital-row="energy"]'),rows[0].row);
 updateVitalsCoach(root as unknown as ParentNode,state,loc,true,true);assert.ok(coach.classes.has('is-paused'));assert.ok(coach.classes.has('is-gentle'));assert.ok(warning.classes.has('vitals-warning70-still'));assert.equal(warning.style.animationPlayState,'paused');
 updateVitalsCoach(root as unknown as ParentNode,model(),loc);assert.equal(coach.hidden,true);assert.equal(warning.hidden,true);assert.equal(warning.style.animationPlayState,'paused');
});

test('the mounted keyboard diagram has both real letters and restrained, optional motion within its safe layout budget',()=>{
 const html=renderVitalsCoach(),css=readFileSync(new URL('../src/vitals-coach-v70.css',import.meta.url),'utf8');
 assert.match(html,/<kbd>Z<\/kbd>/);assert.match(html,/<kbd>E<\/kbd>/);assert.match(html,/aria-live="polite"/);assert.equal((html.match(/data-vital-row=/g)||[]).length,2);
 assert.match(css,/left:calc\(300\*var\(--u\)\)/);assert.match(css,/top:calc\(230\*var\(--u\)\)/);assert.match(css,/max-height:calc\(126\*var\(--u\)\)/);assert.ok(230+126<367,'coach stops before seated/crouched heads');
 assert.match(css,/vital-key70 1\.4s/);assert.match(css,/vital-environment70 2\.6s/);assert.match(css,/is-paused[^}]*animation-play-state:paused/);assert.match(css,/prefers-reduced-motion:reduce/);assert.match(css,/pointer-events:none/);
 for(const language of ['en','zh'] as const){const loc=new Localizer(language),copy=loc.t('classroom.resources');for(const value of ['50','40','30','20','10','0'])assert.ok(copy.includes(value));assert.match(copy,/1\.65/);assert.ok(copy.includes('Z')&&copy.includes('E'));assert.equal(loc.t('vitalsLocked',{n:6}).includes('6'),true)}
});

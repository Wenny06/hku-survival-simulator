import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {ProfessorExpressionCycle,PROFESSOR_EXPRESSION_ART,professorExpressionPool,type ProfessorContext} from '../src/game/professor-expressions-v60.ts';

const contexts:ProfessorContext[]=['teaching','looking','question','feedback','callout','quiz','failure','success'];
test('each new professor line chooses a contextual image without immediately repeating',()=>{
 for(const stage of ['world','portrait'] as const)for(const context of contexts){
  const a=new ProfessorExpressionCycle(stage,7025),b=new ProfessorExpressionCycle(stage,7025),pool=professorExpressionPool(context,stage),seen=new Set<string>();
  assert.equal(a.begin(context,0),b.begin(context,0));seen.add(a.key);
  for(let n=1;n<=100;n++){
   const before=a.key;a.tick(45);b.tick(45);assert.equal(a.key,before,'long sentences do not animate the face');
   a.use(context,n);b.use(context,n);
   assert.equal(a.key,b.key);assert.ok(pool.includes(a.key));if(pool.length>1)assert.notEqual(a.key,before);else assert.equal(a.key,before);seen.add(a.key);
   assert.equal(a.kind,PROFESSOR_EXPRESSION_ART[a.key].kind);
  }
  assert.deepEqual([...seen].sort(),[...pool].sort());
  if(stage==='world')assert.ok([...seen].every(key=>!PROFESSOR_EXPRESSION_ART[key as keyof typeof PROFESSOR_EXPRESSION_ART].microphone));
 }
 for(const context of ['callout','quiz'] as const){const pool=professorExpressionPool(context);assert.ok(pool.filter(key=>!PROFESSOR_EXPRESSION_ART[key].microphone).length>pool.length/2,'ordinary gestures are the majority, with funny microphones still available')}
});

test('the distant professor always faces the board while teaching, including the first frame and every return from a front-facing state',()=>{
 assert.deepEqual(professorExpressionPool('teaching','world'),['v2-prof-board']);
 for(let seed=0;seed<256;seed++){
  const cycle=new ProfessorExpressionCycle('world',seed);
  assert.equal(cycle.key,'v2-prof-board','no front-facing initial frame');
  for(const context of contexts){
   cycle.use(context,context+':line');
   assert.equal(cycle.use('teaching',context+':return'),'v2-prof-board');
   for(let n=0;n<8;n++){cycle.tick(.5);assert.equal(cycle.use('teaching',context+':lecture:'+n),'v2-prof-board')}
  }
 }
});

test('rendering, long active time, repeated line notifications and pause cannot flicker a sentence',()=>{
 const a=new ProfessorExpressionCycle('portrait',42),b=new ProfessorExpressionCycle('portrait',42);a.begin('quiz','question:1');b.begin('quiz','question:1');const first=a.key;
 for(let n=0;n<100;n++){a.use('quiz','question:1');a.use('quiz');assert.equal(a.key,first);assert.equal(a.elapsed,0)}
 a.tick(50,true);for(const invalid of [NaN,Infinity,-1,0])a.tick(invalid);assert.equal(a.key,first);assert.equal(a.elapsed,0);
 a.tick(500);assert.equal(a.key,first);assert.equal(a.elapsed,500);a.use('quiz','question:1');assert.equal(a.key,first);assert.equal(a.elapsed,500);
 a.use('quiz','question:2');b.use('quiz','question:2');assert.equal(a.key,b.key);assert.notEqual(a.key,first);assert.equal(a.elapsed,0);
 const previous=a.key;a.use('failure','failure:1');assert.ok(professorExpressionPool('failure').includes(a.key));assert.notEqual(a.key,previous);assert.equal(a.elapsed,0);
 a.end();const ended=a.key;a.tick(20);assert.equal(a.key,ended);assert.equal(a.elapsed,0);assert.equal(a.active,false);
});

test('an explicitly begun next sentence can change expression within the same context',()=>{
 const a=new ProfessorExpressionCycle('portrait',68);a.begin('callout');const first=a.key;
 a.tick(2.5);a.begin('callout');assert.notEqual(a.key,first);assert.equal(a.elapsed,0);
});

test('all contextual professor images already exist in the approved runtime registry with matching crop kind',()=>{
 const rows=['public/assets/v2/root-manifest.json','public/assets/v49/journal/manifest.json','public/assets/v54/professor/manifest.json'].flatMap(file=>JSON.parse(readFileSync(file,'utf8')));
 for(const[key,metadata]of Object.entries(PROFESSOR_EXPRESSION_ART)){
  const row=rows.find(row=>row.key===key);assert.ok(row,key);assert.ok(existsSync('public'+row.url),key);
  assert.equal(metadata.kind,key.startsWith('v2-')?'full':'bust');
  assert.ok(row.width>0&&row.height>row.width);
 }
});

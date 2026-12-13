import test from 'node:test';
import assert from 'node:assert/strict';
import {phaseUsesIris,worldUsesIris} from '../src/transition-policy-v62.ts';
import {IrisClock} from '../src/scene-iris-v60.ts';

test('all five demonstrations hand off to play immediately while other phase transitions retain the iris',()=>{
 for(const chapter of ['alarm','metro','runner','classroom'])assert.equal(phaseUsesIris('tutorial',chapter),false);
 assert.equal(phaseUsesIris('boss-tutorial','boss'),false);
 for(const [from,to]of [['menu','sleep'],['sleep','tutorial'],['alarm','gate'],['metro','train'],['runner','tutorial'],['classroom','boss-tutorial'],['boss','result']])assert.equal(phaseUsesIris(from,to),true);
});

test('incident enter/exit bypass the iris without suppressing any staircase or campus change',()=>{
 for(const route of ['hku','admiralty'])for(let floor=0;floor<4;floor++){
  const key=(mode:string,f=floor)=>`runner:${route}:${f}:${mode}`;
  for(const [a,b]of [['run','encounter'],['encounter','run'],['encounter','encounter']])assert.equal(worldUsesIris(key(a),key(b)),false);
  for(const [a,b]of [['run','escalator'],['escalator','run'],['encounter','escalator'],['escalator','encounter'],['run','door']])assert.equal(worldUsesIris(key(a),key(b)),true);
  assert.equal(worldUsesIris(key('encounter'),key('run',floor+1)),true);
 }
 assert.equal(worldUsesIris('home:day','home:rain'),true);
 assert.equal(worldUsesIris('runner:hku:0:encounter','runner:admiralty:0:run'),true);
});

test('check-in loading, face puzzle, scan and seating do not iris while the next chapter still does',()=>{
 const modes=['door','loading','puzzle','scanning','seated'];
 for(const route of ['hku','admiralty'])for(const from of modes)for(const to of modes){
  assert.equal(worldUsesIris(`runner:${route}:3:${from}`,`runner:${route}:3:${to}`),false,`${from} -> ${to}`);
 }
 assert.equal(phaseUsesIris('runner','tutorial'),true);
 assert.equal(worldUsesIris('runner:hku:2:escalator','runner:hku:3:door'),true);
 assert.equal(worldUsesIris('runner:hku:3:puzzle','runner:admiralty:3:scanning'),true);
});

test('bypassed incident keys commit immediately and do not leave a stale request that freezes play',()=>{
 const iris=new IrisClock();let current='runner:hku:0:run',commits=0;
 for(const next of ['runner:hku:0:encounter','runner:hku:0:run','runner:hku:0:encounter','runner:hku:0:run']){
  if(worldUsesIris(current,next))iris.request(next,()=>{current=next;commits++});else{current=next;commits++}
  assert.equal(current,next);assert.equal(iris.active,false);
 }
 assert.equal(commits,4);assert.equal(worldUsesIris(current,'runner:hku:0:escalator'),true);
});

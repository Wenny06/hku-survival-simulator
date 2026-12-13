import test from 'node:test';
import assert from 'node:assert/strict';
import {IrisClock,IRIS_CLOSE_SECONDS,IRIS_OPEN_SECONDS,IRIS_FULL_RADIUS} from '../src/scene-iris-v60.ts';

test('iris covers every corner, closes before committing exactly once, then reveals the new scene',()=>{
 assert.ok(IRIS_FULL_RADIUS>Math.hypot(640,360));
 const iris=new IrisClock(),commits:Array<{stage:string;aperture:number}>=[];
 assert.ok(iris.request('metro',()=>commits.push({stage:iris.stage,aperture:iris.aperture})));
 assert.equal(iris.stage,'closing');assert.equal(iris.aperture,1);
 iris.tick(IRIS_CLOSE_SECONDS/2);assert.equal(commits.length,0);assert.ok(Math.abs(iris.aperture-.5)<1e-9);
 iris.tick(IRIS_CLOSE_SECONDS/2);assert.deepEqual(commits,[{stage:'closing',aperture:0}]);assert.equal(iris.stage,'opening');assert.equal(iris.aperture,0);
 iris.tick(IRIS_OPEN_SECONDS/2);assert.ok(Math.abs(iris.aperture-.5)<1e-9);assert.equal(commits.length,1);
 iris.tick(IRIS_OPEN_SECONDS/2);assert.equal(iris.active,false);assert.equal(iris.aperture,1);
 iris.tick(30);assert.equal(commits.length,1);
});

test('pause and invalid deltas freeze the iris and cannot consume a scene request',()=>{
 const iris=new IrisClock();let commits=0;iris.request('runner',()=>commits++);iris.tick(.1);
 const before={stage:iris.stage,progress:iris.progress,aperture:iris.aperture};
 for(const dt of [0,-1,NaN,Infinity])iris.tick(dt);
 iris.tick(20,true);assert.deepEqual({stage:iris.stage,progress:iris.progress,aperture:iris.aperture},before);assert.equal(commits,0);
 iris.tick(.14);assert.equal(commits,1);assert.equal(iris.stage,'opening');
});

test('busy requests cannot replace a pending scene, and cancellation prevents stale commits',()=>{
 const iris=new IrisClock(),calls:string[]=[];iris.request('alarm',()=>calls.push('alarm'));
 assert.equal(iris.request('boss',()=>calls.push('boss')),false);assert.equal(iris.key,'alarm');
 iris.tick(.1);iris.cancel();iris.tick(10);assert.deepEqual(calls,[]);assert.equal(iris.active,false);
 iris.request('metro',()=>calls.push('metro'));iris.tick(10);assert.deepEqual(calls,['metro']);assert.equal(iris.active,false);
});

test('the first scene opens only and reduced motion commits immediately without waiting for a future tick',()=>{
 const iris=new IrisClock();assert.ok(iris.open('home'));assert.equal(iris.stage,'opening');assert.equal(iris.aperture,0);iris.tick(IRIS_OPEN_SECONDS);assert.equal(iris.active,false);
 let commits=0;assert.ok(iris.request('classroom',()=>commits++,true));assert.equal(commits,1);assert.equal(iris.active,false);assert.equal(iris.aperture,1);
 assert.ok(iris.open('home',true));assert.equal(iris.active,false);iris.tick(100);assert.equal(commits,1);
});

test('cancelling at the full-black callback never resurrects a cancelled reveal',()=>{
 const iris=new IrisClock();let commits=0;iris.request('result',()=>{commits++;iris.cancel()});iris.tick(10);
 assert.equal(commits,1);assert.equal(iris.stage,'idle');assert.equal(iris.aperture,1);
});

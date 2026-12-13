import test from 'node:test';
import assert from 'node:assert/strict';
import {CANNON_COLUMN_WIDTH,CANNON_FLIGHT_SECONDS} from '../src/game/skills.ts';
import {cannonLaunchPoint,cannonShotVisual,cannonRecoil,paintCannonMortar} from '../src/cannon-mortar.ts';
import {paintSkillFX} from '../src/skill-fx.ts';
const near=(a:number,b:number)=>assert.ok(Math.abs(a-b)<1e-7,`${a} != ${b}`);
function fakeContext(){
 const calls:Array<{name:string,args:unknown[]}>=[];
 const ctx=new Proxy({}, {get(_target,key){return(...args:unknown[])=>{calls.push({name:String(key),args});return undefined}},set(){return true}}) as CanvasRenderingContext2D;
 return{ctx,calls};
}

test('the held-weapon muzzle anchors each rocket independently while the hero moves',()=>{
 const shot={x:600,y:500,age:0},frame={x:820,y:560,width:1280,muzzle:{x:842,y:480}};
 assert.deepEqual(cannonLaunchPoint(shot,frame),{x:622,y:420});
 assert.deepEqual(cannonLaunchPoint({...shot,muzzle:{x:631,y:415}},frame),{x:631,y:415},'exact per-character shot metadata takes priority');
 const preview={x:162,y:205,width:324,preview:true,muzzle:{x:206,y:65}};assert.deepEqual(cannonLaunchPoint({x:162,y:205,age:0},preview),{x:206,y:65});
 const before=cannonShotVisual({...shot,muzzle:{x:622,y:420}},frame),after=cannonShotVisual({...shot,muzzle:{x:622,y:420}},{...frame,x:1000,y:610,muzzle:{x:1030,y:520}});assert.deepEqual(before,after,'moving the hero cannot drag an already-fired rocket');
});

test('an upright rocket travels vertically with exterior travelling shockwaves matching the three-column width',()=>{
 const shot={x:600,y:500,age:0,muzzle:{x:624,y:418}},frame={width:1280};
 const start=cannonShotVisual(shot,frame)!,flight=cannonShotVisual({...shot,age:.35},frame)!,late=cannonShotVisual({...shot,age:.6},frame)!;
 assert.deepEqual(start.shell,shot.muzzle);near(flight.shell.x,start.shell.x);near(late.shell.x,start.shell.x);assert.ok(flight.shell.y<start.shell.y);assert.ok(late.shell.y<flight.shell.y);assert.equal(start.muzzleFlash,1);assert.equal(late.muzzleFlash,0);
 assert.equal(flight.waves.length,3);for(const wave of flight.waves){assert.ok(wave.radiusX>14&&wave.radiusY>35,'shockwaves remain outside the actual rocket sprite');assert.ok(wave.radiusX<=CANNON_COLUMN_WIDTH/2);assert.ok(wave.alpha>0&&wave.alpha<1)}
 near(flight.corridor.right-flight.corridor.left,CANNON_COLUMN_WIDTH);assert.equal(flight.corridor.bottom,500);
 assert.deepEqual(cannonShotVisual({...shot,age:.35},frame),flight,'a frozen active age keeps the visual paused');
 assert.equal(cannonShotVisual({...shot,age:CANNON_FLIGHT_SECONDS},frame),null);for(const age of [-1,NaN,Infinity])assert.equal(cannonShotVisual({...shot,age},frame),null);
 assert.equal(cannonRecoil(0),0);assert.ok(cannonRecoil(.06)>.99);assert.equal(cannonRecoil(.12),0);assert.equal(cannonRecoil(NaN),0);
});

test('the renderer uses the generated rocket and travelling rings without any ground launcher or full-height blast rectangles',()=>{
 const f=fakeContext(),projectile={} as CanvasImageSource,shots=[{x:300,y:500,age:.5,muzzle:{x:320,y:420}},{x:450,y:520,age:.3,muzzle:{x:471,y:440}},{x:600,y:540,age:.1,muzzle:{x:625,y:460}}];
 paintCannonMortar(f.ctx,{x:820,y:580,width:1280,height:720,shots,ammo:0,projectile,muzzle:{x:843,y:500}});
 const images=f.calls.filter(c=>c.name==='drawImage');assert.equal(images.length,3);assert.ok(images.every(c=>c.args[0]===projectile));assert.ok(images.every(c=>c.args[3]===28&&c.args[4]===70),'the upright projectile stays legible at28×70');assert.equal(f.calls.filter(c=>c.name==='ellipse').length,18,'all three rockets carry three exterior shockwaves with cream inner accents');
 assert.equal(f.calls.some(c=>c.name==='roundRect'),false,'no separate tube, tripod or ground plate is drawn');assert.equal(f.calls.some(c=>c.name==='createRadialGradient'),false,'no shield is introduced');
 assert.ok(f.calls.filter(c=>c.name==='fillRect').every(c=>Math.abs(Number(c.args[2]))<10&&Math.abs(Number(c.args[3]))<10),'only tiny trail/crest pixels are filled, never full-height columns');
 for(const call of f.calls)for(const value of call.args)if(typeof value==='number')assert.ok(Number.isFinite(value));
});

test('the real skill overlay draws no extra held-body or ground object while idle and forwards the exact muzzle/sprite on fire',()=>{
 const f=fakeContext(),canvas={width:1280,height:720,getContext:()=>f.ctx} as unknown as HTMLCanvasElement;
 paintSkillFX(canvas,{skill:'cannon',age:99,remaining:0,x:640,y:562,width:1280,height:720,cannonShots:[],ammo:3});
 assert.ok(f.calls.some(c=>c.name==='clearRect'));assert.equal(f.calls.some(c=>['fillRect','roundRect','drawImage','ellipse'].includes(c.name)),false,'the character artwork alone holds the launcher before firing');
 const projectile={} as CanvasImageSource;paintSkillFX(canvas,{skill:'cannon',age:.1,remaining:0,x:640,y:562,width:1280,height:720,cannonShots:[{x:640,y:562,age:.1,muzzle:{x:665,y:478}}],ammo:2,muzzle:{x:665,y:478},projectile});
 assert.ok(f.calls.some(c=>c.name==='drawImage'&&c.args[0]===projectile));
});

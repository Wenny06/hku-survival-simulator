import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {CHARACTERS} from '../src/game/config.ts';
import {FIXED_CAST} from '../src/game/fixed-cast.ts';
import {cannonHeldGeometry,cannonHeldKey,CANNON_HELD_ORIGIN,CANNON_HELD_MUZZLES,CANNON_HELD_STUDENTS} from '../src/cannon-held-v78.ts';
const near=(a:number,b:number)=>assert.ok(Math.abs(a-b)<1e-7,`${a} != ${b}`);

test('every approved student has a distinct transparent held-launcher pose and a valid cannon muzzle',()=>{
 const students=[...CHARACTERS,...FIXED_CAST.map(s=>s.id)],entries=JSON.parse(readFileSync('public/assets/v78/manifest.json','utf8')),hashes=new Set();
 assert.deepEqual(CANNON_HELD_STUDENTS,students);assert.equal(students.length,14);
 for(const id of students){const entry=entries.find((e:any)=>e.key===cannonHeldKey(id));assert.ok(entry,id);const bytes=readFileSync('public'+entry.url);assert.equal(bytes.subarray(1,4).toString(),'PNG');assert.equal(bytes.readUInt32BE(16),512);assert.equal(bytes.readUInt32BE(20),768);assert.equal(bytes[25],6,'RGBA alpha');hashes.add(createHash('sha256').update(bytes).digest('hex'));const m=CANNON_HELD_MUZZLES[id];assert.ok(m.x>256&&m.x<492,id+' muzzle sits beside head');assert.ok(m.y>20&&m.y<250,id+' muzzle is near head rather than below torso')}
 assert.equal(hashes.size,14,'each student retains their own appearance');const rocket=entries.find((e:any)=>e.key==='v78-rocket');assert.ok(rocket);const bytes=readFileSync('public'+rocket.url);assert.equal(bytes.readUInt32BE(16),128);assert.equal(bytes.readUInt32BE(20),320);assert.equal(bytes[25],6);
});

test('all held poses share the same exact foot line while each muzzle scales into play, shop and teaching coordinates',()=>{
 for(const id of CANNON_HELD_STUDENTS)for(const frame of [{x:640,feetY:605,width:76,height:114},{x:162,feetY:329,width:187,height:280},{x:870,feetY:615,width:76,height:114}]){
  const g=cannonHeldGeometry(id,frame);near(g.top+frame.height*CANNON_HELD_ORIGIN,frame.feetY);assert.ok(g.muzzle.x>frame.x);assert.ok(g.muzzle.y<frame.feetY-frame.height*.6);near((g.muzzle.x-g.left)/frame.width,CANNON_HELD_MUZZLES[id].x/512);near((g.muzzle.y-g.top)/frame.height,CANNON_HELD_MUZZLES[id].y/768);
 }
});

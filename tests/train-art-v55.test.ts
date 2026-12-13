import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {REPAIRED_TRAIN_STUDENTS,trainSceneKey} from '../src/game/train-art-v55.ts';
import {CHARACTERS,type StudentId} from '../src/game/config.ts';
import {FIXED_CAST} from '../src/game/fixed-cast.ts';

test('the four affected train scenes resolve to repaired complete art, preserving all other identities',()=>{
 const manifest=JSON.parse(readFileSync(new URL('../public/assets/v55/train/manifest.json',import.meta.url),'utf8'));
 assert.deepEqual(manifest.map((x:{student:string})=>x.student),REPAIRED_TRAIN_STUDENTS);
 for(const e of manifest){
  assert.equal(trainSceneKey(e.student),e.key);
  assert.deepEqual([e.width,e.height],[1280,720]);
  assert.equal(e.integratedCharacter,true);
  assert.ok(existsSync(new URL('../public'+e.sourceFile,import.meta.url)));
  const bytes=readFileSync(new URL('../public'+e.url,import.meta.url));
  assert.equal(createHash('sha256').update(bytes).digest('hex'),e.sha256);
  assert.ok(bytes.length>50000);
 }
 for(const id of ['M01','F01','M02','F02'] as StudentId[])assert.equal(trainSceneKey(id),'v2-train-'+id);
 for(const id of ['U02','U05','U06','U07','U09','U10'] as StudentId[])assert.equal(trainSceneKey(id),'v47-train-'+id);
});

test('all fourteen student train plates resolve to distinct existing integrated artwork in the shared route renderer',()=>{
 const students=[...CHARACTERS,...FIXED_CAST.map(student=>student.id)],keys=students.map(trainSceneKey);
 assert.equal(students.length,14);assert.equal(new Set(keys).size,14);assert.equal(trainSceneKey('U08'),'v55-train-U08');
 const manifests=['v2/scenes-manifest.json','v47/cast-a/manifest.json','v47/cast-b/manifest.json','v55/train/manifest.json'];
 const assets=manifests.flatMap(file=>JSON.parse(readFileSync(new URL('../public/assets/'+file,import.meta.url),'utf8')));
 for(const student of students){const key=trainSceneKey(student),item=assets.find((entry:{key:string})=>entry.key===key);assert.ok(item,student+' train asset is registered');assert.ok(existsSync(new URL('../public'+item.url,import.meta.url)),student+' train artwork exists');assert.deepEqual([item.width,item.height],[1280,720])}
 const main=readFileSync(new URL('../src/main.ts',import.meta.url),'utf8');assert.match(main,/this\.bg\(trainSceneKey\(session\.studentId\),/,'both routes select the same student-specific carriage plate before arrival');
});

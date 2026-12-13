import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {FAILURE_STUDENTS,failureAvatarKey,failureAvatarHTML} from '../src/failure-avatar-v62.ts';
import {CHARACTERS} from '../src/game/config.ts';
import {FIXED_CAST} from '../src/game/fixed-cast.ts';

const root=new URL('../',import.meta.url);
const manifest=JSON.parse(readFileSync(new URL('public/assets/v52/expressions/manifest.json',root),'utf8')) as {key:string;url:string;width:number;height:number;emotion:string;runtimeSha256:string}[];
const path=(key:string)=>manifest.find(entry=>entry.key===key)?.url||'';

test('every playable identity has its own authored worried failure face, never a neutral or another student',()=>{
 assert.deepEqual([...FAILURE_STUDENTS].sort(),[...CHARACTERS,...FIXED_CAST.map(s=>s.id)].sort());
 const hashes=new Set<string>();
 for(const student of FAILURE_STUDENTS){
  const key=failureAvatarKey(student),entry=manifest.find(e=>e.key===key);assert.ok(entry,student);assert.equal(entry.emotion,'worried');assert.equal(entry.width,256);assert.equal(entry.height,320);
  const bytes=readFileSync(new URL('public'+entry.url,root));assert.equal(bytes.subarray(1,4).toString(),'PNG');const hash=createHash('sha256').update(bytes).digest('hex');assert.equal(hash,entry.runtimeSha256);hashes.add(hash);
  const html=failureAvatarHTML(student,path);assert.ok(html.includes(`data-failure-student="${student}"`));assert.ok(html.includes(`src="${entry.url}"`));assert.match(html,/data-failure-expression="dejected"/);assert.doesNotMatch(html,/-front|-happy|-victory|stumble/);
 }
 assert.equal(hashes.size,14);
});

test('standard and embedded failure panels use the same selected identity without spending or cycling anything',()=>{
 for(const student of FAILURE_STUDENTS){
  const normal=failureAvatarHTML(student,path),compact=failureAvatarHTML(student,path,true);
  assert.match(compact,/failure-avatar62-compact/);assert.ok(normal.includes(path(failureAvatarKey(student))));assert.ok(compact.includes(path(failureAvatarKey(student))));
  assert.equal((normal.match(/<img\b/g)||[]).length,1);assert.equal((compact.match(/<img\b/g)||[]).length,1);assert.doesNotMatch(normal,/data-act=|<button|<canvas|on\w+=/);
 }
 const css=readFileSync(new URL('src/failure-avatar-v62.css',root),'utf8');
 assert.match(css,/failure-shoulder-drop62 \.65s ease-out both/);assert.doesNotMatch(css,/infinite/);assert.match(css,/@media\(prefers-reduced-motion:reduce\)/);assert.match(css,/object-fit:contain/);
});

test('legacy unknown identities have a safe current-student fallback and asset attributes stay escaped',()=>{
 const html=failureAvatarHTML('diy-retired',()=>'/sprite?q="<test>&');assert.ok(html.includes('data-failure-student="M01"'));assert.ok(html.includes('src="/sprite?q=&quot;&lt;test&gt;&amp;"'));assert.equal(failureAvatarKey('diy-retired'),'v52-portrait-M01-worried');
});

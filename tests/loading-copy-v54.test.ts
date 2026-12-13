import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {join} from 'node:path';
import {execFileSync} from 'node:child_process';
import {BOOK_STUDENT_STICKERS,bookVisualHTML,loadingSceneHTML} from '../src/loading-journal.ts';
import {Localizer} from '../src/i18n.ts';

const allSource=(dir:string):string[]=>readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()?allSource(join(dir,e.name)):e.name.endsWith('.ts')?[join(dir,e.name)]:[]);
test('Chinese DDL wording is consistent across all runtime source copy',()=>{
 for(const file of allSource('src'))assert.equal(readFileSync(file,'utf8').includes('死线'),false,file);
 for(const file of ['src/game/earned-titles.ts','src/game/fixed-cast.ts','src/game/story.ts','src/dialogue-v52.ts','src/event-arrival-v53.ts'])assert.match(readFileSync(file,'utf8'),/DDL/,file);
});
test('six distinct approved student stickers occupy the six faces of the same two non-intersecting book leaves',()=>{
 assert.deepEqual(BOOK_STUDENT_STICKERS.map(s=>s.id),['U10','U02','U01','M01','U03','U09']);
 for(const scene of ['day','rain','sunset']){
  const html=bookVisualHTML(scene);
  assert.equal((html.match(/class="book-turning-leaf"/g)||[]).length,2);
  assert.equal((html.match(/class="book-character-sticker"/g)||[]).length,6);
  assert.deepEqual([...html.matchAll(/data-book-student="([^"]+)"/g)].map(m=>m[1]),BOOK_STUDENT_STICKERS.map(s=>s.id));
  for(const image of BOOK_STUDENT_STICKERS){assert.ok(html.includes(image.url));assert.equal((html.match(new RegExp('data-book-student="'+image.id+'"','g'))||[]).length,1,image.id+' appears on exactly one face')}
  const faces=[...html.matchAll(/class="(book-resting-page book-(?:left|right)-page|book-leaf-front|book-leaf-back)">[\s\S]*?<figure[^>]+data-book-student="([^"]+)"/g)];
  assert.equal(faces.length,6,'each of the two resting pages and four leaf faces has a student');
  assert.deepEqual(faces.map(face=>face[2]),BOOK_STUDENT_STICKERS.map(s=>s.id));
  assert.doesNotMatch(html,/Matthew|Aurora|Luna|Celine|Nico|Hugo|<h[1-6]|<p\b|<button\b/);
  for(const language of ['en','zh'] as const){const loading=loadingSceneHTML({loc:new Localizer(language),bg:'/assets/scene.png',scene,muted:false},95);assert.ok(loading.includes(html));assert.equal((loading.match(/id="loadPercent"/g)||[]).length,1)}
 }
 const manifests=['public/assets/manifest.json','public/assets/v47/cast-a/manifest.json','public/assets/v47/cast-b/manifest.json'].flatMap(f=>JSON.parse(readFileSync(f,'utf8')));
 for(const image of BOOK_STUDENT_STICKERS){const record=manifests.find(r=>r.key===image.key);assert.equal(record?.url,image.url)}
 const files=BOOK_STUDENT_STICKERS.map(s=>'public'+s.url);
 const output=execFileSync('python',['-c',`from PIL import Image
import json,sys
for f in json.loads(sys.argv[1]):
 im=Image.open(f);assert im.mode=='RGBA';a=im.getchannel('A');assert a.getextrema()==(0,255);assert a.getbbox()
print('6 approved non-empty transparent students')`,JSON.stringify(files)],{encoding:'utf8'});
 assert.match(output,/6 approved non-empty transparent students/);
});

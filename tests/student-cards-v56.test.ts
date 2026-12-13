import test from 'node:test';
import assert from 'node:assert/strict';
import {renderStudentCard} from '../src/student-cards-v56.ts';
import {castLibraryHTML} from '../src/cast-ui.ts';
import {CHARACTERS,type StudentId} from '../src/game/config.ts';
import {FIXED_CAST,FixedRoster,getSkill} from '../src/game/fixed-cast.ts';
import {Workshop,WORKSHOP_KEY} from '../src/game/workshop.ts';
import {Localizer} from '../src/i18n.ts';

class Storage{data=new Map<string,string>();getItem(k:string){return this.data.get(k)??null}setItem(k:string,v:string){this.data.set(k,v)}}
const art=(key:string,cls='',alt='')=>`<img src="/actual/${key}.png" class="${cls}" alt="${alt}">`;
function setup(owned:string[]=[]){const storage=new Storage();storage.setItem(WORKSHOP_KEY,JSON.stringify({version:1,coins:1000,owned,avatars:[],claims:[],chapterClaims:[],clearCredits:{}}));const wallet=new Workshop(storage),roster=new FixedRoster(storage,wallet);return{storage,wallet,roster}}
function buttonContents(html:string){return [...html.matchAll(/<button\b[^>]*>([\s\S]*?)<\/button>/g)].map(m=>m[1])}

test('all14 cards share one selection face and a separate equipment button without nested buttons',()=>{
 const {roster}=setup(FIXED_CAST.map(s=>'cast-'+s.id));
 for(const lang of ['en','zh'] as const)for(const id of [...CHARACTERS,...FIXED_CAST.map(s=>s.id)] as StudentId[]){
  const loc=new Localizer(lang),fixed=FIXED_CAST.find(s=>s.id===id),html=renderStudentCard({id,index:0,selected:false,cleared:false,loc,art,roster});
  assert.equal((html.match(/<button\b/g)||[]).length,2,id);assert.equal((html.match(/<\/button>/g)||[]).length,2);for(const content of buttonContents(html))assert.doesNotMatch(content,/<button\b/);
  assert.match(html,/class="student-card student-card56"/);assert.ok(html.includes(`data-act="${fixed?'cast-select:':'character:'}${id}"`));assert.ok(html.includes(`data-act="gear:${id}"`));assert.match(html,/class="card-select56"/);assert.match(html,/class="card-gear56"/);assert.match(html,/aria-pressed="false"/);
  assert.ok(html.includes('char-'+id+'-front'));assert.ok(html.includes(loc.pick(getSkill(roster.nativeSkill(id)))));if(fixed){assert.ok(html.includes(loc.pick(fixed.quote)));assert.doesNotMatch(html,/cast-purchase|cast-preview/)}
 }
});

test('selected and cleared presentation is independent of equipment and rendering spends no coins',()=>{
 const q=setup(['cast-U10']);assert.equal(q.wallet.purchaseFixed('skill-laser'),'bought');assert.equal(q.roster.equip('U10','laser'),true);const before=q.storage.getItem(WORKSHOP_KEY),coins=q.wallet.coins,loc=new Localizer('zh');
 const html=renderStudentCard({id:'U10',index:1,selected:true,cleared:true,loc,art,roster:q.roster});assert.match(html,/student-card56 selected/);assert.match(html,/aria-pressed="true"/);assert.ok(html.includes(loc.pick(getSkill('pulse'))));assert.ok(html.includes('✧ '+loc.t('profile.badge')));assert.ok(html.includes('data-act="gear:U10"'));assert.equal(q.wallet.coins,coins);assert.equal(q.storage.getItem(WORKSHOP_KEY),before);assert.equal(q.roster.selectedId,null);assert.equal(q.roster.skill('U10').id,'laser');
});

test('the collection lists only owned students with the same quote/signature layout and starts unselected',()=>{
 const q=setup(['cast-U01','cast-U10']),loc=new Localizer('en');const before=q.storage.getItem(WORKSHOP_KEY),html=castLibraryHTML(q.wallet,q.roster,null,loc,art,id=>id==='U10');
 assert.equal((html.match(/<article\b/g)||[]).length,2);assert.equal((html.match(/class="card-select56"/g)||[]).length,2);assert.equal((html.match(/class="card-gear56"/g)||[]).length,2);assert.equal((html.match(/aria-pressed="false"/g)||[]).length,2);assert.doesNotMatch(html,/aria-pressed="true"|cast-view:|cast-purchase/);
 for(const id of ['U01','U10']){const student=FIXED_CAST.find(s=>s.id===id)!;assert.ok(html.includes(student.quote.en));assert.ok(html.includes('data-act="gear:'+id+'"'))}assert.doesNotMatch(html,/data-act="cast-select:U02"/);assert.equal(q.storage.getItem(WORKSHOP_KEY),before);assert.equal(q.roster.selectedId,null);
 const selected=castLibraryHTML(q.wallet,q.roster,'U10',loc,art,id=>id==='U10');assert.equal((selected.match(/aria-pressed="true"/g)||[]).length,1);assert.ok(selected.includes(loc.t('profile.badge')));
});

test('a collection with no unlocked students retains its existing store invitation',()=>{
 const q=setup(),loc=new Localizer('zh'),html=castLibraryHTML(q.wallet,q.roster,null,loc,art);assert.match(html,/collection-empty/);assert.ok(html.includes('data-act="shop"'));assert.doesNotMatch(html,/data-act="gear:|class="card-select56"/);assert.equal(q.wallet.coins,1000);
});

test('only completed students receive the bilingual double-click caption within their card',()=>{
 const q=setup(FIXED_CAST.map(s=>'cast-'+s.id)),before=q.storage.getItem(WORKSHOP_KEY);
 for(const lang of ['en','zh'] as const)for(const id of [...CHARACTERS,...FIXED_CAST.map(s=>s.id)] as StudentId[])for(const selected of [false,true]){
  const loc=new Localizer(lang),shown=renderStudentCard({id,index:0,selected,cleared:true,loc,art,roster:q.roster}),hidden=renderStudentCard({id,index:0,selected,cleared:false,loc,art,roster:q.roster});
  assert.ok(shown.includes(lang==='zh'?'双击角色卡，查看通关详情':'Double-click for clear details'),id);
  assert.equal((shown.match(/class="card-clear-hint67"/g)||[]).length,1);
  assert.ok(shown.includes(`aria-describedby="card-clear-hint67-${id}"`));
  assert.ok(shown.includes(`data-card-passport-id="${id}"`));assert.ok(shown.includes('aria-keyshortcuts="Alt+Enter"'));
  assert.doesNotMatch(hidden,/data-card-passport-id|aria-keyshortcuts/);
  const gear=shown.match(/<button[^>]*class="card-gear56"[^>]*>/)![0];assert.doesNotMatch(gear,/data-card-passport-id|aria-keyshortcuts/);
  assert.match(shown,/<button[^>]*class="card-gear56"[^>]*>[\s\S]*?<\/button><small[^>]*class="card-clear-hint67"[\s\S]*?<\/small><\/article>$/);
  assert.equal((shown.match(/<button\b/g)||[]).length,2);assert.doesNotMatch(hidden,/card-clear-hint67|Double-click|双击/);
 }
 const collection=castLibraryHTML(q.wallet,q.roster,null,new Localizer('zh'),art,id=>id==='U01'||id==='U10');
 assert.equal((collection.match(/class="card-clear-hint67"/g)||[]).length,2);assert.match(collection,/card-clear-hint67-U01/);assert.match(collection,/card-clear-hint67-U10/);
 assert.equal(q.storage.getItem(WORKSHOP_KEY),before);assert.equal(q.roster.selectedId,null);
});

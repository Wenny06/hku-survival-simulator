import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync,existsSync} from 'node:fs';
import {AlarmModel,MetroModel,RunnerModel} from '../src/game/models.ts';import {ClassroomModel} from '../src/game/classroom.ts';import {QAPilot} from '../src/game/qa-pilot.ts';import {AssetRegistry} from '../src/game/asset-registry.ts';import {CHARACTERS,ROUTES} from '../src/game/config.ts';import {DICTIONARY,Localizer} from '../src/i18n.ts';
const assets=JSON.parse(readFileSync(new URL('../public/assets/manifest.json',import.meta.url),'utf8'));const registry=new AssetRegistry(assets);
test('319 runtime resources and 43 offline audio cues are actually present',()=>{
 assert.equal(registry.entries.length,319);
 for(const a of registry.entries){assert.ok(a.width>0&&a.height>0);assert.ok(existsSync(new URL('../public'+a.url,import.meta.url)),a.key)}
 const audio=JSON.parse(readFileSync(new URL('../public/assets/audio/manifest.json',import.meta.url),'utf8'));assert.equal(audio.length,43);for(const a of audio){assert.ok(existsSync(new URL('../public'+a.url,import.meta.url)),a.key);assert.ok(a.origin.includes('synth'))}
});
test('four students have every gameplay pose and both routes have their separate plates',()=>{
 for(const c of CHARACTERS){assert.equal(registry.characterKeys(c).length,32);for(const p of ['front','run0','jump','stumble','climb','sleep0','sleep1','portrait','class_idle','class_notes','class_water','class_thinking','class_laptop','class_book','class_eye','class_called','top_up0','top_down0','top_left0','top_right0'])assert.ok(registry.get('char-'+c+'-'+p))}
 for(const r of ROUTES)assert.ok(registry.get('bg-B06-'+r));
});
for(const c of CHARACTERS)for(const route of ROUTES)test(`${c} × ${route}: four-rule integration completes with the same abilities`,()=>{
 const p=new QAPilot();let a=new AlarmModel(),m=new MetroModel(),r=new RunnerModel(),cl=new ClassroomModel(7025);let frames=0;
 while(a.mode==='playing'&&frames++<3000){p.alarm(a,1/60);a.tick(1/60)}assert.equal(a.mode,'won');assert.equal(a.hits,0);assert.equal(a.streak,5);
 frames=0;while(m.mode==='playing'&&frames++<3000)p.metro(m,1/60);assert.equal(m.mode,'won');assert.ok(m.remaining>0);
 frames=0;const floors=new Set<number>(),waits:Record<string,number>={door:0,loading:0};let beforeScan=0;
 while(!['won','lost'].includes(r.mode)&&frames++<12000){p.runner(r);if(r.mode==='escalator')floors.add(r.floor);if(r.mode==='door'||r.mode==='loading')waits[r.mode]+=1/60;if(r.mode==='scanning'&&!beforeScan)beforeScan=r.remaining;r.tick(1/60)}
 assert.equal(r.mode,'won');assert.deepEqual([...floors],[0,1,2]);assert.equal(r.helpGiven,2);assert.ok(waits.door>=10&&waits.door<10.1);assert.ok(waits.loading>=2&&waits.loading<2.1);assert.equal(r.remaining,beforeScan);
 frames=0;while(!['won','lost'].includes(cl.mode)&&frames++<9000){p.classroom(cl);cl.tick(.025+(frames%3)*.004)}assert.equal(cl.mode,'won');assert.equal(cl.elapsed,60);
});
test('dictionary has complete English and Chinese values; switching does not touch rules',()=>{
 const l=new Localizer();for(const [key,value]of Object.entries(DICTIONARY)){assert.ok(value.en.trim(),key);assert.ok(value.zh.trim(),key)}
 const r=new RunnerModel();r.tick(2);const snapshot=JSON.stringify(r);l.setLanguage('zh');assert.equal(l.t('brand'),'港大生存模拟器');assert.equal(JSON.stringify(r),snapshot);assert.equal(l.t('floor',{n:2}),'楼层 2 / 3');
});
test('retry constructions reset only the current model, not prior immutable results',()=>{
 const report={character:'F01',route:'hku',trainRemaining:12.5};const r=new RunnerModel();r.elapsed=119;r.tick(2);assert.equal(r.mode,'lost');const retry=new RunnerModel();assert.equal(retry.floor,0);assert.equal(retry.remaining,120);assert.deepEqual(report,{character:'F01',route:'hku',trainRemaining:12.5});
});

import test from 'node:test';
import assert from 'node:assert/strict';
import {Localizer} from '../src/i18n.ts';
import {newIncidentHTML} from '../src/incident-games-v76.ts';
import {interactiveIncidentHTML,incidentControlStripHTML} from '../src/incident-games-v77.ts';
import {createDemoEncounter} from '../src/demo-encounter.ts';
import {needleCanFire,NEEDLE_FLIGHT_SECONDS} from '../src/game/precision-incidents-v77.ts';

test('pairs show mouse and every supported keyboard alternative together without covering the ten clickable cards',()=>{
 for(const language of ['en','zh'] as const){
  const loc=new Localizer(language),r=createDemoEncounter('pairs'),e=r.encounter!,html=newIncidentHTML(e,loc,()=>{throw Error('A hidden face must not request artwork')})!;
  const strip=incidentControlStripHTML('pairs',loc);
  assert.ok(html.startsWith(strip));assert.equal((html.match(/incident77-controls--pairs/g)||[]).length,1);
  assert.ok(strip.includes(loc.t('incident77.mouseClick')));assert.ok(strip.includes('incident77-mouse'));
  assert.match(strip,/<kbd>↑↓←→<\/kbd>/);assert.match(strip,/<kbd>WASD<\/kbd>/);assert.match(strip,/<kbd>Enter<\/kbd>/);assert.match(strip,/<kbd>Space<\/kbd>/);assert.doesNotMatch(strip,/<button/);
  const buttons=[...html.matchAll(/<button\b[^>]*data-act="pairs:(\d+)"[^>]*>/g)];
  assert.equal(buttons.length,10);assert.deepEqual(buttons.map(match=>Number(match[1])),Array.from({length:10},(_,i)=>i));
  for(const button of buttons)assert.doesNotMatch(button[0],/disabled/);
  assert.equal(r.selectPair(Number(buttons[8][1])),true);assert.notEqual(e.pairs!.faces[8],null);
  assert.match(loc.t('eventHowPairs'),language==='en'?/mouse.*arrow keys \/ WASD.*Enter \/ Space/:/鼠标.*方向键／WASD.*Enter／空格/);
 }
});

test('needle uses a SPACE key graphic as the primary control and keeps its accessible click equivalent',()=>{
 for(const language of ['en','zh'] as const){
  const loc=new Localizer(language),r=createDemoEncounter('needle'),e=r.encounter!,strip=incidentControlStripHTML('needle',loc),html=interactiveIncidentHTML(e,loc)!;
  assert.ok(html.startsWith(strip));assert.match(strip,/<kbd class="incident77-space">SPACE<\/kbd>/);assert.doesNotMatch(strip,/Enter|click|点击/);
  assert.match(html,/<button[^>]*data-act="needle-fire"[^>]*><kbd>SPACE<\/kbd>/);
  assert.equal(loc.t('eventHowNeedle'),language==='en'?'SPACE / click Fire to insert a pin into a gap.':'SPACE／点击发射，把针插进空隙。');
  assert.doesNotMatch(loc.t('eventHowNeedle'),/first pin|three pins|slower|第1根|3根|加速/);
  assert.equal(loc.t('incident77.needleCollision'),language==='en'?'Try this pin again.':'再试这一根。');
  assert.equal(loc.t('incident77.needleDeflected'),language==='en'?'Blocked! This pin retries automatically.':'撞针了，自动重试这一根。');
  assert.doesNotMatch(loc.t('eventHowNeedle'),/Enter/);
  for(let n=0;n<1800&&!needleCanFire(e.needle!);n++)r.tick(1/120);
  assert.equal(r.fireNeedle(),true);assert.equal(e.needle!.pins.length,9);assert.equal(e.needle!.phase,'flying');r.tick(NEEDLE_FLIGHT_SECONDS);assert.equal(e.needle!.pins.length,10);
  const success=interactiveIncidentHTML(e,loc)!;assert.ok(success.includes(loc.t('incident77.needleNext')));assert.match(success,/data-act="needle-fire" disabled/);assert.equal(e.failures,0);
 }
});

test('sugar-cookie instruction retains the left mouse / held trackpad and release distinction',()=>{
 for(const language of ['en','zh'] as const){
  const loc=new Localizer(language),html=interactiveIncidentHTML(createDemoEncounter('dalgona').encounter!,loc)!;
  assert.match(html,language==='en'?/left mouse button.*press and hold the trackpad.*release to lift/:/按住鼠标左键.*按住触控板.*松开抬针/);
  assert.doesNotMatch(html,/incident77-controls--needle|incident77-controls--pairs/);
 }
});

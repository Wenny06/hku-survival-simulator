import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Localizer} from '../src/i18n.ts';
import {interactiveIncidentHTML,interactiveIncidentRenderKey,updateIncidentMotion} from '../src/incident-games-v77.ts';
import {createDemoEncounter,EncounterDemoPlayback,RunnerDemoSchedule,DEMO_EVENT_DURATIONS} from '../src/demo-encounter.ts';
import {StairDemoPlayback,STAIR_DEMO_SECONDS} from '../src/demo-stairs-v77.ts';
import {NEEDLE_FIRE_ANGLE,NEEDLE_FLIGHT_SECONDS,NEEDLE_DEFLECT_SECONDS,NEEDLE_RESET_HINT_SECONDS} from '../src/game/precision-incidents-v77.ts';

test('cookie artwork shares the exact 340×300 model contour and exposes a clear break-and-retry state',()=>{
 for(const language of ['en','zh'] as const){
  const model=createDemoEncounter('dalgona'),e=model.encounter!,q=e.dalgona!,loc=new Localizer(language),initial=interactiveIncidentHTML(e,loc)!;
  assert.match(initial,/viewBox="0 0 340 300"/);assert.match(initial,/data-dalgona-board/);assert.equal((initial.match(/data-trace-cell=/g)||[]).length,120);assert.doesNotMatch(initial,/<img|<image/);
  assert.match(initial,language==='zh'?/鼠标左键.*触控板.*松开抬针/:/left mouse button.*trackpad.*release to lift/);
  for(const point of q.points)assert.ok(initial.includes(`x1="${point.x}" y1="${point.y}"`));assert.match(initial,/data-act="dalgona-retry" hidden/);
  const first=q.points[0];model.startDalgonaTrace(first.x,first.y);model.moveDalgonaTrace(0,0);model.tick(.31);assert.equal(q.broken,true);
  const broken=interactiveIncidentHTML(e,loc)!;assert.match(broken,/aria-keyshortcuts="Space" data-act="dalgona-retry"><span>/);assert.match(broken,/<kbd>Space<\/kbd>/);assert.ok(broken.includes(loc.t('incident77.cookieBroken')));assert.match(loc.t('incident77.cookieBroken'),/Space/);assert.match(broken,/dalgona77-board is-broken/);assert.match(broken,/dalgona77-fractures/);assert.match(broken,/incident77-status is-wrong/);assert.doesNotMatch(broken,/data-act="dalgona-retry" hidden/);
  assert.equal(model.retryDalgona(),true);assert.equal(e.dalgona!.broken,false);assert.equal(e.dalgona!.attempt,2);assert.equal(e.dalgona!.progress,0);
 }
});

test('the disk depicts nine radial pins and a collision stays red through its bounce and hint before automatically restarting',()=>{
 const model=createDemoEncounter('needle'),e=model.encounter!,q=e.needle!,loc=new Localizer('zh');let html=interactiveIncidentHTML(e,loc)!;
 assert.equal(q.pins.length,9);assert.match(html,/data-needle-wheel/);assert.match(html,/data-act="needle-fire"/);assert.match(html,/SPACE/);assert.doesNotMatch(html,/data-act="needle-retry"/);
 q.angle=NEEDLE_FIRE_ANGLE-q.pins[0]-q.direction*q.speed*NEEDLE_FLIGHT_SECONDS;assert.equal(model.fireNeedle(),true);assert.equal(q.failed,false);assert.equal(q.phase,'flying');html=interactiveIncidentHTML(e,loc)!;assert.match(html,/data-act="needle-fire" disabled/);assert.doesNotMatch(html,/data-act="needle-retry"/);
 model.tick(NEEDLE_FLIGHT_SECONDS);assert.equal(q.failed,true);html=interactiveIncidentHTML(e,loc)!;assert.match(html,/needle77-board is-failed/);assert.match(html,/needle77-launch is-collision/);assert.match(html,/needle77-pin[^\"]*is-blocking/);assert.doesNotMatch(html,/data-act="needle-retry"/);
 const angle=q.angle;model.tick(NEEDLE_DEFLECT_SECONDS);assert.equal(q.angle,angle);html=interactiveIncidentHTML(e,loc)!;assert.doesNotMatch(html,/data-act="needle-retry"/);assert.ok(html.includes(loc.t('incident77.needleCollision')));model.tick(NEEDLE_RESET_HINT_SECONDS);assert.equal(e.needle!.failed,false);assert.equal(e.needle!.pins.length,9);assert.equal(e.needle!.attempt,2);
});

class Node{
 value='';writes=0;attributes=new Map<string,string>();attributeWrites=0;classes=new Set<string>();dataset:Record<string,string>={};style:{width?:string}={};disabled=false;children=new Map<string,Node>();all:Node[]=[];
 classList={toggle:(name:string,on?:boolean)=>{const enabled=on??!this.classes.has(name);if(enabled)this.classes.add(name);else this.classes.delete(name);return enabled}};
 get textContent(){return this.value}set textContent(value:string){this.value=value;this.writes++}
 getAttribute(name:string){return this.attributes.get(name)??null}setAttribute(name:string,value:string){this.attributes.set(name,value);this.attributeWrites++}removeAttribute(name:string){this.attributes.delete(name)}
 querySelector(selector:string){return this.children.get(selector)||null}querySelectorAll(){return this.all}
}
test('frame updates retain captured SVG nodes and do not rebuild coverage or wheel markup',()=>{
 const root=new Node(),board=new Node(),percent=new Node(),meter=new Node(),fill=new Node(),cursor=new Node(),status=new Node(),retry=new Node(),wheel=new Node();meter.children.set('i',fill);
 for(const [selector,node] of [['[data-dalgona-board]',board],['[data-dalgona-percent]',percent],['[data-dalgona-progress]',meter],['[data-dalgona-needle]',cursor],['[data-dalgona-status]',status],['[data-act="dalgona-retry"]',retry],['[data-needle-wheel]',wheel]] as const)root.children.set(selector,node);
 root.all=Array.from({length:120},(_,i)=>{const node=new Node();node.dataset.traceCell=String(i);return node});
 const model=createDemoEncounter('dalgona'),e=model.encounter!,q=e.dalgona!,loc=new Localizer('en');q.covered[3]=true;q.progress=1/120;q.needle={x:170,y:50};updateIncidentMotion(root as unknown as ParentNode,e,loc);
 assert.equal(percent.textContent,'1%');assert.equal(fill.style.width,'1%');assert.ok(root.all[3].classes.has('is-covered'));assert.equal(root.all[4].classes.has('is-covered'),false);assert.equal(cursor.getAttribute('transform'),'translate(170.00 50.00)');
 const writes=percent.writes,attributes=cursor.attributeWrites,key=JSON.stringify(interactiveIncidentRenderKey(e));for(let i=0;i<100;i++)updateIncidentMotion(root as unknown as ParentNode,e,loc);assert.equal(percent.writes,writes);assert.equal(cursor.attributeWrites,attributes);assert.equal(root.children.get('[data-dalgona-board]'),board);
 q.tracking=true;updateIncidentMotion(root as unknown as ParentNode,e,loc);assert.equal(cursor.getAttribute('hidden'),null);q.tracking=false;updateIncidentMotion(root as unknown as ParentNode,e,loc);assert.equal(cursor.getAttribute('hidden'),'','releasing the pointer lifts the needle immediately');
 q.progress=.3;q.covered[4]=true;assert.equal(JSON.stringify(interactiveIncidentRenderKey(e)),key,'coverage never replaces the board during a held trace');
 const needle=createDemoEncounter('needle').encounter!,needleKey=JSON.stringify(interactiveIncidentRenderKey(needle));updateIncidentMotion(root as unknown as ParentNode,needle,loc);const previous=wheel.getAttribute('transform');needle.needle!.angle+=.15;assert.equal(JSON.stringify(interactiveIncidentRenderKey(needle)),needleKey);updateIncidentMotion(root as unknown as ParentNode,needle,loc);assert.notEqual(wheel.getAttribute('transform'),previous);
 const source=readFileSync(new URL('../src/incident-games-v77.ts',import.meta.url),'utf8').split('export function updateIncidentMotion')[1];assert.doesNotMatch(source,/innerHTML|outerHTML|replaceWith|insertAdjacentHTML/);
});

test('new precision demos use continuous legal movement and an ordinary timed pin insertion',()=>{
 const trace=new EncounterDemoPlayback('dalgona');trace.advanceTo(1);assert.ok(trace.encounter.dalgona!.progress>0&&trace.encounter.dalgona!.progress<.15);trace.advanceTo(3);assert.ok(trace.encounter.dalgona!.progress>.2&&trace.encounter.dalgona!.progress<.5);trace.advanceTo(8);assert.equal(trace.encounter.stage,'outcome');assert.equal(trace.encounter.failures,0);assert.ok(trace.encounter.dalgona!.progress>=.92);
 const needle=new EncounterDemoPlayback('needle');needle.advanceTo(DEMO_EVENT_DURATIONS.needle-.01);assert.equal(needle.encounter.stage,'outcome');assert.equal(needle.encounter.needle!.pins.length,12);assert.equal(needle.encounter.failures,0);
 const source=readFileSync(new URL('../src/demo-encounter.ts',import.meta.url),'utf8');assert.doesNotMatch(source,/\.covered\s*=|\.progress\s*=|\.inserted\s*=/);assert.match(source,/r\.startDalgonaTrace/);assert.match(source,/r\.moveDalgonaTrace/);assert.match(source,/r\.fireNeedle/);
});

test('the sorting stair uses actual swaps and a manual check, with no football or palette demo',()=>{
 const demo=new StairDemoPlayback(7025);demo.advanceTo(STAIR_DEMO_SECONDS.sort-.01);assert.equal(demo.complete,true);assert.equal(demo.itemOrder.locked.filter(Boolean).length,5);const key=demo.renderKey;demo.advanceTo(0);assert.equal(demo.complete,false);demo.advanceTo(STAIR_DEMO_SECONDS.sort-.01);assert.equal(demo.renderKey,key);
 const schedule=new RunnerDemoSchedule(7025);for(let cycle=0;cycle<6;cycle++){const plan=schedule.plan(cycle);assert.equal(plan.segments[0].kind,'jump');assert.equal(plan.segments.at(-1)!.kind,'sort')}
 const source=readFileSync(new URL('../src/demo-guide.ts',import.meta.url),'utf8');assert.doesNotMatch(source,/paletteHTML|updatePaletteMotion|footballHTML|kind==='palette'|kind==='football'/);
 const css=readFileSync(new URL('../src/incident-games-v77.css',import.meta.url),'utf8');assert.match(css,/width:calc\(272\*var\(--u\)\);height:calc\(240\*var\(--u\)\)/);assert.equal(272/240,340/300);
});

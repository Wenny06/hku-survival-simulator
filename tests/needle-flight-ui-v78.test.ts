import test from 'node:test';
import assert from 'node:assert/strict';
import {Localizer} from '../src/i18n.ts';
import {createDemoEncounter} from '../src/demo-encounter.ts';
import {interactiveIncidentHTML,interactiveIncidentRenderKey,needleImpactState,updateIncidentMotion} from '../src/incident-games-v77.ts';
import {fireNeedle,tickNeedle,needleCanFire,NEEDLE_FIRE_ANGLE,NEEDLE_FLIGHT_SECONDS,NEEDLE_DEFLECT_SECONDS,NEEDLE_GEOMETRY,NEEDLE_SUCCESS_HOLD_SECONDS,NEEDLE_RESET_HINT_SECONDS} from '../src/game/precision-incidents-v77.ts';

class Node{
 value='';attributes=new Map<string,string>();classes=new Set<string>();disabled=false;children=new Map<string,Node>();
 classList={toggle:(name:string,on?:boolean)=>{const enabled=on??!this.classes.has(name);if(enabled)this.classes.add(name);else this.classes.delete(name);return enabled}};
 get textContent(){return this.value}set textContent(value:string){this.value=value}
 getAttribute(name:string){return this.attributes.get(name)??null}setAttribute(name:string,value:string){this.attributes.set(name,value)}removeAttribute(name:string){this.attributes.delete(name)}
 querySelector(selector:string){return this.children.get(selector)||null}querySelectorAll(){return[]}
}
const near=(a:number,b:number)=>assert.ok(Math.abs(a-b)<1e-7,`${a} should equal ${b}`);

test('the visible flight updates the same SVG nodes and lands a highlighted tenth pin before the success hold ends',()=>{
 const e=createDemoEncounter('needle').encounter!,q=e.needle!,loc=new Localizer('en'),root=new Node();
 for(const selector of ['[data-needle-wheel]','[data-needle-board]','[data-needle-launch]','[data-needle-impact]','[data-needle-status]','[data-needle-count]','[data-act="needle-fire"]'])root.children.set(selector,new Node());
 for(let n=0;n<1800&&!needleCanFire(q);n++)tickNeedle(q,1/120);
 assert.equal(fireNeedle(q),'launched');const key=JSON.stringify(interactiveIncidentRenderKey(e));
 const board=root.querySelector('[data-needle-board]'),launch=root.querySelector('[data-needle-launch]')!;
 updateIncidentMotion(root as unknown as ParentNode,e,loc);const start=launch.getAttribute('transform');assert.equal(q.pins.length,9);assert.equal(root.querySelector('[data-act="needle-fire"]')!.disabled,true);
 tickNeedle(q,NEEDLE_FLIGHT_SECONDS/2);updateIncidentMotion(root as unknown as ParentNode,e,loc);assert.notEqual(launch.getAttribute('transform'),start);assert.equal(JSON.stringify(interactiveIncidentRenderKey(e)),key);assert.equal(root.querySelector('[data-needle-board]'),board);assert.equal(root.querySelector('[data-needle-status]')!.textContent,loc.t('incident77.needleFlying'));
 const midway=launch.getAttribute('transform');tickNeedle(q,0);updateIncidentMotion(root as unknown as ParentNode,e,loc);assert.equal(launch.getAttribute('transform'),midway,'paused model time cannot advance a flight');
 tickNeedle(q,NEEDLE_FLIGHT_SECONDS/2);assert.equal(q.inserted,true);assert.equal(q.pins.length,10);const html=interactiveIncidentHTML(e,loc)!;
 assert.equal((html.match(/data-needle-pin="/g)||[]).length,10);assert.match(html,/needle77-pin is-new/);assert.match(html,/needle77-impact is-success/);assert.ok(html.includes(loc.t('incident77.needleNext')));assert.match(html,/data-needle-insertions="1" data-needle-target="3"/);
 const effect=needleImpactState(q),lastWorldAngle=q.pins[9]+q.angle;assert.equal(effect.success,true);assert.equal(effect.visible,true);near(effect.x,NEEDLE_GEOMETRY.cx+Math.cos(lastWorldAngle)*NEEDLE_GEOMETRY.pinRadius);near(effect.y,NEEDLE_GEOMETRY.cy+Math.sin(lastWorldAngle)*NEEDLE_GEOMETRY.pinRadius);
 updateIncidentMotion(root as unknown as ParentNode,e,loc);assert.equal(launch.getAttribute('hidden'),'');assert.equal(root.querySelector('[data-needle-count]')!.textContent,'Inserted 1 / 3');
});

test('a blocked shot marks its blocker, shows a bounce and hint, then resets automatically without a retry button',()=>{
 for(const language of ['en','zh'] as const){
  const e=createDemoEncounter('needle').encounter!,q=e.needle!,loc=new Localizer(language);
  q.angle=NEEDLE_FIRE_ANGLE-q.pins[0]-q.direction*q.speed*NEEDLE_FLIGHT_SECONDS;
  assert.equal(fireNeedle(q),'launched');tickNeedle(q,NEEDLE_FLIGHT_SECONDS);assert.equal(q.phase,'deflected');assert.equal(q.collisionPin,0);assert.equal(q.pins.length,9);
  const impact=needleImpactState(q);assert.equal(impact.success,false);assert.equal(impact.visible,true);near(impact.x,170+Math.cos(q.pins[0]+q.angle)*103);near(impact.y,125+Math.sin(q.pins[0]+q.angle)*103);
  let html=interactiveIncidentHTML(e,loc)!;assert.match(html,/needle77-pin[^\"]*is-blocking[^\"]*" data-needle-pin="0"/);assert.match(html,/needle77-impact is-hit/);assert.doesNotMatch(html,/data-act="needle-retry"/);assert.ok(html.includes(loc.t('incident77.needleDeflected')));
  const key=JSON.stringify(interactiveIncidentRenderKey(e));tickNeedle(q,NEEDLE_DEFLECT_SECONDS/2);html=interactiveIncidentHTML(e,loc)!;assert.match(html,/rotate\((?:-)?40\.000\)/);assert.equal(JSON.stringify(interactiveIncidentRenderKey(e)),key);assert.equal(q.pins.length,9);
  tickNeedle(q,NEEDLE_DEFLECT_SECONDS/2);html=interactiveIncidentHTML(e,loc)!;assert.doesNotMatch(html,/data-act="needle-retry"/);assert.ok(html.includes(loc.t('incident77.needleCollision')));assert.match(html,/data-needle-launch[^>]* hidden/);assert.equal(needleImpactState(q).visible,false);tickNeedle(q,NEEDLE_RESET_HINT_SECONDS);html=interactiveIncidentHTML(e,loc)!;assert.equal(q.insertions,0);assert.equal(q.phase,'ready');assert.ok(html.includes(loc.t('incident77.pinCount',{n:0})));assert.doesNotMatch(html,/is-failed|is-blocking|data-act="needle-retry"/);
 }
});


test('the needle board counts three successful shots and keeps every player pin highlighted',()=>{
 const e=createDemoEncounter('needle').encounter!,q=e.needle!,loc=new Localizer('en');
 for(let pin=1;pin<=3;pin++){
  for(let n=0;n<2400&&!needleCanFire(q);n++)tickNeedle(q,1/120);assert.ok(needleCanFire(q));fireNeedle(q);tickNeedle(q,NEEDLE_FLIGHT_SECONDS);
  const html=interactiveIncidentHTML(e,loc)!;assert.ok(html.includes(loc.t('incident77.pinCount',{n:pin})));assert.equal((html.match(/needle77-pin is-new/g)||[]).length,pin);assert.equal((html.match(/data-needle-pin="/g)||[]).length,9+pin);assert.ok(html.includes(loc.t(pin===3?'incident77.needleSuccess':'incident77.needleNext')));tickNeedle(q,NEEDLE_SUCCESS_HOLD_SECONDS);
 }
});

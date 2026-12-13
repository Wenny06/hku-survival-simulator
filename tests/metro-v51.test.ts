import test from 'node:test';
import assert from 'node:assert/strict';
import {MetroModel,createMetroCrowd,METRO_WALLS,circleRect} from '../src/game/commute-v2.ts';
import {metroRenderPlan,metroDemoCrowd,metroDemoHero,METRO_DEMO_PATH} from '../src/metro-view.ts';
import {QAPilot} from '../src/game/qa-pilot.ts';

const apart=(people:Array<{x:number;y:number}>,minimum:number)=>{
 for(let i=0;i<people.length;i++)for(let j=i+1;j<people.length;j++)assert.ok(Math.hypot(people[i].x-people[j].x,people[i].y-people[j].y)>=minimum,`feet ${i},${j} overlap`);
};
test('commuters never keep a failed spawn candidate, including reserved presentation lanes',()=>{
 for(const seed of [1,2,5,17,7025]){const crowd=createMetroCrowd(seed);assert.equal(crowd.length,70);apart(crowd,36);for(const n of crowd)assert.ok(!METRO_WALLS.some(q=>circleRect(n.x,n.y,18,q)))}
 const full=createMetroCrowd(7025,70,()=>true);assert.deepEqual(full,[],'an impossible floor must not accept the last invalid random sample');
});
test('a complete maze crowd keeps separate ground footprints and respects solid walls while walking',()=>{
 const m=new MetroModel();for(let frame=0;frame<1500;frame++){m.elapsed+=1/60;m.updateNPCs(1/60);if(frame%30===0){apart(m.npcs,31);for(const n of m.npcs)assert.ok(m.clear(n.x,n.y,16))}}
});
test('people in front of a pillar render after its crop, while people behind render before it',()=>{
 const people=createMetroCrowd().slice(0,2);people[0].x=220;people[0].y=210;people[1].x=220;people[1].y=310;
 const plan=metroRenderPlan(people,{x:220,y:310,key:'hero-test'}),back=plan.findIndex(x=>x.id==='npc0'),pillar=plan.findIndex(x=>x.id==='occl-col0'),front=plan.findIndex(x=>x.id==='npc1'),hero=plan.findIndex(x=>x.id==='hero');
 assert.ok(back<pillar);assert.ok(front>pillar);assert.ok(hero>pillar);assert.equal(plan[hero].height,77);assert.equal(plan[hero].origin,1);
 assert.ok(plan.every((x,i)=>i===0||plan[i-1].sortY<=x.sortY));
});
test('presentation route has safe feet all the way around queues, bags and pillars, and enters the door',()=>{
 const model=new MetroModel();assert.ok(METRO_DEMO_PATH.length>2);
 for(let time=0;time<=22;time+=.025){const h=metroDemoHero(time),door=h.x>1021&&h.x<1106;assert.ok(h.y>=(door?86:139));assert.ok(!METRO_WALLS.some(q=>circleRect(h.x,h.y,17,q)),`blocked demo feet at${time}`);const crowd=metroDemoCrowd(time);assert.equal(crowd.length,70);apart(crowd,31);for(const n of crowd){assert.ok(model.clear(n.x,n.y,16));assert.ok(Math.hypot(h.x-n.x,h.y-n.y)>29,'video must not walk through a commuter')}}
 const end=metroDemoHero(22);assert.ok(end.x-17>=model.goal.x&&end.x+17<=model.goal.x+model.goal.w&&end.y-17>=model.goal.y&&end.y+17<=model.goal.y+model.goal.h);
});
test('both ordinary and assisted maze runs remain winnable through normal input after crowd separation',()=>{
 for(const assisted of [false,true]){const m=new MetroModel(),pilot=new QAPilot();m.assisted=assisted;for(let frame=0;frame<5000&&m.mode==='playing';frame++)pilot.metro(m,1/120);assert.equal(m.mode,'won');assert.ok(m.remaining>0);assert.equal(m.duration,assisted?35:25)}
});

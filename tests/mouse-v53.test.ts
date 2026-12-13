import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Localizer} from '../src/i18n.ts';
import '../src/copy-v53-mouse.ts';
import {mouseSwapHTML} from '../src/mouse-swap-v53.ts';
import {sortHTML,incidentHTML} from '../src/runner-view.ts';
import {EncounterDemoPlayback,demoEncounterRenderKey} from '../src/demo-encounter.ts';
import type {ItemOrder} from '../src/game/runner-v2.ts';
const art=(key:string)=>`<img src="${key}">`;

test('sort instructions name the mouse and retain all five clickable items and Check Order',()=>{
 const q:ItemOrder={answer:['student-card','travel-card','umbrella','laptop','noodles'],order:['umbrella','travel-card','student-card','laptop','noodles'],locked:[false,true,false,false,false],selected:null,checks:0,targetProgress:0};
 for(const language of ['en','zh'] as const){const loc=new Localizer(language),html=sortHTML(q,loc,art);assert.equal((html.match(/data-act="sort:\d"/g)||[]).length,5);assert.match(html,/data-act="sort-check"/);assert.match(html,/mouse-swap53-sort/);assert.match(html,language==='en'?/Mouse-click two pictures/:/鼠标点击两张图片/);assert.match(html,language==='en'?/Then click Check Order/:/再点“检查顺序”/);assert.match(html,/v4-item-student-card/);assert.match(html,/v4-item-umbrella/);assert.doesNotMatch(html,/<div class="sort-demo"/)}
});
test('sorting rehearsal clicks Check Order before revealing correct places, while matching keeps its existing swap loop',()=>{
 for(const language of ['en','zh'] as const){
  const loc=new Localizer(language),sort=mouseSwapHTML('sort',loc,art),match=mouseSwapHTML('match',loc,art);
  assert.match(sort,/class="mouse-swap53-check"/);
  assert.match(sort,language==='en'?/3 · Click Check Order/:/③ 点击检查顺序/);
  assert.match(sort,language==='en'?/Finish arranging, then click Check Order to reveal and lock correct places/:/排好顺序后再点“检查顺序”，才显示并锁定正确位置/);
  assert.equal((sort.match(/class="mouse-swap53-lock"/g)||[]).length,2);
  assert.doesNotMatch(match,/mouse-swap53-check|mouse-swap53-lock|mouse-swap53-step-locked/);
 }
 const css=readFileSync(new URL('../src/mouse-swap-v53.css',import.meta.url),'utf8');
 const visiblePhases=(name:string)=>{const body=css.match(new RegExp('@keyframes '+name+'\\{([^\\n]+)'))?.[1];assert.ok(body,name+' animation exists');return [...body.matchAll(/([\d%,]+)\{opacity:1/g)].flatMap(m=>m[1].split(',').map(v=>Number(v.replace('%',''))))};
 const checkClick=visiblePhases('mouse53-sort-ring-check'),revealed=visiblePhases('mouse53-sort-locked');
 assert.ok(Math.min(...revealed)>Math.max(...checkClick),'Correct positions appear after the Check Order click');
 assert.match(css,/\.mouse-swap53-sort \.mouse-swap53-lock\{[^}]*opacity:0/,'Correct markers start hidden');
});
test('match mouse rehearsal appears in its instructions and gutter without adding or hiding board choices',()=>{
 const demo=new EncounterDemoPlayback('match'),e=demo.encounter;
 for(const language of ['en','zh'] as const){const loc=new Localizer(language);e.stage='instructions';const instruction=incidentHTML(e,loc,art);assert.match(instruction,/mouse-swap53-match/);assert.match(instruction,language==='en'?/Mouse-click a picture, then an adjacent/:/鼠标先点一张图，再点相邻的一张图/);e.stage='input';const active=incidentHTML(e,loc,art);assert.equal((active.match(/data-act="match:\d+"/g)||[]).length,16);assert.match(active,/mouse-swap53-match/);assert.match(active,language==='en'?/Mouse-click two neighbouring pictures/:/鼠标点击相邻的两张图片/);assert.equal((mouseSwapHTML('match',loc,art).match(/<img /g)||[]).length,2)}
});
test('autoplay matching uses two actual mouse selections per legal adjacent exchange and completes three rounds',()=>{
 const demo=new EncounterDemoPlayback('match'),model=demo.model,clicks:{at:number;cell:number;before:number|null}[]=[],select=model.selectMatch.bind(model);
 model.selectMatch=(cell:number)=>{clicks.push({at:demo.elapsed,cell,before:model.encounter!.match!.selected});return select(cell)};
 model.pressEncounter=()=>{throw Error('Matching rehearsal must not simulate typed keys')};
 for(let t=0;t<8;t+=1/120){demo.advanceTo(t);assert.ok(demo.pressedKeys.every(k=>k==='Mouse'));const pointer=demo.mousePointer!;assert.ok(pointer.cell>=0&&pointer.cell<16);if(pointer.clicked)assert.ok(demo.pressedKeys.includes('Mouse'))}
 assert.equal(demo.encounter.stage,'outcome');assert.equal(demo.encounter.match!.rounds,3);assert.ok(demo.encounter.match!.cleared>=9);assert.equal(demo.encounter.failures,0);assert.ok(clicks.length>=6);
 for(const click of clicks){if(click.before!==null){const a=click.before,b=click.cell;assert.equal(Math.abs(a%4-b%4)+Math.abs(Math.floor(a/4)-Math.floor(b/4)),1,'Mouse clicked a neighbouring picture')}}
 assert.ok(clicks[1].at-clicks[0].at>.8,'Pointer has time to travel before the second click');
});

test('mouse travel changes the pointer target without remounting the matching board',()=>{const demo=new EncounterDemoPlayback('match'),e=demo.encounter;assert.equal(demoEncounterRenderKey(e,'en',0),demoEncounterRenderKey(e,'en',15));e.match!.selected=0;assert.notEqual(demoEncounterRenderKey(e,'en',0),demoEncounterRenderKey({...e,match:{...e.match!,selected:null}},'en',0))});

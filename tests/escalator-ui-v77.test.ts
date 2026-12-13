import test from 'node:test';
import assert from 'node:assert/strict';
import {makeFootball,shootFootball,tickFootball,makePalette,choosePalette,tickPalette,FOOTBALL_SHOT_SECONDS,PALETTE_BANK} from '../src/game/escalator-games-v77.ts';
import {footballHTML,footballCoachHTML77,footballMotion77,footballStatus77,updateFootballMotion,paletteHTML,updatePaletteMotion,ESCALATOR_COPY_V77} from '../src/escalator-ui-v77.ts';
import {Localizer} from '../src/i18n.ts';
const english=new Localizer('en'),chinese=new Localizer('zh');
const art=(key:string,cls='',alt='')=>`<img class="${cls}" src="/art/${key}.png" alt="${alt}">`;
class NodeStub{
 attrs=new Map<string,string>();textContent='';disabled=false;dataset:Record<string,string>={};classes=new Set<string>();
 classList={toggle:(name:string,on?:boolean)=>{const active=on??!this.classes.has(name);active?this.classes.add(name):this.classes.delete(name);return active}};
 setAttribute(k:string,v:string){this.attrs.set(k,v)}
}
function viewStub(game:'football'|'palette',ids:string[]){
 const moving=new NodeStub(),keeper=new NodeStub(),shooter=new NodeStub(),status=new NodeStub(),buttons=ids.map(id=>{const node=new NodeStub();node.dataset.act=game+':'+id;return node});
 const root={querySelector:(selector:string)=>selector.includes('ball77')?moving:selector.includes('keeper77')?keeper:selector.includes('shooter77')?shooter:status,querySelectorAll:()=>buttons,set innerHTML(_value:string){throw Error('animation must not remount the panel')}} as unknown as ParentNode;
 return{root,moving,keeper,shooter,status,buttons};
}
test('football has exactly three explicit mouse targets and the correct keyboard choices with a stationary shooter',()=>{
 const game=makeFootball();assert.equal(footballMotion77(game).ballX,310);assert.equal(footballMotion77(game).ballY,192);
 for(const loc of [english,chinese]){const html=footballHTML(game,loc);assert.equal((html.match(/data-act="football:/g)||[]).length,3);for(const lane of ['left','center','right'])assert.match(html,new RegExp(`data-act="football:${lane}"`));assert.match(html,/<kbd>←<\/kbd>/);assert.match(html,/<kbd>SPACE<\/kbd>/);assert.match(html,/<kbd>→<\/kbd>/);assert.match(html,/class="football77-shooter" data-football-shooter77 transform="translate\(280 189\) rotate\(0\)"/);assert.match(html,/viewBox="0 0 560 215"/);assert.ok(html.includes(loc.pick(ESCALATOR_COPY_V77.footballRule)));assert.doesNotMatch(html,/draggable|pointermove|cursor aim|mousemove/)}
});
test('a one-second shot visibly moves the ball and keeper while persistent DOM nodes and pause-time progress stay intact',()=>{
 const game=makeFootball(),v=viewStub('football',['left','center','right']);assert.equal(shootFootball(game,'left',()=>0),true);
 updateFootballMotion(v.root,game,english);const startBall=v.moving.attrs.get('transform'),startKeeper=v.keeper.attrs.get('transform');assert.ok(v.buttons.every(b=>b.disabled));assert.equal(v.status.textContent,'Shot in flight…');
 tickFootball(game,.4);updateFootballMotion(v.root,game,english);const moving=v.moving.attrs.get('transform');assert.notEqual(moving,startBall);assert.notEqual(v.keeper.attrs.get('transform'),startKeeper);
 tickFootball(game,0);updateFootballMotion(v.root,game,english);assert.equal(v.moving.attrs.get('transform'),moving);assert.equal(footballMotion77(game).progress,.4);
 tickFootball(game,.6);updateFootballMotion(v.root,game,english,true);assert.ok(v.buttons.every(b=>b.disabled));assert.match(v.status.textContent,/Saved/);assert.equal(game.goals,0);assert.ok(Math.abs(footballMotion77(game,true).ballY-158)<1e-8,'a saved ball visibly rebounds out of the goal');
 updateFootballMotion(v.root,game,english,false);assert.ok(v.buttons.every(b=>!b.disabled));assert.equal(v.moving.attrs.get('transform'),'translate(310 192) scale(1) rotate(0)');assert.equal(v.keeper.attrs.get('transform'),'translate(280 81) rotate(0)');assert.equal(v.shooter.attrs.get('transform'),'translate(280 189) rotate(0)');
 assert.equal(shootFootball(game,'left',()=>.99),true);tickFootball(game,FOOTBALL_SHOT_SECONDS);const goal=footballMotion77(game,true);assert.equal(goal.ballX,110);assert.equal(goal.ballY,58);assert.match(footballStatus77(game,chinese,true),/进球/);
});
test('football motion stays finite and bounded through all three independent keeper/target combinations',()=>{
 for(const direction of ['left','center','right'] as const)for(const keeperRandom of [0,.5,.99]){const game=makeFootball();shootFootball(game,direction,()=>keeperRandom);for(let n=0;n<=10;n++){game.remaining=1-n/10;const m=footballMotion77(game);assert.ok(Object.values(m).every(Number.isFinite));assert.ok(m.ballX>=90&&m.ballX<=470);assert.ok(m.ballY>=35&&m.ballY<=192);assert.ok(m.keeperX>=110&&m.keeperX<=450)}}
 const game=makeFootball();for(let goal=0;goal<4;goal++){shootFootball(game,'left',()=>.99);tickFootball(game,1)}const html=footballHTML(game,english);assert.equal((html.match(/ disabled/g)||[]).length,3);
});
test('palette displays three real colour swatches and four named character-image choices without exposing its answer as metadata',()=>{
 const game=makePalette(()=>0);
 for(const loc of [english,chinese]){const html=paletteHTML(game,loc,art);assert.equal((html.match(/class="palette77-swatch"/g)||[]).length,3);assert.equal((html.match(/data-act="palette:/g)||[]).length,4);assert.equal((html.match(/class="palette77-face"/g)||[]).length,4);for(const color of game.question.colors)assert.ok(html.includes('--palette-color:'+color));for(const c of game.question.choices){assert.ok(html.includes('/art/v3-ip-'+c.id+'-reveal.png'));assert.ok(html.includes(loc.pick(c.names)))}assert.doesNotMatch(html,/data-answer|answerId|data-correct|data-question-id/);assert.doesNotMatch(html.split('palette77-options')[0],new RegExp(game.question.id));for(const key of [1,2,3,4])assert.match(html,new RegExp(`<kbd>${key}<\\/kbd>`))}
 const mario=PALETTE_BANK.find(c=>c.id==='mario');assert.ok(mario);assert.equal(mario.colors.length,3);
});
test('palette feedback disables existing choices for a second and wrong feedback preserves the same visible clues',()=>{
 const game=makePalette(()=>0),v=viewStub('palette',game.question.choices.map(c=>c.id)),original=game.question,wrong=game.question.choices.find(c=>c.id!==game.question.answerId)!;
 choosePalette(game,wrong.id);updatePaletteMotion(v.root,game,chinese);assert.ok(v.buttons.every(b=>b.disabled));assert.equal(v.buttons.filter(b=>b.classes.has('is-picked')).length,1);assert.match(v.status.textContent,/罚时加1秒/);assert.equal(game.question,original);
 tickPalette(game,1,()=>.5);updatePaletteMotion(v.root,game,chinese);assert.ok(v.buttons.every(b=>!b.disabled));assert.equal(game.question,original);assert.equal(game.rounds,0);
 choosePalette(game,game.question.answerId);updatePaletteMotion(v.root,game,english);assert.match(v.status.textContent,/Correct palette/);tickPalette(game,1,()=>.8);assert.equal(game.rounds,1);assert.notEqual(game.question,original);
});

test('the formal football uses a larger panelled ball and a state-independent looping key lesson',()=>{
 const game=makeFootball();
 for(const loc of [english,chinese]){
  const initial=footballHTML(game,loc),coach=footballCoachHTML77(loc);
  assert.match(initial,/<circle r="16" fill="#fffef4"/);assert.match(initial,/fill="#30484d"/);assert.ok(initial.includes(coach));
  assert.match(coach,/class="football77-coach"/);assert.match(coach,/football77-coach-ball/);assert.match(coach,/football77-coach-keeper/);assert.match(coach,/<kbd>←<\/kbd>/);assert.match(coach,/<kbd>SPACE<\/kbd>/);assert.match(coach,/<kbd>→<\/kbd>/);assert.doesNotMatch(coach,/data-act=|<button|data-football-ball77|data-football-keeper77/);
  shootFootball(game,'left',()=>0);assert.ok(footballHTML(game,loc).includes(coach),'the live flight cannot change the looping lesson');tickFootball(game,1);assert.ok(footballHTML(game,loc).includes(coach),'a save does not change the looping lesson');
 }
});

test('formal football has proportional generated actors and no dashed goal target circles',()=>{
 const game=makeFootball(),assets={shooterUrl:'/art/rear-shooter.png',keeperUrl:'/art/front-keeper.png'};
 const html=footballHTML(game,english,assets);
 assert.match(html,/class="football77-shooter-art" href="\/art\/rear-shooter\.png"/);assert.match(html,/class="football77-keeper-art" href="\/art\/front-keeper\.png"/);assert.match(html,/width="65\.334" height="98" preserveAspectRatio="xMidYMax meet"/);
 assert.doesNotMatch(html,/stroke-dasharray|r="24"|M-7 13L-14 34|M-5 10L-9 22/,'target circles and geometric stick actors are absent');
 assert.ok(html.includes(footballCoachHTML77(english,assets)));assert.equal((html.match(/data-act="football:/g)||[]).length,3);
});

test('both scored and saved shots reset ball and keeper before the next input is re-enabled',()=>{
 for(const sameDirection of [false,true])for(const direction of ['left','center','right'] as const){
  const game=makeFootball(),lane=['left','center','right'].indexOf(direction),random=()=>((sameDirection?lane:(lane+1)%3)+.1)/3,v=viewStub('football',['left','center','right']);
  shootFootball(game,direction,random);tickFootball(game,1);assert.equal(game.lastResult,sameDirection?'saved':'goal');
  updateFootballMotion(v.root,game,english,true);assert.ok(v.buttons.every(b=>b.disabled));assert.equal((footballHTML(game,english,{},true).match(/ disabled/g)||[]).length,3);
  updateFootballMotion(v.root,game,english,false);assert.ok(v.buttons.every(b=>!b.disabled));assert.equal(v.moving.attrs.get('transform'),'translate(310 192) scale(1) rotate(0)');assert.equal(v.keeper.attrs.get('transform'),'translate(280 81) rotate(0)');assert.match(v.status.textContent,/Pick one/);
  assert.equal(game.shot,direction,'visual reset does not rewrite the settled game evidence');assert.equal(shootFootball(game,'center',()=>0),true);
 }
});

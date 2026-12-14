import {controlKeys97,type HandMode} from './game/hand-mode-v97';
import {trainingControlsText97,trainingControlsCode97} from './game/training';
import {ProfessorExpressionCycle} from './game/professor-expressions-v60';
import {demoMousePointerHTML} from './mouse-swap-v53';
import {replaceHTMLKeepingSwapLoops} from './persistent-demo-v60';
import {encounterNPCKey} from './event-arrival-v53';
import type {ChapterId} from './game/device-progress';
import type {CharacterId,RouteId,StudentId} from './game/config';
import type {SkillId} from './game/skills';
import {metroRenderPlan,metroDemoCrowd,metroDemoHero} from './metro-view';
import {EncounterDemoPlayback,DEMO_EVENT_ORDER,RunnerDemoSchedule,alarmDemoClock,demoEncounterRenderKey} from './demo-encounter';
import {incidentHTML,sortHTML,updateIncidentMotion} from './runner-view';
import {StairDemoPlayback,type StairDemoKind} from './demo-stairs-v77';
import {Localizer} from './i18n';
import {renderVNDialog,encounterDialogueBeat,portraitAssetKey} from './dialogue-v52';
import {anchorDialogueThoughts} from './dialogue-thought-v61';
import {fixedStudent} from './game/fixed-cast';
import {SKILL_DURATION,isPassiveSkill,isCannonSkill} from './game/skills';
import {BOSS_SECONDS,BOSS_SKILL_COOLDOWN,type BossDifficulty} from './game/boss';
import {bossDemoParameters,bossDifficultyName,bossAntDemoView} from './boss-difficulty-v71';
import {cannonDemoView,cannonDemoWork} from './cannon-ui-v75';
import {paintCannonMortar} from './cannon-mortar';
import {cannonHeldKey,cannonHeldGeometry,CANNON_HELD_ORIGIN} from './cannon-held-v78';
import {spriteClipForKey} from './sprite-crop-v63';
import {ACTIONS_V2,FOOD_SECONDS,type ClassroomV2} from './game/classroom-v2';
import {ClassroomDemoPlayback,CLASSROOM_DEMO_SECONDS,classroomDemoCue} from './demo-classroom';
import {eatingAssetKey} from './game/classroom-appearance';
import {ENCOUNTER_OUTCOME_SECONDS,type EncounterGame} from './game/runner-v2';

export interface DemoAssets{url:(key:string)=>string;image?:(key:string)=>CanvasImageSource|null;pose?:(pose:string)=>string;scale?:(key:string)=>number;sound?:(key:string,volume?:number)=>void;stopSound?:(key:string)=>void}
export interface DemoPrefs{lang:string;muted:boolean;volume:number;paused:boolean;handMode?:HandMode}
export interface DemoSelection{student:StudentId;character:CharacterId;route:RouteId;skill:SkillId;bossDifficulty?:BossDifficulty}
export type DemoEvent=EncounterGame;
export const DEMO_EVENTS:readonly DemoEvent[]=[...DEMO_EVENT_ORDER];
export const DEMO_LENGTHS:Record<ChapterId,number>={alarm:17,metro:22,runner:new RunnerDemoSchedule(7025).plan(0).duration,classroom:CLASSROOM_DEMO_SECONDS,boss:BOSS_SECONDS+1};
export const runnerDemoClips=(cycle=0,seed=7025):Array<'jump'|StairDemoKind|DemoEvent>=>new RunnerDemoSchedule(seed).plan(cycle).segments.map(segment=>segment.kind);
export {alarmDemoClock} from './demo-encounter';
export const demoKeyLabel=(code:string)=>({ArrowLeft:'←',ArrowRight:'→',ArrowUp:'↑',ArrowDown:'↓',Space:'SPACE',Mouse:'MOUSE',Enter:'ENTER'} as Record<string,string>)[code]??code.replace('Key','').replace('Digit','');
const clamp=(n:number,a=0,b=1)=>Math.max(a,Math.min(b,n));
const smooth=(n:number)=>{const t=clamp(n);return t*t*(3-2*t)};
const mix=(a:number,b:number,t:number)=>a+(b-a)*clamp(t);
const esc=(s:string)=>s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]!));
interface DemoCue{en:string;zh:string;keys:string[];pressed:string[];slow?:boolean;complete?:boolean}

/** A presentation-only cinematic. It never starts a second game, writes progress or accepts gameplay. */
export class DemoGuide{
 readonly canvas:HTMLCanvasElement;
 readonly element:HTMLDivElement;
 private context:CanvasRenderingContext2D;
 private cue:HTMLElement;
 private modelUI:HTMLDivElement;
 private eventDemo:EncounterDemoPlayback|null=null;private eventCycle=-1;private eventHTMLKey='';private soundCue='';private classroomDemo=new ClassroomDemoPlayback();private classroomHTMLKey='';private classroomPortrait=new ProfessorExpressionCycle('portrait');private classroomWorld=new ProfessorExpressionCycle('world');private classroomProfessorAt=0;private classroomWasAsleep=false;private skillWarning='';
 private stairDemo:StairDemoPlayback|null=null;private stairCycle=-1;private runnerSchedule=new RunnerDemoSchedule(Math.floor(Math.random()*0xffffffff));
 private images=new Map<string,HTMLImageElement>();
 private stopped=false;
 private frame=0;
 private elapsed=0;
 private previous=0;
 private lastCue='';
 private lastState=0;private reviewHold=false;
 private prefs:DemoPrefs;
 private chapter:ChapterId;
 private selection:DemoSelection;
 private assets:DemoAssets;
 private state:(data:Record<string,unknown>)=>void;
 constructor(mount:HTMLElement,chapter:ChapterId,selection:DemoSelection,prefs:DemoPrefs,state:(data:Record<string,unknown>)=>void,assets:DemoAssets){
  this.chapter=chapter;this.selection=selection;this.prefs={...prefs};this.assets=assets;this.state=state;if(import.meta.env.DEV){const query=new URLSearchParams(location.search);if(query.has('fixture')){this.elapsed=Math.max(0,Math.min(300,Number(query.get('demo-at')||0)));this.reviewHold=query.has('demo-hold');this.runnerSchedule=new RunnerDemoSchedule(Number(query.get('demo-seed')||7025))}}
  this.element=document.createElement('div');this.element.className='demo-cinematic';
  this.canvas=document.createElement('canvas');this.canvas.width=1280;this.canvas.height=720;this.canvas.id='trainingFrame';this.canvas.className='demo-picture';this.canvas.setAttribute('aria-label',prefs.lang==='zh'?'自动播放的操作演示':'Autoplay controls demonstration');
  const context=this.canvas.getContext('2d');if(!context)throw Error('Canvas unavailable');this.context=context;
  this.cue=document.createElement('div');this.cue.className='demo-control-lane';this.cue.setAttribute('aria-live','off');
  const stage=document.createElement('div');stage.className='demo-stage';this.modelUI=document.createElement('div');this.modelUI.className='demo-model-ui';stage.append(this.canvas,this.modelUI);this.element.append(stage,this.cue);mount.append(this.element);this.draw();this.frame=requestAnimationFrame(this.animate);
 }
 private get duration(){return this.chapter==='boss'?bossDemoParameters(this.selection.bossDifficulty).loopSeconds:DEMO_LENGTHS[this.chapter]}
 get progress(){if(this.chapter==='runner'){const clip=this.runnerSchedule.at(this.elapsed);return(this.elapsed-clip.cycleStart)/clip.cycleDuration}return(this.elapsed%this.duration)/this.duration}
 sync(prefs:DemoPrefs){this.prefs={...prefs};this.lastCue='';this.draw()}
 restart(){this.classroomPortrait.end();this.classroomWorld.end();this.classroomProfessorAt=0;this.assets.stopSound?.('sfx_v54_snore');this.elapsed=0;this.lastCue='';this.previous=0;this.eventDemo=null;this.eventCycle=-1;this.soundCue='';this.eventHTMLKey='';this.stairDemo=null;this.classroomDemo=new ClassroomDemoPlayback();this.classroomHTMLKey='';this.modelUI.innerHTML='';this.skillWarning='';this.draw()}
 destroy(){this.stopped=true;cancelAnimationFrame(this.frame);this.images.clear();this.element.remove()}
 private animate=(now:number)=>{
  if(this.stopped)return;const dt=this.previous?Math.min(.05,(now-this.previous)/1000):0;this.previous=now;
  if(!this.prefs.paused&&!this.reviewHold)this.elapsed+=dt;
  this.draw();if(now-this.lastState>350){this.lastState=now;const clip=this.chapter==='runner'?this.runnerSchedule.at(this.elapsed):null;this.state({type:'state',chapter:this.chapter,mode:'demo',handMode:this.prefs.handMode??'right',controls:controlKeys97(this.prefs.handMode),elapsed:this.elapsed,ended:false,progress:this.progress,...(clip?{runnerSeed:this.runnerSchedule.seed,runnerPhase:clip.kind,runnerLocal:clip.local,runnerCycle:clip.cycle,runnerGames:this.runnerSchedule.plan(clip.cycle).games}: {})})}
  this.frame=requestAnimationFrame(this.animate);
 };
 private get(key:string):CanvasImageSource|null{
  const source=this.assets.image?.(key);if(source)return source;
  let im=this.images.get(key);if(im)return im.complete&&im.naturalWidth>0?im:null;
  const url=this.assets.url(key);if(!url)return null;im=new Image();im.decoding='async';im.src=url;this.images.set(key,im);return im.complete&&im.naturalWidth>0?im:null;
 }
 private image(key:string,x:number,y:number,w:number,h:number,anchor=1,alpha=1,flip=false){
  const im=this.get(key);if(!im)return false;const run=/^v50-(?:M01|M02|F01|F02|U0[1-9]|U10)-run[0-9]+$/.test(key),requestedScale=run?this.assets.scale?.(key)??1:1,scale=Number.isFinite(requestedScale)&&requestedScale>0?requestedScale:1,width=w*scale,height=h*scale,origin=run&&anchor===1?282/288:anchor;const c=this.context;c.save();c.globalAlpha=alpha;c.translate(x,y);if(flip)c.scale(-1,1);const crop=spriteClipForKey(key);if(crop){const source=im as HTMLImageElement,sw=source.naturalWidth||source.width,sh=source.naturalHeight||source.height;c.drawImage(im,crop.x,crop.y,crop.width,crop.height,-width/2+crop.x*width/sw,-height*origin+crop.y*height/sh,crop.width*width/sw,crop.height*height/sh)}else c.drawImage(im,-width/2,-height*origin,width,height);c.restore();return true;
 }
 private bg(key:string){if(!this.image(key,640,360,1280,720,.5)){const c=this.context,g=c.createLinearGradient(0,0,1280,720);g.addColorStop(0,'#d5eeee');g.addColorStop(1,'#f5e9cb');c.fillStyle=g;c.fillRect(0,0,1280,720)}}
 private pose(pose:string){return this.assets.pose?.(pose)||'char-'+this.selection.student+'-'+pose}
 private actor(pose:string,x:number,y:number,height=194){return this.image(this.pose(pose),x,y,height*2/3,height)}
 private run(t:number){return 'run'+Math.floor(t*16)%12}
 private rect(x:number,y:number,w:number,h:number,fill:string,r=16,stroke?:string){const c=this.context;c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=fill;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=3;c.stroke()}}
 private text(value:string,x:number,y:number,size=32,color='#254e59',align:CanvasTextAlign='center'){
  value=trainingControlsText97(value,this.chapter,this.prefs.handMode);
  const c=this.context;c.font=`800 ${size}px "Trebuchet MS","PingFang SC","Microsoft YaHei",sans-serif`;c.textAlign=align;c.textBaseline='middle';c.fillStyle=color;c.fillText(value,x,y);
 }
 private marker(x:number,y:number,t:number){const c=this.context;c.save();c.translate(x,y+Math.sin(t*4)*4);c.fillStyle='#48b487';c.strokeStyle='#fff8dc';c.lineWidth=3;c.beginPath();c.moveTo(-12,-22);c.lineTo(12,-22);c.lineTo(0,-4);c.closePath();c.fill();c.stroke();c.restore()}
 private ring(x:number,y:number,r:number,progress:number,color='#42b39c'){
  const c=this.context;c.lineWidth=14;c.strokeStyle='#fff8e5dc';c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.stroke();c.strokeStyle=color;c.beginPath();c.arc(x,y,r,-Math.PI/2,-Math.PI/2+Math.PI*2*clamp(progress));c.stroke();
 }
 private arrow(x:number,y:number,angle=0){const c=this.context;c.save();c.translate(x,y);c.rotate(angle);c.fillStyle='#e9b950';c.strokeStyle='#fff9df';c.lineWidth=4;c.beginPath();c.moveTo(0,-33);c.lineTo(20,-9);c.lineTo(7,-9);c.lineTo(7,20);c.lineTo(-7,20);c.lineTo(-7,-9);c.lineTo(-20,-9);c.closePath();c.fill();c.stroke();c.restore()}
 private setCue(cue:DemoCue){
  const press=cue.pressed.join('|');if(press!==this.soundCue){if(press&&!this.prefs.muted&&!this.prefs.paused)this.assets.sound?.('sfx_ui',.22);this.soundCue=press}
  cue={...cue,en:trainingControlsText97(cue.en,this.chapter,this.prefs.handMode),zh:trainingControlsText97(cue.zh,this.chapter,this.prefs.handMode),keys:cue.keys.map(code=>trainingControlsCode97(code,this.chapter,this.prefs.handMode)),pressed:cue.pressed.map(code=>trainingControlsCode97(code,this.chapter,this.prefs.handMode))};
  const text=this.prefs.lang==='zh'?cue.zh:cue.en,key=JSON.stringify([text,cue.keys,cue.pressed,!!cue.slow,!!cue.complete]);if(key===this.lastCue)return;this.lastCue=key;
  this.cue.innerHTML=`<div class="demo-cue-copy"><span class="demo-cue-dot ${cue.complete?'complete':''}"></span><b>${esc(text)}</b></div><div class="demo-keyboard" aria-label="${this.prefs.lang==='zh'?'演示中按下的按键':'Keys being pressed in the demonstration'}">${cue.keys.map(k=>k==='Mouse'?`<span class="demo-mouse-control" aria-label="${this.prefs.lang==='zh'?'鼠标移动':'Mouse movement'}"><svg viewBox="0 0 28 32" aria-hidden="true"><path d="M5 2l17 19-9-1-5 10z" fill="#fff9e7" stroke="#577e70" stroke-width="2"/></svg><b>${this.prefs.lang==='zh'?'鼠标':'MOUSE'}</b></span>`:`<kbd class="demo-key ${cue.pressed.includes(k)?'is-pressed':''} ${k==='Space'?'space-key':''}">${demoKeyLabel(k)}</kbd>`).join('')}</div>${cue.slow?`<span class="demo-slow">${this.prefs.lang==='zh'?'慢动作':'SLOW MOTION'}</span>`:'<span class="demo-slow is-empty"></span>'}`;
 }
 private draw(){
  const c=this.context;c.clearRect(0,0,1280,720);c.imageSmoothingEnabled=false;const t=this.elapsed%this.duration;
  if(this.chapter!=='runner'&&this.chapter!=='classroom'){this.modelUI.innerHTML='';this.eventHTMLKey=''}
  this.modelUI.style.setProperty('--u',(this.canvas.clientWidth||1280)/1280+'px');
  if(this.chapter==='alarm')this.alarm(t);else if(this.chapter==='metro')this.metro(t);else if(this.chapter==='runner')this.runner(this.elapsed);else if(this.chapter==='classroom')this.classroom(t);else this.boss(t);
  anchorDialogueThoughts(this.modelUI);
 }
 private alarm(t:number){
  const fixed=this.selection.student.startsWith('U'),frame=Math.floor(t*.4)%2;
  this.bg(fixed?'v47-bedroom-'+this.selection.student+'-sleep-'+frame:'v2-bedroom-'+this.selection.character+'-'+frame);
  const c=this.context,y=661;
  if(t<3){const x=520+Math.sin(t*1.3)*140;this.image('prop-P01-1',x,y,88,94);this.marker(x,y-96,t);this.setCue({en:'Arrow keys or WASD. Here: ← / → or A / D.',zh:'方向键或 WASD。这里用 ←／→ 或 A／D。',keys:['ArrowLeft','ArrowRight','KeyA','KeyD'],pressed:Math.sin(t*1.3)>0?['ArrowRight','KeyD']:['ArrowLeft','KeyA']});return}
  if(t<7.5){const p=(t-3)/4.5,move=smooth((p-.35)/.3),x=mix(620,820,move);c.fillStyle=p<.35?'#748d8844':'#e3a85c70';c.beginPath();c.ellipse(620,y-7,75,14,0,0,Math.PI*2);c.fill();c.strokeStyle='#dda444';c.lineWidth=4;c.stroke();this.image('prop-P01-1',x,y,88,94);
   if(p>.65){const down=p<.79?(p-.65)/.14:1-clamp((p-.79)/.18);this.image('v2-alarm-hand',620,mix(230,638,down),126,160,.6)}
   this.arrow(620,570+Math.sin(t*3)*3,Math.PI);this.setCue({en:p<.35?'Let the shadow lock.':'Move away before the hand lands.',zh:p<.35?'落点锁定了……':'手落下前，向旁边躲。',keys:['ArrowLeft','ArrowRight'],pressed:p>.35&&p<.8?['ArrowRight']:[],slow:true});return;
  }
  if(t<10.5){const p=(t-7.5)/3,cycle=(p*4)%1,x=cycle<.35?520:740;this.image('prop-P01-1',x,y,88,94);if(cycle>.45)this.image('v2-alarm-hand',520,mix(270,638,Math.sin((cycle-.45)/.55*Math.PI)),126,160,.6);this.rect(920,115,270,100,'#fff7e6ec',20,'#7ab6ad');this.text(Math.min(5,2+Math.floor(p*4))+' / 5',1055,166,50,'#2c827a');this.setCue({en:'Five clean dodges. Keep moving.',zh:'连续躲过五次，别停下来。',keys:['ArrowLeft','ArrowRight'],pressed:cycle<.35?['ArrowLeft']:['ArrowRight']});return}
  const p=clamp((t-10.5)/5.4),side=Math.floor((t-10.5)/.52)%2;
  const clock=alarmDemoClock(t);if(clock.released){this.image(clock.key,clock.x,clock.y,94,100);this.image('v2-alarm-hand',650,Math.max(180,550-(t-15.9)*360),126,160,.6)}else this.image(clock.key,clock.x,clock.y,210,197,1,clock.alpha);this.ring(1000,400,90,p);this.text(Math.round(p*100)+'%',1000,400,40,'#2d8d83');
  this.setCue({en:clock.released?'Free! The hand lets go.':'Alternate left, right. Fill the escape ring.',zh:clock.released?'挣脱了！手掌松开了。':'左、右交替按，填满挣脱圆环。',keys:['ArrowLeft','ArrowRight'],pressed:clock.released?[]:[side?'ArrowRight':'ArrowLeft'],slow:!clock.released,complete:p>=1});
 }
 private metro(t:number){
  this.bg('bg-B04');const c=this.context,hero=metroDemoHero(t),pose='top_'+hero.direction+(hero.moving?Math.floor(t*6)%2:0);
  for(const item of metroRenderPlan(metroDemoCrowd(t),{...hero,key:this.pose(pose)})){
   if(item.crop){const im=this.get(item.key),q=item.crop;if(im)c.drawImage(im,q.x,q.y,q.w,q.h,q.x,q.y,q.w,q.h)}
   else if(item.angle){c.save();c.translate(item.x,item.y);c.rotate(item.angle*Math.PI/180);this.image(item.key,0,0,item.width,item.height,item.origin);c.restore()}
   else this.image(item.key,item.x,item.y,item.width,item.height,item.origin);
  }
  this.marker(hero.x,hero.y-80,t);
  this.image('prop-P02-10',1065,99,126,105,.5);this.rect(1004,69,119,85,'#48c99c28',9,'#56bc97');
  const code={up:'ArrowUp',down:'ArrowDown',left:'ArrowLeft',right:'ArrowRight'}[hero.direction];
  this.setCue(t<2?{en:'Arrow keys or WASD. Watch your green marker.',zh:'方向键或 WASD，认准绿色标记。',keys:['KeyW','KeyA','KeyS','KeyD'],pressed:[]}:
   t<17?{en:hero.nearCorner?'Go around the solid pillars.':'Find the gap. Keep heading for the open door.',zh:hero.nearCorner?'绕过柱子，不能穿过去。':'沿着空隙，向开着的车门前进。',keys:['ArrowUp','ArrowLeft','ArrowDown','ArrowRight'],pressed:[code],slow:hero.nearCorner}:
   {en:'Your whole body must enter before the doors close.',zh:'整个人进入车门，才算赶上车。',keys:['ArrowUp'],pressed:[],complete:true});
 }
 private runner(elapsed:number){
  const clip=this.runnerSchedule.at(elapsed),local=clip.local,kind=clip.kind;
  this.bg(this.selection.route==='admiralty'?'bg-B07':'bg-B09');
  if(kind==='jump'){this.modelUI.innerHTML='';this.eventHTMLKey='';const boxX=local<2.4?1000-local*180:568-(local-2.4)*145,jump=local>3&&local<5.5?Math.sin(clamp((local-3)/2.5)*Math.PI)*175:0;this.image('prop-P03-0',boxX,654,76,86);this.actor(jump?'jump':this.run(local*.6),300,654-jump);this.marker(300,450-jump,local);this.arrow(boxX,530,Math.PI);this.setCue({en:local<3?'You run automatically. SPACE jumps.':'Tap SPACE before an obstacle.',zh:local<3?'角色会自动跑，空格键跳跃。':'靠近障碍前，按一下空格。',keys:['Space'],pressed:local>3&&local<4?['Space']:[],slow:local>2.4&&local<5.5});return}
  if(kind==='sort'){
   if(!this.stairDemo||this.stairCycle!==clip.cycle){this.stairDemo=new StairDemoPlayback((this.runnerSchedule.seed+clip.cycle*7919)>>>0);this.stairCycle=clip.cycle}const demo=this.stairDemo.advanceTo(local),loc=new Localizer(this.prefs.lang==='zh'?'zh':'en'),signature='sort:'+clip.cycle+':'+loc.lang+':'+demo.renderKey;this.actor('climb',270,654);
   if(signature!==this.eventHTMLKey){this.eventHTMLKey=signature;const body=sortHTML(demo.itemOrder,loc,(key,cls='',alt='')=>`<img src="${this.assets.url(key)}" class="art ${cls}" alt="${esc(alt)}" draggable="false">`);replaceHTMLKeepingSwapLoops(this.modelUI,`<section class="encounter-card panel sort-demo78"><span class="eyebrow">${loc.pick({en:'ESCALATOR · SORTING',zh:'扶梯 · 交换位置'})}</span><h2>${loc.t('stairSort')}</h2>${body}<div class="meter"><i id="sortDemoProgress78"></i></div></section>`)}
   const fill=this.modelUI.querySelector<HTMLElement>('#sortDemoProgress78');if(fill)fill.style.width=demo.progress+'%';
   if(demo.pointerAction){const card=this.modelUI.querySelector<HTMLElement>('.encounter-card'),target=card?.querySelector<HTMLElement>('[data-act="'+demo.pointerAction+'"]');if(card&&target){let pointer=card.querySelector<SVGElement>('.demo-mouse-pointer53');if(!pointer){card.insertAdjacentHTML('beforeend',demoMousePointerHTML());pointer=card.querySelector<SVGElement>('.demo-mouse-pointer53')}if(pointer){const a=card.getBoundingClientRect(),b=target.getBoundingClientRect();pointer.style.left=b.left-a.left+b.width*.6+'px';pointer.style.top=b.top-a.top+b.height*.55+'px';pointer.classList.toggle('is-clicking',demo.pressed)}}}
   const checking=demo.pointerAction==='sort-check';this.setCue({en:demo.complete?'Checked: all five positions are locked. Then the next run begins.':demo.zeroCorrectFeedback?'No new correct positions: this check adds 1s at the door. Swap and try again.':checking?'Click Check Order now. Only this check reveals and locks correct positions.':'Click two pictures to swap. Swapping alone never locks a position.',zh:demo.complete?'检查后，5个位置全部锁定，接着开始下一轮跑酷。':demo.zeroCorrectFeedback?'没有新增正确位置：这次检查门禁罚时加1秒。交换后再检查。':checking?'现在点击“检查顺序”，检查后才会显示并锁定正确位置。':'点击两张图片交换；只交换，位置不会自动锁定。',keys:['Mouse','Enter'],pressed:demo.pressed?['Mouse']:[],complete:demo.complete});return;
  }
  if(this.eventDemo?.game!==kind||this.eventCycle!==clip.cycle){this.eventDemo=new EncounterDemoPlayback(kind);this.eventCycle=clip.cycle;this.eventHTMLKey='';if(!this.prefs.muted&&!this.prefs.paused)this.assets.sound?.('sfx_v52_crisis',.3)}
  const demo=this.eventDemo!,e=demo.advanceTo(local),loc=new Localizer(this.prefs.lang==='zh'?'zh':'en'),name=fixedStudent(this.selection.student)?.en||loc.t(this.selection.character);
  if(e.stage!=='outcome'){const npc=encounterNPCKey(e.kind);this.actor('idle_right',270,654);this.image(npc,455,654,e.kind==='stray-kitten'?80:e.kind==='sausage-vendor'?280:npc.startsWith('v53-event-')?143:160,e.kind==='stray-kitten'?80:e.kind==='sausage-vendor'?233:214)}
  for(const key of demo.drainSounds())if(!this.prefs.muted&&!this.prefs.paused)this.assets.sound?.(key,.28);
  const beat=e.stage==='outcome'?encounterDialogueBeat(e.kind,ENCOUNTER_OUTCOME_SECONDS-e.remaining,this.selection.student,name):undefined,dialogueState=beat?{index:beat.index,side:beat.side,name:loc.pick(beat.name),line:loc.pick(beat.line)}:undefined,signature=demoEncounterRenderKey(e,loc.lang,demo.cursor,dialogueState);
  if(signature!==this.eventHTMLKey){
   let dialogue='';if(beat){const fallback=beat.side==='left'?this.assets.url(this.pose('portrait')):this.assets.url(beat.portraitKey);dialogue=renderVNDialog({side:beat.side,name:dialogueState!.name,line:dialogueState!.line,portraitUrl:this.assets.url(beat.portraitKey)||fallback,emotion:beat.emotion,portraitKind:beat.index===0?(e.kind==='stray-kitten'?'creature':'full'):'bust',progress:beat.progress,turn:beat.index})}
   const html=incidentHTML(e,loc,(key,cls='',alt='')=>`<img class="art ${cls}" src="${this.assets.url(key)}" alt="${esc(alt)}" draggable="false">`,e.game==='match'?-1:demo.cursor)+dialogue,arriving=!this.eventHTMLKey;this.eventHTMLKey=signature;replaceHTMLKeepingSwapLoops(this.modelUI,arriving?html.replace('incident-banner crisis-banner ','incident-banner crisis-banner is-arriving '):html);
  }
  if(beat){const meter=this.modelUI.querySelector<HTMLElement>('.vn52-progress i');if(meter)meter.style.width=clamp(beat.progress)*100+'%'}
  updateIncidentMotion(this.modelUI,e,loc);
  if(e.game==='match'&&e.stage==='input'){const board=this.modelUI.querySelector<HTMLElement>('.match-board'),point=demo.mousePointer;if(board&&point){let pointer=board.querySelector<SVGElement>('.demo-mouse-pointer53');if(!pointer){board.insertAdjacentHTML('beforeend',demoMousePointerHTML());pointer=board.querySelector<SVGElement>('.demo-mouse-pointer53')}const tile=board.querySelector<HTMLElement>('[data-act="match:'+point.cell+'"]');if(pointer&&tile){pointer.style.left=tile.offsetLeft+tile.offsetWidth*.62+'px';pointer.style.top=tile.offsetTop+tile.offsetHeight*.58+'px';pointer.classList.toggle('is-clicking',point.clicked)}}}
  if(e.game==='pairs'&&e.stage==='input'&&demo.pointerAction){const card=this.modelUI.querySelector<HTMLElement>('.encounter-card'),target=card?.querySelector<HTMLElement>('[data-act="'+demo.pointerAction+'"]');if(card&&target){let pointer=card.querySelector<SVGElement>('.demo-mouse-pointer53');if(!pointer){card.insertAdjacentHTML('beforeend',demoMousePointerHTML());pointer=card.querySelector<SVGElement>('.demo-mouse-pointer53')}if(pointer){const a=card.getBoundingClientRect(),b=target.getBoundingClientRect();pointer.style.left=b.left-a.left+b.width*.6+'px';pointer.style.top=b.top-a.top+b.height*.55+'px';pointer.classList.toggle('is-clicking',demo.pointerClicked)}}}
  const setText=(id:string,value:string)=>{const node=this.modelUI.querySelector('#'+id);if(node)node.textContent=value},bar=(id:string,value:number)=>{const node=this.modelUI.querySelector<HTMLElement>('#'+id);if(node)node.style.width=clamp(value)*100+'%'};
  if(Number.isFinite(e.remaining)){setText('qteClock',e.remaining.toFixed(1)+'s');bar('qteProgress',e.remaining/demo.timeLimit)}
  if(e.game==='rps'){const showing=e.opponent??(['rock','paper','scissors'] as const)[Math.floor(local*7)%3],img=this.modelUI.querySelector<HTMLImageElement>('.rps-spin');if(img)img.src=this.assets.url('v50-rps-'+showing)}
  if(e.balance){const q=e.balance,marker=this.modelUI.querySelector<HTMLElement>('#balanceMarker'),tray=this.modelUI.querySelector<HTMLElement>('#balanceTray');if(marker)marker.style.left=(50+q.position*44)+'%';if(tray)tray.style.transform='translateX(-50%) rotate('+q.position*16+'deg)';bar('balanceProgress',q.progress/q.target)}
  if(e.timing){const marker=this.modelUI.querySelector<HTMLElement>('#timingMarker');if(marker)marker.style.left=e.timing.position*100+'%';this.modelUI.querySelectorAll('#timingTargets i').forEach((node,i)=>node.classList.toggle('done',i<e.timing!.hits))}
  const keys=kind==='keys'?[...e.sequence]:kind==='memory'?e.stage==='preview'?[...e.sequence]:demo.pressedKeys:kind==='rps'?['Digit1','Digit2','Digit3']:['match','pairs','dalgona'].includes(kind)?['Mouse']:kind==='balance'?['ArrowLeft','ArrowRight']:['Space'];
  const lines={keys:{en:'Press the shown keys in order. Mistakes give a new set.',zh:'按顺序输入亮起的按键；错误会刷新。'},memory:e.stage==='preview'?{en:'Remember five keys. They vanish after two seconds.',zh:'记住五个键，2秒后会隐藏。'}:{en:'Recall in order. No separate input deadline.',zh:'按记忆依次输入，填写没有单独限时。'},rps:{en:'1 rock, 2 paper, 3 scissors. Win one real round.',zh:'1石头、2布、3剪刀，赢一局就继续。'},match:{en:'Click one picture, then a neighbour. They swap; make a line of 3. Complete three rounds.',zh:'用鼠标先点一张图，再点相邻一张图。两图交换，连成三个，完成三轮。'},balance:{en:'Use ← / → to keep the tray in the centre.',zh:'用←／→微调，让托盘稳在中间。'},timing:{en:'Press SPACE in gold. Each success speeds up the next pass.',zh:'标记进入金色区时按空格。每次成功后，指针会加快。'},pairs:{en:'Flip two cards. Remember mismatches and find all five pairs.',zh:'点击翻开两张牌，记住翻错的位置，找到全部5对。'},dalgona:{en:'Hold the left mouse button or trackpad to lower the needle. Trace the line; release to lift.',zh:'按住鼠标左键或触控板压下针尖，沿刻痕拖动；松开抬针。'},needle:e.needle?.failed?{en:'Blocked! This pin retries automatically.',zh:'撞针了，自动重试这一根。'}:e.needle?.inserted?e.needle.insertions>=e.needle.target?{en:'3 / 3 inserted.',zh:'3／3根已插稳。'}:{en:`${e.needle.insertions} / 3 inserted. Next pin is faster.`,zh:`${e.needle.insertions}／3根已插稳，下一根更快。`}:e.needle?.phase==='flying'?{en:'Watch the landing.',zh:'看清落点。'}:{en:'SPACE / click Fire to insert a pin into a gap.',zh:'SPACE／点击发射，把针插进空隙。'}};
  this.setCue({...lines[kind],keys,pressed:demo.pressedKeys,slow:!demo.complete&&!e.needle?.inserted,complete:demo.complete||!!(e.needle?.inserted&&e.needle.insertions>=e.needle.target)});
 }
 private classroom(t:number){
  const room=this.classroomDemo,c=room.advanceTo(t),bg=this.selection.route==='admiralty'?'bg-B11':'bg-B12',choose=c.professor==='question'&&c.mode==='playing',turn=c.professor==='looking',asleep=c.activeAction==='sleep',eating=c.activeAction==='eat',zh=this.prefs.lang==='zh';this.bg(bg);
  const professorStep=Math.max(0,this.elapsed-this.classroomProfessorAt);this.classroomProfessorAt=this.elapsed;this.classroomWorld.use(c.professor,room.scenario+':'+c.professor+':'+(c.decision?.id??c.rescuesUsed));this.classroomWorld.tick(professorStep,this.prefs.paused);this.image(this.classroomWorld.key,c.professor==='teaching'?620:706,458,99,176);
  if(this.selection.route==='admiralty'){const im=this.get(bg);if(im)this.context.drawImage(im,575,386,130,73,575,386,130,73)}
  const peers=(['M01','F01','M02','F02'] as CharacterId[]).filter(id=>id!==this.selection.character),poses=c.decision?.npcActions||(room.lastPeers.length?room.lastPeers:['notes','laptop','book']);
  peers.forEach((id,i)=>{const pose=poses[i];if(pose==='bend')this.image('v3-bend-'+id,500+i*300,568,240,200);else this.image('char-'+id+'-class_'+pose,500+i*300,515,169,141)});
  if(this.classroomWasAsleep&&!asleep)this.assets.stopSound?.('sfx_v54_snore');this.classroomWasAsleep=asleep;
  const pose=c.activeAction||'idle',fixed=this.selection.student.startsWith('U'),key=asleep?(fixed?this.pose('class_sleep'):'v2-sleep-'+this.selection.character):eating?fixed?this.pose('class_eat_'+c.currentFood+'-'+(Math.floor(c.foodProgress/FOOD_SECONDS*4)%2)):eatingAssetKey(this.selection.character,c.currentFood,c.foodProgress,FOOD_SECONDS):this.pose('class_'+pose);
  if(pose==='bend')this.image(fixed?this.pose('class_bend'):'v3-bend-'+this.selection.character,240,567,240,200);else this.image(key,240,515,169,141);if(asleep)this.text('z z',260,398,32,'#497f90');
  // The same suspicion, energy and stamina values that the model uses are visible.
  this.rect(38,28,410,160,'#fff6e4ee',18);const labels=zh?['怀疑度','精力','体力']:['SUSPICION','ENERGY','STAMINA'];
  for(const [i,value]of [c.suspicion,c.energy,c.stamina].entries()){this.text(labels[i],62,61+i*47,21,'#385f57','left');this.rect(222,51+i*47,158,16,'#d4e5d6',8);this.rect(222,51+i*47,158*value/100,16,i===0?'#ce8d65':i===1?'#5db79b':'#d1b86b',8);this.text((i===0?Math.round(value):Math.ceil(value))+'%',431,61+i*47,18,i>0&&value<=50?'#b13f36':'#54745f','right')}
  this.rect(478,28,365,76,'#fff8e8e8',14);this.text(zh?'答对自保 '+c.rescuesSucceeded+' / 3':'CORRECT SAVES '+c.rescuesSucceeded+' / 3',660,53,22);
  for(let n=0;n<3;n++){this.rect(604+n*38,74,27,12,n<c.rescuesSucceeded?'#deb85e':n<c.rescuesUsed?'#bd8161':'#d5e3d1',5)}
  if(choose){c.decision!.npcActions.forEach((p,i)=>{this.marker(500+i*300,356,t);this.text(ACTIONS_V2[p].key,500+i*300,324,24,'#9c793c')});this.rect(1025,36,200,76,'#fff7e5e8',13);this.text(c.decision!.remaining.toFixed(1)+'s',1125,65,32,'#a56c3c');this.text(zh?'请在归零前选择':'CHOOSE BEFORE ZERO',1125,94,16,'#7d7856')}
  if(turn){this.rect(1025,36,200,76,'#fff1e5f2',13);this.text(c.warningRemaining.toFixed(1)+'s',1125,65,32,'#b76542');this.text(asleep?'Z '+(zh?'醒来':'WAKE'):eating?'E '+(zh?'放下':'PUT AWAY'):(zh?'已及时停止':'STOPPED IN TIME'),1125,94,16,'#a46e47')}
  if(room.scenario==='dismissal'){this.rect(1025,36,200,76,'#fff7e5e8',13);this.text(c.remaining.toFixed(1)+'s',1125,65,32,'#438c79');this.text(zh?'距离下课':'UNTIL DISMISSAL',1125,94,16,'#648575')}
  this.classroomVitals(c,t);
  if(room.resultVisible&&room.lastResult){this.rect(580,118,644,68,room.lastResult.correct?'#eff3def5':'#fff1dcef',13);this.classroomText(zh?room.lastResult.zh:room.lastResult.en,597,143,610,22,room.lastResult.correct?'#397a60':'#a05e40')}
  const q=c.quiz,quiz=c.mode==='quiz'&&q;if(quiz){this.classroomPortrait.use('quiz',room.scenario+':'+c.rescuesUsed+':'+q.question.en);this.classroomPortrait.tick(professorStep,this.prefs.paused)}else this.classroomPortrait.end();const signature=quiz?JSON.stringify([q.question.en,this.prefs.lang,c.rescuesUsed,this.selection.student]):'';
  if(signature!==this.classroomHTMLKey){this.classroomHTMLKey=signature;this.modelUI.innerHTML=quiz?renderVNDialog({side:'right',name:zh?'教授':'PROFESSOR',line:zh?q.question.zh:q.question.en,portraitUrl:this.assets.url(this.classroomPortrait.key),portraitKind:this.classroomPortrait.kind,secondaryPortraitUrl:this.assets.url(portraitAssetKey(this.selection.student,'worried'))||this.assets.url(this.pose('portrait')),emotion:'worried',theme:'classroom',counterHtml:`${zh?'第':'SAVE '}${c.rescuesUsed} / 3 <b id="demoQuizClock">${c.quizRemaining.toFixed(1)}</b>`,choicesHtml:q.choices.map((v,i)=>`<span class="button quiz-option"><kbd>${i+1}</kbd>${esc(zh?v.text.zh:v.text.en)}</span>`).join('')}):''}
  if(quiz){const portrait=this.modelUI.querySelector<HTMLImageElement>('.vn52-figure>img'),url=this.assets.url(this.classroomPortrait.key);if(portrait&&url){if(portrait.getAttribute('src')!==url)portrait.src=url;portrait.parentElement?.classList.toggle('vn52-full-crop',this.classroomPortrait.kind==='full');portrait.dataset.professorExpression=this.classroomPortrait.key}}
  const timer=this.modelUI.querySelector('#demoQuizClock');if(timer)timer.textContent=c.quizRemaining.toFixed(1);
  if(c.mode==='lost'){
   this.rect(410,229,790,190,'#fff3e7f2',21,'#c5a586');this.text(zh?'错误示范：本次失败':'WRONG EXAMPLE: ATTEMPT FAILED',805,275,29,'#a2654d');
   const reason=c.stats.lossReason==='caught-sleep'?(zh?'教授回头时，没按 Z 醒来。':'You did not press Z to wake before the check.'):c.stats.lossReason==='caught-eat'?(zh?'教授回头时，没按 E 放下食物。':'You did not press E to put food away.'):c.stats.lossReason==='wrong-answer'?(zh?'题目答错了。':'The quiz answer was incorrect.'):(zh?'三次机会已用完。':'All three quiz chances are used.');
   this.classroomText(reason,454,343,700,25,'#735b4b');
  }
  if(c.mode==='won'){this.rect(495,242,675,142,'#f6f8eaf2',21,'#90b9a3');this.text(zh?'60秒！下课啦。':'60 SECONDS. CLASS DISMISSED!',832,305,32,'#3d8c74')}
  for(const sound of room.drainSounds())if(!this.prefs.muted&&!this.prefs.paused)this.assets.sound?.(sound,.28);
  this.setCue({...classroomDemoCue(room),pressed:room.pressedKeys,slow:c.mode!=='won'});
 }
 /** The live demo uses the same <=50 trigger and Z/E recovery keys as play. */
 private classroomVitals(model:ClassroomV2,t:number){
  const rows=[{low:model.energy<=50,key:'Z',en:'Low energy',zh:'精力偏低',recovering:model.activeAction==='sleep'}, {low:model.stamina<=50,key:'E',en:'Low stamina',zh:'体力偏低',recovering:model.activeAction==='eat'}].filter(row=>row.low);
  if(!rows.length||model.mode!=='playing')return;
  const c=this.context,zh=this.prefs.lang==='zh',reduced=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches||document.getElementById('app')?.classList.contains('gentle-home55'),phase=reduced?0:(Math.sin(t*Math.PI*2)+1)/2;
  // The tint stays at the scene edges; the compact key guide ends before any
  // student's head and before the professor's horizontal footprint.
  c.save();c.globalAlpha=.13+phase*.05;
  const edges=[[0,0,38,720],[1242,0,38,720],[0,0,1280,22],[0,698,1280,22]];
  c.fillStyle='#ba302d';for(const [x,y,w,h]of edges)c.fillRect(x,y,w,h);c.restore();
  this.rect(300,230,250,38+rows.length*44,'#fff4edf2',12,'#bd5e54');
  this.text(zh?'已冻结 '+model.blockedActions.length+' / 6 项':model.blockedActions.length+' / 6 options locked',313,248,14,'#af382f','left');
  rows.forEach((row,i)=>{const y=267+i*44,tap=phase*3;
   this.rect(314,y+4,36,34,'#c6aaa1',6);this.rect(314,y+tap,36,34,'#fff9f0',6,'#b5463b');this.text(row.key,332,y+17+tap,21,'#a6342b');this.text('↓',332,y-7+tap,17,'#b43a31');
   this.text(zh?row.zh:row.en,362,y+7,13,'#ad372f','left');
   const detail=row.recovering?(zh?'正在恢复': 'Restoring…'):model.professor==='teaching'?(zh?'按 '+row.key+' 补充':'Press '+row.key+' to refill'):(zh?'讲课时再按 '+row.key:'Use '+row.key+' during teaching');
   this.text(detail,362,y+24,12,'#ad372f','left');
  });
 }
 private classroomText(value:string,x:number,y:number,maxWidth:number,size:number,color:string){
  value=trainingControlsText97(value,this.chapter,this.prefs.handMode);
  const c=this.context;c.font=`800 ${size}px "Trebuchet MS","PingFang SC","Microsoft YaHei",sans-serif`;const tokens=/[\u3400-\u9fff]/.test(value)?[...value]:value.split(' '),spacer=/[\u3400-\u9fff]/.test(value)?'':' ';let line='',row=0;
  for(const token of tokens){const next=line?line+spacer+token:token;if(c.measureText(next).width>maxWidth&&line){this.text(line,x,y+row*(size+7),size,color,'left');line=token;row++}else line=next}if(line)this.text(line,x,y+row*(size+7),size,color,'left');
 }
 private mousePointer(x:number,y:number){const c=this.context;c.save();c.translate(x,y);c.fillStyle='#fff9e9';c.strokeStyle='#426f67';c.lineWidth=3;c.beginPath();c.moveTo(0,0);c.lineTo(24,27);c.lineTo(13,26);c.lineTo(8,40);c.lineTo(2,37);c.lineTo(7,23);c.lineTo(-2,28);c.closePath();c.fill();c.stroke();c.restore()}
 private boss(t:number){
  const preview=bossDemoParameters(this.selection.bossDifficulty),loc=new Localizer(this.prefs.lang==='zh'?'zh':'en');
  const cannon=isCannonSkill(this.selection.skill);
  this.bg(this.selection.route==='admiralty'?'bg-B11':'bg-B12');const c=this.context;c.fillStyle='#e2f1e5a6';c.fillRect(0,135,1280,585);const mouseX=640+Math.sin(t*.8)*290,mouseY=540-Math.sin(t*.45)*55,x=640+Math.sin((t-.12)*.8)*290,y=mouseY+58;
  for(let i=0;i<preview.count;i++){const hy=160+(t*(75+i%3*18)*preview.speed+i*79)%530,hx=65+(i*157)%1140,work=cannon?cannonDemoWork(i,t,preview.speed):{x:hx,y:hy,visible:true};if(work.visible)this.image('v42-work-'+['assignment','paper','group','presentation','reading','review','final','case'][i%8],work.x,work.y,68,74,.5,.9)}
  const passive=isPassiveSkill(this.selection.skill),ant=passive?bossAntDemoView(t,loc,this.selection.bossDifficulty):null,scale=ant?.scale??1;
  if(cannon)this.image(cannonHeldKey(this.selection.student),x,y,76,114,CANNON_HELD_ORIGIN);else this.actor('front',x,y,114*scale);this.marker(x,y-125*scale,t);this.mousePointer(mouseX+18,mouseY-5);
  this.rect(918,36,317,98,this.selection.bossDifficulty==='hell'?'#fff0d8eb':'#fff8e9e6',16,this.selection.bossDifficulty==='hell'?'#bb955f':'#95b6a5');this.text(bossDifficultyName(this.selection.bossDifficulty??'standard',loc),1076,66,24);this.text(Math.max(0,preview.duration-t).toFixed(1)+' / '+preview.duration+'s',1076,106,27,'#368a7c');
  if(ant){
   this.skillWarning='';this.rect(45,36,360,98,'#fff8e9e6',16,'#95b6a5');this.text(ant.headline,225,69,27);this.text(ant.status,225,111,20,'#568377');
   this.setCue({...ant.cue,keys:['Mouse'],pressed:[],complete:ant.complete});return;
  }
  if(cannon){
   const shotView=cannonDemoView(t,loc,this.selection.bossDifficulty,this.prefs.handMode);this.skillWarning='';
   paintCannonMortar(c,{x,y:y-43,width:1280,height:720,muzzle:cannonHeldGeometry(this.selection.student,{x,feetY:y,width:76,height:114}).muzzle,projectile:this.get('v78-rocket'),shots:shotView.flashes.map(shot=>({x:shot.x,y:shot.y,age:t-shot.at})),ammo:shotView.usesLeft});
   this.rect(45,36,360,98,'#fff8e9e6',16,'#95b6a5');this.text(loc.pick({en:'ITALIAN CANNON',zh:'意大利炮 · 即发'}),225,69,27);this.text(shotView.status,225,111,17,'#568377');
   this.setCue({...shotView.cue,keys:shotView.usesLeft>0||shotView.pressed?['Mouse','KeyQ']:['Mouse'],pressed:shotView.pressed?['KeyQ']:[],complete:shotView.complete});return;
  }
  const duration=SKILL_DURATION[this.selection.skill],first=3.3,secondAt=first+duration+BOSS_SKILL_COOLDOWN,second=t>=secondAt,activated=t>=first,active=activated&&t<(second?secondAt:first)+duration,remaining=active?Math.max(0,(second?secondAt:first)+duration-t):0;
  if(active){const age=t-(second?secondAt:first);this.ring(x,y-58,82,1,this.selection.skill==='laser'?'#ebbd54':this.selection.skill==='pulse'?'#ba9bd9':'#63bfa9');if(this.selection.skill==='laser'){const g=c.createLinearGradient(x-40,0,x+40,0);g.addColorStop(0,'#f8dc8100');g.addColorStop(.5,'#fff4b1dd');g.addColorStop(1,'#f8dc8100');c.fillStyle=g;c.fillRect(x-40,145,80,y-220)}for(let i=0;i<9;i++){const a=i*Math.PI/4.5+age;c.fillStyle='#f5e7a2';c.fillRect(x+Math.cos(a)*96,y-58+Math.sin(a)*96,7,7)}}
  const warning=remaining>0&&remaining<=3?(second?'2:':'1:')+Math.ceil(remaining):'';if(warning!==this.skillWarning){this.skillWarning=warning;if(warning&&!this.prefs.muted&&!this.prefs.paused)this.assets.sound?.('sfx_v52_skill_warning',.3)}
  const cooldown=activated&&!active?Math.max(0,(second?secondAt+duration+BOSS_SKILL_COOLDOWN:secondAt)-t):0;const uses=t<first?2:t<secondAt?1:0;this.rect(45,36,360,98,'#fff8e9e6',16,'#95b6a5');this.text(this.prefs.lang==='zh'?'技能剩余 '+uses+'/2':'SKILLS '+uses+' / 2',225,69,29);this.text(active?(this.prefs.lang==='zh'?'效果剩余 ':'ACTIVE ')+remaining.toFixed(1)+'s':cooldown>0?(this.prefs.lang==='zh'?'冷却剩余 ':'COOLDOWN ')+cooldown.toFixed(1)+'s':this.prefs.lang==='zh'?'移动鼠标，角色跟随':'Move the mouse. Your student follows.',225,111,20,remaining>0&&remaining<=3?'#bd6651':'#568377');
  if(t<first)this.setCue({en:'Move your mouse. Your student follows the pointer.',zh:'直接移动鼠标，角色会跟随指针。',keys:['Mouse'],pressed:[],slow:t>1.5});
  else if(t<first+1.7)this.setCue({en:'Q releases your equipped skill.',zh:'按Q，释放装备的技能。',keys:['Mouse','KeyQ'],pressed:['KeyQ'],slow:true});
  else if(t<secondAt)this.setCue({en:remaining>0&&remaining<=3?'The skill is ending. Keep moving with the mouse.':`Two uses. When the effect ends, a ${BOSS_SKILL_COOLDOWN}-second cooldown starts.`,zh:remaining>0&&remaining<=3?'技能快结束了，继续用鼠标躲避。':`技能可用两次，效果结束后开始${BOSS_SKILL_COOLDOWN}秒冷却。`,keys:['Mouse','KeyQ'],pressed:[]});
  else if(t<secondAt+1.7)this.setCue({en:'The cooldown is over. Use the second charge wisely.',zh:'冷却结束，把握第二次技能。',keys:['Mouse','KeyQ'],pressed:['KeyQ'],slow:true});
  else this.setCue({en:`Keep moving the mouse until the ${preview.duration}-second finish.`,zh:`继续移动鼠标，坚持到${preview.duration}秒结束。`,keys:['Mouse'],pressed:[],complete:t>preview.duration-1});
 }
}

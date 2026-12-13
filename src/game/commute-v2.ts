import {clamp,randomSeed} from './config.ts';
/** The sixth beat is a real six-second grip challenge, not an automatic win. */
export class AlarmModel{
 assisted=false;
 x=520;target=520;hits=0;streak=0;stage:'warning'|'press'|'recover'|'gap'|'grip'='warning';stageTime=0;mode:'playing'|'escape'|'escape-jump'|'won'|'lost'='playing';resolved=false;attack=0;events:string[]=[];
 escapeElapsed=0;escapeProgress=0;escapeTaps=0;escapeSide: 'left'|'right'|null=null;lastEscapeTap=-Infinity;jumpTime=0;
 get drowsiness(){return Math.max(0,100-this.streak*20)}
 get timing(){const n=Math.min(4,this.streak);return{warning:[.78,.73,.67,.62,.57][n]*(this.assisted?1.35:1),tracking:[.14,.13,.11,.10,.09][n],press:[.18,.16,.145,.13,.115][n],recover:[.25,.23,.21,.19,.17][n],gap:[.5,.46,.41,.36,.32][n],handWidth:[128,132,136,140,144][n]}}
 get escapeRemaining(){return Math.max(0,6-this.escapeElapsed)}
 get nextEscapeSide(){return this.escapeSide==='left'?'right':'left'}
 get warningLocked(){return this.stage==='warning'&&this.stageTime>=this.timing.tracking}
 move(d:number,dt:number){if(this.mode==='playing')this.x=clamp(this.x+d*640*dt,175,850)}
 escapeTap(side:'left'|'right'){
  if(this.mode!=='escape'||this.escapeRemaining<=0||side===this.escapeSide||this.escapeElapsed-this.lastEscapeTap<.07)return false;
  this.escapeSide=side;this.lastEscapeTap=this.escapeElapsed;this.escapeTaps++;this.escapeProgress=Math.min(100,this.escapeProgress+13);this.events.push('struggle');
  if(this.escapeProgress>=100){this.mode='escape-jump';this.jumpTime=0;this.events.push('escaped')}return true;
 }
 tick(dt:number){if(!Number.isFinite(dt)||dt<=0)return;
  if(this.mode==='escape'){this.escapeElapsed=Math.min(6,this.escapeElapsed+dt);this.escapeProgress=Math.max(0,this.escapeProgress-(this.assisted?14:23)*dt);if(this.escapeElapsed>=6){this.mode='lost';this.events.push('grip-timeout')}return}
  if(this.mode==='escape-jump'){this.jumpTime+=dt;if(this.jumpTime>=.65)this.mode='won';return}
  if(this.mode!=='playing')return;this.stageTime+=dt;const p=this.timing;
  if(this.stage==='warning'){if(this.stageTime<=p.tracking)this.target=this.x;if(this.stageTime>=p.warning){this.stage='press';this.stageTime=0;this.resolved=false;this.events.push('press')}}
  else if(this.stage==='press'){if(!this.resolved&&Math.abs(this.x-this.target)<(p.handWidth+64)/2){this.resolved=true;this.hits++;this.streak=0;this.events.push('hit');if(this.hits===2){this.mode='lost';return}}if(this.stageTime>=p.press){if(!this.resolved){this.resolved=true;this.streak++;this.events.push('dodge');if(this.streak===5){this.mode='escape';this.stage='grip';this.stageTime=0;this.events.push('grip');return}}this.stage='recover';this.stageTime=0}}
  else if(this.stage==='recover'&&this.stageTime>=p.recover){this.stage='gap';this.stageTime=0}
  else if(this.stage==='gap'&&this.stageTime>=p.gap){this.stage='warning';this.stageTime=0;this.target=this.x;this.attack++}
 }
 consumeEvents(){const a=this.events;this.events=[];return a}
}
export interface Rect{x:number;y:number;w:number;h:number}
export const METRO_EXTRA_OBSTACLES=[
 {id:'luggage-a',x:356,y:326,w:49,h:24,key:'v3-obstacle-bag',visualW:67,visualH:69},
 {id:'luggage-b',x:908,y:350,w:48,h:25,key:'v3-obstacle-bag',visualW:64,visualH:70},
 {id:'wet-floor',x:629,y:542,w:37,h:22,key:'v3-obstacle-cone',visualW:49,visualH:62},
 {id:'cleaning-trolley',x:822,y:172,w:57,h:27,key:'prop-P03-3',visualW:75,visualH:77},
] as const;
export const METRO_WALLS:Rect[]=[{x:193,y:245,w:65,h:29},{x:594,y:246,w:65,h:29},{x:1178,y:246,w:64,h:29},{x:395,y:245,w:580,h:29},{x:294,y:436,w:64,h:29},{x:748,y:436,w:64,h:29},{x:235,y:437,w:322,h:27},{x:715,y:437,w:548,h:27},{x:385,y:635,w:64,h:30},{x:901,y:635,w:64,h:30},{x:315,y:636,w:650,h:29},{x:1095,y:636,w:168,h:29},{x:52,y:304,w:188,h:22},{x:460,y:143,w:24,h:103},{x:544,y:353,w:76,h:30},{x:1034,y:542,w:84,h:28},...METRO_EXTRA_OBSTACLES];
export const METRO_OCCLUDERS=[{id:'col0',x:191,y:151,w:68,h:124,base:275},{id:'col1',x:593,y:153,w:68,h:123,base:276},{id:'col2',x:1176,y:153,w:69,h:124,base:277},{id:'rail0',x:393,y:205,w:585,h:72,base:277},{id:'col3',x:292,y:347,w:67,h:121,base:468},{id:'col4',x:746,y:347,w:68,h:121,base:468},{id:'rail1',x:233,y:394,w:325,h:75,base:469},{id:'rail2',x:713,y:394,w:552,h:75,base:469},{id:'col5',x:383,y:537,w:67,h:129,base:666},{id:'col6',x:899,y:537,w:69,h:130,base:667},{id:'rail3',x:312,y:586,w:655,h:81,base:667},{id:'rail4',x:1092,y:586,w:175,h:81,base:667}];
export const circleRect=(x:number,y:number,r:number,q:Rect)=>Math.hypot(x-clamp(x,q.x,q.x+q.w),y-clamp(y,q.y,q.y+q.h))<r;
export interface Commuter{x:number;y:number;kind:number;direction:'left'|'right'|'up'|'down';moving:boolean;vx:number;vy:number}
/** Collision coordinates are ground-plane foot centres, never sprite top edges. */
export const metroFloorClear=(x:number,y:number,r=17)=>x>=43&&x<=1238&&y>=139&&y<=672&&!METRO_WALLS.some(q=>circleRect(x,y,r,q));
export const METRO_CROWD_SPACING=36;
/** Failed random samples are discarded; a deterministic clear-floor scan is the fallback. */
export function createMetroCrowd(seed=7025,count=70,reserved:(x:number,y:number)=>boolean=()=>false):Commuter[]{
 const rng=randomSeed(seed),people:Commuter[]=[];
 const free=(x:number,y:number)=>metroFloorClear(x,y,18)&&!reserved(x,y)&&Math.hypot(x-82,y-548)>42&&people.every(p=>Math.hypot(p.x-x,p.y-y)>=METRO_CROWD_SPACING);
 for(let i=0;i<count;i++){
  let point:{x:number;y:number}|null=null;
  for(let n=0;n<600;n++){const x=80+rng()*1115,y=160+rng()*452;if(free(x,y)){point={x,y};break}}
  if(!point)outer:for(let y=160;y<=612;y+=38)for(let x=65;x<=1215;x+=38)if(free(x,y)){point={x,y};break outer}
  if(!point)break;
  const a=rng()*Math.PI*2,s=22+rng()*30;
  people.push({...point,kind:i%6,direction:Math.abs(Math.cos(a))>Math.abs(Math.sin(a))?Math.cos(a)>0?'right':'left':Math.sin(a)>0?'down':'up',moving:true,vx:Math.cos(a)*s,vy:Math.sin(a)*s});
 }
 return people;
}
export class MetroModel{
 assisted=false;get duration(){return this.assisted?35:25}
 bumps=0;
 x=82;y=548;elapsed=0;remaining=25;mode:'playing'|'won'|'lost'='playing';slow=0;hitCooldown=0;direction:'left'|'right'|'up'|'down'='up';moving=false;doorWarned=false;events:string[]=[];npcs:Commuter[]=[];goal:Rect={x:1004,y:69,w:119,h:85};rng=randomSeed(7025);
 constructor(){this.npcs=createMetroCrowd()}
 clear(x:number,y:number,r=17){return metroFloorClear(x,y,r)}
 updateNPCs(dt=0){
  if(!Number.isFinite(dt)||dt<0)return;
  // Substeps prevent a large frame from jumping through a pillar or another pair of feet.
  const steps=Math.max(1,Math.ceil(dt/.025)),step=dt/steps;
  for(let k=0;k<steps;k++)for(const [i,n]of this.npcs.entries()){
   const resting=i%7===0&&Math.floor(this.elapsed*1.2+i)%7===0;
   if(resting){n.moving=false;continue}
   const clear=(x:number,y:number)=>this.clear(x,y,16)&&this.npcs.every((other,j)=>j===i||Math.hypot(other.x-x,other.y-y)>=31);
   let moved=false;const nx=n.x+n.vx*step;
   if(clear(nx,n.y)){moved||=Math.abs(nx-n.x)>.0001;n.x=nx}else n.vx*=-1;
   const ny=n.y+n.vy*step;
   if(clear(n.x,ny)){moved||=Math.abs(ny-n.y)>.0001;n.y=ny}else n.vy*=-1;
   n.moving=moved;n.direction=Math.abs(n.vx)>Math.abs(n.vy)?n.vx>0?'right':'left':n.vy>0?'down':'up';
  }
 }
 moveAxis(dx:number,dy:number){const nx=clamp(this.x+dx,44,1238),door=nx>this.goal.x+17&&nx<this.goal.x+this.goal.w-17,ny=clamp(this.y+dy,door?86:139,672);if(!METRO_WALLS.some(q=>circleRect(nx,ny,17,q))){this.x=nx;this.y=ny}}
 tick(dt:number,dx:number,dy:number){if(this.mode!=='playing')return;this.elapsed+=dt;this.remaining=Math.max(0,this.duration-this.elapsed);this.updateNPCs(dt);this.slow=Math.max(0,this.slow-dt);this.hitCooldown=Math.max(0,this.hitCooldown-dt);this.moving=!!(dx||dy);if(dx)this.direction=dx>0?'right':'left';else if(dy)this.direction=dy>0?'down':'up';const mag=Math.hypot(dx,dy)||1,speed=145*(this.slow>0?.43:1);this.moveAxis(dx/mag*speed*dt,0);this.moveAxis(0,dy/mag*speed*dt);for(const n of this.npcs){const d=Math.hypot(this.x-n.x,this.y-n.y);if(d<29&&this.hitCooldown<=0){this.slow=.42;this.hitCooldown=.3;this.moveAxis((this.x-n.x)/(d||1)*6,0);this.moveAxis(0,(this.y-n.y)/(d||1)*6);this.bumps++;this.events.push('bump');break}}const r=17;if(this.remaining>0&&this.x-r>=this.goal.x&&this.x+r<=this.goal.x+this.goal.w&&this.y-r>=this.goal.y&&this.y+r<=this.goal.y+this.goal.h){this.mode='won';return}if(this.remaining<=10&&!this.doorWarned){this.doorWarned=true;this.events.push('warning')}if(this.remaining<=0)this.mode='lost'}
 consumeEvents(){const a=this.events;this.events=[];return a}
}

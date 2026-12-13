import {GAME,clamp} from './config.ts';
export class AlarmModel {
 x=640;target=640;hits=0;streak=0;stage:'warning'|'press'|'recover'|'gap'='warning';stageTime=0;mode:'playing'|'won'|'lost'='playing';resolved=false;attack=0;events:string[]=[];
 get drowsiness(){return 100-20*this.streak}
 get warningLocked(){return this.stage==='warning'&&this.stageTime>=GAME.alarm.tracking}
 move(direction:number,dt:number){if(this.mode==='playing')this.x=clamp(this.x+direction*GAME.alarm.speed*dt,70,1210)}
 tick(dt:number){if(this.mode!=='playing')return;this.stageTime+=dt;
  if(this.stage==='warning'){
   if(this.stageTime<=GAME.alarm.tracking)this.target=this.x;
   if(this.stageTime>=GAME.alarm.warning){this.stage='press';this.stageTime=0;this.resolved=false;this.events.push('press')}
  }else if(this.stage==='press'){
   if(!this.resolved&&Math.abs(this.x-this.target)<(GAME.alarm.handWidth+GAME.alarm.bodyWidth)/2){this.resolved=true;this.hits++;this.streak=0;this.events.push('hit');if(this.hits>=2){this.mode='lost';return}}
   if(this.stageTime>=GAME.alarm.press){if(!this.resolved){this.resolved=true;this.streak++;this.events.push('dodge');if(this.streak>=5){this.mode='won';return}}this.stage='recover';this.stageTime=0}
  }else if(this.stage==='recover'&&this.stageTime>=GAME.alarm.recover){this.stage='gap';this.stageTime=0}
  else if(this.stage==='gap'&&this.stageTime>=GAME.alarm.gap){this.stage='warning';this.stageTime=0;this.target=this.x;this.attack++}
 }
 consumeEvents(){const a=this.events;this.events=[];return a}
}
export interface Rect{x:number;y:number;w:number;h:number}
export interface Commuter{x:number;y:number;kind:number;direction:'left'|'right'|'up'|'down';moving:boolean}
export const METRO_WALLS:Rect[]=[
 {x:194,y:224,w:65,h:45},{x:597,y:224,w:65,h:45},{x:1180,y:224,w:65,h:45},
 {x:399,y:242,w:191,h:28},{x:658,y:242,w:317,h:28},
 {x:290,y:422,w:66,h:39},{x:755,y:422,w:66,h:39},
 {x:233,y:436,w:322,h:25},{x:817,y:436,w:430,h:25},
 {x:390,y:642,w:64,h:35},{x:905,y:642,w:64,h:35},
 {x:317,y:649,w:580,h:26},{x:1095,y:649,w:152,h:26},
];
export function circleRect(x:number,y:number,r:number,q:Rect){return Math.hypot(x-clamp(x,q.x,q.x+q.w),y-clamp(y,q.y,q.y+q.h))<r}
export class MetroModel{
 x=80;y=620;elapsed=0;remaining:number=GAME.metro.duration;mode:'playing'|'won'|'lost'='playing';slow=0;hitCooldown=0;direction:'left'|'right'|'up'|'down'='up';moving=false;doorWarned=false;events:string[]=[];npcs:Commuter[]=[];
 goal:Rect={x:989,y:64,w:130,h:87};
 constructor(){this.updateNPCs()}
 updateNPCs(){
  const paths=[
   [160,580,120,0,0],[530,555,180,0,.4],[1020,540,0,75,.7],[1125,440,0,150,.1],
   [700,480,120,0,.3],[620,355,165,0,.6],[830,335,160,0,.8],[1140,300,0,110,.2],
   [320,300,0,85,.5],[140,180,125,0,.7],[540,168,180,0,.1],[920,165,155,0,.5],
   [1020,174,72,0,.25],[1090,165,62,0,.75],
  ];
  this.npcs=paths.map((p,i)=>{let t=this.elapsed*(i%4===1?.35:.45)+p[4]*Math.PI*2;const stopped=i%4===1&&this.elapsed%3.2>2;
   if(stopped)t=Math.floor(this.elapsed/3.2)*3.2*.35+2*.35+p[4]*Math.PI*2;
   const dx=p[2]*Math.sin(t),dy=p[3]*Math.sin(t);
   return{x:p[0]+dx,y:p[1]+dy,kind:i%6,direction:p[2]?(Math.cos(t)>0?'right':'left'):(Math.cos(t)>0?'down':'up'),moving:!stopped};
  });
 }
 moveAxis(dx:number,dy:number){const nx=clamp(this.x+dx,37,1243);let ny=clamp(this.y+dy,136,677);if(nx>this.goal.x+16&&nx<this.goal.x+this.goal.w-16)ny=clamp(this.y+dy,80,677);if(!METRO_WALLS.some(q=>circleRect(nx,ny,GAME.metro.radius,q))){this.x=nx;this.y=ny}}
 tick(dt:number,dx:number,dy:number){if(this.mode!=='playing')return;
  this.elapsed+=dt;this.remaining=Math.max(0,GAME.metro.duration-this.elapsed);this.updateNPCs();this.slow=Math.max(0,this.slow-dt);this.hitCooldown=Math.max(0,this.hitCooldown-dt);
  this.moving=!!(dx||dy);if(dx)this.direction=dx>0?'right':'left';else if(dy)this.direction=dy>0?'down':'up';
  const mag=Math.hypot(dx,dy)||1, speed=GAME.metro.speed*(this.slow>0?.5:1);this.moveAxis(dx/mag*speed*dt,0);this.moveAxis(0,dy/mag*speed*dt);
  for(const npc of this.npcs){const dist=Math.hypot(this.x-npc.x,this.y-npc.y);if(dist<32&&this.hitCooldown<=0){this.slow=.6;this.hitCooldown=.45;const len=dist||1;this.moveAxis((this.x-npc.x)/len*10,0);this.moveAxis(0,(this.y-npc.y)/len*10);this.events.push('bump');break}}
  const r=GAME.metro.radius;
  if(this.remaining>0&&this.x-r>=this.goal.x&&this.x+r<=this.goal.x+this.goal.w&&this.y-r>=this.goal.y&&this.y+r<=this.goal.y+this.goal.h){this.mode='won';return}
  if(this.remaining<=10&&!this.doorWarned){this.doorWarned=true;this.events.push('warning')}
  if(this.remaining<=0)this.mode='lost';
 }
 consumeEvents(){const a=this.events;this.events=[];return a}
}
export type RunnerMode='run'|'escalator'|'help'|'dialogue'|'door'|'loading'|'ready'|'scanning'|'seated'|'won'|'lost';
export interface RunnerObstacle{x:number;kind:'box'|'doublebox'|'phone'|'cart';w:number;h:number;hit:boolean}
export class RunnerModel{
 mode:RunnerMode='run';elapsed=0;remaining:number=GAME.runner.duration;floor=0;distance=0;y=0;vy=0;stumble=0;climbProgress=0;modeTime=0;bonus=0;helpGiven=0;events:string[]=[];lastTaps:number[]=[];helpUsed=new Set<number>();dialogueUsed=false;signedIn=false;obstacles:RunnerObstacle[]=[];
 constructor(){this.resetObstacles()}
 resetObstacles(){const data:Array<Array<[number,RunnerObstacle['kind']]>>=[[[1600,'box'],[3000,'phone'],[4400,'doublebox']],[[1400,'cart'],[3500,'box'],[4900,'phone']],[[1100,'phone'],[4500,'doublebox']],[[1200,'box'],[2700,'cart']]];this.obstacles=data[this.floor].map(([x,kind])=>({x,kind,w:kind==='doublebox'?120:kind==='cart'?86:60,h:kind==='phone'?130:kind==='cart'?88:66,hit:false}))}
 get active(){return !['scanning','seated','won','lost'].includes(this.mode)}
 get boost(){return this.bonus>0}
 get helpAvailable(){return this.mode==='run'&&((this.floor===1&&!this.helpUsed.has(1)&&Math.abs(this.distance-2200)<210)||(this.floor===2&&!this.helpUsed.has(2)&&Math.abs(this.distance-3500)<210))}
 get progress(){return (this.floor+this.distance/GAME.runner.lengths[this.floor])/4}
 setMode(mode:RunnerMode){this.mode=mode;this.modeTime=0;this.events.push('mode:'+mode)}
 jump(){if(this.mode==='run'&&this.y===0&&this.stumble<=0){this.vy=GAME.runner.jumpVelocity;this.events.push('jump');return true}return false}
 tap(){if(this.mode!=='escalator')return false;this.lastTaps=this.lastTaps.filter(t=>this.elapsed-t<1);if(this.lastTaps.length>=6)return false;this.lastTaps.push(this.elapsed);this.climbProgress=Math.min(100,this.climbProgress+4);this.events.push('tap');return true}
 interact(){if(this.mode==='dialogue'){this.setMode('run');return true}if(this.helpAvailable){this.helpUsed.add(this.floor);this.helpGiven++;this.bonus=0;this.setMode('help');return true}return false}
 checkIn(){if(this.mode!=='ready'||this.remaining<=0||this.signedIn)return false;this.signedIn=true;this.setMode('scanning');this.events.push('signed');return true}
 tick(dt:number){if(this.mode==='won'||this.mode==='lost')return;
  this.modeTime+=dt;
  if(this.active){this.elapsed+=dt;this.remaining=Math.max(0,GAME.runner.duration-this.elapsed);if(this.remaining<=0){this.setMode('lost');return}}
  if(this.mode==='scanning'){if(this.modeTime>=1.5)this.setMode('seated');return}
  if(this.mode==='seated'){if(this.modeTime>=2)this.setMode('won');return}
  if(this.mode==='door'){if(this.modeTime>=GAME.runner.doorWait)this.setMode('loading');return}
  if(this.mode==='loading'){if(this.modeTime>=GAME.runner.loadWait)this.setMode('ready');return}
  if(this.mode==='ready')return;
  if(this.mode==='help'){if(this.modeTime>=1){this.bonus=6;this.events.push('bonus');this.setMode('run')}return}
  if(this.mode==='dialogue'){if(this.modeTime>=2)this.setMode('run');return}
  if(this.mode==='escalator'){
   this.climbProgress=Math.min(100,this.climbProgress+5*dt);
   if(this.climbProgress>=100){this.floor++;this.distance=0;this.climbProgress=0;this.lastTaps=[];this.resetObstacles();this.setMode('run');this.events.push('floor')}
   return;
  }
  this.bonus=Math.max(0,this.bonus-dt);this.stumble=Math.max(0,this.stumble-dt);
  if(this.y>0||this.vy>0){this.y+=this.vy*dt;this.vy-=GAME.runner.gravity*dt;if(this.y<=0){this.y=0;this.vy=0}}
  if(this.stumble>0)return;
  this.distance+=GAME.runner.speed*(this.bonus>0?1.3:1)*dt;
  for(const o of this.obstacles){if(!o.hit&&Math.abs(this.distance-o.x)<o.w/2+20&&this.y<o.h*.83){o.hit=true;this.stumble=GAME.runner.stumble;this.events.push('stumble')}}
  if(this.floor===2&&!this.dialogueUsed&&this.distance>=2300){this.dialogueUsed=true;this.setMode('dialogue');this.events.push('homework');return}
  if(this.distance>=GAME.runner.lengths[this.floor]){
   this.bonus=0;this.y=0;this.vy=0;
   if(this.floor<3){this.setMode('escalator');this.climbProgress=0;this.lastTaps=[]}
   else this.setMode('door');
  }
 }
 consumeEvents(){const a=this.events;this.events=[];return a}
}

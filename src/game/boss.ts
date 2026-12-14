import {clamp,randomSeed,type CharacterId} from './config.ts';
import {SKILLS,SKILL_DURATION,SKILL_COOLDOWN_SECONDS,ANT_START_SECONDS,antScaleAt,isPassiveSkill,CANNON_SHOTS,CANNON_COLUMN_WIDTH,CANNON_FLIGHT_SECONDS,isCannonSkill,type SkillId} from './skills.ts';
export const BOSS_SECONDS=35;
export const BOSS_HELL_SECONDS=40;
export type BossDifficulty='standard'|'hell';
export const parseBossDifficulty=(value:unknown):BossDifficulty=>value==='hell'?'hell':'standard';
export const bossDuration=(difficulty:BossDifficulty='standard')=>difficulty==='hell'?BOSS_HELL_SECONDS:BOSS_SECONDS;
/** Hell is a dense expert storm. Its marked barrage gap describes that volley
 * only: unrelated rain is never culled to reserve a globally protected route. */
export const BOSS_HELL_PROFILE=Object.freeze({spawnStart:.15,spawnEnd:.05,fallBase:330,fallRandom:98,fallRamp:210,extraChance:.80,extraFallBase:405,extraFallRandom:113,driftScale:1.35,barrageWarning:.95,barrageIntervals:[2.15,1.6,1.1] as readonly number[],barrageFallBase:420,barrageFallRamp:83});
/** Keep the existing 30-second density/speed ramp; the final stage lasts longer. */
export const BOSS_RAMP_SECONDS=30;
export const BOSS_SKILL_USES=2;
export const BOSS_SKILL_COOLDOWN=SKILL_COOLDOWN_SECONDS;
export const BOSS_AVATAR={width:76,height:114,radius:19,centerOffset:43} as const;
export const ASSIGNMENTS=[
 {en:'ASSIGNMENT',zh:'个人作业',art:'assignment'},{en:'PAPER',zh:'论文',art:'paper'},{en:'GROUP WORK',zh:'小组作业',art:'group'},
 {en:'PRESENTATION',zh:'演示汇报',art:'presentation'},{en:'CASE STUDY',zh:'案例分析',art:'case'},{en:'PEER REVIEW',zh:'同伴互评',art:'review'},
 {en:'FINAL REPORT',zh:'期末报告',art:'final'},{en:'READING LIST',zh:'阅读清单',art:'reading'},
] as const;
export interface FallingWork{id:number;x:number;y:number;vx:number;vy:number;w:number;h:number;kind:number;angle:number}
export interface WorkWarning{id:number;xs:number[];remaining:number;gap:number;speed?:number}
export interface BossBurst{x:number;y:number;life:number;kind:number}
export interface CannonShot{id:number;x:number;y:number;at:number}
const EPS=1e-8;
/** Rain, crosswinds and telegraphed barrages; standard retains its original storm. */
export class AssignmentBoss{
 assisted=false;
 x=640;y=605;elapsed=0;mode:'playing'|'won'|'lost'='playing';hazards:FallingWork[]=[];warnings:WorkWarning[]=[];bursts:BossBurst[]=[];
 skillRemaining=0;skillUses=0;skillCooldown=0;destroyed=0;spawned=0;peakVisible=0;skill:SkillId;events:string[]=[];
 skillActivations:number[]=[];
 /** Active-time stamp of a newly available second charge; never set on entry. */
 skillReadyAt:number|null=null;
 skillAt:number|null=null;fireAt:number|null=null;fireOrigin:{x:number;y:number}|null=null;
 cannonShots:CannonShot[]=[];
 private hellStormTime=0;private random:()=>number;private nextSpawn=.5;private nextBarrage=7;private serial=0;private pulseTime=0;private novaCount=0;charged:boolean;
 readonly difficulty:BossDifficulty;
 constructor(character:CharacterId,seed=Math.floor(Math.random()*0xffffffff),charged=true,skillOverride?:SkillId,difficulty:BossDifficulty='standard'){this.difficulty=parseBossDifficulty(difficulty);this.charged=charged;this.skill=skillOverride||SKILLS[character].id;this.random=randomSeed(seed)}
 get duration(){return bossDuration(this.difficulty)}
 get remaining(){return Math.max(0,this.duration-this.elapsed)}
 private hellBarrageGap(time:number){return 640+300*Math.sin(time*.3)}
 get stage(){return this.elapsed<10?0:this.elapsed<20?1:2}
 get spawnInterval(){const ramp=Math.min(1,this.elapsed/BOSS_RAMP_SECONDS);return (this.difficulty==='hell'?BOSS_HELL_PROFILE.spawnStart-(BOSS_HELL_PROFILE.spawnStart-BOSS_HELL_PROFILE.spawnEnd)*ramp:.4-.23*ramp)*(this.assisted?1.28:1)}
 get avatarScale(){return isPassiveSkill(this.skill)?antScaleAt(this.elapsed):1}
 /** Rendering and collision share the same foot-anchored scaled geometry. */
 get avatar(){const scale=this.avatarScale;return{width:BOSS_AVATAR.width*scale,height:BOSS_AVATAR.height*scale,radius:BOSS_AVATAR.radius*scale,centerOffset:BOSS_AVATAR.centerOffset*scale}}
 get skillDuration(){return SKILL_DURATION[this.skill]}
 get skillUsed(){return isPassiveSkill(this.skill)?this.skillAt!==null:this.skillUses>0}
 get skillUsesLeft(){return isPassiveSkill(this.skill)?0:(isCannonSkill(this.skill)?CANNON_SHOTS:BOSS_SKILL_USES)-this.skillUses}
 get skillReady(){if(isCannonSkill(this.skill))return this.mode==='playing'&&this.skillUsesLeft>0;return !isPassiveSkill(this.skill)&&this.mode==='playing'&&this.charged&&this.skillUsesLeft>0&&this.skillCooldown<=EPS&&this.skillRemaining<=EPS}
 get pulseRadius(){return 225}
 moveTo(x:number,y:number){if(this.mode==='playing'){this.x=clamp(x,42,1238);this.y=clamp(y,196,676)}}
 useSkill(){
  if(!this.skillReady)return false;
  this.skillReadyAt=null;
  this.skillUses++;this.skillAt??=this.elapsed;this.skillActivations.push(this.elapsed);
  if(isCannonSkill(this.skill)){
   this.fireAt=this.elapsed;this.skillRemaining=0;this.skillCooldown=0;
   const ceiling=this.y-this.avatar.centerOffset,halfWidth=CANNON_COLUMN_WIDTH/2;
   this.fireOrigin={x:this.x,y:ceiling};
   this.cannonShots.push({id:this.skillUses,x:this.x,y:ceiling,at:this.elapsed});
   this.hazards=this.hazards.filter(work=>{
    // The firing column has strict center bounds: a side/below obstacle never
    // becomes a full-screen clear just because its padded artwork overlaps it.
    if(work.y<ceiling&&Math.abs(work.x-this.x)<=halfWidth){this.clear(work);return false}
    return true;
   });
   this.events.push('cannon-shot');return true;
  }
  this.skillCooldown=0;this.skillRemaining=this.skillDuration;this.pulseTime=0;this.novaCount=0;this.events.push('skill');return true;
 }
 private awakenAnt(){if(!isPassiveSkill(this.skill)||this.skillAt!==null)return;this.skillAt=ANT_START_SECONDS;this.skillActivations.push(ANT_START_SECONDS);this.events.push('ant-awaken')}
 private addWork(x:number,y:number,vx:number,vy:number,kind?:number){
  const k=kind??Math.floor(this.random()*ASSIGNMENTS.length),w=78+this.random()*30,h=w*(k===3?.8:1),angle=(this.random()-.5)*.6;
  this.hazards.push({id:++this.serial,x,y,vx,vy,w,h,kind:k,angle});this.spawned++;
 }
 private spawn(){
  const difficulty=Math.min(1,this.elapsed/BOSS_RAMP_SECONDS),aimed=this.stage>0&&this.random()<.32;
  const x=aimed?clamp(this.x+(this.random()-.5)*160,55,1225):55+this.random()*1170;
  const drift=(this.random()-.5)*(70+120*difficulty)*(this.difficulty==='hell'?BOSS_HELL_PROFILE.driftScale:1);
  if(this.difficulty==='hell'){
   this.addWork(x,-80,drift,BOSS_HELL_PROFILE.fallBase+this.random()*BOSS_HELL_PROFILE.fallRandom+difficulty*BOSS_HELL_PROFILE.fallRamp);
   if(this.stage===2&&this.random()<BOSS_HELL_PROFILE.extraChance)this.addWork(55+this.random()*1170,-120,-drift,BOSS_HELL_PROFILE.extraFallBase+this.random()*BOSS_HELL_PROFILE.extraFallRandom);
  }else{
   this.addWork(x,-80,drift,190+this.random()*60+difficulty*110);
   if(this.stage===2&&this.random()<.3)this.addWork(55+this.random()*1170,-120,-drift,230+this.random()*70);
  }
 }
 private warnBarrage(){
  if(this.difficulty==='hell'){
   const speed=BOSS_HELL_PROFILE.barrageFallBase+this.stage*BOSS_HELL_PROFILE.barrageFallRamp;
   const gap=this.hellBarrageGap(this.hellStormTime+BOSS_HELL_PROFILE.barrageWarning+(605-BOSS_AVATAR.centerOffset+75)/speed);
   const xs=Array.from({length:12},(_,lane)=>55+lane*106).filter(x=>Math.abs(x-gap)>=165);
   this.warnings.push({id:++this.serial,xs,remaining:BOSS_HELL_PROFILE.barrageWarning,gap,speed});this.events.push('barrage');return;
  }
  const gap=1+Math.floor(this.random()*10),xs:number[]=[];
  // Two adjacent empty lanes remain visibly marked. Other rain still needs watching.
  for(let lane=0;lane<12;lane++){if(lane===gap||lane===gap-1)continue;if(this.stage===0&&lane%2)continue;xs.push(55+lane*106)}
  this.warnings.push({id:++this.serial,xs,remaining:.9,gap:55+(gap-.5)*106});this.events.push('barrage');
 }
 private clear(work:FallingWork){this.destroyed++;this.bursts.push({x:work.x,y:work.y,life:.48,kind:work.kind})}
 /** Clear an anchored upward corridor during this shell's short flight. A
  * swept centre test catches side entrants without granting body immunity. */
 private cannonClears(work:FallingWork,x0:number,y0:number,shot:CannonShot){
  const half=CANNON_COLUMN_WIDTH/2,dx=work.x-x0,dy=work.y-y0;
  let enter=0,exit=1;
  if(Math.abs(dx)<EPS){if(x0<shot.x-half||x0>shot.x+half)return false;}
  else{const a=(shot.x-half-x0)/dx,b=(shot.x+half-x0)/dx;enter=Math.max(0,Math.min(a,b));exit=Math.min(1,Math.max(a,b));if(enter>exit)return false;}
  return Math.min(y0+dy*enter,y0+dy*exit)<shot.y;
 }
 private hits(work:FallingWork,x0:number,y0:number,nextScale=this.avatarScale){
  if(isPassiveSkill(this.skill)){
   const avatar=this.avatar,py0=this.y-avatar.centerOffset,py1=this.y-BOSS_AVATAR.centerOffset*nextScale;
   const hw=work.w*.35,hh=work.h*.34;
   // Sweep relative to the moving foot-anchored center while shrinking. The
   // larger endpoint radius is conservative across this tiny physics step;
   // work dimensions remain unchanged and a direct hit is still fatal.
   const nx=clamp(0,Math.min(x0-this.x,work.x-this.x)-hw,Math.max(x0-this.x,work.x-this.x)+hw);
   const ny=clamp(0,Math.min(y0-py0,work.y-py1)-hh,Math.max(y0-py0,work.y-py1)+hh);
   return Math.hypot(nx,ny)<Math.max(avatar.radius,BOSS_AVATAR.radius*nextScale);
  }
  const px=this.x,py=this.y-BOSS_AVATAR.centerOffset;
  // Foreground alpha fits inside the square artwork. Bounds follow the solid object,
  // not the transparent atlas padding. Swept motion prevents tunnelling.
  const hw=work.w*.35,hh=work.h*.34;
  const nx=clamp(px,Math.min(x0,work.x)-hw,Math.max(x0,work.x)+hw);
  const ny=clamp(py,Math.min(y0,work.y)-hh,Math.max(y0,work.y)+hh);
  return Math.hypot(px-nx,py-ny)<BOSS_AVATAR.radius;
 }
 tick(dt:number){
  if(!Number.isFinite(dt)||dt<=0||this.mode!=='playing')return;let left=dt;
  while(left>EPS&&this.mode==='playing'){
   const passive=isPassiveSkill(this.skill);
   if(this.cannonShots.length)this.cannonShots=this.cannonShots.filter(shot=>this.elapsed-shot.at<CANNON_FLIGHT_SECONDS-EPS);
   if(passive&&this.skillAt===null&&this.elapsed>=ANT_START_SECONDS-EPS){this.elapsed=Math.max(this.elapsed,ANT_START_SECONDS);this.awakenAnt()}
   const untilAnt=passive&&this.skillAt===null?ANT_START_SECONDS-this.elapsed:Infinity;
   const untilCannon=this.cannonShots.length?Math.min(...this.cannonShots.map(shot=>shot.at+CANNON_FLIGHT_SECONDS-this.elapsed)):Infinity;
   const step=Math.min(.025,left,this.remaining,untilAnt,untilCannon,this.skillRemaining>EPS?this.skillRemaining:Infinity,this.skillRemaining<=EPS&&this.skillCooldown>EPS?this.skillCooldown:Infinity);if(step<=EPS){this.elapsed=this.duration;this.mode='won';this.events.push('won');break}
   const active=this.skillRemaining>EPS,slow=active&&this.skill==='slow'?.28:1;
   const stormStep=step*slow*(this.difficulty==='hell'&&this.assisted?.9:1);
   this.nextSpawn-=this.difficulty==='hell'?stormStep:step*slow;this.nextBarrage-=this.difficulty==='hell'?stormStep:step*slow;this.pulseTime-=step;
   if(this.nextSpawn<=EPS){this.spawn();this.nextSpawn+=this.spawnInterval}
   if(this.nextBarrage<=EPS){this.warnBarrage();this.nextBarrage+=this.difficulty==='hell'?BOSS_HELL_PROFILE.barrageIntervals[this.stage]:this.stage===0?3.5:this.stage===1?2.7:2}
   for(const warning of this.warnings){warning.remaining-=this.difficulty==='hell'?stormStep:step*slow;if(warning.remaining<=EPS)for(const x of warning.xs)this.addWork(x,-75,0,warning.speed??235+this.stage*48)}
   this.warnings=this.warnings.filter(w=>w.remaining>EPS);
   this.bursts=this.bursts.map(p=>({...p,life:p.life-step})).filter(p=>p.life>0);
   const nova=active&&this.skill==='supernova'&&this.skillDuration-this.skillRemaining>=this.novaCount*2.6-EPS&&this.novaCount<3;if(nova){this.novaCount++;this.events.push('supernova-burst')}
   const pulse=active&&this.skill==='pulse'&&this.pulseTime<=0;if(pulse)this.pulseTime=.24;
   const kept:FallingWork[]=[];
   for(const work of this.hazards){
    const x0=work.x,y0=work.y;work.x+=work.vx*(this.difficulty==='hell'?stormStep:step*slow);work.y+=work.vy*step*slow*(this.assisted?.9:1);
    const beam=active&&this.skill==='laser'&&work.y<this.y-8&&Math.abs(work.x-this.x)<work.w*.35+82;
    const radial=pulse&&Math.hypot(work.x-this.x,work.y-(this.y-BOSS_AVATAR.centerOffset))<this.pulseRadius+work.w*.35;
    const shield=active&&this.skill==='shield'&&Math.hypot(work.x-this.x,work.y-(this.y-BOSS_AVATAR.centerOffset))<59+work.w*.35;
    const aegis=active&&this.skill==='aegis'&&Math.hypot(work.x-this.x,work.y-(this.y-BOSS_AVATAR.centerOffset))<72+work.w*.35;
    const cannon=isCannonSkill(this.skill)&&this.cannonShots.some(shot=>this.cannonClears(work,x0,y0,shot));
    if(beam||radial||shield||aegis||nova||cannon){this.clear(work);continue}
    if(this.hits(work,x0,y0,passive?antScaleAt(this.elapsed+step):1)&&!(active&&(this.skill==='aegis'||this.skill==='supernova'))&&this.elapsed+step<this.duration-EPS){this.mode='lost';this.events.push('hit');break}
    if(work.y<820&&work.x> -180&&work.x<1460)kept.push(work);
   }
   this.hazards=kept;this.peakVisible=Math.max(this.peakVisible,kept.filter(w=>w.y>140&&w.y<730).length);
   if(this.difficulty==='hell')this.hellStormTime+=stormStep;
   this.elapsed=Math.min(this.duration,this.elapsed+step);
   if(this.cannonShots.length)this.cannonShots=this.cannonShots.filter(shot=>this.elapsed-shot.at<CANNON_FLIGHT_SECONDS-EPS);
   if(passive&&this.mode==='playing'&&this.skillAt===null&&this.elapsed>=ANT_START_SECONDS-EPS){this.elapsed=Math.max(this.elapsed,ANT_START_SECONDS);this.awakenAnt()}
   // The effect owns its entire advertised duration. Its cooldown starts only
   // after the final active instant, including for the 8/10-second premium skills.
   if(active){this.skillRemaining=Math.max(0,this.skillRemaining-step);if(this.skillRemaining<=EPS){this.skillRemaining=0;this.skillCooldown=BOSS_SKILL_COOLDOWN}}
   else if(this.skillCooldown>0){
    const cooling=this.skillCooldown>EPS;
    this.skillCooldown=Math.max(0,this.skillCooldown-step);if(this.skillCooldown<=EPS)this.skillCooldown=0;
    // The model emits exactly once at the actual usable boundary, rather than
    // inferring readiness from UI redraws, pause/resume or an initially full bar.
    if(cooling&&this.skillCooldown===0&&this.skillReady&&this.elapsed<this.duration-EPS){this.skillReadyAt=this.elapsed;this.events.push('skill-ready')}
   }
   left-=step;
   if(this.elapsed>=this.duration-EPS&&this.mode==='playing'){this.elapsed=this.duration;this.mode='won';this.events.push('won')}
  }
 }
 consumeEvents(){const e=this.events;this.events=[];return e.filter(event=>event!=='skill-ready'||this.skillReady)}
}

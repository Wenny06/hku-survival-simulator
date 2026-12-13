export interface TracePoint{x:number;y:number}
export type DalgonaShape='circle'|'square'|'triangle';
export const DALGONA_WIDTH=340,DALGONA_HEIGHT=300,DALGONA_CORRIDOR=18,DALGONA_BREAK_SECONDS=.3,DALGONA_CELL_COUNT=120,DALGONA_REQUIRED_COVERAGE=.92,DALGONA_MAX_STEP=34;
export interface EncounterDalgona{shape:DalgonaShape;points:TracePoint[];covered:boolean[];progress:number;tracking:boolean;needle:TracePoint|null;offPath:boolean;offPathSeconds:number;broken:boolean;completed:boolean;attempt:number;lastPoint:TracePoint|null}
const TAU=Math.PI*2,EPS=1e-9;
const shapes:readonly DalgonaShape[]=['circle','square','triangle'];
const wrap=(angle:number)=>((angle%TAU)+TAU)%TAU;
export function dalgonaPoint(shape:DalgonaShape,t:number):TracePoint{
 const p=((t%1)+1)%1;
 if(shape==='circle')return{x:170+100*Math.cos(p*TAU),y:150+100*Math.sin(p*TAU)};
 const vertices=shape==='square'?[{x:85,y:65},{x:255,y:65},{x:255,y:235},{x:85,y:235}]:[{x:170,y:50},{x:270,y:230},{x:70,y:230}];
 const lengths=vertices.map((a,i)=>Math.hypot(a.x-vertices[(i+1)%vertices.length].x,a.y-vertices[(i+1)%vertices.length].y));let distance=p*lengths.reduce((a,b)=>a+b,0);
 for(let i=0;i<vertices.length;i++){if(distance<=lengths[i]||i===vertices.length-1){const a=vertices[i],b=vertices[(i+1)%vertices.length],mix=distance/lengths[i];return{x:a.x+(b.x-a.x)*mix,y:a.y+(b.y-a.y)*mix}}distance-=lengths[i]}
 return{...vertices[0]};
}
export const dalgonaContour=(shape:DalgonaShape)=>Array.from({length:DALGONA_CELL_COUNT},(_,i)=>dalgonaPoint(shape,i/DALGONA_CELL_COUNT));
export function makeDalgona(random:()=>number,attempt=1):EncounterDalgona{const shape=shapes[Math.floor(random()*shapes.length)];return{shape,points:dalgonaContour(shape),covered:Array(DALGONA_CELL_COUNT).fill(false),progress:0,tracking:false,needle:null,offPath:false,offPathSeconds:0,broken:false,completed:false,attempt,lastPoint:null}}
function nearest(q:EncounterDalgona,p:TracePoint){let index=0,squared=Infinity;for(let i=0;i<q.points.length;i++){const v=q.points[i],distance=(p.x-v.x)**2+(p.y-v.y)**2;if(distance<squared){squared=distance;index=i}}return{index,squared}}
const validPoint=(x:number,y:number)=>Number.isFinite(x)&&Number.isFinite(y);
export function startDalgona(q:EncounterDalgona,x:number,y:number){
 if(q.broken||q.completed||q.tracking||!validPoint(x,y))return false;
 const point={x,y},onPath=nearest(q,point).squared<=DALGONA_CORRIDOR**2;q.tracking=true;q.needle=point;q.lastPoint=onPath?point:null;q.offPath=!onPath;q.offPathSeconds=0;return true;
}
export function moveDalgona(q:EncounterDalgona,x:number,y:number):'ignored'|'off-path'|'progress'|'complete'{
 if(q.broken||q.completed||!q.tracking||!validPoint(x,y))return'ignored';
 const point={x,y};q.needle=point;
 if(!q.lastPoint){const onPath=nearest(q,point).squared<=DALGONA_CORRIDOR**2;q.offPath=!onPath;if(onPath){q.lastPoint=point;q.offPathSeconds=0}return onPath?'ignored':'off-path'}
 const distance=Math.hypot(point.x-q.lastPoint.x,point.y-q.lastPoint.y);
 if(distance>DALGONA_MAX_STEP){q.offPath=true;return'off-path'}
 const count=Math.max(1,Math.ceil(distance/4)),samples=Array.from({length:count},(_,i)=>{const t=(i+1)/count;return nearest(q,{x:q.lastPoint!.x+(point.x-q.lastPoint!.x)*t,y:q.lastPoint!.y+(point.y-q.lastPoint!.y)*t})});
 if(samples.some(p=>p.squared>DALGONA_CORRIDOR**2)){q.offPath=true;return'off-path'}
 q.offPath=false;q.offPathSeconds=0;q.lastPoint=point;
 if(distance<1e-6)return'ignored';
 for(const sample of samples)q.covered[sample.index]=true;
 q.progress=q.covered.filter(Boolean).length/q.covered.length;
 if(q.progress>=DALGONA_REQUIRED_COVERAGE){q.completed=true;q.tracking=false;return'complete'}
 return'progress';
}
export function endDalgona(q:EncounterDalgona){q.tracking=false;q.offPath=false;q.offPathSeconds=0;q.lastPoint=null}
/** Returns true only for the tick that cracks the cookie. */
export function tickDalgona(q:EncounterDalgona,dt:number){if(!Number.isFinite(dt)||dt<=0||q.broken||q.completed||!q.tracking||!q.offPath)return false;q.offPathSeconds+=dt;if(q.offPathSeconds<DALGONA_BREAK_SECONDS-EPS)return false;q.offPathSeconds=DALGONA_BREAK_SECONDS;q.broken=true;q.tracking=false;return true}

export const NEEDLE_FIXED_PINS=9,NEEDLE_FIRE_ANGLE=Math.PI/2,NEEDLE_TOLERANCE=.17,NEEDLE_SPEED=1.5;
export const NEEDLE_INSERTION_TARGET=3;
export const NEEDLE_SHOT_SPEEDS=Object.freeze([NEEDLE_SPEED,2,2.65] as const);
export const NEEDLE_FLIGHT_SECONDS=.24,NEEDLE_SUCCESS_HOLD_SECONDS=1,NEEDLE_DEFLECT_SECONDS=.55,NEEDLE_RESET_HINT_SECONDS=.7;
export const NEEDLE_RESTART_SECONDS=NEEDLE_DEFLECT_SECONDS+NEEDLE_RESET_HINT_SECONDS;
export const NEEDLE_GEOMETRY=Object.freeze({cx:170,cy:125,rimRadius:59,pinRadius:103,launchX:170,launchTipY:242,needleLength:44});
export type NeedlePhase='ready'|'flying'|'inserted'|'deflected';
export interface EncounterNeedle{angle:number;speed:number;direction:1|-1;pins:number[];fixedPins:number[];initialAngle:number;tolerance:number;failed:boolean;inserted:boolean;insertions:number;target:typeof NEEDLE_INSERTION_TARGET;lastAngle:number|null;attempt:number;phase:NeedlePhase;flightAge:number;phaseAge:number;impactAngle:number|null;collisionPin:number|null;deflectDirection:1|-1;launchAngle:number|null}
export const needleAngleDistance=(a:number,b:number)=>Math.abs(((a-b+Math.PI)%TAU+TAU)%TAU-Math.PI);
export function makeNeedle(random:()=>number,attempt=1):EncounterNeedle{const offset=random()*TAU,pins=Array.from({length:NEEDLE_FIXED_PINS},(_,i)=>wrap(offset+i*TAU/NEEDLE_FIXED_PINS+(random()-.5)*.2)).sort((a,b)=>a-b),angle=random()*TAU;return{angle,speed:NEEDLE_SPEED,direction:random()<.5?-1:1,pins,fixedPins:[...pins],initialAngle:angle,tolerance:NEEDLE_TOLERANCE,failed:false,inserted:false,insertions:0,target:NEEDLE_INSERTION_TARGET,lastAngle:null,attempt,phase:'ready',flightAge:0,phaseAge:0,impactAngle:null,collisionPin:null,deflectDirection:1,launchAngle:null}}
function collisionAt(q:EncounterNeedle,wheelAngle:number){
 const local=wrap(NEEDLE_FIRE_ANGLE-wheelAngle);let nearest=-1,distance=Infinity;
 q.pins.forEach((pin,index)=>{const delta=needleAngleDistance(pin,local);if(delta<q.tolerance-EPS&&delta<distance){nearest=index;distance=delta;}});
 return{local,index:nearest};
}
/** Pilot aid only: a gap must remain open at impact, including every earlier player pin. */
export function needleCanFire(q:EncounterNeedle){return q.phase==='ready'&&!q.failed&&!q.inserted&&q.insertions<q.target&&collisionAt(q,wrap(q.angle+q.direction*q.speed*NEEDLE_FLIGHT_SECONDS)).index<0}
export function needleShowsRestartHint(q:EncounterNeedle){return q.phase==='deflected'&&q.failed&&q.phaseAge>=NEEDLE_DEFLECT_SECONDS-EPS}
export function needleCanFinish(q:EncounterNeedle){return q.phase==='inserted'&&q.inserted&&q.insertions>=q.target&&q.phaseAge>=NEEDLE_SUCCESS_HOLD_SECONDS-EPS}
function readyNeedleShot(q:EncounterNeedle){q.phase='ready';q.failed=false;q.inserted=false;q.lastAngle=null;q.flightAge=0;q.phaseAge=0;q.impactAngle=null;q.collisionPin=null;q.launchAngle=null;}
/** Retry only the missed pin after its rebound; earned pins and speed stay intact. */
function retryCurrentNeedle(q:EncounterNeedle){q.attempt++;readyNeedleShot(q);}
/** Space launches one visible pin; success is decided only at the moving-wheel impact. */
export function fireNeedle(q:EncounterNeedle):'launched'|null{
 if(q.phase!=='ready'||q.failed||q.inserted||q.insertions>=q.target)return null;
 q.phase='flying';q.flightAge=0;q.phaseAge=0;q.launchAngle=q.angle;return'launched';
}
/** Each landing holds before the next shot: slow, normal, then challenging speed.
 * The third pin holds for the same full second before the challenge can finish. */
export function tickNeedle(q:EncounterNeedle,dt:number):'hit'|'inserted'|null{
 if(!Number.isFinite(dt)||dt<=0)return null;
 let left=dt,result:'hit'|'inserted'|null=null;
 while(left>EPS){
  if(q.phase==='ready'){q.angle=wrap(q.angle+q.direction*q.speed*left);break;}
  if(q.phase==='flying'){
   const step=Math.min(left,Math.max(0,NEEDLE_FLIGHT_SECONDS-q.flightAge));q.angle=wrap(q.angle+q.direction*q.speed*step);q.flightAge=Math.min(NEEDLE_FLIGHT_SECONDS,q.flightAge+step);q.phaseAge=q.flightAge;left-=step;
   if(q.flightAge<NEEDLE_FLIGHT_SECONDS-EPS)break;
   q.flightAge=NEEDLE_FLIGHT_SECONDS;q.impactAngle=q.angle;const collision=collisionAt(q,q.angle);q.lastAngle=collision.local;q.collisionPin=collision.index<0?null:collision.index;q.phaseAge=0;
   if(collision.index>=0){q.failed=true;q.phase='deflected';const side=((collision.local-q.pins[collision.index]+Math.PI)%TAU+TAU)%TAU-Math.PI;q.deflectDirection=Math.abs(side)<EPS?q.direction:side>0?1:-1;result='hit';}
   else{q.pins.push(collision.local);q.insertions++;q.speed=NEEDLE_SHOT_SPEEDS[Math.min(q.insertions,NEEDLE_INSERTION_TARGET-1)];q.inserted=true;q.phase='inserted';result='inserted';}
  }
  if(q.phase==='deflected'){const step=Math.min(left,Math.max(0,NEEDLE_RESTART_SECONDS-q.phaseAge));q.phaseAge=Math.min(NEEDLE_RESTART_SECONDS,q.phaseAge+step);left-=step;if(q.phaseAge<NEEDLE_RESTART_SECONDS-EPS)break;retryCurrentNeedle(q);}
  if(q.phase==='inserted'){
   const step=Math.min(left,Math.max(0,NEEDLE_SUCCESS_HOLD_SECONDS-q.phaseAge));q.phaseAge=Math.min(NEEDLE_SUCCESS_HOLD_SECONDS,q.phaseAge+step);left-=step;
   if(q.phaseAge<NEEDLE_SUCCESS_HOLD_SECONDS-EPS||q.insertions>=q.target)break;
   readyNeedleShot(q);
  }
 }
 return result;
}
/** Shared view geometry keeps the flying needle, its impact and the fixed pins
 * in the same SVG coordinate system. Rotation is in SVG degrees. */
export function needleVisualState(q:EncounterNeedle){
 const g=NEEDLE_GEOMETRY,progress=q.phase==='ready'?0:Math.min(1,q.flightAge/NEEDLE_FLIGHT_SECONDS);
 const predictedAngle=q.phase==='flying'?wrap(q.angle+q.direction*q.speed*Math.max(0,NEEDLE_FLIGHT_SECONDS-q.flightAge)):q.impactAngle??q.angle;
 const blocking=q.phase==='flying'?collisionAt(q,predictedAngle).index:q.collisionPin??-1;
 const impactPoint=blocking>=0?{x:g.cx+Math.cos(q.pins[blocking]+predictedAngle)*g.pinRadius,y:g.cy+Math.sin(q.pins[blocking]+predictedAngle)*g.pinRadius}:{x:g.cx,y:g.cy+g.rimRadius};
 let x:number=g.launchX,tipY:number=g.launchTipY,rotation=0,opacity=1,visible=q.phase!=='inserted';
 if(q.phase==='flying'){x+= (impactPoint.x-x)*progress;tipY+=(impactPoint.y-tipY)*progress;}
 if(q.phase==='deflected'){const p=Math.min(1,q.phaseAge/NEEDLE_DEFLECT_SECONDS);x=impactPoint.x+q.deflectDirection*60*p;tipY=impactPoint.y+40*p;rotation=q.deflectDirection*80*p;opacity=1-p;visible=p<1;}
 if(q.phase==='inserted'){x=impactPoint.x;tipY=impactPoint.y;}
 return{phase:q.phase,x,tipY,headY:tipY+g.needleLength,rotation,opacity,visible,flightProgress:progress,impactPoint,restartPending:q.phase==='deflected',canFinish:needleCanFinish(q)};
}

import {CANNON_COLUMN_WIDTH,CANNON_FLIGHT_SECONDS} from './game/skills.ts';

export interface CannonPoint{x:number;y:number}
export interface CannonVisualShot{x:number;y:number;age:number;muzzle?:CannonPoint}
/** Historical name retained for play/store/demo callers. The held launcher is
 * part of the character artwork; this frame draws projectile effects only. */
export interface CannonMortarFrame{
 x:number;y:number;width:number;height:number;preview?:boolean;
 shots:readonly CannonVisualShot[];ammo?:number;
 /** Absolute current-pose muzzle; a per-shot muzzle takes priority. */
 muzzle?:CannonPoint;
 projectile?:CanvasImageSource|null;
}
const clamp=(value:number,low=0,high=1)=>Math.max(low,Math.min(high,Number.isFinite(value)?value:low));
const point=(p:CannonPoint|undefined):p is CannonPoint=>!!p&&Number.isFinite(p.x)&&Number.isFinite(p.y);
type ShotFrame=Pick<CannonMortarFrame,'width'|'preview'|'muzzle'>&Partial<Pick<CannonMortarFrame,'x'|'y'>>;
/** Resolve a fixed launch position from the exact held-pose muzzle. Applying
 * the current pose's relative offset to each shot preserves old origins while
 * the player moves. It never places a separate weapon beside/on the hero. */
export function cannonLaunchPoint(shot:CannonVisualShot,frame:ShotFrame):CannonPoint{
 if(point(shot.muzzle))return{...shot.muzzle};
 if(point(frame.muzzle)){
  if(Number.isFinite(frame.x)&&Number.isFinite(frame.y))return{x:shot.x+frame.muzzle.x-frame.x!,y:shot.y+frame.muzzle.y-frame.y!};
  return{...frame.muzzle};
 }
 // A safe temporary default until pose metadata arrives: near the head, to the
 // right of the torso. Production callers provide the registered muzzle point.
 return{x:shot.x+(frame.preview?31:18),y:shot.y-(frame.preview?93:69)};
}
/** Optional visual kick for the owning hero renderer; physics never moves. */
export function cannonRecoil(age:number){return Number.isFinite(age)&&age>=0&&age<.12?Math.sin(age/.12*Math.PI):0}
/** The rounded rocket travels straight up for the whole active shot. Its mint /
 * brass shockwaves sit outside its silhouette and follow the flying rocket. */
export function cannonShotVisual(shot:CannonVisualShot,frame:ShotFrame){
 if(!Number.isFinite(shot.x)||!Number.isFinite(shot.y)||!Number.isFinite(shot.age)||shot.age<0||shot.age>=CANNON_FLIGHT_SECONDS)return null;
 const preview=!!frame.preview,laneScale=preview?.45:1,projectileScale=preview?.8:1,launch=cannonLaunchPoint(shot,frame);
 const progress=clamp(shot.age/CANNON_FLIGHT_SECONDS),top=preview?Math.min(14,launch.y-90):Math.min(108,launch.y-100);
 const shell={x:launch.x,y:launch.y+(top-launch.y)*progress};
 const fade=1-clamp((shot.age-(CANNON_FLIGHT_SECONDS-.13))/.13),appearance=clamp(shot.age/.035);
 const maximumRadius=CANNON_COLUMN_WIDTH/2*laneScale,minimumRadius=60*projectileScale;
 const waves=Array.from({length:3},(_,i)=>{
  const phase=(progress*1.25+i/3)%1,radius=minimumRadius+(maximumRadius-minimumRadius)*phase;
  return{radiusX:radius,radiusY:radius*.62,alpha:(1-phase)*.62*fade*appearance};
 });
 return{launch,shell,progress,fade,waves,laneScale,projectileScale,muzzleFlash:1-clamp(shot.age/.1),recoil:cannonRecoil(shot.age),corridor:{left:shot.x-CANNON_COLUMN_WIDTH/2*laneScale,right:shot.x+CANNON_COLUMN_WIDTH/2*laneScale,bottom:shot.y}};
}
/** Crisp stepped fallback matches the generated olive/teal upright rocket. */
function rocketFallback(c:CanvasRenderingContext2D){
 c.fillStyle='#263f45';c.beginPath();c.moveTo(-3,-27);c.lineTo(3,-27);c.lineTo(7,-21);c.lineTo(10,-11);c.lineTo(10,13);c.lineTo(17,23);c.lineTo(17,28);c.lineTo(5,24);c.lineTo(-5,24);c.lineTo(-17,28);c.lineTo(-17,23);c.lineTo(-10,13);c.lineTo(-10,-11);c.lineTo(-7,-21);c.closePath();c.fill();
 c.fillStyle='#69876a';c.beginPath();c.moveTo(-2,-24);c.lineTo(2,-24);c.lineTo(6,-18);c.lineTo(8,-9);c.lineTo(8,18);c.lineTo(-8,18);c.lineTo(-8,-9);c.lineTo(-6,-18);c.closePath();c.fill();
 c.fillStyle='#3a6861';c.fillRect(3,-10,5,28);c.fillStyle='#a7ba87';c.fillRect(-6,-12,3,28);c.fillRect(-3,-20,3,9);
 c.fillStyle='#d5b467';c.fillRect(-8,-3,16,7);c.fillStyle='#f3e4bc';c.fillRect(-7,-3,4,7);c.fillStyle='#8f783e';c.fillRect(5,-3,3,7);
 c.fillStyle='#4c756a';c.beginPath();c.moveTo(-8,14);c.lineTo(-14,23);c.lineTo(-14,25);c.lineTo(-5,21);c.lineTo(5,21);c.lineTo(14,25);c.lineTo(14,23);c.lineTo(8,14);c.closePath();c.fill();
 c.fillStyle='#9eae7f';c.fillRect(-12,21,4,2);c.fillStyle='#2a5151';c.fillRect(-4,19,8,4);
}
function muzzleFlash(c:CanvasRenderingContext2D,at:CannonPoint,alpha:number,scale:number){
 if(alpha<=0)return;c.save();c.globalAlpha=alpha;c.translate(at.x,at.y-3*scale);c.scale(scale,scale);
 c.fillStyle='#e8bc64';c.beginPath();c.moveTo(0,-23);c.lineTo(6,-10);c.lineTo(16,-13);c.lineTo(10,-2);c.lineTo(19,2);c.lineTo(6,6);c.lineTo(0,12);c.lineTo(-6,6);c.lineTo(-19,2);c.lineTo(-10,-2);c.lineTo(-16,-13);c.lineTo(-6,-10);c.closePath();c.fill();
 c.fillStyle='#fff1c0';c.beginPath();c.moveTo(0,-13);c.lineTo(5,-3);c.lineTo(9,2);c.lineTo(0,7);c.lineTo(-9,2);c.lineTo(-5,-3);c.closePath();c.fill();c.restore();
}
/** Shared projectile-only overlay. No launcher, tripod, ground plate, shield,
 * rectangular column fill, or duplicated character is painted here. */
export function paintCannonMortar(c:CanvasRenderingContext2D,frame:CannonMortarFrame){
 if(!Number.isFinite(frame.x)||!Number.isFinite(frame.y)||!Number.isFinite(frame.width)||frame.width<=0)return;
 const shots=frame.shots.map(shot=>cannonShotVisual(shot,frame)).filter((shot):shot is NonNullable<typeof shot>=>!!shot);
 if(!shots.length)return;
 c.save();
 for(const shot of shots){
  // A gentle exhaust trail follows the rocket instead of filling its corridor.
  for(let i=0;i<5;i++){c.save();c.globalAlpha=shot.fade*(1-i/5)*.24;c.fillStyle=i%2?'#c9e7c8':'#f3d995';const w=(7-i*.8)*shot.projectileScale;c.fillRect(shot.shell.x-w/2,shot.shell.y+(23+i*11)*shot.projectileScale,w,(6-i*.4)*shot.projectileScale);c.restore()}
  for(const [i,wave]of shot.waves.entries()){
   c.save();c.globalAlpha=wave.alpha;c.strokeStyle=i%2?'#d3ad61':'#55aa98';c.lineWidth=(i===0?2.5:1.7)*shot.projectileScale;c.beginPath();c.ellipse(shot.shell.x,shot.shell.y,wave.radiusX,wave.radiusY,0,0,Math.PI*2);c.stroke();
   c.globalAlpha=wave.alpha*.72;c.strokeStyle='#fff2d1';c.lineWidth=shot.projectileScale;c.beginPath();c.ellipse(shot.shell.x,shot.shell.y,wave.radiusX-3*shot.projectileScale,wave.radiusY-2*shot.projectileScale,0,0,Math.PI*2);c.stroke();
   // Short pixel crests make the exterior layer visible against pale scenes.
   c.fillStyle=i%2?'#f8e5ab':'#c9f0d6';for(const side of [-1,1])c.fillRect(shot.shell.x+side*wave.radiusX-3*shot.projectileScale,shot.shell.y-2*shot.projectileScale,6*shot.projectileScale,4*shot.projectileScale);c.restore();
  }
  c.save();c.globalAlpha=shot.fade;c.translate(shot.shell.x,shot.shell.y);c.scale(shot.projectileScale,shot.projectileScale);
  if(frame.projectile)c.drawImage(frame.projectile,-14,-35,28,70);else{c.scale(1.25,1.25);rocketFallback(c);}c.restore();
  muzzleFlash(c,shot.launch,shot.muzzleFlash,shot.projectileScale);
 }
 c.restore();
}

import type {Localizer} from './i18n.ts';
import {CANNON_SHOTS,CANNON_COLUMN_WIDTH,CANNON_FLIGHT_SECONDS} from './game/skills.ts';
import {bossDuration,type BossDifficulty} from './game/boss.ts';
import {controlKeys97,type HandMode} from './game/hand-mode-v97.ts';

type CannonLocalizer=Pick<Localizer,'pick'>;
export const CANNON_DEMO_SHOT_TIMES=[3.3,3.8,4.3] as const;
export interface CannonDemoShot{at:number;x:number;y:number}
const clampShots=(value:number)=>Math.max(0,Math.min(CANNON_SHOTS,Math.floor(Number.isFinite(value)?value:0)));

export function cannonStatus(usesLeft:number,loc:CannonLocalizer,handMode:HandMode='right'):string{
 const left=clampShots(usesLeft),key=controlKeys97(handMode).boss;
 return loc.pick(left?{en:`Shells ${left}/${CANNON_SHOTS} · ${key} fires instantly · no cooldown`,zh:`炮弹剩余${left}／${CANNON_SHOTS} · ${key}即发 · 无冷却`}:{en:`All ${CANNON_SHOTS} shells used`,zh:`${CANNON_SHOTS}发炮弹已用完`});
}
export function cannonControls(loc:CannonLocalizer,handMode:HandMode='right'):string{
 const key=controlKeys97(handMode).boss;
 return loc.pick({en:`Move: mouse / WASD / arrows · ${key} fires · ${CANNON_SHOTS} shots · no cooldown · ESC pause`,zh:`鼠标／WASD／方向键移动 · ${key}开炮 · 共${CANNON_SHOTS}发，无冷却 · ESC暂停`});
}

export function cannonDemoShot(at:number):CannonDemoShot{
 return{at,x:640+Math.sin((at-.12)*.8)*290,y:555-Math.sin(at*.45)*55};
}
export function cannonColumnContains(work:{x:number;y:number},shot:CannonDemoShot):boolean{
 return Math.abs(work.x-shot.x)<=CANNON_COLUMN_WIDTH/2&&work.y<shot.y;
}
/** A cleared falling item stays gone until its next wrap/spawn, not just during the flash. */
export function cannonDemoWork(index:number,elapsed:number,speed=1){
 const x=65+(index*157)%1140,velocity=(75+index%3*18)*speed,offset=index*79,cycle=Math.floor((elapsed*velocity+offset)/530),y=160+(elapsed*velocity+offset)%530;
 const cleared=CANNON_DEMO_SHOT_TIMES.some(at=>{
  if(elapsed<at)return false;
  const spawnAt=(cycle*530-offset)/velocity,entryAt=Math.max(at,spawnAt);
  if(entryAt>elapsed||entryAt>=at+CANNON_FLIGHT_SECONDS)return false;
  return cannonColumnContains({x,y:160+entryAt*velocity+offset-cycle*530},cannonDemoShot(at));
 });
 return{x,y,visible:!cleared};
}
export function cannonDemoView(elapsed:number,loc:CannonLocalizer,difficulty:BossDifficulty='standard',handMode:HandMode='right'){
 const fired=CANNON_DEMO_SHOT_TIMES.filter(at=>elapsed>=at),usesLeft=CANNON_SHOTS-fired.length;
 const flashes=fired.filter(at=>elapsed-at<CANNON_FLIGHT_SECONDS).map(cannonDemoShot);
 const pressed=fired.some(at=>elapsed-at<.16);
 const key=controlKeys97(handMode).boss;
 const cue=elapsed<CANNON_DEMO_SHOT_TIMES[0]?{en:`Keep moving. ${key} fires an instant shot through the three vertical columns above you.`,zh:`继续移动。按${key}向上开炮，清除上方3列作业。`}:usesLeft>0||elapsed<CANNON_DEMO_SHOT_TIMES.at(-1)!+.6?{en:`Fire again immediately: ${CANNON_SHOTS} shots, no cooldown or protection.`,zh:`可以立即再开炮：共${CANNON_SHOTS}发，无冷却，也不会获得保护。`}:{en:`All shots used. Keep moving until the ${bossDuration(difficulty)}-second finish.`,zh:`炮弹已用完，继续移动到${bossDuration(difficulty)}秒结束。`};
 return{usesLeft,flashes,pressed,status:cannonStatus(usesLeft,loc,handMode),cue,complete:elapsed>bossDuration(difficulty)-1};
}

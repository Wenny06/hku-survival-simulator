import type {CharacterId,Section} from './config.ts';
export type SkillId='shield'|'laser'|'slow'|'pulse'|'aegis'|'supernova'|'ant'|'cannon';
/** Timed abilities rest for six active seconds after their effect ends. */
export const SKILL_COOLDOWN_SECONDS=6;
export const CANNON_SHOTS=3;
/** Boss barrages use a 106-unit column pitch; a mortar clears three columns. */
export const CANNON_COLUMNS=3;
export const CANNON_COLUMN_PITCH=106;
export const CANNON_COLUMN_WIDTH=CANNON_COLUMNS*CANNON_COLUMN_PITCH;
export const CANNON_FLIGHT_SECONDS=.7;
export const isCannonSkill=(id:unknown):id is 'cannon'=>id==='cannon';
export const isInstantSkill=isCannonSkill;
export const ANT_START_SECONDS=10;
export const ANT_SHRINK_SECONDS=10;
export const ANT_MIN_SCALE=.14;
export const isPassiveSkill=(id:unknown):id is 'ant'=>id==='ant';
/** Scale follows active Boss time, with a gentle start and finish. */
export function antScaleAt(elapsed:number){
 if(Number.isNaN(elapsed)||elapsed<=ANT_START_SECONDS)return 1;
 const progress=Math.min(1,(elapsed-ANT_START_SECONDS)/ANT_SHRINK_SECONDS);
 if(progress>=1)return ANT_MIN_SCALE;
 return Math.max(ANT_MIN_SCALE,Math.min(1,1-(1-ANT_MIN_SCALE)*progress*progress*(3-2*progress)));
}
/** One device-wide purchase price per skill. A student's native skill is a
 * personal entitlement; it never grants the same skill to other students. */
export const SKILL_PRICES:Readonly<Record<SkillId,number>>=Object.freeze({shield:180,laser:240,slow:200,pulse:220,aegis:1500,supernova:2000,ant:4000,cannon:300});
export const isSkillId=(id:unknown):id is SkillId=>typeof id==='string'&&Object.hasOwn(SKILL_PRICES,id);
export const PREMIUM_SKILLS=[
 {id:'aegis' as const,en:'Celestial Aegis',zh:'天穹守护',description:{en:'Ten seconds of invincibility inside a radiant guardian field.',zh:'展开华丽守护结界，获得10秒无敌。'},color:0xffd571,price:SKILL_PRICES.aegis},
 {id:'supernova' as const,en:'Deadline Supernova',zh:'DDL超新星',description:{en:'Erase every assignment with three full-screen supernovas. Protected for 8 seconds.',zh:'连续三次全屏超新星清场，并获得8秒保护。'},color:0xbda5ff,price:SKILL_PRICES.supernova},
 {id:'cannon' as const,en:'Bring My Italian Cannon!',zh:'拿我的意大利炮来！',description:{en:'Enter the Boss fight holding your launcher. Use the skill key (Q right-handed / P left-handed) to fire three rockets wrapped in shockwaves. Each clears three vertical columns above its firing position, including new work entering during the brief shell flight. No cooldown, shield or immunity.',zh:'抱起火箭筒进入Boss战，按技能键（右手Q／左手P）发射3枚带冲击波的炮弹，清除发射位置正上方3列作业；炮弹飞行期间进入这条通道的作业也会清除。无冷却，不提供护盾或无敌。'},color:0xd7a466,price:SKILL_PRICES.cannon,instant:true as const},
 {id:'ant' as const,en:'Gap Survivor: Ant',zh:'夹缝生存·蚁人版',description:{en:'Automatically activates 10 seconds into the Boss fight. Shrinks over the next 10 seconds to 14% size (86% smaller), then stays tiny until the attempt ends. No key press, uses or cooldown.',zh:'Boss战第10秒自动触发，随后10秒逐渐缩至原体型的14%（缩小86%），持续到本次挑战结束。无需按键，不消耗技能次数，无冷却。'},color:0xe5b969,price:SKILL_PRICES.ant,passive:true as const},
];
/** Zero denotes a passive or instant effect; classify it before timed controls. */
export const SKILL_DURATION:Record<SkillId,number>={shield:5,laser:5,slow:5,pulse:5,aegis:10,supernova:8,ant:0,cannon:0};
export const SKILLS:Record<CharacterId,{id:SkillId;en:string;zh:string;description:{en:string;zh:string};color:number}>={
 M01:{id:'shield',en:'Deadline Shield',zh:'DDL护盾',description:{en:'A protective bubble for 5 seconds.',zh:'展开薄荷色守护罩，保护你5秒。'},color:0x65d7bd},
 F01:{id:'laser',en:'Laser Focus',zh:'专注激光',description:{en:'Unleash a 5-second beam with sweeping shockwaves.',zh:'聚焦5秒光束与冲击波，击碎上方作业。'},color:0xf3bc72},
 M02:{id:'slow',en:'Time Buffer',zh:'时间缓冲',description:{en:'Slow the falling work for 5 seconds.',zh:'让作业雨减速5秒。'},color:0x77bde1},
 F02:{id:'pulse',en:'Paper Shredder',zh:'作业粉碎机',description:{en:'Clear nearby work with pulses for 5 seconds.',zh:'持续5秒，以脉冲清除附近作业。'},color:0xb7a1e5},
};
/** Each distinct chapter earns exactly one quarter, even after section retries. */
export class SkillCharge{
 private cleared=new Set<Section>();
 get quarters(){return this.cleared.size}
 get ready(){return this.quarters===4}
 complete(section:Section){this.cleared.add(section)}
 reset(){this.cleared.clear()}
}

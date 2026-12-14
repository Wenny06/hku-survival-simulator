import type {Localizer} from './i18n.ts';
import type {ChapterId} from './game/device-progress.ts';
import {RESCUE_HINTS,ASSIST_DETAILS} from './game/rescue.ts';
import {ANT_START_SECONDS,ANT_SHRINK_SECONDS,CANNON_SHOTS,SKILL_COOLDOWN_SECONDS,isPassiveSkill,isCannonSkill,type SkillId} from './game/skills.ts';
import {controlKeys97,type HandMode} from './game/hand-mode-v97.ts';

const bossControlCopy=(text:string,handMode:HandMode)=>text.replace(/(?<![A-Za-z])Q(?![A-Za-z])/g,controlKeys97(handMode).boss);
const bossHintCopy=(copy:{en:string;zh:string},chapter:ChapterId,handMode:HandMode)=>chapter!=='boss'||handMode==='right'?copy:{en:bossControlCopy(copy.en,handMode),zh:bossControlCopy(copy.zh,handMode)};

const ANT_RESCUE_HINT={
 en:`Keep moving and watch the next gap. After ${ANT_START_SECONDS}s, Ant automatically shrinks over ${ANT_SHRINK_SECONDS}s; the tiny body lasts until this attempt ends. A hit still ends the attempt.`,
 zh:`持续移动，留意接下来的空隙。${ANT_START_SECONDS}秒后自动触发蚂蚁形态，在${ANT_SHRINK_SECONDS}秒内逐渐缩小，极小体型持续到本次挑战结束；被砸中仍会失败。`,
};
const ANT_ASSIST_DETAIL={
 en:`The same 35-second challenge, with a lighter coursework storm. Ant still starts automatically after ${ANT_START_SECONDS}s and stays tiny for the rest of this attempt.`,
 zh:`仍坚持35秒，作业雨更疏缓。蚂蚁形态仍在${ANT_START_SECONDS}秒后自动生效，极小体型持续到本次挑战结束。`,
};
const CANNON_RESCUE_HINT={
 en:`Keep moving and aim your ${CANNON_SHOTS} shots at the work directly above you. Q fires instantly with no cooldown. Only that three vertical columns is cleared; a hit still ends the attempt.`,
 zh:`持续移动，瞄准正上方作业，把握${CANNON_SHOTS}次开炮机会。Q即发，无冷却，只清除上方3列；被砸中仍会失败。`,
};
const CANNON_ASSIST_DETAIL={
 en:`The same 35-second challenge, with a lighter coursework storm. You still have ${CANNON_SHOTS} instant shots without a cooldown or protection.`,
 zh:`仍坚持35秒，作业雨更疏缓。仍有${CANNON_SHOTS}次即发炮击，无冷却，也不会获得保护。`,
};

/** Copy only: rescue availability, selection and physics stay in RescueLedger. */
export const rescueHintForSkill=(chapter:ChapterId,skill?:SkillId,handMode:HandMode='right')=>bossHintCopy(chapter==='boss'&&isPassiveSkill(skill)?ANT_RESCUE_HINT:chapter==='boss'&&isCannonSkill(skill)?CANNON_RESCUE_HINT:RESCUE_HINTS[chapter],chapter,handMode);
export const assistDetailForSkill=(chapter:ChapterId,skill?:SkillId,handMode:HandMode='right')=>bossHintCopy(chapter==='boss'&&isPassiveSkill(skill)?ANT_ASSIST_DETAIL:chapter==='boss'&&isCannonSkill(skill)?CANNON_ASSIST_DETAIL:ASSIST_DETAILS[chapter],chapter,handMode);

export const SKILL_SHOP_HELP={
 en:`Keep your signature skill or buy another. Active abilities with timed effects have two uses and a ${SKILL_COOLDOWN_SECONDS}s cooldown after each effect. Cannon has ${CANNON_SHOTS} instant shots with no cooldown. Ant is passive: automatic shrinking starts after ${ANT_START_SECONDS}s and persists for this attempt. Purchases are permanent and shared.`,
 zh:`使用专属技能，或购买其他技能。定时主动技能可用两次，效果结束后冷却${SKILL_COOLDOWN_SECONDS}秒；意大利炮有${CANNON_SHOTS}次即发炮击，无冷却；蚂蚁形态是被动技能，${ANT_START_SECONDS}秒后自动缩小，持续本次挑战。购买永久有效，角色共享。`,
};

/** The retired guide's expandable rules still need accurate equipped-skill copy. */
export function legacyBossRules(loc:Pick<Localizer,'pick'|'t'>,skill?:SkillId,handMode:HandMode='right'){
 const key=controlKeys97(handMode).boss;
 if(isCannonSkill(skill))return{
  description:loc.pick({en:`Survive 35 seconds of coursework. Press ${key} for up to ${CANNON_SHOTS} instant shots with no cooldown. Each shot clears only the three vertical columns above you and gives no protection.`,zh:`在作业雨中坚持35秒。${key}可即发开炮${CANNON_SHOTS}次，无冷却；每次只清除正上方3列，不提供保护。`}),
  controls:loc.pick({en:`Move: mouse / WASD / arrows · ${key} fires · ESC pause`,zh:`鼠标／WASD／方向键移动 · ${key}开炮 · ESC暂停`}),
 };
 if(!isPassiveSkill(skill))return{description:bossControlCopy(loc.t('bossDescription'),handMode),controls:bossControlCopy(loc.t('bossControls'),handMode)};
 return{
  description:loc.pick({en:`Survive 35 seconds of coursework. Ant starts automatically after ${ANT_START_SECONDS}s, shrinks over ${ANT_SHRINK_SECONDS}s and stays tiny until this attempt ends. A hit ends the attempt.`,zh:`在作业雨中坚持35秒。${ANT_START_SECONDS}秒后自动触发蚂蚁形态，${ANT_SHRINK_SECONDS}秒内逐渐缩小，极小体型持续本次挑战；被砸中则重试。`}),
  controls:loc.pick({en:'Move: mouse / WASD / arrows · Automatic shrinking · ESC pause',zh:'鼠标／WASD／方向键移动 · 自动缩小 · ESC暂停'}),
 };
}

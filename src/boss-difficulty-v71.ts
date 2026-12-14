import type {Localizer} from './i18n.ts';
import {bossDuration,type BossDifficulty} from './game/boss.ts';
import {ANT_START_SECONDS,ANT_SHRINK_SECONDS,ANT_MIN_SCALE,CANNON_SHOTS,antScaleAt,isPassiveSkill,isCannonSkill,type SkillId} from './game/skills.ts';
import {TRAINING_COPY,trainingControlsText97} from './game/training.ts';
import {controlKeys97,type HandMode} from './game/hand-mode-v97.ts';

type BossLocalizer=Pick<Localizer,'pick'>;

export function bossDifficultyName(difficulty:BossDifficulty,loc:BossLocalizer):string{
 return loc.pick(difficulty==='hell'?{en:'Hell DDL Challenge',zh:'地狱DDL挑战'}:{en:'Standard Storm',zh:'标准作业雨'});
}

export function bossTrainingGoal(loc:BossLocalizer,difficulty:BossDifficulty='standard',skill?:SkillId):string{
 const seconds=bossDuration(difficulty);
 if(isPassiveSkill(skill))return loc.pick({en:`Survive ${seconds} seconds. Automatic shrinking starts after ${ANT_START_SECONDS}s.`,zh:`撑过${seconds}秒，${ANT_START_SECONDS}秒后自动逐渐缩小。`});
 if(isCannonSkill(skill))return loc.pick({en:`Survive ${seconds} seconds. Fire ${CANNON_SHOTS} instant shots whenever you need.`,zh:`撑过${seconds}秒，把握${CANNON_SHOTS}次随时开炮的机会。`});
 return loc.pick({en:`Survive ${seconds} seconds. Make two skills count.`,zh:`撑过${seconds}秒，用好两次技能。`});
}

export function bossTrainingBeats(skill?:SkillId,handMode:HandMode='right'){
 const adapt=(beats:{en:string[];zh:string[]})=>({en:beats.en.map(line=>trainingControlsText97(line,'boss',handMode)),zh:beats.zh.map(line=>trainingControlsText97(line,'boss',handMode))});
 if(isCannonSkill(skill))return adapt({
  en:['Move the mouse through the gaps','Q clears a three vertical columns above you',`${CANNON_SHOTS} instant shots · no cooldown or protection`],
  zh:['鼠标移动，穿过作业间隙','Q向上开炮，只清除上方3列作业',`${CANNON_SHOTS}发即发，无冷却，也不会获得保护`],
 });
 return adapt(isPassiveSkill(skill)?{
  en:['Move the mouse through the gaps',`Automatic after ${ANT_START_SECONDS}s · shrink over ${ANT_SHRINK_SECONDS}s`,'Your tiny body lasts for the rest of this attempt'],
  zh:['鼠标移动，穿过作业间隙',`${ANT_START_SECONDS}秒后自动生效，${ANT_SHRINK_SECONDS}秒内逐渐缩小`,'缩小后，极小体型持续到本次挑战结束'],
 }:TRAINING_COPY.boss.beats);
}

export function bossTrainingKeyboard(loc:BossLocalizer,skill?:SkillId,handMode:HandMode='right'):string{
 const key=controlKeys97(handMode).boss;
 if(isCannonSkill(skill))return loc.pick({en:`MOUSE MOVE · ${key} FIRE`,zh:`鼠标移动 · ${key}开炮`});
 return loc.pick(isPassiveSkill(skill)?{en:'MOUSE MOVE · AUTO SHRINK',zh:'鼠标移动 · 自动缩小'}:{en:`MOUSE MOVE · ${key} SKILL`,zh:`鼠标移动 · ${key} 技能`});
}

/** Compact, explicit choice before the finale; selecting a mode never starts it. */
export function bossDifficultyHTML(loc:BossLocalizer,difficulty:BossDifficulty='standard',skill?:SkillId):string{
 const label=loc.pick({en:'Challenge difficulty',zh:'挑战难度'});
 const detail=loc.pick(difficulty==='hell'?isPassiveSkill(skill)?{en:'A relentless, fast DDL storm. Keep moving as your body shrinks.',zh:'高密高速DDL来袭，持续走位，等待体型自动缩小。'}:isCannonSkill(skill)?{en:`A relentless, fast DDL storm. Keep moving and aim your ${CANNON_SHOTS} shots.`,zh:`高密高速DDL来袭，持续走位，瞄准${CANNON_SHOTS}次开炮的时机。`}:{en:'A relentless, fast DDL storm. Keep moving and time both skills.',zh:'高密高速DDL来袭，持续走位，用好两次技能。'}:{en:'The familiar storm. Hell DDL is an optional extra challenge.',zh:'保持现有节奏，也可选择进阶的地狱DDL。'});
 return `<fieldset class="boss-difficulty71" data-boss-difficulty="${difficulty}" aria-describedby="bossDifficultyHint71"><legend>${label}</legend><div class="boss-difficulty71-choices">${(['standard','hell'] as const).map(mode=>`<button type="button" class="boss-difficulty71-option" data-act="boss-difficulty:${mode}" aria-pressed="${mode===difficulty}"><b>${bossDifficultyName(mode,loc)}</b><span>${loc.pick({en:`${bossDuration(mode)} seconds`,zh:`${bossDuration(mode)}秒`})}</span></button>`).join('')}</div><p id="bossDifficultyHint71">${detail}</p></fieldset>`;
}

/** Show the intensified Hell storm while retaining the ordinary preview. */
export function bossDemoParameters(difficulty:BossDifficulty='standard'){
 return {duration:bossDuration(difficulty),loopSeconds:bossDuration(difficulty)+1,count:difficulty==='hell'?64:22,speed:difficulty==='hell'?1.72:1} as const;
}

/** Uses the same active clock and smooth scaling curve as the playable ability. */
export function bossAntDemoView(elapsed:number,loc:BossLocalizer,difficulty:BossDifficulty='standard'){
 const scale=antScaleAt(elapsed),percentage=Math.round(scale*100),waiting=elapsed<ANT_START_SECONDS,shrinking=scale>ANT_MIN_SCALE;
 const headline=loc.pick({en:'Ant Form · passive',zh:'蚂蚁形态 · 被动'});
 const status=loc.pick(waiting?{en:`Automatic in ${Math.max(0,ANT_START_SECONDS-elapsed).toFixed(1)}s`,zh:`${Math.max(0,ANT_START_SECONDS-elapsed).toFixed(1)}秒后自动生效`}:shrinking?{en:`Shrinking · body ${percentage}%`,zh:`逐渐缩小中 · 体型${percentage}%`}:{en:`Body ${percentage}% · lasts this attempt`,zh:`体型${percentage}% · 持续本次挑战`});
 const cue=waiting?{en:`Keep moving. Automatic shrinking starts after ${ANT_START_SECONDS} seconds.`,zh:`继续移动鼠标，${ANT_START_SECONDS}秒后会自动逐渐缩小。`}:shrinking?{en:'Your body is shrinking automatically. Keep moving with the mouse.',zh:'体型正在自动逐渐缩小，继续移动鼠标。'}:{en:`Stay tiny and keep moving until the ${bossDuration(difficulty)}-second finish.`,zh:`保持极小体型，继续移动到${bossDuration(difficulty)}秒结束。`};
 return{scale,percentage,headline,status,cue,complete:elapsed>bossDuration(difficulty)-1};
}

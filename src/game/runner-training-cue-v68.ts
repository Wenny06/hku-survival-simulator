import {ENCOUNTER_KEYS,type RunnerV2} from './runner-v2.ts';
import type {TrainingCue} from './training.ts';

const cue=(id:string,en:string,zh:string,keys:string[],x:number,y:number,wait=false):TrainingCue=>({id,en,zh,keys,x,y,wait});

/** Explain the active incident's controls; mouse games must not inherit a typing prompt. */
export function runnerEncounterCue(r:Pick<RunnerV2,'mode'|'encounter'>):TrainingCue|null{
 if(r.mode!=='encounter'||!r.encounter)return null;
 const e=r.encounter;
 if(['alert','story','instructions','outcome'].includes(e.stage))return cue('read','A surprise! Watch what happens.','突发情况，先看发生了什么。',[],700,630);
 if(e.game==='memory')return e.stage==='preview'
  ?cue('remember','Look carefully · 2 seconds','记住这组按键 · 2秒',[],640,570)
  :cue('recall','Now enter the five keys in order','按记忆依次输入五个键',[...ENCOUNTER_KEYS],640,602,true);
 if(e.game==='rps')return cue('rps','Choose a hand. Win to continue.','选择手势，赢一局继续。',['Digit1','Digit2','Digit3'],690,625,true);
 if(e.game==='match')return cue('match','Click two adjacent pictures to swap. Match three, for three rounds.','鼠标点击相邻两图交换；连成三个，共完成三轮。',['Mouse','Enter'],640,620,true);
 if(e.game==='pairs')return cue('pairs','Click two cards and find all five matching pairs.','点击翻开两张牌，找到全部5对相同图片。',['Mouse','Enter','Space','ArrowLeft','ArrowRight','ArrowUp','ArrowDown'],640,620,true);
 if(e.game==='dalgona')return cue('dalgona','Hold the left mouse button or trackpad to lower the needle. Drag along the outline; release to lift.','按住鼠标左键或触控板压针，沿刻痕拖动；松开抬针。',['Mouse'],640,620,true);
 if(e.game==='needle')return cue('needle','Wait for a gap, then press SPACE or click Fire.','等空隙出现，按空格或点击发射。',['Space','Mouse'],640,620);
 if(e.game==='balance')return cue('balance','Hold A / D or ← / → to keep the marker in green.','按住A／D或左右方向键，让指针保持在绿色区域。',['KeyA','KeyD','ArrowLeft','ArrowRight'],640,620,true);
 // Freezing the sweep at its starting point would force a wrong first press
 // just to dismiss the coach. Its moving target must remain observable.
 if(e.game==='timing')return cue('timing','Press SPACE when the pointer reaches the yellow area.','指针进入黄色区域时，按空格键。',['Space'],640,620);
 return cue('keys','Press the glowing keys in order','依次按高亮按键',[...e.sequence],640,620,true);
}

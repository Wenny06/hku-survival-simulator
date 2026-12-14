import type {ChapterId,ProgressStorage} from './device-progress.ts';
import {SKILL_COOLDOWN_SECONDS} from './skills.ts';
import {controlKeys97,type HandMode} from './hand-mode-v97.ts';
export const TRAINING_CHAPTERS:ChapterId[]=['alarm','metro','runner','classroom','boss'];
export const trainingChapter=(value:string|null):ChapterId|null=>TRAINING_CHAPTERS.includes(value as ChapterId)?value as ChapterId:null;
/** Read a snapshot; every subsequent write is private to the rehearsal. */
export function isolatedTrainingStorage(source:ProgressStorage|null):ProgressStorage{
 const values=new Map<string,string|null>();
 return {getItem(key){if(!values.has(key))values.set(key,source?.getItem(key)??null);return values.get(key)??null},setItem(key,value){values.set(key,value)}};
}
export const TRAINING_COPY:Record<ChapterId,{story:{en:string;zh:string};goal:{en:string;zh:string};beats:{en:string[];zh:string[]}}>={
 alarm:{story:{en:'7:30 AM. You are still dreaming. Your alarm has other plans.',zh:'早上7:30。你还在做梦，闹钟已经开始催你了。'},goal:{en:'Dodge five presses. Then break free.',zh:'躲过五次拍打，再挣脱手掌。'},beats:{en:['Move the alarm','Dodge the locked shadow','Alternate to escape'],zh:['移动闹钟','躲开锁定的落点','交替按键挣脱']}},
 metro:{story:{en:'The next train is leaving. Everyone has exactly the same idea.',zh:'列车快开了。所有人都和你想到一起去了。'},goal:{en:'Find the open door before time runs out.',zh:'在关门前挤进右上方车门。'},beats:{en:['Weave through the crowd','Go around pillars','Get your whole body inside'],zh:['穿过人群','绕开柱子和行李','整个人进入车门']}},
 runner:{story:{en:'You made the train. Now the check-in clock is ticking.',zh:'赶上地铁了，但签到的倒计时才刚开始。'},goal:{en:'Keep moving. Be ready for surprises.',zh:'向教室出发，见招拆招。'},beats:{en:['Automatic run · SPACE jumps','Watch each incident’s short prompt','Three collisions are allowed; the fourth ends the attempt'],zh:['自动向前跑，空格键跳跃','遇到突发事件，先看清提示','前3次可继续，第4次碰撞失败']}},
 classroom:{story:{en:'Everyone has an answer. Just not you. Match the room, manage suspicion and keep your energy and stamina up.',zh:'大家都有答案，除了你。观察同学、控制怀疑，也别让精力和体力掉太低。'},goal:{en:'Survive 60 seconds. Full suspicion or no response means a quiz.',zh:'坚持60秒。怀疑满，或没及时选择，就会被提问。'},beats:{en:['Within 3s: press 1–6 or click; match any of three neighbours','Only three correct quiz saves; wrong answers or timeouts fail','Low energy or stamina will lock some options.'],zh:['3秒内按1–6或用鼠标点击；参考三位同学任一动作','仅三次答对自保机会；答错或超时会失败','精力或体力过低时，部分选项会被锁定。']}},
 boss:{story:{en:'Class dismissed. Unfortunately, the deadlines have just arrived.',zh:'终于下课了，可作业已经从天而降。'},goal:{en:'Survive thirty-five seconds. Make two skills count.',zh:'撑过35秒，用好两次技能。'},beats:{en:['Move the mouse through the gaps','Q activates your skill',`Two uses · ${SKILL_COOLDOWN_SECONDS}s cooldown`],zh:['鼠标移动，穿过作业间隙','Q释放技能',`可用两次 · 冷却${SKILL_COOLDOWN_SECONDS}秒`]}},
};
export interface TrainingCue{id:string;en:string;zh:string;keys:string[];x:number;y:number;point?:{x:number;y:number};wait?:boolean}
/** A cue may pause only its first appearance. The same live chapter continues after input. */
export class TrainingCoach{
 seen=new Set<string>();waiting:string|null=null;
 visit(cue:TrainingCue,manual:boolean){if(manual&&cue.wait&&!this.seen.has(cue.id)){this.waiting=cue.id;this.seen.add(cue.id)}return this.waiting===cue.id}
 input(code:string,cue:TrainingCue){const aliases:Record<string,string>={ArrowLeft:'KeyA',ArrowRight:'KeyD',ArrowUp:'KeyW',ArrowDown:'KeyS'},allowed=cue.keys.includes(code)||['walk','dodge','boss'].includes(cue.id)&&cue.keys.includes(aliases[code])||cue.id==='jump'&&['ArrowUp','KeyW'].includes(code);if(this.waiting===cue.id&&allowed){this.waiting=null;return true}return false}
 clear(){this.waiting=null}
}
export const keyLabel=(key:string)=>({ArrowLeft:'←',ArrowRight:'→',ArrowUp:'↑',ArrowDown:'↓',Space:'SPACE',Enter:'ENTER',Mouse:'MOUSE'} as Record<string,string>)[key]||key.replace('Key','').replace('Digit','');

/** Demo playback remains canonical; only these chapter-specific labels move. */
export function trainingControlsText97(text:string,chapter:ChapterId,handMode:HandMode='right'):string{
 const keys=controlKeys97(handMode);
 return chapter==='boss'?text.replace(/\bQ\b/g,keys.boss):chapter==='classroom'?text.replace(/\b[ZE]\b/g,key=>key==='Z'?keys.sleep:keys.eat):text;
}
export function trainingControlsCode97(code:string,chapter:ChapterId,handMode:HandMode='right'):string{
 const keys=controlKeys97(handMode);
 return chapter==='boss'&&code==='KeyQ'?'Key'+keys.boss:chapter==='classroom'&&code==='KeyZ'?'Key'+keys.sleep:chapter==='classroom'&&code==='KeyE'?'Key'+keys.eat:code;
}

import type {CharacterId,StudentId} from './config.ts';
import {CAMPUS_EXTRA_PENALTY} from './personality-campus-v62.ts';
import {FANTASY_EXTRA_PENALTY} from './personality-fantasy-v62.ts';

export type PenaltyThoughtScope='stair'|'incident';
export type PenaltyStudentId=CharacterId|'U01'|'U02'|'U03'|'U04'|'U05'|'U06'|'U07'|'U08'|'U09'|'U10';
export interface PenaltyLine{en:string;zh:string}
export interface PenaltyThought{
 student:PenaltyStudentId;scope:PenaltyThoughtScope;group:string;mistakes:number;line:PenaltyLine;
}
export const PENALTY_THOUGHT_SECONDS=3.2;
export const PENALTY_THOUGHT_COOLDOWN=6.4;
/** Affectionate complaints about the player's decisions, in each student's voice.
 * These are presentation only: no penalty, score or game state is modified. */
const BASE_PENALTY_THOUGHTS:Record<PenaltyStudentId,Record<PenaltyThoughtScope,readonly PenaltyLine[]>>={
 M01:{
  stair:[
   {en:'A bold choice. The answer key remains unimpressed.',zh:'选得很有气势，答案不为所动。'},
   {en:'Are we climbing, or rehearsing my late entrance?',zh:'咱们在爬楼，还是排练我的迟到？'},
   {en:'Another penalty. My dramatic entrance now has a sequel.',zh:'又罚时了。压轴登场都出续集了。'},
  ],
  incident:[
   {en:'Love the confidence. Could we try accuracy next?',zh:'很欣赏这份自信，下次试试正确率？'},
   {en:'That was a plot twist. The plot would like a refund.',zh:'好一个剧情反转，剧情想申请退款。'},
   {en:'My stunt double would like a different director.',zh:'我的替身想申请换个导演。'},
  ],
 },
 F01:{
  stair:[
   {en:'An elegant choice. Quietly, completely wrong.',zh:'选得很优雅，也很安静地错了。'},
   {en:'Take your time. Apparently we are donating ours.',zh:'您慢慢选，反正捐的是我的时间。'},
   {en:'Shall I thank the stairs for their patience?',zh:'需要我替您感谢楼梯的耐心吗？'},
  ],
  incident:[
   {en:'Lovely. Shall we read the instructions this time?',zh:'真好，这回考虑看一下说明吗？'},
   {en:'I packed a bag. You packed a surprise.',zh:'我带了包，您带了惊喜。'},
   {en:'No rush. The DDL looks quite relaxed about it.',zh:'不急，DDL看起来也快笑了。'},
  ],
 },
 M02:{
  stair:[
   {en:'The error rate is developing a clear trend.',zh:'错误率正在形成稳定趋势。'},
   {en:'Our plan now contains a penalty budget. Excellent.',zh:'计划里新增罚时预算，很周全。'},
   {en:'The data suggests the mouse needs supervision.',zh:'数据显示，鼠标需要被监管。'},
  ],
  incident:[
   {en:'Same input strategy. Impressively consistent errors.',zh:'同一套操作，错误得相当稳定。'},
   {en:'This experiment has enough failed trials now.',zh:'这个实验，失败样本已经够了。'},
   {en:'I would like to audit our decision-making process.',zh:'我申请审计一下咱们的决策流程。'},
  ],
 },
 F02:{
  stair:[
   {en:'We found another wrong answer. The collection grows.',zh:'又排除一个错答案，收藏喜加一。'},
   {en:'The stairs have more structure than this strategy.',zh:'这楼梯都比咱们的思路有层次。'},
   {en:'At this rate, the stairs should get the degree.',zh:'照这样，学位应该颁给楼梯。'},
  ],
  incident:[
   {en:'A fascinating way to make a small problem larger.',zh:'把小事做大，您很有研究。'},
   {en:'That button was innocent until you clicked it.',zh:'这个按钮，原本是无辜的。'},
   {en:'Could we enable the thinking part of the controls?',zh:'操作里那个思考功能，能开一下吗？'},
  ],
 },
 U01:{
  stair:[
   {en:'My wings are decorative. Your errors are very real.',zh:'翅膀是装饰，您的失误倒很实在。'},
   {en:'I offer blessings. The answer still needs checking.',zh:'祝福我包了，答案劳烦您再看一眼。'},
   {en:'Even angels cannot file this many extensions.',zh:'天使也办不了这么多延期。'},
  ],
  incident:[
   {en:'I forgive you. The timer has a stricter policy.',zh:'我原谅您，计时器可能比较严格。'},
   {en:'A little faith. Perhaps also a little aim.',zh:'信念可以有，准头最好也有一点。'},
   {en:'Our guardian angel has requested a short break.',zh:'守护天使申请暂时下班。'},
  ],
 },
 U02:{
  stair:[
   {en:'Is this a staircase, or a tour of incorrect answers?',zh:'这是登楼，还是巡视错题？'},
   {en:'The penalty ledger is becoming quite a scroll.',zh:'这罚时账本，快写成奏折了。'},
   {en:'Summon the correct answer. Dismiss this strategy.',zh:'传正确答案，撤了这套章法。'},
  ],
  incident:[
   {en:'Such confidence. The palace treasury is trembling.',zh:'好气魄，国库的时间都快花光了。'},
   {en:'This decision requires a very persuasive memorial.',zh:'此等决策，得写份很好的检讨。'},
   {en:'One does wonder who approved that last click.',zh:'本宫倒想问问，上一下谁批的？'},
  ],
 },
 U03:{
  stair:[
   {en:'Input received. Logic module not detected.',zh:'输入已收到，逻辑模块未检测到。'},
   {en:'The penalty queue is longer than the loading bar.',zh:'罚时队列，比加载条还长。'},
   {en:'Reboot the strategy. The stairs are not the bug.',zh:'重启一下思路，楼梯没坏。'},
  ],
  incident:[
   {en:'Nice click. Shall we install the accuracy update?',zh:'点得不错，正确率更新装了吗？'},
   {en:'Same error again. Excellent backward compatibility.',zh:'同一个错再来，兼容性真好。'},
   {en:'My patience is buffering. Your input is not helping.',zh:'耐心缓冲中，您的操作有点费网。'},
  ],
 },
 U04:{
  stair:[
   {en:'A frog could hop up. We chose the long answer route.',zh:'小蛙能跳上去，咱偏走错题路线。'},
   {en:'This staircase is becoming my personal pond.',zh:'这楼梯，都快住出池塘感了。'},
   {en:'Ribbit. That is frog for please read the question.',zh:'呱。翻译一下：请审题。'},
  ],
  incident:[
   {en:'A small frog. An impressively large detour.',zh:'小小一只蛙，大大一个弯路。'},
   {en:'We keep missing. At least the frog stays humble.',zh:'一直没对上，蛙已经很谦虚了。'},
   {en:'Even a lily pad has a more stable strategy.',zh:'荷叶的策略都比咱们稳一点。'},
  ],
 },
 U05:{
  stair:[
   {en:'Nine lives. Somehow all of them are on these stairs.',zh:'九条命，怎么都耗在这楼梯上。'},
   {en:'I could nap between your wrong answers.',zh:'您错题的间隙，我都能补个觉。'},
   {en:'These paws did not sign up for extra stair time.',zh:'这双爪子可没报加时爬楼班。'},
  ],
  incident:[
   {en:'Was that a choice, or did you walk on the keyboard?',zh:'刚才是在选，还是在踩键盘？'},
   {en:'The cat is innocent. Please review the human input.',zh:'猫猫无辜，请检查人类输入。'},
   {en:'I have nine lives. You seem keen to meet them all.',zh:'我有九条命，您还想挨个认识？'},
  ],
 },
 U06:{
  stair:[
   {en:'A lovely mistake. Unfortunately, this is not a draft.',zh:'错得很有美感，可这不是草稿。'},
   {en:'Our route now has a rather experimental composition.',zh:'咱们的路线，构图越来越实验了。'},
   {en:'Could we colour inside the correct answer next?',zh:'下次能涂在正确答案里面吗？'},
  ],
  incident:[
   {en:'Bold strokes. The brief did ask for accuracy though.',zh:'笔触很大胆，需求写的是答对。'},
   {en:'Another revision. My favourite unpaid activity.',zh:'又改一版，最爱的无偿加班。'},
   {en:'Please stop giving this tiny task a concept phase.',zh:'这小事，就别再做概念探索了。'},
  ],
 },
 U07:{
  stair:[
   {en:'Take it easy. Apparently the stairs are our holiday.',zh:'慢慢来，看来楼梯就是度假地了。'},
   {en:'The beach is waiting. Very patiently, unlike the DDL.',zh:'海边在等我，DDL倒没这耐心。'},
   {en:'I wanted a sea breeze, not another penalty wait.',zh:'我想吹海风，不想吹罚时的风。'},
  ],
  incident:[
   {en:'We have drifted rather far from the correct choice.',zh:'咱们漂得，离正确选项有点远。'},
   {en:'That strategy has gone out with the tide.',zh:'这套操作，已经退潮了。'},
   {en:'No worries. Except, perhaps, all of these worries.',zh:'没事，除了眼前这一堆事。'},
  ],
 },
 U08:{
  stair:[
   {en:'Mission control, we are orbiting the same wrong answer.',zh:'呼叫地面，咱们还在绕着错答案转。'},
   {en:'Altitude unchanged. Penalty count ascending.',zh:'高度不变，罚时数量正在升空。'},
   {en:'The correct answer is apparently in another galaxy.',zh:'正确答案，看来在另一个星系。'},
  ],
  incident:[
   {en:'A small click for you. A giant detour for me.',zh:'您的一小点，我的一大段弯路。'},
   {en:'Houston, our instructions appear to be unread.',zh:'休斯敦，说明书似乎还没读。'},
   {en:'Can we land on the correct option this time?',zh:'这次能降落在正确选项上吗？'},
  ],
 },
 U09:{
  stair:[
   {en:'The evidence points to another avoidable mistake.',zh:'现有证据指向：又一个可避免的失误。'},
   {en:'The stairs are innocent. I have concerns about the clicks.',zh:'楼梯无罪，鼠标操作尚有疑点。'},
   {en:'A compelling theory. The answer key has an alibi.',zh:'推理很精彩，答案说它不在场。'},
  ],
  incident:[
   {en:'Another clue: perhaps we should inspect the instructions.',zh:'新线索：也许该检查一下说明。'},
   {en:'The case is simple. Our method is making it elaborate.',zh:'案情很简单，咱们的手法比较复杂。'},
   {en:'I have eliminated the possibility of a lucky guess.',zh:'蒙对的可能性，暂时可以排除了。'},
  ],
 },
 U10:{
  stair:[
   {en:'My spellbook does not contain Undo That Answer.',zh:'魔法书里没有“撤回刚才那题”。'},
   {en:'Another penalty. Very creative use of a time curse.',zh:'又罚时了，时间诅咒用得挺有创意。'},
   {en:'The stairs are not enchanted. That was just wrong.',zh:'楼梯没中魔法，刚才就是答错了。'},
  ],
  incident:[
   {en:'That spell requires aim. And perhaps the instructions.',zh:'这个法术需要准头，也需要看说明。'},
   {en:'I brought magic. You brought experimental clicking.',zh:'我带了魔法，您带了实验性点击。'},
   {en:'Shall I turn the mouse into something more decisive?',zh:'要不把鼠标变成个有主意的东西？'},
  ],
 },
};

const EXTRA_PENALTY_THOUGHTS={...CAMPUS_EXTRA_PENALTY,...FANTASY_EXTRA_PENALTY};
/** Eight distinct stair remarks and eight distinct incident remarks per student.
 * Together with the 24 scene thoughts, every student has exactly forty lines. */
export const PENALTY_THOUGHTS:Record<PenaltyStudentId,Record<PenaltyThoughtScope,readonly PenaltyLine[]>>={...BASE_PENALTY_THOUGHTS};
for(const id of Object.keys(BASE_PENALTY_THOUGHTS) as PenaltyStudentId[]){
 const base=BASE_PENALTY_THOUGHTS[id],extra=EXTRA_PENALTY_THOUGHTS[id];
 PENALTY_THOUGHTS[id]={stair:[...base.stair,...extra.stair],incident:[...base.incident,...extra.incident]};
}

/** Consume the runner's actual event batch, not button presses or guessed costs.
 * Stair errors have both penalty:queued and math/ip:wrong: count only the former.
 * Random RPS losses/draws are deliberately excluded from player-choice criticism. */
export function isPenaltyMistake(scope:PenaltyThoughtScope,events:readonly string[]){
 return scope==='stair'?events.includes('penalty:queued'):events.some(event=>event==='encounter:wrong'||event==='encounter:timeout');
}
export class PenaltyThoughts{
 private counts=new Map<string,number>();
 private indexes=new Map<string,number>();
 private queued:Omit<PenaltyThought,'line'>|null=null;
 private cooldown=0;
 private batch:unknown=undefined;
 get remainingCooldown(){return this.cooldown}
 mistakes(scope:PenaltyThoughtScope,group:string){return this.counts.get(scope+':'+group)||0}
 /** At most one mistake per actual event batch. An optional unique frame/batch
  * token makes repeated calls for the same consumed batch idempotent. */
 note(student:StudentId,scope:PenaltyThoughtScope,group:string,events:readonly string[],batchToken?:unknown){
  if(!group||!isPenaltyMistake(scope,events)||batchToken!==undefined&&batchToken===this.batch)return false;
  if(batchToken!==undefined)this.batch=batchToken;
  const id:PenaltyStudentId=Object.hasOwn(PENALTY_THOUGHTS,student)?student as PenaltyStudentId:'M01';
  const key=scope+':'+group,count=(this.counts.get(key)||0)+1;this.counts.set(key,count);
  if(count%2===0)this.queued={student:id,scope,group,mistakes:count};
  return true;
 }
 /** Use only active game time. Pauses never advance the reading cooldown. */
 tick(dt:number,paused=false){if(!paused&&Number.isFinite(dt)&&dt>0)this.cooldown=Math.max(0,this.cooldown-dt)}
 /** A busy ordinary bubble or obstructing dialogue can defer, rather than erase,
  * the one pending remark. Newer thresholds replace it, avoiding a speech queue. */
 take(canShow=true):PenaltyThought|null{
  if(!canShow||!this.queued||this.cooldown>0)return null;
  const pending=this.queued,key=pending.student+':'+pending.scope,index=this.indexes.get(key)||0,pool=PENALTY_THOUGHTS[pending.student][pending.scope];
  this.indexes.set(key,index+1);this.queued=null;this.cooldown=PENALTY_THOUGHT_COOLDOWN;
  return{...pending,line:pool[index%pool.length]};
 }
 /** Do not deliver a deferred remark after its challenge has already ended. */
 discardPending(scope?:PenaltyThoughtScope,group?:string){if(this.queued&&(!scope||scope===this.queued.scope)&&(!group||group===this.queued.group))this.queued=null}
 /** A new runner attempt cannot inherit counts, pending criticism or cooldown. */
 reset(){this.counts.clear();this.indexes.clear();this.queued=null;this.cooldown=0;this.batch=undefined}
}

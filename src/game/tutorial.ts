import type {ChapterId} from './device-progress.ts';
import type {Bilingual} from './classroom.ts';
export type LessonKind='dodge'|'escape'|'metro'|'jump'|'keys'|'rps'|'memory'|'sort'|'math'|'ip'|'puzzle'|'observe'|'nap'|'eat'|'wake'|'quiz'|'boss'|'skill';
export interface Lesson{kind:LessonKind;title:Bilingual;body:Bilingual;keys:string[];goal:number}
const lesson=(kind:LessonKind,en:string,zh:string,bodyEn:string,bodyZh:string,keys:string[],goal=1):Lesson=>({kind,title:{en,zh},body:{en:bodyEn,zh:bodyZh},keys,goal});
export const LESSONS:Record<ChapterId,Lesson[]>={
 alarm:[
  lesson('dodge','Wait, then dodge','看清落点，再躲开','The shadow tracks you briefly, then locks. Use A/D or ←/→ to leave it before the hand comes down. Five consecutive dodges; a hit resets the streak, two hits fail. Try moving out of the marked zone.','阴影短暂跟随，再锁定落点。用A/D或左右键离开落点，躲过落下的手。连续躲5次；受击清空连躲，两次受击失败。现在试着离开标记区。',['ArrowLeft','ArrowRight'],1),
  lesson('escape','Break the grip','左右交替，挣脱手掌','After the fifth dodge, the hand grabs your alarm. Alternate left and right quickly for six seconds. Holding a key or repeating the same side does not count; progress drains while you hesitate. Fill the circle.','第5次躲避后，手会抓住闹钟。6秒内快速交替按左右；长按或重复同一侧无效，停顿会掉进度。现在试着填满圆环。',['ArrowLeft','ArrowRight'],8),
 ],
 metro:[
  lesson('metro','Find the green marker','找到绿色主角标记','WASD / arrows move in four directions. Reach the carriage in the upper right within 25 seconds. Pillars, rails and luggage block your path. Bumping people slows you briefly. Try moving around the luggage.','WASD或方向键四向移动，25秒内进入右上车厢。柱子、栏杆和行李不可穿过，碰到人会短暂减速。现在绕过行李走向车门。',['ArrowUp','ArrowLeft','ArrowDown','ArrowRight'],1),
 ],
 runner:[
  lesson('jump','Jump before the obstacle','提前起跳','You run automatically. Press Space / ↑ / W, or tap JUMP, to clear obstacles. Jump before contact. The fourth collision fails this chapter; three are allowed. The full race lasts 150 seconds.','角色自动跑步，用Space／↑／W或跳跃按钮躲开障碍。请提前起跳。前3次碰撞可继续，第4次失败；整关150秒。',['Space'],1),
  lesson('keys','A quick, precise response','准确按出提示键','Events first pause the race for a 3-second story and a 3.75-second instruction. Then the race resumes. In this event, press the three highlighted keys within 3 seconds total. A wrong key or timeout gives a new prompt. Try X, then 6, then J.','突发事件先暂停赶课，展示3秒剧情和3.75秒说明，之后恢复总倒计时。这类事件整组按键共3秒；按错或超时刷新提示。试试X、6、J。',['KeyX','Digit6','KeyJ'],3),
  lesson('rps','Win rock, paper, scissors','赢一局石头剪刀布','Choose rock (1), paper (2) or scissors (3). The opponent reveals its move only after you choose. A loss, tie or 4-second timeout repeats the round until you win. Here, try paper against rock.','按1石头、2布、3剪刀；选择后对手才亮出招。输、平局或4秒超时就重新来，直到获胜。教学里试着用布赢石头。',['Digit1','Digit2','Digit3'],1),
  lesson('memory','Remember, then repeat','先记忆，再按顺序复现','See five keys for 2 seconds. Then repeat them in order. Entering the answer has no separate timer, but the 150-second race clock keeps running. A mistake shows a new sequence for 2 seconds.','5个按键只展示2秒，消失后按顺序复现。填写没有单独限时，但150秒总倒计时继续。按错重新生成并展示2秒。',['KeyX','Digit2','ArrowLeft','KeyJ','Digit6'],5),
  lesson('sort','Arrange five daily essentials','排列五件生活用品','Select two positions to swap (keys 1–5 or tap), then check with Enter. Correct places lock; all five reaches the top. Swaps are free. A check adds 1 second at the door if no new correct places are found; previously locked places do not count as new. Try swapping 1 and 2, then Enter.','用1—5或点选两个位置交换物品，再按Enter检查。正确位置锁定，五个全对登顶。交换不罚时；每次检查后没有新增正确位置，门禁罚时+1秒；已锁定的位置不算新增。试着交换1、2，再按Enter。',['Digit1','Digit2','Enter'],3),
  lesson('math','Solve while you climb','答题上楼','Use 1–4 or tap an answer. Maths gets harder: arithmetic, two-digit multiplication, derivatives and an integral. Every wrong maths or IP answer queues exactly 1 second at the door. Try the answer to 12 × 14.','按1—4或点击选项。数学从口算到两位数乘法、导数、积分；数学和猜IP每错一次只累计罚1秒，在门口执行。试着算12×14。',['Digit1','Digit2','Digit3','Digit4'],1),
  lesson('ip','Who is that silhouette?','看轮廓猜角色','The category is a clue. Pick the character name with 1–4 or a tap. Correct answers move you up; wrong answers add 1 second to the door delay. Try recognising the silhouette.','类别是提示，用1—4或点选角色名。答对向上走，答错门口累计罚1秒。现在试着认出轮廓。',['Digit1','Digit2','Digit3','Digit4'],1),
  lesson('puzzle','Finish the face check-in','完成人脸拼图签到','At the door, wait only for your queued penalty, then 2 seconds of loading. Select a face piece and its slot, or drag it. Place all five before the race clock ends. Your successful final placement stops the clock.','门口只等待已累计的罚时，再加载2秒。点击碎片再点位置，或直接拖拽；总时间结束前拼好5块脸部拼图。最后一块正确放入时立即停表。',['Digit1','Digit2','Digit3','Digit4','Digit5'],5),
 ],
 classroom:[
  lesson('observe','Watch the three classmates','观察旁边三位同学','When the professor seeks an answer, you have 4.2 seconds. Choose the same action as any of the three classmates: 1 notes, 2 water, 3 think, 4 laptop, 5 book, 6 pick up. Matching is safe and reduces suspicion. Try one of their actions.','教授找人回答时，有4.2秒选择。模仿旁边三位同学任意一人：1记笔记、2喝水、3思考、4打字、5翻书、6捡东西。选一样的就安全并减怀疑。现在试着模仿其中一位。',['Digit1','Digit2','Digit3','Digit4','Digit5','Digit6'],1),
  lesson('nap','Rest while the professor teaches','教授讲课时补精力','Z starts a nap; Z again or another ordinary action wakes you. Sleep restores energy. Both bars start full and drain slowly after 3 seconds. Only rest while the professor faces the board. Try starting a nap.','Z开始小睡，再按Z或选择其他普通动作醒来。睡觉补精力；两条初始满格，3秒后缓慢消耗。只在教授面向黑板讲课时休息。现在按Z试试。',['KeyZ'],1),
  lesson('wake','Wake up when the professor turns','教授回头，立刻坐好','A visible turn is your warning. Stop sleeping or eating before the question opens. If caught doing either, the attempt ends immediately, even with rescues left. Press Z to wake up now.','教授转身是明显预警。提问开始前必须停止睡觉或吃东西；被抓到这两种行为直接失败，即使还有答题自救机会也一样。现在按Z醒来。',['KeyZ'],1),
  lesson('eat','Refuel with a random snack','随机食物补体力','E starts eating; E again stops. A complete bite takes 1.35 seconds. Burger adds 25 stamina, fries 12.5, drink 8.3. The next food is random. If either bar reaches 40/20/0, 1/2/3 reaction buttons lock until it recovers. Both at zero fails.','E开始吃，再按E停止；1.35秒吃完一次。汉堡补25体力、薯条12.5、饮料8.3，下一个随机。任意一条到40／20／0就锁1／2／3个举动，补充后恢复。两条归零失败。',['KeyE'],1),
  lesson('quiz','Answer to stay in class','答对问题，继续听课','No response, or 100 suspicion, calls you up. Answer one marketing question within 8 seconds, using 1–4 or a tap. Three successful rescues are allowed; the fourth call-out fails. The class and resources pause while answering. Here, pick Price.','不作反应或怀疑到100会被点名。8秒内按1—4或点选正确营销答案。最多三次自救，第4次点名失败。答题时课堂时间和两条状态暂停。这里请选择价格（Price）。',['Digit1','Digit2','Digit3','Digit4'],1),
 ],
 boss:[
  lesson('boss','Dodge the deadline storm','躲开作业雨','Move your mouse or drag a finger: the student follows it. Arrow keys / WASD also work. Survive 35 seconds; a hit fails this attempt. Barrage markers warn before a wave and show a gap. Practise moving into the open lane.','移动鼠标或拖动手指，主角会跟随；方向键或WASD也能移动。坚持35秒，受击失败。密集波次来前会预警并留空隙。现在试着移到空隙。',['ArrowLeft','ArrowRight'],1),
  lesson('skill','Use your charged skill','释放已充满的技能','Each main chapter charges one quarter of the bar. The boss starts with it full. Q or the skill button activates your equipped ability once per attempt. Bought skills stay unlocked; retrying the boss restores its use. Try Q now.','每个主关通关积攒四分之一，Boss开始时充满。按Q或技能按钮，释放已装备技能，每次挑战可用一次。购买的技能永久解锁，重试Boss可重新使用。现在按Q试试。',['KeyQ'],1),
 ],
};
/** No session, reward or wall-clock access: a lesson can never mutate the real run. */
export class GuidedPractice{
 chapter:ChapterId;index=0;auto=true;age=0;progress=0;complete=false;mistake=false;pointerX=240;pointerY=290;pressed:string[]=[];lastSide='';pieceSelection:number|null=null;private held=new Set<string>();
 constructor(chapter:ChapterId){this.chapter=chapter}
 get lesson(){return LESSONS[this.chapter][this.index]}
 get count(){return LESSONS[this.chapter].length}
 get memoryVisible(){return this.lesson.kind==='memory'&&this.age<2}
 private move(dx:number,dy:number){
  const x=Math.max(45,Math.min(755,this.pointerX+dx)),y=Math.max(94,Math.min(345,this.pointerY+dy));
  if(this.lesson.kind==='metro'&&x>374&&x<466&&y>158&&y<264){this.mistake=true;return}
  this.pointerX=x;this.pointerY=y;
  this.progress=this.lesson.kind==='metro'?x>=614&&y<=145?1:0:Math.hypot(x-240,y-290)>85?1:0;
 }
 setMode(auto:boolean){this.auto=auto;this.reset()}
 reset(){this.age=0;this.progress=0;this.complete=false;this.mistake=false;this.pressed=[];this.lastSide='';this.pieceSelection=null;this.pointerX=240;this.pointerY=290;this.held.clear()}
 step(delta:number){this.index=(this.index+delta+this.count)%this.count;this.reset()}
 release(code:string){this.held.delete(code)}
 clearInput(){this.held.clear()}
 key(code:string,held=false){
  if(this.auto||this.complete)return false;if(held)this.held.add(code);
  const l=this.lesson,k=l.kind,aliases:Record<string,string>={KeyA:'ArrowLeft',KeyD:'ArrowRight',KeyW:k==='jump'?'Space':'ArrowUp',KeyS:'ArrowDown',ArrowUp:k==='jump'?'Space':'ArrowUp'};code=aliases[code]||code;
  if(!l.keys.includes(code))return false;
  if(k==='escape'){if(this.lastSide===code)return false;this.lastSide=code;this.progress++;}
  else if(k==='keys'||k==='memory'||k==='sort'){
   if(k==='memory'&&this.memoryVisible)return false;
   if(code!==l.keys[this.progress]){this.progress=0;this.pressed=[];this.mistake=true;if(k==='memory')this.age=0;return false}this.progress++;
  }else if(k==='observe'){if(!['Digit1','Digit2','Digit5'].includes(code)){this.mistake=true;return false}this.progress=1;}
  else if(k==='math'||k==='ip'||k==='rps'||k==='quiz'){
   const answer=k==='math'?'Digit3':k==='ip'?'Digit2':k==='rps'?'Digit2':'Digit1';if(code!==answer){this.mistake=true;return false}this.progress=1;
  }else if(k==='puzzle'){
   const piece=Number(code.slice(-1))-1;if(this.pieceSelection===null){if(piece<this.progress)return false;this.pieceSelection=piece;this.pressed.push(code);return true}
   if(piece!==this.pieceSelection||piece!==this.progress){this.mistake=true;this.pieceSelection=null;return false}this.pieceSelection=null;this.progress++;
  }else if(k==='dodge'||k==='metro'||k==='boss'){if(k==='dodge'&&this.age<1.25)return false;this.move(code==='ArrowLeft'?-55:code==='ArrowRight'?55:0,code==='ArrowUp'?-45:code==='ArrowDown'?45:0);}
  else {this.progress++;}
  this.pressed.push(code);this.mistake=false;this.complete=this.progress>=l.goal;return true;
 }
 pointer(x:number,y:number){if(this.auto||this.lesson.kind!=='boss'||this.complete)return;this.pointerX=x;this.pointerY=y;if(Math.hypot(x-240,y-290)>85){this.progress=1;this.complete=true}}
 tick(dt:number){
  if(!Number.isFinite(dt)||dt<=0)return;this.age+=dt;
  if(this.auto){if(this.age>=6.5)this.step(1);return;}
  if(['dodge','metro','boss'].includes(this.lesson.kind)&&!this.complete){if(this.lesson.kind==='dodge'&&this.age<1.25)return;for(const k of this.held){const aliases:Record<string,string>={KeyA:'ArrowLeft',KeyD:'ArrowRight',KeyW:'ArrowUp',KeyS:'ArrowDown'},key=aliases[k]||k;this.move(key==='ArrowLeft'?-80*dt:key==='ArrowRight'?80*dt:0,key==='ArrowUp'?-80*dt:key==='ArrowDown'?80*dt:0);}if(this.progress>=this.lesson.goal)this.complete=true}
 }
}

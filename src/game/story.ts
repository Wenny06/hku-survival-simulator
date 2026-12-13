import type {ChapterId} from './device-progress.ts';
export const CALLOUT_LINES=[
 {en:'Third row. Lend us your wisdom?',zh:'第三排这位，借你的智慧一用？'},
 {en:'You nodded. That sounds promising.',zh:'你刚刚点头了，看来很有把握。'},
 {en:'Let us hear your take on this.',zh:'这题，听听你的看法。'},
 {en:'A fresh perspective, please. Yours.',zh:'来一点新思路，就从你开始。'},
 {en:'Your group needs a hero. Any thoughts?',zh:'小组需要一位英雄，你怎么看？'},
 {en:'What would you tell the customer?',zh:'如果面对客户，你会怎么说？'},
 {en:'I have a feeling you know this one.',zh:'我有种预感，这题你会。'},
 {en:'One small question. One brave student.',zh:'一个小问题，一位勇敢的同学。'},
 {en:'Would you walk us through it?',zh:'请你带大家梳理一下？'},
 {en:'The microphone has chosen you.',zh:'麦克风，选择了你。'},
 {en:'Your notebook looks confident.',zh:'你的笔记看起来很有信心。'},
 {en:'Let us put that thinking face to work.',zh:'思考得这么认真，分享一下吧。'},
 {en:'Our target segment: students avoiding eye contact.',zh:'今天的目标客群：正在躲避眼神的同学。'},
 {en:'Your silence has excellent brand consistency.',zh:'你的沉默，品牌一致性做得不错。'},
 {en:'A quick answer. No pitch deck required.',zh:'简单回答就好，不用做提案幻灯片。'},
 {en:'You look ready. My sample size is one.',zh:'你看起来准备好了。我的样本量是一。'},
 {en:'Let us convert that nod into an answer.',zh:'把刚才那个点头，转化成一个答案吧。'},
 {en:'This is a question, not a surprise group project.',zh:'只是一个问题，暂时还不是突发小组作业。'},
 {en:'We have reached the audience participation stage.',zh:'现在进入受众参与环节。就是你。'},
 {en:'No need to go viral. Just speak to this room.',zh:'不用出圈，让这间教室听见就行。'},
 {en:'Your coffee has had enough time to position itself.',zh:'你的咖啡已经完成定位了，轮到你了。'},
 {en:'Consider this a very small focus group.',zh:'就当参加一个规模很小的焦点小组吧。'},
 {en:'The customer journey currently leads to your desk.',zh:'这条顾客旅程，目前走到了你的桌前。'},
 {en:'One insight, please. We can segment the panic later.',zh:'先分享一个洞察，紧张情绪稍后再细分。'},
] as const;
export const STORY_LINES:Record<ChapterId,{win:{en:string;zh:string};loss:{en:string;zh:string};skip:{en:string;zh:string}}>={
 alarm:{win:{en:'Wide awake. Eventually.',zh:'好吧，这次是真的醒了。'},loss:{en:'Snooze won this round.',zh:'这一回合，回笼觉赢了。'},skip:{en:'A friend calls. This time, you wake up.',zh:'朋友的电话来了。这次，你终于醒了。'}},
 metro:{win:{en:'Doors closing. You are inside.',zh:'门关了。还好，你在里面。'},loss:{en:'The train has other plans.',zh:'这班车，有它自己的安排。'},skip:{en:'Next train, same adventure.',zh:'换下一班车，冒险继续。'}},
 runner:{win:{en:'Present. Breathless, but present.',zh:'人在。气喘吁吁，但人在。'},loss:{en:'The check-in clock got there first.',zh:'签到的DDL，比你先到。'},skip:{en:'A classmate saves you a seat.',zh:'同学替你留了座，快进去吧。'}},
 classroom:{win:{en:'Class dismissed. Exhale.',zh:'下课了。终于能呼吸了。'},loss:{en:'Let us continue this after class.',zh:'这件事，我们课后再聊。'},skip:{en:'The bell rings. Today, that is enough.',zh:'下课铃响了。今天，先到这里。'}},
 boss:{win:{en:'Submitted. Somehow.',zh:'交上了。总之，交上了。'},loss:{en:'You are now part of the reading list.',zh:'你已经变成阅读清单的一部分了。'},skip:{en:'One extension. A little room to breathe.',zh:'获得一次延期，终于能喘口气。'}},
};
/** A reply contains the selected student's own words. It carries no professor
 * narration and, like every beat, advances only through active simulation time. */
export type StoryKind='callout'|'reply'|'failure'|'success'|'continue';
export const PLAYER_REPLY_SECONDS=1.6;
export class StoryBeat{
 elapsed=0;kind:StoryKind;chapter:ChapterId;line:{en:string;zh:string};duration:number;attemptId:number;
 constructor(kind:StoryKind,chapter:ChapterId,line:{en:string;zh:string},duration:number,attemptId:number){this.kind=kind;this.chapter=chapter;this.line=line;this.duration=duration;this.attemptId=attemptId}
 tick(dt:number){if(Number.isFinite(dt)&&dt>0)this.elapsed=Math.min(this.duration,this.elapsed+dt)}
 get done(){return this.elapsed>=this.duration-1e-8}
 get progress(){return Math.min(1,this.elapsed/this.duration)}
}

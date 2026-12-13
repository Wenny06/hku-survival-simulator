import type {StudentId} from './config.ts';
import {studentThoughtPool} from './student-thoughts-v62.ts';
export {STUDENT_THOUGHTS,PERSONALITY_STUDENT_IDS} from './student-thoughts-v62.ts';
export type ThoughtContext='alarm'|'metro'|'metro-bump'|'runner'|'runner-bump'|'door'|'classroom'|'hungry'|'tired'|'boss';
export const THOUGHTS:Record<ThoughtContext,readonly {en:string;zh:string}[]>={
  "alarm": [
    {
      "en": "My bed has excellent student retention.",
      "zh": "我的床，学生留存率很高。"
    },
    {
      "en": "Five more minutes is a trap.",
      "zh": "再睡五分钟，都是骗人的。"
    },
    {
      "en": "Why does morning happen so early?",
      "zh": "早晨为什么来得这么早。"
    },
    {
      "en": "I am awake in principle.",
      "zh": "原则上，我已经醒了。"
    },
    {
      "en": "My pillow has a very strong argument.",
      "zh": "枕头的论点，实在很有说服力。"
    },
    {
      "en": "Alarm, we need to talk.",
      "zh": "闹钟，我们需要谈谈。"
    },
    {
      "en": "This meeting could have been a dream.",
      "zh": "这场早晨，本来可以在梦里开。"
    },
    {
      "en": "I was winning that dream.",
      "zh": "刚才那个梦，我明明快赢了。"
    },
    {
      "en": "Do deadlines come with a snooze button?",
      "zh": "DDL能不能也带个贪睡键？"
    },
    {
      "en": "The alarm has never missed attendance.",
      "zh": "这个闹钟，从来不缺勤。"
    },
    {
      "en": "Left. Right. Stay employed, alarm.",
      "zh": "左边，右边。闹钟，保住你的工作。"
    },
    {
      "en": "My first negotiation of the day.",
      "zh": "今天第一场谈判：和被窝。"
    },
    {
      "en": "My duvet is offering an extension.",
      "zh": "被子正在给我申请延期。"
    },
    {
      "en": "Attendance is calling. Literally.",
      "zh": "签到正在召唤我，真的。"
    },
    {
      "en": "Morning has poor timing.",
      "zh": "早晨出现得，不太是时候。"
    }
  ],
  "metro": [
    {
      "en": "Standing room. Premium education.",
      "zh": "站票体验，高等教育。"
    },
    {
      "en": "Did the whole city choose my train?",
      "zh": "全香港都来坐这班车了吗！"
    },
    {
      "en": "Tiny gap. Big ambitions.",
      "zh": "缝隙虽小，我的求学之心很大。"
    },
    {
      "en": "Demand is strong. Supply is one doorway.",
      "zh": "需求很旺盛，供给只有一扇门。"
    },
    {
      "en": "Excuse me… academically urgent!",
      "zh": "借过借过，上学急用！"
    },
    {
      "en": "The exit is a networking event.",
      "zh": "这个通道，怎么像大型社交现场。"
    },
    {
      "en": "I am now part of the passenger forecast.",
      "zh": "我已成为客流预测的一部分。"
    },
    {
      "en": "I can see the door. That counts as hope.",
      "zh": "看得见车门，就还有希望。"
    },
    {
      "en": "One gap at a time. One train to catch.",
      "zh": "一个缝一个缝挤，一班车一班车赶。"
    },
    {
      "en": "A direct route to character building.",
      "zh": "这是一条直达意志锻炼的路线。"
    },
    {
      "en": "A suitcase has taken my personal space.",
      "zh": "我的个人空间，被行李箱签收了。"
    },
    {
      "en": "My train is leaving with or without my degree.",
      "zh": "列车不会等我的学位一起出发。"
    },
    {
      "en": "No seats. Plenty of personal growth.",
      "zh": "座位没有，成长空间很大。"
    },
    {
      "en": "Please form a gap, not a group project.",
      "zh": "请留一道缝，别在这里组队了。"
    },
    {
      "en": "My commute is doing market research.",
      "zh": "通勤，正在替我做市场调查。"
    }
  ],
  "metro-bump": [
    {
      "en": "A warm welcome from another backpack.",
      "zh": "来自另一个书包的热情欢迎。"
    },
    {
      "en": "Personal space has left the station.",
      "zh": "我的个人空间已经先下车了。"
    },
    {
      "en": "Please, my class is calling.",
      "zh": "别挡路呀，我的课在召唤我。"
    },
    {
      "en": "That introduction was very physical.",
      "zh": "这个自我介绍，肢体语言很多。"
    },
    {
      "en": "An unexpected group meeting.",
      "zh": "一次猝不及防的小组碰头。"
    },
    {
      "en": "Sorry! My timetable is driving.",
      "zh": "不好意思，是课表在驾驶我。"
    },
    {
      "en": "I have reached peak engagement.",
      "zh": "我的互动参与度，已经拉满了。"
    },
    {
      "en": "That was not a speed boost.",
      "zh": "这个接触，并没有给我加速。"
    },
    {
      "en": "I would like one centimetre of space.",
      "zh": "我申请一厘米的生存空间。"
    },
    {
      "en": "My shoulder has joined a study group.",
      "zh": "我的肩膀，已经加入学习小组。"
    },
    {
      "en": "My bag just made a new friend.",
      "zh": "我的书包，刚刚交了个朋友。"
    },
    {
      "en": "No collision credit, unfortunately.",
      "zh": "可惜撞人不算体育学分。"
    },
    {
      "en": "A contact hour without the credit.",
      "zh": "接触时长有了，学分没有。"
    },
    {
      "en": "Deep breath. Find another gap.",
      "zh": "深呼吸，再找一条缝。"
    },
    {
      "en": "This is not the networking I prepared for.",
      "zh": "我准备的社交，不包括这种贴近。"
    }
  ],
  "runner": [
    {
      "en": "My punctuality is currently in beta.",
      "zh": "我的准时系统，还在测试阶段。"
    },
    {
      "en": "My cardio credit starts now.",
      "zh": "这算不算体育学分？"
    },
    {
      "en": "Legs, this is your moment.",
      "zh": "双腿，成败在此一举。"
    },
    {
      "en": "The elevator and I have different goals.",
      "zh": "我和电梯，目标不太一致。"
    },
    {
      "en": "Coffee later. Class first.",
      "zh": "咖啡待会儿，先保住签到。"
    },
    {
      "en": "I definitely packed the running shoes… right?",
      "zh": "我今天穿的，应该算跑鞋吧？"
    },
    {
      "en": "A brisk walk, according to my CV.",
      "zh": "简历里，这叫快走。"
    },
    {
      "en": "A practical lesson in time management.",
      "zh": "时间管理，正在进行实操教学。"
    },
    {
      "en": "The corridor is longer before an early class.",
      "zh": "早八之前，走廊怎么格外长。"
    },
    {
      "en": "I have outsourced calm to my future self.",
      "zh": "冷静这件事，外包给未来的我。"
    },
    {
      "en": "A clear path. My favourite campus feature.",
      "zh": "畅通的路，才是最好的校园设施。"
    },
    {
      "en": "Keep the bag close. Keep the deadline closer.",
      "zh": "书包抓紧，DDL盯紧。"
    },
    {
      "en": "My legs did not attend the planning meeting.",
      "zh": "双腿，没有参加刚才的规划会议。"
    },
    {
      "en": "I can panic after check-in.",
      "zh": "先签到，其他的等会儿再慌。"
    },
    {
      "en": "The DDL has better acceleration.",
      "zh": "DDL的加速性能，比我好。"
    }
  ],
  "runner-bump": [
    {
      "en": "A field test of campus furniture.",
      "zh": "校园家具的实地测试，完成。"
    },
    {
      "en": "Who put that there?!",
      "zh": "是谁把它放在这里的！"
    },
    {
      "en": "Graceful. Absolutely graceful.",
      "zh": "优雅，刚才非常优雅。"
    },
    {
      "en": "That was an unplanned learning outcome.",
      "zh": "这是一个未规划的学习成果。"
    },
    {
      "en": "That box was not on my timetable.",
      "zh": "这只纸箱，不在我的课表上。"
    },
    {
      "en": "My dignity will catch up later.",
      "zh": "尊严先放一放，等会儿再捡。"
    },
    {
      "en": "My knees would like the risk assessment.",
      "zh": "我的膝盖，想看看风险评估。"
    },
    {
      "en": "A small detour for my kneecaps.",
      "zh": "给膝盖安排了一次意外绕路。"
    },
    {
      "en": "Still standing. Still technically running.",
      "zh": "还站着，严格来说还在赶路。"
    },
    {
      "en": "Good news: the floor is still there.",
      "zh": "好消息，地板还在。"
    },
    {
      "en": "Next obstacle, I will jump first.",
      "zh": "下一个障碍，我一定先起跳。"
    },
    {
      "en": "The floor and I are getting too familiar.",
      "zh": "我和地板，已经有点过于熟悉。"
    },
    {
      "en": "An obstacle has expressed its opinion.",
      "zh": "障碍物，发表了自己的意见。"
    },
    {
      "en": "Focus. The attendance clock does not care.",
      "zh": "稳住，签到钟可不管我摔得多优雅。"
    },
    {
      "en": "My route now includes interpretive dance.",
      "zh": "我的路线，现在包含即兴舞蹈。"
    }
  ],
  "door": [
    {
      "en": "My face has entered quality control.",
      "zh": "我的脸，进入了质检环节。"
    },
    {
      "en": "The door! Almost human again.",
      "zh": "终于到门口了，快有个人样了。"
    },
    {
      "en": "My face just needs a moment.",
      "zh": "给我的脸一点时间。"
    },
    {
      "en": "Attendance is one loading bar away.",
      "zh": "我和出勤，只差一条进度条。"
    },
    {
      "en": "One door away from pretending I am calm.",
      "zh": "只差一道门，就能假装很从容。"
    },
    {
      "en": "Student card. Please be in this bag.",
      "zh": "学生卡，请务必在这个包里。"
    },
    {
      "en": "Please accept this face as a draft.",
      "zh": "这张脸，请先按草稿接收。"
    },
    {
      "en": "Almost there. Do not celebrate yet.",
      "zh": "快到了，先别急着庆祝。"
    },
    {
      "en": "This is my face before the first coffee.",
      "zh": "这是第一杯咖啡之前的我。"
    },
    {
      "en": "The door is reviewing my application.",
      "zh": "门，正在审核我的申请。"
    },
    {
      "en": "Please recognise the effort, camera.",
      "zh": "摄像框，请识别一下我的努力。"
    },
    {
      "en": "A classroom door has never looked so good.",
      "zh": "教室的门，从来没这么好看过。"
    },
    {
      "en": "I brought my face. That should help.",
      "zh": "我把脸带来了，应该有用。"
    },
    {
      "en": "Present. Soon. Very soon.",
      "zh": "人在，马上就到，很快了。"
    },
    {
      "en": "Identity confirmed. Composure pending.",
      "zh": "身份已确认，从容待审核。"
    }
  ],
  "classroom": [
    {
      "en": "My confidence is currently on loan.",
      "zh": "这份自信，目前是借来的。"
    },
    {
      "en": "Present in body. Working on the rest.",
      "zh": "人到了，灵魂正在赶来。"
    },
    {
      "en": "That slide looks very important.",
      "zh": "这一页看起来就很重要。"
    },
    {
      "en": "I have strong opinions about staying seated.",
      "zh": "对于继续坐着，我很有立场。"
    },
    {
      "en": "Please admire someone else’s notes.",
      "zh": "教授，请欣赏别人的笔记。"
    },
    {
      "en": "Three neighbours. Surely one knows the vibe.",
      "zh": "旁边三位，总有人懂现在的气氛。"
    },
    {
      "en": "I am taking notes on not being noticed.",
      "zh": "我在认真记，怎样不被注意。"
    },
    {
      "en": "Nod naturally. Not like a dashboard toy.",
      "zh": "点头要自然，别像车载摆件。"
    },
    {
      "en": "My notes are mostly a survival plan.",
      "zh": "我的笔记，主要是一份生存计划。"
    },
    {
      "en": "The microphone has excellent reach.",
      "zh": "这个麦克风，业务范围很广。"
    },
    {
      "en": "A thoughtful face is still participation.",
      "zh": "深思熟虑的表情，也算参与吧。"
    },
    {
      "en": "I support learning from a safe distance.",
      "zh": "我支持保持安全距离地学习。"
    },
    {
      "en": "I understand the slide emotionally.",
      "zh": "这张幻灯片，我在情感上理解了。"
    },
    {
      "en": "The microphone looks busy. Good.",
      "zh": "麦克风正忙着，很好。"
    },
    {
      "en": "My participation is mostly atmospheric.",
      "zh": "我的课堂参与，主要靠气氛。"
    }
  ],
  "hungry": [
    {
      "en": "My stomach has bypassed management.",
      "zh": "我的胃，已经越级汇报了。"
    },
    {
      "en": "My stomach has a follow-up question.",
      "zh": "我的胃也有一个追问。"
    },
    {
      "en": "A tiny snack. A major strategy.",
      "zh": "一小口零食，一大战略。"
    },
    {
      "en": "A burger is a short-term investment.",
      "zh": "这个汉堡，是一笔短期投资。"
    },
    {
      "en": "Breakfast is a stakeholder too.",
      "zh": "早餐，也是重要利益相关者。"
    },
    {
      "en": "Can I expense this burger as tuition?",
      "zh": "这个汉堡，能不能算进学费里？"
    },
    {
      "en": "The fries have a clear value proposition.",
      "zh": "这份薯条，价值主张很明确。"
    },
    {
      "en": "An urgent internal food request.",
      "zh": "来自身体内部的紧急补给申请。"
    },
    {
      "en": "Fries are very convincing motivation.",
      "zh": "薯条，是一种很有说服力的动力。"
    },
    {
      "en": "My lunch budget has become a strategy.",
      "zh": "我的午饭预算，已经上升为战略。"
    },
    {
      "en": "My attention needs fuel, apparently.",
      "zh": "看来专注力，也需要加油。"
    },
    {
      "en": "A quiet bite. A loud stomach.",
      "zh": "吃得很轻，肚子叫得很响。"
    },
    {
      "en": "A small bite with measurable returns.",
      "zh": "轻轻一口，回报可衡量。"
    },
    {
      "en": "One snack. Then back to looking prepared.",
      "zh": "补一口，再继续假装准备充分。"
    },
    {
      "en": "I am feeding the group project manager.",
      "zh": "我在给小组项目经理投喂。"
    }
  ],
  "tired": [
    {
      "en": "My brain has enabled energy-saving mode.",
      "zh": "大脑，已开启节能模式。"
    },
    {
      "en": "My eyelids have their own deadline.",
      "zh": "眼皮也有自己的截止时间。"
    },
    {
      "en": "Just resting my… focus.",
      "zh": "我只是在休息……专注力。"
    },
    {
      "en": "I am listening with the lights dimmed.",
      "zh": "我在听，只是灯光调暗了。"
    },
    {
      "en": "My brain is buffering the next slide.",
      "zh": "大脑正在缓冲下一张幻灯片。"
    },
    {
      "en": "A power nap is still a power move.",
      "zh": "短暂补觉，也是一种有力行动。"
    },
    {
      "en": "My focus has requested annual leave.",
      "zh": "我的专注力，提交了年假申请。"
    },
    {
      "en": "Please let that be a long explanation.",
      "zh": "教授，这一段请讲得久一点。"
    },
    {
      "en": "I can hear the slide. That counts.",
      "zh": "我能听见幻灯片，这也算吧。"
    },
    {
      "en": "This blink includes a short holiday.",
      "zh": "这次眨眼，附赠一个短假。"
    },
    {
      "en": "Eyes open. Thoughts still loading.",
      "zh": "眼睛已睁开，想法加载中。"
    },
    {
      "en": "A very brief meeting with my dreams.",
      "zh": "和梦境开一个非常简短的会。"
    },
    {
      "en": "I have minimised all background thoughts.",
      "zh": "后台想法，已经全部最小化。"
    },
    {
      "en": "Do not let the head drop. Not now.",
      "zh": "脑袋别垂下去，现在还不行。"
    },
    {
      "en": "My eyelids are negotiating a merger.",
      "zh": "我的上下眼皮，正在谈合并。"
    }
  ],
  "boss": [
    {
      "en": "The DDL has discovered air delivery.",
      "zh": "DDL发现了空中配送。"
    },
    {
      "en": "Why are they all due this week?!",
      "zh": "怎么全都这周交？！"
    },
    {
      "en": "Group work, please find another group.",
      "zh": "小组作业，去找别的组吧！"
    },
    {
      "en": "My workload has become weather.",
      "zh": "我的工作量，已经成为天气。"
    },
    {
      "en": "I am not an attachment!",
      "zh": "我本人不是附件！"
    },
    {
      "en": "My timetable did not mention falling deadlines.",
      "zh": "课表可没说DDL会从天上掉下来。"
    },
    {
      "en": "This is aggressive assignment distribution.",
      "zh": "这个作业分发方式，很积极。"
    },
    {
      "en": "One gap. One chance to breathe.",
      "zh": "找到一个空隙，就能喘一口气。"
    },
    {
      "en": "Presentation, please take a number.",
      "zh": "展示作业，请先取号排队。"
    },
    {
      "en": "An extension would improve the forecast.",
      "zh": "延期，可以改善目前的天气预报。"
    },
    {
      "en": "I would like to unsubscribe from assignments.",
      "zh": "我想取消订阅本周作业。"
    },
    {
      "en": "My mouse is now my life plan.",
      "zh": "我的鼠标，现在就是我的人生规划。"
    },
    {
      "en": "I am moving my body of work.",
      "zh": "我正在移动，我的作业承载体。"
    },
    {
      "en": "Submit nothing. Dodge everything.",
      "zh": "先别交了，先躲过去。"
    },
    {
      "en": "The inbox has developed gravity.",
      "zh": "收件箱，已经学会重力了。"
    }
  ]
};
export class ThoughtBubble{
 context:ThoughtContext='metro';line={en:'',zh:''};remaining=0;elapsed=0;private indexes=new Map<string,number>();
 /** Main gameplay passes the actual student ID, not its four-student template.
  * The no-ID form remains available to archived callers of the generic bank. */
 show(context:ThoughtContext,student?:StudentId){if(this.remaining>0)return false;this.context=context;const own=student?studentThoughtPool(student,context):[],pool=own.length?own:THOUGHTS[context],key=(own.length?student:'legacy')+':'+context,index=this.indexes.get(key)||0;this.line=pool[index%pool.length];this.indexes.set(key,index+1);this.remaining=3.2;this.elapsed=0;return true}
 tick(dt:number){if(Number.isFinite(dt)&&dt>0){this.elapsed+=dt;this.remaining=Math.max(0,this.remaining-dt)}}
 clear(){this.remaining=0;this.elapsed=0}
}

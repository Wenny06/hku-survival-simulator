import type {StudentId} from './game/config.ts';

export type VNEmotion='happy'|'worried'|'determined'|'neutral';
export type VNSide='left'|'right';
export interface DialogueLine{en:string;zh:string}
export const ENCOUNTER_DIALOGUE_SECONDS=4.8;
export interface VNDialogOptions{
 side:VNSide;name:string;line:string;portraitUrl:string;emotion?:VNEmotion;
 /** Dialogue portraits are busts; legacy full-body assets can opt into a closer crop. */
 portraitKind?:'bust'|'full'|'creature';secondaryPortraitUrl?:string;
 progress?:number;lineId?:string;actionHtml?:string;counterHtml?:string;choicesHtml?:string;
 thought?:string;theme?:'campus'|'classroom';turn?:number;
}
const esc=(s:string)=>s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]!));
/** One grounded visual-novel layout. Names follow their speakers and artwork
 * lives above the text surface, never inside or behind the question copy. */
export function renderVNDialog(o:VNDialogOptions){
 const side=o.side==='right'?'right':'left',emotion=o.emotion||'neutral',question=!!o.choicesHtml;
 const progress=Number.isFinite(o.progress)?Math.max(0,Math.min(1,o.progress!)):0;
 return `<section class="vn52-stage vn52-${side} vn52-${o.theme||'campus'} ${question?'vn52-with-choices':''} ${o.secondaryPortraitUrl?'vn52-dual':''}" role="${question?'dialog':'status'}" ${question?'aria-modal="true"':''} data-speaker-side="${side}" data-dialogue-turn="${o.turn??0}">${o.secondaryPortraitUrl?`<div class="vn52-secondary vn52-secondary-${side==='left'?'right':'left'}"><img src="${esc(o.secondaryPortraitUrl)}" alt="" draggable="false"></div>`:''}<div class="vn52-figure vn52-emotion-${emotion} ${o.portraitKind==='full'?'vn52-full-crop':o.portraitKind==='creature'?'vn56-creature':''}" aria-hidden="true"><img src="${esc(o.portraitUrl)}" alt="" draggable="false"><i class="vn52-expression-mark"></i></div>${o.counterHtml?`<div class="vn52-counter">${o.counterHtml}</div>`:''}${o.thought?`<p class="vn52-thought">${esc(o.thought)}</p>`:''}<div class="vn52-box"><span class="vn52-speaker">${esc(o.name)}</span><div class="vn52-ornament" aria-hidden="true"><i></i><i></i></div><p class="vn52-line"${o.lineId?` id="${esc(o.lineId)}"`:''}>${esc(o.line)}</p>${o.choicesHtml?`<div class="vn52-choices">${o.choicesHtml}</div>`:''}${o.progress!==undefined?`<div class="vn52-progress" aria-hidden="true"><i style="width:${progress*100}%"></i></div>`:''}${o.actionHtml?`<div class="vn52-actions">${o.actionHtml}</div>`:''}</div></section>`;
}

export const portraitAssetKey=(student:StudentId,emotion:VNEmotion='neutral')=>emotion==='neutral'?`char-${student}-portrait`:`v52-portrait-${student}-${emotion}`;
export interface EncounterDialogueBeat{
 side:VNSide;name:DialogueLine;line:DialogueLine;emotion:VNEmotion;portraitKey:string;
 index:number;progress:number;
}
interface EncounterConversation{npc:DialogueLine;npcKey:string;npcLine:DialogueLine;playerLine:DialogueLine}
/** The vendor's three signature lines are kept verbatim across opening/outcome. */
export const SAUSAGE_VENDOR_QUOTES_V76=[
 '规矩不能坏，吃了不烧心',
 '先把规矩立住，路才能越走越宽',
 '不怕亏钱么？怕。更怕账本理不清',
] as const;
export const ENCOUNTER_CONVERSATIONS:Record<string,EncounterConversation>={
 assignment:{npc:{en:'CLASSMATE',zh:'同学'},npcKey:'v2-event-assignment',npcLine:{en:'You saved my deadline. See you in class!',zh:'你救了我的DDL！教室见！'},playerLine:{en:'Deal. Next deadline: getting to class.',zh:'说好了。下一条DDL：赶到教室。'}},
 grandmother:{npc:{en:'GRANDMA',zh:'婆婆'},npcKey:'v3-grandmother-helped',npcLine:{en:'Steady on my feet again. Thank you, dear.',zh:'这下站稳了，谢谢你呀，同学。'},playerLine:{en:'Take your time. I will do the rushing.',zh:'您慢慢走。着急的部分，交给我。'}},
 vendor:{npc:{en:'LUNCH AUNTIE',zh:'韩餐阿姨'},npcKey:'v2-event-vendor',npcLine:{en:'The path is clear! Come back when class is over.',zh:'通道让开啦！下课记得回来吃饭。'},playerLine:{en:'After class. Please save me a seat—and lunch.',zh:'下课就来。先帮我留住午饭！'}},
 classmate:{npc:{en:'CLASSMATE',zh:'同学'},npcKey:'v2-event-classmate',npcLine:{en:'Thanks for staying. A staff member is on the way.',zh:'谢谢你陪着我，职员已经过来了。'},playerLine:{en:'You are not on your own. Text me after class.',zh:'你不是一个人。下课记得找我。'}},
 books:{npc:{en:'BOOK OWNER',zh:'课本的主人'},npcKey:'v2-event-books',npcLine:{en:'All my reading is back in the bag. You are a star!',zh:'课本都收好了！你真是救星。'},playerLine:{en:'One reading list rescued. One attendance to save.',zh:'救回一份阅读清单，再去救我的签到。'}},
 visitor:{npc:{en:'VISITING STUDENT',zh:'访校同学'},npcKey:'v2-event-visitor',npcLine:{en:'That way? Brilliant. I would still be circling!',zh:'往那边走？太好了，我刚才一直在绕圈。'},playerLine:{en:'Follow that sign. I will race you to class!',zh:'认准那个指示牌。教室见，我先冲啦！'}},
 'travel-card':{npc:{en:'COMMUTER',zh:'赶路的同学'},npcKey:'v2-event-books',npcLine:{en:'My travel card! That would have been a long walk.',zh:'我的交通卡！差一点就要走路回家了。'},playerLine:{en:'Card returned. My attendance is still out there.',zh:'卡已归位。我的签到，还在前方。'}},
 janitor:{npc:{en:'UNCLE CHAN',zh:'清洁大爷'},npcKey:'v53-event-janitor',npcLine:{en:'Dry path ready. Careful now, and good luck in class!',zh:'干爽的路清出来啦。小心走，上课加油！'},playerLine:{en:'Thanks, Uncle Chan. Safe steps, then quick steps.',zh:'谢谢大爷！先走稳，再赶路。'}},
 'lost-kitten':{npc:{en:'CAMPUS GUARD',zh:'保安叔叔'},npcKey:'v53-event-lost-kitten',npcLine:{en:'Its owner is on the way. Our tiny commuter is safe.',zh:'主人正赶过来。我们的小乘客安全啦。'},playerLine:{en:'One reunion arranged. My classroom is next.',zh:'安排好一场团圆，再去安排我的签到。'}},
 'sausage-vendor':{npc:{en:'SAUSAGE UNCLE',zh:'烤肠大爷'},npcKey:'v76-event-sausage-vendor',npcLine:{en:'Afraid of losing money? Yes. An unclear ledger scares me more.',zh:SAUSAGE_VENDOR_QUOTES_V76[2]},playerLine:{en:'Ledger balanced. Now for my attendance account.',zh:'账本理清了，轮到我的出勤账了。'}},
 'stray-kitten':{npc:{en:'CAMPUS KITTEN',zh:'无主小猫'},npcKey:'v56-event-stray-kitten',npcLine:{en:'Meow meow meow (Thank you, human. Five-star service.)',zh:'喵喵喵（谢谢你，人。五星好评。）'},playerLine:{en:'A five-star review. My attendance could use one too.',zh:'五星好评收到了，我的签到也想要一个。'}},
};
/** Two readable exchanges, with the NPC on the right and student on the left.
 * Only elapsed simulation time advances the dialogue; the parent controls pause. */
export function encounterDialogueBeat(kind:string,elapsed:number,student:StudentId,playerName:string):EncounterDialogueBeat{
 const q=ENCOUNTER_CONVERSATIONS[kind]||ENCOUNTER_CONVERSATIONS.assignment;
 const safe=Number.isFinite(elapsed)?Math.max(0,elapsed):0,index=safe<ENCOUNTER_DIALOGUE_SECONDS/2?0:1;
 const progress=Math.min(1,(safe-index*(ENCOUNTER_DIALOGUE_SECONDS/2))/(ENCOUNTER_DIALOGUE_SECONDS/2));
 return index===0?{side:'right',name:q.npc,line:q.npcLine,emotion:'happy',portraitKey:q.npcKey,index,progress}:{side:'left',name:{en:playerName,zh:playerName},line:q.playerLine,emotion:kind==='classmate'?'determined':'happy',portraitKey:portraitAssetKey(student,kind==='classmate'?'determined':'happy'),index,progress};
}

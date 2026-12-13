import {RUNNER_CONFIG,encounterStorySeconds} from './game/runner-v2.ts';
import {ENCOUNTER_CONVERSATIONS,SAUSAGE_VENDOR_QUOTES_V76,type DialogueLine,type VNSide} from './dialogue-v52.ts';

interface ArrivalConversation{npcLine:DialogueLine;playerLine:DialogueLine}
/** Short opening exchanges describe the incident itself. The following instruction
 * card explains whichever one of the nine available minigames was sampled. */
export const ENCOUNTER_ARRIVALS:Record<string,ArrivalConversation>={
 assignment:{npcLine:{en:'The deadline is now! Can you help me sort this?',zh:'马上到DDL了！能帮我理一理吗？'},playerLine:{en:'One quick hand. Then we both run to class.',zh:'帮你一把，然后一起冲去上课！'}},
 grandmother:{npcLine:{en:'Oh dear… Could you help me stand?',zh:'哎哟……同学，能扶我一下吗？'},playerLine:{en:'Of course. Hold on to me; take it slowly.',zh:'当然。您扶着我，我们慢慢来。'}},
 vendor:{npcLine:{en:'My trolley is stuck. A little help, dear?',zh:'餐车卡住啦，同学帮个忙好吗？'},playerLine:{en:'Let us clear the way. Lunch can wait till later.',zh:'先把路让出来，午饭下课再说！'}},
 classmate:{npcLine:{en:'Could you stay? I need a friendly face.',zh:'能陪我一下吗？我有点害怕。'},playerLine:{en:'I am here. Let us get a staff member.',zh:'我陪着你。我们一起找职员帮忙。'}},
 books:{npcLine:{en:'My bag split! The books are everywhere!',zh:'书包破了！课本全掉出来了！'},playerLine:{en:'I will help. No reading left behind.',zh:'我来帮你，一本都不落下。'}},
 visitor:{npcLine:{en:'Excuse me… Which way is the classroom?',zh:'打扰一下……教室往哪边走？'},playerLine:{en:'You found the right person. Let me show you.',zh:'问对人啦，我帮你认认路。'}},
 'travel-card':{npcLine:{en:'My travel card! Where did it go?',zh:'我的交通卡呢？刚刚还在的！'},playerLine:{en:'Wait! Let us check the path you just took.',zh:'先别急！我们看看你刚才走过的路。'}},
 janitor:{npcLine:{en:'Careful, wet floor! Help me clear a dry path?',zh:'小心地滑！能帮我清出一条干路吗？'},playerLine:{en:'Sure. No one needs a slippery start today.',zh:'好嘞，今天谁都别摔这一跤。'}},
 'lost-kitten':{npcLine:{en:'This kitten is lost. Can you help find its owner?',zh:'这只小猫迷路了，能帮它找找主人吗？'},playerLine:{en:'Come here, little one. We will get you home.',zh:'小家伙别怕，我们帮你找到家。'}},
 'sausage-vendor':{npcLine:{en:'Rules come first. No heartburn here. Set the rules, and the road opens wider.',zh:SAUSAGE_VENDOR_QUOTES_V76[0]+'。'+SAUSAGE_VENDOR_QUOTES_V76[1]+'。'},playerLine:{en:'Rules are settled. My attendance is still up in the air.',zh:'规矩立住了，我的签到还悬着。'}},
 'stray-kitten':{npcLine:{en:'Meow meow meow (Human, a dry spot and some water?)',zh:'喵喵喵（人，能找个干爽的地方，再来点水吗？）'},playerLine:{en:'A sheltered spot and water. Your rent is one meow.',zh:'避风处和清水，房租就收一声喵。'}},
};
/** One approved event sprite per identity, shared by live play and tutorials. */
export function encounterNPCKey(kind:string,completed=false){
 if(kind==='sausage-vendor')return 'v76-event-sausage-vendor';
 if(kind==='stray-kitten')return 'v56-event-stray-kitten';
 if(kind==='grandmother')return completed?'v3-grandmother-helped':'v2-event-grandmother';
 if(kind==='janitor'||kind==='lost-kitten')return 'v53-event-'+kind;
 const id=kind==='travel-card'?'books':Object.hasOwn(ENCOUNTER_CONVERSATIONS,kind)?kind:'assignment';
 return 'v2-event-'+id;
}
export const ARRIVAL_DIALOGUE_SECONDS=RUNNER_CONFIG.eventStoryTime;
export interface ArrivalBeat{side:VNSide;name:DialogueLine;line:DialogueLine;index:0|1;progress:number}
/** The NPC speaks first; then the selected protagonist replies. This function
 * reads simulation age only, so a paused game cannot advance a speech turn. */
export function arrivalBeat(kind:string,elapsed:number,studentName:string):ArrivalBeat{
 const conversation=ENCOUNTER_ARRIVALS[kind]||ENCOUNTER_ARRIVALS.assignment;
 const age=Number.isFinite(elapsed)?Math.max(0,elapsed):0,half=encounterStorySeconds(kind)/2,index=age<half-1e-8?0:1;
 const progress=Math.max(0,Math.min(1,(age-index*half)/half));
 return index===0?{side:'right',name:(ENCOUNTER_CONVERSATIONS[kind]||ENCOUNTER_CONVERSATIONS.assignment).npc,line:conversation.npcLine,index,progress}:{side:'left',name:{en:studentName,zh:studentName},line:conversation.playerLine,index,progress};
}
export interface ArrivalAnchor{x:number;y:number}
export interface ArrivalBubbleOptions{side:VNSide;name:string;line:string;hero:ArrivalAnchor;npc:ArrivalAnchor;turn:0|1;lineId?:string}
const esc=(s:string)=>s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]!));
const clamp=(n:number,low:number,high:number)=>Math.max(low,Math.min(high,n));
/** Coordinates use the logical1280×720 game plane. Anchors are the top of each
 * speaker's head; the small, non-modal bubble remains above the figures and below
 * the persistent crisis plate. It has no VN dialogue box or miniature portrait. */
export function renderArrivalBubble(o:ArrivalBubbleOptions){
 const anchor=o.side==='left'?o.hero:o.npc,width=340,height=126;
 const ax=Number.isFinite(anchor.x)?anchor.x:640,ay=Number.isFinite(anchor.y)?anchor.y:430;
 const x=clamp(ax-width/2,24,1280-width-24),y=clamp(ay-height-24,184,510-height),tail=clamp(ax-x,25,width-25);
 return `<div class="arrival-bubble-v53 arrival-bubble-${o.side}" role="status" aria-label="${esc(o.name)}" data-arrival-turn="${o.turn}" data-speaker-side="${o.side}" style="--arrival-x:${x};--arrival-y:${y};--arrival-width:${width};--arrival-tail:${tail}"><p id="${esc(o.lineId||'eventArrivalLine')}">${esc(o.line)}</p><i class="arrival-bubble-spark" aria-hidden="true">${o.side==='left'?'✧':'!'}</i></div>`;
}

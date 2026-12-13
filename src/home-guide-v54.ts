export type GuideLanguage='en'|'zh';
export interface GuideStorage{getItem(key:string):string|null;setItem(key:string,value:string):void}
export const HOME_GUIDE_KEY='hku-home-guide-v54';
export const HOME_GUIDE_REPLAY={en:'Home-page guide',zh:'重看首页指引'};
export const HOME_GUIDE_HEADING={en:'YOUR CAMPUS STARTER',zh:'首页小向导'};
export interface HomeGuideStep{
 id:string;selectors:readonly string[];title:{en:string;zh:string};body:{en:string;zh:string};emphasis?:{en:string;zh:string};cardHeight?:number;
}
export const FIRST_LOOK_GUIDE_STEP:HomeGuideStep={
 id:'first-look-gift',selectors:['.menu .home-student-tabs [data-act="shop"]'],
 title:{en:'Your first 24 hours: all free!',zh:'新手好礼：全商店限免24小时！'},
 body:{en:'From your first visit: 24 hours of free store access to all students, skills, celebrations, report cards, home and loading scenes. After expiry, coin unlocks resume; paid items stay.',zh:'首次进入起，24小时全商店免费：全部人物、技能、庆祝动作、成绩卡、首页与加载页场景均可使用。到期恢复金币解锁，已购买内容永久保留。'},
 emphasis:{en:'24 hours of free store access to all students, skills, celebrations, report cards, home and loading scenes',zh:'24小时全商店免费：全部人物、技能、庆祝动作、成绩卡、首页与加载页场景'},
 cardHeight:248,
};
/** This tour explains the home screen. Advancing a step never clicks its target. */
export const HOME_GUIDE_STEPS:readonly HomeGuideStep[]=[
 {id:'students',selectors:['.menu .students'],title:{en:'Pick your early bird',zh:'先选一位早八战士'},body:{en:'Click a student once to select them. The highlighted card shows who joins today’s adventure.',zh:'点击人物卡一次即可选择。亮起的卡片，就是今天陪你冒险的角色。'}},
 {id:'passport',selectors:['.menu .student-card:first-child .card-select56'],title:{en:'Double-click a cleared student',zh:'双击通关角色，查看详情'},body:{en:'Click once to select. Double-click a cleared student card to open their passport and chapter practice.',zh:'单击只选择角色。双击已完整通关的人物卡，即可查看通行证和练习章节。'}},
 {id:'card-gear',selectors:['.menu .student-card:first-child [data-act^="gear:"]'],title:{en:'Equip your next attempt',zh:'右下角，搭配本次装备'},body:{en:'Equipment opens this student’s unlocked gear. Choose a skill, celebration and report style by category.',zh:'人物卡右下角的“装备”打开该角色的道具库。按分类选择已解锁的技能、庆祝动作和成绩卡。'}},
 {id:'my-gear',selectors:['.menu [data-act="my-gear"]'],title:{en:'My Equipment, always nearby',zh:'我的装备，随时打开'},body:{en:'My Equipment, beside the store, opens the selected student’s unlocked gear. Equip items without buying anything.',zh:'商店旁的“我的装备”也能打开道具库，调整当前角色已解锁的装备，不会产生购买。'}},
 {id:'campus',selectors:['.menu .route-row .route-card'],title:{en:'Choose today’s campus',zh:'今天去哪个校区？'},body:{en:'Pick Admiralty Centre or HKU Main Campus. The selected route has a tick.',zh:'选择海富中心或港大本部。有勾的卡片，就是这次冒险的校区。'}},
 {id:'shop',selectors:['.menu .home-student-tabs [data-act="shop"]'],title:{en:'A little reward for surviving',zh:'活下来，也要有点奖励'},body:{en:'Earn Campus Coins as you play. Preview students, skills and styles in the store, then choose what to unlock.',zh:'游玩会获得校园金币。在商店预览人物、技能和样式，再决定解锁什么。'}},
 {id:'collection',selectors:['.menu [data-act="home-tab:collection"]'],title:{en:'Meet your collection',zh:'解锁的形象，在这里集合'},body:{en:'Unlocked students work the same way: single-click to select, double-click a cleared card for their passport.',zh:'已解锁角色与默认角色操作相同：单击选择角色，双击已通关人物卡查看通行证。'}},
 {id:'library',selectors:['.menu [data-act="library:open"]'],title:{en:'Replay games and chapters',zh:'游戏章节，通关后解锁'},body:{en:'Unlocks after one full clear. Pick a game or chapter, then a cleared student. Only Boss asks you to choose a skill used in a cleared run.',zh:'任意角色完整通关后解锁，之前会显示小锁。小游戏与关卡分开选择，再选已通关人物；只有Boss战需要选择通关过的技能。'},cardHeight:224},
 {id:'leaderboard',selectors:['.menu [data-act="leaderboard:open"]'],title:{en:'See how your best compares',zh:'排行榜，看看最好的一次'},body:{en:'The global board shows each player’s best full run when connected. Your personal board keeps this browser’s top 10 runs.',zh:'联网后，总排行榜展示每位玩家最佳整局成绩；个人排行榜只排本浏览器自己的前10次最佳记录。'}},
 {id:'album',selectors:['.menu .album-entry'],title:{en:'Keep your small victories',zh:'小小胜利，都有记录'},body:{en:'Open the Achievement Album to see the titles and achievements each student has earned.',zh:'打开成就图鉴，看看每位角色收集到的称号和成就。'}},
 {id:'tools',selectors:['#interface>.tools'],title:{en:'Make yourself comfortable',zh:'先调成顺手的样子'},body:{en:'Switch English / 中文, turn sound on or off, or open settings. This guide can be replayed there.',zh:'这里可以切换中英文、开关声音和打开设置。以后也能在设置里重看这份指引。'}},
 {id:'start',selectors:['.menu [data-act="start"]'],title:{en:'Ready for a very big morning?',zh:'准备好，开始这场早晨冒险'},body:{en:'After choosing a student and campus, click Start. Each chapter shows its controls before the challenge.',zh:'选好角色和校区后，点击“出发吧”。每一章开始前，还会演示这一关的玩法。'}},
];
export type GuideStatus='started'|'completed'|'skipped';
export interface GuideRecord{version:1;status:GuideStatus}
const tabFallback=new WeakMap<object,Map<string,string>>();const nullStorageFallback=new Map<string,string>();
export function parseHomeGuideRecord(raw:string|null):GuideRecord|null{
 try{const data=raw?JSON.parse(raw):null;return data?.version===1&&['started','completed','skipped'].includes(data.status)?{version:1,status:data.status}:null}catch{return null}
}
export function shouldShowHomeGuide(options:{seenBefore:boolean;force?:boolean;record:GuideRecord|null}){
 return !!options.force||(!options.seenBefore&&!options.record);
}
/** Versioned presentation-only state. Old devices do not get an unsolicited new
 * tour; a force/replay entry is separate from first-visit eligibility. */
export class HomeGuideState{
 active=false;index=0;persistent=true;private presented=false;private storage:GuideStorage|null;private storageKey:string;readonly steps:readonly HomeGuideStep[];
 constructor(storage:GuideStorage|null,options:{seenBefore:boolean;force?:boolean;freeLook?:boolean;steps?:readonly HomeGuideStep[];storageKey?:string}){
  const steps=options.steps??HOME_GUIDE_STEPS;this.steps=options.freeLook?[FIRST_LOOK_GUIDE_STEP,...steps]:steps;
  this.storage=storage;this.storageKey=options.storageKey??HOME_GUIDE_KEY;this.persistent=!!storage;let raw=storage?tabFallback.get(storage)?.get(this.storageKey)||null:nullStorageFallback.get(this.storageKey)||null;
  if(storage)try{raw=storage.getItem(this.storageKey)||raw}catch{this.persistent=false}
  this.active=shouldShowHomeGuide({...options,record:parseHomeGuideRecord(raw)});
 }
 get step(){return this.steps[this.index]}
 get count(){return this.steps.length}
 get last(){return this.index===this.count-1}
 private save(status:GuideStatus){const raw=JSON.stringify({version:1,status});if(this.storage){let memory=tabFallback.get(this.storage);if(!memory){memory=new Map();tabFallback.set(this.storage,memory)}memory.set(this.storageKey,raw);try{this.storage.setItem(this.storageKey,raw)}catch{this.persistent=false}}else nullStorageFallback.set(this.storageKey,raw)}
 present(){if(this.active&&!this.presented){this.presented=true;this.save('started');return true}return false}
 start(){this.active=true;this.index=0;this.presented=false}
 next(){if(!this.active)return;if(this.last)this.finish();else this.index++}
 previous(){if(this.active)this.index=Math.max(0,this.index-1)}
 finish(){if(!this.active)return;this.active=false;this.save('completed')}
 skip(){if(!this.active)return;this.active=false;this.save('skipped')}
}
export interface GuideRect{x:number;y:number;width:number;height:number}
const clamp=(n:number,min:number,max:number)=>Math.max(min,Math.min(max,n));
const esc=(s:string)=>s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]!));
export interface GuideLayout{focus:GuideRect;card:GuideRect;arrow:string;arrowHead:string}
/** Coordinates stay in the same1280×720 plane as the game. A card chooses the
 * free strip above or below its spotlight instead of covering the target. */
export function homeGuideLayout(rect:GuideRect,cardHeight=184):GuideLayout{
 const focus={x:clamp(rect.x-8,7,1260),y:clamp(rect.y-8,7,700),width:0,height:0};
 focus.width=Math.max(12,Math.min(1266-focus.x,rect.width+16));focus.height=Math.max(12,Math.min(706-focus.y,rect.height+16));
 const width=370,height=cardHeight,cx=focus.x+focus.width/2,below=focus.y+focus.height+34;
 const preferAbove=focus.y>=height+42||below+height>700;
 const card={x:clamp(cx-width/2,20,1280-width-20),y:clamp(preferAbove?focus.y-height-34:below,20,720-height-20),width,height};
 const above=card.y+height<=focus.y+4,edge=Math.min(14,focus.width/3);
 const start={x:clamp(cx,card.x+34,card.x+width-34),y:above?card.y+height+3:card.y-3};
 const tip={x:clamp(cx,focus.x+edge,focus.x+focus.width-edge),y:above?focus.y-6:focus.y+focus.height+6};
 const distance=Math.hypot(tip.x-start.x,tip.y-start.y),bend=Math.min(7,distance*.12);
 const control={x:(start.x+tip.x)/2+bend,y:(start.y+tip.y)/2};
 const length=Math.max(.001,Math.hypot(tip.x-control.x,tip.y-control.y));
 const tangent={x:(tip.x-control.x)/length,y:(tip.y-control.y)/length};
 const headLength=Math.min(10,Math.max(6,distance*.28)),halfWidth=headLength*.48;
 const base={x:tip.x-tangent.x*headLength,y:tip.y-tangent.y*headLength};
 // End the solid shaft inside the filled head. Its tip follows the final curve
 // tangent, so even a short or edge-clamped arrow stays connected and never hooks.
 const shaftEnd={x:tip.x-tangent.x*headLength*.65,y:tip.y-tangent.y*headLength*.65};
 const left={x:base.x-tangent.y*halfWidth,y:base.y+tangent.x*halfWidth},right={x:base.x+tangent.y*halfWidth,y:base.y-tangent.x*halfWidth};
 const point=(p:{x:number;y:number})=>`${Math.round(p.x*100)/100} ${Math.round(p.y*100)/100}`;
 const arrow=`M${point(start)} Q${point(control)} ${point(shaftEnd)}`;
 const arrowHead=`M${point(tip)} L${point(left)} L${point(right)} Z`;
 return{focus,card,arrow,arrowHead};
}
export function homeGuideHTML(state:Pick<HomeGuideState,'index'|'last'|'step'>&{count?:number},language:GuideLanguage,layout:GuideLayout,heading:{en:string;zh:string}=HOME_GUIDE_HEADING,idPrefix='homeGuide54'){
 const s=state.step,{focus:f,card:c}=layout,zh=language==='zh',pick=(value:{en:string;zh:string})=>value[language];
 const titleId=esc(idPrefix+'Title'),bodyId=esc(idPrefix+'Body');
 const emphasis=s.emphasis?pick(s.emphasis):'',body=esc(pick(s.body)),bodyHTML=emphasis?body.replace(esc(emphasis),`<strong class="home-guide64-gift-emphasis">${esc(emphasis)}</strong>`):body;
 const hole=`M0 0H1280V720H0Z M${f.x} ${f.y}V${f.y+f.height}H${f.x+f.width}V${f.y}Z`;
 return `<svg class="home-guide54-shade" viewBox="0 0 1280 720" preserveAspectRatio="none" aria-hidden="true"><path class="home-guide54-veil" fill-rule="evenodd" d="${hole}"/><rect class="home-guide54-outline" x="${f.x}" y="${f.y}" width="${f.width}" height="${f.height}" rx="12"/><path class="home-guide54-arrow" d="${layout.arrow}"/><path class="home-guide54-arrow-head" d="${layout.arrowHead}"/></svg><section class="home-guide54-card ${s.emphasis?'home-guide64-gift':''}" role="dialog" aria-modal="true" aria-labelledby="${titleId}" aria-describedby="${bodyId}" style="left:calc(${c.x}*var(--u));top:calc(${c.y}*var(--u));width:calc(${c.width}*var(--u));height:calc(${c.height}*var(--u))"><header><span>${esc(pick(heading))}</span><b>${state.index+1} / ${state.count??HOME_GUIDE_STEPS.length}</b></header><h2 id="${titleId}">${esc(pick(s.title))}</h2><p id="${bodyId}">${bodyHTML}</p><footer><button type="button" class="home-guide54-skip" data-home-guide="skip">${zh?'跳过指引':'Skip guide'}</button><div><button type="button" data-home-guide="previous" ${state.index===0?'disabled':''}>${zh?'上一步':'Back'}</button><button type="button" class="home-guide54-next" data-home-guide="next">${state.last?(zh?'知道了':'Got it'):(zh?'下一步':'Next')}</button></div></footer></section>`;
}
export interface HomeGuideOptions{
 language:()=>GuideLanguage;
 /** Return false while a non-home screen, another modal or rotation prompt is open. */
 canShow?:()=>boolean;
 heading?:{en:string;zh:string};fallbackFocus?:string;idPrefix?:string;
 onPresent?:()=>void;onClose?:(status:'completed'|'skipped')=>void;onStep?:(id:string)=>void;
}
let guideInstanceCount=0;
export class HomeGuide{
 private readonly idPrefix:string;
 readonly element:HTMLDivElement;private app:HTMLElement;private state:HomeGuideState;private options:HomeGuideOptions;private signature='';private visible=false;private previousFocus:HTMLElement|null=null;private resizeObserver?:ResizeObserver;
 constructor(app:HTMLElement,state:HomeGuideState,options:HomeGuideOptions){this.app=app;this.state=state;this.options=options;this.idPrefix=options.idPrefix||'homeGuide54-'+(++guideInstanceCount);this.element=document.createElement('div');this.element.className='home-guide54';this.element.hidden=true;app.append(this.element);this.element.addEventListener('click',this.click);window.addEventListener('keydown',this.key,true);window.addEventListener('pointerdown',this.blockPointer,true);window.addEventListener('click',this.blockPointer,true);window.addEventListener('resize',this.resize);if(typeof ResizeObserver!=='undefined'){this.resizeObserver=new ResizeObserver(this.resize);this.resizeObserver.observe(app)}this.refresh()}
 get active(){return this.state.active}
 start(){this.state.start();this.signature='';this.refresh()}
 /** Temporarily hide while another screen/modal is open; refresh may restore it. */
 hide(){this.element.hidden=true;this.visible=false;this.signature=''}
 skip(){if(this.state.active){this.state.skip();this.close('skipped')}}
 finish(){if(this.state.active){this.state.finish();this.close('completed')}}
 private resize=()=>this.refresh();
 private target():GuideRect|null{
  const boxes=this.state.step.selectors.flatMap(selector=>[...this.app.querySelectorAll<HTMLElement>(selector)]).map(node=>node.getBoundingClientRect()).filter(b=>b.width>0&&b.height>0);if(!boxes.length)return null;
  const app=this.app.getBoundingClientRect(),scale=app.width/1280;if(!Number.isFinite(scale)||scale<=0)return null;
  const x=Math.min(...boxes.map(b=>b.left)),y=Math.min(...boxes.map(b=>b.top)),right=Math.max(...boxes.map(b=>b.right)),bottom=Math.max(...boxes.map(b=>b.bottom));return{x:(x-app.left)/scale,y:(y-app.top)/scale,width:(right-x)/scale,height:(bottom-y)/scale};
 }
 refresh(){
  const rect=this.state.active&&this.options.canShow?.()!==false?this.target():null;
  if(!rect){this.element.hidden=true;this.visible=false;this.signature='';return}
  const layout=homeGuideLayout(rect,this.state.step.cardHeight??(this.state.step.id==='first-look-gift'?224:184)),language=this.options.language(),signature=JSON.stringify([this.state.index,language,...Object.values(rect).map(n=>Math.round(n*10)/10)]);
  this.element.hidden=false;this.visible=true;if(signature===this.signature)return;
  const wasVisible=!!this.signature,focused=this.element.contains(document.activeElement)?(document.activeElement as HTMLElement).dataset.homeGuide:null;
  if(!wasVisible)this.previousFocus=document.activeElement instanceof HTMLElement?document.activeElement:null;
  this.signature=signature;this.element.innerHTML=homeGuideHTML(this.state,language,layout,this.options.heading,this.idPrefix);if(this.state.present())this.options.onPresent?.();this.options.onStep?.(this.state.step.id);
  this.element.querySelector<HTMLButtonElement>(`[data-home-guide="${focused||'next'}"]`)?.focus({preventScroll:true});
 }
 private close(status:'completed'|'skipped'){
  this.element.hidden=true;this.visible=false;this.signature='';this.options.onClose?.(status);
  const fallback=this.options.fallbackFocus?this.app.querySelector<HTMLElement>(this.options.fallbackFocus):null;
  if(fallback&&!fallback.hasAttribute('disabled')&&fallback.getClientRects().length){fallback.focus({preventScroll:true});return}
  const focus=this.previousFocus;
  if(focus?.isConnected&&!focus.hasAttribute('disabled')&&focus.getClientRects().length)focus.focus({preventScroll:true});
  else this.app.querySelector<HTMLButtonElement>('.menu [data-act="character:M01"]')?.focus({preventScroll:true});
 }
 private act(action:string){if(!this.state.active)return;const last=this.state.last;if(action==='skip'){this.state.skip();this.close('skipped')}else if(action==='previous'){this.state.previous();this.refresh()}else if(action==='next'){this.state.next();if(last)this.close('completed');else this.refresh()}}
 private click=(event:MouseEvent)=>{const button=(event.target as HTMLElement).closest<HTMLButtonElement>('[data-home-guide]');if(!button||button.disabled)return;event.preventDefault();event.stopPropagation();this.act(button.dataset.homeGuide!)};
 private blockPointer=(event:Event)=>{if(!this.visible||this.element.contains(event.target as Node))return;event.preventDefault();event.stopImmediatePropagation()};
 private key=(event:KeyboardEvent)=>{
  if(!this.visible)return;const action=(document.activeElement as HTMLElement|null)?.dataset.homeGuide;
  if(event.key==='Tab'){event.preventDefault();event.stopImmediatePropagation();const buttons=[...this.element.querySelectorAll<HTMLButtonElement>('button:not(:disabled)')],at=buttons.indexOf(document.activeElement as HTMLButtonElement),next=at<0?0:(at+(event.shiftKey?-1:1)+buttons.length)%buttons.length;buttons[next]?.focus();return}
  if(['Escape','ArrowLeft','ArrowRight','Enter',' '].includes(event.key)){event.preventDefault();event.stopImmediatePropagation();if(event.repeat)return;this.act(event.key==='Escape'?'skip':event.key==='ArrowLeft'?'previous':event.key==='ArrowRight'?'next':action||'next');return}
  // Underlying game shortcuts cannot change the selected character or open modals.
  if(!['Shift','Control','Alt','Meta'].includes(event.key)){event.preventDefault();event.stopImmediatePropagation()}
 };
 destroy(){this.resizeObserver?.disconnect();window.removeEventListener('resize',this.resize);window.removeEventListener('keydown',this.key,true);window.removeEventListener('pointerdown',this.blockPointer,true);window.removeEventListener('click',this.blockPointer,true);this.element.removeEventListener('click',this.click);this.element.remove()}
}

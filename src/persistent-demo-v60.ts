/** The mouse lesson has its own clock even when a player action rebuilds the
 * surrounding UI. Detaching the same figure can recreate CSS animations, so
 * preserve their actual times as well as the live figure node. */
export interface SwapAnimationTime {
 path:string;name:string;ordinal:number;time:number;rate:number;advancing:boolean;
}
export interface SwapAnimationSnapshot {at:number;times:SwapAnimationTime[]}
const clock=()=>performance.now();
const animations=(figure:Element)=>typeof figure.getAnimations==='function'?figure.getAnimations({subtree:true}):[];
function targetPath(figure:Element,target:Element|null):string|undefined {
 const steps:number[]=[];
 while(target&&target!==figure){const parent=target.parentElement;if(!parent)return;steps.unshift(Array.prototype.indexOf.call(parent.children,target));target=parent}
 return target===figure?steps.join('.'):undefined;
}
function indexedAnimations(figure:Element){
 const counts=new Map<string,number>();
 return animations(figure).flatMap(animation=>{
  const path=targetPath(figure,(animation.effect as KeyframeEffect|null)?.target??null);if(path===undefined)return[];
  const name=(animation as CSSAnimation).animationName||animation.id||'animation',key=path+'|'+name,ordinal=counts.get(key)||0;counts.set(key,ordinal+1);
  return[{animation,path,name,ordinal,key:key+'|'+ordinal}];
 });
}
export function captureSwapAnimationTimes(figure:Element,now:()=>number=clock):SwapAnimationSnapshot {
 const times=indexedAnimations(figure).flatMap(({animation,path,name,ordinal})=>typeof animation.currentTime==='number'?[{path,name,ordinal,time:animation.currentTime,rate:animation.playbackRate,advancing:animation.playState==='running'}]:[]);
 return{at:now(),times};
}
export function restoreSwapAnimationTimes(figure:Element,snapshot:SwapAnimationSnapshot,now:()=>number=clock){
 const previous=new Map(snapshot.times.map(time=>[time.path+'|'+time.name+'|'+time.ordinal,time])),elapsed=Math.max(0,now()-snapshot.at);
 for(const {animation,key} of indexedAnimations(figure)){
  const before=previous.get(key);if(!before)continue;
  // CSS controls game pause and reduced motion; do not override it with play().
  animation.currentTime=before.time+(before.advancing&&animation.playState==='running'?elapsed*before.rate:0);
 }
}
const figures=(root:ParentNode)=>[...root.querySelectorAll<HTMLElement>('.mouse-swap53,.football77-coach')];
const kind=(figure:Element)=>figure.classList.contains('football77-coach')?'football':figure.classList.contains('mouse-swap53-sort')?'sort':'match';
const loopIds=new WeakMap<Element,number>();let nextLoopId=0;
const identity=(figure:Element)=>{let id=loopIds.get(figure);if(id===undefined){id=++nextLoopId;loopIds.set(figure,id)}return id};
const diagnosticAttributes=['data-swap-loop-id','data-swap-loop-time'];
function sameLesson(a:HTMLElement,b:HTMLElement){
 const left=a.cloneNode(true) as HTMLElement,right=b.cloneNode(true) as HTMLElement;
 for(const attribute of diagnosticAttributes){left.removeAttribute(attribute);right.removeAttribute(attribute)}
 return left.isEqualNode(right);
}
function updateDiagnostics(figure:HTMLElement){
 const active=animations(figure),pointer=active.find(animation=>((animation as CSSAnimation).animationName||'').includes('pointer'))||active[0],time=pointer?.currentTime;
 figure.setAttribute('data-swap-loop-id',String(identity(figure)));
 // This is the actual CSS-animation clock at the latest render, not an
 // estimated game timer. It adds no animation loop or user-facing content.
 figure.setAttribute('data-swap-loop-time',typeof time==='number'?String(Math.round(time*1000)/1000):'0');
}
/** Identical lessons reuse their live figure. Changing language updates text
 * while retaining the same phase; a vanished lesson retains no global state. */
export function replaceHTMLKeepingSwapLoops(root:HTMLElement,html:string,now:()=>number=clock){
 const oldCounts=new Map<string,number>(),saved=new Map<string,{figure:HTMLElement;id:number;snapshot:SwapAnimationSnapshot}>();
 for(const figure of figures(root)){const type=kind(figure),index=oldCounts.get(type)||0;oldCounts.set(type,index+1);saved.set(type+':'+index,{figure,id:identity(figure),snapshot:captureSwapAnimationTimes(figure,now)})}
 const template=document.createElement('template');template.innerHTML=html;
 const newCounts=new Map<string,number>(),restores:Array<{figure:HTMLElement;snapshot:SwapAnimationSnapshot}>=[];
 for(const fresh of figures(template.content)){
  const type=kind(fresh),index=newCounts.get(type)||0;newCounts.set(type,index+1);const old=saved.get(type+':'+index);if(!old)continue;
  const figure=sameLesson(old.figure,fresh)?old.figure:fresh;loopIds.set(figure,old.id);
  if(figure!==fresh)fresh.replaceWith(figure);
  restores.push({figure,snapshot:old.snapshot});
 }
 root.replaceChildren(template.content);
 for(const {figure,snapshot} of restores)restoreSwapAnimationTimes(figure,snapshot,now);
 for(const figure of figures(root))updateDiagnostics(figure);
}

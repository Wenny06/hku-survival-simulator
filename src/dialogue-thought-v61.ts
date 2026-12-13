import {placeThought,thoughtBubbleSize} from './thought-anchor-v61.ts';
import {spriteBoundsForURL} from './sprite-alpha-bounds-v61.ts';

export interface ImageRect {x:number;y:number;width:number;height:number}
export interface ImageFitInput {
 box:ImageRect;intrinsicWidth:number;intrinsicHeight:number;
 objectFit?:string;objectPosition?:string;
 alpha?:Pick<ImageRect,'x'|'y'|'width'|'height'>|null;
}

const finiteRect=(r:ImageRect)=>[r.x,r.y,r.width,r.height].every(Number.isFinite)&&r.width>0&&r.height>0;
const intersection=(a:ImageRect,b:ImageRect):ImageRect|null=>{
 const x=Math.max(a.x,b.x),y=Math.max(a.y,b.y),right=Math.min(a.x+a.width,b.x+b.width),bottom=Math.min(a.y+a.height,b.y+b.height);
 return right>x&&bottom>y?{x,y,width:right-x,height:bottom-y}:null;
};
function positionTokens(value:string):[string,string]{
 const words=value.trim().toLowerCase().split(/\s+/).filter(Boolean);
 if(words.length===1)return /^(top|bottom)$/.test(words[0])?['50%',words[0]]:[words[0]||'50%','50%'];
 if(/^(top|bottom)$/.test(words[0]))return [words[1]||'50%',words[0]];
 return [words[0]||'50%',words[1]||'50%'];
}
function positionOffset(token:string,spare:number){
 if(token==='left'||token==='top')return 0;
 if(token==='right'||token==='bottom')return spare;
 if(token==='center')return spare/2;
 const value=parseFloat(token);if(!Number.isFinite(value))return spare/2;
 return token.endsWith('%')?spare*value/100:value;
}

/** The pixels a portrait actually paints, before any ancestor clips it.
 * Image element boxes include object-fit letterboxing and transparent PNG edges.
 */
export function fitImageRect(input:ImageFitInput):ImageRect|null{
 const {box,intrinsicWidth:iw,intrinsicHeight:ih}=input;
 if(!finiteRect(box)||!Number.isFinite(iw)||!Number.isFinite(ih)||iw<=0||ih<=0)return null;
 const fit=input.objectFit||'fill';let width=box.width,height=box.height;
 if(fit!=='fill'){
  const contain=Math.min(box.width/iw,box.height/ih),scale=fit==='cover'?Math.max(box.width/iw,box.height/ih):fit==='none'?1:fit==='scale-down'?Math.min(1,contain):contain;
  width=iw*scale;height=ih*scale;
 }
 const [px,py]=positionTokens(input.objectPosition||'50% 50%');
 const left=box.x+positionOffset(px,box.width-width),top=box.y+positionOffset(py,box.height-height),alpha=input.alpha||{x:0,y:0,width:1,height:1};
 const result={x:left+width*alpha.x,y:top+height*alpha.y,width:width*alpha.width,height:height*alpha.height};
 return finiteRect(result)?result:null;
}

/** Clip in screen pixels first, then convert into this stage's logical plane. */
export function clippedLogicalRect(painted:ImageRect,clips:readonly ImageRect[],stage:ImageRect,logicalWidth=1280,logicalHeight=720):ImageRect|null{
 if(!finiteRect(painted)||!finiteRect(stage))return null;
 let visible:ImageRect|null=painted;
 for(const clip of clips){visible=visible&&intersection(visible,clip);if(!visible)return null}
 return {x:(visible.x-stage.x)*logicalWidth/stage.width,y:(visible.y-stage.y)*logicalHeight/stage.height,width:visible.width*logicalWidth/stage.width,height:visible.height*logicalHeight/stage.height};
}

const screenRect=(element:Element):ImageRect=>{const r=element.getBoundingClientRect();return{x:r.left,y:r.top,width:r.width,height:r.height}};
function stageClips(stage:HTMLElement,root:HTMLElement):ImageRect[]{
 const clips=[screenRect(stage)],rootRect=screenRect(root);if(finiteRect(rootRect))clips.push(rootRect);
 const view=stage.ownerDocument.defaultView;if(view&&view.innerWidth>0&&view.innerHeight>0)clips.push({x:0,y:0,width:view.innerWidth,height:view.innerHeight});
 return clips;
}
function imageVisibleRect(image:HTMLImageElement,stage:HTMLElement,stageRect:ImageRect,clips:ImageRect[]):ImageRect|null{
 const view=stage.ownerDocument.defaultView;if(!view)return null;
 if(!image.complete||image.naturalWidth<=0||image.naturalHeight<=0)return null;
 const alpha=spriteBoundsForURL(image.currentSrc||image.src),style=view.getComputedStyle(image);
 const painted=fitImageRect({box:screenRect(image),intrinsicWidth:image.naturalWidth||alpha?.sourceWidth||0,intrinsicHeight:image.naturalHeight||alpha?.sourceHeight||0,objectFit:style.objectFit,objectPosition:style.objectPosition,alpha});
 if(!painted||style.display==='none'||style.visibility==='hidden')return null;
 const clipping=[...clips];
 for(let parent=image.parentElement;parent&&parent!==stage;parent=parent.parentElement){
  const parentStyle=view.getComputedStyle(parent);if(parentStyle.display==='none'||parentStyle.visibility==='hidden')return null;
  if(/hidden|clip|scroll|auto/.test(parentStyle.overflowX+' '+parentStyle.overflowY))clipping.push(screenRect(parent));
 }
 return clippedLogicalRect(painted,clipping,stageRect);
}
function hideThought(bubble:HTMLElement){bubble.hidden=true;bubble.style.visibility='hidden';delete bubble.dataset.thoughtLayout}

/** Re-anchor after a dialogue render or portrait change. No detached fallback:
 * a thought waits for its portrait to load or for nearby unoccupied space.
 */
export function anchorDialogueThoughts(root:HTMLElement){
 const stages=root.matches('.vn52-stage')?[root]:Array.from(root.querySelectorAll<HTMLElement>('.vn52-stage'));
 for(const stage of stages){
  const bubble=stage.querySelector<HTMLElement>('.vn52-thought');if(!bubble)continue;
  bubble.classList.add('near-hero61');
  const hero=stage.dataset.speakerSide==='left'?stage.querySelector<HTMLImageElement>('.vn52-figure>img'):stage.querySelector<HTMLImageElement>('.vn52-secondary-left>img');
  const stageRect=screenRect(stage),clips=stageClips(stage,root),heroRect=hero&&imageVisibleRect(hero,stage,stageRect,clips);
  if(!heroRect){hideThought(bubble);continue}
  const bounds=clippedLogicalRect(stageRect,clips,stageRect);if(!bounds){hideThought(bubble);continue}
  const characterRects=Array.from(stage.querySelectorAll<HTMLImageElement>('.vn52-figure>img,.vn52-secondary>img')).filter(image=>image!==hero).map(image=>imageVisibleRect(image,stage,stageRect,clips)).filter((r):r is ImageRect=>!!r);
  const obstacles=Array.from(stage.querySelectorAll<HTMLElement>('.vn52-box,.vn52-counter')).map(element=>clippedLogicalRect(screenRect(element),clips,stageRect)).filter((r):r is ImageRect=>!!r);
  const headRect={...heroRect,height:Math.min(64,heroRect.height*.28)};
  bubble.dataset.thoughtHero=JSON.stringify(heroRect);bubble.dataset.thoughtHead=JSON.stringify(headRect);
  const layout=placeThought({heroRect,headRect,characterRects:[heroRect,...characterRects],bubbleSize:thoughtBubbleSize(bubble.textContent||''),obstacles,bounds,preferredSide:'above'});
  if(!layout){hideThought(bubble);continue}
  bubble.hidden=false;bubble.style.visibility='';
  bubble.dataset.thoughtLayout=JSON.stringify(layout);
  for(const [name,value]of Object.entries({x:layout.x,y:layout.y,width:layout.width,height:layout.height,'tail-x':layout.tailX,'tail-y':layout.tailY,'tail-angle':layout.tailAngle,'tail-length':layout.tailLength}))bubble.style.setProperty('--thought-'+name,String(value));
 }
}

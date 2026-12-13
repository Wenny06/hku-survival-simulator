/** Near-head placement in the 1280 × 720 game plane. There is deliberately no
 * remote fallback: an aside waits when its speaker has no unobstructed space. */
export interface ThoughtRect { x:number; y:number; width:number; height:number }
export interface ThoughtPoint { x:number; y:number }
export type ThoughtSide = 'above'|'left'|'right';
export interface ThoughtPlacement extends ThoughtRect {
  side:ThoughtSide;
  headDistance:number;
  tailX:number;
  tailY:number;
  tailAngle:number;
  tailLength:number;
}
export interface ThoughtPlacementOptions {
  /** Actual painted, currently visible speaker bounds, never a stale actor. */
  heroRect:ThoughtRect;
  headRect?:ThoughtRect;
  headPoint?:ThoughtPoint;
  /** For a baked scene, an exact union can avoid unused parts of its bbox. */
  characterRects?:readonly ThoughtRect[];
  bubbleSize:{width:number;height:number};
  obstacles?:readonly ThoughtRect[];
  bounds?:ThoughtRect;
  preferredSide?:ThoughtSide;
}

const clamp=(n:number,min:number,max:number)=>Math.max(min,Math.min(max,n));
const right=(r:ThoughtRect)=>r.x+r.width;
const bottom=(r:ThoughtRect)=>r.y+r.height;
const validRect=(r:ThoughtRect)=>[r.x,r.y,r.width,r.height].every(Number.isFinite)&&r.width>0&&r.height>0;
const expand=(r:ThoughtRect,gap:number):ThoughtRect=>({x:r.x-gap,y:r.y-gap,width:r.width+gap*2,height:r.height+gap*2});
const intersects=(a:ThoughtRect,b:ThoughtRect)=>a.x<right(b)&&right(a)>b.x&&a.y<bottom(b)&&bottom(a)>b.y;
const nearest=(r:ThoughtRect,p:ThoughtPoint):ThoughtPoint=>({x:clamp(p.x,r.x,right(r)),y:clamp(p.y,r.y,bottom(r))});
const rectDistance=(a:ThoughtRect,b:ThoughtRect)=>Math.hypot(Math.max(a.x-right(b),b.x-right(a),0),Math.max(a.y-bottom(b),b.y-bottom(a),0));

/** Returns the first point of a segment inside a rect, as a fraction 0…1. */
function entry(from:ThoughtPoint,to:ThoughtPoint,r:ThoughtRect):number|null {
  let lo=0,hi=1;
  for(const [start,delta,min,max] of [[from.x,to.x-from.x,r.x,right(r)],[from.y,to.y-from.y,r.y,bottom(r)]]){
    if(Math.abs(delta)<1e-8){if(start<min||start>max)return null;continue;}
    const a=(min-start)/delta,b=(max-start)/delta;
    lo=Math.max(lo,Math.min(a,b));hi=Math.min(hi,Math.max(a,b));
    if(lo>hi)return null;
  }
  return lo;
}

/** Full text determines height before typewriting, so its box never grows over
 * the speaker. Conservative glyph estimates also cover mixed Chinese/English. */
export function thoughtBubbleSize(text:string,width=260):{width:number;height:number} {
  const w=clamp(Number.isFinite(width)?width:260,180,320),available=w-30;
  let lines=1,lineWidth=0;
  const tokens=text.match(/\n|[\u2e80-\u9fff\uf900-\ufaff]|[^\s\u2e80-\u9fff\uf900-\ufaff]+|[^\S\n]+/gu)??[];
  for(const token of tokens){
    if(token==='\n'){lines++;lineWidth=0;continue;}
    const size=/^[\u2e80-\u9fff\uf900-\ufaff]$/u.test(token)?16:/^\s+$/u.test(token)?token.length*4.5:Array.from(token).reduce((n,c)=>n+(/[MW@#%]/.test(c)?11.5:/[ilI.,'!:;]/.test(c)?4.8:8.8),0);
    if(lineWidth+size>available&&lineWidth>0){lines++;lineWidth=0;}
    // Exceptionally long words wrap with CSS overflow-wrap:anywhere.
    if(size>available){lines+=Math.floor(size/available);lineWidth=size%available;}else lineWidth+=size;
  }
  return {width:w,height:Math.max(68,lines*22+26)};
}

/** The bubble itself must remain within 30u of the head and at least 8u from
 * every painted character part. HUDs and active panels receive a 4u margin. */
export function placeThought(o:ThoughtPlacementOptions):ThoughtPlacement|null {
  const body=o.heroRect,bounds=o.bounds??{x:0,y:0,width:1280,height:720};
  if(!validRect(body)||!validRect(bounds))return null;
  const head=o.headRect??{x:body.x,y:body.y,width:body.width,height:Math.min(64,body.height*.28)};
  if(!validRect(head)||!intersects(head,bounds))return null;
  const headPoint=o.headPoint??{x:head.x+head.width/2,y:head.y+head.height*.35};
  if(![headPoint.x,headPoint.y,o.bubbleSize.width,o.bubbleSize.height].every(Number.isFinite))return null;
  const width=o.bubbleSize.width,height=o.bubbleSize.height;
  if(width<=0||height<=0||width>bounds.width-20||height>bounds.height-20)return null;
  const parts=(o.characterRects?.length?o.characterRects:[body]).filter(validRect);
  if(!parts.length)return null;
  const characterSafe=parts.map(r=>expand(r,8));
  const obstacles=(o.obstacles??[]).filter(validRect).map(r=>expand(r,4));
  const xMin=bounds.x+10,xMax=right(bounds)-width-10,yMin=bounds.y+10,yMax=bottom(bounds)-height-10;
  const cx=head.x+head.width/2;
  const candidates:{x:number;y:number;side:ThoughtSide}[]=[];
  const add=(x:number,y:number,side:ThoughtSide)=>candidates.push({x:clamp(x,xMin,xMax),y:clamp(y,yMin,yMax),side});
  // All candidates originate beside the actual head. Obstacle-edge candidates
  // may slide a box locally but can never send it to an unrelated screen corner.
  const aboveXs=[cx-width/2,headPoint.x-width+30,headPoint.x-30,head.x,right(head)-width,right(head)+12,head.x-width-12];
  const aboveYs=[head.y-height-16,body.y-height-16];
  for(const y of aboveYs)for(const x of aboveXs)add(x,y,'above');
  const sideYs=[headPoint.y-height/2,head.y,head.y-height+24,head.y+head.height-height/2];
  for(const y of sideYs){
    for(const x of [body.x-width-12,head.x-width-12])add(x,y,'left');
    for(const x of [right(body)+12,right(head)+12])add(x,y,'right');
  }
  for(const r of obstacles){
    for(const x of [r.x-width-1,right(r)+1])add(x,head.y-height-16,'above');
    for(const y of [r.y-height-1,bottom(r)+1]){
      add(body.x-width-12,y,'left');add(right(body)+12,y,'right');
    }
  }
  let chosen:ThoughtPlacement|null=null,best=Infinity;
  for(const c of candidates){
    const bubble={x:c.x,y:c.y,width,height};
    const headDistance=rectDistance(bubble,head);
    if(headDistance>30.001||characterSafe.some(r=>intersects(bubble,r))||obstacles.some(r=>intersects(bubble,r)))continue;
    const base=nearest(bubble,headPoint),dx=headPoint.x-base.x,dy=headPoint.y-base.y;
    const rayLength=Math.hypot(dx,dy);
    if(rayLength<1)continue;
    // Stop before the first character part. The pointer cannot cross a shoulder
    // or hair to reach a mathematically convenient face centre.
    const hits=characterSafe.map(r=>entry(base,headPoint,r)).filter((n):n is number=>n!==null);
    const fraction=hits.length?Math.min(...hits):Math.max(0,1-8/rayLength);
    const length=rayLength*fraction;
    if(length>48.001)continue;
    const tip={x:base.x+dx*fraction,y:base.y+dy*fraction};
    if(obstacles.some(r=>entry(base,tip,expand(r,5))!==null))continue;
    const preference=c.side===(o.preferredSide??'above')?0:c.side==='above'?5:15;
    const score=preference+headDistance*.8+length*.3+Math.abs((c.x+width/2)-cx)*.025+Math.abs((c.y+height/2)-(head.y-height/2-16))*.015;
    if(score>=best)continue;
    best=score;
    chosen={...bubble,side:c.side,headDistance,tailX:base.x-c.x,tailY:base.y-c.y,tailAngle:Math.atan2(dy,dx)*180/Math.PI,tailLength:length};
  }
  return chosen;
}

import type {PenaltyThoughtScope} from './game/penalty-thoughts-v55.ts';

export interface ThoughtRect {x:number;y:number;width:number;height:number}
export interface PenaltyThoughtLayoutOptions {
 scope:PenaltyThoughtScope;
 /** The visible Phaser hero image, expressed in the 1280 × 720 game plane. */
 heroRect:ThoughtRect;
 bubbleSize?:{width:number;height:number};
 forbiddenRects?:readonly ThoughtRect[];
 bounds?:ThoughtRect;
}
export interface PenaltyThoughtLayout extends ThoughtRect {
 /** Pointer origin, relative to the bubble; angle is in degrees. */
 tailX:number;tailY:number;tailAngle:number;tailLength:number;
}

const clamp=(value:number,low:number,high:number)=>Math.max(low,Math.min(high,value));
const overlapArea=(a:ThoughtRect,b:ThoughtRect)=>Math.max(0,Math.min(a.x+a.width,b.x+b.width)-Math.max(a.x,b.x))*Math.max(0,Math.min(a.y+a.height,b.y+b.height)-Math.max(a.y,b.y));
const expand=(r:ThoughtRect,amount:number):ThoughtRect=>({x:r.x-amount,y:r.y-amount,width:r.width+amount*2,height:r.height+amount*2});

/** Reserve the whole message before typewriting, so the bubble never grows away
 * from its speaker. The allowance also covers normal Latin word wrapping. */
export function penaltyThoughtHeight(message:string,width=260):number {
 const available=Math.max(100,width-28),lineHeight=22;
 let lines=1,lineWidth=0;
 const tokens=message.match(/[\u2e80-\ua4cf\uac00-\ud7ff\uf900-\ufaff\u3000-\u303f\uff00-\uffef]|[^\s\u2e80-\ua4cf\uac00-\ud7ff\uf900-\ufaff\u3000-\u303f\uff00-\uffef]+|\s+/gu)||[];
 for(const token of tokens){
  const widthOf=[...token].reduce((sum,char)=>sum+(/[\u2e80-\ua4cf\uac00-\ud7ff\uf900-\ufaff\u3000-\u303f\uff00-\uffef]/u.test(char)?16:/\s/.test(char)?4.5:8.5),0);
  if(token.includes('\n')){lines+=token.split('\n').length-1;lineWidth=0;continue}
  if(lineWidth&&lineWidth+widthOf>available){lines++;lineWidth=0}
  lineWidth+=widthOf;
  if(lineWidth>available){const extra=Math.floor(lineWidth/available);lines+=extra;lineWidth-=extra*available}
 }
 return Math.max(68,lines*lineHeight+24);
}

/** Keep penalty thoughts beside their actual speaker, clear of the active
 * question/game panel. No game state or ordinary thought positions are changed. */
export function penaltyThoughtLayout(options:PenaltyThoughtLayoutOptions):PenaltyThoughtLayout {
 const {scope,heroRect:hero}=options,bounds=options.bounds??{x:0,y:0,width:1280,height:720};
 const width=clamp(options.bubbleSize?.width??260,180,270),height=Math.max(58,options.bubbleSize?.height??90);
 const centerX=hero.x+hero.width/2,target={x:centerX,y:hero.y-8};
 const preferredX=scope==='stair'?centerX-width+28:centerX-width/2;
 const preferredY=hero.y-height-24;
 const obstacleDefaults:ThoughtRect[]=scope==='stair'
  ?[{x:28,y:143,width:625,height:430},{x:0,y:665,width:1280,height:55}]
  :[{x:625,y:160,width:623,height:430},{x:0,y:665,width:1280,height:55}];
 const obstacles=[expand(hero,8),...(options.forbiddenRects??obstacleDefaults).map(r=>expand(r,5))];
 const xs=[preferredX,centerX-width/2,preferredX-36,preferredX+36,preferredX-72,preferredX+72,hero.x-width-16,hero.x+hero.width+16,...obstacles.flatMap(rect=>[rect.x-width-8,rect.x+rect.width+8])];
 const ys=[preferredY,preferredY-22,preferredY-46,hero.y+12,...obstacles.flatMap(rect=>[rect.y-height-8,rect.y+rect.height+8])];
 let best:ThoughtRect={x:preferredX,y:preferredY,width,height},bestScore=Infinity;
 for(const x of xs)for(const y of ys){
  const candidate={x:clamp(x,bounds.x+14,bounds.x+bounds.width-width-14),y:clamp(y,bounds.y+14,bounds.y+bounds.height-height-14),width,height};
  const overlap=obstacles.reduce((area,rect)=>area+overlapArea(candidate,rect),0);
  const nearestX=clamp(target.x,candidate.x,candidate.x+width),nearestY=clamp(target.y,candidate.y,candidate.y+height);
  const distance=Math.hypot(target.x-nearestX,target.y-nearestY);
  const score=overlap*10000+distance*4+Math.abs(candidate.x-preferredX)*.1+Math.abs(candidate.y-preferredY)*.18;
  if(score<bestScore){best=candidate;bestScore=score}
 }
 // Attach the short pointer to the nearest edge, never across the character.
 let tailX=clamp(target.x-best.x,18,width-18),tailY=clamp(target.y-best.y,14,height-14);
 if(target.y>=best.y+height)tailY=height-1;
 else if(target.y<=best.y)tailY=1;
 else if(target.x<=best.x)tailX=1;
 else tailX=width-1;
 const dx=target.x-(best.x+tailX),dy=target.y-(best.y+tailY);
 return {...best,tailX,tailY,tailAngle:Math.atan2(dy,dx)*180/Math.PI,tailLength:Math.min(64,Math.hypot(dx,dy))};
}

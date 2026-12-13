import {fitImageRect} from './dialogue-thought-v61.ts';
import {spriteClipForURL,correctedSpriteBoundsForURL} from './sprite-crop-v63.ts';

export interface ClipRect63 {x:number;y:number;width:number;height:number}
/** A source-frame crop is applied after object-fit, preserving the original
 * canvas position instead of zooming a trimmed sprite into the element. */
export function spriteClipInsets(box:{width:number;height:number},source:{width:number;height:number},crop:ClipRect63,objectFit='contain',objectPosition='50% 50%'){
 const paint=fitImageRect({box:{x:0,y:0,...box},intrinsicWidth:source.width,intrinsicHeight:source.height,objectFit,objectPosition,alpha:{x:crop.x/source.width,y:crop.y/source.height,width:crop.width/source.width,height:crop.height/source.height}});
 if(!paint)return null;
 return {top:Math.max(0,paint.y),right:Math.max(0,box.width-paint.x-paint.width),bottom:Math.max(0,box.height-paint.y-paint.height),left:Math.max(0,paint.x)};
}

/** Also cover store/gear/report <img> paths, not only the two canvas renderers. */
export function clipSpriteImages(root:HTMLElement){
 for(const image of root.querySelectorAll<HTMLImageElement>('img')){
  const url=image.currentSrc||image.src,crop=spriteClipForURL(url),bounds=correctedSpriteBoundsForURL(url);
  if(!crop||!bounds){if(image.dataset.spriteClip63){image.style.clipPath='';delete image.dataset.spriteClip63}continue}
  const style=getComputedStyle(image),insets=spriteClipInsets({width:image.clientWidth,height:image.clientHeight},{width:bounds.sourceWidth,height:bounds.sourceHeight},crop,style.objectFit,style.objectPosition);
  if(!insets)continue;
  image.style.clipPath=`inset(${insets.top}px ${insets.right}px ${insets.bottom}px ${insets.left}px)`;image.dataset.spriteClip63='true';
 }
}

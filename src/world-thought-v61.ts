import {spriteBoundsForURL,spriteHeadBoundsForURL,type SpriteAlphaBounds} from './sprite-alpha-bounds-v61.ts';
import type {ThoughtRect,ThoughtPoint} from './thought-anchor-v61.ts';

export interface WorldThoughtSprite {x:number;y:number;width:number;height:number;originX:number;originY:number;url:string;flipX?:boolean}
export interface WorldSpriteThoughtAnchor {heroRect:ThoughtRect;headRect:ThoughtRect;headPoint:ThoughtPoint}

/** The caller supplies the currently painted sprite. Unknown art never uses an
 * old actor, a default position, or an image's transparent canvas as its head.
 * Display dimensions and origins are already Phaser's actual rendered values,
 * including the animation foot baseline (282/288) and per-character scaling.
 */
export function worldSpriteThoughtAnchor(sprite:WorldThoughtSprite):WorldSpriteThoughtAnchor|null {
 const {x,y,width,height,originX,originY,url,flipX}=sprite;
 if(![x,y,width,height,originX,originY].every(Number.isFinite)||width<=0||height<=0)return null;
 const body=spriteBoundsForURL(url),head=spriteHeadBoundsForURL(url);if(!body||!head)return null;
 const displayed=(r:SpriteAlphaBounds):ThoughtRect=>({
  x:x-width*originX+width*(flipX?1-r.x-r.width:r.x),
  y:y-height*originY+height*r.y,width:width*r.width,height:height*r.height,
 });
 const heroRect=displayed(body),headRect=displayed(head);
 return {heroRect,headRect,headPoint:{x:headRect.x+headRect.width/2,y:headRect.y+headRect.height*.65}};
}

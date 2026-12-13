import type {ThoughtRect,ThoughtPoint} from './thought-anchor-v61.ts';

export interface BakedBedroomThoughtAnchor {heroRect:ThoughtRect;headRect:ThoughtRect;headPoint:ThoughtPoint;characterRects?:readonly ThoughtRect[]}
type Box=readonly [number,number,number,number];
type MeasuredAnchor=readonly [body:Box,head:Box,face:readonly [number,number],parts?:readonly Box[]];

/** Manually measured visible student bounds in the 1280 × 720 bedroom art.
 * Each entry is a conservative union of both animation frames. These are the
 * baked sleeping/reaching students, not the moving alarm clock or foreground
 * hand. Hair, hats and the reaching arm remain inside the protected body box.
 */
const ORIGINAL:Readonly<Record<string,MeasuredAnchor>>={
 M01:[[110,295,405,300],[110,295,225,200],[235,390]],
 F01:[[100,290,510,345],[100,290,440,280],[295,425]],
 // M02 lies higher than the other students. A single bbox fills empty
 // space above the right shoulder and wrongly blocks the gap beside the
 // head under the alarm HUD. Protect the actual head/torso/forearm union.
 M02:[[80,158,505,427],[175,210,170,160],[245,295],[
  [80,158,265,230],[275,205,310,200],[329,365,226,220],
 ]],
 F02:[[100,320,565,315],[100,320,310,245],[275,445]],
};
const FIXED:Readonly<Record<string,Readonly<Record<'sleep'|'reach',MeasuredAnchor>>>>={
 U01:{sleep:[[140,390,385,240],[140,390,290,200],[285,495]],reach:[[140,390,425,320],[140,390,290,200],[285,495]]},
 U02:{sleep:[[145,375,395,225],[145,375,390,200],[295,495]],reach:[[145,375,495,340],[145,375,390,200],[295,495]]},
 U03:{sleep:[[135,375,335,240],[135,375,260,215],[275,505]],reach:[[135,375,485,340],[135,375,260,215],[275,505]]},
 U04:{sleep:[[130,355,370,250],[130,355,300,215],[275,475]],reach:[[130,355,420,340],[130,355,300,215],[275,475]]},
 U05:{sleep:[[150,380,340,240],[150,380,245,210],[290,500]],reach:[[150,380,420,310],[150,380,245,210],[290,500]]},
 U06:{sleep:[[110,300,335,290],[110,300,280,250],[255,440]],reach:[[110,300,385,345],[110,300,280,250],[255,440]]},
 U07:{sleep:[[130,345,345,250],[130,345,255,220],[270,480]],reach:[[130,345,515,350],[130,345,255,220],[270,480]]},
 U08:{sleep:[[125,325,345,280],[125,325,295,240],[275,475]],reach:[[125,325,565,370],[125,325,295,240],[275,475]]},
 U09:{sleep:[[140,325,335,260],[140,325,275,230],[285,460]],reach:[[140,325,535,370],[140,325,275,230],[285,460]]},
 U10:{sleep:[[90,258,495,365],[90,258,480,305],[310,435]],reach:[[90,258,555,425],[90,258,480,305],[310,435]]},
};
const rect=([x,y,width,height]:Box):ThoughtRect=>({x,y,width,height});

/** Returns null for a non-bedroom key; never invents an off-screen speaker. */
export function bedroomThoughtAnchor(bgKey:string):BakedBedroomThoughtAnchor|null {
 const original=bgKey.match(/^v2-bedroom-(M01|F01|M02|F02)-[01]$/);
 const fixed=bgKey.match(/^v47-bedroom-(U0[1-9]|U10)-(sleep|reach)-[01]$/);
 const measured=original?ORIGINAL[original[1]]:fixed?FIXED[fixed[1]]?.[fixed[2] as 'sleep'|'reach']:undefined;
 if(!measured)return null;
 const [body,head,[x,y],parts]=measured;
 return {heroRect:rect(body),headRect:rect(head),headPoint:{x,y},...(parts?{characterRects:parts.map(rect)}:{})};
}

export const BEDROOM_THOUGHT_KEYS:readonly string[]=[
 ...Object.keys(ORIGINAL).flatMap(id=>[0,1].map(frame=>`v2-bedroom-${id}-${frame}`)),
 ...Object.keys(FIXED).flatMap(id=>['sleep','reach'].flatMap(pose=>[0,1].map(frame=>`v47-bedroom-${id}-${pose}-${frame}`))),
];

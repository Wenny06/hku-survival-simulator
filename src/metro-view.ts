import {METRO_OCCLUDERS,METRO_EXTRA_OBSTACLES,METRO_WALLS,circleRect,createMetroCrowd,metroFloorClear,type Commuter} from './game/commute-v2.ts';

/** All scene content shares one ground-plane painter order. Sprite height never
 * decides whether somebody is behind a pillar: their feet do. */
export interface MetroPaintItem{
 id:string;key:string;x:number;y:number;width:number;height:number;origin:number;
 sortY:number;angle?:number;crop?:{x:number;y:number;w:number;h:number};
}
export interface MetroHero{x:number;y:number;key:string}
export function metroRenderPlan(people:readonly Commuter[],hero:MetroHero):MetroPaintItem[]{
 const result:MetroPaintItem[]=people.map((n,i)=>({id:'npc'+i,key:`npc-${n.kind}-${n.direction}`,x:n.x,y:n.y+6,width:62,height:77,origin:1,sortY:n.y+6}));
 result.push({id:'hero',key:hero.key,x:hero.x,y:hero.y+6,width:62,height:77,origin:1,sortY:hero.y+6});
 for(const o of METRO_OCCLUDERS)result.push({id:'occl-'+o.id,key:'bg-B04',x:640,y:360,width:1280,height:720,origin:.5,sortY:o.base,crop:o});
 for(const o of METRO_EXTRA_OBSTACLES)result.push({id:'extra-'+o.id,key:o.key,x:o.x+o.w/2,y:o.y+o.h,width:o.visualW,height:o.visualH,origin:1,sortY:o.y+o.h});
 result.push(
  {id:'queue-left',key:'prop-P02-6',x:146,y:326,width:188,height:62,origin:1,sortY:326},
  {id:'queue-top',key:'prop-P02-6',x:472,y:194,width:103,height:26,origin:.5,sortY:246,angle:90},
  {id:'cart0',key:'prop-P03-3',x:582,y:383,width:76,height:80,origin:1,sortY:383},
  {id:'cart1',key:'prop-P03-3',x:1076,y:570,width:84,height:85,origin:1,sortY:570},
 );
 return result.sort((a,b)=>a.sortY-b.sortY||(a.crop?0:1)-(b.crop?0:1));
}

/** Same clear-floor crowd generator as play. Tiny independent floor-safe shuffles keep
 * the video alive without inventing positions inside scenery or other people. */
export function metroDemoCrowd(time:number):Commuter[]{
 return crowd.map((n,i)=>{
  const x=n.x+Math.sin(time*.62+i)*1.2,y=n.y+Math.sin(time*.55+i*1.7)*1.2;
  return {...n,...(metroFloorClear(x,y,16)&&crowd.every((p,j)=>j===i||Math.hypot(p.x-x,p.y-y)>33)?{x,y}:{}),moving:false};
 });
}

/** A presentation path from the real maze's clear-floor grid, including queues,
 * pillars, luggage and trolleys. It uses the same 17px foot collision radius. */
function demoPath(){
 const step=24,start={x:3,y:23},queue=[start],seen=new Map<string,string|null>([['3,23',null]]);
 let goal='';
 for(let at=0;at<queue.length;at++){
  const n=queue[at],key=n.x+','+n.y;
  if(n.x===44&&n.y===5){goal=key;break}
  for(const [dx,dy]of [[1,0],[-1,0],[0,1],[0,-1]]){
   const x=n.x+dx,y=n.y+dy,k=x+','+y,px=x*step,py=y*step,door=px>1021&&px<1106;
   if(x<2||x>51||y<3||y>27||py<(door?86:139)||seen.has(k)||METRO_WALLS.some(q=>circleRect(px,py,19,q)))continue;
   seen.set(k,key);queue.push({x,y});
  }
 }
 if(!goal)throw Error('Metro demonstration route is blocked');
 const out:Array<{x:number;y:number}>=[];
 while(goal){const [x,y]=goal.split(',').map(Number);out.unshift({x:x*step,y:y*step});goal=seen.get(goal)||''}
 return [{x:82,y:548},...out];
}
export const METRO_DEMO_PATH=demoPath();
// Reserve the demonstration walking lane so the explanatory clip does not show
// the player passing straight through an otherwise correctly drawn commuter.
const crowd=createMetroCrowd(7025,70,(x,y)=>METRO_DEMO_PATH.some(p=>Math.hypot(p.x-x,p.y-y)<40));
const distances=METRO_DEMO_PATH.slice(1).map((b,i)=>Math.hypot(b.x-METRO_DEMO_PATH[i].x,b.y-METRO_DEMO_PATH[i].y));
const headings=METRO_DEMO_PATH.slice(1).map((b,i)=>Math.atan2(b.y-METRO_DEMO_PATH[i].y,b.x-METRO_DEMO_PATH[i].x));
const slowSegments=headings.map((angle,i)=>(i>0&&angle!==headings[i-1])||(i<headings.length-1&&angle!==headings[i+1]));
const weights=distances.map((distance,i)=>distance*(slowSegments[i]?1.9:1));
const totalWeight=weights.reduce((a,b)=>a+b,0);
export function metroDemoHero(time:number){
 let distance=Math.max(0,Math.min(1,(time-2)/15))*totalWeight,index=0;
 while(index<weights.length-1&&distance>weights[index])distance-=weights[index++];
 const a=METRO_DEMO_PATH[index],b=METRO_DEMO_PATH[index+1],p=weights[index]?Math.min(1,distance/weights[index]):1;
 const direction:Commuter['direction']=b.x>a.x?'right':b.x<a.x?'left':b.y>a.y?'down':'up';
 return {x:a.x+(b.x-a.x)*p,y:a.y+(b.y-a.y)*p,direction,moving:time>2&&time<17,nearCorner:slowSegments[index]};
}

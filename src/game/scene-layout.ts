import {clamp,type RouteId} from './config.ts';
/** Coordinate pairs follow the centers of the painted stair treads, not the rail. */
export const STAIR_PATHS={admiralty:{start:[1080,650],end:[1225,434]},hku:{start:[975,593],end:[1140,331]}} as const;
export function stairFoot(route:RouteId,progress:number){const p=clamp(progress,0,1),s=STAIR_PATHS[route];return{x:s.start[0]+(s.end[0]-s.start[0])*p,y:s.start[1]+(s.end[1]-s.start[1])*p}}
export function corridorProjection(route:RouteId,worldX:number){const p=worldX/900,ad=route==='admiralty';return{x:180+(ad?868:920)*p,y:(ad?654:650)+(ad?-109:-30)*p,scale:(ad?868:920)/900,heroHeight:(ad?250:235)+(ad?5:15)*clamp(p,0,1)}}

/** Demonstration-to-play is an immediate handoff, not another scene reveal. */
export function phaseUsesIris(from:string,to:string):boolean{
 if(from==='tutorial'&&['alarm','metro','runner','classroom'].includes(to))return false;
 return !(from==='boss-tutorial'&&to==='boss');
}

/** Incidents and the check-in sequence remain continuous. Stair travel still reveals its new scene. */
export function worldUsesIris(previous:string,next:string):boolean{
 const a=previous.split(':'),b=next.split(':');
 if(a[0]!=='runner'||b[0]!=='runner')return true;
 if(a[1]!==b[1]||a[2]!==b[2])return true;
 if(a[3]==='escalator'||b[3]==='escalator')return true;
 const checkIn=['door','loading','puzzle','scanning','seated'];
 if(checkIn.includes(a[3])&&checkIn.includes(b[3]))return false;
 return !(a[3]==='encounter'||b[3]==='encounter');
}

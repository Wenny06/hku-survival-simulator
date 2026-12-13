export interface VisitStorage{getItem(key:string):string|null}
/** Snapshot before migrations or preference writes. Reading a previous visit
 * never changes the saved student, coins, titles or campus. */
export function hadHomeVisit(storage:VisitStorage|null,legacyKeys:readonly string[]){
 if(!storage)return false;
 try{return legacyKeys.some(key=>storage.getItem(key)!==null)}catch{return false}
}

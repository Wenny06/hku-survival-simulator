import {CHAPTERS,DeviceProgress,type CompletionHistoryEntry} from './device-progress.ts';
import {bestRunRecord,parseRunRecord,type RunRecord} from './run-records-v67.ts';

/** Full cards restore journey access even when chapters were skipped. Only
 * unaided clear cards may restore bests; skipped campuses never grant exploration. */
export function recoverRecordedProgress(progress:DeviceProgress,raw:readonly unknown[]):boolean{
 const unique=new Map<string,RunRecord>();
 for(const value of raw){
  const record=parseRunRecord(value);if(!record||unique.has(record.id))continue;
  const fullJourney=CHAPTERS.every(chapter=>record.rescueModes[chapter]==='story'||(record.rescueModes[chapter]==='standard'||record.rescueModes[chapter]==='assisted')&&!!record.report.chapterGrades[chapter]);
  if(fullJourney&&(record.eligible||record.kind==='assisted'||record.kind==='story'))unique.set(record.id,record);
 }
 const records=[...unique.values()];
 const completion=(record:RunRecord):CompletionHistoryEntry=>({id:record.id,completedAt:record.completedAt,mode:record.kind,skippedChapters:record.skippedChapters,characterId:record.studentId,routeId:record.routeId,titleId:record.overall.titleId,stars:record.overall.stars,score:record.overall.score,chapters:record.report.chapterGrades});
 let changed=progress.restoreCompletionHistory(records.map(completion));
 for(const id of new Set(records.map(record=>record.studentId))){const best=bestRunRecord(records,id);if(best&&progress.restoreBest(completion(best)))changed=true;}
 return changed;
}

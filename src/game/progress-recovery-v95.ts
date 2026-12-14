import {CHAPTERS,DeviceProgress,type CompletionHistoryEntry} from './device-progress.ts';
import {bestRunRecord,parseRunRecord,type RunRecord} from './run-records-v67.ts';

/** Full cards are the durable evidence for missing summary routes. Never infer
 * a campus from the selected route, a practice session or a best-only summary. */
export function recoverRecordedProgress(progress:DeviceProgress,raw:readonly unknown[]):boolean{
 const unique=new Map<string,RunRecord>();
 for(const value of raw){const record=parseRunRecord(value);if(record&&!unique.has(record.id)&&(record.eligible||record.kind==='assisted'&&record.skippedChapters.length===0&&CHAPTERS.every(chapter=>!!record.report.chapterGrades[chapter]&&(record.rescueModes[chapter]==='standard'||record.rescueModes[chapter]==='assisted'))))unique.set(record.id,record);}
 const records=[...unique.values()];
 const completion=(record:RunRecord):CompletionHistoryEntry=>({id:record.id,completedAt:record.completedAt,mode:record.kind==='assisted'?'assisted':'standard',characterId:record.studentId,routeId:record.routeId,titleId:record.overall.titleId,stars:record.overall.stars,score:record.overall.score,chapters:record.report.chapterGrades});
 let changed=progress.restoreCompletionHistory(records.map(completion));
 for(const id of new Set(records.map(record=>record.studentId))){const best=bestRunRecord(records,id);if(best&&progress.restoreBest(completion(best)))changed=true;}
 return changed;
}

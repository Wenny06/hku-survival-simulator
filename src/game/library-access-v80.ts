import {CHARACTERS,type StudentId} from './config.ts';
import {FIXED_CAST,type FixedRoster} from './fixed-cast.ts';
import {CHAPTERS,type DeviceProgress} from './device-progress.ts';
import type {CampusStyles} from './cosmetics.ts';
import type {RunRecords,RunRecord} from './run-records-v67.ts';
import type {ClearedLoadouts,ClearedLoadoutEntry} from './cleared-loadouts-v80.ts';

const students:readonly StudentId[]=[...CHARACTERS,...FIXED_CAST.map(student=>student.id)];
export interface LibraryStudent{id:StudentId;loadouts:ClearedLoadoutEntry[]}

/** Access is earned by the same complete-day gate as chapter practice. A saved
 * kit alone, a purchase or an individual practice win never unlocks a student. */
export function libraryStudents(progress:DeviceProgress,loadouts:ClearedLoadouts):LibraryStudent[]{
 return students.filter(id=>progress.canPractice(id)).map(id=>({id,loadouts:loadouts.list(id)}));
}
const fullRun=(record:RunRecord)=>CHAPTERS.every(chapter=>
 !!record.rescueModes[chapter]&&(!!record.report.chapterGrades[chapter]||record.skippedChapters.includes(chapter)));

/** Import real recorded full-day kits first. With the explicitly selected old-
 * version policy, capture the current kit only once for a cleared student who
 * has no saved configuration. Later equipment edits do not create new clears. */
export function syncLibraryClears(progress:DeviceProgress,loadouts:ClearedLoadouts,records:RunRecords,roster:FixedRoster,styles:CampusStyles,allowLegacy=true):void{
 loadouts.reload();
 for(const record of records.list()){
  if(!record.loadout||!students.includes(record.studentId)||!progress.canPractice(record.studentId)||!fullRun(record))continue;
  loadouts.record(record.studentId,record.loadout,{source:'clear',completedAt:record.completedAt,routeId:record.routeId});
 }
 if(!allowLegacy)return;
 for(const id of students){
  if(!progress.canPractice(id)||loadouts.list(id).length)continue;
  loadouts.record(id,{skill:roster.skill(id).id,victory:styles.victory(id),report:styles.report as 'report-journal'|'report-ticket'|'report-student'},{source:'legacy-current',routeId:progress.getStudent(id)?.lastRouteId});
 }
}

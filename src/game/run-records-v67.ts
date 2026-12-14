import {CHAPTERS,type ChapterId,type ProgressStorage} from './device-progress.ts';
import {ROUTES,type StudentId,type RouteId} from './config.ts';
import {EARNED_TITLES,type EarnedTitleId} from './earned-titles.ts';
import {gradeRun,normalizeChapterGrade107,type ChapterGrade,type GradePart} from './chapter-grades.ts';
import {calculateRunRating,calculateLegacyRunRating87} from './run-rating-v87.ts';
import type {CompletionMode} from './rescue.ts';
import type {FinalReportRun} from '../final-report.ts';
import {createIndexedDBRunRecordsBackend,createLocalRunRecordsBackend,createMemoryRunRecordsBackend,type RunRecordsBackend} from './run-records-storage-v67.ts';
import {parseClearedLoadout,type ClearedLoadout} from './cleared-loadouts-v80.ts';

export type {RunRecordsBackend} from './run-records-storage-v67.ts';
export type RecordReportTheme='report-journal'|'report-ticket'|'report-student';
export interface RunRecord {
 version:1;id:string;studentId:StudentId;routeId:RouteId;completedAt:number;gameVersion:string;bossSeconds:number;
 bossDifficulty?:'standard'|'hell';
 report:FinalReportRun;overall:{stars:number;score:number;titleId:EarnedTitleId};kind:CompletionMode;
 rescueModes:Partial<Record<ChapterId,CompletionMode>>;assistedChapters:ChapterId[];skippedChapters:ChapterId[];
 theme:RecordReportTheme;heroKey:string;eligible:boolean;loadout?:ClearedLoadout;
}
export type RunRecordInput=Omit<RunRecord,'eligible'>&{eligible?:boolean};
export interface RunRecordsOptions {backend?:RunRecordsBackend;indexedDB?:IDBFactory|null;databaseName?:string}
const object=(value:unknown):value is Record<string,unknown>=>!!value&&typeof value==='object'&&!Array.isArray(value);
const finite=(value:unknown,min:number,max:number):value is number=>typeof value==='number'&&Number.isFinite(value)&&value>=min&&value<=max;
const integer=(value:unknown,min:number,max:number):value is number=>finite(value,min,max)&&Number.isInteger(value);
const text=(value:unknown,max:number):value is string=>typeof value==='string'&&value.length>0&&value.length<=max;
const student=(value:unknown):value is StudentId=>typeof value==='string'&&/^(?:M01|M02|F01|F02|U0[1-9]|U10)$/.test(value);
const mode=(value:unknown):value is CompletionMode=>value==='standard'||value==='assisted'||value==='story';
const bossDifficulty=(value:unknown):value is NonNullable<FinalReportRun['bossDifficulty']>=>value==='standard'||value==='hell';
const title=(value:unknown):value is EarnedTitleId=>typeof value==='string'&&Object.hasOwn(EARNED_TITLES,value);
const copy=<T>(value:T):T=>structuredClone(value);
const chapterList=(value:unknown):ChapterId[]=>Array.isArray(value)?CHAPTERS.filter(chapter=>value.includes(chapter)):[];
const validChapterList=(value:unknown):value is ChapterId[]=>Array.isArray(value)&&value.every(chapter=>(CHAPTERS as readonly unknown[]).includes(chapter));

function grade(raw:unknown,chapter:ChapterId):ChapterGrade|null{
 if(!object(raw)||raw.chapter!==chapter||!integer(raw.stars,1,5)||!integer(raw.score,0,100)||!Array.isArray(raw.parts)||raw.parts.length>30)return null;
 if((raw.baseStars!==undefined||raw.baseScore!==undefined)&&(!integer(raw.baseStars,1,5)||!integer(raw.baseScore,0,100))||raw.assisted!==undefined&&typeof raw.assisted!=='boolean')return null;
 const parts:GradePart[]=[];
 for(const item of raw.parts){
  if(!object(item)||!text(item.id,60)||!text(item.en,240)||!text(item.zh,240)||!finite(item.max,0,100)||!finite(item.points,item.id==='assistance-discount107'&&item.max===0?-100:0,item.max))return null;
  parts.push({id:item.id,en:item.en,zh:item.zh,points:item.points,max:item.max});
 }
 return{chapter,stars:raw.stars,score:raw.score,parts,...(typeof raw.baseStars==='number'&&typeof raw.baseScore==='number'?{baseStars:raw.baseStars,baseScore:raw.baseScore}:{}),...(typeof raw.assisted==='boolean'?{assisted:raw.assisted}:{})};
}
function report(raw:unknown):FinalReportRun|null{
 if(!object(raw)||!object(raw.chapterGrades)||!Array.isArray(raw.earnedTitles)||raw.earnedTitles.length>500)return null;
 const grades:Partial<Record<ChapterId,ChapterGrade>>={};
 for(const chapter of CHAPTERS){if(raw.chapterGrades[chapter]===undefined)continue;const parsed=grade(raw.chapterGrades[chapter],chapter);if(!parsed)return null;grades[chapter]=parsed;}
 if(!integer(raw.coinsEarned,0,1e9)||!finite(raw.totalTime,0,1e9)||!integer(raw.deaths,0,1e6)||!finite(raw.trainRemaining,0,1e6)||!finite(raw.checkinRemaining,0,1e6)||!finite(raw.energy,0,100)||!finite(raw.satiety,0,100)||!integer(raw.timesPicked,0,1e6)||!integer(raw.helpGiven,0,1e6))return null;
 if(raw.bossDifficulty!==undefined&&!bossDifficulty(raw.bossDifficulty)||raw.bossTargetSeconds!==undefined&&!finite(raw.bossTargetSeconds,1,600))return null;
 return{chapterGrades:grades,earnedTitles:[...new Set(raw.earnedTitles.filter(title))],coinsEarned:raw.coinsEarned,totalTime:raw.totalTime,deaths:raw.deaths,trainRemaining:raw.trainRemaining,checkinRemaining:raw.checkinRemaining,energy:raw.energy,satiety:raw.satiety,timesPicked:raw.timesPicked,helpGiven:raw.helpGiven,...(bossDifficulty(raw.bossDifficulty)?{bossDifficulty:raw.bossDifficulty}:{}),...(typeof raw.bossTargetSeconds==='number'?{bossTargetSeconds:raw.bossTargetSeconds}:{})};
}
/** Final clear modes decide assistance. Full aided clears receive the shared
 * discount and may rank; a skipped or unfinished chapter never may. */
export function parseRunRecord(raw:unknown):RunRecord|null{
 if(!object(raw)||raw.version!==1||!text(raw.id,160)||!/^[A-Za-z0-9][A-Za-z0-9:_.-]*$/.test(raw.id)||!student(raw.studentId)||!ROUTES.includes(raw.routeId as RouteId)||!integer(raw.completedAt,0,8.64e15)||!text(raw.gameVersion,32)||!finite(raw.bossSeconds,1,600)||!mode(raw.kind)||!object(raw.overall)||!finite(raw.overall.stars,0,5)||!integer(raw.overall.score,0,100)||!title(raw.overall.titleId)||!object(raw.rescueModes)||!validChapterList(raw.assistedChapters)||!validChapterList(raw.skippedChapters)||!['report-journal','report-ticket','report-student'].includes(String(raw.theme))||!text(raw.heroKey,100))return null;
 if(!new RegExp(`^(?:char|v49|v50)-${raw.studentId}-(?:victory|peace|hug|front|portrait)$`).test(raw.heroKey))return null;
 if(raw.bossDifficulty!==undefined&&!bossDifficulty(raw.bossDifficulty))return null;
 const loadout=raw.loadout===undefined?undefined:parseClearedLoadout(raw.loadout);if(loadout===null)return null;
 const parsedReport=report(raw.report);if(!parsedReport)return null;
 const modes:Partial<Record<ChapterId,CompletionMode>>={};
 if(Object.keys(raw.rescueModes).some(chapter=>!(CHAPTERS as readonly string[]).includes(chapter)))return null;
 for(const chapter of CHAPTERS){const value=raw.rescueModes[chapter];if(value!==undefined&&!mode(value))return null;if(mode(value))modes[chapter]=value;}
 const finalEvidence=CHAPTERS.every(chapter=>modes[chapter]&&(modes[chapter]==='story'||!!parsedReport.chapterGrades[chapter]));
 const assisted=chapterList(finalEvidence?CHAPTERS.filter(chapter=>modes[chapter]==='assisted'):[...raw.assistedChapters,...CHAPTERS.filter(chapter=>modes[chapter]==='assisted')]);
 const skipped=chapterList(finalEvidence?CHAPTERS.filter(chapter=>modes[chapter]==='story'):[...raw.skippedChapters,...CHAPTERS.filter(chapter=>modes[chapter]==='story')]);
 const kind:CompletionMode=skipped.length||!finalEvidence&&raw.kind==='story'?'story':assisted.length||!finalEvidence&&raw.kind==='assisted'?'assisted':'standard';
 const difficulty=bossDifficulty(raw.bossDifficulty)?raw.bossDifficulty:parsedReport.bossDifficulty??'standard';
 const incoming={stars:raw.overall.stars,score:raw.overall.score,titleId:raw.overall.titleId};
 const rating=calculateRunRating(parsedReport.chapterGrades,difficulty,modes),legacy=calculateLegacyRunRating87(parsedReport.chapterGrades,difficulty);
 const matches=(stars:number,score:number)=>Math.abs(incoming.stars-stars)<1e-7&&incoming.score===score;
 // Existing immutable cards may contain the old raw/old-Hell total. Migrate
 // those once, retaining original chapter bases so future reads are stable.
 const adjustedPolicy=assisted.length>0||difficulty==='hell';
 const validPolicyTotal=!adjustedPolicy||!rating.complete||matches(rating.stars,rating.score)||matches(legacy.baseStars,legacy.baseScore)||matches(legacy.stars,legacy.score);
 for(const chapter of CHAPTERS){const g=parsedReport.chapterGrades[chapter];if(g&&modes[chapter]!=='story')parsedReport.chapterGrades[chapter]=normalizeChapterGrade107(g,modes[chapter]==='assisted',difficulty);}
 const overall={...incoming};
 if(adjustedPolicy&&validPolicyTotal&&finalEvidence){const adjusted=gradeRun(parsedReport.chapterGrades,parsedReport.deaths,difficulty,modes);overall.stars=adjusted.stars;overall.score=adjusted.score;overall.titleId=adjusted.titleId;if(difficulty==='hell')parsedReport.bossDifficulty='hell';}
 const eligible=validPolicyTotal&&kind!=='story'&&skipped.length===0&&!(difficulty==='hell'&&modes.boss==='assisted')&&CHAPTERS.every(chapter=>(modes[chapter]==='standard'||modes[chapter]==='assisted')&&!!parsedReport.chapterGrades[chapter]);
 return{version:1,id:raw.id,studentId:raw.studentId,routeId:raw.routeId as RouteId,completedAt:raw.completedAt,gameVersion:raw.gameVersion,bossSeconds:raw.bossSeconds,...(bossDifficulty(raw.bossDifficulty)?{bossDifficulty:raw.bossDifficulty}:{}),report:parsedReport,overall,kind,rescueModes:modes,assistedChapters:assisted,skippedChapters:skipped,theme:raw.theme as RecordReportTheme,heroKey:raw.heroKey,eligible,...(loadout?{loadout}:{})};
}
/** Stars and score are always taken together from one real eligible run with its assistance adjustment. */
export function compareRunRecords(a:RunRecord,b:RunRecord):number{return b.overall.stars-a.overall.stars||b.overall.score-a.overall.score||a.completedAt-b.completedAt||a.id.localeCompare(b.id);}
export function bestRunRecord(records:readonly RunRecord[],studentId?:StudentId):RunRecord|null{
 const candidates=records.map(parseRunRecord).filter((record):record is RunRecord=>!!record&&record.eligible&&(!studentId||record.studentId===studentId));
 candidates.sort(compareRunRecords);return candidates[0]?copy(candidates[0]):null;
}

/** Full cards live in IndexedDB, with no arbitrary per-character history cap.
 * Disabled/unavailable storage falls back to local storage or honest tab memory. */
export class RunRecords {
 readonly ready:Promise<void>;
 private records=new Map<string,RunRecord>();
 private backend:RunRecordsBackend=createMemoryRunRecordsBackend();
 private writeQueue:Promise<unknown>=Promise.resolve();
 private error:'unavailable'|'write-failed'|null=null;
 private storage:ProgressStorage|null;
 constructor(storage:ProgressStorage|null,options:RunRecordsOptions={}){this.storage=storage;this.ready=this.initialize(options);}
 get persistent(){return this.backend.kind!=='memory';}
 get storageKind(){return this.backend.kind;}
 get lastError(){return this.error;}
 private merge(values:unknown[],replace=false){for(const value of values){const record=parseRunRecord(value);if(record&&(replace||!this.records.has(record.id)))this.records.set(record.id,record);}}
 private async fallback(){
  if(this.storage)try{const local=createLocalRunRecordsBackend(this.storage);this.merge(await local.load());for(const record of this.records.values())await local.putIfAbsent(record);this.backend=local;return;}catch{/* Retain every captured card in this page when persistence is blocked. */}
  this.backend=createMemoryRunRecordsBackend([...this.records.values()]);
 }
 private async initialize(options:RunRecordsOptions){
  try{
   if(options.backend)this.backend=options.backend;
   else{const factory=options.indexedDB===undefined?(typeof indexedDB==='undefined'?null:indexedDB):options.indexedDB;this.backend=factory?await createIndexedDBRunRecordsBackend(factory,options.databaseName):this.storage?createLocalRunRecordsBackend(this.storage):createMemoryRunRecordsBackend();}
   this.merge(await this.backend.load());
   // Cards captured during a previous IndexedDB outage remain visible after
   // recovery. The primary database keeps the first snapshot for a run ID.
   if(this.backend.kind==='indexeddb'&&this.storage){
    let recovered:unknown[]=[];try{recovered=await createLocalRunRecordsBackend(this.storage).load();}catch{/* IndexedDB can still be durable when localStorage is blocked. */}
    for(const raw of recovered){const record=parseRunRecord(raw);if(!record||this.records.has(record.id))continue;this.records.set(record.id,record);try{await this.backend.putIfAbsent(record);}catch{this.error='write-failed';await this.fallback();break;}}
   }
  }catch{this.error='unavailable';await this.fallback();}
 }
 list(studentId?:StudentId):RunRecord[]{return[...this.records.values()].filter(record=>!studentId||record.studentId===studentId).sort((a,b)=>b.completedAt-a.completedAt||b.id.localeCompare(a.id)).map(copy);}
 get(id:string):RunRecord|null{const record=this.records.get(id);return record?copy(record):null;}
 best(studentId:StudentId){return bestRunRecord([...this.records.values()],studentId);}
 async refresh(){await this.ready;try{this.merge(await this.backend.load());}catch{this.error='unavailable';await this.fallback();}}
 append(raw:unknown):Promise<boolean>{
  const record=parseRunRecord(raw);if(!record)return Promise.resolve(false);
  const result=this.writeQueue.then(async()=>{
   await this.ready;if(this.records.has(record.id))return false;
   this.records.set(record.id,copy(record));
   try{
    const inserted=await this.backend.putIfAbsent(record);
    if(!inserted){this.records.delete(record.id);this.merge(await this.backend.load());return false;}
   }catch{this.error='write-failed';await this.fallback();}
   return true;
  });
  this.writeQueue=result.catch(()=>undefined);return result;
 }
}

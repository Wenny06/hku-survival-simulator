import {CHARACTERS,ROUTES,isStudentId,type StudentId,type RouteId} from './config.ts';
import {EARNED_TITLES,type EarnedTitleId} from './earned-titles.ts';
import {emptyLifetime,unlockedAchievements,type LifetimeStats} from './achievements.ts';
export const DEVICE_PROGRESS_KEY='hku-device-progress-v1';
export const CHAPTERS=['alarm','metro','runner','classroom','boss'] as const;
export type ChapterId=typeof CHAPTERS[number];
export interface StoredChapterGrade{stars:number;score:number}
export interface CompletedStudent{
 completedRuns:number;assistedRuns?:number;storyRuns?:number;completedRoutes:RouteId[];exploredRoutes?:RouteId[];lastRouteId:RouteId;titles:EarnedTitleId[];latestTitleId:EarnedTitleId;bestStars:number;bestScore:number;
 lifetime:LifetimeStats;achievements:EarnedTitleId[];bestChapters:Partial<Record<ChapterId,StoredChapterGrade>>;gradingVersion:1|2;
}
export interface DeviceProgressData{version:1;lastCharacterId:StudentId|null;students:Partial<Record<StudentId,CompletedStudent>>}
export interface ProgressStorage{getItem(key:string):string|null;setItem(key:string,value:string):void}
export interface CompletionResult{characterId:StudentId;routeId:RouteId;titleId:EarnedTitleId;stars:number;score:number;chapters?:Partial<Record<ChapterId,StoredChapterGrade>>;deathsInRun?:number}
export interface CompletionHistoryEntry extends CompletionResult{id:string;completedAt:number;mode:'standard'|'assisted'|'story';skippedChapters?:ChapterId[]}
/** Every archived full journey unlocks practice; score eligibility stays separate. */
export const completedJourneyCount=(record:CompletedStudent|null|undefined)=>record?(record.completedRuns+(record.assistedRuns||0)+(record.storyRuns||0)):0;
const empty=():DeviceProgressData=>({version:1,lastCharacterId:null,students:{}});
const object=(x:unknown):x is Record<string,unknown>=>!!x&&typeof x==='object'&&!Array.isArray(x);
const character=(x:unknown):x is StudentId=>isStudentId(x);
const route=(x:unknown):x is RouteId=>ROUTES.includes(x as RouteId);
const title=(x:unknown):x is EarnedTitleId=>typeof x==='string'&&Object.hasOwn(EARNED_TITLES,x);
const number=(x:unknown,min:number,max:number):x is number=>typeof x==='number'&&Number.isFinite(x)&&x>=min&&x<=max;
const integer=(x:unknown,min:number,max:number):x is number=>number(x,min,max)&&Number.isInteger(x);
const fresh=(r:RouteId='admiralty'):CompletedStudent=>({completedRuns:0,completedRoutes:[],exploredRoutes:[],lastRouteId:r,titles:[],latestTitleId:'needs-a-nap',bestStars:0,bestScore:0,lifetime:emptyLifetime(),achievements:[],bestChapters:{},gradingVersion:2});
function lifetime(raw:unknown):LifetimeStats{const x=emptyLifetime();if(object(raw))for(const k of Object.keys(x) as (keyof LifetimeStats)[])if(number(raw[k],0,1e9))x[k]=raw[k];return x}
function chapters(raw:unknown){const out:Partial<Record<ChapterId,StoredChapterGrade>>={};if(object(raw))for(const k of CHAPTERS){const g=raw[k];if(object(g)&&integer(g.stars,1,5)&&integer(g.score,0,100))out[k]={stars:g.stars,score:g.score}}return out}
/** Additive v1 migration retains old titles without inventing historical chapter scores. */
export function parseDeviceProgress(raw:string|null):DeviceProgressData{
 try{const p:unknown=raw?JSON.parse(raw):null;if(!object(p)||p.version!==1||!object(p.students))return empty();const data=empty();
  for(const id of [...new Set([...CHARACTERS,...Object.keys(p.students).filter(isStudentId)])]){const s=p.students[id];if(!object(s)||!integer(s.completedRuns,0,1_000_000)||!route(s.lastRouteId)||!title(s.latestTitleId)||!number(s.bestStars,0,5)||!integer(s.bestScore,0,100)||!Array.isArray(s.titles)||!Array.isArray(s.completedRoutes))continue;
   const titles=[...new Set(s.titles.filter(title))];if(s.completedRuns>0&&!titles.includes(s.latestTitleId))titles.push(s.latestTitleId);
   const routes=[...new Set(s.completedRoutes.filter(route))];if(s.completedRuns>0&&!s.assistedRuns&&!s.storyRuns&&!routes.includes(s.lastRouteId))routes.push(s.lastRouteId);
   const explored=[...new Set([...routes,...(Array.isArray(s.exploredRoutes)?s.exploredRoutes.filter(route):[])])];
   // A saved companion title identifies a known full assisted clear. A story
   // title cannot prove the skipped campus was actually completed.
   if(integer(s.assistedRuns,1,1_000_000)&&s.latestTitleId==='campus-companion'&&!explored.includes(s.lastRouteId))explored.push(s.lastRouteId);
   const stats=lifetime(s.lifetime),achievements=unlockedAchievements(stats,s.completedRuns,explored.length);for(const a of achievements)if(!titles.includes(a))titles.push(a);
   data.students[id]={completedRuns:s.completedRuns,assistedRuns:integer(s.assistedRuns,0,1_000_000)?s.assistedRuns:0,storyRuns:integer(s.storyRuns,0,1_000_000)?s.storyRuns:0,lastRouteId:s.lastRouteId,completedRoutes:routes,exploredRoutes:explored,titles,latestTitleId:s.latestTitleId,bestStars:s.bestStars,bestScore:s.bestScore,lifetime:stats,achievements,bestChapters:chapters(s.bestChapters),gradingVersion:s.gradingVersion===2?2:1};
  }if(character(p.lastCharacterId)&&completedJourneyCount(data.students[p.lastCharacterId])>0)data.lastCharacterId=p.lastCharacterId;return data;
 }catch{return empty()}
}
export class DeviceProgress{
 private data:DeviceProgressData=empty();persistent=true;private storage:ProgressStorage|null;
 constructor(storage:ProgressStorage|null){this.storage=storage;this.persistent=!!storage;this.reload()}
 get lastCharacterId(){return this.data.lastCharacterId}
 getAll(){return Object.keys(this.data.students).filter(isStudentId).map(id=>({id,record:this.getStudent(id)!}))}
 getStudent(id:StudentId):CompletedStudent|null{const s=this.data.students[id];return s?{...s,titles:[...s.titles],completedRoutes:[...s.completedRoutes],exploredRoutes:[...(s.exploredRoutes||s.completedRoutes)],lifetime:{...s.lifetime},achievements:[...s.achievements],bestChapters:structuredClone(s.bestChapters)}:null}
 canPractice(id:StudentId){const s=this.data.students[id];return !!s&&(completedJourneyCount(s)>0||s.bestStars>0)}
 reload(){if(!this.storage||!this.persistent)return;try{this.data=parseDeviceProgress(this.storage.getItem(DEVICE_PROGRESS_KEY))}catch{this.persistent=false}}
 private save(){if(this.storage&&this.persistent)try{this.storage.setItem(DEVICE_PROGRESS_KEY,JSON.stringify(this.data))}catch{this.persistent=false}}
 private award(s:CompletedStudent){const ids=unlockedAchievements(s.lifetime,s.completedRuns,(s.exploredRoutes||s.completedRoutes).length),added=ids.filter(id=>!s.achievements.includes(id));s.achievements=ids;s.titles=[...new Set([...s.titles,...ids])];return added}
 recordAttempt(id:StudentId,delta:Partial<LifetimeStats>,r:RouteId='admiralty'):EarnedTitleId[]{
  if(!character(id))return[];if(this.persistent)this.reload();const s=this.data.students[id]||fresh(r);
  for(const k of Object.keys(s.lifetime) as (keyof LifetimeStats)[]){const n=delta[k];if(number(n,0,1e8))s.lifetime[k]=Math.min(1e9,s.lifetime[k]+n)}
  this.data.students[id]=s;const added=this.award(s);this.save();return added;
 }
 recordExperience(id:StudentId,r:RouteId,mode:'assisted'|'story'){
  if(!character(id)||!route(r))return false;this.reload();const s=this.data.students[id]||fresh(r),key=mode==='story'?'storyRuns':'assistedRuns',titleId:EarnedTitleId=mode==='story'?'campus-story':'campus-companion';s[key]=Math.min(1_000_000,(s[key]||0)+1);s.lastRouteId=r;s.latestTitleId=titleId;s.titles=[...new Set([...s.titles,titleId])];if(mode==='assisted')s.exploredRoutes=[...new Set([...(s.exploredRoutes||s.completedRoutes),r])];this.award(s);this.data.students[id]=s;this.data.lastCharacterId=id;this.save();return true;
 }
 /** Recover a validated full-card best without recounting an old completion. */
 restoreBest(result:CompletionResult):boolean{
  if(!character(result.characterId)||!route(result.routeId)||!title(result.titleId)||!number(result.stars,1,5)||!integer(result.score,0,100))return false;
  const newChapters=chapters(result.chapters);if(!CHAPTERS.every(chapter=>newChapters[chapter]))return false;
  if(this.persistent)this.reload();const old=this.data.students[result.characterId],s=old||fresh(result.routeId);
  const better=!old||old.bestStars===0||s.gradingVersion===1||result.stars>s.bestStars||result.stars===s.bestStars&&result.score>s.bestScore;
  if(!better)return false;
  s.bestStars=result.stars;s.bestScore=result.score;s.bestChapters=newChapters;s.gradingVersion=2;this.data.students[result.characterId]=s;this.save();return true;
 }
 /** Reconcile durable full-run evidence, including a campus cleared with a lower
  * score than the student's best. Counts use a floor rather than adding again,
  * so boot, repeated refreshes and older partially missing summaries are safe. */
 restoreCompletionHistory(history:readonly CompletionHistoryEntry[]):boolean{
  const unique=new Map<string,CompletionHistoryEntry>();
  for(const result of history){
   if(!result||!character(result.characterId)||!route(result.routeId)||!title(result.titleId)||!number(result.stars,result.mode==='story'?0:1,5)||!integer(result.score,0,100)||!['standard','assisted','story'].includes(result.mode)||typeof result.id!=='string'||!/^[A-Za-z0-9][A-Za-z0-9:_.-]{0,159}$/.test(result.id)||!integer(result.completedAt,0,8.64e15))continue;
   const skipped=result.skippedChapters??[],grades=chapters(result.chapters);
   if(!Array.isArray(skipped)||skipped.some(chapter=>!CHAPTERS.includes(chapter))||(result.mode==='story'?!skipped.length:!!skipped.length)||!CHAPTERS.every(chapter=>skipped.includes(chapter)||!!grades[chapter]))continue;
   if(!unique.has(result.id))unique.set(result.id,result);
  }
  if(!unique.size)return false;
  if(this.persistent)this.reload();const before=JSON.stringify(this.data);
  const entries=[...unique.values()].sort((a,b)=>a.completedAt-b.completedAt||a.id.localeCompare(b.id));
  for(const id of new Set(entries.map(result=>result.characterId))){
   const evidence=entries.filter(result=>result.characterId===id),latest=evidence[evidence.length-1],old=this.data.students[id],s=old||fresh(latest.routeId);
   const hadExperience=completedJourneyCount(s)>0,standard=evidence.filter(result=>result.mode==='standard'),assisted=evidence.filter(result=>result.mode==='assisted'),story=evidence.filter(result=>result.mode==='story');
   s.completedRuns=Math.max(s.completedRuns,Math.min(1_000_000,standard.length));
   s.assistedRuns=Math.max(s.assistedRuns||0,Math.min(1_000_000,assisted.length));
   s.storyRuns=Math.max(s.storyRuns||0,Math.min(1_000_000,story.length));
   s.completedRoutes=[...new Set([...s.completedRoutes,...standard.map(result=>result.routeId)])];
   s.exploredRoutes=[...new Set([...(s.exploredRoutes||s.completedRoutes),...evidence.filter(result=>result.mode!=='story').map(result=>result.routeId)])];
   s.titles=[...new Set([...s.titles,...standard.map(result=>result.titleId),...(assisted.length?['campus-companion' as const]:[]),...(story.length?['campus-story' as const]:[])])];
   if(!hadExperience){s.lastRouteId=latest.routeId;s.latestTitleId=latest.mode==='story'?'campus-story':latest.mode==='assisted'?'campus-companion':latest.titleId;}
   this.award(s);this.data.students[id]=s;
  }
  if(!this.data.lastCharacterId)this.data.lastCharacterId=entries[entries.length-1].characterId;
  const changed=JSON.stringify(this.data)!==before;if(changed)this.save();return changed;
 }
 recordCompletion(result:CompletionResult):boolean{
  if(!character(result.characterId)||!route(result.routeId)||!title(result.titleId)||!number(result.stars,1,5)||!integer(result.score,0,100))return false;
  if(this.persistent)this.reload();const old=this.data.students[result.characterId],s=old||fresh(result.routeId),newChapters=chapters(result.chapters),modern=CHAPTERS.every(c=>newChapters[c]);
  const better=!old||old.bestStars===0||(modern&&s.gradingVersion===1)||result.stars>s.bestStars||result.stars===s.bestStars&&result.score>s.bestScore;
  s.completedRuns=Math.min(1_000_000,s.completedRuns+1);s.lastRouteId=result.routeId;s.completedRoutes=[...new Set([...s.completedRoutes,result.routeId])];s.exploredRoutes=[...new Set([...(s.exploredRoutes||s.completedRoutes),result.routeId])];s.titles=[...new Set([...s.titles,result.titleId])];s.latestTitleId=result.titleId;
  if(result.deathsInRun===0)s.lifetime.cleanDays++;
  if(modern&&CHAPTERS.every(c=>newChapters[c]!.stars===5))s.lifetime.perfectDays++;
  if(better){s.bestStars=result.stars;s.bestScore=result.score;s.bestChapters=newChapters;s.gradingVersion=modern?2:1}
  this.data.students[result.characterId]=s;this.data.lastCharacterId=result.characterId;this.award(s);this.save();return true;
 }
}
/** Only a complete, ordered full-day clear can award a stored full-day grade. */
export class RunJourney{
 mode:'full'|'practice'='full';practiceChapter:ChapterId|null=null;private cleared:ChapterId[]=[];private recorded=false;
 startFull(){this.mode='full';this.practiceChapter=null;this.cleared=[];this.recorded=false}
 startPractice(chapter:ChapterId){this.startFull();this.mode='practice';this.practiceChapter=chapter}
 complete(chapter:ChapterId){if(this.mode==='full'&&CHAPTERS[this.cleared.length]===chapter)this.cleared.push(chapter)}
 get hasArchived(){return this.recorded}
 rewind(chapter:ChapterId){if(this.recorded||!CHAPTERS.includes(chapter))return false;const index=CHAPTERS.indexOf(chapter);this.cleared=this.cleared.filter(c=>CHAPTERS.indexOf(c)<index);if(this.mode==='practice')this.practiceChapter=chapter;return true}
 get canArchive(){return this.mode==='full'&&this.cleared.length===CHAPTERS.length&&!this.recorded}
 claimCompletion(){if(!this.canArchive)return false;this.recorded=true;return true}
}

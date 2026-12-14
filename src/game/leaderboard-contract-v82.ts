/** Shared browser / Edge Function protocol. Keep this module free of browser,
 * database and game-runtime dependencies so the same checks run on both ends. */
import {calculateRunRating,normalizeChapterRating107} from './run-rating-v87.ts';
export const LEADERBOARD_STUDENT_IDS=['M01','F01','M02','F02','U01','U02','U03','U04','U05','U06','U07','U08','U09','U10'] as const;
export const LEADERBOARD_SKILL_IDS=['shield','laser','slow','pulse','aegis','supernova','ant','cannon'] as const;
export const LEADERBOARD_CHAPTERS=['alarm','metro','runner','classroom','boss'] as const;
export type LeaderboardStudentId=typeof LEADERBOARD_STUDENT_IDS[number];
export type LeaderboardSkillId=typeof LEADERBOARD_SKILL_IDS[number];
export type LeaderboardChapterId=typeof LEADERBOARD_CHAPTERS[number];
export interface LeaderboardRun{
 runId:string;studentId:LeaderboardStudentId;skillId:LeaderboardSkillId|null;routeId:'admiralty'|'hku';bossDifficulty:'standard'|'hell';stars:number;score:number;completedAt:number;gameVersion:string;
 /** Older public API responses omitted the clear mode; absence stays unknown. */
 kind?:'standard'|'assisted';
}
export interface LeaderboardChapterGrade{stars:number;score:number;mode:'standard'|'assisted';baseStars?:number;baseScore?:number}
export interface LeaderboardSubmission extends LeaderboardRun{
 chapters:Record<LeaderboardChapterId,LeaderboardChapterGrade>;
 kind:'standard'|'assisted';assistedChapters:LeaderboardChapterId[];skippedChapters:[];
}
export interface LeaderboardEntry{rank:number;playerId:string;nickname:string;run:LeaderboardRun}
export interface LeaderboardPage{entries:LeaderboardEntry[];offset:number;limit:number;total:number;hasMore:boolean;updatedAt:number}
export interface NormalizedNickname{nickname:string;nameKey:string}

const object=(value:unknown):value is Record<string,unknown>=>!!value&&typeof value==='object'&&!Array.isArray(value);
const finite=(value:unknown,min:number,max:number):value is number=>typeof value==='number'&&Number.isFinite(value)&&value>=min&&value<=max;
const integer=(value:unknown,min:number,max:number):value is number=>finite(value,min,max)&&Number.isInteger(value);
const date=(value:unknown):value is number=>integer(value,0,8.64e15);
const id=(value:unknown):value is string=>typeof value==='string'&&/^[A-Za-z0-9][A-Za-z0-9:_.-]{0,159}$/.test(value);
export const isDeviceId=(value:unknown):value is string=>typeof value==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(value);
export const isDeviceSecret=(value:unknown):value is string=>typeof value==='string'&&/^[0-9a-f]{64}$/.test(value);
export const isPlayerId=(value:unknown):value is string=>typeof value==='string'&&/^[A-Za-z0-9][A-Za-z0-9_-]{0,95}$/.test(value);
export function normalizeNickname(raw:unknown):NormalizedNickname|null{
 if(typeof raw!=='string'||raw.length>512)return null;
 const nickname=raw.normalize('NFKC').trim().replace(/\s+/gu,' '),length=[...nickname].length;
 if(length<2||length>16||!/^[\p{L}\p{N} _-]+$/u.test(nickname))return null;
 return{nickname,nameKey:nickname.toLowerCase()};
}
export function parseLeaderboardRun(raw:unknown):LeaderboardRun|null{
 if(!object(raw)||!id(raw.runId)||!LEADERBOARD_STUDENT_IDS.includes(raw.studentId as LeaderboardStudentId)||raw.skillId!==null&&!LEADERBOARD_SKILL_IDS.includes(raw.skillId as LeaderboardSkillId)||!['admiralty','hku'].includes(String(raw.routeId))||!['standard','hell'].includes(String(raw.bossDifficulty))||!finite(raw.stars,1,5)||Math.abs(raw.stars*10-Math.round(raw.stars*10))>1e-7||!integer(raw.score,0,100)||!date(raw.completedAt)||typeof raw.gameVersion!=='string'||!/^[A-Za-z0-9][A-Za-z0-9._-]{0,31}$/.test(raw.gameVersion))return null;
 if(raw.kind!==undefined&&raw.kind!=='standard'&&raw.kind!=='assisted')return null;
 return{runId:raw.runId,studentId:raw.studentId as LeaderboardStudentId,skillId:raw.skillId as LeaderboardSkillId|null,routeId:raw.routeId as LeaderboardRun['routeId'],bossDifficulty:raw.bossDifficulty as LeaderboardRun['bossDifficulty'],stars:raw.stars,score:raw.score,completedAt:raw.completedAt,gameVersion:raw.gameVersion,...(raw.kind!==undefined?{kind:raw.kind}:{})};
}
/** Final aided clears may rank only after the shared discount has been applied.
 * Base values are paired so repeated parsing cannot apply the discount twice. */
export function parseLeaderboardSubmission(raw:unknown):LeaderboardSubmission|null{
 const run=parseLeaderboardRun(raw);
 if(!run||!object(raw)||!['standard','assisted'].includes(String(raw.kind))||!Array.isArray(raw.assistedChapters)||!Array.isArray(raw.skippedChapters)||raw.skippedChapters.length||!object(raw.chapters)||Object.keys(raw.chapters).length!==LEADERBOARD_CHAPTERS.length)return null;
 const suppliedAssisted=raw.assistedChapters;
 if(suppliedAssisted.some(chapter=>!LEADERBOARD_CHAPTERS.includes(chapter as LeaderboardChapterId))||new Set(suppliedAssisted).size!==suppliedAssisted.length)return null;
 const chapters={} as LeaderboardSubmission['chapters'];
 for(const chapter of LEADERBOARD_CHAPTERS){
  const grade=raw.chapters[chapter];
  if(!object(grade)||!['standard','assisted'].includes(String(grade.mode))||!integer(grade.stars,1,5)||!integer(grade.score,0,100))return null;
  const assisted=grade.mode==='assisted',paired=grade.baseStars!==undefined||grade.baseScore!==undefined;
  if(paired&&(!integer(grade.baseStars,1,5)||!integer(grade.baseScore,0,100))||assisted&&!paired||grade.assisted!==undefined&&grade.assisted!==assisted)return null;
  if(chapter==='boss'&&run.bossDifficulty==='hell'&&assisted)return null;
  const normalized=normalizeChapterRating107(chapter,{stars:grade.stars,score:grade.score,...(paired?{baseStars:grade.baseStars as number,baseScore:grade.baseScore as number}:{})},assisted,run.bossDifficulty);
  if(normalized.stars!==grade.stars||normalized.score!==grade.score)return null;
  chapters[chapter]={stars:normalized.stars,score:normalized.score,mode:assisted?'assisted':'standard',...(normalized.baseStars!==undefined?{baseStars:normalized.baseStars,baseScore:normalized.baseScore}:{})};
 }
 const assistedChapters=LEADERBOARD_CHAPTERS.filter(chapter=>chapters[chapter].mode==='assisted');
 if(raw.kind!==(assistedChapters.length?'assisted':'standard')||suppliedAssisted.length!==assistedChapters.length||assistedChapters.some(chapter=>!suppliedAssisted.includes(chapter)))return null;
 const modes=Object.fromEntries(LEADERBOARD_CHAPTERS.map(chapter=>[chapter,chapters[chapter].mode]));
 const rating=calculateRunRating(chapters,run.bossDifficulty,modes);
 if(!rating.complete||Math.abs(run.stars-rating.stars)>1e-7||run.score!==rating.score)return null;
 // Keep the established submission shape and key order. `kind` is already
 // part of an immutable submission, and is now also retained by public reads.
 const {kind:_publicKind,...submissionRun}=run;
 return{...submissionRun,chapters,kind:assistedChapters.length?'assisted':'standard',assistedChapters,skippedChapters:[]};
}
export const parseSubmission=parseLeaderboardSubmission;
export function parseLeaderboardEntry(raw:unknown):LeaderboardEntry|null{
 if(!object(raw)||!integer(raw.rank,1,1e9)||!isPlayerId(raw.playerId))return null;
 const nickname=normalizeNickname(raw.nickname),run=parseLeaderboardRun(raw.run);if(!nickname||nickname.nickname!==raw.nickname||!run)return null;
 return{rank:raw.rank,playerId:raw.playerId,nickname:nickname.nickname,run};
}
export function parseLeaderboardPage(raw:unknown):LeaderboardPage|null{
 if(!object(raw)||raw.version!==1||!Array.isArray(raw.entries)||!integer(raw.offset,0,1e9)||!integer(raw.limit,1,100)||!integer(raw.total,0,1e9)||typeof raw.hasMore!=='boolean'||!date(raw.updatedAt)||raw.entries.length>raw.limit)return null;
 const entries=raw.entries.map(parseLeaderboardEntry);if(entries.some(entry=>!entry))return null;
 const checked=entries as LeaderboardEntry[];
 if(new Set(checked.map(entry=>entry.playerId)).size!==checked.length||checked.length&&raw.offset+checked.length>raw.total||raw.hasMore!==(raw.offset+checked.length<raw.total)||raw.hasMore&&checked.length===0)return null;
 // The server may use playerId to order otherwise identical results. Only
 // stars, score and the original completion time constrain public ordering.
 for(let i=1;i<checked.length;i++){const a=checked[i-1],b=checked[i];if(b.run.stars>a.run.stars||b.run.stars===a.run.stars&&(b.run.score>a.run.score||b.run.score===a.run.score&&b.run.completedAt<a.run.completedAt)||a.rank>b.rank)return null;}
 return{entries:checked,offset:raw.offset,limit:raw.limit,total:raw.total,hasMore:raw.hasMore,updatedAt:raw.updatedAt};
}
/** Higher stars, then score win. Equal results keep the earlier completion;
 * runId only makes display order deterministic and does not improve a best. */
export function leaderboardRunCompare(a:LeaderboardRun,b:LeaderboardRun):number{return b.stars-a.stars||b.score-a.score||a.completedAt-b.completedAt||a.runId.localeCompare(b.runId);}
export const leaderboardScoreImproves=(candidate:LeaderboardRun,current:LeaderboardRun)=>candidate.stars>current.stars||candidate.stars===current.stars&&candidate.score>current.score;

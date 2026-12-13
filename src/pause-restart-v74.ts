import {CHAPTERS,type ChapterId} from './game/device-progress.ts';

export const PAUSE_RESTART_COPY={en:'Restart this chapter',zh:'重来本关'};
export interface PauseRestartState{
 phase:string;
 paused:boolean;
 ended?:boolean;
 archived?:boolean;
 portrait?:boolean;
 transitioning?:boolean;
 rehearsal?:boolean;
}
/** Only an unfinished, paused gameplay chapter owns this action. Tutorials and
 * travel scenes keep their existing navigation rather than skipping ahead. */
export function pauseRestartTarget(state:PauseRestartState):ChapterId|null{
 if(!state.paused||state.ended||state.archived||state.portrait||state.transitioning||state.rehearsal)return null;
 return (CHAPTERS as readonly string[]).includes(state.phase)?state.phase as ChapterId:null;
}
export interface PauseRestartHandlers{
 startSection:(chapter:Exclude<ChapterId,'boss'>)=>void;
 startBoss:()=>void;
}
/** Reuse the current chapter's ordinary fresh-model entry. This action receives
 * no wallet, progress, failure counters or run identity that it could reset. */
export function restartPausedChapter(state:PauseRestartState,handlers:PauseRestartHandlers):ChapterId|null{
 const chapter=pauseRestartTarget(state);if(!chapter)return null;
 if(chapter==='boss')handlers.startBoss();else handlers.startSection(chapter);
 return chapter;
}

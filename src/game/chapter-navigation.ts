import {CHAPTERS,type ChapterId} from './device-progress.ts';
export function activeChapter(phase:string,section:ChapterId):ChapterId|null{
 if((CHAPTERS as readonly string[]).includes(phase))return phase as ChapterId;
 if(phase==='tutorial')return section;
 if(phase==='boss-tutorial')return 'boss';
 if(phase==='gate')return 'metro';
 if(phase==='train')return 'runner';
 return null;
}
export function previousChapter(phase:string,section:ChapterId):ChapterId|null{
 const chapter=activeChapter(phase,section),i=chapter?CHAPTERS.indexOf(chapter):-1;
 return i>0?CHAPTERS[i-1]:null;
}
export const rewoundChapters=(chapter:ChapterId)=>CHAPTERS.slice(CHAPTERS.indexOf(chapter));

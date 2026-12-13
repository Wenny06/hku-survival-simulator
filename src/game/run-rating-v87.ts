/** Shared browser / Edge Function scoring. No game, browser or database imports. */
export const RUN_RATING_CHAPTERS=['alarm','metro','runner','classroom','boss'] as const;
export type RunRatingChapter=typeof RUN_RATING_CHAPTERS[number];
export type RunRatingGrades=Partial<Record<RunRatingChapter,{stars:number;score:number}>>;
export const HELL_RUN_BONUS_STARS=.3,HELL_RUN_BONUS_SCORE=6;
export interface RunRating{
 complete:boolean;baseStars:number;baseScore:number;stars:number;score:number;
 /** Actual added amount after the existing five-star / 100-point caps. */
 bonusStars:number;bonusScore:number;hellBonus:boolean;
}
const finite=(n:unknown,min:number,max:number):n is number=>typeof n==='number'&&Number.isFinite(n)&&n>=min&&n<=max;
const validGrade=(grade:RunRatingGrades[RunRatingChapter])=>!!grade&&finite(grade.stars,1,5)&&Number.isInteger(grade.stars)&&finite(grade.score,0,100)&&Number.isInteger(grade.score);
const tenths=(n:number)=>Math.round(n*10)/10;
export function calculateRunRating(grades:RunRatingGrades,bossDifficulty:'standard'|'hell'='standard'):RunRating{
 const complete=RUN_RATING_CHAPTERS.every(chapter=>validGrade(grades[chapter]));
 const baseStars=tenths(RUN_RATING_CHAPTERS.reduce((sum,chapter)=>sum+(validGrade(grades[chapter])?grades[chapter]!.stars:0),0)/RUN_RATING_CHAPTERS.length);
 const baseScore=Math.round(RUN_RATING_CHAPTERS.reduce((sum,chapter)=>sum+(validGrade(grades[chapter])?grades[chapter]!.score:0),0)/RUN_RATING_CHAPTERS.length);
 const hellBonus=complete&&bossDifficulty==='hell';
 const stars=tenths(Math.min(5,baseStars+(hellBonus?HELL_RUN_BONUS_STARS:0))),score=Math.min(100,baseScore+(hellBonus?HELL_RUN_BONUS_SCORE:0));
 return{complete,baseStars,baseScore,stars,score,bonusStars:tenths(stars-baseStars),bonusScore:score-baseScore,hellBonus};
}

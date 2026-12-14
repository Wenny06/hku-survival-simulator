/** Shared browser / Edge Function scoring. No game, browser or database imports. */
export const RUN_RATING_CHAPTERS=['alarm','metro','runner','classroom','boss'] as const;
export type RunRatingChapter=typeof RUN_RATING_CHAPTERS[number];
export interface RunRatingGrade{
 stars:number;score:number;
 /** Original chapter result, retained so saved cards can be scored idempotently. */
 baseStars?:number;baseScore?:number;assisted?:boolean;
}
export type RunRatingGrades=Partial<Record<RunRatingChapter,RunRatingGrade>>;
export type RunRatingModes=Partial<Record<RunRatingChapter,'standard'|'assisted'|'story'>>;
export const ASSISTED_SCORE_FACTOR107=.6,ASSISTED_MAX_STARS107=3;
export const HELL_RUN_BONUS_STARS=1,HELL_RUN_BONUS_SCORE=10;
export interface RunRating{
 complete:boolean;baseStars:number;baseScore:number;stars:number;score:number;
 /** Actual added amount after the existing five-star / 100-point caps. */
 bonusStars:number;bonusScore:number;hellBonus:boolean;
}
const finite=(n:unknown,min:number,max:number):n is number=>typeof n==='number'&&Number.isFinite(n)&&n>=min&&n<=max;
const integer=(n:unknown,min:number,max:number)=>finite(n,min,max)&&Number.isInteger(n);
const validGrade=(grade:RunRatingGrades[RunRatingChapter])=>!!grade&&integer(grade.stars,1,5)&&integer(grade.score,0,100)
 &&(grade.assisted===undefined||typeof grade.assisted==='boolean')
 &&(grade.baseStars===undefined&&grade.baseScore===undefined||integer(grade.baseStars,1,5)&&integer(grade.baseScore,0,100));
const tenths=(n:number)=>Math.round(n*10)/10;
const starsForScore=(score:number)=>score>=90?5:score>=75?4:score>=55?3:score>=35?2:1;

/** Final clear mode determines the adjustment. Original values make a second
 * read, reload or server validation produce the same score rather than 60% again. */
export function normalizeChapterRating107(chapter:RunRatingChapter,grade:RunRatingGrade,assisted=false,difficulty:'standard'|'hell'='standard'):RunRatingGrade{
 if(!validGrade(grade))return{...grade};
 const baseStars=grade.baseStars??grade.stars,baseScore=grade.baseScore??grade.score;
 if(assisted){const score=Math.round(baseScore*ASSISTED_SCORE_FACTOR107);return{stars:Math.min(ASSISTED_MAX_STARS107,baseStars,starsForScore(score)),score,baseStars,baseScore,assisted:true};}
 if(chapter==='boss'&&difficulty==='hell')return{stars:5,score:100,baseStars,baseScore,assisted:false};
 if(grade.baseStars!==undefined)return{stars:baseStars,score:baseScore,baseStars,baseScore,assisted:false};
 return{stars:baseStars,score:baseScore};
}

const meanRating=(grades:RunRatingGrades,bossDifficulty:'standard'|'hell',bonusStars:number,bonusScore:number,allowBonus=true):RunRating=>{
 const complete=RUN_RATING_CHAPTERS.every(chapter=>validGrade(grades[chapter]));
 const baseStars=tenths(RUN_RATING_CHAPTERS.reduce((sum,chapter)=>sum+(validGrade(grades[chapter])?grades[chapter]!.stars:0),0)/RUN_RATING_CHAPTERS.length);
 const baseScore=Math.round(RUN_RATING_CHAPTERS.reduce((sum,chapter)=>sum+(validGrade(grades[chapter])?grades[chapter]!.score:0),0)/RUN_RATING_CHAPTERS.length);
 const hellBonus=complete&&bossDifficulty==='hell'&&allowBonus;
 const stars=tenths(Math.min(5,baseStars+(hellBonus?bonusStars:0))),score=Math.min(100,baseScore+(hellBonus?bonusScore:0));
 return{complete,baseStars,baseScore,stars,score,bonusStars:tenths(stars-baseStars),bonusScore:score-baseScore,hellBonus};
};

export function calculateRunRating(grades:RunRatingGrades,bossDifficulty:'standard'|'hell'='standard',modes?:RunRatingModes):RunRating{
 const adjusted:RunRatingGrades={};
 for(const chapter of RUN_RATING_CHAPTERS){
  const grade=grades[chapter];if(!grade||modes?.[chapter]==='story')continue;
  const assisted=modes?.[chapter]!==undefined?modes[chapter]==='assisted':grade.assisted===true;
  adjusted[chapter]=normalizeChapterRating107(chapter,grade,assisted,bossDifficulty);
 }
 const bossAssisted=modes?.boss!==undefined?modes.boss==='assisted':grades.boss?.assisted===true;
 return meanRating(adjusted,bossDifficulty,HELL_RUN_BONUS_STARS,HELL_RUN_BONUS_SCORE,!bossAssisted);
}

/** Read compatibility only: v8.7 cards used raw chapter means and +0.3★/+6.
 * Metadata is intentionally ignored here, because the supplied values are the
 * historical snapshot whose old total is being checked before normalization. */
export function calculateLegacyRunRating87(grades:RunRatingGrades,bossDifficulty:'standard'|'hell'='standard'):RunRating{
 const raw:RunRatingGrades={};for(const chapter of RUN_RATING_CHAPTERS){const grade=grades[chapter];if(grade)raw[chapter]={stars:grade.stars,score:grade.score};}
 return meanRating(raw,bossDifficulty,.3,6);
}

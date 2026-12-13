import {EARNED_TITLES,type EarnedTitleId} from './earned-titles.ts';
export interface LifetimeStats{deaths:number;bossDeaths:number;waterUses:number;sleepSeconds:number;foods:number;burgers:number;rescues:number;caughtEating:number;caughtSleeping:number;helped:number;workCleared:number;cleanDays:number;perfectDays:number}
export const emptyLifetime=():LifetimeStats=>({deaths:0,bossDeaths:0,waterUses:0,sleepSeconds:0,foods:0,burgers:0,rescues:0,caughtEating:0,caughtSleeping:0,helped:0,workCleared:0,cleanDays:0,perfectDays:0});
export interface AchievementDefinition{id:EarnedTitleId;en:string;zh:string;category:'journey'|'classroom'|'challenge';condition:{en:string;zh:string};test:(s:LifetimeStats,runs:number,routes:number)=>boolean}
const a=(id:EarnedTitleId,category:AchievementDefinition['category'],en:string,zh:string,test:AchievementDefinition['test']):AchievementDefinition=>({id,...EARNED_TITLES[id],category,condition:{en,zh},test});
export const ACHIEVEMENTS:AchievementDefinition[]=[
 a('first-day','journey','Complete one full day.','完整通关一次。',(_,r)=>r>=1),
 a('five-days','journey','Complete five full days with this student.','同一角色完整通关五次。',(_,r)=>r>=5),
 a('both-campuses','journey','Complete a full day at both campuses.','在两个校区分别完整通关。',(_,__,r)=>r>=2),
 a('clean-day','journey','Complete a full day without a failed attempt.','不失败地完成一次完整游玩。',s=>s.cleanDays>=1),
 a('all-five','journey','Earn five stars in every chapter of one full day.','一次完整游玩中所有章节均获得五星。',s=>s.perfectDays>=1),
 a('retry-five','challenge','Accumulate five failed attempts.','累计失败五次。',s=>s.deaths>=5),
 a('retry-ten','challenge','Accumulate ten failed attempts.','累计失败十次。',s=>s.deaths>=10),
 a('boss-three','challenge','Meet the assignment rain three times the hard way.','在作业雨中累计失败三次。',s=>s.bossDeaths>=3),
 a('boss-ten','challenge','Fail the assignment boss ten times. Keep going!','作业雨累计失败十次，继续加油。',s=>s.bossDeaths>=10),
 a('work-fifty','challenge','Clear fifty falling coursework objects.','累计清除五十份坠落作业。',s=>s.workCleared>=50),
 a('help-five','journey','Help five people on the way to class.','赶课路上累计帮助五个人。',s=>s.helped>=5),
 a('water-eight','classroom','Choose Drink Water eight times across attempts.','累计选择喝水八次。',s=>s.waterUses>=8),
 a('water-twenty','classroom','Choose Drink Water twenty times.','累计选择喝水二十次。',s=>s.waterUses>=20),
 a('sleep-thirty','classroom','Sleep for thirty active classroom seconds in total.','课堂累计小睡三十秒。',s=>s.sleepSeconds>=30),
 a('food-ten','classroom','Finish ten foods or drinks.','累计吃完或喝完十份食物饮料。',s=>s.foods>=10),
 a('burgers-five','classroom','Finish five burgers.','累计吃完五个汉堡。',s=>s.burgers>=5),
 a('rescued-three','classroom','Answer three emergency questions correctly.','累计答对三次紧急自救题。',s=>s.rescues>=3),
 a('caught-eating','classroom','Be caught eating once.','被教授发现吃东西一次。',s=>s.caughtEating>=1),
 a('caught-sleeping','classroom','Be caught sleeping once.','被教授发现睡觉一次。',s=>s.caughtSleeping>=1),
];
export function unlockedAchievements(stats:LifetimeStats,runs:number,routes:number){return ACHIEVEMENTS.filter(a=>a.test(stats,runs,routes)).map(a=>a.id)}

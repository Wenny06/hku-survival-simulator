import {randomSeed} from './config.ts';

export const PROFESSOR_MIC_KEYS=['v54-prof-mic-0','v54-prof-mic-1','v54-prof-mic-2','v54-prof-mic-3'] as const;
export const PROFESSOR_MIC_SECONDS=1.65;
/** One random expression per readable beat. No random work happens in rendering,
 * and only the caller's active simulation clock advances this presentation. */
export class ProfessorMicCycle{
 private random:()=>number;
 private index=-1;
 private age=0;
 active=false;
 constructor(seed=Math.floor(Math.random()*0x100000000)){this.random=randomSeed(seed)}
 get key(){return this.index<0?PROFESSOR_MIC_KEYS[0]:PROFESSOR_MIC_KEYS[this.index]}
 get expressionIndex(){return Math.max(0,this.index)}
 get elapsed(){return this.age}
 begin(){this.choose();this.age=0;this.active=true;return this.key}
 end(){this.active=false;this.age=0}
 tick(dt:number,paused=false){
  if(!this.active||paused||!Number.isFinite(dt)||dt<=0)return;
  this.age+=dt;
  while(this.age>=PROFESSOR_MIC_SECONDS-1e-9){this.age=Math.max(0,this.age-PROFESSOR_MIC_SECONDS);this.choose()}
 }
 private choose(){
  this.index=this.index<0?Math.floor(this.random()*PROFESSOR_MIC_KEYS.length):(this.index+1+Math.floor(this.random()*(PROFESSOR_MIC_KEYS.length-1)))%PROFESSOR_MIC_KEYS.length;
 }
}

import {randomSeed} from './config.ts';

export type ProfessorContext='teaching'|'looking'|'question'|'feedback'|'callout'|'quiz'|'failure'|'success';
export type ProfessorPortraitKind='bust'|'full';
export const PROFESSOR_EXPRESSION_ART={
 'v2-prof-board':{kind:'full',microphone:false},
 'v2-prof-teach':{kind:'full',microphone:false},
 'v2-prof-scan':{kind:'full',microphone:false},
 'v2-prof-question':{kind:'full',microphone:false},
 'v49-prof-ask':{kind:'bust',microphone:true},
 'v49-prof-caught':{kind:'bust',microphone:true},
 'v54-prof-mic-0':{kind:'bust',microphone:true},
 'v54-prof-mic-1':{kind:'bust',microphone:true},
 'v54-prof-mic-2':{kind:'bust',microphone:true},
 'v54-prof-mic-3':{kind:'bust',microphone:true},
} as const;
export type ProfessorExpressionKey=keyof typeof PROFESSOR_EXPRESSION_ART;

const WORLD_POOLS:Record<ProfessorContext,readonly ProfessorExpressionKey[]>={
 teaching:['v2-prof-board'],
 looking:['v2-prof-scan','v2-prof-question'],
 question:['v2-prof-question','v2-prof-teach','v2-prof-scan'],
 feedback:['v2-prof-teach','v2-prof-scan'],
 callout:['v2-prof-question','v2-prof-teach','v2-prof-scan'],
 quiz:['v2-prof-question','v2-prof-teach','v2-prof-scan'],
 failure:['v2-prof-scan','v2-prof-question'],
 success:['v2-prof-teach','v2-prof-question'],
};
const PORTRAIT_POOLS:Record<ProfessorContext,readonly ProfessorExpressionKey[]>={
 ...WORLD_POOLS,
 teaching:['v2-prof-board','v2-prof-teach'],
 callout:['v2-prof-question','v2-prof-teach','v2-prof-scan','v54-prof-mic-0','v54-prof-mic-3'],
 quiz:['v2-prof-question','v2-prof-teach','v2-prof-scan','v49-prof-ask','v54-prof-mic-1'],
 failure:['v2-prof-scan','v49-prof-caught','v54-prof-mic-2'],
 success:['v2-prof-teach','v2-prof-question','v49-prof-ask'],
};
export const professorExpressionPool=(context:ProfessorContext,stage:'world'|'portrait'='portrait')=>stage==='world'?WORLD_POOLS[context]:PORTRAIT_POOLS[context];

/** One expression per spoken line. Rendering, typewriting and elapsed time do
 * not draw another expression; only a new line token or context can do so. */
export class ProfessorExpressionCycle{
 private random:()=>number;
 private stage:'world'|'portrait';
 private current:ProfessorExpressionKey='v2-prof-teach';
 private chosen=false;
 private age=0;
 private lineToken:string|number|undefined;
 context:ProfessorContext|null=null;
 active=false;
 constructor(stage:'world'|'portrait'='portrait',seed=Math.floor(Math.random()*0x100000000)){this.stage=stage;this.random=randomSeed(seed);if(stage==='world')this.current='v2-prof-board'}
 get key(){return this.current}
 get kind():ProfessorPortraitKind{return PROFESSOR_EXPRESSION_ART[this.current].kind}
 get elapsed(){return this.age}
 begin(context:ProfessorContext='callout',lineToken?:string|number){this.context=context;this.lineToken=lineToken;this.choose();this.age=0;this.active=true;return this.key}
 use(context:ProfessorContext,lineToken?:string|number){if(!this.active||this.context!==context||(lineToken!==undefined&&lineToken!==this.lineToken))this.begin(context,lineToken);return this.key}
 end(){this.active=false;this.age=0;this.context=null;this.lineToken=undefined}
 tick(dt:number,paused=false){
  if(!this.active||paused||!Number.isFinite(dt)||dt<=0)return;
  this.age+=dt;
 }
 private choose(){
  const pool=professorExpressionPool(this.context||'callout',this.stage),choices=this.chosen?pool.filter(key=>key!==this.current):pool;
  this.current=choices[Math.floor(this.random()*choices.length)]||pool[0];
  this.chosen=true;
 }
}

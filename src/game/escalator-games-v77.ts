export const FOOTBALL_LANES=['left','center','right'] as const;
export type FootballDirection=typeof FOOTBALL_LANES[number];
export const FOOTBALL_SHOT_SECONDS=1;
export const FOOTBALL_GOALS=4;
export const FOOTBALL_SHOOTER_POSITION=Object.freeze({x:.5,y:.88} as const);
export interface FootballState{
 readonly shooter:typeof FOOTBALL_SHOOTER_POSITION;
 goals:number;target:4;attempts:number;
 shot:FootballDirection|null;keeper:FootballDirection|null;
 lastResult:'goal'|'saved'|null;remaining:number;pending:boolean;
}
export interface FootballSettlement{settled:true;goal:boolean;completed:boolean;penaltySeconds:0|1}
export function makeFootball():FootballState{return{shooter:FOOTBALL_SHOOTER_POSITION,goals:0,target:FOOTBALL_GOALS,attempts:0,shot:null,keeper:null,lastResult:null,remaining:0,pending:false}}
/** Keeper direction is sampled only after a valid shot, independently of aim.
 * There is no moving shooter or future keeper direction to inspect. */
export function shootFootball(state:FootballState,direction:FootballDirection,random:()=>number):boolean{
 if(!FOOTBALL_LANES.includes(direction)||state.pending||state.goals>=state.target)return false;
 let index:number;try{index=Math.floor(random()*FOOTBALL_LANES.length);}catch{return false;}
 if(!Number.isInteger(index)||index<0||index>=FOOTBALL_LANES.length)return false;
 state.shot=direction;state.keeper=FOOTBALL_LANES[index];state.attempts++;
 state.lastResult=null;state.remaining=FOOTBALL_SHOT_SECONDS;state.pending=true;return true;
}
/** Advance with active simulation time only. Each accepted shot settles once. */
export function tickFootball(state:FootballState,dt:number):FootballSettlement|null{
 if(!state.pending||!Number.isFinite(dt)||dt<=0)return null;
 state.remaining=Math.max(0,state.remaining-dt);if(state.remaining>1e-9)return null;
 state.remaining=0;state.pending=false;const goal=state.shot!==state.keeper;
 state.lastResult=goal?'goal':'saved';if(goal)state.goals=Math.min(state.target,state.goals+1);
 return{settled:true,goal,completed:state.goals>=state.target,penaltySeconds:goal?0:1};
}

export const PALETTE_FEEDBACK_SECONDS=1;
export const PALETTE_ROUNDS=4;
export interface PaletteChoice{id:string;names:{en:string;zh:string}}
export interface PaletteDefinition extends PaletteChoice{colors:readonly[string,string,string]}
/** Representative costume/body colours; the question itself needs no portrait.
 * Target sampling is flat across these distinctive, registered characters. */
export const PALETTE_BANK:readonly PaletteDefinition[]=[
 {id:'mario',names:{en:'Mario',zh:'马里奥'},colors:['#E43D35','#3274CE','#805032']},
 {id:'pikachu',names:{en:'Pikachu',zh:'皮卡丘'},colors:['#F7D43D','#8C5B37','#25272C']},
 {id:'doraemon',names:{en:'Doraemon',zh:'哆啦A梦'},colors:['#299BD4','#F7FBFC','#E44745']},
 {id:'spongebob',names:{en:'SpongeBob',zh:'海绵宝宝'},colors:['#F4D94B','#FAF8EC','#8A5D39']},
 {id:'peppa-pig',names:{en:'Peppa Pig',zh:'小猪佩奇'},colors:['#ED9BB7','#D94743','#29282D']},
 {id:'hulk',names:{en:'Hulk',zh:'浩克'},colors:['#67A74C','#79549D','#292B2B']},
 {id:'pooh',names:{en:'Winnie the Pooh',zh:'维尼熊'},colors:['#E5B93D','#C64138','#7C5737']},
 {id:'minion',names:{en:'Minion',zh:'小黄人'},colors:['#F4D640','#4676AD','#282B30']},
 {id:'piggy-hero',names:{en:'GG Bond',zh:'猪猪侠'},colors:['#D83E39','#EACB54','#EFB1A6']},
 {id:'flash-zootopia',names:{en:'Flash',zh:'闪电'},colors:['#817F76','#C8BEA8','#7D985B']},
 {id:'niulai',names:{en:'Niu Lai',zh:'牛来'},colors:['#EFBD27','#C98D9B','#625B67']},
].map(card=>Object.freeze({...card,names:Object.freeze({...card.names}),colors:Object.freeze([...card.colors]) as unknown as readonly[string,string,string]}));
export interface PaletteQuestion{id:string;colors:readonly[string,string,string];choices:PaletteChoice[];answerId:string}
export interface PaletteState{question:PaletteQuestion;rounds:number;targetRounds:4;remaining:number;pending:boolean;selectedId:string|null;lastResult:'correct'|'wrong'|null}
export interface PaletteSettlement{settled:true;correct:boolean;completed:boolean;penaltySeconds:0|1}
function shuffle<T>(values:readonly T[],random:()=>number){const out=[...values];for(let i=out.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[out[i],out[j]]=[out[j],out[i]];}return out;}
export function makePaletteQuestion(random:()=>number,previous?:string):PaletteQuestion{
 const pool=PALETTE_BANK.filter(card=>card.id!==previous),target=pool[Math.floor(random()*pool.length)];
 const distractors=shuffle(PALETTE_BANK.filter(card=>card.id!==target.id),random).slice(0,3);
 return{id:target.id,colors:target.colors,answerId:target.id,choices:shuffle([target,...distractors],random).map(card=>({id:card.id,names:{...card.names}}))};
}
export function makePalette(random:()=>number):PaletteState{return{question:makePaletteQuestion(random),rounds:0,targetRounds:PALETTE_ROUNDS,remaining:0,pending:false,selectedId:null,lastResult:null}}
export function choosePalette(state:PaletteState,id:string):boolean{
 if(state.pending||state.rounds>=state.targetRounds||!state.question.choices.some(choice=>choice.id===id))return false;
 state.selectedId=id;state.lastResult=id===state.question.answerId?'correct':'wrong';state.remaining=PALETTE_FEEDBACK_SECONDS;state.pending=true;return true;
}
export function tickPalette(state:PaletteState,dt:number,random:()=>number):PaletteSettlement|null{
 if(!state.pending||!Number.isFinite(dt)||dt<=0)return null;
 state.remaining=Math.max(0,state.remaining-dt);if(state.remaining>1e-9)return null;
 state.remaining=0;state.pending=false;const correct=state.lastResult==='correct';
 if(correct)state.rounds=Math.min(state.targetRounds,state.rounds+1);
 const completed=state.rounds>=state.targetRounds;
 if(correct&&!completed){state.question=makePaletteQuestion(random,state.question.id);state.selectedId=null;state.lastResult=null;}
 return{settled:true,correct,completed,penaltySeconds:correct?0:1};
}

import {clamp, randomSeed} from './config.ts';
import {IP_CHARACTERS,IP_DISTRACTORS,sampleIPTargets,type IPCharacter} from './ip-bank.ts';
import {PAIR_MISMATCH_SECONDS,PARCEL_BINS,makePairs,makeChange,makeParcels,nextChangeTarget,type EncounterPairs,type EncounterChange,type EncounterParcels,type ParcelBin} from './encounter-extra-v76.ts';
export type {EncounterPairs,EncounterChange,EncounterParcels,ParcelBin} from './encounter-extra-v76.ts';
import {makeDalgona,startDalgona,moveDalgona,endDalgona,tickDalgona,makeNeedle,fireNeedle as resolveNeedle,tickNeedle,needleCanFinish,type EncounterDalgona,type EncounterNeedle} from './precision-incidents-v77.ts';
export type {EncounterDalgona,EncounterNeedle} from './precision-incidents-v77.ts';
import {makeFootball,shootFootball,tickFootball,makePalette,choosePalette,tickPalette,type FootballDirection,type FootballState,type PaletteState} from './escalator-games-v77.ts';
export type {FootballDirection,FootballState,PaletteState} from './escalator-games-v77.ts';
export type ShotSpot=FootballDirection;

/** All times are seconds; y is the height of the runner's feet above the floor. */
export const RUNNER_CONFIG = {
  duration: 150,
  maxHits: 4,
  speed: 680,
  gravity: 1950,
  jumpVelocity: 790,
  playerHalfWidth: 20,
  stumble: .78,
  knockback: 64,
  lengths: [5760, 6120, 5760, 900],
  sortWalkSpeed: 45,
  ipSteps: 4,
  mathSteps: 4,
  tapLimit: 7,
  encounterSymbolTime: 3,
  rpsChoiceTime: 4,
  eventStoryTime: 4,
  eventInstructionTime: 3.75,
  memoryPreview: 2,
  memoryInput: Infinity,
  mathPenalty: 1,
  boostDuration: 2.5,
  boostMultiplier: 1.2,
  doorWait: 0,
  corridorSpeed: 185,
  encounterClearance: 1400,
  loadWait: 2,
  scanWait: 1.2,
  seatWait: 1.5,
} as const;

export const ARCADE_RUN_INITIAL_SPEED=760,ARCADE_RUN_MAX_SPEED_MULTIPLIER=1.8;
export const ARCADE_RUN_TIER_SECONDS=10,ARCADE_RUN_MAX_TIER=9;
export const ARCADE_RUN_TIER_CAP_SECONDS=ARCADE_RUN_TIER_SECONDS*ARCADE_RUN_MAX_TIER;
export const ARCADE_RUN_OBSTACLE_GUARD=1400;
/** A .85-second minimum at peak speed reserves time to land and launch again. */
export const ARCADE_RUN_MIN_OBSTACLE_GAP=Math.ceil(RUNNER_CONFIG.speed*ARCADE_RUN_MAX_SPEED_MULTIPLIER*.85);
export const ARCADE_RUN_INITIAL_OBSTACLE_GAP=1150;
/** Active-time tiers cap at 90s, including attempts with a longer help timer. */
export function arcadeRunTierAt(elapsed:number){
 const seconds=Number.isFinite(elapsed)?Math.max(0,elapsed):0;
 return Math.min(ARCADE_RUN_MAX_TIER,Math.floor((seconds+1e-9)/ARCADE_RUN_TIER_SECONDS));
}
export function arcadeObstacleGapAt(elapsed:number){
 return ARCADE_RUN_INITIAL_OBSTACLE_GAP+(ARCADE_RUN_MIN_OBSTACLE_GAP-ARCADE_RUN_INITIAL_OBSTACLE_GAP)*arcadeRunTierAt(elapsed)/ARCADE_RUN_MAX_TIER;
}
export function arcadeRunSpeedAt(elapsed:number){
 return ARCADE_RUN_INITIAL_SPEED+(RUNNER_CONFIG.speed*ARCADE_RUN_MAX_SPEED_MULTIPLIER-ARCADE_RUN_INITIAL_SPEED)*arcadeRunTierAt(elapsed)/ARCADE_RUN_MAX_TIER;
}

export type RunnerV2Mode = 'run' | 'escalator' | 'encounter' | 'door' | 'loading' | 'puzzle' | 'scanning' | 'seated' | 'won' | 'lost';
export const STAIR_GAMES=['sort','ip','football'] as const;
/** Retired Math/Palette remain available only to explicit archived fixtures. */
export type StairType = typeof STAIR_GAMES[number] | 'math' | 'palette';
export interface RunnerV2Obstacle {
  id: string;
  x: number;
  kind: 'box' | 'doublebox' | 'phone' | 'cart' | 'fries' | 'coffee' | 'dog' | 'cone' | 'bag';
  w: number;
  h: number;
  hit: boolean;
  vx?: number;
}
export interface RunnerV2Math {question: string; choices: Array<number|string>; answer: number|string; level:number; topic:{en:string;zh:string}}
export interface RunnerIPQuestion {id:string;category:IPCharacter['category'];choices:IPCharacter[];answerId:string;level:number}
export type RunnerIPPlanSelector=(shuffledCandidates:readonly IPCharacter[],count:number)=>IPCharacter[];
export type EncounterStage='alert'|'story'|'instructions'|'preview'|'input'|'round-result'|'outcome';
export const ENCOUNTER_GAMES=['keys','rps','memory','match','balance','timing','pairs','dalgona','needle'] as const;
/** The drawn timing zone and its input rule share these normalized bounds. */
export const TIMING_WINDOW = {start:.45,end:.55} as const;
/** Each clean pass speeds up the next sweep. Misses leave this stage unchanged. */
export const TIMING_SPEEDS = [.9,1.2,1.5] as const;
export const timingPointerSpeed=(hits:number,assisted=false)=>TIMING_SPEEDS[Math.max(0,Math.min(2,Number.isFinite(hits)?Math.floor(hits):0))]*(assisted?.78:1);
/** The live rail can use the same limit as the steering model. */
const BALANCE_PARAMETERS={
 assisted:{steadyLimit:.34,target:3.2,steering:2.6,damping:1.9,wind:.75,gust:.24,bias:.25,decay:.8},
 standard:{steadyLimit:.28,target:4,steering:2.8,damping:1.25,wind:1.15,gust:.38,bias:.52,decay:1.35},
} as const;
export const balanceParameters=(assisted=false)=>assisted?BALANCE_PARAMETERS.assisted:BALANCE_PARAMETERS.standard;
/** Two short VN exchanges; the race remains frozen until both have played. */
export const ENCOUNTER_OUTCOME_SECONDS = 4.8;
export const encounterStorySeconds=(kind:string)=>kind==='sausage-vendor'?6.4:RUNNER_CONFIG.eventStoryTime;
export type EncounterGame=typeof ENCOUNTER_GAMES[number];
/** Isolated selections for the post-clear mini-game library. */
export type RunnerArcadeSelection={kind:'run'}|{kind:'face'}|{kind:'incident';game:EncounterGame}|{kind:'stair';stair:typeof STAIR_GAMES[number]};
export function isRunnerArcadeSelection(value:unknown):value is RunnerArcadeSelection{
 if(!value||typeof value!=='object')return false;const selection=value as Record<string,unknown>;
 return selection.kind==='run'||selection.kind==='face'||selection.kind==='incident'&&(ENCOUNTER_GAMES as readonly unknown[]).includes(selection.game)||selection.kind==='stair'&&(STAIR_GAMES as readonly unknown[]).includes(selection.stair);
}
export type RPSChoice='rock'|'paper'|'scissors';
export const MATCH_ROUNDS = 3;
/** Each deliberate matching swap completes one round; tile count never skips a round. */
export interface EncounterMatch {size:4;tiles:number[];selected:number|null;cleared:number;rounds:number;target:3;lastCleared:number[];feedback:number;invalidSwap:boolean}
export interface EncounterBalance {position:number;velocity:number;control:-1|0|1;progress:number;target:number;steadyLimit:number;wind:number;acted:boolean;age:number}
export interface EncounterTiming {position:number;direction:1|-1;windowStart:number;windowEnd:number;hits:number;target:3;armed:boolean;flash:number}
export interface ChallengeFeedback {correct:boolean;choice:number|string;remaining:number;kind:'ip'|'math'|'football'}
export interface RunnerV2Encounter {
  id: string;
  title: {en: string; zh: string};
  body: {en: string; zh: string};
  sequence: string[];
  index: number;
  remaining: number;
  failures: number;
  kind: string;
  stage:EncounterStage;
  game:EncounterGame;
  player:RPSChoice|null;
  opponent:RPSChoice|null;
  roundResult:'win'|'draw'|'loss'|'timeout'|null;
  match?:EncounterMatch|null;
  balance?:EncounterBalance|null;
  timing?:EncounterTiming|null;
  pairs?:EncounterPairs|null;
  change?:EncounterChange|null;
  parcels?:EncounterParcels|null;
  dalgona?:EncounterDalgona|null;
  needle?:EncounterNeedle|null;
}
export interface RunnerV2Puzzle {pieces: number[]; placed: number[]; selected: number | null}

export const SORT_ITEMS=['student-card','travel-card','umbrella','laptop','noodles'] as const;
export type SortItem=typeof SORT_ITEMS[number];
export interface ItemOrder {answer:SortItem[];order:SortItem[];locked:boolean[];selected:number|null;checks:number;targetProgress:number;lastCheck:'none'|'some'|'all'|'no-new';checkFeedback:number}
/** Exact symbolic final questions; the oracle tests independently verify each answer. */
export const HARD_MATH=[
 {id:'integral-x2-cos',question:'∫₀^(π/2) x² cos(x) dx = ?',answer:'π²/4 − 2',choices:['π²/4 − 2','π²/4 + 2','π/2 − 2','π²/2 − 1']},
 {id:'cos-second',question:'f(x) = cos(3x²); f″(1) = ?',answer:'−6 sin(3) − 36 cos(3)',choices:['−6 sin(3) − 36 cos(3)','−6 sin(3) + 36 cos(3)','−6 cos(3) − 36 sin(3)','−18 cos(3)']},
 {id:'integral-log',question:'∫₀¹ x ln(1+x) dx = ?',answer:'1/4',choices:['1/4','ln(2) − 1/4','1/2','ln(2)/2']},
 {id:'integral-exp',question:'∫₀^(π/2) eˣ cos(x) dx = ?',answer:'(e^(π/2) − 1)/2',choices:['(e^(π/2) − 1)/2','(e^(π/2) + 1)/2','e^(π/2) − 1','πe/4']},
] as const;

interface EncounterDefinition {
  id: string;
  title: {en: string; zh: string};
  body: {en: string; zh: string};
  helper: boolean;
}

/** The route draws exactly three of these local events, without replacement. */
export const RUNNER_ENCOUNTERS: readonly EncounterDefinition[] = [
  {id: 'assignment', title: {en: 'Assignment ambush', zh: '作业拦路'}, body: {en: '“Did you submit it?” A classmate appears with an armful of last-minute pages.', zh: '“作业交了吗？”同学抱着临交的作业，突然挡在面前。'}, helper: false},
  {id: 'grandmother', title: {en: 'Help grandmother up', zh: '扶起跌倒的婆婆'}, body: {en: 'A grandmother has slipped beside the path. She could use a steady hand.', zh: '路旁的婆婆不小心跌倒了，正需要有人扶一把。'}, helper: true},
  {id: 'vendor', title: {en: 'Korean lunch rush', zh: '韩餐午市'}, body: {en: '“Lunch, dear?” The vendor and her delivery trolley have taken over the corridor.', zh: '“同学，吃饭吗？”韩餐阿姨和送餐车把通道占了个满满当当。'}, helper: false},
  {id: 'sausage-vendor', title: {en: 'The sausage stall rules', zh: '烤肠摊的规矩'}, body: {en: 'The sausage vendor calls you over. A quick challenge stands between you and the way forward.', zh: '烤肠大爷把你叫住，想继续赶路，得先过了摊前这道小考验。'}, helper: false},
  {id: 'classmate', title: {en: 'Stand with a classmate', zh: '陪伴被欺负的同学'}, body: {en: 'A classmate is being picked on. A friendly face and a staff member could help.', zh: '一位同学正被欺负。陪在TA身边，再找职员帮忙吧。'}, helper: true},
  {id: 'books', title: {en: 'Books everywhere', zh: '课本散落一地'}, body: {en: 'A book bag has burst open. Its owner watches the reading list spread across the floor.', zh: '书包突然散开，课本铺了一地，主人正急得团团转。'}, helper: true},
  {id: 'visitor', title: {en: 'A lost visitor', zh: '迷路的访客'}, body: {en: '“Excuse me, where is the classroom?” A visiting student looks hopefully at you.', zh: '“请问，教室怎么走？”外国访客一脸期待地看向你。'}, helper: true},
  {id: 'travel-card', title: {en: 'Dropped travel card', zh: '遗落的交通卡'}, body: {en: 'A travel card slides out of a pocket. Its owner is already hurrying away.', zh: '一张交通卡从口袋里滑了出来，失主却已经匆匆走远。'}, helper: true},
  {id: 'janitor', title: {en: 'A slippery shortcut', zh: '湿滑通道'}, body: {en: 'The janitor is cleaning a spill. Help him open a dry, safe way through.', zh: '清洁大爷正在处理洒出的水，帮他清出一条干爽安全的通道。'}, helper: true},
  {id: 'lost-kitten', title: {en: 'One tiny lost commuter', zh: '帮小猫找主人'}, body: {en: 'A security guard has found a ginger kitten. Someone on campus must be looking for it.', zh: '保安叔叔捡到一只橘色小猫，校园里一定有人正在找它。'}, helper: true},
  {id: 'stray-kitten', title: {en: 'A tiny campus neighbour', zh: '遇见无主小猫'}, body: {en: 'A little stray kitten waits beside the corridor. Help it reach a sheltered nook and some fresh water.', zh: '一只没有主人的小猫蹲在长廊旁，帮它找个避风处，再放一碗清水吧。'}, helper: true},
];

export const ENCOUNTER_KEYS = ['KeyX','KeyJ','KeyK','KeyF','KeyQ','KeyV','Digit2','Digit6','Digit8','ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Space'] as const;
const EPS = 1e-9;
const ENCOUNTER_AT = [2450, 2650, 2800];

export class RunnerV2 {
  assisted=false;
  get duration(){return RUNNER_CONFIG.duration+(this.assisted?30:0)}
  mode: RunnerV2Mode = 'run';
  elapsed = 0;
  remaining: number = RUNNER_CONFIG.duration;
  floor = 0;
  distance = 0;
  y = 0;
  vy = 0;
  stumble = 0;
  hits = 0;
  climbProgress = 0;
  modeTime = 0;
  bonus = 0;
  helpGiven = 0;
  signedIn = false;
  stepCount = 0;
  lastStepAt = -Infinity;
  obstacles: RunnerV2Obstacle[] = [];
  math: RunnerV2Math | null = null;
  ip:RunnerIPQuestion|null=null;
  football:FootballState|null=null;
  palette:PaletteState|null=null;
  stairPlan:StairType[];
  challengeFeedback:ChallengeFeedback|null=null;
  wrongAnswers=0;
  ipHistory:string[]=[];
  encounter: RunnerV2Encounter | null = null;
  puzzle: RunnerV2Puzzle = {pieces: [], placed: [], selected: null};
  encounterHistory: string[] = [];
  encounterGameHistory:EncounterGame[]=[];
  itemOrder:ItemOrder|null=null;

  private arcade:RunnerArcadeSelection|null=null;
  private runLength:number=RUNNER_CONFIG.lengths[0];
  private arcadeDensityTier=-1;
  private random: () => number;
  private events: string[] = [];
  private encounterPlan: EncounterDefinition[];
  private encounterStarted = new Set<number>();
  private stairSteps = 0;
  private summitWait=0;
  private ipPlan:IPCharacter[]=[];
  private ipCandidates:IPCharacter[]=[];
  private ipPlanSelected=false;
  private ipPlanSelector:RunnerIPPlanSelector|undefined;
  private encounterGames:EncounterGame[];
  private pairsDeck:number[]=[];
  private clearedObstacles = new Map<string, number>();

  constructor(seed = Math.floor(Math.random() * 0x100000000),stairPlan?:readonly StairType[],ipPlanSelector?:RunnerIPPlanSelector) {
    this.random = randomSeed(seed);
    this.encounterPlan = this.shuffle([...RUNNER_ENCOUNTERS]).slice(0, 3);
    this.encounterGames=this.shuffle<EncounterGame>([...ENCOUNTER_GAMES]).slice(0,3);
    this.stairPlan=stairPlan?.length===3&&stairPlan.every(type=>[...STAIR_GAMES,'math','palette'].includes(type))?[...stairPlan]:this.shuffle<StairType>([...STAIR_GAMES]).slice(0,3);
    this.ipCandidates=sampleIPTargets(IP_CHARACTERS,this.random,IP_CHARACTERS.length);
    this.ipPlan=this.ipCandidates.slice(0,RUNNER_CONFIG.ipSteps);this.ipPlanSelector=ipPlanSelector;
    this.resetObstacles();
  }

  /** Select a standalone mode only before the fresh attempt has started. */
  startArcade(selection:RunnerArcadeSelection):boolean{
    if(!isRunnerArcadeSelection(selection)||this.arcade||this.elapsed!==0||this.distance!==0||this.floor!==0||this.mode!=='run'||this.hits!==0)return false;
    this.arcade={...selection};this.remaining=this.duration;
    if(selection.kind==='run')this.resetObstacles();
    else if(selection.kind==='incident'){this.encounterGames[0]=selection.game;this.startEncounter();this.encounter!.stage='instructions';this.encounter!.remaining=RUNNER_CONFIG.eventInstructionTime;}
    else if(selection.kind==='stair')this.beginStair(selection.stair);
    else if(selection.kind==='face'){this.floor=3;this.distance=RUNNER_CONFIG.lengths[3];this.obstacles=[];this.puzzle={pieces:this.shuffle([0,1,2,3,4]),placed:[],selected:null};this.setMode('puzzle');}
    return true;
  }
  get arcadeSelection():RunnerArcadeSelection|null{return this.arcade?{...this.arcade}:null}

  get active() {return !this.signedIn && !['scanning','seated','won','lost'].includes(this.mode)&&!(this.mode==='encounter'&&this.encounter&&['alert','story','instructions','outcome'].includes(this.encounter.stage))}
  get doorWait(){return this.wrongAnswers*RUNNER_CONFIG.mathPenalty}
  get runSpeed(){return this.arcade?.kind==='run'?arcadeRunSpeedAt(this.elapsed):this.floor===3?RUNNER_CONFIG.corridorSpeed:RUNNER_CONFIG.speed}
  private get finished() {return ['won', 'lost'].includes(this.mode)}
  get boost() {return this.bonus > 0}
  get progress() {return this.arcade?.kind==='run'?clamp(this.elapsed/this.duration,0,1):(this.floor + clamp(this.distance / RUNNER_CONFIG.lengths[this.floor], 0, 1)) / 4}
  get stairType(): StairType {return this.stairPlan[Math.min(2,this.floor)]||'sort'}

  private shuffle<T>(values: T[]) {
    for (let i = values.length - 1; i > 0; i--) {
      const j = Math.floor(this.random() * (i + 1));
      [values[i], values[j]] = [values[j], values[i]];
    }
    return values;
  }

  private setMode(mode: RunnerV2Mode) {
    this.mode = mode;
    this.modeTime = 0;
    this.events.push('mode:' + mode);
  }

  private lose(reason: 'time' | 'collision') {
    if (this.mode === 'lost' || this.signedIn) return;
    this.setMode('lost');
    this.events.push('lost:' + reason);
  }

  private acceptsInput() {
    if (!this.active) return false;
    this.remaining = Math.max(0, this.duration - this.elapsed);
    if (this.remaining <= 0) {if(this.arcade?.kind==='run')this.setMode('won');else this.lose('time');return false}
    return true;
  }

  resetObstacles() {
    const layouts: Array<Array<[number, RunnerV2Obstacle['kind']]>> = [
      [[1050,'fries'],[1700,'box'],[3970,'dog'],[4700,'coffee'],[5400,'phone']],
      [[1050,'coffee'],[1750,'cone'],[4120,'bag'],[4900,'cart'],[5630,'fries']],
      [[1000,'dog'],[1800,'fries'],[4300,'phone'],[4950,'doublebox'],[5520,'coffee']],
      [[300,'coffee'],[640,'fries']],
    ];
    const sizes = {box:[60,70],doublebox:[120,118],phone:[60,132],cart:[86,94],fries:[56,64],coffee:[60,38],dog:[62,54],cone:[48,76],bag:[56,65]} as const;
    this.obstacles = layouts[this.floor].map(([x, kind], i) => ({id: `${this.floor}-${i}`, x, kind, w: sizes[kind][0], h: sizes[kind][1], hit: false,vx:0}));
    this.runLength=RUNNER_CONFIG.lengths[this.floor];
    if(this.arcade?.kind==='run'){
      // New laps inherit the current tier and alternate low/high silhouettes.
      this.arcadeDensityTier=arcadeRunTierAt(this.elapsed);
      const courses:RunnerV2Obstacle['kind'][][]=[['fries','phone','coffee','doublebox','bag','cart'],['coffee','doublebox','dog','phone','fries','cart'],['bag','phone','fries','doublebox','coffee','cart']],gap=arcadeObstacleGapAt(this.elapsed);
      this.obstacles=courses[this.floor%3].map((kind,index)=>({id:`${this.floor}-${index}`,x:1000+index*gap,kind,w:sizes[kind][0],h:sizes[kind][1],hit:false,vx:0}));
      this.runLength=this.obstacles.at(-1)!.x+600;
    }
    this.clearedObstacles.clear();
  }

  /** Tighten only unseen future hurdles. Visible and hit objects never jump. */
  private syncArcadeDensity(){
    if(this.arcade?.kind!=='run')return;
    const tier=arcadeRunTierAt(this.elapsed);if(tier<=this.arcadeDensityTier)return;this.arcadeDensityTier=tier;
    const guard=this.distance+ARCADE_RUN_OBSTACLE_GUARD,gap=arcadeObstacleGapAt(this.elapsed);let previous:number|null=null,changed=false;
    for(const obstacle of this.obstacles){
      if(obstacle.hit)continue;
      if(obstacle.x<=guard){previous=obstacle.x;continue;}
      const x=Math.min(obstacle.x,Math.max(guard+1,previous===null?guard+1:previous+gap));
      if(x<obstacle.x){obstacle.x=x;changed=true;}previous=obstacle.x;
    }
    if(changed){const last=this.obstacles.filter(obstacle=>!obstacle.hit).at(-1);if(last)this.runLength=last.x+600;}
  }

  jump() {
    if (!this.acceptsInput() || this.mode !== 'run' || this.y > EPS || this.vy > 0 || this.stumble > 0) return false;
    this.y = 0;
    this.vy = RUNNER_CONFIG.jumpVelocity;
    this.events.push('jump');
    return true;
  }

  /** Two selections only swap unlocked objects; an explicit check reveals and locks matches. */
  selectItem(index:number){
    const q=this.itemOrder;
    if(!this.acceptsInput()||this.mode!=='escalator'||this.stairType!=='sort'||!q||!Number.isInteger(index)||index<0||index>4||q.locked[index])return false;
    if(q.selected===null){q.selected=index;return true}
    const other=q.selected;q.selected=null;if(other===index)return true;
    [q.order[other],q.order[index]]=[q.order[index],q.order[other]];q.lastCheck='none';q.checkFeedback=0;return true;
  }
  checkItemOrder(){
    const q=this.itemOrder;if(!this.acceptsInput()||this.mode!=='escalator'||this.stairType!=='sort'||!q)return false;
    q.checks++;q.selected=null;let added=0;
    q.order.forEach((id,i)=>{if(id===q.answer[i]&&!q.locked[i]){q.locked[i]=true;added++}});
    q.targetProgress=q.locked.filter(Boolean).length*20;
    q.lastCheck=q.targetProgress===100?'all':added?'some':q.targetProgress?'no-new':'none';q.checkFeedback=added?0:2.5;
    if(added===0){this.wrongAnswers++;this.events.push('sort:wrong','penalty:queued')}
    this.events.push(added?'sort:correct':'sort:try');return added>0;
  }
  private makeItemOrder():ItemOrder{
    const answer=this.shuffle([...SORT_ITEMS]);let order:SortItem[];
    do{order=this.shuffle([...SORT_ITEMS])}while(order.some((id,i)=>id===answer[i]));
    return{answer,order,locked:[false,false,false,false,false],selected:null,checks:0,targetProgress:0,lastCheck:'none',checkFeedback:0};
  }

  answerMath(index:number){
    if(!this.acceptsInput()||this.mode!=='escalator'||this.stairType!=='math'||!this.math||this.challengeFeedback||!Number.isInteger(index)||index<0||index>=this.math.choices.length)return false;
    const correct=this.math.choices[index]===this.math.answer;
    this.resolveChallenge('math',index,correct);return correct;
  }
  answerIP(id:string){
    if(!this.acceptsInput()||this.mode!=='escalator'||this.stairType!=='ip'||!this.ip||this.challengeFeedback||!this.ip.choices.some(c=>c.id===id))return false;
    const correct=id===this.ip.answerId;this.resolveChallenge('ip',id,correct);return correct;
  }
  submitShot(direction:FootballDirection){
    if(!this.acceptsInput()||this.mode!=='escalator'||this.stairType!=='football'||!this.football||this.challengeFeedback)return false;
    const accepted=shootFootball(this.football,direction,this.random);if(accepted)this.events.push('football:shot');return accepted;
  }
  answerPalette(id:string){
    if(!this.acceptsInput()||this.mode!=='escalator'||this.stairType!=='palette'||!this.palette)return false;
    const accepted=choosePalette(this.palette,id);if(accepted)this.events.push('palette:choice');return accepted;
  }
  private advanceStairGames(dt:number){
    if(this.mode!=='escalator')return;
    if(this.stairType==='football'&&this.football){
      const settled=tickFootball(this.football,dt);
      if(settled){
        if(settled.penaltySeconds){this.wrongAnswers++;this.events.push('penalty:queued')}
        this.challengeFeedback={kind:'football',correct:settled.goal,choice:this.football.shot!,remaining:1};
        if(settled.goal){this.stepCount++;this.lastStepAt=this.elapsed;this.climbProgress=(this.stairSteps+1)/4*100}
        this.events.push(settled.goal?'football:goal':'football:saved');
      }
    }
    if(this.stairType==='palette'&&this.palette){
      const settled=tickPalette(this.palette,dt,this.random);
      if(settled){if(settled.penaltySeconds){this.wrongAnswers++;this.events.push('penalty:queued','palette:wrong')}else{this.events.push('palette:correct');this.addStep(4)}}
    }
  }
  private resolveChallenge(kind:'ip'|'math',choice:number|string,correct:boolean){
    if(!correct){this.wrongAnswers++;this.events.push('penalty:queued')}
    this.challengeFeedback={correct,choice,kind,remaining:correct?.8:.65};
    this.events.push(kind+(correct?':correct':':wrong'));
    if(correct){this.stepCount++;this.lastStepAt=this.elapsed;this.climbProgress=(this.stairSteps+1)/4*100}
  }
  private finishChallenge(){
    const f=this.challengeFeedback;if(!f)return;this.challengeFeedback=null;
    if(!f.correct)return;
    if(f.kind==='ip'&&this.ip)this.ipHistory.push(this.ip.id);
    this.addStep(4,false);
    if(this.mode==='escalator'){if(this.stairType==='math')this.math=this.makeMath();else if(this.stairType==='ip')this.ip=this.makeIP()}
  }
  private addStep(required: number,record=true) {
    this.stairSteps++;
    if(record)this.stepCount++;
    this.lastStepAt = this.elapsed;
    this.climbProgress = Math.min(100, this.stairSteps / required * 100);
    this.events.push('tap');
    if (this.stairSteps < required) return;
    this.finishStair();
  }
  private finishStair(){
    if(this.arcade?.kind==='stair'){this.climbProgress=100;this.setMode('won');return}
    this.floor++;this.distance=0;this.climbProgress=0;this.math=null;this.ip=null;this.football=null;this.palette=null;this.itemOrder=null;this.challengeFeedback=null;
    this.resetObstacles();this.setMode('run');this.events.push('floor');
  }

  private makeMath(): RunnerV2Math {
    const level=this.stairSteps;let question='',answer:number|string=0,choices:Array<number|string>=[];
    if(level===0){let a=1+Math.floor(this.random()*9),b=1+Math.floor(this.random()*9);const plus=this.random()<.5;if(!plus&&b>a)[a,b]=[b,a];answer=plus?a+b:a-b;question=`${a} ${plus?'+':'−'} ${b} = ?`;choices=[answer,answer+1,answer+2,answer-1]}
    else if(level===1){const a=21+Math.floor(this.random()*68),b=12+Math.floor(this.random()*77);answer=a*b;question=`${a} × ${b} = ?`;choices=[answer,answer+10,answer-20,answer+100]}
    else if(level===2){const a=2+Math.floor(this.random()*7),b=2+Math.floor(this.random()*8);answer=12*a+4*b;question=`f(x) = ${a}x³ + ${b}x²; f′(2) = ?`;choices=[answer,answer+8,answer-12,answer+24]}
    else{const q=HARD_MATH[Math.floor(this.random()*HARD_MATH.length)];question=q.question;answer=q.answer;choices=[...q.choices]}
    const topics=[{en:'Warm-up',zh:'热身'},{en:'Two-digit multiplication',zh:'两位数乘法'},{en:'Derivatives',zh:'导数'},{en:'Final challenge',zh:'终极挑战'}];
    return{question,answer,choices:this.shuffle(choices),level,topic:topics[Math.min(3,level)]};
  }
  private makeIP():RunnerIPQuestion{
    const target=this.ipPlan[this.stairSteps],pool=[...new Map([...IP_CHARACTERS,...IP_DISTRACTORS].map(c=>[c.id,c])).values()].filter(c=>c.id!==target.id);const same=this.shuffle(pool.filter(c=>c.category.en===target.category.en));const rest=this.shuffle(pool.filter(c=>c.category.en!==target.category.en));const others=[...same,...rest].slice(0,3);
    return{id:target.id,category:target.category,choices:this.shuffle([target,...others]),answerId:target.id,level:this.stairSteps};
  }

  pressEncounter(code: string) {
    const e=this.encounter;
    if(!this.acceptsInput()||this.mode!=='encounter'||!e||e.stage!=='input'||!['keys','memory'].includes(e.game))return false;
    if(code!==e.sequence[e.index]){this.failEncounter('wrong');return false}
    e.index++;this.events.push('encounter:correct');
    if(e.index===e.sequence.length)this.encounterOutcome();return true;
  }
  chooseRPS(player:RPSChoice){
    const e=this.encounter;
    if(!this.acceptsInput()||this.mode!=='encounter'||!e||e.stage!=='input'||e.game!=='rps'||!['rock','paper','scissors'].includes(player))return false;
    // No opponent choice exists before the player's commitment. Uniform independent draw.
    const opponent=(['rock','paper','scissors'] as const)[Math.floor(this.random()*3)];
    e.player=player;e.opponent=opponent;e.roundResult=player===opponent?'draw':({rock:'scissors',paper:'rock',scissors:'paper'}[player]===opponent?'win':'loss');
    e.stage='round-result';e.remaining=.8;if(e.roundResult!=='win')e.failures++;
    this.events.push('encounter:rps:'+e.roundResult);return true;
  }
  private matchIndexes(tiles:number[]){
    const found=new Set<number>();
    for(let row=0;row<4;row++)for(let col=0;col<4;col++){
      const i=row*4+col;
      if(col<=1&&tiles[i]===tiles[i+1]&&tiles[i]===tiles[i+2]){found.add(i);found.add(i+1);found.add(i+2)}
      if(row<=1&&tiles[i]===tiles[i+4]&&tiles[i]===tiles[i+8]){found.add(i);found.add(i+4);found.add(i+8)}
    }
    return [...found].sort((a,b)=>a-b);
  }
  private matchMoves(tiles:number[]){
    const moves:Array<[number,number]>=[];
    for(let i=0;i<16;i++)for(const j of [i%4<3?i+1:-1,i+4<16?i+4:-1]){
      if(j<0||tiles[i]===tiles[j])continue;
      const swapped=[...tiles];[swapped[i],swapped[j]]=[swapped[j],swapped[i]];
      if(this.matchIndexes(swapped).length)moves.push([i,j]);
    }
    return moves;
  }
  private makeMatchBoard():number[]{
    for(let attempt=0;attempt<500;attempt++){
      const tiles=Array.from({length:16},()=>Math.floor(this.random()*5));
      if(!this.matchIndexes(tiles).length&&this.matchMoves(tiles).length)return tiles;
    }
    return [0,1,0,2,3,0,4,1,1,2,3,4,2,3,4,0];
  }
  /** Read-only legal moves support deterministic development pilots; the UI displays the whole board. */
  get availableMatchMoves(){const q=this.encounter?.match;return q&&q.feedback<=EPS?this.matchMoves(q.tiles):[]}
  selectMatch(index:number){
    const e=this.encounter,q=e?.match;
    if(!this.acceptsInput()||this.mode!=='encounter'||!e||e.stage!=='input'||e.game!=='match'||!q||q.feedback>EPS||!Number.isInteger(index)||index<0||index>=16)return false;
    q.invalidSwap=false;
    if(q.selected===null){q.selected=index;this.events.push('encounter:match:select');return true}
    const previous=q.selected;
    if(previous===index){q.selected=null;return true}
    const adjacent=Math.abs(previous%4-index%4)+Math.abs(Math.floor(previous/4)-Math.floor(index/4))===1;
    if(!adjacent){q.selected=index;return true}
    q.selected=null;[q.tiles[previous],q.tiles[index]]=[q.tiles[index],q.tiles[previous]];
    const matches=this.matchIndexes(q.tiles);
    if(!matches.length){[q.tiles[previous],q.tiles[index]]=[q.tiles[index],q.tiles[previous]];e.failures++;q.feedback=.25;q.lastCleared=[];q.invalidSwap=true;this.events.push('encounter:wrong');return false}
    q.lastCleared=matches;q.cleared+=matches.length;q.rounds++;q.feedback=.35;this.events.push('encounter:match:clear','encounter:correct');
    if(q.rounds>=q.target)this.encounterOutcome();
    return true;
  }
  /** Only exposed and matched faces are public; the shuffled deck stays private. */
  selectPair(index:number){
    const e=this.encounter,q=e?.pairs;
    if(!this.acceptsInput()||this.mode!=='encounter'||!e||e.stage!=='input'||e.game!=='pairs'||!q||q.mismatchRemaining>EPS||q.open.length>=2||!Number.isInteger(index)||index<0||index>=q.faces.length||q.matched[index]||q.open.includes(index))return false;
    q.faces[index]=this.pairsDeck[index];q.open.push(index);this.events.push('encounter:pairs:flip');
    if(q.open.length<2)return true;
    const [a,b]=q.open;
    if(q.faces[a]===q.faces[b]){q.matched[a]=q.matched[b]=true;q.matchedPairs++;q.open=[];this.events.push('encounter:correct','encounter:pairs:match');if(q.matchedPairs===q.target)this.encounterOutcome()}
    else{q.mismatchRemaining=PAIR_MISMATCH_SECONDS;this.extraEncounterMistake()}
    return true;
  }
  selectChangeCoin(index:number){
    const e=this.encounter,q=e?.change;
    if(!this.acceptsInput()||this.mode!=='encounter'||!e||e.stage!=='input'||String(e.game)!=='change'||!q||q.feedback>EPS||!Number.isInteger(index)||index<0||index>=q.coins.length)return false;
    q.selected.push(index);q.total+=q.coins[index];q.lastResult=null;this.events.push('encounter:change:coin');
    if(q.total>q.target){q.lastResult='wrong';q.feedback=.55;this.extraEncounterMistake();return false}
    return true;
  }
  clearChangeCoins(){
    const e=this.encounter,q=e?.change;
    if(!this.acceptsInput()||this.mode!=='encounter'||!e||e.stage!=='input'||String(e.game)!=='change'||!q||q.feedback>EPS)return false;
    q.total=0;q.selected=[];q.lastResult=null;this.events.push('encounter:change:reset');return true;
  }
  checkChange(){
    const e=this.encounter,q=e?.change;
    if(!this.acceptsInput()||this.mode!=='encounter'||!e||e.stage!=='input'||String(e.game)!=='change'||!q||q.feedback>EPS)return false;
    if(q.total!==q.target){q.lastResult='wrong';q.feedback=.55;this.extraEncounterMistake();return false}
    q.rounds++;e.index=q.rounds;q.lastResult='correct';q.feedback=.35;this.events.push('encounter:correct','encounter:change:correct');
    if(q.rounds===q.targetRounds)this.encounterOutcome();return true;
  }
  chooseParcel(bin:ParcelBin){
    const e=this.encounter,q=e?.parcels;
    if(!this.acceptsInput()||this.mode!=='encounter'||!e||e.stage!=='input'||String(e.game)!=='parcels'||!q||q.feedback>EPS||!(PARCEL_BINS as readonly string[]).includes(bin)||!q.items[q.index])return false;
    q.lastBin=bin;
    if(q.items[q.index].bin!==bin){q.lastResult='wrong';q.feedback=.45;this.extraEncounterMistake();return false}
    q.index++;e.index=q.index;q.lastResult='correct';q.feedback=.25;this.events.push('encounter:correct','encounter:parcels:correct');
    if(q.index===q.target)this.encounterOutcome();return true;
  }
  startDalgonaTrace(x:number,y:number){const e=this.encounter;if(!this.acceptsInput()||this.mode!=='encounter'||!e||e.stage!=='input'||e.game!=='dalgona'||!e.dalgona)return false;return startDalgona(e.dalgona,x,y)}
  moveDalgonaTrace(x:number,y:number){const e=this.encounter;if(!this.acceptsInput()||this.mode!=='encounter'||!e||e.stage!=='input'||e.game!=='dalgona'||!e.dalgona)return false;const result=moveDalgona(e.dalgona,x,y);if(result==='complete'){this.events.push('encounter:correct','encounter:dalgona:clear');this.encounterOutcome()}return result==='progress'||result==='complete'}
  endDalgonaTrace(){const e=this.encounter;if(this.mode!=='encounter'||!e||e.game!=='dalgona'||!e.dalgona)return false;endDalgona(e.dalgona);return true}
  retryDalgona(){const e=this.encounter;if(!this.acceptsInput()||this.mode!=='encounter'||!e||e.stage!=='input'||e.game!=='dalgona'||!e.dalgona?.broken)return false;e.dalgona=makeDalgona(this.random,e.dalgona.attempt+1);this.events.push('encounter:dalgona:retry');return true}
  fireNeedle(){const e=this.encounter;if(!this.acceptsInput()||this.mode!=='encounter'||!e||e.stage!=='input'||e.game!=='needle'||!e.needle)return false;const launched=resolveNeedle(e.needle)==='launched';if(launched)this.events.push('encounter:needle:launch');return launched}
  private extraEncounterMistake(){if(!this.encounter)return;this.encounter.failures++;this.wrongAnswers++;this.events.push('encounter:wrong','penalty:queued')}
  /** A/D or arrow holds set steering; pointer controls may set the same direction. */
  setBalanceDirection(direction:-1|0|1){
    const e=this.encounter,q=e?.balance;
    if(!this.acceptsInput()||this.mode!=='encounter'||!e||e.stage!=='input'||e.game!=='balance'||!q||![-1,0,1].includes(direction))return false;
    q.control=direction;if(direction!==0)q.acted=true;return true;
  }
  tapTiming(){
    const e=this.encounter,q=e?.timing;
    if(!this.acceptsInput()||this.mode!=='encounter'||!e||e.stage!=='input'||e.game!=='timing'||!q||q.flash>EPS)return false;
    if(q.position>=q.windowStart&&q.position<=q.windowEnd&&q.armed){q.hits++;q.armed=false;q.flash=.18;this.events.push('encounter:timing:hit','encounter:correct');if(q.hits>=q.target)this.encounterOutcome();return true}
    if(!q.armed)return false;
    e.failures++;q.flash=.25;this.events.push('encounter:wrong');return false;
  }
  private advanceEncounter(dt:number){
    const e=this.encounter;if(this.mode!=='encounter'||!e||e.stage!=='input')return;
    if(e.game==='match'&&e.match){
      const q=e.match,previous=q.feedback;q.feedback=Math.max(0,q.feedback-dt);
      if(previous>EPS&&q.feedback<=EPS&&q.lastCleared.length){q.tiles=this.makeMatchBoard();q.lastCleared=[];this.events.push('encounter:match:refill')}
    }
    if(e.game==='pairs'&&e.pairs){
      const q=e.pairs;q.mismatchRemaining=Math.max(0,q.mismatchRemaining-dt);
      if(q.open.length===2&&q.mismatchRemaining<=EPS){q.mismatchRemaining=0;for(const index of q.open)if(!q.matched[index])q.faces[index]=null;q.open=[];this.events.push('encounter:pairs:hide')}
    }
    if(String(e.game)==='change'&&e.change){
      const q=e.change,previous=q.feedback;q.feedback=Math.max(0,q.feedback-dt);
      if(previous>EPS&&q.feedback<=EPS){q.feedback=0;if(q.lastResult==='correct')q.target=nextChangeTarget(this.random,q.target);q.total=0;q.selected=[];q.lastResult=null;this.events.push('encounter:change:ready')}
    }
    if(String(e.game)==='parcels'&&e.parcels){const q=e.parcels;q.feedback=Math.max(0,q.feedback-dt);if(q.feedback<=EPS){q.feedback=0;q.lastResult=null;q.lastBin=null}}
    if(e.game==='dalgona'&&e.dalgona&&tickDalgona(e.dalgona,dt)){this.extraEncounterMistake();this.events.push('encounter:dalgona:break')}
    if(e.game==='needle'&&e.needle){const attempt=e.needle.attempt,result=tickNeedle(e.needle,dt);if(e.needle.attempt!==attempt)this.events.push('encounter:needle:restart');if(result==='hit'){this.extraEncounterMistake();this.events.push('encounter:needle:hit')}else if(result==='inserted')this.events.push('encounter:correct','encounter:needle:land');if(needleCanFinish(e.needle)){this.events.push('encounter:needle:clear');this.encounterOutcome()}}
    if(e.game==='balance'&&e.balance){
      const q=e.balance,p=balanceParameters(this.assisted);q.age+=dt;
      const breeze=Math.sin(q.age*2.25+q.wind)*p.wind+Math.sin(q.age*5.1+q.wind*1.7)*p.gust+Math.sin(q.age*.9+q.wind*.65)*p.bias;
      q.velocity=(q.velocity+(q.control*p.steering+breeze)*dt)*Math.exp(-p.damping*dt);q.position+=q.velocity*dt;
      if(Math.abs(q.position)>1){this.failEncounter('wrong');return}
      q.progress=clamp(q.progress+(q.acted&&Math.abs(q.position)<=q.steadyLimit?dt:-dt*p.decay),0,q.target);
      if(q.progress>=q.target-EPS){this.events.push('encounter:balance:steady');this.encounterOutcome()}
    }
    if(e.game==='timing'&&e.timing){
      const q=e.timing;q.flash=Math.max(0,q.flash-dt);q.position+=q.direction*timingPointerSpeed(q.hits,this.assisted)*dt;
      while(q.position<0||q.position>1){if(q.position>1){q.position=2-q.position;q.direction=-1}else{q.position=-q.position;q.direction=1}}
      if(q.position<q.windowStart||q.position>q.windowEnd)q.armed=true;
    }
  }
  private encounterOutcome(){const e=this.encounter;if(!e)return;e.stage='outcome';e.remaining=ENCOUNTER_OUTCOME_SECONDS;this.events.push('encounter:outcome:'+e.id)}
  private resetEncounterRound(){
    const e=this.encounter;if(!e)return;const old=e.sequence.join();
    if(e.game==='keys'||e.game==='memory'){do{e.sequence=this.shuffle([...ENCOUNTER_KEYS]).slice(0,e.game==='memory'?5:3)}while(e.sequence.join()===old)}else e.sequence=[];
    e.index=0;e.player=null;e.opponent=null;e.roundResult=null;
    e.match=e.game==='match'?{size:4,tiles:this.makeMatchBoard(),selected:null,cleared:0,rounds:0,target:MATCH_ROUNDS,lastCleared:[],feedback:0,invalidSwap:false}:null;
    e.balance=e.game==='balance'?{position:this.random()<.5?-.22:.22,velocity:0,control:0,progress:0,target:balanceParameters(this.assisted).target,steadyLimit:balanceParameters(this.assisted).steadyLimit,wind:this.random()*Math.PI*2,acted:false,age:0}:null;
    e.timing=e.game==='timing'?{position:.08,direction:1,windowStart:TIMING_WINDOW.start,windowEnd:TIMING_WINDOW.end,hits:0,target:3,armed:true,flash:0}:null;
    this.pairsDeck=[];
    if(e.game==='pairs'){const pair=makePairs(this.random);e.pairs=pair.state;this.pairsDeck=pair.deck}else e.pairs=null;
    e.change=String(e.game)==='change'?makeChange(this.random):null;
    e.parcels=String(e.game)==='parcels'?makeParcels(this.random):null;
    e.dalgona=e.game==='dalgona'?makeDalgona(this.random):null;
    e.needle=e.game==='needle'?makeNeedle(this.random):null;
    e.stage=e.game==='memory'?'preview':'input';e.remaining=e.game==='memory'?RUNNER_CONFIG.memoryPreview:e.game==='rps'?RUNNER_CONFIG.rpsChoiceTime:e.game==='keys'?(this.assisted?4.5:RUNNER_CONFIG.encounterSymbolTime):Infinity;
    this.events.push('encounter:stage');
  }
  private completeEncounter(){
    if(!this.encounter)return;
    const definition=this.encounterPlan[this.floor];this.encounterHistory.push(this.encounter.id);this.encounterGameHistory.push(this.encounter.game);this.events.push('encounter:complete:'+this.encounter.id);
    if(this.arcade?.kind==='incident'){this.encounter=null;this.setMode('won');return}
    if(definition.helper){this.helpGiven++;this.bonus=RUNNER_CONFIG.boostDuration;this.events.push('bonus')}
    // Never release the runner directly into a near-face obstacle.
    this.obstacles=this.obstacles.filter(o=>o.x<this.distance-180||o.x>this.distance+RUNNER_CONFIG.encounterClearance);
    this.encounter=null;this.setMode('run');
  }

  private failEncounter(reason: 'wrong' | 'timeout') {
    if (!this.encounter) return;
    const e=this.encounter;e.failures++;
    this.events.push('encounter:'+reason);
    if(e.game==='rps'){e.stage='round-result';e.remaining=.65;e.roundResult='timeout';e.player=null;e.opponent=null}
    else this.resetEncounterRound();
  }

  private startEncounter() {
    const definition = this.encounterPlan[this.floor];
    this.encounterStarted.add(this.floor);
    this.y = 0;
    this.vy = 0;
    this.encounter = {
      id: definition.id,
      kind: definition.id,
      title: {...definition.title},
      body: {...definition.body},
      sequence: this.shuffle([...ENCOUNTER_KEYS]).slice(0, 3),
      index: 0,
      remaining: .65,
      failures: 0,stage:'alert',game:this.encounterGames[this.floor],player:null,opponent:null,roundResult:null,
    };
    this.setMode('encounter');
    this.events.push('encounter:start:' + definition.id);
  }

  selectPiece(id: number) {
    if (!this.acceptsInput() || this.mode !== 'puzzle' || !this.puzzle.pieces.includes(id) || this.puzzle.placed.includes(id)) return false;
    this.puzzle.selected = id;
    this.events.push('puzzle:select');
    return true;
  }

  placePiece(slotId: number) {
    if (!this.acceptsInput() || this.mode !== 'puzzle' || this.puzzle.selected === null || !this.puzzle.pieces.includes(slotId) || this.puzzle.placed.includes(slotId)) return false;
    if (this.puzzle.selected !== slotId) {
      this.events.push('puzzle:wrong');
      this.puzzle.selected = null;
      return false;
    }
    this.puzzle.placed.push(slotId);
    this.puzzle.selected = null;
    this.events.push('puzzle:placed');
    if (this.puzzle.placed.length === 5) {
      // Signing in and stopping the clock are one operation, before animation.
      this.signedIn = true;
      this.setMode('scanning');
      this.events.push('signed');
    }
    return true;
  }

  private advanceTime(dt: number) {
    this.modeTime += dt;
    if(this.mode==='encounter'&&!this.active)return;
    if(this.challengeFeedback)this.challengeFeedback.remaining=Math.max(0,this.challengeFeedback.remaining-dt);
    if(this.itemOrder){this.itemOrder.checkFeedback=Math.max(0,this.itemOrder.checkFeedback-dt);if(this.itemOrder.checkFeedback<=EPS)this.itemOrder.checkFeedback=0;}
    this.stumble = Math.max(0, this.stumble - dt);
    this.bonus = Math.max(0, this.bonus - dt);
    for (const obstacle of this.obstacles) {
      if (!obstacle.hit) continue;
      obstacle.x += 1200 * dt;
      this.clearedObstacles.set(obstacle.id, (this.clearedObstacles.get(obstacle.id) ?? 0) + dt);
    }
    this.obstacles = this.obstacles.filter(obstacle => !obstacle.hit || (this.clearedObstacles.get(obstacle.id) ?? 0) < .55);
    if (this.active) {
      this.elapsed = Math.min(this.duration, this.elapsed + dt);
      this.remaining = Math.max(0, this.duration - this.elapsed);
      if (this.remaining <= EPS) {this.elapsed = this.duration; this.remaining = 0;if(this.arcade?.kind==='run')this.setMode('won');else this.lose('time')}
    }
  }

  private footHeight(time: number) {return Math.max(0, this.y + this.vy * time - .5 * RUNNER_CONFIG.gravity * time * time)}

  /** Sweeps the entire horizontal overlap and the feet's ballistic trajectory. */
  private collisionTime(obstacle: RunnerV2Obstacle, speed: number, dt: number): number | null {
    if (obstacle.hit) return null;
    const radius = obstacle.w / 2 + RUNNER_CONFIG.playerHalfWidth;
    const enter = Math.max(0, (obstacle.x - radius - this.distance) / speed);
    const exit = Math.min(dt, (obstacle.x + radius - this.distance) / speed);
    if (enter > exit + EPS || exit < 0 || enter > dt) return null;
    if (this.footHeight(enter) < obstacle.h - EPS) return enter;
    if (this.footHeight(exit) >= obstacle.h - EPS) return null;
    // Entry cleared the front edge, but the descending feet meet the rear edge.
    const discriminant = this.vy * this.vy + 2 * RUNNER_CONFIG.gravity * (this.y - obstacle.h);
    if (discriminant < 0) return enter;
    const descending = (this.vy + Math.sqrt(discriminant)) / RUNNER_CONFIG.gravity;
    return clamp(descending, enter, exit);
  }

  private advanceRun(dt: number) {
    this.syncArcadeDensity();
    if (this.stumble > EPS) {this.advanceTime(dt);this.syncArcadeDensity();return dt}
    const speed = this.runSpeed * (this.boost ? RUNNER_CONFIG.boostMultiplier : 1);
    let used = dt;
    let obstacleHit: RunnerV2Obstacle | null = null;
    let destination: 'encounter' | 'floor' | null = null;
    const endTime = Math.max(0, ((this.arcade?.kind==='run'?this.runLength:RUNNER_CONFIG.lengths[this.floor]) - this.distance) / speed);
    if (endTime <= used) {used = endTime; destination = 'floor'}
    if (!this.arcade && this.floor < 3 && !this.encounterStarted.has(this.floor)) {
      const encounterTime = Math.max(0, (ENCOUNTER_AT[this.floor] - this.distance) / speed);
      if (encounterTime <= used) {used = encounterTime; destination = 'encounter'}
    }
    for (const obstacle of this.obstacles) {
      const time = this.collisionTime(obstacle, speed-(obstacle.vx??0), used);
      if (time !== null && time <= used) {used = time; obstacleHit = obstacle; destination = null}
    }
    for(const o of this.obstacles){if(o.kind==='dog'&&!o.hit&&this.floor<3&&o.x-this.distance<700&&o.x+100>this.distance){o.vx=Math.max(-260,(o.vx??0)-450*used);o.x+=(o.vx??0)*used}}
    const height = this.footHeight(used);
    this.vy = height > 0 ? this.vy - RUNNER_CONFIG.gravity * used : 0;
    this.y = height;
    this.distance += speed * used;
    this.advanceTime(used);
    this.syncArcadeDensity();
    if (this.finished) return used;
    if (obstacleHit) {
      obstacleHit.hit = true;
      this.clearedObstacles.set(obstacleHit.id, 0);
      this.distance = Math.max(0, this.distance - RUNNER_CONFIG.knockback);
      obstacleHit.x += 140;
      this.stumble = RUNNER_CONFIG.stumble;
      this.y = 0;
      this.vy = 0;
      this.hits++;
      this.events.push('stumble', 'hit');
      if (this.hits >= RUNNER_CONFIG.maxHits) this.lose('collision');
    } else if (destination === 'encounter') this.startEncounter();
    else if (destination === 'floor') {
      if(this.arcade?.kind==='run'){
        this.floor=(this.floor+1)%3;this.distance=0;this.resetObstacles();this.events.push('arcade:lap');return used;
      }
      this.distance = RUNNER_CONFIG.lengths[this.floor];
      this.y = 0;
      this.vy = 0;
      this.bonus = 0;
      if (this.floor === 3) this.setMode('door');
      else {
        this.beginStair();
      }
    }
    return used;
  }

  beginStair(type?:StairType){
    if(type&&[...STAIR_GAMES,'math','palette'].includes(type))this.stairPlan[this.floor]=type;
    this.stairSteps=0;this.summitWait=0;this.climbProgress=0;this.itemOrder=this.stairType==='sort'?this.makeItemOrder():null;
    this.ip=null;this.football=this.stairType==='football'?makeFootball():null;this.palette=this.stairType==='palette'?makePalette(this.random):null;this.challengeFeedback=null;this.lastStepAt=-Infinity;
    if(this.stairType==='ip'&&!this.ipPlanSelected){
      this.ipPlanSelected=true;
      if(this.ipPlanSelector)try{
        const plan=this.ipPlanSelector([...this.ipCandidates],RUNNER_CONFIG.ipSteps),byId=new Map(this.ipCandidates.map(card=>[card.id,card]));
        if(plan.length===RUNNER_CONFIG.ipSteps&&new Set(plan.map(card=>card.id)).size===plan.length&&plan.every(card=>byId.has(card.id)))this.ipPlan=plan.map(card=>byId.get(card.id)!);
      }catch{/* Storage restrictions must not block the stair challenge. */}
    }
    this.math=this.stairType==='math'?this.makeMath():null;this.ip=this.stairType==='ip'?this.makeIP():null;this.setMode('escalator');
  }

  private resolveTransitions() {
    if (this.mode === 'door' && this.modeTime >= this.doorWait - EPS) this.setMode('loading');
    else if (this.mode === 'loading' && this.modeTime >= RUNNER_CONFIG.loadWait - EPS) {
      this.puzzle = {pieces: this.shuffle([0, 1, 2, 3, 4]), placed: [], selected: null};
      this.setMode('puzzle');
    } else if (this.mode === 'scanning' && this.modeTime >= RUNNER_CONFIG.scanWait - EPS) this.setMode('seated');
    else if (this.mode === 'seated' && this.modeTime >= RUNNER_CONFIG.seatWait - EPS) this.setMode('won');
    else if(this.mode==='encounter'&&this.encounter&&this.encounter.remaining<=EPS){
      const e=this.encounter;
      if(e.stage==='alert'){e.stage='story';e.remaining=encounterStorySeconds(e.kind)}
      else if(e.stage==='story'){e.stage='instructions';e.remaining=RUNNER_CONFIG.eventInstructionTime}
      else if(e.stage==='instructions')this.resetEncounterRound();
      else if(e.stage==='preview'){e.stage='input';e.remaining=RUNNER_CONFIG.memoryInput}
      else if(e.stage==='input')this.failEncounter('timeout');
      else if(e.stage==='round-result'){if(e.roundResult==='win')this.encounterOutcome();else this.resetEncounterRound()}
      else this.completeEncounter();
      this.events.push('encounter:stage');
    }
    if(this.mode==='escalator'&&this.challengeFeedback&&this.challengeFeedback.remaining<=EPS)this.finishChallenge();
  }

  tick(dt: number) {
    if (!Number.isFinite(dt) || dt < 0 || this.finished) return;
    if (this.active && !this.acceptsInput()) return;
    let remainingTick = dt;
    while (remainingTick > EPS && !this.finished) {
      this.resolveTransitions();
      if (this.finished) break;
      let step = Math.min(remainingTick, .05);
      if (this.active) step = Math.min(step, this.remaining);
      const boundary = this.mode === 'door' ? this.doorWait : this.mode === 'loading' ? RUNNER_CONFIG.loadWait : this.mode === 'scanning' ? RUNNER_CONFIG.scanWait : this.mode === 'seated' ? RUNNER_CONFIG.seatWait : null;
      if (boundary !== null) step = Math.min(step, Math.max(0, boundary - this.modeTime));
      if (this.mode === 'encounter' && this.encounter) step = Math.min(step, this.encounter.remaining);
      if (this.mode === 'run' && this.stumble > EPS) step = Math.min(step, this.stumble);
      if(this.arcade?.kind==='run'&&this.elapsed<ARCADE_RUN_TIER_CAP_SECONDS-EPS)step=Math.min(step,(arcadeRunTierAt(this.elapsed)+1)*ARCADE_RUN_TIER_SECONDS-this.elapsed);
      if(this.challengeFeedback)step=Math.min(step,this.challengeFeedback.remaining);
      if(this.football?.pending)step=Math.min(step,this.football.remaining);
      if(this.palette?.pending)step=Math.min(step,this.palette.remaining);
      if (this.bonus > EPS&&this.active) step = Math.min(step, this.bonus);
      if (step <= EPS) {this.resolveTransitions(); break}
      let consumed: number;
      if (this.mode === 'run') consumed = this.advanceRun(step);
      else {
        if (this.mode === 'encounter' && this.encounter) this.encounter.remaining = Math.max(0, this.encounter.remaining - step);
        this.advanceTime(step);
        this.advanceEncounter(step);
        this.advanceStairGames(step);
        if(this.mode==='escalator'&&this.itemOrder){
          const previous=this.climbProgress;this.climbProgress=Math.min(this.itemOrder.targetProgress,this.climbProgress+RUNNER_CONFIG.sortWalkSpeed*step);
          if(this.climbProgress>previous){this.lastStepAt=this.elapsed;if(Math.floor(previous/5)!==Math.floor(this.climbProgress/5)){this.stepCount++;this.events.push('tap')}}
          if(this.climbProgress>=100-EPS){this.summitWait+=step;if(this.summitWait>=.25)this.finishStair()}
        }
        consumed = step;
      }
      remainingTick = Math.max(0, remainingTick - consumed);
      this.resolveTransitions();
    }
  }

  consumeEvents() {const events = this.events; this.events = []; return events}
}

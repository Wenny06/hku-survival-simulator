import { QUIZZES, type Bilingual, type Quiz } from './classroom.ts';
import {EARNED_TITLES,earnedTitleId,type EarnedTitleId} from './earned-titles.ts';

/** A silent classroom. Pass active game seconds to tick; wall time is never read. */
export type ActionId = 'notes' | 'water' | 'thinking' | 'laptop' | 'book' | 'bend' | 'sleep' | 'eat';
export type ChoiceActionId=Exclude<ActionId,'sleep'|'eat'>;
export type ProfessorState = 'teaching' | 'looking' | 'question' | 'feedback';
export type ClassroomMode = 'playing' | 'quiz' | 'won' | 'lost';
export type { Bilingual, Quiz };

export interface ActionDefinition {
  id: ActionId;
  en: string;
  zh: string;
  key: string;
  description: Bilingual;
}

export const ACTIONS_V2: Record<ChoiceActionId, ActionDefinition> = {
  notes: { id: 'notes', en: 'Take Notes', zh: '记笔记', key: '1', description: {
    en: 'Write during the lecture. Stay aware of the room.',
    zh: '讲课时记笔记；留意身旁的变化。',
  } },
  water: { id: 'water', en: 'Drink Water', zh: '喝水', key: '2', description: {
    en: 'Take a quiet sip. A question changes whether this looks natural or distracting.',
    zh: '安静喝一口水；提问时是否自然，要看当时的线索。',
  } },
  thinking: { id: 'thinking', en: 'Deep Thinking', zh: '深度思考', key: '3', description: {
    en: 'Look thoughtful during teaching. Watch the room during a question.',
    zh: '讲课时摆出思考姿态；提问时留意教室里的变化。',
  } },
  laptop: { id: 'laptop', en: 'Type on Laptop', zh: '电脑打字', key: '4', description: {
    en: 'Type during the lecture. Read whether the professor welcomes the screen.',
    zh: '讲课时使用电脑；提问时观察教授是否接受看屏幕。',
  } },
  book: { id: 'book', en: 'Open Textbook', zh: '翻课本', key: '5', description: {
    en: 'Follow the textbook. The clue tells you whether the page fits the question.',
    zh: '跟着课本学习；线索会提示当前页面是否切题。',
  } },
  bend:{id:'bend',en:'Pick Something Up',zh:'弯腰捡东西',key:'6',description:{en:'Reach down beside your chair.',zh:'弯腰捡起椅子旁的小物件。'}},
};

export interface DecisionOption {
  action:ChoiceActionId;
  delta:number;
  reduction?:number;
  increase?:number|'max';
}
export interface ClassroomDecision {
  id: string;
  remaining: number;
  options: DecisionOption[];
  prompt: Bilingual;
  npcActions:ChoiceActionId[];
}
export interface ClassroomStats {
  closeCalls: number;
  wasRescued: boolean;
  maxSuspicion: number;
  correctChoices: number;
  wrongChoices: number;
  missedChoices: number;
  questions: number;
  actionCounts: Record<ActionId, number>;
  actionTimes: Record<ActionId, number>;
  sleepSeconds: number;
  lossReason: string | null;
}
export interface ClassroomEvent {
  type: 'action' | 'lecture' | 'warning' | 'question' | 'choice' | 'missed' |
    'caught-sleep' | 'caught-eat' | 'food-complete' | 'called' | 'quiz-correct' | 'won' | 'lost';
  key?: string;
  en?: string;
  zh?: string;
  roundId?: string;
  action?: ActionId;
  delta?: number;
  correct?:boolean;
}

export const CLASSROOM_SECONDS = 60;
export const QUESTION_TIMES = [8, 18, 29, 40, 52] as const;
export const LOOKING_SECONDS = 1.15;
export const DECISION_SECONDS = 3;
export const ENERGY_PER_SECOND = 12;
const FEEDBACK_SECONDS = 1;
export const VITALS_GRACE_SECONDS = 3;
export const ENERGY_DECAY_PER_SECOND = 2;
export const STAMINA_DECAY_PER_SECOND = 1.65;
export const VITAL_LOCK_THRESHOLDS = [50,40,30,20,10,0] as const;
/** The worse bar sets the severity; two low bars never double-count locks. */
export function vitalLockCount(energy:number,stamina:number=energy):number{
  const low=Math.min(energy,stamina);
  return Number.isFinite(low)?VITAL_LOCK_THRESHOLDS.filter(threshold=>low<=threshold).length:0;
}
export const MAX_RESCUES = 3;
export const FOOD_RESTORE = {burger:25,fries:12.5,cola:100/12} as const;
export const FOOD_SECONDS = 1.35;
export const FOODS = ['burger','fries','cola'] as const;
const EPSILON = 1e-8;
const ACTION_IDS=Object.keys(ACTIONS_V2) as ChoiceActionId[];
const actionNumbers = (): Record<ActionId, number> => ({ notes: 0, water: 0, thinking: 0, laptop: 0, book: 0, bend:0, sleep: 0, eat:0 });
const clamp = (value: number, low: number, high: number): number => Math.max(low, Math.min(high, value));

const PROMPTS: Bilingual[] = [
  { en: 'The professor pauses at a marketing example. Choose one convincing response.', zh: '教授在营销案例处停下。选择一个可信的反应。' },
  { en: '“How does this fit the customer?” Read the room and choose once.', zh: '“这和客户有什么关系？”观察现场，只选一次。' },
  { en: 'The professor points to the case study. Which response fits this moment?', zh: '教授指向案例分析。哪个反应最适合此刻？' },
  { en: 'A follow-up interrupts the lecture. Take a look around.', zh: '一个追问打断了讲课。留意身旁，再作反应。' },
  { en: 'One last class question. Make your final response count.', zh: '最后一次课堂提问。认真选择最后一个反应。' },
];

export class ClassroomV2 {
  assisted=false;
  get lookingSeconds(){return this.assisted?1.6:LOOKING_SECONDS}
  get decisionSeconds(){return DECISION_SECONDS}
  get drainScale(){return this.assisted?.75:1}
  elapsed = 0;
  suspicion = 20;
  energy = 100;
  stamina = 100;
  awakeSeconds = 0;
  foodsEaten = 0;
  foodCounts = {burger:0,fries:0,cola:0};
  currentFood:typeof FOODS[number]='burger';
  foodProgress = 0;
  /** Retain the report field name without retaining the old one-off fullness rule. */
  get satiety(){return this.stamina}
  blockedActions: ChoiceActionId[] = [];
  get lowEnergy(){return this.energy<10}
  get lowStamina(){return this.stamina<10}
  get lowVitals(){return this.lowEnergy||this.lowStamina}
  get energyWarning(){return this.energy<=VITAL_LOCK_THRESHOLDS[0]}
  get staminaWarning(){return this.stamina<=VITAL_LOCK_THRESHOLDS[0]}
  get needsRecovery(){return this.energyWarning||this.staminaWarning}
  mode: ClassroomMode = 'playing';
  professor: ProfessorState = 'teaching';
  activeAction: ActionId | null = null;
  decision: ClassroomDecision | null = null;
  feedback: Bilingual | null = null;
  safetyRemaining = 0;
  timesPicked = 0;
  rescuesUsed = 0;
  rescuesSucceeded = 0;
  get emergencySaveAvailable(){return this.rescuesUsed<MAX_RESCUES}
  get rescuesRemaining(){return Math.max(0,MAX_RESCUES-this.rescuesUsed)}
  quiz: Quiz | null = null;
  quizRemaining = 0;
  stats: ClassroomStats = {
    closeCalls: 0, wasRescued: false, maxSuspicion: 20,
    correctChoices: 0, wrongChoices: 0, missedChoices: 0, questions: 0,
    actionCounts: actionNumbers(), actionTimes: actionNumbers(), sleepSeconds: 0,
    lossReason: null,
  };

  private randomState: number;
  private nextQuestion = 0;
  private feedbackRemaining = 0;
  private pendingEvents: ClassroomEvent[] = [];
  private closeCallRounds = new Set<number>();
  private askedQuizIds = new Set<string>();
  private lockOrder:ChoiceActionId[]=[];

  constructor(seed = 7025) {
    this.randomState = Number.isFinite(seed) ? seed >>> 0 : 0;
    this.currentFood=FOODS[Math.floor(this.random()*FOODS.length)];
  }

  get remaining(): number { return Math.max(0, CLASSROOM_SECONDS - this.elapsed); }

  /** Useful for the silent professor-state meter; this clock also freezes in quizzes. */
  get professorRemaining(): number {
    if (this.professor === 'question') return this.decision?.remaining ?? 0;
    if (this.professor === 'feedback') return this.feedbackRemaining;
    const next = QUESTION_TIMES[this.nextQuestion];
    if (next === undefined) return this.remaining;
    return Math.max(0, next - this.elapsed - (this.professor === 'teaching' ? this.lookingSeconds : 0));
  }

  get warningRemaining(): number { return this.professor === 'looking' ? this.professorRemaining : 0; }

  selectAction(action: ActionId): boolean {
    if (this.mode !== 'playing' || this.elapsed >= CLASSROOM_SECONDS || (!['sleep','eat'].includes(action)&&!ACTIONS_V2[action as ChoiceActionId])) return false;
    if (this.suspicion >= 100) { this.callOnStudent(); return false; }
    if(action!=='sleep'&&action!=='eat'&&this.blockedActions.includes(action))return false;
    if(this.professor==='question')return action==='sleep'||action==='eat'?false:this.choose(action);
    if (this.professor === 'feedback') return false;

    // A sleeper must wake explicitly during the visible warning. Other poses also wake.
    if (this.activeAction === action) {
      if (action === 'sleep' && this.professor === 'looking') this.recordCloseCall(this.nextQuestion);
      this.activeAction = null;
      this.pendingEvents.push({ type: 'action', key: 'stop', action });
      return true;
    }
    if ((action==='sleep'||action==='eat')&&this.professor!=='teaching') return false;
    if (this.activeAction === 'sleep' && this.professor === 'looking') this.recordCloseCall(this.nextQuestion);
    this.activeAction = action;
    this.stats.actionCounts[action] += 1;
    this.pendingEvents.push({ type: 'action', key: action, action, en:action==='sleep'?'Nap':action==='eat'?'Eat':ACTIONS_V2[action as ChoiceActionId].en,zh:action==='sleep'?'小睡':action==='eat'?'吃东西':ACTIONS_V2[action as ChoiceActionId].zh });
    return true;
  }

  tick(dt: number): void {
    if (!Number.isFinite(dt) || dt <= 0 || this.mode === 'won' || this.mode === 'lost') return;
    if (this.mode === 'quiz') {
      this.quizRemaining = Math.max(0, this.quizRemaining - dt);
      if (this.quizRemaining <= EPSILON) { this.quizRemaining = 0; this.lose('quiz-timeout'); }
      return;
    }
    this.syncVitalLocks();
    if (this.energy<=EPSILON && this.stamina<=EPSILON) { this.lose('exhausted'); return; }
    // Dismissal wins a simultaneous threshold. There is no compulsory final quiz.
    if (this.elapsed >= CLASSROOM_SECONDS - EPSILON) { this.win(); return; }
    this.stats.maxSuspicion = Math.max(this.stats.maxSuspicion, this.suspicion);
    if (this.suspicion >= 100) { this.callOnStudent(); return; }

    let unspent = dt;
    while (unspent > EPSILON && this.mode === 'playing') {
      this.processBoundaries();
      if (this.mode !== 'playing') return;
      let step = Math.min(unspent, this.remaining, this.professorRemaining);
      if (this.safetyRemaining > EPSILON) step = Math.min(step, this.safetyRemaining);
      if (this.feedbackRemaining > EPSILON) step = Math.min(step, this.feedbackRemaining);
      if(this.activeAction==='eat'&&this.professor==='teaching')step=Math.min(step,FOOD_SECONDS-this.foodProgress);
      // Split at grace and depletion boundaries so large ticks cannot skip a lock/failure.
      if(this.elapsed<VITALS_GRACE_SECONDS-EPSILON)step=Math.min(step,VITALS_GRACE_SECONDS-this.elapsed);
      else{
        if(this.activeAction!=='sleep'&&this.energy>EPSILON)step=Math.min(step,this.energy/(ENERGY_DECAY_PER_SECOND*this.drainScale));
        if(this.stamina>EPSILON)step=Math.min(step,this.stamina/(STAMINA_DECAY_PER_SECOND*this.drainScale));
      }
      // processBoundaries consumes all due state transitions; guard tiny rounding residue.
      if (step <= EPSILON) step = Math.min(unspent, this.remaining, EPSILON * 2);
      this.advance(step);
      unspent -= step;
      this.processBoundaries();
      // A newly opened rescue keeps its complete eight seconds; discard this tick's tail.
      if (this.mode !== 'playing') return;
    }
  }

  answer(id: string): boolean {
    if (this.mode !== 'quiz' || !this.quiz || !this.quiz.choices.some(choice => choice.id === id)) return false;
    if (id !== this.quiz.correctId) { this.lose('wrong-answer'); return true; }
    // Retire an interrupted warning. Answering resumes teaching, never a half-open choice.
    if (this.professor === 'looking') this.nextQuestion += 1;
    this.mode = 'playing';
    this.suspicion = 25;
    this.safetyRemaining = 2;
    this.quizRemaining = 0;
    this.stats.wasRescued = true;
    this.rescuesSucceeded += 1;
    this.professor = 'teaching';
    this.decision = null;
    this.activeAction = null;
    this.setFeedback('Correct. Back to the lecture; protected for two seconds.', '答对了。继续听课，并获得两秒保护。', 2);
    this.pendingEvents.push({ type: 'quiz-correct', en: this.feedback!.en, zh: this.feedback!.zh });
    return true;
  }

  consumeEvents(): ClassroomEvent[] {
    const events = this.pendingEvents;
    this.pendingEvents = [];
    return events;
  }

  private random(): number {
    this.randomState = (this.randomState + 0x6D2B79F5) >>> 0;
    let value = this.randomState;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  }

  private shuffled<T>(items: readonly T[]): T[] {
    const result = [...items];
    for (let index = result.length - 1; index > 0; index -= 1) {
      const other = Math.floor(this.random() * (index + 1));
      [result[index], result[other]] = [result[other], result[index]];
    }
    return result;
  }

  private advance(step: number): void {
    if (this.activeAction) this.stats.actionTimes[this.activeAction] += step;
    const drainingSeconds=Math.max(0,this.elapsed+step-VITALS_GRACE_SECONDS)-Math.max(0,this.elapsed-VITALS_GRACE_SECONDS);
    this.energy=clamp(this.energy+(this.activeAction==='sleep'?ENERGY_PER_SECOND*step:0)-ENERGY_DECAY_PER_SECOND*this.drainScale*drainingSeconds,0,100);
    this.stamina=clamp(this.stamina-STAMINA_DECAY_PER_SECOND*this.drainScale*drainingSeconds,0,100);
    if(this.activeAction==='sleep'){this.awakeSeconds=0;this.stats.sleepSeconds+=step}else this.awakeSeconds+=step;
    if(this.activeAction==='eat'&&this.professor==='teaching'){
      this.foodProgress=Math.min(FOOD_SECONDS,this.foodProgress+step);
      if(this.foodProgress>=FOOD_SECONDS-EPSILON){const food=this.currentFood;this.foodsEaten++;this.foodCounts[food]++;this.stamina=Math.min(100,this.stamina+FOOD_RESTORE[food]);this.currentFood=FOODS[Math.floor(this.random()*FOODS.length)];this.foodProgress=0;this.activeAction=null;this.pendingEvents.push({type:'food-complete',key:food})}
    }
    if(this.energy<EPSILON)this.energy=0;
    if(this.stamina<EPSILON)this.stamina=0;
    this.syncVitalLocks();
    this.elapsed = Math.min(CLASSROOM_SECONDS, this.elapsed + step);
    this.safetyRemaining = Math.max(0, this.safetyRemaining - step);
    if (this.decision && this.professor === 'question') this.decision.remaining = Math.max(0, this.decision.remaining - step);
    if (this.feedbackRemaining > 0) this.feedbackRemaining = Math.max(0, this.feedbackRemaining - step);
  }

  private processBoundaries(): void {
    if(this.energy<=EPSILON&&this.stamina<=EPSILON){this.lose('exhausted');return;}
    if (this.elapsed >= CLASSROOM_SECONDS - EPSILON) { this.win(); return; }
    if (this.suspicion >= 100) { this.callOnStudent(); return; }
    if (this.professor === 'question' && this.decision && this.decision.remaining <= EPSILON) {
      const roundId = this.decision.id;
      this.decision = null;
      this.professor = 'feedback';
      this.activeAction = null;
      this.stats.missedChoices += 1;
      this.pendingEvents.push({type:'missed',roundId,en:'The professor is waiting for you.',zh:'教授正在等你。'});
      this.callOnStudent();
    } else if (this.professor === 'feedback' && this.feedbackRemaining <= EPSILON) {
      this.professor = 'teaching';
      this.activeAction = null;
      this.feedback = null;
      this.pendingEvents.push({ type: 'lecture', key: 'teaching' });
    } else if (this.professor === 'looking' && this.professorRemaining <= EPSILON) {
      this.openQuestion();
    } else if (this.professor === 'teaching') {
      if (this.feedbackRemaining <= EPSILON) this.feedback = null;
      const at = QUESTION_TIMES[this.nextQuestion];
      if (at !== undefined && this.elapsed >= at - this.lookingSeconds - EPSILON) {
        this.professor = 'looking';
        this.setFeedback('The professor turns toward the class.', '教授转过身来。', this.lookingSeconds);
        this.pendingEvents.push({ type: 'warning', roundId: `question-${this.nextQuestion + 1}`, en: this.feedback!.en, zh: this.feedback!.zh });
      }
    }
    if (this.suspicion >= 100) this.callOnStudent();
  }

  private openQuestion(): void {
    const round = this.nextQuestion;
    this.nextQuestion += 1;
    if(this.activeAction==='sleep'||this.activeAction==='eat'){
      const action=this.activeAction;this.professor='question';this.decision=null;
      this.pendingEvents.push({type:action==='sleep'?'caught-sleep':'caught-eat',roundId:`question-${round+1}`,action,en:'The professor noticed.',zh:'教授看过来了。'});
      this.lose(action==='sleep'?'caught-sleep':'caught-eat');return;
    }
    const safeActions=this.shuffled(ACTION_IDS).slice(0,3);
    const reductions=this.shuffled([1/6,1/8,1/10]);
    const increases=this.shuffled([100,50,100/3]);
    const options:DecisionOption[]=ACTION_IDS.map(action=>{
      if(safeActions.includes(action)){const reduction=reductions.pop()!;return{action,reduction,delta:-this.suspicion*reduction}}
      const n=increases.pop()!;return{action,increase:n===100?'max':n,delta:n};
    });
    this.professor='question';this.feedback=null;this.feedbackRemaining=0;
    this.decision={id:`question-${round+1}`,remaining:this.decisionSeconds,options,prompt:{...PROMPTS[round]},npcActions:this.shuffled(safeActions)};
    this.activeAction=null;this.stats.questions++;
    this.pendingEvents.push({type:'question',roundId:this.decision.id,en:this.decision.prompt.en,zh:this.decision.prompt.zh});
  }

  private choose(action: ChoiceActionId): boolean {
    const round = this.decision;
    const option = round?.options.find(item => item.action === action);
    if (!round || !option || round.remaining <= EPSILON || this.blockedActions.includes(action)) return false;
    // Consume first: re-entrant clicks and held keys cannot claim a second effect.
    this.decision = null;
    this.professor = 'feedback';
    this.activeAction = action;
    this.stats.actionCounts[action] += 1;
    if(option.reduction!==undefined)this.stats.correctChoices+=1;
    else this.stats.wrongChoices += 1;
    const effect=option.reduction!==undefined?-this.suspicion*option.reduction:option.increase==='max'?100-this.suspicion:Number(option.increase);
    const applied=this.changeSuspicion(effect);
    const result = option.reduction!==undefined ? { en: 'Convincing response', zh: '反应自然' } : { en: 'That drew attention', zh: '引来了注意' };
    // Report the assigned effect, even when the floor or protection limits its application.
    const protectedText = option.delta > 0 && applied === 0 ? { en: ' Protection blocked the increase.', zh: '保护挡住了这次增长。' } : { en: '', zh: '' };
    this.setFeedback(`${result.en}: ${signed(Math.round(applied*10)/10)} suspicion.${protectedText.en}`, `${result.zh}：怀疑 ${signed(Math.round(applied*10)/10)}。${protectedText.zh}`);
    this.pendingEvents.push({ type: 'choice', roundId: round.id, action, delta: option.delta, correct:option.reduction!==undefined, en: this.feedback!.en, zh: this.feedback!.zh });
    if (this.suspicion >= 80 && this.suspicion < 100) this.recordCloseCall(this.nextQuestion - 1);
    if (this.suspicion >= 100) this.callOnStudent();
    return true;
  }

  private changeSuspicion(delta: number): number {
    if (delta > 0 && this.safetyRemaining > EPSILON) return 0;
    const before = this.suspicion;
    this.suspicion = clamp(this.suspicion + delta, 0, 100);
    this.stats.maxSuspicion = Math.max(this.stats.maxSuspicion, this.suspicion);
    return this.suspicion - before;
  }

  private recordCloseCall(round: number): void {
    if (this.closeCallRounds.has(round)) return;
    this.closeCallRounds.add(round);
    this.stats.closeCalls += 1;
  }

  private syncVitalLocks():void{
    const count=vitalLockCount(this.energy,this.stamina);
    if(count){if(!this.lockOrder.length)this.lockOrder=this.shuffled(ACTION_IDS);this.blockedActions=this.lockOrder.slice(0,count)}
    else{this.blockedActions=[];this.lockOrder=[]}
  }

  private callOnStudent(): void {
    if (this.mode !== 'playing') return;
    if (this.elapsed >= CLASSROOM_SECONDS - EPSILON) { this.win(); return; }
    this.timesPicked += 1;
    this.stats.maxSuspicion = Math.max(this.stats.maxSuspicion, this.suspicion);
    this.pendingEvents.push({ type: 'called', key: 'threshold', en: 'You have been called on. Answer the marketing question to continue.', zh: '你被点名了。答对营销题即可继续。' });
    if (!this.emergencySaveAvailable) { this.lose('called-again'); return; }
    this.rescuesUsed += 1;
    // Each classroom attempt draws without replacement; retries get a fresh model.
    const remainingQuizzes = QUIZZES.filter(quiz => !this.askedQuizIds.has(quiz.id));
    const original = remainingQuizzes[Math.floor(this.random() * remainingQuizzes.length)];
    this.askedQuizIds.add(original.id);
    this.quiz = { ...original, question: { ...original.question }, choices: this.shuffled(original.choices.map(choice => ({ id: choice.id, text: { ...choice.text } }))) };
    this.quizRemaining = 8;
    this.mode = 'quiz';
    // Professor, decision, action, energy and class clocks remain untouched until answered.
  }

  private setFeedback(en: string, zh: string, duration = FEEDBACK_SECONDS): void {
    this.feedback = { en, zh };
    this.feedbackRemaining = duration;
  }

  private win(): void {
    if (this.mode === 'won' || this.mode === 'lost') return;
    this.elapsed = CLASSROOM_SECONDS;
    this.mode = 'won';
    this.activeAction = null;
    this.decision = null;
    this.feedback = { en: 'Class dismissed!', zh: '下课了！' };
    this.pendingEvents.push({ type: 'won', en: this.feedback.en, zh: this.feedback.zh });
  }

  private lose(reason: string): void {
    if (this.mode === 'won' || this.mode === 'lost') return;
    this.mode = 'lost';
    this.stats.lossReason = reason;
    this.activeAction = null;
    this.pendingEvents.push({ type: 'lost', key: reason, en: reason==='exhausted'?'Too drained to make it through class.':'The professor is waiting for your answer.', zh: reason==='exhausted'?'精力和体力耗尽，撑不住了。':'教授正在等你回答。' });
  }
}

function signed(value: number): string { return `${value >= 0 ? '+' : '−'}${Math.abs(value)}`; }

export interface ScoreRunInput {
  success: boolean;
  survivalTime: number;
  timesPicked: number;
  energy: number;
  retries: number;
  runnerHits: number;
  trainRemaining: number;
  checkinRemaining: number;
  classroomStats?: Partial<ClassroomStats>;
  correctChoices?: number;
  wrongChoices?: number;
  missedChoices?: number;
  questions?: number;
  closeCalls?: number;
  maxSuspicion?: number;
  rescued?: boolean;
}
export interface ScoreBreakdown {
  id: string;
  label: Bilingual;
  points: number;
  max: number;
}
export interface RunScore {
  stars: 1 | 2 | 3 | 4 | 5;
  score: number;
  title: Bilingual;
  titleId: EarnedTitleId;
  breakdown: ScoreBreakdown[];
}

/** Energy leads the grade; full credit in arrival needs 15 train / 30 check-in seconds. */
export function scoreRun(input: ScoreRunInput): RunScore {
  const finite = (value: number | undefined, fallback = 0): number => Number.isFinite(value) ? value! : fallback;
  const energy = clamp(finite(input.energy), 0, 100);
  const survived = clamp(finite(input.survivalTime), 0, CLASSROOM_SECONDS);
  const correct = Math.max(0, finite(input.correctChoices ?? input.classroomStats?.correctChoices));
  const wrong = Math.max(0, finite(input.wrongChoices ?? input.classroomStats?.wrongChoices));
  const missed = Math.max(0, finite(input.missedChoices ?? input.classroomStats?.missedChoices));
  const questions = Math.max(QUESTION_TIMES.length, finite(input.questions ?? input.classroomStats?.questions), correct + wrong + missed);
  const round = (value: number): number => Math.round(value * 10) / 10;
  const breakdown: ScoreBreakdown[] = [
    { id: 'energy', label: { en: 'Energy restored', zh: '恢复电量' }, points: round(energy / 100 * 40), max: 40 },
    { id: 'survival', label: { en: 'Class time survived', zh: '坚持课堂时长' }, points: round(survived / CLASSROOM_SECONDS * 25), max: 25 },
    { id: 'responses', label: { en: 'Convincing responses', zh: '自然应对提问' }, points: round(clamp(correct / questions, 0, 1) * 15), max: 15 },
    { id: 'arrival', label: { en: 'Arrival time saved', zh: '到达剩余时间' }, points: round(clamp(finite(input.trainRemaining) / 15, 0, 1) * 5 + clamp(finite(input.checkinRemaining) / 30, 0, 1) * 5), max: 10 },
    { id: 'clean-run', label: { en: 'Clear run and retries', zh: '避障与重试' }, points: round(Math.max(0, 5 - Math.max(0, finite(input.runnerHits)) * 1.25) + Math.max(0, 5 - Math.max(0, finite(input.retries)) * 1.5)), max: 10 },
  ];
  const score = Math.round(clamp(breakdown.reduce((sum, item) => sum + item.points, 0), 0, 100));
  let stars: RunScore['stars'] = score >= 90 ? 5 : score >= 75 ? 4 : score >= 55 ? 3 : score >= 35 ? 2 : 1;
  const fiveStarEligible = input.success && energy >= 100 && survived >= CLASSROOM_SECONDS && input.timesPicked === 0 && score >= 90;
  if (!fiveStarEligible && stars === 5) stars = 4;
  if (!input.success && stars > 3) stars = 3;
  const titleId=earnedTitleId(energy),title=EARNED_TITLES[titleId];
  return { stars, score, title, titleId, breakdown };
}

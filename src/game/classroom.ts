/** Pure classroom simulation. All clocks use active seconds, never wall time. */
export type ActionId = 'notes' | 'water' | 'thinking' | 'laptop' | 'book' | 'eye';
export type ProfessorState = 'teaching' | 'looking' | 'eye' | 'calling';
export type ClassroomMode = 'playing' | 'quiz' | 'won' | 'lost';
export interface Bilingual { en: string; zh: string }
export interface Quiz {
  id: string;
  question: Bilingual;
  choices: Array<{ id: string; text: Bilingual }>;
  correctId: string;
}
export interface ActionDefinition {
  id: ActionId;
  key: string;
  en: string;
  zh: string;
  cooldown: number;
  duration: number | null;
  description: Bilingual;
}
export interface ClassroomEvent { type: string; key?: string; en?: string; zh?: string }

const ACTION_IDS: ActionId[] = ['notes', 'water', 'thinking', 'laptop', 'book', 'eye'];
const EPSILON = 1e-8;
const MAX_STEP = 0.02;

export const ACTIONS: Record<ActionId, ActionDefinition> = {
  notes: { id: 'notes', key: '1', en: 'Take Notes', zh: '记笔记', cooldown: 0, duration: null,
    description: { en: '−4/sec. More than 4 seconds in the last 8: +6/sec.', zh: '每秒 −4；过去 8 秒内累计超过 4 秒后，每秒 +6。' } },
  water: { id: 'water', key: '2', en: 'Drink Water', zh: '喝水', cooldown: 10, duration: 1.5,
    description: { en: 'Block professor risk for 1.5 sec; finish for −6. Cooldown 10 sec.', zh: '1.5 秒内暂停教授正向增长；完成 −6，冷却 10 秒。' } },
  thinking: { id: 'thinking', key: '3', en: 'Deep Thinking', zh: '深度思考', cooldown: 6, duration: null,
    description: { en: 'Start −6, then −2/sec for 2 sec. After that: +4/sec. Cooldown 6 sec.', zh: '开始 −6，前 2 秒每秒 −2；之后每秒 +4。冷却 6 秒。' } },
  laptop: { id: 'laptop', key: '4', en: 'Type on Laptop', zh: '电脑打字', cooldown: 0, duration: null,
    description: { en: '−3/sec. More than 4 seconds in the last 8: +6/sec.', zh: '每秒 −3；过去 8 秒内累计超过 4 秒后，每秒 +6。' } },
  book: { id: 'book', key: '5', en: 'Flip Textbook', zh: '翻课本', cooldown: 4, duration: 0.8,
    description: { en: 'Finish 0.8 sec for −8. Cancelling gives no benefit. Cooldown 4 sec.', zh: '坚持 0.8 秒后 −8；取消无收益。冷却 4 秒。' } },
  eye: { id: 'eye', key: '6', en: 'Make Eye Contact', zh: '眼神交流', cooldown: 8, duration: 0.8,
    description: { en: 'Risky! Finish: 70% −12, 30% +18. Cooldown 8 sec.', zh: '有风险！完成后 70% −12、30% +18。冷却 8 秒。' } },
};

export const QUIZZES: Quiz[] = [
  { id: 'four-ps', question: { en: 'Which belongs to the 4 Ps of marketing?', zh: '哪一个属于营销的 4P？' }, correctId: 'price', choices: [
    { id: 'price', text: { en: 'Price', zh: '价格' } }, { id: 'panic', text: { en: 'Panic', zh: '恐慌' } },
    { id: 'powerpoint', text: { en: 'PowerPoint', zh: '幻灯片' } }, { id: 'procrastination', text: { en: 'Procrastination', zh: '拖延' } },
  ] },
  { id: 'crm', question: { en: 'What does CRM stand for?', zh: 'CRM 代表什么？' }, correctId: 'relationship', choices: [
    { id: 'relationship', text: { en: 'Customer Relationship Management', zh: '客户关系管理' } },
    { id: 'coffee', text: { en: 'Coffee Refill Machine', zh: '咖啡续杯机' } },
    { id: 'classroom', text: { en: 'Classroom Risk Management', zh: '课堂风险管理' } },
    { id: 'revenue', text: { en: 'Customer Revenue Multiplier', zh: '客户收入倍增器' } },
  ] },
  { id: 'segmentation', question: { en: 'What is market segmentation?', zh: '什么是市场细分？' }, correctId: 'groups', choices: [
    { id: 'groups', text: { en: 'Divide consumers into meaningful groups', zh: '将消费者分成有意义的群组' } },
    { id: 'slides', text: { en: 'Divide slides into four sections', zh: '把幻灯片分成四部分' } },
    { id: 'everyone', text: { en: 'Sell the same way to everyone', zh: '用同样方式向所有人销售' } },
    { id: 'prices', text: { en: 'Raise every price', zh: '提高所有价格' } },
  ] },
  { id: 'target-market', question: { en: 'What is a target market?', zh: '什么是目标市场？' }, correctId: 'chosen', choices: [
    { id: 'chosen', text: { en: 'The chosen customer group', zh: '选定的客户群体' } },
    { id: 'largest', text: { en: 'The largest shopping mall', zh: '最大的购物中心' } },
    { id: 'exam', text: { en: 'The next exam topic', zh: '下次考试的主题' } },
    { id: 'competitors', text: { en: 'Every competitor', zh: '所有竞争者' } },
  ] },
  { id: 'research', question: { en: 'Which is a useful market research method?', zh: '哪一种是有用的市场研究方法？' }, correctId: 'survey', choices: [
    { id: 'survey', text: { en: 'Survey customers', zh: '调查客户' } },
    { id: 'guess', text: { en: 'Guess confidently', zh: '自信地猜测' } },
    { id: 'sleep', text: { en: 'Sleep on the spreadsheet', zh: '趴在电子表格上睡觉' } },
    { id: 'ignore', text: { en: 'Ignore all feedback', zh: '忽略全部反馈' } },
  ] },
  { id: 'price', question: { en: 'In marketing, what does price describe?', zh: '营销中的价格指什么？' }, correctId: 'pay', choices: [
    { id: 'pay', text: { en: 'What customers pay', zh: '客户支付的金额' } },
    { id: 'logo', text: { en: 'The colour of a logo', zh: '标志的颜色' } },
    { id: 'lecture', text: { en: 'The length of a lecture', zh: '讲课的时长' } },
    { id: 'likes', text: { en: 'The number of likes', zh: '点赞数量' } },
  ] },
  { id: 'word-of-mouth', question: { en: 'Which is word of mouth?', zh: '哪一种是口碑传播？' }, correctId: 'friend', choices: [
    { id: 'friend', text: { en: 'A friend recommends a brand', zh: '朋友推荐一个品牌' } },
    { id: 'billboard', text: { en: 'A paid billboard', zh: '付费广告牌' } },
    { id: 'silence', text: { en: 'Awkward silence', zh: '尴尬的沉默' } },
    { id: 'font', text: { en: 'A larger font', zh: '更大的字体' } },
  ] },
  { id: 'complaint', question: { en: 'What should you do first with a customer complaint?', zh: '处理客户投诉，首先应该做什么？' }, correctId: 'understand', choices: [
    { id: 'understand', text: { en: 'Understand the problem', zh: '了解问题' } },
    { id: 'blame', text: { en: 'Blame the customer', zh: '责怪客户' } },
    { id: 'delete', text: { en: 'Delete the message', zh: '删除消息' } },
    { id: 'panic', text: { en: 'Panic immediately', zh: '立即恐慌' } },
  ] },
  { id: 'positioning', question: { en: 'What does brand positioning aim to create?', zh: '品牌定位希望建立什么？' }, correctId: 'mind', choices: [
    { id: 'mind', text: { en: 'A distinct place in customers’ minds', zh: '在客户心中形成独特印象' } },
    { id: 'shelf', text: { en: 'An exact shelf number', zh: '一个精确的货架编号' } },
    { id: 'logo', text: { en: 'A larger logo on every slide', zh: '每页都放更大的标志' } },
    { id: 'same', text: { en: 'The same image as every rival', zh: '与所有对手完全相同的形象' } },
  ] },
  { id: 'value-proposition', question: { en: 'What should a value proposition explain?', zh: '价值主张应该说明什么？' }, correctId: 'reason', choices: [
    { id: 'reason', text: { en: 'Why customers should choose the offer', zh: '客户为什么应该选择这项产品或服务' } },
    { id: 'office', text: { en: 'How many chairs the office has', zh: '办公室有多少张椅子' } },
    { id: 'font', text: { en: 'Which font the team prefers', zh: '团队更喜欢哪种字体' } },
    { id: 'guess', text: { en: 'What competitors might have for lunch', zh: '竞争对手午饭可能吃什么' } },
  ] },
  { id: 'place-distribution', question: { en: 'In the 4 Ps, what does “place” mainly concern?', zh: '4P 中的“渠道”主要关注什么？' }, correctId: 'access', choices: [
    { id: 'access', text: { en: 'How customers access and buy the offer', zh: '客户如何接触并购买产品或服务' } },
    { id: 'colour', text: { en: 'The product’s colour palette', zh: '产品的配色方案' } },
    { id: 'salary', text: { en: 'The manager’s salary', zh: '经理的工资' } },
    { id: 'mood', text: { en: 'The presenter’s mood', zh: '演讲者的心情' } },
  ] },
  { id: 'promotion-purpose', question: { en: 'What is a main purpose of marketing promotion?', zh: '营销推广的一项主要目的是什么？' }, correctId: 'communicate', choices: [
    { id: 'communicate', text: { en: 'Communicate value to the target audience', zh: '向目标受众传达价值' } },
    { id: 'hide', text: { en: 'Hide useful product information', zh: '隐藏有用的产品信息' } },
    { id: 'replace', text: { en: 'Replace every customer with a spreadsheet', zh: '把每位客户都换成电子表格' } },
    { id: 'stock', text: { en: 'Count warehouse boxes only', zh: '只统计仓库箱子的数量' } },
  ] },
  { id: 'primary-data', question: { en: 'Which is primary research data?', zh: '哪一种属于一手研究数据？' }, correctId: 'new', choices: [
    { id: 'new', text: { en: 'New customer interviews for this study', zh: '为本次研究新开展的客户访谈' } },
    { id: 'report', text: { en: 'A published industry report', zh: '已经出版的行业报告' } },
    { id: 'table', text: { en: 'An existing government statistics table', zh: '现有的政府统计表' } },
    { id: 'article', text: { en: 'A newspaper article from last year', zh: '去年的一篇报纸文章' } },
  ] },
  { id: 'brand-awareness', question: { en: 'What does brand awareness describe?', zh: '品牌知名度描述什么？' }, correctId: 'recognise', choices: [
    { id: 'recognise', text: { en: 'Whether people recognise or recall a brand', zh: '人们是否能识别或想起品牌' } },
    { id: 'weight', text: { en: 'How much the product weighs', zh: '产品有多重' } },
    { id: 'staff', text: { en: 'How many staff attend meetings', zh: '有多少员工参加会议' } },
    { id: 'size', text: { en: 'The logo’s file size', zh: '标志文件有多大' } },
  ] },
  { id: 'customer-retention', question: { en: 'What does customer retention focus on?', zh: '客户留存重点关注什么？' }, correctId: 'existing', choices: [
    { id: 'existing', text: { en: 'Keeping existing customers over time', zh: '让现有客户持续留下来' } },
    { id: 'new-only', text: { en: 'Attracting only first-time buyers', zh: '只吸引首次购买者' } },
    { id: 'ignore', text: { en: 'Ignoring repeat customers', zh: '忽略回头客' } },
    { id: 'stock', text: { en: 'Keeping all stock forever', zh: '永远保留全部库存' } },
  ] },
  { id: 'conversion-rate', question: { en: 'A website’s conversion rate measures what?', zh: '网站转化率衡量什么？' }, correctId: 'action', choices: [
    { id: 'action', text: { en: 'The share of visitors taking a desired action', zh: '访客中完成预期行动的比例' } },
    { id: 'likes', text: { en: 'The total number of social-media likes', zh: '社交媒体点赞总数' } },
    { id: 'pages', text: { en: 'The number of pages in the site menu', zh: '网站菜单中的页面数量' } },
    { id: 'speed', text: { en: 'How fast the presenter speaks', zh: '演讲者说话有多快' } },
  ] },
  { id: 'market-share', question: { en: 'What does a company’s sales market share compare?', zh: '一家公司的销售市场份额比较什么？' }, correctId: 'sales', choices: [
    { id: 'sales', text: { en: 'Its sales with total sales in that market', zh: '本公司销售额与该市场总销售额' } },
    { id: 'desks', text: { en: 'Its desks with the building’s desks', zh: '公司桌数与整栋楼的桌数' } },
    { id: 'slides', text: { en: 'Its slides with the class total', zh: '本组幻灯片数与全班总页数' } },
    { id: 'budget', text: { en: 'Its advertising budget with its own rent', zh: '广告预算与本公司的租金' } },
  ] },
  { id: 'service-intangibility', question: { en: 'What does service intangibility mean?', zh: '服务的无形性是什么意思？' }, correctId: 'touch', choices: [
    { id: 'touch', text: { en: 'A service cannot be physically touched', zh: '服务本身无法像实物一样触摸' } },
    { id: 'free', text: { en: 'Every service must be free', zh: '每项服务都必须免费' } },
    { id: 'same', text: { en: 'Every service encounter is identical', zh: '每次服务体验都完全相同' } },
    { id: 'store', text: { en: 'Services can always be stored for later', zh: '服务总能储存到以后再用' } },
  ] },
];

/** Positive discrete changes cannot kill or lower an already-high value. */
export function applySuspicionChange(current: number, delta: number, discrete = false): number {
  if (!Number.isFinite(delta)) return current;
  if (discrete && delta > 0) return Math.max(current, Math.min(95, current + delta));
  return Math.max(0, Math.min(100, current + delta));
}

type EventId = 'awkward-silence' | 'smart-student' | 'friendship-betrayal' | 'name-forgotten' | 'empty-bottle' | 'laptop-update' | 'follow-up-question';
interface EventDefinition extends Bilingual { id: EventId; duration: number; adverse: boolean }
export const RANDOM_EVENTS: EventDefinition[] = [
  { id: 'awkward-silence', duration: 4, adverse: true, en: 'Awkward Silence — professor risk +2/sec for 4 sec.', zh: '尴尬的沉默——4 秒内教授正向增长每秒 +2。' },
  { id: 'smart-student', duration: 3, adverse: false, en: 'Smart Student — someone else answers. Safe for 3 sec.', zh: '学霸出手——有人替你回答，安全 3 秒。' },
  { id: 'friendship-betrayal', duration: 2.5, adverse: true, en: 'Friendship Betrayal — “They know this one!” +12 suspicion.', zh: '友情背叛——“这题他会！”怀疑 +12。' },
  { id: 'name-forgotten', duration: 3, adverse: false, en: 'Name Forgotten — the professor loses their train of thought. Safe for 3 sec.', zh: '忘记名字——教授一时卡壳，安全 3 秒。' },
  { id: 'empty-bottle', duration: 5, adverse: true, en: 'Empty Bottle — no new drinks for 5 sec.', zh: '空水瓶——5 秒内不能开始喝水。' },
  { id: 'laptop-update', duration: 4, adverse: true, en: 'Laptop Update — typing unavailable for 4 sec.', zh: '电脑更新——4 秒内不能打字。' },
  { id: 'follow-up-question', duration: 3, adverse: true, en: 'Follow-up Question — looking-around risk +2/sec for 3 sec.', zh: '追加问题——3 秒内巡视正向增长每秒 +2。' },
];

type HistorySegment = { start: number; end: number };
const actionNumbers = (): Record<ActionId, number> => ({ notes: 0, water: 0, thinking: 0, laptop: 0, book: 0, eye: 0 });

export class ClassroomModel {
  elapsed = 0;
  suspicion = 20;
  mode: ClassroomMode = 'playing';
  activeAction: ActionId | null = null;
  actionElapsed = 0;
  professor: ProfessorState = 'teaching';
  professorRemaining: number;
  warningRemaining = 0;
  cooldowns = actionNumbers();
  disabled = actionNumbers();
  fatigue = { notes: 0, laptop: 0 };
  timesPicked = 0;
  emergencySaveAvailable = true;
  quizRemaining = 0;
  quizElapsed = 0;
  quiz: Quiz | null = null;
  safetyRemaining = 0;
  event: { id: string; remaining: number; en: string; zh: string } | null = null;
  notice: Bilingual | null = null;
  stats = {
    closeCalls: 0,
    actionCounts: actionNumbers(),
    actionTimes: actionNumbers(),
    wasRescued: false,
    maxSuspicion: 20,
    lossReason: null as string | null,
  };

  private randomState: number;
  private history: Record<'notes' | 'laptop', HistorySegment[]> = { notes: [], laptop: [] };
  private eventPlans: Array<{ at: number; definition: EventDefinition }> = [];
  private nextEvent = 0;
  private lastEventAt = -Infinity;
  private lastQuestionShown = false;
  private noticeRemaining = 0;
  private pendingEvents: ClassroomEvent[] = [];
  private protectedDiscreteKeys = new Set<string>();
  private actionSerial = 0;

  constructor(seed = Date.now()) {
    this.randomState = Number.isFinite(seed) ? seed >>> 0 : 0;
    this.professorRemaining = this.teachingDuration();
    let previousAdverse = false;
    for (const start of [10, 26, 42]) {
      const at = start + this.random() * 4;
      const candidates: EventDefinition[] = previousAdverse ? RANDOM_EVENTS.filter(item => !item.adverse) : RANDOM_EVENTS;
      const definition: EventDefinition = candidates[Math.floor(this.random() * candidates.length)];
      this.eventPlans.push({ at, definition });
      previousAdverse = definition.adverse;
    }
  }

  get remaining(): number { return Math.max(0, 60 - this.elapsed); }

  selectAction(action: ActionId): boolean {
    if (this.mode !== 'playing' || this.elapsed >= 60 || !ACTIONS[action]) return false;
    // Cancellation is always allowed and never grants another activation benefit.
    if (this.activeAction === action) {
      this.cancelAction();
      this.setNotice('Back to ordinary sitting.', '恢复普通坐姿。');
      return true;
    }
    if (this.disabled[action] > EPSILON || this.cooldowns[action] > EPSILON) {
      this.setNotice(this.disabled[action] > EPSILON ? 'Temporarily unavailable.' : 'Still cooling down.', this.disabled[action] > EPSILON ? '暂时不可用。' : '仍在冷却中。');
      return false;
    }
    this.activeAction = action;
    this.actionElapsed = 0;
    this.actionSerial += 1;
    this.cooldowns[action] = ACTIONS[action].cooldown;
    this.stats.actionCounts[action] += 1;
    if (action === 'thinking') this.changeSuspicion(-6);
    this.pendingEvents.push({ type: 'action', key: action, en: ACTIONS[action].en, zh: ACTIONS[action].zh });
    return true;
  }

  tick(dtSeconds: number): void {
    if (!Number.isFinite(dtSeconds) || dtSeconds <= 0 || this.mode === 'won' || this.mode === 'lost') return;
    if (this.mode === 'quiz') {
      const spent = Math.min(dtSeconds, this.quizRemaining);
      this.quizRemaining = Math.max(0, this.quizRemaining - spent);
      this.quizElapsed += spent;
      if (this.quizRemaining <= EPSILON) this.lose('quiz-timeout');
      return;
    }
    if (this.elapsed >= 60 - EPSILON) { this.win(); return; }
    if (this.suspicion >= 100) { this.callOnStudent(); return; }

    let unspent = dtSeconds;
    while (unspent > EPSILON && this.mode === 'playing') {
      this.processBoundaries();
      let step = Math.min(MAX_STEP, unspent, 60 - this.elapsed, this.professorRemaining);
      if (this.warningRemaining > EPSILON) step = Math.min(step, this.warningRemaining);
      if (this.safetyRemaining > EPSILON) step = Math.min(step, this.safetyRemaining);
      if (this.event && this.event.remaining > EPSILON) step = Math.min(step, this.event.remaining);
      const nextPlan = this.eventPlans[this.nextEvent];
      if (nextPlan && nextPlan.at > this.elapsed + EPSILON) step = Math.min(step, nextPlan.at - this.elapsed);
      if (!this.lastQuestionShown && this.elapsed < 52 - EPSILON) step = Math.min(step, 52 - this.elapsed);
      if (this.activeAction) {
        const duration = ACTIONS[this.activeAction].duration;
        if (duration !== null) step = Math.min(step, duration - this.actionElapsed);
        if (this.activeAction === 'thinking' && this.actionElapsed < 2 - EPSILON) step = Math.min(step, 2 - this.actionElapsed);
      }
      // History changes slope when an old action segment leaves the 8-second window.
      for (const action of ['notes', 'laptop'] as const) {
        for (const segment of this.history[action]) {
          for (const edge of [segment.start + 8, segment.end + 8]) {
            if (edge > this.elapsed + EPSILON) step = Math.min(step, edge - this.elapsed);
          }
        }
      }
      if (step <= EPSILON) step = Math.min(MAX_STEP, unspent, 60 - this.elapsed);
      this.advancePlaying(step);
      unspent -= step;
      // Class dismissal wins a simultaneous threshold crossing or action completion.
      if (this.elapsed >= 60 - EPSILON) { this.win(); return; }
      this.completeActionIfReady();
      if (this.suspicion >= 100) { this.callOnStudent(); return; }
      this.processBoundaries();
      if (this.suspicion >= 100) { this.callOnStudent(); return; }
      // A newly-opened rescue receives a full 8 seconds on its next tick.
    }
  }

  answer(optionId: string): boolean {
    if (this.mode !== 'quiz' || !this.quiz || !this.quiz.choices.some(choice => choice.id === optionId)) return false;
    if (optionId !== this.quiz.correctId) { this.lose('wrong-answer'); return true; }
    this.mode = 'playing';
    this.changeSuspicion(25 - this.suspicion);
    this.quizRemaining = 0;
    this.stats.wasRescued = true;
    this.professor = 'teaching';
    this.professorRemaining = this.teachingDuration();
    this.warningRemaining = 0;
    this.safetyRemaining = 2;
    this.cancelAction();
    this.setNotice('Good answer. You are safe for 2 seconds.', '答对了。获得 2 秒安全缓冲。', 2);
    this.pendingEvents.push({ type: 'quiz-correct', en: 'Anyone else?', zh: '还有其他人吗？' });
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

  private teachingDuration(): number {
    if (this.elapsed < 20) return 4 + this.random();
    if (this.elapsed < 45) return 3.5 + this.random();
    return 3 + this.random() * 0.5;
  }

  private positivesFrozen(): boolean {
    return this.warningRemaining > EPSILON || this.safetyRemaining > EPSILON ||
      this.event?.id === 'smart-student' || this.event?.id === 'name-forgotten';
  }

  private advancePlaying(step: number): void {
    const action = this.activeAction;
    const from = this.elapsed;
    let professorRate: number = ({ teaching: -1.5, looking: 3, eye: 8, calling: 12 } as const)[this.professor];
    if (professorRate > 0) {
      if (this.event?.id === 'awkward-silence') professorRate += 2;
      if (this.event?.id === 'follow-up-question' && this.professor === 'looking') professorRate += 2;
      if (this.elapsed >= 52 - EPSILON) professorRate *= 1.25;
      if (action === 'water') professorRate = 0;
    }
    let negative = Math.min(0, professorRate) * step;
    let positive = Math.max(0, professorRate) * step;
    if (action === 'notes' || action === 'laptop') {
      const start = this.fatigue[action];
      const end = this.fatigueAt(action, from + step, { start: from, end: from + step });
      const beneficial = start > 4 + EPSILON ? 0 : end <= 4 + EPSILON ? step : step * Math.max(0, Math.min(1, (4 - start) / (end - start)));
      negative -= (action === 'notes' ? 4 : 3) * beneficial;
      positive += 6 * (step - beneficial);
    } else if (action === 'thinking') {
      if (this.actionElapsed < 2 - EPSILON) negative -= 2 * step;
      else positive += 4 * step;
    }
    this.changeSuspicion(negative + (this.positivesFrozen() ? 0 : positive));
    if (action) {
      this.stats.actionTimes[action] += step;
      this.actionElapsed += step;
      if (action === 'notes' || action === 'laptop') this.recordHistory(action, from, from + step);
    }
    this.elapsed = Math.min(60, this.elapsed + step);
    this.professorRemaining = Math.max(0, this.professorRemaining - step);
    this.warningRemaining = Math.max(0, this.warningRemaining - step);
    this.safetyRemaining = Math.max(0, this.safetyRemaining - step);
    for (const id of ACTION_IDS) {
      this.cooldowns[id] = Math.max(0, this.cooldowns[id] - step);
      this.disabled[id] = Math.max(0, this.disabled[id] - step);
    }
    if (this.event) this.event.remaining = Math.max(0, this.event.remaining - step);
    if (this.noticeRemaining > 0) {
      this.noticeRemaining = Math.max(0, this.noticeRemaining - step);
      if (this.noticeRemaining <= EPSILON) this.notice = null;
    }
    this.trimHistory();
  }

  private changeSuspicion(delta: number, discrete = false, key = ''): void {
    if (delta > 0 && this.positivesFrozen()) return;
    const wouldWarn = discrete && delta > 0 && this.suspicion + delta >= 95;
    this.suspicion = applySuspicionChange(this.suspicion, delta, discrete);
    this.stats.maxSuspicion = Math.max(this.stats.maxSuspicion, this.suspicion);
    if (wouldWarn && !this.protectedDiscreteKeys.has(key)) {
      this.protectedDiscreteKeys.add(key);
      this.startWarning();
    }
  }

  private recordHistory(action: 'notes' | 'laptop', start: number, end: number): void {
    const segments = this.history[action];
    const last = segments[segments.length - 1];
    if (last && Math.abs(last.end - start) < EPSILON) last.end = end;
    else segments.push({ start, end });
  }

  private fatigueAt(action: 'notes' | 'laptop', at: number, extra?: HistorySegment): number {
    const cutoff = at - 8;
    let total = 0;
    for (const segment of this.history[action]) total += Math.max(0, Math.min(at, segment.end) - Math.max(cutoff, segment.start));
    if (extra) total += Math.max(0, Math.min(at, extra.end) - Math.max(cutoff, extra.start));
    return Math.min(8, total);
  }

  private trimHistory(): void {
    const cutoff = this.elapsed - 8;
    for (const action of ['notes', 'laptop'] as const) {
      const segments = this.history[action];
      while (segments[0] && segments[0].end <= cutoff + EPSILON) segments.shift();
      if (segments[0] && segments[0].start < cutoff) segments[0].start = cutoff;
      this.fatigue[action] = this.fatigueAt(action, this.elapsed);
    }
  }

  private cancelAction(): void { this.activeAction = null; this.actionElapsed = 0; }

  private completeActionIfReady(): void {
    const action = this.activeAction;
    if (!action) return;
    const duration = ACTIONS[action].duration;
    if (duration === null || this.actionElapsed < duration - EPSILON) return;
    this.cancelAction();
    if (action === 'water') this.changeSuspicion(-6);
    else if (action === 'book') this.changeSuspicion(-8);
    else if (action === 'eye') {
      const success = this.random() < 0.7;
      this.changeSuspicion(success ? -12 : 18, !success, `eye-${this.actionSerial}`);
      this.setNotice(success ? 'A convincing nod. −12 suspicion.' : 'Too much eye contact! +18 suspicion.', success ? '点头很有说服力。怀疑 −12。' : '眼神过于积极！怀疑 +18。');
    }
    this.pendingEvents.push({ type: 'action-complete', key: action });
  }

  private processBoundaries(): void {
    if (this.event && this.event.remaining <= EPSILON) this.event = null;
    if (this.professorRemaining <= EPSILON) this.nextProfessorState();
    const plan = this.eventPlans[this.nextEvent];
    if (plan && plan.at <= this.elapsed + EPSILON && !this.event && this.elapsed - this.lastEventAt >= 8 - EPSILON) {
      let definition = plan.definition;
      // Keep the promised event window without adding a new adverse effect to a warning.
      if (definition.adverse && (this.professor === 'calling' || this.positivesFrozen())) {
        const safe = RANDOM_EVENTS.filter(item => !item.adverse);
        definition = safe[Math.floor(this.random() * safe.length)];
      }
      this.nextEvent += 1;
      this.lastEventAt = this.elapsed;
      this.event = { id: definition.id, remaining: definition.duration, en: definition.en, zh: definition.zh };
      if (definition.id === 'friendship-betrayal') this.changeSuspicion(12, true, `event-${this.nextEvent}`);
      if (definition.id === 'empty-bottle') this.disabled.water = 5;
      if (definition.id === 'laptop-update') {
        this.disabled.laptop = 4;
        if (this.activeAction === 'laptop') this.cancelAction();
      }
      this.setNotice(definition.en, definition.zh, definition.duration);
      this.pendingEvents.push({ type: 'event', key: definition.id, en: definition.en, zh: definition.zh });
    }
    if (!this.lastQuestionShown && this.elapsed >= 52 - EPSILON) {
      this.lastQuestionShown = true;
      const text = { en: 'One Last Question — professor risk ×1.25 until dismissal.', zh: '最后一个问题——下课前教授正向增长 ×1.25。' };
      this.event = { id: 'last-question', remaining: Math.max(0, 60 - this.elapsed), ...text };
      this.setNotice(text.en, text.zh, 3);
      this.pendingEvents.push({ type: 'last-question', ...text });
    }
  }

  private nextProfessorState(): void {
    if (this.professor === 'teaching') {
      this.professor = 'looking';
      this.professorRemaining = this.elapsed < 20 ? 2 + this.random() * 0.35 : this.elapsed < 45 ? 2.3 + this.random() * 0.5 : 2.6 + this.random() * 0.4;
    } else if (this.professor === 'looking') {
      this.professor = 'eye';
      this.professorRemaining = 1.5 + this.random() * 0.5;
    } else if (this.professor === 'eye') {
      this.startWarning();
      return;
    } else {
      if (this.suspicion < 100) this.stats.closeCalls += 1;
      this.professor = 'teaching';
      this.professorRemaining = this.teachingDuration();
      this.warningRemaining = 0;
    }
    this.pendingEvents.push({ type: 'professor', key: this.professor });
  }

  private startWarning(): void {
    // A second effect in this same warning must not refill the protection timer.
    if (this.professor === 'calling') return;
    this.professor = 'calling';
    this.professorRemaining = 1.6;
    this.warningRemaining = 0.8;
    this.setNotice('You there! Act now — risk is frozen for 0.8 sec.', '那位同学！立即反应——正向增长暂停 0.8 秒。', 1.6);
    this.pendingEvents.push({ type: 'professor', key: 'calling', en: 'You there!', zh: '那位同学！' });
  }

  private callOnStudent(): void {
    if (this.mode !== 'playing') return;
    if (this.elapsed >= 60 - EPSILON) { this.win(); return; }
    this.timesPicked += 1;
    this.cancelAction();
    this.pendingEvents.push({ type: 'called', en: 'Can anyone answer this question?', zh: '谁能回答这个问题？' });
    if (!this.emergencySaveAvailable) { this.lose('called-again'); return; }
    this.emergencySaveAvailable = false;
    const original = QUIZZES[Math.floor(this.random() * QUIZZES.length)];
    const choices = original.choices.map(choice => ({ id: choice.id, text: { ...choice.text } }));
    for (let index = choices.length - 1; index > 0; index -= 1) {
      const other = Math.floor(this.random() * (index + 1));
      [choices[index], choices[other]] = [choices[other], choices[index]];
    }
    this.quiz = { ...original, question: { ...original.question }, choices };
    this.quizRemaining = 8;
    this.mode = 'quiz';
    this.setNotice('CALLED! One emergency save. Answer in 8 seconds.', '被点名！仅有一次自救，8 秒内作答。', 8);
  }

  private win(): void {
    this.elapsed = 60;
    this.mode = 'won';
    this.cancelAction();
    this.warningRemaining = 0;
    this.pendingEvents.push({ type: 'won', en: 'CLASS DISMISSED!', zh: '下课了！' });
  }

  private lose(reason: string): void {
    if (this.mode === 'lost' || this.mode === 'won') return;
    this.mode = 'lost';
    this.stats.lossReason = reason;
    this.cancelAction();
    this.pendingEvents.push({ type: 'lost', key: reason, en: 'The professor is waiting for your answer.', zh: '教授正在等你的回答。' });
  }

  private setNotice(en: string, zh: string, duration = 2): void {
    this.notice = { en, zh };
    this.noticeRemaining = duration;
  }
}

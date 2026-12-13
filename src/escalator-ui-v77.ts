import type {Localizer} from './i18n.ts';
import {assetUrl} from './asset-base-v91.ts';
import {FOOTBALL_SHOT_SECONDS,type FootballState,type PaletteState,type FootballDirection} from './game/escalator-games-v77.ts';

type StairLocalizer=Pick<Localizer,'pick'>;
type StairArt=(key:string,cls?:string,alt?:string)=>string;
export interface FootballActorArt77{shooterUrl?:string;keeperUrl?:string}
const footballActorArt=(art:FootballActorArt77={})=>({shooterUrl:assetUrl(art.shooterUrl||'/assets/v78/football-shooter.png'),keeperUrl:assetUrl(art.keeperUrl||'/assets/v78/football-keeper.png')});
const esc=(s:string)=>s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]!));
const clamp=(n:number,low=0,high=1)=>Math.max(low,Math.min(high,Number.isFinite(n)?n:low));
const laneX:Record<FootballDirection,number>={left:110,center:280,right:450};
const laneWords={left:{en:'Shoot left',zh:'射向左侧'},center:{en:'Shoot centre',zh:'射向中路'},right:{en:'Shoot right',zh:'射向右侧'}};
export const ESCALATOR_COPY_V77={
 football:{en:'Penalty Shootout',zh:'点球上楼'},
 palette:{en:'Three Colours, One Character',zh:'三色猜角色'},
 footballRule:{en:'Choose left, centre or right. Four goals finish the climb; a save adds 1s at the door.',zh:'选择左、中、右射门。进4球完成；被扑住不前进，门禁罚时加1秒。'},
 footballKeeper:{en:'The keeper chooses independently on every shot. Your shooter stays in place.',zh:'门将每次独立选择扑救方向，射手固定站位。'},
 paletteRule:{en:'Look at the three colours and choose the character. Four correct rounds finish the climb.',zh:'观察三种配色，选择对应角色。答对4轮即可完成。'},
 palettePenalty:{en:'A wrong answer adds 1s at the door. Try the same colours again.',zh:'答错门禁罚时加1秒，继续重试这组配色。'},
} as const;
export function footballStatus77(state:FootballState,loc:StairLocalizer,showResult=false){
 if(state.pending)return loc.pick({en:'Shot in flight…',zh:'足球飞行中……'});
 if(showResult&&state.lastResult==='goal')return loc.pick({en:'Goal! One step closer upstairs.',zh:'进球！上楼进度增加一格。'});
 if(showResult&&state.lastResult==='saved')return loc.pick({en:'Saved! +1s at the door. Choose again.',zh:'被扑住了！门禁罚时加1秒，再选一次。'});
 return loc.pick({en:'Pick one of the three goal spots.',zh:'选择三个射门位置之一。'});
}
/** One fixed shooter, three fixed target spots. Only the ball and keeper move. */
export function footballMotion77(state:FootballState,showResult=false){
 const hasShot=state.shot!==null&&(state.pending||showResult),p=hasShot?clamp(1-state.remaining/FOOTBALL_SHOT_SECONDS):0,target=state.shot?laneX[state.shot]:280;
 const dive=clamp((p-.12)/.68),eased=1-Math.pow(1-dive,3),keeperTarget=hasShot&&state.keeper?laneX[state.keeper]:280;
 const saved=hasShot&&state.shot===state.keeper,flight=saved?Math.min(1,p/.8):p;
 const rebound=saved?clamp((p-.8)/.2):0;
 return{
  progress:p,
  ballX:310+(target-310)*flight+(saved?(target===280?20:target<280?-15:15)*rebound:0),
  ballY:192+(58-192)*flight-20*Math.sin(Math.PI*flight)+(saved?100*rebound:0),
  ballScale:1-.35*p,
  ballRotation:p*320,
  keeperX:280+(keeperTarget-280)*eased,
  keeperY:81-(keeperTarget===280?18:9)*Math.sin(Math.PI*dive),
  keeperRotation:(keeperTarget<280?-37:keeperTarget>280?37:0)*eased,
  shooterRotation:state.pending&&p<.3?-6*Math.sin(p/.3*Math.PI):0,
 };
}
function footballBallArt77(radius=16){
 return `<g transform="scale(${radius/16})"><circle r="16" fill="#fffef4" stroke="#314e53" stroke-width="1.8"/><path d="M0-6L6-2L4 5H-4L-6-2ZM-3-15H3L6-11L0-8L-6-11ZM13-8L15-2L12 3L8-1V-6ZM13 9L8 14H3L4 9L9 6ZM-13 9L-8 14H-3L-4 9L-9 6ZM-13-8L-15-2L-12 3L-8-1V-6Z" fill="#30484d"/><path d="M0-8V-6M8-1L6-2M9 6L4 5M-9 6L-4 5M-8-1L-6-2" fill="none" stroke="#84968d" stroke-width=".8"/><path d="M-12 7Q0 21 12 7" fill="none" stroke="#b9c7bb" stroke-width="2" opacity=".65"/><circle cx="-5" cy="-8" r="3" fill="#fff" opacity=".38"/></g>`;
}
/** A separate CSS clock teaches the three keys. It never reads a live shot,
 * keeper decision or score, so player input cannot alter or restart the lesson. */
export function footballCoachHTML77(loc:StairLocalizer,actorArt:FootballActorArt77={}){
 const sprites=footballActorArt(actorArt);
 const title=loc.pick({en:'Watch the keys',zh:'看按键，学射门'}),label=loc.pick({en:'Looping example: left arrow shoots left, Space shoots centre, right arrow shoots right. The keeper chooses independently.',zh:'循环演示：左箭头射左侧，Space射中路，右箭头射右侧；门将独立扑救。'});
 return `<figure class="football77-coach" role="img" aria-label="${esc(label)}"><figcaption>${title}<span aria-hidden="true">↻</span></figcaption><svg viewBox="0 0 168 66" aria-hidden="true"><rect x="1" y="1" width="166" height="64" rx="7" fill="#d9edcd"/><path d="M1 43H167M40 65L55 40H113L128 65" stroke="#f7ffe9" fill="none"/><rect x="11" y="7" width="146" height="33" rx="2" fill="#f2f7e6" stroke="#fafcf0" stroke-width="3"/><path d="M28 8V40M46 8V40M65 8V40M84 8V40M103 8V40M122 8V40M140 8V40M12 18H156M12 29H156" stroke="#9ec4a5" stroke-width=".7"/><g class="football77-coach-keeper"><image class="football77-coach-keeper-art" href="${esc(sprites.keeperUrl)}" x="-11" y="-14" width="22" height="33" preserveAspectRatio="xMidYMax meet"/></g><g class="football77-coach-ball">${footballBallArt77(5.5)}</g></svg><div class="football77-coach-keys" aria-hidden="true"><span class="football77-coach-left"><kbd>←</kbd><small>${loc.pick({en:'left',zh:'左'})}</small></span><span class="football77-coach-centre"><kbd>SPACE</kbd><small>${loc.pick({en:'mid',zh:'中'})}</small></span><span class="football77-coach-right"><kbd>→</kbd><small>${loc.pick({en:'right',zh:'右'})}</small></span></div></figure>`;
}
function footballScene77(state:FootballState,loc:StairLocalizer,actorArt:FootballActorArt77={},showResult=false){
 const sprites=footballActorArt(actorArt),m=footballMotion77(state,showResult),stripes=Array.from({length:7},(_,i)=>`<rect x="${i*80}" y="1" width="80" height="213" fill="${i%2?'#edf5cf':'#5dba91'}" opacity=".1"/>`).join(''),columns=Array.from({length:15},(_,i)=>`<path d="M${45+i*33.5} 22V124"/>`).join(''),rows=Array.from({length:5},(_,i)=>`<path d="M45 ${23+i*25}H515"/>`).join('');
 return `<div class="football77-field"><svg viewBox="0 0 560 215" role="img" aria-label="${loc.pick({en:'A goal with a fixed shooter, football and goalkeeper',zh:'球门前的固定射手、足球与门将'})}"><defs><linearGradient id="football77-turf" x2="0" y2="1"><stop stop-color="#d2eac5"/><stop offset="1" stop-color="#76bb91"/></linearGradient></defs><rect x="1" y="1" width="558" height="213" rx="12" fill="url(#football77-turf)"/>${stripes}<path d="M1 147H559M95 214L170 125H390L465 214M230 214A50 22 0 0 1 330 214" fill="none" stroke="#f7ffe9" stroke-width="2" opacity=".8"/><rect x="47" y="25" width="474" height="105" rx="3" fill="#5a8c72" opacity=".18"/><rect x="43" y="21" width="474" height="105" rx="3" fill="#e8f6df" fill-opacity=".64" stroke="#f9ffef" stroke-width="7"/><g stroke="#8ebca2" stroke-width="1" opacity=".65">${columns}${rows}</g><path d="M44 126H516" fill="none" stroke="#5a8d78" stroke-width="3"/><g data-football-keeper77 transform="translate(${m.keeperX} ${m.keeperY}) rotate(${m.keeperRotation})"><ellipse cy="43" rx="27" ry="4" fill="#487864" opacity=".17"/><image class="football77-keeper-art" href="${esc(sprites.keeperUrl)}" x="-32.667" y="-49" width="65.334" height="98" preserveAspectRatio="xMidYMax meet"/></g><g class="football77-shooter" data-football-shooter77 transform="translate(280 189) rotate(${m.shooterRotation})"><ellipse cy="10" rx="20" ry="4" fill="#4d806c" opacity=".21"/><image class="football77-shooter-art" href="${esc(sprites.shooterUrl)}" x="-32.667" y="-84" width="65.334" height="98" preserveAspectRatio="xMidYMax meet"/></g><g data-football-ball77 transform="translate(${m.ballX} ${m.ballY}) scale(${m.ballScale}) rotate(${m.ballRotation})">${footballBallArt77()}</g></svg></div>`;
}
export function footballHTML(state:FootballState,loc:StairLocalizer,actorArt:FootballActorArt77={},showResult=false){
 const blocked=state.pending||showResult||state.goals>=state.target;
 return `<div class="football77" data-stair-game77="football"><div class="football77-instructions"><p class="stair77-instruction">${loc.pick(ESCALATOR_COPY_V77.footballRule)}</p>${footballCoachHTML77(loc,actorArt)}</div>${footballScene77(state,loc,actorArt,showResult)}<div class="football77-controls">${(['left','center','right'] as const).map(lane=>`<button class="button secondary" data-act="football:${lane}" ${blocked?'disabled':''}><kbd>${lane==='left'?'←':lane==='right'?'→':'SPACE'}</kbd><span>${loc.pick(laneWords[lane])}</span></button>`).join('')}</div><div class="stair77-feedback" data-football-status77 role="status" aria-live="polite">${footballStatus77(state,loc,showResult)}</div><small class="stair77-note">${loc.pick(ESCALATOR_COPY_V77.footballKeeper)}</small></div>`;
}
/** Keep the same SVG and button nodes while the active-time animation advances. */
export function updateFootballMotion(root:ParentNode,state:FootballState,loc?:StairLocalizer,showResult=false){
 const m=footballMotion77(state,showResult),ball=root.querySelector<SVGElement>('[data-football-ball77]'),keeper=root.querySelector<SVGElement>('[data-football-keeper77]'),shooter=root.querySelector<SVGElement>('[data-football-shooter77]');
 ball?.setAttribute('transform',`translate(${m.ballX} ${m.ballY}) scale(${m.ballScale}) rotate(${m.ballRotation})`);
 keeper?.setAttribute('transform',`translate(${m.keeperX} ${m.keeperY}) rotate(${m.keeperRotation})`);
 shooter?.setAttribute('transform',`translate(280 189) rotate(${m.shooterRotation})`);
 root.querySelectorAll<HTMLButtonElement>('[data-act^="football:"]').forEach(button=>{button.disabled=state.pending||showResult||state.goals>=state.target});
 const status=root.querySelector<HTMLElement>('[data-football-status77]');if(status&&loc){const text=footballStatus77(state,loc,showResult);if(status.textContent!==text)status.textContent=text;status.classList.toggle('is-wrong',showResult&&!state.pending&&state.lastResult==='saved');status.classList.toggle('is-correct',showResult&&!state.pending&&state.lastResult==='goal')}
}
export function paletteStatus77(state:PaletteState,loc:StairLocalizer){
 return loc.pick(state.lastResult==='correct'?{en:'Correct palette! One step closer upstairs.',zh:'配色答对了！上楼进度增加一格。'}:state.lastResult==='wrong'?{en:'Not this character. +1s at the door; try these colours again.',zh:'不是这个角色。门禁罚时加1秒，再看这组配色。'}:{en:'Three colours, four choices. Which character fits?',zh:'三种颜色，四个选项。它是哪位角色？'});
}
export function paletteHTML(state:PaletteState,loc:StairLocalizer,art:StairArt){
 const blocked=state.pending||state.rounds>=state.targetRounds;
 return `<div class="palette77" data-stair-game77="palette"><p class="stair77-instruction">${loc.pick(ESCALATOR_COPY_V77.paletteRule)}</p><div class="palette77-swatches" role="img" aria-label="${loc.pick({en:'Three character colour clues',zh:'三种角色配色线索'})}">${state.question.colors.map((color,i)=>`<span class="palette77-swatch" style="--palette-color:${/^#[0-9a-f]{6}$/i.test(color)?color:'#777777'}"><i aria-hidden="true"></i><small>${loc.pick({en:'Colour',zh:'配色'})} ${i+1}</small></span>`).join('')}</div><div class="palette77-options">${state.question.choices.map((choice,i)=>`<button class="button secondary palette77-choice ${state.selectedId===choice.id?'is-picked':''}" data-act="palette:${esc(choice.id)}" aria-pressed="${state.selectedId===choice.id}" ${blocked?'disabled':''}><kbd>${i+1}</kbd>${art('v3-ip-'+choice.id+'-reveal','palette77-face',loc.pick(choice.names))}<b>${esc(loc.pick(choice.names))}</b></button>`).join('')}</div><div class="stair77-feedback ${state.lastResult==='wrong'?'is-wrong':state.lastResult==='correct'?'is-correct':''}" data-palette-status77 role="status" aria-live="polite">${paletteStatus77(state,loc)}</div><small class="stair77-note">${loc.pick(ESCALATOR_COPY_V77.palettePenalty)}</small></div>`;
}
export function updatePaletteMotion(root:ParentNode,state:PaletteState,loc?:StairLocalizer){
 root.querySelectorAll<HTMLButtonElement>('[data-act^="palette:"]').forEach(button=>{button.disabled=state.pending||state.rounds>=state.targetRounds;const chosen=button.dataset.act?.slice(8)===state.selectedId;button.classList.toggle('is-picked',chosen);button.setAttribute('aria-pressed',String(chosen))});
 const status=root.querySelector<HTMLElement>('[data-palette-status77]');if(status&&loc){const text=paletteStatus77(state,loc);if(status.textContent!==text)status.textContent=text;status.classList.toggle('is-wrong',state.lastResult==='wrong');status.classList.toggle('is-correct',state.lastResult==='correct')}
}

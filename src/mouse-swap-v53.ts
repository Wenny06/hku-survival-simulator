import type {Localizer} from './i18n.ts';
type Art=(key:string,cls?:string,alt?:string)=>string;
export type MouseSwapKind='sort'|'match';
const esc=(s:string)=>s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]!));
/** A small, non-interactive mouse rehearsal; the real buttons remain below or
 * beside it. Sorting reveals correct places only after the explicit check. */
export function mouseSwapHTML(kind:MouseSwapKind,loc:Localizer,art:Art){
 const names=kind==='sort'?['v4-item-student-card','v4-item-umbrella']:['v50-match-0','v50-match-3'];
 const label=loc.pick({en:kind==='sort'?'Mouse-click two pictures to swap. Finish arranging, then click Check Order to reveal and lock correct places.':'Mouse-click one picture, then an adjacent picture to swap their places.',zh:kind==='sort'?'用鼠标点击两张图交换，排好顺序后再点“检查顺序”，才显示并锁定正确位置。':'用鼠标先点一张图，再点相邻的一张图，两图交换位置。'});
 const first=loc.pick({en:'1 · Click first',zh:'① 点击第一张'}),second=loc.pick({en:'2 · Click second',zh:'② 点击第二张'}),swap=loc.pick({en:'Pictures swap',zh:'两张图片交换'});
 const check=loc.pick({en:'3 · Click Check Order',zh:'③ 点击检查顺序'}),locked=loc.pick({en:'Correct places lock',zh:'正确位置才锁定'}),checkLabel=loc.pick({en:'Check Order',zh:'检查顺序'});
 const lock=kind==='sort'?'<b class="mouse-swap53-lock" aria-hidden="true">✓</b>':'';
 const checking=kind==='sort'?`<span class="mouse-swap53-check" aria-hidden="true">${esc(checkLabel)}</span><i class="mouse-swap53-ring mouse-swap53-ring-check" aria-hidden="true"></i>`:'';
 const checkSteps=kind==='sort'?`<span class="mouse-swap53-step-check">${esc(check)}</span><span class="mouse-swap53-step-locked">${esc(locked)}</span>`:'';
 return `<figure class="mouse-swap53 mouse-swap53-${kind}" role="img" aria-label="${esc(label)}"><div class="mouse-swap53-picture mouse-swap53-a" aria-hidden="true">${art(names[0])}${lock}</div><div class="mouse-swap53-picture mouse-swap53-b" aria-hidden="true">${art(names[1])}${lock}</div>${checking}<i class="mouse-swap53-ring mouse-swap53-ring-a" aria-hidden="true"></i><i class="mouse-swap53-ring mouse-swap53-ring-b" aria-hidden="true"></i><svg class="mouse-swap53-pointer" viewBox="0 0 28 32" aria-hidden="true"><path d="M5 2L24 20L15 20L10 30L5 2Z" fill="#fffaf0" stroke="#2c646a" stroke-width="2" stroke-linejoin="round"/></svg><figcaption aria-hidden="true"><span class="mouse-swap53-step-first">${esc(first)}</span><span class="mouse-swap53-step-second">${esc(second)}</span><span class="mouse-swap53-step-swap">${esc(swap)}</span>${checkSteps}</figcaption></figure>`;
}

/** This pointer is placed over the production board only in the autoplay demo. */
export const demoMousePointerHTML=()=>`<svg class="demo-mouse-pointer53" viewBox="0 0 28 32" aria-hidden="true"><circle class="demo-mouse-click53" cx="7" cy="7" r="6" fill="none" stroke="#efc15f" stroke-width="2"/><path d="M5 2L24 20L15 20L10 30L5 2Z" fill="#fffaf0" stroke="#2c646a" stroke-width="2" stroke-linejoin="round"/></svg>`;

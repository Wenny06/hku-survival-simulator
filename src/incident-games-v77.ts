import type {RunnerV2Encounter} from './game/runner-v2.ts';
import type {Localizer} from './i18n.ts';
import {needleShowsRestartHint,needleVisualState,NEEDLE_DEFLECT_SECONDS,NEEDLE_SUCCESS_HOLD_SECONDS,NEEDLE_GEOMETRY,NEEDLE_FIXED_PINS,type EncounterNeedle} from './game/precision-incidents-v77.ts';
import './copy-v77.ts';
const esc=(s:string)=>s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]!));
const hidden=(value:boolean)=>value?' hidden':'';
const wheelPoint=(angle:number,radius:number)=>({x:Math.cos(angle)*radius,y:Math.sin(angle)*radius});
const needleStatus=(q:EncounterNeedle)=>q.phase==='flying'?'incident77.needleFlying':q.failed?needleShowsRestartHint(q)?'incident77.needleCollision':'incident77.needleDeflected':q.inserted?q.insertions>=q.target?'incident77.needleSuccess':'incident77.needleNext':'incident77.needleReady';
const needleLaunchTransform=(q:EncounterNeedle)=>{const v=needleVisualState(q);return `translate(${v.x.toFixed(3)} ${v.tipY.toFixed(3)}) rotate(${v.rotation.toFixed(3)})`};
/** Both rings track the actual wheel pin; no independent effect clock advances during pause. */
export function needleImpactState(q:EncounterNeedle){
 const index=q.inserted?q.pins.length-1:q.collisionPin;
 if(index===null||index<0||index>=q.pins.length||q.phase!=='inserted'&&q.phase!=='deflected')return{visible:false,x:170,y:228,opacity:0,scale:1,success:false};
 const p=wheelPoint(q.pins[index]+q.angle,NEEDLE_GEOMETRY.pinRadius),age=Math.max(0,q.phaseAge),duration=q.inserted?NEEDLE_SUCCESS_HOLD_SECONDS:NEEDLE_DEFLECT_SECONDS,t=Math.min(1,age/duration);
 return{visible:t<1,x:NEEDLE_GEOMETRY.cx+p.x,y:NEEDLE_GEOMETRY.cy+p.y,opacity:1-t,scale:1+t*.7,success:q.inserted};
}
/** The same compact controls appear in the live panel and its model-driven demo. */
export function incidentControlStripHTML(game:'pairs'|'needle',loc:Localizer):string{
 const t=(key:string)=>loc.t(key);
 if(game==='pairs')return `<div class="incident77-controls incident77-controls--pairs"><span class="incident77-control"><svg class="incident77-mouse" viewBox="0 0 18 24" aria-hidden="true"><rect x="2" y="1" width="14" height="22" rx="7"/><path class="incident77-mouse-left" d="M9 2v9H3V8a6 6 0 0 1 6-6Z"/><path d="M9 2v9M3 11h12"/></svg><span>${t('incident77.mouseClick')} ${t('incident77.flip')}</span></span><span class="incident77-control"><kbd>↑↓←→</kbd><span>/</span><kbd>WASD</kbd><span>${t('incident77.select')}</span></span><span class="incident77-control"><kbd>Enter</kbd><span>/</span><kbd>Space</kbd><span>${t('incident77.flip')}</span></span></div>`;
 return `<div class="incident77-controls incident77-controls--needle"><span>${t('incident77.needleHint')}</span><span class="incident77-control"><kbd class="incident77-space">SPACE</kbd><span>${t('incident77.fire')}</span></span></div>`;
}
export function interactiveIncidentRenderKey(e:RunnerV2Encounter){
 return[e.dalgona?[e.dalgona.shape,e.dalgona.attempt,e.dalgona.broken]:null,e.needle?[e.needle.pins.length,e.needle.attempt,e.needle.phase,needleShowsRestartHint(e.needle)]:null];
}
export function interactiveIncidentHTML(e:RunnerV2Encounter,loc:Localizer):string|null{
 const t=(key:string)=>loc.t(key);
 if(e.game==='dalgona'&&e.dalgona){
  const q=e.dalgona,points=q.points.map(point=>`${point.x.toFixed(2)},${point.y.toFixed(2)}`).join(' '),percentage=Math.round(q.progress*100);
  return `<p class="incident77-hint">${t('incident77.traceHint')}</p><div class="dalgona77-board ${q.broken?'is-broken':''}" data-dalgona-board aria-label="${esc(t('eventDalgona')+' · '+t('incident77.'+q.shape))}"><svg viewBox="0 0 340 300" class="dalgona77-svg" aria-hidden="true"><defs><radialGradient id="cookieGold77"><stop offset="0" stop-color="#e9bd6d"/><stop offset=".82" stop-color="#d8a249"/><stop offset="1" stop-color="#b87a32"/></radialGradient></defs><g class="dalgona77-cookie"><circle cx="170" cy="150" r="146" fill="url(#cookieGold77)" stroke="#a46b30" stroke-width="3"/><circle cx="170" cy="150" r="138" fill="none" stroke="#efce8c" stroke-width="2" opacity=".55"/><g fill="#9b642b" opacity=".15"><circle cx="74" cy="109" r="3"/><circle cx="102" cy="220" r="2"/><circle cx="234" cy="66" r="3"/><circle cx="269" cy="199" r="2"/><circle cx="216" cy="252" r="3"/></g><polyline points="${points} ${q.points[0].x},${q.points[0].y}" fill="none" stroke="#8e5b2d" stroke-width="3" opacity=".65" stroke-linejoin="round"/>${q.points.map((point,index)=>{const next=q.points[(index+1)%q.points.length];return `<line class="dalgona77-segment ${q.covered[index]?'is-covered':''}" data-trace-cell="${index}" x1="${point.x}" y1="${point.y}" x2="${next.x}" y2="${next.y}"/>`}).join('')}<g class="dalgona77-fractures"><path d="M170 150l-22-29 8-24-20-27 7-45M170 150l25 19-8 21 29 23-6 44M170 150l-32 13-12-6-33 33-27-2"/></g></g><g class="dalgona77-needle" data-dalgona-needle${hidden(!q.needle||!q.tracking||q.broken)}><line x1="0" y1="0" x2="13" y2="-32"/><circle cx="14" cy="-35" r="5"/></g></svg></div><div class="incident77-progress"><b>${t('incident77.traceProgress')} <span data-dalgona-percent>${percentage}%</span></b><div class="meter" role="progressbar" aria-label="${t('incident77.traceProgress')}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${percentage}" data-dalgona-progress><i style="width:${percentage}%"></i></div><p class="incident77-status ${q.broken?'is-wrong':''}" role="status" data-dalgona-status>${t(q.broken?'incident77.cookieBroken':'incident77.cookieReady')}</p><button type="button" class="button primary incident77-retry" aria-keyshortcuts="Space" data-act="dalgona-retry"${hidden(!q.broken)}><span>${t('incident77.cookieRetry')}</span> <kbd>Space</kbd></button></div>`;
 }
 if(e.game==='needle'&&e.needle){
  const q=e.needle,v=needleVisualState(q),impact=needleImpactState(q);
  return `${incidentControlStripHTML('needle',loc)}<div class="needle77-board ${q.failed?'is-failed':''} ${q.inserted?'is-success':''}" data-needle-board data-needle-phase="${q.phase}" data-needle-insertions="${q.insertions}" data-needle-target="${q.target}"><svg viewBox="0 0 340 300" aria-hidden="true"><g data-needle-wheel transform="translate(170 125) rotate(${q.angle*180/Math.PI})"><circle r="59" fill="#7fb4a3" stroke="#477e73" stroke-width="3"/><circle r="48" fill="none" stroke="#dce8c5" stroke-width="2"/><text text-anchor="middle" y="7">${q.insertions}/${q.target}</text>${q.pins.map((angle,index)=>{const a=wheelPoint(angle,59),b=wheelPoint(angle,103);return `<g class="needle77-pin ${index>=NEEDLE_FIXED_PINS?'is-new':''} ${q.failed&&index===q.collisionPin?'is-blocking':''}" data-needle-pin="${index}"><line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}"/><circle cx="${b.x}" cy="${b.y}" r="7"/></g>`}).join('')}</g><g class="needle77-launch ${q.failed?'is-collision':''}" data-needle-launch transform="${needleLaunchTransform(q)}" opacity="${v.opacity}"${hidden(!v.visible)}><line x1="0" y1="0" x2="0" y2="44"/><path d="M-4 10l4-10 4 10"/><circle cx="0" cy="44" r="7"/></g><g class="needle77-impact ${impact.success?'is-success':'is-hit'}" data-needle-impact transform="translate(${impact.x.toFixed(3)} ${impact.y.toFixed(3)}) scale(${impact.scale.toFixed(3)})" opacity="${impact.opacity}"${hidden(!impact.visible)}><circle r="13"/><path d="M0-18v-6M0 18v6M-18 0h-6M18 0h6M-13-13l-4-4M13-13l4-4M-13 13l-4 4M13 13l4 4"/></g></svg></div><div class="incident77-progress"><b data-needle-count>${loc.t('incident77.pinCount',{n:q.insertions})}</b><p class="incident77-status ${q.failed?'is-wrong':''}" role="status" data-needle-status>${t(needleStatus(q))}</p><div class="needle77-actions"><button type="button" class="button primary" data-act="needle-fire" ${q.phase!=='ready'?'disabled':''}><kbd>SPACE</kbd> ${t('incident77.fire')}</button></div></div>`;
 }
 return null;
}

function text(node:Element|null,value:string){if(node&&node.textContent!==value)node.textContent=value}
function attribute(node:Element|null,name:string,value:string){if(node&&node.getAttribute(name)!==value)node.setAttribute(name,value)}
function show(node:HTMLElement|SVGElement|null,visible:boolean){if(node){node.classList.toggle('hidden',!visible);if(visible){if(node.getAttribute('hidden')!==null)node.removeAttribute('hidden')}else attribute(node,'hidden','')}}
/** Motion and coverage only: a held pointer must keep the very same board node. */
export function updateIncidentMotion(root:ParentNode,e:RunnerV2Encounter,loc?:Localizer):void{
 if(e.dalgona){
  const q=e.dalgona,board=root.querySelector<HTMLElement>('[data-dalgona-board]'),percentage=Math.round(q.progress*100);
  board?.classList.toggle('is-broken',q.broken);board?.classList.toggle('is-off-path',q.offPath&&!q.broken);
  root.querySelectorAll<SVGElement>('[data-trace-cell]').forEach(node=>node.classList.toggle('is-covered',!!q.covered[Number(node.dataset.traceCell)]));
  text(root.querySelector('[data-dalgona-percent]'),percentage+'%');const meter=root.querySelector<HTMLElement>('[data-dalgona-progress]');attribute(meter,'aria-valuenow',String(percentage));const fill=meter?.querySelector<HTMLElement>('i');if(fill&&fill.style.width!==percentage+'%')fill.style.width=percentage+'%';
  const needle=root.querySelector<SVGElement>('[data-dalgona-needle]');show(needle,!!q.needle&&q.tracking&&!q.broken);if(needle&&q.needle)attribute(needle,'transform',`translate(${q.needle.x.toFixed(2)} ${q.needle.y.toFixed(2)})`);
  const status=root.querySelector<HTMLElement>('[data-dalgona-status]');status?.classList.toggle('is-wrong',q.broken||q.offPath);if(loc)text(status,loc.t(q.broken?'incident77.cookieBroken':q.offPath?'incident77.cookieOff':'incident77.cookieReady'));
  show(root.querySelector<HTMLElement>('[data-act="dalgona-retry"]'),q.broken);
 }
 if(e.needle){
  const q=e.needle,v=needleVisualState(q),impact=needleImpactState(q),board=root.querySelector('[data-needle-board]');attribute(root.querySelector('[data-needle-wheel]'),'transform',`translate(170 125) rotate(${(q.angle*180/Math.PI).toFixed(3)})`);board?.classList.toggle('is-failed',q.failed);board?.classList.toggle('is-success',q.inserted);attribute(board,'data-needle-phase',q.phase);attribute(board,'data-needle-insertions',String(q.insertions));
  const launch=root.querySelector<SVGElement>('[data-needle-launch]');launch?.classList.toggle('is-collision',q.failed);show(launch,v.visible);attribute(launch,'transform',needleLaunchTransform(q));attribute(launch,'opacity',v.opacity.toFixed(3));
  const burst=root.querySelector<SVGElement>('[data-needle-impact]');show(burst,impact.visible);burst?.classList.toggle('is-success',impact.success);burst?.classList.toggle('is-hit',!impact.success);attribute(burst,'transform',`translate(${impact.x.toFixed(3)} ${impact.y.toFixed(3)}) scale(${impact.scale.toFixed(3)})`);attribute(burst,'opacity',impact.opacity.toFixed(3));
  q.pins.forEach((_,index)=>{const pin=root.querySelector(`[data-needle-pin="${index}"]`);pin?.classList.toggle('is-new',index>=NEEDLE_FIXED_PINS);pin?.classList.toggle('is-blocking',q.failed&&index===q.collisionPin)});
  const fire=root.querySelector<HTMLButtonElement>('[data-act="needle-fire"]');if(fire)fire.disabled=q.phase!=='ready';
  const status=root.querySelector('[data-needle-status]');status?.classList.toggle('is-wrong',q.failed);if(loc){text(status,loc.t(needleStatus(q)));text(root.querySelector('[data-needle-count]'),loc.t('incident77.pinCount',{n:q.insertions}))}
 }
}

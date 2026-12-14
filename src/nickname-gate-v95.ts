import type {LeaderboardClient,LeaderboardSnapshot} from './game/leaderboard-v82.ts';
import {leaderboardError} from './leaderboard-v82.ts';
import type {Localizer} from './i18n.ts';

type GateClient=Pick<LeaderboardClient,'snapshot'|'setNickname'|'register'>;
const esc=(value:string)=>value.replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]!));

/** A locally drafted nickname is not a completed online registration. */
export function nicknameGateRequired(snapshot:LeaderboardSnapshot):boolean {
 const p=snapshot.profile;
 return !p.registered||!p.persistent||!p.nickname||!p.playerId;
}

/** Keep the editable draft outside the renderer. Repeated clicks/Enter share
 * one registration, and only the server-confirmed persisted identity opens it. */
export class NicknameGateState {
 draft='';error:string|null=null;busy=false;
 private prefilled=false;private pending:Promise<boolean>|null=null;
 prefill(snapshot:LeaderboardSnapshot){
  if(this.prefilled)return;
  this.prefilled=true;this.draft=snapshot.profile.nickname||'';
 }
 submit(client:GateClient):Promise<boolean>{
  if(this.pending)return this.pending;
  if(!nicknameGateRequired(client.snapshot()))return Promise.resolve(true);
  this.busy=true;this.error=null;
  this.pending=Promise.resolve().then(async()=>{
   if(!client.setNickname(this.draft)){this.error=client.snapshot().error||'nickname-invalid';return false;}
   this.draft=client.snapshot().profile.nickname||this.draft;
   if(!client.snapshot().configured){this.error='unconfigured';return false;}
   const confirmed=await client.register(),snapshot=client.snapshot();
   if(!confirmed||nicknameGateRequired(snapshot)){this.error=snapshot.error||'bad-response';return false;}
   this.error=null;return true;
  }).catch(()=>{this.error='network';return false;}).finally(()=>{this.busy=false;this.pending=null;});
  return this.pending;
 }
}

export function nicknameGateError(error:string|null,loc:Pick<Localizer,'lang'>){
 if(error==='unconfigured')return loc.lang==='zh'?'排行榜暂未连接，请稍后重试。':'The leaderboard is not connected yet. Please retry shortly.';
 if(error==='server'||error==='service-unavailable')return loc.lang==='zh'?'排行榜暂时无法连接，昵称尚未登记，请重试。':'The leaderboard is temporarily unavailable. Please retry registration.';
 return leaderboardError(error,loc);
}

export interface NicknameGateOptions{
 state:NicknameGateState;snapshot:LeaderboardSnapshot;loc:Localizer;
 url?:(key:string)=>string;preview?:boolean;
}

/** No credentials, close button, guest option or click-away action are rendered. */
export function nicknameGateHTML({state,snapshot,loc,url,preview=false}:NicknameGateOptions){
 const text=(en:string,zh:string)=>loc.lang==='zh'?zh:en;
 const error=nicknameGateError(state.error||(!snapshot.profile.registered?snapshot.error:null),loc),busy=state.busy||snapshot.status==='busy'&&!snapshot.profile.registered;
 const portraits=url?['M01','F01','M02','F02'].map(id=>`<img src="${esc(url('char-'+id+'-portrait'))}" alt="" draggable="false">`).join(''):'';
 return `<div class="modal-scrim nickname-scrim95" data-nickname-gate95><section class="panel nickname-gate95" role="dialog" aria-modal="true" aria-labelledby="nicknameTitle95" aria-describedby="nicknameIntro95"><div class="nickname-art95" aria-hidden="true"><div class="nickname-ticket95"><span>HKU</span><b>★</b><i>CAMPUS ID</i><div class="nickname-ticket-line95"></div><div class="nickname-ticket-line95 is-short95"></div></div><div class="nickname-portraits95">${portraits}</div><span class="nickname-art-caption95">${text('Every early bird deserves a place.','每个早八战士，都值得有个位置。')}</span></div><div class="nickname-body95"><header><span class="eyebrow">HKU SURVIVAL SIMULATOR</span><button type="button" class="button secondary nickname-language95" data-act="lang" aria-label="${text('Switch language','切换语言')}">${loc.lang==='zh'?'EN':'中文'}</button></header>${preview?`<span class="nickname-preview95">${text('Preview · no real leaderboard registration','预览模式 · 不会登记真实排行榜')}</span>`:''}<h2 id="nicknameTitle95">${text('What should we call you?','早八战士，怎么称呼你？')}</h2><p id="nicknameIntro95">${text('Choose your campus nickname. Your best full-run score joins the leaderboard automatically.','取一个校园昵称，你的最佳整局成绩会自动加入排行榜。')}</p><div class="nickname-form95"><label for="nicknameInput95">${text('Your nickname','你的昵称')}</label><input id="nicknameInput95" name="nickname95" type="text" value="${esc(state.draft)}" maxlength="32" autocomplete="off" spellcheck="false" autocapitalize="off" aria-describedby="nicknameHint95${error?' nicknameError95':''}"${error?' aria-invalid="true"':''}${busy?' readonly':''}><small id="nicknameHint95">${text('2–16 characters · one fixed nickname per browser','2–16个字符 · 当前浏览器绑定一个固定昵称')}</small><div class="nickname-feedback95" aria-live="polite">${error?`<p id="nicknameError95" role="alert">${esc(error)}</p>`:busy?`<p class="nickname-saving95">${text('Registering your campus ID…','正在登记你的校园名片……')}</p>`:''}</div><button type="button" class="button primary nickname-submit95" data-act="nickname:submit"${busy?' disabled':''}>${busy?text('Registering…','正在登记…'):text(state.error?'Retry registration':'Save & begin',state.error?'重新登记':'保存昵称，开始冒险')}</button></div><p class="nickname-rules95">${text('Eligible full-run clears count. Assisted clears, skipped chapters and practice runs stay in your personal history.','符合规则的完整通关计入排行；辅助通关、跳过和练习仍保留在游玩记录中。')}</p>${!snapshot.profile.persistent?`<p class="nickname-storage95">${text('Allow this browser to save site data, then retry.','请允许浏览器保存网站数据，然后重试。')}</p>`:''}</div></section></div>`;
}

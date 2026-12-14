import {equipmentStudentName} from './equipment-v56.ts';
import {getSkill} from './game/fixed-cast.ts';
import {isSkillId} from './game/skills.ts';
import type {LeaderboardSnapshot,LeaderboardEntry,LeaderboardRun} from './game/leaderboard-v82.ts';
import type {Localizer} from './i18n.ts';

export type LeaderboardTab='global'|'personal';
/** The controller keeps this draft while background requests redraw the view. */
export class LeaderboardViewState{
 tab:LeaderboardTab='global';nicknameDraft='';nicknameError:string|null=null;page=0;
}
export interface LeaderboardViewOptions{
 state:LeaderboardViewState;loc:Localizer;url:(key:string)=>string;snapshot:LeaderboardSnapshot;
}
const esc=(value:string|number)=>String(value).replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]!));
const finite=(value:number,maximum:number)=>Number.isFinite(value)?Math.max(0,Math.min(maximum,value)):0;
const button=(action:string,label:string,cls='secondary',disabled=false,extra='')=>`<button type="button" class="button ${cls}" data-act="${esc(action)}"${disabled?' disabled':''} ${extra}>${label}</button>`;
export function leaderboardDate(completedAt:number,loc:Pick<Localizer,'lang'>){
 if(!Number.isFinite(completedAt)||completedAt<=0||!Number.isFinite(new Date(completedAt).getTime()))return'—';
 return new Intl.DateTimeFormat(loc.lang==='zh'?'zh-CN':'en-GB',{timeZone:'Asia/Hong_Kong',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(new Date(completedAt));
}
export function leaderboardError(error:string|null,loc:Pick<Localizer,'lang'>){
 const text=(en:string,zh:string)=>loc.lang==='zh'?zh:en;
 switch(error){
  case'nickname-invalid':return text('Use 2–16 letters, numbers or Chinese characters.','请输入2–16个中文、字母或数字。');
  case'nickname-taken':return text('That nickname is taken. Try another one.','这个昵称已被使用，换一个试试。');
  case'nickname-locked':return text('This browser already has a registered nickname.','当前浏览器已绑定昵称，无法再次修改。');
  case'storage-unavailable':return text('This browser cannot save your nickname right now.','当前浏览器暂时无法保存昵称。');
  case'network':case'timeout':return text('Connection interrupted. Try again in a moment.','连接暂时中断，稍后再试。');
  case'unauthorized':return text('We could not connect your nickname. Please retry.','昵称暂未连接成功，请重试。');
  default:return error?text('Could not update the leaderboard. Please retry.','排行榜暂时未能更新，请重试。'):'';
 }
}

/** This renderer only receives the client's public snapshot; credentials never enter the DOM. */
export function leaderboardHTML(o:LeaderboardViewOptions){
 const{state,loc,snapshot:s,url}=o,zh=loc.lang==='zh',text=(en:string,cn:string)=>zh?cn:en,global=state.tab==='global',busy=s.status==='busy',profile=s.profile,best=s.personal[0],connected=s.configured&&s.status!=='unconfigured';
 const nickname=profile.nickname||text('My record','我的记录');
 const localRows=s.personal.slice(0,10);
 const remote=connected?s.global:null;
 const page=remote?Math.max(0,Math.floor(remote.offset/25)):Math.max(0,Math.floor(state.page||0));
 const remoteRows=remote?.entries||[];
 const total=remote?Math.max(0,remote.total):0;
 const nameError=state.nicknameError||leaderboardError(s.error?.startsWith('nickname-')||s.error==='storage-unavailable'?s.error:null,loc);
 const row=(rank:number,run:LeaderboardRun,name:string,mine=false,preview=false)=>{
  const student=equipmentStudentName(run.studentId),skill=run.skillId&&isSkillId(run.skillId)?getSkill(run.skillId):null,stars=finite(run.stars,5),score=finite(run.score,100);
  const route=loc.t(run.routeId),clearMode=text(run.kind==='assisted'?'Assisted clear':run.kind==='standard'?'Unassisted':'Completed',run.kind==='assisted'?'辅助通关':run.kind==='standard'?'无辅助':'已通关');
  const modeBadges=`<i class="${run.kind==='assisted'?'is-assisted109':''}">${clearMode}</i>${run.bossDifficulty==='hell'?`<i class="is-hell82">${text('Hell DDL','地狱DDL')}</i>`:''}`;
  return `<tr class="lb-row82 ${mine?'is-you82':''} ${preview?'is-preview82':''}"><td class="lb-rank82"><span class="${rank<=3&&!preview?'lb-podium82 lb-place-'+rank+'82':''}">${preview?'★':esc(rank)}</span></td><td class="lb-player82"><div><strong title="${esc(name)}">${esc(name)}</strong>${mine?`<span class="lb-you82">${text('You','你')}</span>`:''}</div><small><time>${esc(leaderboardDate(run.completedAt,loc))}</time></small><span class="lb-meta82"><i>${esc(route)}</i>${modeBadges}</span></td><td class="lb-loadout82"><img class="lb-portrait82" src="${esc(url('char-'+run.studentId+'-portrait'))}" alt="${esc(student)}" draggable="false"><div><b>${esc(student)}</b><span class="lb-skill82 ${skill?'':'is-unknown82'}">${skill?`<img src="${esc(url('v50-icon-'+skill.id))}" alt="" draggable="false">`:'<span class="lb-unknown-icon82" aria-hidden="true">?</span>'}<small>${esc(skill?loc.pick(skill):text('Skill not recorded','技能未记录'))}</small></span></div></td><td class="lb-stars82"><span aria-hidden="true">★</span><b>${stars.toFixed(1)}</b><small>/5</small></td><td class="lb-score82"><b>${Number.isInteger(score)?score:score.toFixed(1)}</b><small>/100</small></td></tr>`;
 };
 const table=(rows:string,preview=false)=>`<table class="lb-table82 ${preview?'lb-preview-table82':''}"><colgroup><col class="lb-col-rank82"><col class="lb-col-player82"><col class="lb-col-loadout82"><col class="lb-col-stars82"><col class="lb-col-score82"></colgroup>${preview?'':`<thead><tr><th>${text('Rank','排名')}</th><th>${text('Player','玩家')}</th><th>${text('Student & skill','人物与技能')}</th><th>${text('Stars','星级')}</th><th>${text('Score','评分')}</th></tr></thead>`}<tbody>${rows}</tbody></table>`;
 const profileBody=profile.registered?`<div class="lb-saved-profile82"><span class="lb-profile-check82" aria-hidden="true">✓</span><h3>${esc(profile.nickname||text('Nickname saved','昵称已保存'))}</h3><span class="lb-registered82">${text('Registered','已登记')}</span><p>${text('Bound to this browser. Your nickname is saved.','已绑定当前浏览器，昵称已保存。')}</p></div>`:`<div class="lb-nickname-form82"><label for="leaderboardNickname82">${text('Your nickname','你的昵称')}</label><p>${text('Pick a name for your place on the board.','取个昵称，把你的通关写进榜单。')}</p><input id="leaderboardNickname82" name="leaderboardNickname82" type="text" value="${esc(state.nicknameDraft)}" maxlength="32" autocomplete="off" spellcheck="false" aria-describedby="leaderboardNicknameHint82${nameError?' leaderboardNicknameError82':''}"${nameError?' aria-invalid="true"':''}><small id="leaderboardNicknameHint82">${text('2–16 characters · one nickname per browser','2–16个字符 · 一个浏览器绑定一个昵称')}</small>${nameError?`<p id="leaderboardNicknameError82" class="lb-error82" role="alert">${esc(nameError)}</p>`:''}${button('leaderboard:nickname-save',busy?text('Saving…','正在保存…'):text(profile.nickname?'Save nickname':'Save my nickname',profile.nickname?'保存昵称':'保存我的昵称'),'primary lb-save82',busy)}${profile.nickname?`<div class="lb-provisional82"><b>${esc(profile.nickname)}</b><span>${text('Saved here · registration pending','已本地保存 · 待联网登记')}</span></div>`:''}<p class="lb-binding-note82">${text('Your name becomes fixed after online registration.','联网登记后，昵称将固定。')}</p></div>`;
 const profilePanel=`<aside class="lb-profile82"><span class="eyebrow">${text('YOUR CAMPUS ID','你的早八名片')}</span>${profileBody}<div class="lb-profile-bottom82"><span class="lb-mini-star82" aria-hidden="true">✦</span><p>${text('Complete every chapter to rank. Assisted chapters are adjusted, up to 3 stars; skipped runs do not rank.','未跳过的完整旅程可上榜；辅助成绩已折算，单关最高3星。')}</p>${!profile.persistent?`<small class="lb-storage-note82">${text('Saving is unavailable in this browser.','当前浏览器暂不能保存昵称。')}</small>`:''}</div></aside>`;
 const localPreview=best?`<section class="lb-local-preview82"><div><h4>${text('Your best · awaiting online sync','你的最佳成绩 · 待联网同步')}</h4><span>${text('Saved in this browser','保存在此浏览器')}</span></div>${table(row(1,best.run,nickname,false,true),true)}</section>`:'';
 const retry=()=>button('leaderboard:refresh',text('Retry connection','重新连接'),'secondary lb-inline-retry82',busy);
 let content='';
 if(!global){
  content=`<div class="lb-ranking-heading82"><div><h3>${text('Your top 10','你的前10名')}</h3><p>${text('All students and campuses, ranked by stars then score.','汇集所有人物与校区，先比星级，再比评分。')}</p></div><span class="lb-count82">${localRows.length} / 10</span></div><div class="lb-scroll82" data-preserve-scroll="leaderboard-personal">${localRows.length?table(localRows.map(entry=>row(entry.rank,entry.run,nickname,true)).join('')):`<div class="lb-empty82"><span aria-hidden="true">☆</span><h3>${text('Your first place starts here','第一份成绩，等你写下')}</h3><p>${text('Finish a full run without skips to join. Assisted scores are adjusted.','完整游玩且未跳过，即可计入排行；辅助成绩已折算。')}</p></div>`}</div>`;
 }else if(!connected){
  content=`<div class="lb-ranking-heading82"><div><h3>${text('Global leaderboard','总排行榜')}</h3><p>${text('One best full-run score per player.','每位玩家展示一份最佳整局成绩。')}</p></div><span class="lb-status82">${text('Not connected yet','尚未联网')}</span></div><div class="lb-scroll82 lb-unconfigured82" data-preserve-scroll="leaderboard-unconfigured"><div class="lb-empty82"><span class="lb-connection-art82" aria-hidden="true">⌁</span><h3>${text('Global rankings are not connected yet','总排行榜暂未开放')}</h3><p>${text('Your real records are saved here. Other players will appear once connected.','你的真实成绩会先保留在这里，联网后即可与其他玩家同榜。')}</p></div>${localPreview}</div>`;
 }else{
  const failed=s.status==='error',offline=failed&&(s.error==='network'||s.error==='timeout'),syncPending=!!s.syncError,notice=busy?`<div class="lb-live-status82 is-loading82" role="status"><i aria-hidden="true"></i>${text('Updating rankings…','正在更新排行榜…')}</div>`:failed?`<div class="lb-live-status82 is-offline82" role="status"><span>${esc(leaderboardError(s.error,loc))}</span>${retry()}</div>`:s.syncing?`<div class="lb-live-status82" role="status">${text('Syncing your best score…','正在同步你的最佳成绩…')}</div>`:syncPending?`<div class="lb-live-status82 is-offline82" role="status"><span>${text('Rankings are connected, but your best score has not synced. Refresh to retry.','排行榜已连接，但最佳成绩尚未同步。刷新重试。')}</span>${retry()}</div>`:'';
  const empty=busy?`<div class="lb-empty82 is-loading82"><span class="lb-connection-art82" aria-hidden="true">⌁</span><h3>${text('Fetching the leaderboard','正在读取排行榜')}</h3><p>${text('One moment, your campus rivals are on their way.','稍等片刻，正在读取真实的玩家成绩。')}</p></div>`:failed?`<div class="lb-empty82"><span class="lb-connection-art82" aria-hidden="true">⌁</span><h3>${text(offline?'You’re temporarily offline':'Rankings could not be loaded',offline?'暂时离线了':'排行榜暂未加载成功')}</h3><p>${text('Your personal records are still available.','你仍可查看个人排行榜中的成绩。')}</p></div>`:`<div class="lb-empty82"><span aria-hidden="true">☆</span><h3>${text('The board is waiting for its first clear','等待第一份上榜成绩')}</h3><p>${text('Register your nickname and finish a full run to join.','登记昵称，完整通关后即可加入。')}</p></div>`;
  const own=s.me&&!remoteRows.some(entry=>entry.playerId===s.me!.playerId)?`<div class="lb-my-standing82"><span>${text('Your current position','我的当前排名')}</span>${table(row(s.me.rank,s.me.run,s.me.nickname,true),true)}</div>`:'';
  content=`<div class="lb-ranking-heading82"><div><h3>${text('All players','所有玩家')}</h3><p>${text('One best full-run score per player.','每位玩家展示一份最佳整局成绩。')}</p></div><span class="lb-status82 ${failed||syncPending?'is-offline82':busy?'is-loading82':'is-online82'}">${text(failed?(offline?'Offline':'Update pending'):busy?'Updating':s.syncing?'Syncing':syncPending?'Score pending':'Connected',failed?(offline?'暂时离线':'暂未更新'):busy?'正在更新':s.syncing?'正在同步':syncPending?'成绩待同步':'已连接')}</span></div>${notice}<div class="lb-scroll82" data-preserve-scroll="leaderboard-global-${page}">${remoteRows.length?table(remoteRows.map((entry:LeaderboardEntry)=>row(entry.rank,entry.run,entry.nickname,!!profile.playerId&&entry.playerId===profile.playerId)).join('')):empty}${own}</div>`;
 }
 const globalPager=global&&connected&&remote?`<nav class="lb-pagination82" aria-label="${text('Leaderboard pages','排行榜分页')}">${button('leaderboard:page:'+(page-1),text('Previous','上一页'),'secondary',busy||page===0)}<span>${page+1} / ${Math.max(1,Math.ceil(total/25))}</span>${button('leaderboard:page:'+(page+1),text('Next','下一页'),'secondary',busy||!remote.hasMore)}</nav>`:'';
 const footerNote=global?(connected?text(`${total} players · 25 per page`,'共'+total+'位玩家 · 每页25位'):text('Your scores stay in this browser until connected.','联网前，成绩保存在此浏览器。')):text('Only your own full-run scores · best 10','仅展示自己的整局成绩 · 前10名');
 return `<div class="modal-scrim leaderboard-scrim82"><section class="panel leaderboard82" role="dialog" aria-modal="true" aria-labelledby="leaderboardTitle82"><header class="lb-header82"><div><span class="eyebrow">HKU SURVIVAL SIMULATOR</span><h2 id="leaderboardTitle82">${text('Campus Leaderboard','校园排行榜')}</h2></div>${button('leaderboard:close','×','secondary lb-close82',false,`aria-label="${text('Close leaderboard','关闭排行榜')}"`)}</header><nav class="lb-tabs82" aria-label="${text('Leaderboard categories','排行榜分类')}">${(['global','personal'] as const).map(tab=>button('leaderboard:tab:'+tab,text(tab==='global'?'Global Rankings':'Personal Rankings',tab==='global'?'总排行榜':'个人排行榜'),'secondary'+(state.tab===tab?' chosen':''),false,`aria-pressed="${state.tab===tab}"`)).join('')}<span>${text('Every early bird deserves a place.','每个早八战士，都值得有个位置。')}</span></nav><main class="lb-body82">${profilePanel}<section class="lb-ranking82" aria-label="${text(global?'Global rankings':'Personal rankings',global?'总排行榜':'个人排行榜')}">${content}</section></main><footer class="lb-footer82"><small>${footerNote}</small><div class="lb-footer-controls82">${globalPager}${global&&connected?button('leaderboard:refresh',text('Refresh','刷新'),'secondary lb-refresh82',busy||s.syncing):''}${button('leaderboard:close',text('Back to home','返回首页'),'secondary lb-home82')}</div></footer></section></div>`;
}

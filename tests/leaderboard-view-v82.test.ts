import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {leaderboardHTML,LeaderboardViewState,leaderboardDate,leaderboardError} from '../src/leaderboard-v82.ts';
import {LEADERBOARD_STUDENT_IDS,type LeaderboardRun,type LeaderboardEntry} from '../src/game/leaderboard-contract-v82.ts';
import type {LeaderboardSnapshot} from '../src/game/leaderboard-v82.ts';
import {Localizer} from '../src/i18n.ts';

const run=(overrides:Partial<LeaderboardRun>={}):LeaderboardRun=>({runId:'run-1',studentId:'M01',skillId:'shield',routeId:'admiralty',bossDifficulty:'standard',stars:4.2,score:84,completedAt:1797118200000,gameVersion:'8.2',...overrides});
const snapshot=(overrides:Partial<LeaderboardSnapshot>={}):LeaderboardSnapshot=>({profile:{nickname:null,registered:false,playerId:null,persistent:true},configured:false,status:'unconfigured',error:null,personal:[],global:null,me:null,syncing:false,...overrides});
const url=(key:string)=>'/art/'+key+'.webp';
const render=(s:LeaderboardSnapshot,state=new LeaderboardViewState(),language:'en'|'zh'='zh')=>leaderboardHTML({state,loc:new Localizer(language),url,snapshot:s});
const countRows=(html:string)=>(html.match(/<tr class="lb-row82 /g)||[]).length;

test('unconfigured global rankings contain no fabricated players and preview only a real eligible local best',()=>{
 for(const language of ['zh','en'] as const){
  let html=render(snapshot(),undefined,language);assert.equal(countRows(html),0);assert.ok(html.includes(language==='zh'?'总排行榜暂未开放':'Global rankings are not connected yet'));assert.doesNotMatch(html,/leaderboard:page:|leaderboard:refresh|lb-local-preview82/);
  const s=snapshot({personal:[{rank:1,recordId:'record-real',run:run({score:91,stars:4.6})}],global:{entries:[{rank:1,playerId:'should-not-render',nickname:'FAKE-REMOTE',run:run()}],offset:0,limit:25,total:1,hasMore:false,updatedAt:1}});
  html=render(s,undefined,language);assert.equal(countRows(html),1);assert.doesNotMatch(html,/FAKE-REMOTE/);assert.ok(html.includes(language==='zh'?'你的最佳成绩 · 待联网同步':'Your best · awaiting online sync'));assert.match(html,/>4\.6<\/b>/);assert.match(html,/>91<\/b>/);
 }
});

test('personal top ten contains only supplied personal records, actual portraits and known equipped skills',()=>{
 const state=new LeaderboardViewState();state.tab='personal';
 const records=Array.from({length:12},(_,i)=>({rank:i+1,recordId:'r-'+i,run:run({runId:'run-'+i,studentId:LEADERBOARD_STUDENT_IDS[i],skillId:i===0?null:i===1?'ant':'cannon',score:100-i,stars:5-i/10,routeId:i%2?'hku':'admiralty',bossDifficulty:i%2?'hell':'standard'})}));
 const s=snapshot({personal:records,profile:{nickname:'真实玩家',registered:false,playerId:null,persistent:true},global:{entries:[{rank:1,playerId:'other',nickname:'OTHER-PLAYER',run:run()}],offset:0,limit:25,total:1,hasMore:false,updatedAt:1}});
 const html=render(s,state);assert.equal(countRows(html),10);assert.doesNotMatch(html,/OTHER-PLAYER|char-U07-portrait|char-U08-portrait|leaderboard:page:/);assert.match(html,/char-M01-portrait.webp/);assert.match(html,/v50-icon-ant.webp/);assert.match(html,/技能未记录/);assert.doesNotMatch(html,/char-M01-front/);assert.equal((html.match(/class="lb-you82"/g)||[]).length,10);
 // Every character uses the shoulder portrait, including all premium students.
 for(const id of LEADERBOARD_STUDENT_IDS){const individual=snapshot({personal:[{rank:1,recordId:'record-'+id,run:run({studentId:id})}]});assert.ok(render(individual,state).includes('/art/char-'+id+'-portrait.webp'))}
});

test('global rankings keep server pagination open beyond top 1000 and highlight only the matching player',()=>{
 const state=new LeaderboardViewState();state.page=40;
 const entries:LeaderboardEntry[]=Array.from({length:25},(_,i)=>({rank:1001+i,playerId:'player-'+i,nickname:'Player '+i,run:run({runId:'global-'+i})}));
 const s=snapshot({configured:true,status:'ready',profile:{nickname:'My Name',registered:true,playerId:'player-5',persistent:true},global:{entries,offset:1000,limit:25,total:10505,hasMore:true,updatedAt:1}});
 let html=render(s,state);assert.equal(countRows(html),25);assert.match(html,/leaderboard:page:39/);assert.match(html,/<button[^>]*data-act="leaderboard:page:41"(?![^>]*disabled)[^>]*>/);assert.match(html,/>41 \/ 421<\/span>/);assert.match(html,/共10505位玩家/);assert.equal((html.match(/class="lb-row82 is-you82/g)||[]).length,1);assert.doesNotMatch(html,/player-5/);
 s.me={rank:10500,playerId:'player-5',nickname:'My Name',run:run()};s.global!.entries=entries.filter(entry=>entry.playerId!=='player-5');html=render(s,state);assert.match(html,/我的当前排名/);assert.match(html,/>10500<\/span>/);assert.equal((html.match(/class="lb-row82 is-you82/g)||[]).length,1);
 s.global={entries:[entries[0]],offset:10500,limit:25,total:10501,hasMore:false,updatedAt:1};html=render(s,state);assert.match(html,/<button[^>]*data-act="leaderboard:page:421"[^>]*disabled/);
 s.global={entries:[],offset:0,limit:25,total:0,hasMore:false,updatedAt:1};html=render(s,state);assert.match(html,/<button[^>]*data-act="leaderboard:page:-1"[^>]*disabled/);
});

test('loading, offline, ready-empty and unconfigured are distinct honest connection states',()=>{
 const emptyGlobal={entries:[],offset:0,limit:25,total:0,hasMore:false,updatedAt:1};
 const loading=render(snapshot({configured:true,status:'busy'}));assert.match(loading,/正在读取排行榜/);assert.doesNotMatch(loading,/总排行榜暂未开放/);assert.match(loading,/<button[^>]*data-act="leaderboard:refresh"[^>]*disabled/);
 const offline=render(snapshot({configured:true,status:'error',error:'network'}));assert.match(offline,/暂时离线了/);assert.match(offline,/重新连接/);assert.match(offline,/<button[^>]*data-act="leaderboard:refresh"(?![^>]*disabled)[^>]*>/);
 const ready=render(snapshot({configured:true,status:'ready',global:emptyGlobal}));assert.match(ready,/等待第一份上榜成绩/);assert.match(ready,/已连接/);assert.equal(countRows(ready),0);
 const cached=render(snapshot({configured:true,status:'error',error:'timeout',global:{...emptyGlobal,total:1,entries:[{rank:1,playerId:'real',nickname:'Cached player',run:run()}]}}));assert.equal(countRows(cached),1);assert.match(cached,/Cached player/);assert.match(cached,/连接暂时中断/);
});

test('a connected global read does not imply that a failed best-score upload succeeded',()=>{
 const s=snapshot({configured:true,status:'ready',syncError:'service-unavailable',profile:{nickname:'真实玩家',registered:true,playerId:'player-1',persistent:true},global:{entries:[],offset:0,limit:25,total:0,hasMore:false,updatedAt:1}});
 for(const language of ['zh','en'] as const){
  const html=render(s,undefined,language);assert.ok(html.includes(language==='zh'?'排行榜已连接，但最佳成绩尚未同步。刷新重试。':'Rankings are connected, but your best score has not synced. Refresh to retry.'));
  assert.ok(html.includes(language==='zh'?'成绩待同步':'Score pending'));assert.match(html,/<button[^>]*data-act="leaderboard:refresh"(?![^>]*disabled)[^>]*>/);assert.equal(countRows(html),0);
  const recovered=render({...s,syncError:null},undefined,language);assert.ok(!recovered.includes(language==='zh'?'最佳成绩尚未同步':'best score has not synced'));
 }
 const offline=render({...s,status:'error',error:'network'});assert.match(offline,/暂时离线了/);assert.doesNotMatch(offline,/排行榜已连接，但最佳成绩尚未同步/);
 const retrying=render({...s,syncing:true});assert.match(retrying,/正在同步你的最佳成绩/);assert.doesNotMatch(retrying,/排行榜已连接，但最佳成绩尚未同步/);
});

test('nickname drafts survive public snapshot updates, remain editable while loading, and never expose credentials',()=>{
 const state=new LeaderboardViewState();state.nicknameDraft='新名字<&"';state.nicknameError='请输入昵称 <不要脚本>';
 const secret='THIS-PRIVATE-SECRET-MUST-NEVER-BE-HTML';
 const s=snapshot({configured:true,status:'busy',profile:{nickname:'旧名字',registered:false,playerId:null,persistent:true}}) as LeaderboardSnapshot&{deviceSecret:string};s.deviceSecret=secret;
 let html=render(s,state);assert.match(html,/id="leaderboardNickname82"[^>]*value="新名字&lt;&amp;&quot;"/);assert.doesNotMatch(html,/<input[^>]*disabled/);assert.match(html,/请输入昵称 &lt;不要脚本&gt;/);assert.match(html,/已本地保存 · 待联网登记/);assert.doesNotMatch(html,new RegExp(secret+'|deviceSecret|deviceId|password'));
 assert.deepEqual({...state},{tab:'global',nicknameDraft:'新名字<&"',nicknameError:'请输入昵称 <不要脚本>',page:0});
 state.nicknameError=null;s.error='nickname-taken';s.status='error';html=render(s,state);assert.match(html,/这个昵称已被使用/);assert.match(html,/aria-invalid="true"/);
 s.profile.registered=true;s.profile.playerId='public-id';s.profile.nickname='Registered Name';html=render(s,state);assert.doesNotMatch(html,/<input|leaderboard:nickname-save/);assert.match(html,/Registered Name/);assert.match(html,/已绑定当前浏览器/);assert.doesNotMatch(html,/public-id/);
});

test('dates use Hong Kong time and the modal has constrained scroll areas with uniform footer controls',()=>{
 assert.match(leaderboardDate(Date.UTC(2026,11,13,0,30),new Localizer('zh')),/08:30/);assert.equal(leaderboardDate(Number.NaN,new Localizer('en')),'—');assert.match(leaderboardError('storage-unavailable',new Localizer('zh')),/无法保存昵称/);
 const css=readFileSync(new URL('../src/leaderboard-v82.css',import.meta.url),'utf8');assert.match(css,/\.leaderboard82\{[^}]*height:calc\(664\*var\(--u\)\)[^}]*overflow:hidden/);assert.match(css,/\.lb-scroll82\{[^}]*min-height:0[^}]*overflow:auto/);assert.match(css,/\.lb-footer82\{[^}]*flex:none/);assert.match(css,/\.leaderboard82 \.lb-footer-controls82 \.button\{width:calc\(104\*var\(--u\)\);height:calc\(37\*var\(--u\)\)/);assert.match(css,/\.lb-portrait82\{[^}]*object-fit:cover/);
 const html=render(snapshot());assert.match(html,/role="dialog" aria-modal="true" aria-labelledby="leaderboardTitle82"/);assert.match(html,/class="panel leaderboard82"/);assert.match(html,/leaderboard:tab:global/);assert.match(html,/leaderboard:tab:personal/);
});


test('ranking copy briefly explains adjusted assisted eligibility and excludes only skipped runs',()=>{
 const state=new LeaderboardViewState();state.tab='personal';
 for(const language of ['en','zh'] as const){
  const html=render(snapshot(),state,language);
  assert.ok(html.includes(language==='zh'?'辅助成绩已折算，单关最高3星':'Assisted chapters are adjusted, up to 3 stars'));
  assert.ok(html.includes(language==='zh'?'未跳过的完整旅程可上榜':'skipped runs do not rank'));
  assert.doesNotMatch(html,/without assistance|without assisted clears|未靠辅助|原难度过关/);
 }
});

test('assisted clear badges survive every ranking surface, independently of Boss difficulty',()=>{
 for(const language of ['zh','en'] as const){
  for(const bossDifficulty of ['standard','hell'] as const){
   const aided=run({kind:'assisted',bossDifficulty});
   const entry={rank:4,playerId:'aided-player',nickname:'Aided Player',run:aided};
   const personal={rank:1,recordId:aided.runId,run:aided};
   const personalState=new LeaderboardViewState();personalState.tab='personal';
   const surfaces=[
    render(snapshot({personal:[personal]}),personalState,language),
    render(snapshot({personal:[personal]}),undefined,language),
    render(snapshot({configured:true,status:'ready',global:{entries:[entry],offset:0,limit:25,total:1,hasMore:false,updatedAt:1}}),undefined,language),
    render(snapshot({configured:true,status:'ready',me:entry,global:{entries:[],offset:0,limit:25,total:0,hasMore:false,updatedAt:1}}),undefined,language),
   ];
   for(const html of surfaces){
    assert.ok(html.includes(`<i class="is-assisted109">${language==='zh'?'辅助通关':'Assisted clear'}</i>`));
    assert.doesNotMatch(html,/>标准<|>Standard<|>无辅助<|>Unassisted</);
    assert.equal(html.includes('<i class="is-hell82">'),bossDifficulty==='hell');
   }
  }
 }
});

test('only explicit standard clears receive an unassisted label; old responses remain neutral',()=>{
 const state=new LeaderboardViewState();state.tab='personal';
 for(const language of ['zh','en'] as const){
  for(const kind of [undefined,'standard'] as const){
   const html=render(snapshot({personal:[{rank:1,recordId:'old',run:run({kind})}]}),state,language);
   const label=kind==='standard'?(language==='zh'?'无辅助':'Unassisted'):(language==='zh'?'已通关':'Completed');
   assert.ok(html.includes(`<i class="">${label}</i>`));assert.doesNotMatch(html,/is-assisted109/);
  }
 }
});

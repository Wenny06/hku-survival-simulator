import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {NicknameGateState,nicknameGateRequired,nicknameGateHTML,nicknameGateError} from '../src/nickname-gate-v95.ts';
import {LeaderboardClient,LEADERBOARD_PROFILE_KEY,type LeaderboardSnapshot} from '../src/game/leaderboard-v82.ts';
import {Localizer} from '../src/i18n.ts';
import type {ProgressStorage} from '../src/game/device-progress.ts';

class Storage implements ProgressStorage{
 values=new Map<string,string>();
 getItem(key:string){return this.values.get(key)??null;}
 setItem(key:string,value:string){this.values.set(key,value);}
}
const baseURL='https://example.test/functions/v1/hku-leaderboard';
const snapshot=(overrides:Partial<LeaderboardSnapshot>={}):LeaderboardSnapshot=>({profile:{nickname:null,registered:false,playerId:null,persistent:true},configured:true,status:'idle',error:null,personal:[],global:null,me:null,syncing:false,...overrides});
const response=(value:unknown,status=200)=>new Response(JSON.stringify(value),{status,headers:{'Content-Type':'application/json'}});
const fetcher=(handler:(url:string,init:RequestInit)=>Response|Promise<Response>)=>((url:RequestInfo|URL,init?:RequestInit)=>Promise.resolve(handler(String(url),init??{}))) as typeof fetch;
const gateHTML=(state:NicknameGateState,s=snapshot(),lang:'en'|'zh'='zh',preview=false)=>nicknameGateHTML({state,snapshot:s,loc:new Localizer(lang),url:key=>'/assets/'+key+'.png',preview});

test('entry requires an actually registered persisted browser identity, never just a saved local draft',()=>{
 assert.equal(nicknameGateRequired(snapshot()),true);
 assert.equal(nicknameGateRequired(snapshot({profile:{nickname:'早八玩家',registered:false,playerId:null,persistent:true}})),true);
 const complete=snapshot({profile:{nickname:'早八玩家',registered:true,playerId:'player-1',persistent:true}});
 assert.equal(nicknameGateRequired(complete),false);
 assert.equal(nicknameGateRequired({...complete,error:'network',status:'error'}),false);
 assert.equal(nicknameGateRequired({...complete,profile:{...complete.profile,persistent:false}}),true);
 assert.equal(nicknameGateRequired({...complete,profile:{...complete.profile,playerId:null}}),true);
});

test('one real mocked registration normalizes the name, deduplicates rapid submit and remembers it on reload',async()=>{
 const storage=new Storage();let calls=0,finish!:(value:Response)=>void;
 const client=new LeaderboardClient({storage,baseURL,fetch:fetcher((url,init)=>{
  calls++;assert.equal(url,baseURL+'/players');assert.equal(init.method,'POST');
  const body=JSON.parse(String(init.body));assert.equal(body.nickname,'Wenny 同学');
  return new Promise<Response>(resolve=>finish=resolve);
 })});
 const gate=new NicknameGateState();gate.draft='  Ｗｅｎｎｙ 同学  ';
 const first=gate.submit(client),second=gate.submit(client);assert.equal(first,second);assert.equal(gate.busy,true);
 await Promise.resolve();assert.equal(calls,1);assert.equal(nicknameGateRequired(client.snapshot()),true);
 finish(response({version:1,player:{playerId:'player-real-mock',nickname:'Wenny 同学'}}));
 assert.equal(await first,true);assert.equal(gate.busy,false);assert.equal(gate.error,null);assert.equal(gate.draft,'Wenny 同学');
 assert.equal(nicknameGateRequired(client.snapshot()),false);
 const reloaded=new LeaderboardClient({storage,baseURL,fetch:fetcher(()=>{throw Error('No registration on reload');})});
 assert.equal(nicknameGateRequired(reloaded.snapshot()),false);assert.equal(await new NicknameGateState().submit(reloaded),true);assert.equal(calls,1);
});

test('invalid nickname never contacts the backend and correction can proceed without reloading',async()=>{
 let calls=0;
 const client=new LeaderboardClient({storage:new Storage(),baseURL,fetch:fetcher(()=>{calls++;return response({version:1,player:{playerId:'player-valid',nickname:'合格玩家'}});})});
 const gate=new NicknameGateState();
 for(const draft of ['','a','x'.repeat(17),'<script>','😀']){
  gate.draft=draft;assert.equal(await gate.submit(client),false);assert.equal(gate.error,'nickname-invalid');assert.equal(gate.busy,false);
 }
 assert.equal(calls,0);gate.draft='合格玩家';assert.equal(await gate.submit(client),true);assert.equal(calls,1);
});

test('a taken nickname and network outage keep entry gated, and later retry registers the same browser',async()=>{
 const storage=new Storage();let status:'taken'|'network'|'ok'='taken',calls=0;
 const client=new LeaderboardClient({storage,baseURL,fetch:fetcher((_,init)=>{
  calls++;if(status==='taken')return response({version:1,error:'nickname-taken'},409);
  if(status==='network')throw Error('Offline');
  return response({version:1,player:{playerId:'same-browser-player',nickname:JSON.parse(String(init.body)).nickname}});
 })});
 const gate=new NicknameGateState();gate.draft='已占用昵称';
 const identity=JSON.parse(storage.getItem(LEADERBOARD_PROFILE_KEY)!).deviceId;
 assert.equal(await gate.submit(client),false);assert.equal(gate.error,'nickname-taken');assert.equal(nicknameGateRequired(client.snapshot()),true);
 gate.draft='换个名字';status='network';assert.equal(await gate.submit(client),false);assert.equal(gate.error,'network');assert.equal(nicknameGateRequired(client.snapshot()),true);assert.equal(gate.draft,'换个名字');
 status='ok';assert.equal(await gate.submit(client),true);assert.equal(nicknameGateRequired(client.snapshot()),false);
 assert.equal(JSON.parse(storage.getItem(LEADERBOARD_PROFILE_KEY)!).deviceId,identity);assert.equal(calls,4);
});

test('unconfigured or unsavable identity cannot silently register or bypass entry',async()=>{
 let calls=0;const transport=fetcher(()=>{calls++;throw Error('Unexpected');});
 const unconfigured=new LeaderboardClient({storage:new Storage(),fetch:transport}),gate=new NicknameGateState();gate.draft='离线玩家';
 assert.equal(await gate.submit(unconfigured),false);assert.equal(gate.error,'unconfigured');assert.equal(nicknameGateRequired(unconfigured.snapshot()),true);
 const blocked=new LeaderboardClient({storage:{getItem(){return null;},setItem(){throw Error('Full');}},baseURL,fetch:transport});
 assert.equal(await gate.submit(blocked),false);assert.equal(gate.error,'storage-unavailable');assert.equal(calls,0);
});

test('redraw prefill never overwrites edits or an intentionally emptied input',()=>{
 const gate=new NicknameGateState(),s=snapshot({profile:{nickname:'旧的草稿',registered:false,playerId:null,persistent:true}});
 gate.prefill(s);assert.equal(gate.draft,'旧的草稿');gate.draft='';gate.prefill(s);assert.equal(gate.draft,'');
 gate.draft='新名字';gate.prefill(s);assert.equal(gate.draft,'新名字');
});

test('both languages explain automatic eligible scores, expose no close or guest bypass, and escape all user text',()=>{
 const gate=new NicknameGateState();gate.draft='玩家<&"';gate.error='network';
 const s=snapshot() as LeaderboardSnapshot&{deviceSecret:string};s.deviceSecret='NEVER-EXPOSE-PRIVATE-CREDENTIAL';
 for(const lang of ['en','zh'] as const){
  const html=gateHTML(gate,s,lang);
  assert.match(html,/role="dialog" aria-modal="true"/);assert.match(html,/aria-describedby="nicknameIntro95"/);
  assert.match(html,/value="玩家&lt;&amp;&quot;"/);assert.match(html,/aria-invalid="true"/);
  assert.match(html,/nickname:submit/);assert.doesNotMatch(html,/data-act="[^"]*(close|skip|guest)|NEVER-EXPOSE|deviceSecret/);
  assert.ok(html.includes(lang==='zh'?'最佳整局成绩会自动加入排行榜':'best full-run score joins the leaderboard automatically'));
  assert.ok(html.includes(lang==='zh'?'辅助通关、跳过和练习':'Assisted clears, skipped chapters and practice runs'));
  assert.match(html,/char-M01-portrait/);assert.match(html,/char-F02-portrait/);
  assert.ok(nicknameGateError('unconfigured',new Localizer(lang)).length>10);
  assert.ok(nicknameGateError('service-unavailable',new Localizer(lang)).length>10);
 }
 assert.doesNotMatch(gateHTML(gate,s,'zh'),/预览模式/);assert.match(gateHTML(gate,s,'zh',true),/预览模式 · 不会登记真实排行榜/);
 gate.error=null;assert.match(gateHTML(gate,snapshot({status:'error',error:'nickname-taken'})),/这个昵称已被使用/);
});

test('registration progress visibly disables submission and keeps its constrained dialog above other onboarding',()=>{
 const gate=new NicknameGateState();gate.busy=true;
 const html=gateHTML(gate);assert.match(html,/<button[^>]*data-act="nickname:submit"[^>]*disabled/);assert.match(html,/<input[^>]*readonly/);
 assert.match(html,/正在登记/);
 gate.busy=false;assert.match(gateHTML(gate,snapshot({status:'busy'})),/data-act="nickname:submit" disabled/);
 const css=readFileSync(new URL('../src/nickname-gate-v95.css',import.meta.url),'utf8');
 assert.match(css,/\.nickname-scrim95\{z-index:180/);assert.match(css,/max-height:calc\(100% - 40\*var\(--u\)\)/);assert.match(css,/overflow:auto/);
});

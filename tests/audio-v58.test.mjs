import test from 'node:test';
import assert from 'node:assert/strict';
import {AudioManager} from '../src/audio.ts';

const newKeys=['bgm_v58_home','bgm_v58_wakeup','bgm_v58_metro','bgm_v58_train','bgm_v58_runner','bgm_v58_class','bgm_v58_incident','bgm_v58_boss','amb_v58_breeze','amb_v58_rain_drops','amb_v58_leaves','sfx_v58_loaded'];
const legacyKeys=['bgm','bgm_v52_morning','bgm_v52_wakeup','bgm_v52_metro','bgm_v52_train','bgm_v52_class','bgm_v52_incident','bgm_runner_fast','bgm_boss_tense','amb_classroom','amb_alarm','amb_alarm_grip','amb_metro','amb_train','amb_steps_light','amb_escalator','amb_v52_incident'];
const entries=keys=>keys.map(key=>({key,url:'/'+key+'.ogg',fallbackUrl:'/'+key+'.wav',kind:key.startsWith('sfx')?'sfx':'loop',duration:key.startsWith('sfx')?.7:24}));
const flush=async()=>{for(let i=0;i<60;i++)await Promise.resolve()};
function rig({pendingKey=null,blocked=false}={}){
 let release,denied=blocked;const gate=new Promise(resolve=>{release=resolve}),sources=[],contexts=[],requests=[];
 class Context{
  state='suspended';currentTime=0;destination={};constructor(){contexts.push(this)}
  async resume(){if(denied)throw Error('gesture required');this.state='running'}async suspend(){this.state='suspended'}
  createGain(){return{gain:{value:1,cancelScheduledValues(){},setTargetAtTime(value){this.value=value}},connect(){},disconnect(){}}}
  createBufferSource(){const s={buffer:null,starts:0,stops:0,onended:null,gain:null,connect(gain){s.gain=gain},disconnect(){},start(){s.starts++},stop(){s.stops++}};sources.push(s);return s}
  async decodeAudioData(bytes){const key=new TextDecoder().decode(bytes).split('/').at(-1).replace(/\.(wav|ogg)$/,'');if(key===pendingKey)await gate;return{key,duration:key.startsWith('sfx')?.7:24}}
 }
 globalThis.window={AudioContext:Context};globalThis.fetch=async url=>{requests.push(url);return url.endsWith('manifest.json')?{ok:true,json:async()=>url.includes('/v58/')?entries(newKeys):url.includes('/v52/')?[...entries(legacyKeys),{key:'prof_question',url:'/prof_question.ogg',kind:'voice'}]:[]}:{ok:true,arrayBuffer:async()=>new TextEncoder().encode(url).buffer}};
 const manager=new AudioManager();return{manager,sources,contexts,requests,release,allow(){denied=false},active:()=>sources.filter(s=>s.starts&&!s.stops).map(s=>s.buffer.key).sort(),started:key=>sources.filter(s=>s.starts&&s.buffer?.key===key)};
}
const chapterMusic=[['alarm','wakeup'],['metro','metro'],['train','metro'],['runner','runner'],['classroom','class'],['runner:event','runner'],['boss','boss']];

test('each chapter and its demo use the distinct new soft pixel theme and retire the previous theme',async()=>{
 const r=rig();await r.manager.unlock();
 for(const prefix of ['', 'demo:'])for(const[scene,suffix]of chapterMusic){
  r.manager.setScene(prefix+scene);await flush();const music=r.active().filter(key=>key.startsWith('bgm'));
  assert.deepEqual(music,['bgm_v58_'+suffix],prefix+scene);assert.ok(!r.active().some(key=>key.startsWith('amb_v58')),'home weather stays outside chapters');
  const gain=r.manager.playbackState.activeLoopGains[music[0]];assert.ok(gain>0&&gain<=(prefix?.3*.62:.3));
 }
 assert.ok(r.requests.includes('/assets/v58/audio/manifest.json'));
});

test('home, loading and sleep are music-only; runner dialogue keeps its chapter music',async()=>{
 const r=rig();await r.manager.unlock();
 for(const scene of ['menu','sleep','menu:day','menu:rain','menu:sunset','menu:night','journal:day','journal:rain','journal:sunset']){r.manager.setScene(scene);await flush();assert.deepEqual(r.active(),['bgm_v58_home'],scene)}
 r.manager.setScene('runner:dialogue');await flush();assert.deepEqual(r.active(),['bgm_v58_runner']);
 r.manager.setScene('alarm:grip');await flush();assert.deepEqual(r.active(),['amb_alarm_grip','bgm_v58_wakeup']);
 r.manager.setScene('runner:escalator');await flush();assert.deepEqual(r.active(),['amb_escalator','bgm_v58_runner']);
});

test('a repeated menu scene keeps the same phrase and a pending weather decode cannot leak after a change',async()=>{
 const r=rig();r.manager.setScene('menu:day');await r.manager.unlock();await flush();const music=r.started('bgm_v58_home')[0];
 for(let n=0;n<4;n++){r.manager.setScene('menu:day');await flush()}
 assert.equal(r.started('bgm_v58_home').length,1);assert.equal(music.stops,0);
 const pending=rig({pendingKey:'amb_v58_rain_drops'});pending.manager.setScene('menu:rain');const unlocked=pending.manager.unlock();await flush();pending.manager.setScene('menu:sunset');pending.release();await unlocked;await flush();assert.equal(pending.started('amb_v58_rain_drops').length,0);assert.deepEqual(pending.active(),['bgm_v58_home']);assert.ok(!pending.requests.some(url=>/amb_v58_(?:breeze|rain_drops|leaves)\.(?:ogg|wav)$/.test(url)));
});

test('the completion chime starts only once after readiness, at a gentle gain, without changing scene loops',async()=>{
 const r=rig();r.manager.setScene('journal:rain');await r.manager.unlock();await flush();const before=r.active();
 assert.equal(await r.manager.loadingSuccess(),true);await flush();assert.equal(await r.manager.loadingSuccess(),false);
 assert.equal(r.started('sfx_v58_loaded').length,1);assert.equal(r.started('sfx_v58_loaded')[0].gain.gain.value,.26);assert.deepEqual(r.active().filter(key=>!key.startsWith('sfx')),before);
 assert.equal(r.manager.playbackState.lastStartedEffect,'sfx_v58_loaded');assert.equal(r.manager.playbackState.loadingSuccessAttempted,true);assert.equal(r.manager.playbackState.loadingSuccessPlayed,true);
 r.manager.setScene('menu:rain');await flush();assert.equal(r.started('sfx_v58_loaded')[0].stops,1);assert.equal(r.manager.playbackState.loadingSuccessPlayed,true);
});

test('blocked, muted and paused loading never postpone a completion chime into later user input',async()=>{
 const blocked=rig({blocked:true});blocked.manager.setScene('journal:rain');blocked.manager.tryAutostart();await flush();assert.equal(await blocked.manager.loadingSuccess(),false);blocked.allow();await blocked.manager.unlock();await flush();assert.equal(await blocked.manager.loadingSuccess(),false);assert.equal(blocked.started('sfx_v58_loaded').length,0);
 const muted=rig();muted.manager.setMuted(true);muted.manager.setScene('journal');await muted.manager.unlock();assert.equal(await muted.manager.loadingSuccess(),false);muted.manager.setMuted(false);assert.equal(await muted.manager.loadingSuccess(),false);assert.equal(muted.started('sfx_v58_loaded').length,0);
 const paused=rig();paused.manager.setScene('journal');await paused.manager.unlock();paused.manager.pause();assert.equal(await paused.manager.loadingSuccess(),false);paused.manager.resume();await flush();assert.equal(await paused.manager.loadingSuccess(),false);assert.equal(paused.started('sfx_v58_loaded').length,0);
});

test('a pending chime is canceled by a scene change, pause or mute while its decode finishes',async()=>{
 for(const cancel of ['scene','pause','mute']){
  const r=rig({pendingKey:'sfx_v58_loaded'});r.manager.setScene('journal:rain');await r.manager.unlock();await flush();const ready=r.manager.loadingSuccess();await flush();
  if(cancel==='scene')r.manager.setScene('menu:rain');else if(cancel==='pause')r.manager.pause();else r.manager.setMuted(true);
  r.release();assert.equal(await ready,false,cancel);await flush();assert.equal(r.started('sfx_v58_loaded').length,0,cancel);assert.equal(r.manager.playbackState.loadingSuccessPlayed,false,cancel);
 }
});

test('all new scenes preserve mute, pause/resume and professor voice restrictions',async()=>{
 const r=rig();r.manager.setScene('menu:rain');await r.manager.unlock();r.manager.setMuted(true);assert.equal(r.manager.playbackState.audible,false);r.manager.setMuted(false);assert.equal(r.manager.playbackState.audible,true);
 r.manager.pause();r.manager.setScene('runner:event');await flush();assert.deepEqual(r.active(),[]);r.manager.resume();await flush();assert.ok(r.active().includes('bgm_v58_runner'));r.manager.resume();await flush();assert.equal(r.started('bgm_v58_runner').length,1);
 for(const scene of ['classroom','demo:classroom','boss','demo:boss']){r.manager.setScene(scene);r.manager.voice('prof_question');r.manager.play('prof_question');await flush();assert.equal(r.started('prof_question').length,0,scene)}
 r.manager.setScene('train');r.manager.voice('prof_question');await flush();assert.equal(r.started('prof_question').length,1);
 r.manager.setScene('result');await flush();assert.deepEqual(r.active(),['bgm_v58_boss']);r.manager.voice('prof_question');r.manager.play('prof_question');await flush();assert.equal(r.started('prof_question').length,1);r.manager.stopAll();assert.deepEqual(r.active(),[]);
});


test('re-entering the same gameplay chapter still cancels its transients on retry',async()=>{
 const r=rig();r.manager.setScene('alarm');await r.manager.unlock();r.manager.play('sfx_v58_loaded');await flush();const old=r.started('sfx_v58_loaded')[0];assert.equal(old.stops,0);
 r.manager.setScene('alarm',{restartEffects:true});await flush();assert.equal(old.stops,1);assert.equal(r.started('bgm_v58_wakeup').length,1);assert.equal(r.started('bgm_v58_wakeup')[0].stops,0);
});

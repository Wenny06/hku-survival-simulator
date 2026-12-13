import test from 'node:test';
import assert from 'node:assert/strict';
import {AudioManager} from '../src/audio.ts';

const oldKeys=['bgm_v58_home','bgm_v58_wakeup','bgm_v58_metro','bgm_v58_train','bgm_v58_runner','bgm_v58_class','bgm_v58_incident','bgm_v58_boss','amb_v58_breeze','amb_v58_rain_drops','amb_v58_leaves','amb_alarm','amb_alarm_grip','amb_train','amb_classroom','amb_steps_light','amb_escalator','amb_v52_incident','sfx_v58_loaded','sfx_v52_crisis','sfx_correct','sfx_v54_snore','sfx_v54_eat_burger','voice_prof'];
const suppliedKeys=['amb_v61_alarm','amb_v61_home_rain','sfx_v61_loaded','sfx_v61_incident'];
const duration={amb_v61_alarm:16,amb_v61_home_rain:119.504,sfx_v61_loaded:1.488,sfx_v61_incident:3.048};
const entries=keys=>keys.map(key=>({key,url:'/'+key+'.ogg',fallbackUrl:'/'+key+'.wav',kind:key.startsWith('sfx')?'sfx':key.startsWith('voice')?'voice':'loop',duration:duration[key]??32}));
const flush=async()=>{for(let n=0;n<90;n++)await Promise.resolve()};

function rig({pendingKey=null,blocked=false,loadedDuration=1.488}={}){
 let release,denied=blocked;const pending=new Promise(resolve=>{release=resolve}),sources=[],contexts=[],requests=[],oscillators=[];
 class Context{
  state='suspended';currentTime=0;destination={};constructor(){contexts.push(this)}
  async resume(){if(denied)throw Error('gesture required');this.state='running'}async suspend(){this.state='suspended'}
  createGain(){const calls=[];return{gain:{value:1,calls,cancelScheduledValues(){},setTargetAtTime(v){this.value=v},setValueAtTime(v,t){this.value=v;calls.push(['set',v,t])},exponentialRampToValueAtTime(v,t){calls.push(['ramp',v,t])}},connect(){},disconnect(){}}}
  createOscillator(){const o={frequency:{calls:[],setValueAtTime(v,t){this.calls.push(['set',v,t])},exponentialRampToValueAtTime(v,t){this.calls.push(['ramp',v,t])}},connect(g){o.gain=g},disconnect(){},start(t){o.started=t},stop(t){o.stopped=t}};oscillators.push(o);return o}
  createBufferSource(){const s={buffer:null,starts:0,stops:0,onended:null,connect(g){s.gain=g},disconnect(){},start(){s.starts++},stop(){s.stops++}};sources.push(s);return s}
  async decodeAudioData(bytes){const key=new TextDecoder().decode(bytes).split('/').at(-1).replace(/\.(ogg|wav)$/,'');if(key===pendingKey)await pending;return{key,duration:key==='sfx_v61_loaded'?loadedDuration:duration[key]??32}}
 }
 globalThis.window={AudioContext:Context};globalThis.fetch=async url=>{requests.push(url);return url.endsWith('manifest.json')?{ok:true,json:async()=>url.includes('/v61/')?entries(suppliedKeys):url.includes('/v58/')?entries(oldKeys):[]}:{ok:true,arrayBuffer:async()=>new TextEncoder().encode(url).buffer}};
 const manager=new AudioManager();return{manager,sources,contexts,requests,oscillators,release,allow(){denied=false},started:key=>sources.filter(s=>s.starts&&s.buffer?.key===key)};
}
const state=r=>r.manager.playbackState;
const music=r=>state(r).activeLoopKeys.filter(key=>key.startsWith('bgm'));

test('supplied alarm replaces both old rings in formal and demo play and keeps one source through grip',async()=>{
 const r=rig();await r.manager.unlock();
 for(const prefix of ['', 'demo:']){
  r.manager.setScene(prefix+'alarm');await flush();const ring=state(r).activeLoopIds.amb_v61_alarm,bgm=state(r).activeLoopIds.bgm_v58_wakeup;
  assert.deepEqual(state(r).activeLoopKeys.toSorted(),['amb_v61_alarm','bgm_v58_wakeup']);assert.equal(state(r).activeLoopGains.amb_v61_alarm,.32*(prefix?.62:1));
  for(let n=0;n<5;n++){r.manager.input();r.manager.setScene(prefix+'alarm:grip');await flush();assert.equal(state(r).activeLoopIds.amb_v61_alarm,ring);assert.equal(state(r).activeLoopIds.bgm_v58_wakeup,bgm)}
  r.manager.setScene(prefix+'alarm:complete');await flush();assert.deepEqual(state(r).activeLoopKeys,['bgm_v58_wakeup']);assert.equal(r.started('amb_v61_alarm').at(-1).stops,1);assert.equal(state(r).activeLoopIds.bgm_v58_wakeup,bgm);
 }
 for(const key of ['amb_alarm','amb_alarm_grip']){assert.equal(r.started(key).length,0);assert.ok(!r.requests.includes('/'+key+'.ogg'))}
});

test('only rainy homepage adds supplied soft rain, with home music continuing across loading and weather changes',async()=>{
 const r=rig();r.manager.setScene('journal:rain');await r.manager.unlock();await flush();const home=state(r).activeLoopIds.bgm_v58_home;
 assert.deepEqual(state(r).activeLoopKeys,['bgm_v58_home']);assert.ok(!r.requests.includes('/amb_v61_home_rain.ogg'));
 r.manager.setScene('menu:rain');await flush();assert.deepEqual(state(r).activeLoopKeys,['bgm_v58_home','amb_v61_home_rain']);assert.equal(state(r).activeLoopGains.amb_v61_home_rain,.10);
 const rain=state(r).activeLoopIds.amb_v61_home_rain;for(let n=0;n<5;n++){r.manager.input();r.manager.setScene('menu:rain');await flush();assert.equal(state(r).activeLoopIds.amb_v61_home_rain,rain)}
 for(const scene of ['menu:day','menu:sunset','menu:night','journal:rain','journal:sunset','sleep']){r.manager.setScene(scene);await flush();assert.deepEqual(state(r).activeLoopKeys,['bgm_v58_home']);assert.equal(state(r).activeLoopIds.bgm_v58_home,home)}
 assert.equal(r.started('amb_v61_home_rain').length,1);assert.equal(r.started('amb_v61_home_rain')[0].stops,1);assert.equal(r.started('bgm_v58_home').length,1);
 for(const key of ['amb_v58_breeze','amb_v58_rain_drops','amb_v58_leaves'])assert.equal(r.started(key).length,0);
});

test('an obsolete pending rain decode never starts in loading, another weather or another chapter',async()=>{
 for(const destination of ['journal:rain','menu:night','runner']){
  const r=rig({pendingKey:'amb_v61_home_rain'});r.manager.setScene('menu:rain');const opening=r.manager.unlock();await flush();r.manager.setScene(destination);r.release();await opening;await flush();assert.equal(r.started('amb_v61_home_rain').length,0,destination);assert.ok(!state(r).activeLoopKeys.includes('amb_v61_home_rain'));
 }
});

test('incident arrival retains its V6.0 cue and gain in live and demo play without using the fourth upload or restarting music',async()=>{
 const r=rig();await r.manager.unlock();
 for(const scene of ['runner:event','demo:runner:event']){
  r.manager.setScene(scene);await flush();const before=state(r).activeLoopIds;
  r.manager.play('sfx_v52_crisis',.7);await flush();assert.equal(state(r).lastStartedEffect,'sfx_v52_crisis');assert.equal(r.started('sfx_v52_crisis').at(-1).gain.gain.value,.7*.5);assert.deepEqual(state(r).activeLoopIds,before);
  r.manager.stopEffect('sfx_v52_crisis');assert.equal(r.started('sfx_v52_crisis').at(-1).stops,1);assert.deepEqual(state(r).activeLoopIds,before);
 }
 assert.equal(r.started('sfx_v52_crisis').length,2);assert.equal(r.started('sfx_v61_incident').length,0);assert.ok(!r.requests.includes('/sfx_v61_incident.ogg'));
});

test('existing incident cancellation, scene changes and pause still prevent an obsolete pending cue',async()=>{
 for(const action of ['stop','scene','pause']){
  const r=rig({pendingKey:'sfx_v52_crisis'});r.manager.setScene('runner:event');await r.manager.unlock();r.manager.play('sfx_v52_crisis');await flush();
  if(action==='stop')r.manager.stopEffect('sfx_v52_crisis');else if(action==='scene')r.manager.setScene('classroom');else r.manager.pause();
  r.release();await flush();assert.equal(r.started('sfx_v52_crisis').length,0,action);assert.equal(r.started('sfx_v61_incident').length,0,action);
 }
});

test('100-percent loading prewarms and plays the complete supplied cue once, exposes decoded duration and keeps home music',async()=>{
 const r=rig({loadedDuration:1.493});r.manager.setScene('journal:rain');await r.manager.unlock();await flush();const before=state(r).activeLoopIds;
 assert.equal(r.manager.loadingSuccessDuration,1.488);assert.ok(r.requests.includes('/sfx_v61_loaded.ogg'));assert.equal(r.started('sfx_v61_loaded').length,0);assert.equal(await r.manager.loadingSuccess(),true);
 assert.equal(r.manager.loadingSuccessDuration,1.493);assert.equal(state(r).lastStartedEffect,'sfx_v61_loaded');assert.equal(r.started('sfx_v61_loaded')[0].gain.gain.value,.28);assert.deepEqual(state(r).activeLoopIds,before);
 assert.equal(await r.manager.loadingSuccess(),false);assert.equal(r.started('sfx_v61_loaded').length,1);assert.equal(r.started('sfx_v58_loaded').length,0);assert.ok(!r.requests.includes('/sfx_v58_loaded.ogg'));
});

test('supplied loading cue keeps blocked, mute, pause and stale decode protections without replaying on later clicks',async()=>{
 for(const action of ['blocked','muted','paused']){
  const r=rig({blocked:action==='blocked'});r.manager.setScene('journal');if(action==='muted')r.manager.setMuted(true);await r.manager.unlock();if(action==='paused')r.manager.pause();assert.equal(await r.manager.loadingSuccess(),false,action);
  r.allow();r.manager.setMuted(false);r.manager.resume();await r.manager.unlock();assert.equal(await r.manager.loadingSuccess(),false);assert.equal(r.started('sfx_v61_loaded').length,0,action);
 }
 for(const action of ['scene','mute','pause']){
  const r=rig({pendingKey:'sfx_v61_loaded'});r.manager.setScene('journal:rain');await r.manager.unlock();const ready=r.manager.loadingSuccess();await flush();if(action==='scene')r.manager.setScene('menu:rain');else if(action==='mute')r.manager.setMuted(true);else r.manager.pause();r.release();assert.equal(await ready,false,action);assert.equal(r.started('sfx_v61_loaded').length,0,action);
 }
});

test('new cues retain six chapter themes, reduced chapter levels and silent classroom food/sleep while inputs double only the tick',async()=>{
 const r=rig();await r.manager.unlock();const seen=new Set();
 for(const[scene,suffix,previous]of [['menu:rain','home',.29],['alarm','wakeup',.27],['metro','metro',.28],['runner:event','runner',.29],['classroom','class',.26],['boss','boss',.29]]){
  r.manager.setScene(scene);await flush();const key='bgm_v58_'+suffix;assert.deepEqual(music(r),[key]);seen.add(key);assert.equal(state(r).activeLoopGains[key],previous*(suffix==='home'?1:.75)*.8);const before=state(r).activeLoopIds;
  r.manager.input();const tick=r.oscillators.at(-1);assert.equal(tick.gain.gain.calls[0][1],.09*.58*2);assert.deepEqual(tick.gain.gain.calls.at(-1),['ramp',.0002*2,.035]);assert.deepEqual(tick.frequency.calls,[['set',930,0],['ramp',620,.032]]);assert.equal(tick.stopped,.04);await flush();assert.deepEqual(state(r).activeLoopIds,before);
 }
 assert.equal(seen.size,6);assert.equal(r.started('bgm_v58_train').length,0);assert.equal(r.started('bgm_v58_incident').length,0);
 r.manager.setScene('classroom');await flush();for(const key of ['sfx_v54_snore','sfx_v54_eat_burger','voice_prof']){r.manager.play(key);r.manager.voice(key)}await flush();for(const key of ['sfx_v54_snore','sfx_v54_eat_burger','voice_prof'])assert.equal(r.started(key).length,0);
 const count=r.oscillators.length;r.manager.setMuted(true);r.manager.input();assert.equal(r.oscillators.length,count);assert.equal(state(r).audible,false);r.manager.setMuted(false);r.manager.pause();r.manager.resume();await flush();assert.equal(r.started('bgm_v58_class').length,2);
});

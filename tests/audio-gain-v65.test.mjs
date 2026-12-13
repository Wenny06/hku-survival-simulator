import test from 'node:test';
import assert from 'node:assert/strict';
import {AudioManager} from '../src/audio.ts';

const flush=async()=>{for(let n=0;n<90;n++)await Promise.resolve()};
const modern={bgm_v58_home:.29,bgm_v58_wakeup:.27,bgm_v58_metro:.28,bgm_v58_runner:.29,bgm_v58_class:.26,bgm_v58_boss:.29};
const ambience={amb_v61_home_rain:.10,amb_v61_alarm:.32,amb_metro:.46,amb_train:.46,amb_steps_light:.19,amb_escalator:.46,amb_classroom:.46,amb_v52_incident:.18};
const tracks=keys=>keys.map(key=>({key,url:`/${key}.wav`,kind:key.startsWith('sfx')?'sfx':key.startsWith('voice')?'voice':'loop',duration:key==='sfx_v61_loaded'?1.488:32}));
function rig(keys){
 const sources=[],oscillators=[];
 class Context{
  state='suspended';currentTime=0;destination={};
  async resume(){this.state='running'}async suspend(){this.state='suspended'}
  createGain(){return{gain:{value:1,cancelScheduledValues(){},setTargetAtTime(v){this.value=v},setValueAtTime(v){this.value=v},exponentialRampToValueAtTime(){}},connect(){},disconnect(){}}}
  createBufferSource(){const s={buffer:null,onended:null,starts:0,stops:0,connect(gain){this.gain=gain},disconnect(){},start(){this.starts++},stop(){this.stops++}};sources.push(s);return s}
  createOscillator(){const o={frequency:{setValueAtTime(){},exponentialRampToValueAtTime(){}},connect(gain){this.gain=gain},disconnect(){},start(){},stop(){}};oscillators.push(o);return o}
  async decodeAudioData(bytes){return{key:new TextDecoder().decode(bytes).slice(1,-4),duration:32}}
 }
 globalThis.window={AudioContext:Context};
 globalThis.fetch=async url=>url.endsWith('manifest.json')?{ok:true,json:async()=>url==='/assets/audio/manifest.json'?tracks(keys):[]}:{ok:true,arrayBuffer:async()=>new TextEncoder().encode(url).buffer};
 return{manager:new AudioManager(),sources,oscillators,started:key=>sources.filter(s=>s.starts&&s.buffer?.key===key)};
}
const gain=(r,key)=>r.manager.playbackState.activeLoopGains[key];
const checkMusic=(r,key,previous)=>{assert.equal(gain(r,key),previous*.8,key);assert.ok(Math.abs(gain(r,key)/previous-.8)<1e-12,key+' is exactly 80% of the previous level')};

test('home, loading, every chapter, demos and results are exactly 80% of their V6.4 music gain',async()=>{
 const r=rig([...Object.keys(modern),...Object.keys(ambience)]);await r.manager.unlock();
 for(const scene of ['menu:rain','menu:day','menu:sunset','menu:night','journal:rain','journal:breeze','journal:sunset','sleep']){
  r.manager.setScene(scene);await flush();checkMusic(r,'bgm_v58_home',.29);
  r.manager.setScene('demo:'+scene);await flush();checkMusic(r,'bgm_v58_home',.29*.62);
 }
 for(const[chapter,key,base]of [['alarm','bgm_v58_wakeup',.27],['metro','bgm_v58_metro',.28],['runner','bgm_v58_runner',.29],['classroom','bgm_v58_class',.26],['boss','bgm_v58_boss',.29]]){
  const states=[chapter,chapter+':complete',...(chapter==='metro'?['train','arrival']:chapter==='runner'?['runner:event','runner:escalator','runner:dialogue']:chapter==='boss'?['result','report']:[])];
  let first;
  for(const scene of states){
   r.manager.setScene(scene);await flush();checkMusic(r,key,base*.75);
   first??=r.manager.playbackState.activeLoopIds[key];assert.equal(r.manager.playbackState.activeLoopIds[key],first);
   r.manager.setScene('demo:'+scene);await flush();checkMusic(r,key,base*.75*.62);assert.equal(r.manager.playbackState.activeLoopIds[key],first);
  }
 }
});

test('legacy music fallbacks receive the same reduction, including the oldest shared bgm',async()=>{
 for(const[home,homeBase]of [['bgm_v56_healing',.34],['bgm_v52_morning',.28],['bgm',.22]]){
  const r=rig([home,'bgm_v52_wakeup','bgm_v52_metro','bgm_runner_fast','bgm_v52_class','bgm_boss_tense']);await r.manager.unlock();
  for(const scene of ['menu:rain','journal:rain','sleep']){r.manager.setScene(scene);await flush();checkMusic(r,home,homeBase)}
  for(const[scene,key,base]of [['alarm','bgm_v52_wakeup',.18],['metro','bgm_v52_metro',.24],['train','bgm_v52_metro',.24],['runner','bgm_runner_fast',.25],['runner:event','bgm_runner_fast',.25],['classroom','bgm_v52_class',.16],['boss','bgm_boss_tense',.3],['result','bgm_boss_tense',.3]]){
   r.manager.setScene(scene);await flush();checkMusic(r,key,base*.75);
   r.manager.setScene('demo:'+scene);await flush();checkMusic(r,key,base*.75*.62);
  }
 }
 const oldest=rig(['bgm']);await oldest.manager.unlock();
 for(const scene of ['metro','train','runner','runner:escalator','runner:event']){oldest.manager.setScene(scene);await flush();checkMusic(oldest,'bgm',.22*.75)}
});

test('ambient rain, alarm, incident bed, all effects, the loading cue, voice and button tick keep their prior gains',async()=>{
 const r=rig([...Object.keys(modern),...Object.keys(ambience),'sfx_v52_crisis','sfx_v61_loaded','sfx_v50_babble_F01_0','voice_station']);await r.manager.unlock();
 for(const[scene,key]of [['menu:rain','amb_v61_home_rain'],['alarm','amb_v61_alarm'],['metro','amb_metro'],['train','amb_train'],['runner','amb_steps_light'],['runner:escalator','amb_escalator'],['runner:event','amb_v52_incident'],['classroom','amb_classroom']]){
  r.manager.setScene(scene);await flush();assert.equal(gain(r,key),ambience[key]);
  r.manager.setScene('demo:'+scene);await flush();assert.equal(gain(r,key),ambience[key]*.62);
 }
 r.manager.setScene('runner:event');await flush();const musicId=r.manager.playbackState.activeLoopIds.bgm_v58_runner;
 for(const[key,volume]of [['sfx_v52_crisis',.7],['sfx_v50_babble_F01_0',.16]]){r.manager.play(key,volume);await flush();assert.equal(r.started(key).at(-1).gain.gain.value,volume*.5)}
 r.manager.input();assert.equal(r.oscillators.at(-1).gain.gain.value,.18*.58);assert.equal(r.manager.playbackState.activeLoopIds.bgm_v58_runner,musicId);
 r.manager.setScene('journal:rain');await flush();assert.equal(await r.manager.loadingSuccess(),true);assert.equal(r.started('sfx_v61_loaded').at(-1).gain.gain.value,.28);
 r.manager.setScene('train');await flush();const id=r.manager.playbackState.activeLoopIds.bgm_v58_metro;
 r.manager.voice('voice_station');await flush();assert.equal(r.started('voice_station').at(-1).gain.gain.value,.94);
 assert.equal(gain(r,'bgm_v58_metro'),.28*.75*.8*.18);assert.equal(gain(r,'amb_train'),.46*.18);assert.equal(r.manager.playbackState.activeLoopIds.bgm_v58_metro,id);
 r.started('voice_station').at(-1).onended();assert.equal(gain(r,'bgm_v58_metro'),.28*.75*.8);assert.equal(gain(r,'amb_train'),.46);
});

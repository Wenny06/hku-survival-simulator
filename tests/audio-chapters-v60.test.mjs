import test from 'node:test';
import assert from 'node:assert/strict';
import {AudioManager} from '../src/audio.ts';

const keys=['bgm_v58_home','bgm_v58_wakeup','bgm_v58_metro','bgm_v58_train','bgm_v58_runner','bgm_v58_class','bgm_v58_incident','bgm_v58_boss','amb_v58_breeze','amb_v58_rain_drops','amb_v58_leaves','amb_metro','amb_train','amb_steps_light','amb_escalator','amb_classroom','amb_alarm','amb_alarm_grip','amb_v52_incident','sfx_v58_loaded','sfx_v52_crisis','sfx_write','sfx_water','sfx_v54_snore','sfx_v54_eat_burger','sfx_v54_eat_fries','sfx_v54_eat_cola'];
const entries=keys.map(key=>({key,url:'/'+key+'.ogg',kind:key.startsWith('sfx')?'sfx':'loop',duration:key.startsWith('sfx')?.65:32}));
const flush=async()=>{for(let i=0;i<80;i++)await Promise.resolve()};
function rig(){
 const sources=[],requests=[],decodes=[],oscillators=[];
 class Context{
  state='suspended';currentTime=0;destination={};async resume(){this.state='running'}async suspend(){this.state='suspended'}
  createGain(){return{gain:{value:1,cancelScheduledValues(){},setTargetAtTime(v){this.value=v},setValueAtTime(v){this.value=v},exponentialRampToValueAtTime(){}},connect(){},disconnect(){}}}
  createOscillator(){const o={frequency:{setValueAtTime(){},exponentialRampToValueAtTime(){}},connect(g){o.gain=g},disconnect(){},start(){o.started=true},stop(){}};oscillators.push(o);return o}
  createBufferSource(){const s={buffer:null,starts:0,stops:0,connect(g){s.gain=g},disconnect(){},start(){s.starts++},stop(){s.stops++}};sources.push(s);return s}
  async decodeAudioData(bytes){const key=new TextDecoder().decode(bytes).slice(1).replace('.ogg','');decodes.push(key);return{key,duration:32}}
 }
 globalThis.window={AudioContext:Context};globalThis.fetch=async url=>{requests.push(url);return url.endsWith('manifest.json')?{ok:true,json:async()=>url.includes('/v58/')?entries:[]}:{ok:true,arrayBuffer:async()=>new TextEncoder().encode(url).buffer}};
 const manager=new AudioManager();return{manager,sources,requests,decodes,oscillators,started:key=>sources.filter(s=>s.buffer?.key===key&&s.starts)};
}
const live=r=>r.manager.playbackState;
const music=r=>live(r).activeLoopKeys.filter(k=>k.startsWith('bgm'));

test('only home and five major chapter themes are selected across all live scenes and demonstrations',async()=>{
 const r=rig();await r.manager.unlock();const seen=new Set();
 const groups=[['home',['menu','menu:day','menu:rain','menu:sunset','menu:night','journal','journal:rain','journal:sunset','sleep']],['wakeup',['alarm','alarm:grip']],['metro',['gate','metro','train','arrival']],['runner',['runner','runner:steps','runner:escalator','runner:event','runner:dialogue','runner:still']],['class',['classroom','class:quiz']],['boss',['boss','boss-tutorial']]];
 for(const prefix of ['', 'demo:'])for(const[suffix,scenes]of groups)for(const scene of scenes){r.manager.setScene(prefix+scene);await flush();assert.deepEqual(music(r),['bgm_v58_'+suffix],prefix+scene);seen.add(music(r)[0])}
 assert.deepEqual([...seen].sort(),['home','wakeup','metro','runner','class','boss'].map(k=>'bgm_v58_'+k).sort());
 assert.equal(r.started('bgm_v58_train').length,0);assert.equal(r.started('bgm_v58_incident').length,0);
});

test('every home and loading theme is music-only and never fetches or decodes a weather file',async()=>{
 const r=rig();await r.manager.unlock();
 for(const scene of ['menu:day','menu:rain','menu:sunset','menu:night','journal:day','journal:rain','journal:sunset','sleep']){r.manager.setScene(scene);await flush();assert.deepEqual(live(r).activeLoopKeys,['bgm_v58_home'])}
 for(const key of ['amb_v58_breeze','amb_v58_rain_drops','amb_v58_leaves']){assert.equal(r.started(key).length,0);assert.ok(!r.decodes.includes(key));assert.ok(!r.requests.includes('/'+key+'.ogg'))}
 assert.equal(r.started('bgm_v58_home').length,1,'visual weather and loading do not restart the home phrase');
});

test('the prior chapter attenuation remains with the additional 20 percent music reduction; nonmusic cues stay unchanged',async()=>{
 const r=rig();await r.manager.unlock();
 for(const[scene,suffix,previous]of[['alarm','wakeup',.27],['metro','metro',.28],['runner','runner',.29],['classroom','class',.26],['boss','boss',.29]]){
  r.manager.setScene(scene);await flush();assert.equal(live(r).activeLoopGains['bgm_v58_'+suffix],previous*.75*.8);
  r.manager.setScene('demo:'+scene);await flush();assert.equal(live(r).activeLoopGains['bgm_v58_'+suffix],previous*.75*.62*.8);
 }
 r.manager.setScene('menu:rain');await flush();assert.equal(live(r).activeLoopGains.bgm_v58_home,.29*.8);
 r.manager.setScene('runner:event');await flush();assert.equal(live(r).activeLoopGains.amb_v52_incident,.18);
 r.manager.play('sfx_v52_crisis',.7);await flush();assert.equal(r.started('sfx_v52_crisis')[0].gain.gain.value,.7*.5);
 r.manager.input();assert.equal(r.oscillators.at(-1).gain.gain.value,.18*.58);
});

test('each chapter retains the very same music source through all its internal scene changes',async()=>{
 const r=rig();await r.manager.unlock();
 for(const[suffix,scenes]of [['wakeup',['alarm','alarm:grip']],['metro',['gate','metro','train','arrival']],['runner',['runner:steps','runner:escalator','runner:event','runner:dialogue','runner:still','runner:steps']]]){
  let id;
  for(const scene of scenes){r.manager.setScene(scene);await flush();const next=live(r).activeLoopIds['bgm_v58_'+suffix];id??=next;assert.equal(next,id,scene);r.manager.input()}
  assert.equal(r.started('bgm_v58_'+suffix).length,1);
 }
});

test('sleep and all food Foley remain silent in live and demo class without fetching, while writing water and loading completion still work',async()=>{
 const r=rig();await r.manager.unlock();const silent=keys.filter(k=>/^sfx_v54_(?:snore|eat_)/.test(k));
 for(const scene of ['classroom','class:quiz','demo:classroom']){
  r.manager.setScene(scene);await flush();for(const key of silent){r.manager.play(key);r.manager.voice(key)}r.manager.play('sfx_write',.5);r.manager.play('sfx_water',.5);await flush();
  for(const key of silent){assert.equal(r.started(key).length,0);assert.ok(!r.requests.includes('/'+key+'.ogg'));assert.ok(!r.decodes.includes(key))}
 }
 assert.ok(r.started('sfx_write').length>0);assert.ok(r.started('sfx_water').length>0);
 r.manager.setScene('journal');await flush();assert.equal(await r.manager.loadingSuccess(),true);assert.equal(r.started('sfx_v58_loaded').length,1);
});


test('chapter outcome dialogue keeps its own music without gameplay ambience, and the final report continues the boss source',async()=>{
 const r=rig();await r.manager.unlock();
 for(const[chapter,suffix]of [['alarm','wakeup'],['metro','metro'],['runner','runner'],['classroom','class'],['boss','boss']]){
  r.manager.setScene(chapter);await flush();const key='bgm_v58_'+suffix,id=live(r).activeLoopIds[key];
  r.manager.play('sfx_v52_crisis',.5);await flush();const effect=r.started('sfx_v52_crisis').at(-1);
  r.manager.setScene(chapter+':complete',{restartEffects:true});await flush();assert.equal(live(r).activeLoopIds[key],id,chapter);assert.deepEqual(live(r).activeLoopKeys,[key]);assert.equal(effect.stops,1);
  r.manager.setScene(chapter+':complete');await flush();assert.equal(live(r).activeLoopIds[key],id);
 }
 const boss=live(r).activeLoopIds.bgm_v58_boss;
 for(const scene of ['result','report']){r.manager.setScene(scene);await flush();assert.deepEqual(live(r).activeLoopKeys,['bgm_v58_boss']);assert.equal(live(r).activeLoopIds.bgm_v58_boss,boss)}
 r.manager.setScene('menu');await flush();assert.deepEqual(live(r).activeLoopKeys,['bgm_v58_home']);assert.equal(r.started('bgm_v58_boss').at(-1).stops,1);
 r.manager.stopAll();await flush();assert.deepEqual(live(r).activeLoopKeys,[]);assert.equal(r.started('bgm_v58_home').at(-1).stops,1);
});

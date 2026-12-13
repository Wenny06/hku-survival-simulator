import test from 'node:test';
import assert from 'node:assert/strict';
import {AudioManager} from '../src/audio.ts';

const keys=['bgm_v58_home','bgm_v58_wakeup','bgm_v58_metro','bgm_v58_train','bgm_v58_runner','bgm_v58_class','bgm_v58_incident','bgm_v58_boss','amb_v58_breeze','amb_v58_rain_drops','amb_v58_leaves','amb_steps_light','amb_escalator','amb_alarm','amb_alarm_grip','amb_train','amb_classroom','amb_v52_incident','sfx_correct','sfx_v58_loaded','sfx_pending','voice_station'];
const entries=keys.map(key=>({key,url:'/'+key+'.ogg',kind:key.startsWith('voice')?'voice':key.startsWith('sfx')?'sfx':'loop',duration:key.startsWith('bgm')?30:1}));
const flush=async()=>{for(let n=0;n<80;n++)await Promise.resolve()};
function rig(pendingKey=null){
 let release;const pending=new Promise(resolve=>{release=resolve}),sources=[],contexts=[],oscillators=[],gains=[];
 class Context{
  state='suspended';currentTime=0;destination={};constructor(){contexts.push(this)}
  async resume(){this.state='running'}async suspend(){this.state='suspended'}
  createGain(){const calls=[];const gain={value:1,calls,cancelScheduledValues(){},setTargetAtTime(value){this.value=value},setValueAtTime(value,at){this.value=value;calls.push(['set',value,at])},exponentialRampToValueAtTime(value,at){calls.push(['ramp',value,at])}};const node={gain,connect(){},disconnect(){}};gains.push(node);return node}
  createOscillator(){const frequency={calls:[],setValueAtTime(value,at){this.calls.push(['set',value,at])},exponentialRampToValueAtTime(value,at){this.calls.push(['ramp',value,at])}};const node={type:'',frequency,started:[],stopped:[],connect(gain){this.gain=gain},disconnect(){},start(at){this.started.push(at)},stop(at){this.stopped.push(at)}};oscillators.push(node);return node}
  createBufferSource(){const source={buffer:null,starts:0,stops:0,onended:null,connect(gain){this.gain=gain},disconnect(){},start(){this.starts++},stop(){this.stops++}};sources.push(source);return source}
  async decodeAudioData(bytes){const key=new TextDecoder().decode(bytes).replace(/^\//,'').replace(/\.ogg$/,'');if(key===pendingKey)await pending;return{key,duration:key.startsWith('bgm')?30:1}}
 }
 globalThis.window={AudioContext:Context};globalThis.fetch=async url=>url.endsWith('manifest.json')?{ok:true,json:async()=>url.includes('/v58/')?entries:[]}:{ok:true,arrayBuffer:async()=>new TextEncoder().encode(url).buffer};
 const manager=new AudioManager();return{manager,sources,contexts,oscillators,gains,release,started:key=>sources.filter(s=>s.starts&&s.buffer?.key===key)};
}
const ids=r=>r.manager.playbackState.activeLoopIds;

test('repeated incident stages and ordinary inputs retain the actual music and ambience sources',async()=>{
 const r=rig();r.manager.setScene('runner:event');await r.manager.unlock();await flush();const before=ids(r);
 r.manager.play('sfx_correct');await flush();const effect=r.started('sfx_correct')[0];
 for(let n=0;n<20;n++){r.manager.input();r.manager.setScene('runner:event');await flush()}
 assert.deepEqual(ids(r),before);assert.equal(r.started('bgm_v58_runner').length,1);assert.equal(r.started('amb_v52_incident').length,1);assert.equal(effect.stops,0);
 for(const source of [r.started('bgm_v58_runner')[0],r.started('amb_v52_incident')[0]])assert.equal(source.stops,0);
});

test('related runner states replace only ambience while the music phrase continues',async()=>{
 const r=rig();r.manager.setScene('runner:steps');await r.manager.unlock();await flush();const music=ids(r).bgm_v58_runner,steps=r.started('amb_steps_light')[0];
 r.manager.setScene('runner:escalator');await flush();assert.equal(ids(r).bgm_v58_runner,music);assert.equal(steps.stops,1);const stairs=r.started('amb_escalator')[0];
 r.manager.setScene('runner:still');await flush();assert.equal(ids(r).bgm_v58_runner,music);assert.equal(stairs.stops,1);
 r.manager.setScene('demo:runner');await flush();assert.equal(ids(r).bgm_v58_runner,music);assert.equal(r.manager.playbackState.activeLoopGains.bgm_v58_runner,.29*.75*.62*.8);
 r.manager.setScene('runner:steps');await flush();assert.equal(ids(r).bgm_v58_runner,music);assert.equal(r.manager.playbackState.activeLoopGains.bgm_v58_runner,.29*.75*.8);assert.equal(r.started('bgm_v58_runner').length,1);
});

test('home loading/weather and alarm grip retain shared music but retire obsolete atmosphere',async()=>{
 const r=rig();r.manager.setScene('journal:rain');await r.manager.unlock();await flush();const before=ids(r);
 r.manager.setScene('menu:rain');await flush();assert.deepEqual(ids(r),before);
 r.manager.setScene('menu:sunset');await flush();assert.equal(ids(r).bgm_v58_home,before.bgm_v58_home);assert.equal(r.started('amb_v58_rain_drops').length,0);assert.equal(r.started('amb_v58_leaves').length,0);
 r.manager.setScene('alarm');await flush();const wake=ids(r).bgm_v58_wakeup;r.manager.setScene('alarm:grip');await flush();assert.equal(ids(r).bgm_v58_wakeup,wake);assert.equal(r.started('amb_alarm')[0].stops,1);assert.equal(r.started('bgm_v58_wakeup').length,1);
 r.manager.setScene('metro');await flush();assert.equal(r.started('bgm_v58_wakeup')[0].stops,1);assert.ok(ids(r).bgm_v58_metro);
});

test('rapid input and same-scene notifications during a pending decode start only one music source',async()=>{
 const r=rig('bgm_v58_runner');r.manager.setScene('runner:event');const first=r.manager.unlock();await flush();
 for(let n=0;n<20;n++){r.manager.input();r.manager.setScene('runner:event')}
 r.release();await first;await flush();assert.equal(r.started('bgm_v58_runner').length,1);assert.equal(r.started('amb_v52_incident').length,1);assert.equal(r.started('bgm_v58_runner')[0].stops,0);
});

test('explicit chapter reset cancels old effects and pending effects without restarting retained music',async()=>{
 const r=rig('sfx_pending');r.manager.setScene('runner:event');await r.manager.unlock();await flush();const before=ids(r);
 r.manager.play('sfx_correct');r.manager.play('sfx_pending');await flush();const effect=r.started('sfx_correct')[0];
 r.manager.setScene('runner:event',{restartEffects:true});r.release();await flush();assert.deepEqual(ids(r),before);assert.equal(effect.stops,1);assert.equal(r.started('sfx_pending').length,0);assert.equal(r.started('bgm_v58_runner').length,1);
 r.manager.stopAll();assert.equal(r.started('bgm_v58_runner')[0].stops,1);assert.deepEqual(ids(r),{});
});

test('cancelling a voice restores retained loop gain; classroom and boss still reject voices',async()=>{
 const r=rig();r.manager.setScene('train');await r.manager.unlock();await flush();const train=ids(r).bgm_v58_metro;
 r.manager.voice('voice_station');await flush();assert.equal(r.manager.playbackState.activeLoopGains.bgm_v58_metro,.28*.75*.8*.18);const voice=r.started('voice_station')[0];
 r.manager.setScene('arrival');await flush();assert.equal(voice.stops,1);assert.equal(ids(r).bgm_v58_metro,train);assert.equal(r.manager.playbackState.activeLoopGains.bgm_v58_metro,.28*.75*.8);
 for(const scene of ['classroom','boss']){r.manager.setScene(scene);r.manager.voice('voice_station');r.manager.play('voice_station');await flush()}
 assert.equal(r.started('voice_station').length,1);r.manager.stopAll();r.manager.voice('voice_station');await flush();assert.equal(r.started('voice_station').length,1);
});

test('pause and mute preserve the loop cursor while scene changes cancel obsolete pending music',async()=>{
 const r=rig();r.manager.setScene('menu:rain');await r.manager.unlock();await flush();const before=ids(r);r.manager.pause();r.manager.setMuted(true);r.manager.setMuted(false);r.manager.resume();await flush();assert.deepEqual(ids(r),before);assert.equal(r.started('bgm_v58_home').length,1);assert.equal(r.started('bgm_v58_home')[0].stops,0);
 const pending=rig('bgm_v58_runner');pending.manager.setScene('runner:event');const unlocking=pending.manager.unlock();await flush();pending.manager.setScene('classroom');pending.release();await unlocking;await flush();assert.equal(pending.started('bgm_v58_runner').length,0);assert.equal(pending.started('bgm_v58_class').length,1);
});

test('the common input tick is exactly twice its V6.0 gain, with the same pitch envelope and duration',async()=>{
 const r=rig();r.manager.setScene('menu:day');await r.manager.unlock();await flush();const before=ids(r);
 for(const volume of [.58,.4,1]){r.manager.setVolume(volume);r.manager.input();const tick=r.oscillators.at(-1);assert.equal(tick.gain.gain.calls[0][1],.09*volume*2);assert.equal(r.manager.playbackState.lastInputGain,.18*volume);assert.deepEqual(tick.frequency.calls,[['set',930,0],['ramp',620,.032]]);assert.deepEqual(tick.gain.gain.calls.at(-1),['ramp',.0002*2,.035]);assert.deepEqual(tick.stopped,[.04])}
 assert.deepEqual(ids(r),before);const count=r.oscillators.length;r.manager.setMuted(true);r.manager.input();assert.equal(r.oscillators.length,count);assert.equal(r.started('bgm_v58_home').length,1);
});

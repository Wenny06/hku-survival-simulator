import test from 'node:test';
import assert from 'node:assert/strict';
import {AudioManager} from '../src/audio.ts';
import {canFinishTrain} from '../src/game/narration.ts';

const flush=async()=>{for(let n=0;n<100;n++)await Promise.resolve()};
function rig({stalledManifest=false,stalledDecode=null}={}){
 const sources=[],signals=[];let release;const pending=new Promise(resolve=>{release=resolve});
 let delayed=true;
 const entries=['bgm_v58_home','bgm_v58_metro','amb_train','voice_arrival_hku','sfx_correct'].map(key=>({key,url:`/${key}.ogg`,kind:key.startsWith('voice')?'voice':key.startsWith('sfx')?'sfx':'loop',duration:10}));
 class Context{
  state='suspended';currentTime=0;destination={};
  async resume(){this.state='running'}async suspend(){this.state='suspended'}
  createGain(){return{gain:{value:1,cancelScheduledValues(){},setTargetAtTime(value){this.value=value}},connect(){},disconnect(){}}}
  createBufferSource(){const s={buffer:null,starts:0,stops:0,onended:null,connect(gain){s.gain=gain},disconnect(){},start(){this.starts++},stop(){this.stops++}};sources.push(s);return s}
  async decodeAudioData(bytes){const key=new TextDecoder().decode(bytes).slice(1).replace('.ogg','');if(delayed&&key===stalledDecode)await pending;return{key,duration:10}}
 }
 globalThis.window={AudioContext:Context};
 globalThis.fetch=async(url,options)=>{
  if(options?.signal)signals.push(options.signal);
  if(stalledManifest&&url==='/assets/v64/audio/manifest.json')return new Promise((resolve,reject)=>options?.signal?.addEventListener('abort',()=>reject(Error('aborted'))));
  return url.endsWith('manifest.json')?{ok:true,json:async()=>url==='/assets/audio/manifest.json'?entries:[]}:{ok:true,arrayBuffer:async()=>new TextEncoder().encode(url).buffer};
 };
 return{manager:new AudioManager(),signals,sources,release(){delayed=false;release()},started:key=>sources.filter(s=>s.starts&&s.buffer?.key===key)};
}

test('one stalled optional audio manifest does not silence every chapter indefinitely',async t=>{
 t.mock.timers.enable({apis:['setTimeout']});const r=rig({stalledManifest:true});r.manager.setScene('menu');let unlocked=false;void r.manager.unlock().then(()=>{unlocked=true});await flush();
 assert.equal(unlocked,false);t.mock.timers.tick(8000);await flush();
 assert.equal(unlocked,true,'valid manifests become usable after the bounded optional request');assert.equal(r.started('bgm_v58_home').length,1);assert.ok(r.signals.some(s=>s.aborted));
});

test('a stalled arrival decoder fails cleanly and cannot trap the player on the train',async t=>{
 t.mock.timers.enable({apis:['setTimeout']});const r=rig({stalledDecode:'voice_arrival_hku'});r.manager.setScene('train');await r.manager.unlock();await flush();const id=r.manager.playbackState.activeLoopIds.bgm_v58_metro;
 r.manager.voice('voice_arrival_hku');await flush();assert.equal(r.manager.voiceState.failed,false);assert.equal(canFinishTrain(20,10,r.manager.voiceState),false);
 t.mock.timers.tick(8000);await flush();assert.equal(r.manager.voiceState.failed,true);assert.equal(r.manager.voiceState.ended,true);assert.equal(canFinishTrain(20,10,r.manager.voiceState),true);assert.equal(r.manager.playbackState.activeLoopIds.bgm_v58_metro,id);assert.equal(r.manager.playbackState.activeLoopGains.bgm_v58_metro,.28*.75*.8);
 r.release();await flush();assert.equal(r.started('voice_arrival_hku').length,0,'late decode must not play over the next scene');
});

test('timed-out effect decoding is retryable, and its late result cannot create a stale or duplicate sound',async t=>{
 t.mock.timers.enable({apis:['setTimeout']});const r=rig({stalledDecode:'sfx_correct'});r.manager.setScene('menu');await r.manager.unlock();await flush();const id=r.manager.playbackState.activeLoopIds.bgm_v58_home;
 r.manager.play('sfx_correct');await flush();t.mock.timers.tick(8000);await flush();assert.equal(r.started('sfx_correct').length,0);
 r.release();await flush();assert.equal(r.started('sfx_correct').length,0);r.manager.play('sfx_correct');await flush();assert.equal(r.started('sfx_correct').length,1);assert.equal(r.manager.playbackState.activeLoopIds.bgm_v58_home,id);
});

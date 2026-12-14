import test from 'node:test';
import assert from 'node:assert/strict';
import {AudioManager} from '../src/audio.ts';

const flush=async()=>{for(let i=0;i<80;i++)await Promise.resolve()};
function rig(){
 const sources=[],gains=[],buffers=[],contexts=[];
 class Context{
  state='suspended';currentTime=0;sampleRate=8000;destination={};constructor(){contexts.push(this)}
  async resume(){this.state='running'}async suspend(){this.state='suspended'}
  createGain(){const node={gain:{value:1,cancelScheduledValues(){},setTargetAtTime(value){this.value=value}},connect(){},disconnect(){}};gains.push(node);return node}
  createBufferSource(){const source={buffer:null,starts:0,stops:0,onended:null,disconnected:0,connect(gain){this.gain=gain},disconnect(){this.disconnected++},start(){this.starts++},stop(){this.stops++}};sources.push(source);return source}
  createBuffer(channels,length,rate){const samples=new Float32Array(length),buffer={key:'generated',duration:length/rate,getChannelData(){return samples},samples};buffers.push(buffer);return buffer}
  async decodeAudioData(bytes){return{key:new TextDecoder().decode(bytes),duration:30}}
 }
 globalThis.window={AudioContext:Context};globalThis.fetch=async url=>url.endsWith('manifest.json')?{ok:true,json:async()=>url.includes('/v58/')?[{key:'bgm_v58_boss',url:'/boss.ogg',kind:'loop'}]:[]}:{ok:true,arrayBuffer:async()=>new TextEncoder().encode(url).buffer};
 const manager=new AudioManager();manager.setScene('boss');return{manager,sources,gains,buffers,contexts};
}

test('ready chime starts immediately with a gentle two-note envelope while the exact Boss music source continues',async()=>{
 const r=rig();await r.manager.unlock();await flush();const ids=r.manager.playbackState.activeLoopIds,bgm=r.sources.find(s=>s.buffer.key==='/boss.ogg');
 assert.ok(bgm);assert.equal(r.manager.playbackState.skillReadyCueCount,0);assert.equal(r.manager.skillReady(),true);assert.equal(r.manager.playbackState.skillReadyCueCount,1);
 const sound=r.sources.at(-1),buffer=r.buffers[0];assert.equal(sound.buffer,buffer);assert.equal(sound.starts,1);assert.equal(sound.gain.gain.value,.24);
 assert.ok(buffer.duration>=.38&&buffer.duration<.381);assert.equal(buffer.samples[0],0);
 assert.ok(buffer.samples.some(n=>Math.abs(n)>.1));assert.ok(Math.max(...buffer.samples.map(Math.abs))<.7);assert.equal(buffer.samples.at(-1),0);
 assert.equal(r.manager.playbackState.lastStartedEffect,'sfx_skill_ready_v95');assert.deepEqual(r.manager.playbackState.activeLoopIds,ids);assert.equal(bgm.starts,1);assert.equal(bgm.stops,0);
 assert.equal(r.manager.skillReady(),true);assert.equal(r.manager.playbackState.skillReadyCueCount,2);assert.equal(r.buffers.length,1,'the local chime buffer is reused without fetching');assert.equal(bgm.stops,0);
});

test('locked, muted, paused or suspended audio cannot queue a delayed ready sound',async()=>{
 const r=rig();assert.equal(r.manager.skillReady(),false);assert.equal(r.manager.playbackState.skillReadyCueCount,0);await r.manager.unlock();await flush();assert.equal(r.buffers.length,0);
 r.manager.setMuted(true);assert.equal(r.manager.skillReady(),false);r.manager.setMuted(false);r.manager.pause();assert.equal(r.manager.skillReady(),false);
 r.manager.resume();await flush();assert.equal(r.buffers.length,0);r.contexts[0].state='suspended';assert.equal(r.manager.skillReady(),false);assert.equal(r.manager.playbackState.skillReadyCueCount,0);r.contexts[0].state='running';assert.equal(r.manager.skillReady(),true);assert.equal(r.manager.playbackState.skillReadyCueCount,1);
 assert.equal(r.sources.filter(s=>s.buffer.key==='generated').length,1);
});

test('ready audio follows the existing master gain and scene cleanup without retiring shared background music',async()=>{
 const r=rig();await r.manager.unlock();await flush();r.manager.setVolume(.2);assert.equal(r.gains[0].gain.value,.2);
 const ids=r.manager.playbackState.activeLoopIds;assert.equal(r.manager.skillReady(),true);const cue=r.sources.at(-1);
 r.manager.setScene('boss:complete');await flush();assert.equal(cue.stops,1);assert.deepEqual(r.manager.playbackState.activeLoopIds,ids);
 r.manager.setMuted(true);assert.equal(r.gains[0].gain.value,0);assert.equal(r.manager.skillReady(),false);assert.equal(r.manager.playbackState.skillReadyCueCount,1);
});

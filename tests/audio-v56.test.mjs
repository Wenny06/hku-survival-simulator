import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {AudioManager} from '../src/audio.ts';
const manifest=JSON.parse(readFileSync('public/assets/v56/audio/manifest.json','utf8'));
const old=['bgm','bgm_journal','bgm_v52_morning','bgm_v52_wakeup','bgm_v52_metro','bgm_v52_train','bgm_v52_class','bgm_v52_incident','bgm_runner_fast','bgm_boss_tense','amb_classroom','amb_alarm','amb_alarm_grip','amb_metro','amb_train','amb_steps_light','amb_escalator','amb_v52_incident'].map(key=>({key,url:'/'+key+'.wav',kind:'loop'}));
const flush=async()=>{for(let i=0;i<40;i++)await Promise.resolve()};
function rig({pendingKey=null,blocked=false}={}){
 let release,denied=blocked;const gate=new Promise(r=>{release=r}),sources=[],contexts=[],requests=[];
 class Context{
  state='suspended';currentTime=0;destination={};constructor(){contexts.push(this)}
  async resume(){if(denied)throw Error('Gesture required');this.state='running'}async suspend(){this.state='suspended'}
  createGain(){return{gain:{value:1,cancelScheduledValues(){},setTargetAtTime(v){this.value=v}},connect(){},disconnect(){}}}
  createBufferSource(){const s={buffer:null,starts:0,stops:0,onended:null,gain:null,connect(g){s.gain=g},disconnect(){},start(){s.starts++},stop(){s.stops++}};sources.push(s);return s}
  async decodeAudioData(bytes){const key=new TextDecoder().decode(bytes).split('/').at(-1).replace(/\.(wav|ogg)$/,'');if(key===pendingKey)await gate;return{key,duration:manifest.find(e=>e.key===key)?.duration||1}}
 }
 globalThis.window={AudioContext:Context};globalThis.fetch=async url=>{requests.push(url);return url.endsWith('manifest.json')?{ok:true,json:async()=>url.includes('/v56/')?manifest:url.includes('/v52/')?old:[]}:{ok:true,arrayBuffer:async()=>new TextEncoder().encode(url).buffer}};
 const manager=new AudioManager();return{manager,sources,contexts,requests,release,allow(){denied=false},active:()=>sources.filter(s=>s.starts&&!s.stops).map(s=>s.buffer.key).sort(),started:key=>sources.filter(s=>s.starts&&s.buffer?.key===key)};
}

test('original soothing music and distinct scene Foley are valid bounded local PCM with continuous loop boundaries',()=>{
 assert.deepEqual(manifest.map(e=>e.key),['bgm_v56_healing','amb_v56_breeze','amb_v56_rain','amb_v56_leaves']);assert.equal(new Set(manifest.map(e=>e.sha256)).size,4);assert.equal(manifest[0].bpm,72);assert.ok(manifest[0].duration>50);for(const e of manifest){assert.equal(e.kind,'loop');assert.equal(e.source,'scripts/create_audio_v56.py');assert.match(e.origin,/no sampled song/)}
 const checked=execFileSync('python',['-c',`import json,wave,hashlib,numpy as np
rows=json.load(open('public/assets/v56/audio/manifest.json'))
for a in rows:
 encoded='public'+a['url'];assert hashlib.sha256(open(encoded,'rb').read()).hexdigest()==a['sha256']
 p='public'+a['masterUrl'];assert hashlib.sha256(open(p,'rb').read()).hexdigest()==a['masterSha256']
 with wave.open(p) as w:
  assert w.getnchannels()==a['channels'] and w.getsampwidth()==2 and w.getframerate()==32000
  x=np.frombuffer(w.readframes(w.getnframes()),dtype='<i2').reshape(-1,a['channels'])/32768
  assert abs(len(x)/32000-a['duration'])<.000002
  assert .08<np.sqrt(np.mean(x*x))<.17
  assert .3<abs(x).max()<.8
  assert abs(np.mean(x))<.0001
  # Circular tails/noise: the wrap is smaller than ordinary high-percentile adjacent changes.
  assert np.max(abs(x[0]-x[-1]))<np.percentile(abs(np.diff(x,axis=0)),99)*1.2+.002
  if a['key'].startswith('amb'):
   assert a['duration']==18
   spectrum=abs(np.fft.rfft(x[:,0]));assert max(spectrum)/sum(spectrum)<.015
print('4 valid original loop masters')`],{encoding:'utf8'});assert.match(checked,/4 valid original loop masters/);
});
test('legacy home and journal variants retain one healing theme with no weather Foley',async()=>{
 const r=rig();r.manager.setScene('menu');await r.manager.unlock();await flush();assert.deepEqual(r.active(),['bgm_v56_healing']);assert.ok(r.requests.includes('/assets/v56/audio/manifest.json'));
 for(const scene of ['journal','journal:day','journal:rain','journal:sunset','sleep']){r.manager.setScene(scene);await flush();assert.deepEqual(r.active(),['bgm_v56_healing'],scene)}
 assert.equal(r.started('bgm_journal').length,0);assert.equal(r.started('bgm_v56_healing').length,1);
});
test('equipped legacy home weather changes only visuals and never requests weather audio',async()=>{
 const r=rig();await r.manager.unlock();
 for(const scene of ['menu:day','menu:rain','menu:sunset','menu:night','menu:rain']){r.manager.setScene(scene);await flush();assert.deepEqual(r.active(),['bgm_v56_healing'],scene)}
 for(const key of ['amb_v56_breeze','amb_v56_rain','amb_v56_leaves']){assert.equal(r.started(key).length,0);assert.ok(!r.requests.some(url=>url.endsWith('/'+key+'.wav')||url.endsWith('/'+key+'.ogg')))}
});
test('changing legacy home weather during pause preserves suspended music and cannot start ambience',async()=>{
 const r=rig({pendingKey:'amb_v56_rain'});r.manager.setScene('menu:rain');const unlock=r.manager.unlock();await flush();
 r.manager.pause();r.manager.setScene('menu:sunset');r.release();await unlock;await flush();assert.equal(r.started('amb_v56_rain').length,0);assert.deepEqual(r.active(),['bgm_v56_healing']);assert.equal(r.contexts[0].state,'suspended');
 r.manager.resume();await flush();assert.deepEqual(r.active(),['bgm_v56_healing']);assert.equal(r.manager.playbackState.scene,'menu:sunset');
 r.manager.setScene('classroom');await flush();assert.ok(!r.active().some(k=>/^amb_v56|bgm_v56/.test(k)));
});
test('first-gesture mute and pause remain respected without any loading ambience',async()=>{
 const blocked=rig({blocked:true});blocked.manager.setScene('journal:rain');blocked.manager.tryAutostart();await flush();assert.deepEqual(blocked.active(),[]);assert.equal(blocked.manager.playbackState.autoplayBlocked,true);blocked.allow();await blocked.manager.unlock();await flush();assert.deepEqual(blocked.active(),['bgm_v56_healing']);blocked.manager.setMuted(true);assert.equal(blocked.manager.playbackState.audible,false);blocked.manager.setMuted(false);assert.equal(blocked.manager.playbackState.audible,true);
 const r=rig();r.manager.setScene('journal:rain');await r.manager.unlock();r.manager.pause();r.manager.setScene('journal:sunset');await flush();assert.deepEqual(r.active(),['bgm_v56_healing']);assert.equal(r.contexts[0].state,'suspended');r.manager.resume();await flush();assert.deepEqual(r.active(),['bgm_v56_healing']);assert.equal(r.contexts[0].state,'running');
});
test('legacy chapter routing also keeps travel and incidents inside the same major chapter',async()=>{
 const r=rig();await r.manager.unlock();for(const [scene,music]of[['sleep','bgm_v56_healing'],['demo:alarm','bgm_v52_wakeup'],['metro','bgm_v52_metro'],['train','bgm_v52_metro'],['runner','bgm_runner_fast'],['runner:event','bgm_runner_fast'],['runner:dialogue','bgm_runner_fast'],['classroom','bgm_v52_class'],['demo:boss','bgm_boss_tense']]){r.manager.setScene(scene);await flush();assert.ok(r.active().includes(music),scene);assert.ok(!r.active().some(k=>/^amb_v56/.test(k)),scene)}
});

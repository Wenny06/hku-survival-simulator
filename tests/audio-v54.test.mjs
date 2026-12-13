import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {AudioManager} from '../src/audio.ts';
const manifest=JSON.parse(readFileSync('public/assets/v54/audio/manifest.json','utf8'));
const flush=async()=>{for(let i=0;i<30;i++)await Promise.resolve()};
function rig({pendingKey=null}={}){
 const sources=[],requests=[];let release;const gate=new Promise(r=>{release=r});
 class Context{
  state='suspended';currentTime=0;destination={};async resume(){this.state='running'}async suspend(){this.state='suspended'}
  createGain(){return{gain:{value:1,cancelScheduledValues(){},setTargetAtTime(v){this.value=v}},connect(){},disconnect(){}}}
  createBufferSource(){const s={buffer:null,starts:0,stops:0,onended:null,connect(){},disconnect(){},start(){s.starts++},stop(){s.stops++}};sources.push(s);return s}
  async decodeAudioData(bytes){const key=new TextDecoder().decode(bytes).split('/').at(-1).replace('.wav','');if(key===pendingKey)await gate;return{key,duration:manifest.find(e=>e.key===key)?.duration||1}}
 }
 globalThis.window={AudioContext:Context};globalThis.fetch=async url=>{requests.push(url);return url.endsWith('manifest.json')?{ok:true,json:async()=>url.includes('/v54/')?manifest:[{key:'amb_classroom',url:'/amb_classroom.wav',kind:'loop'}]}:{ok:true,arrayBuffer:async()=>new TextEncoder().encode(url).buffer}};
 const manager=new AudioManager();return{manager,sources,requests,release,started:key=>sources.filter(s=>s.buffer?.key===key&&s.starts)};
}
test('new cute mouth and snore effects are local unique PCM with physical Foley envelopes, bounded peaks and compatible durations',()=>{
 assert.deepEqual(manifest.map(e=>e.key),['sfx_v54_eat_burger','sfx_v54_eat_fries','sfx_v54_eat_cola','sfx_v54_snore']);assert.equal(new Set(manifest.map(e=>e.sha256)).size,4);
 for(const row of manifest){assert.equal(row.kind,'sfx');assert.equal(row.source,'scripts/create_audio_v54.py');assert.match(row.origin,/nonverbal mouth\/breath Foley/);assert.match(row.origin,/no sampled recording/);assert.ok(row.key==='sfx_v54_snore'?row.duration>1.7&&row.duration<2.4:row.duration>=1.2&&row.duration<=1.35)}
 const output=execFileSync('python',['-c',`import json,wave,hashlib,numpy as np
rows=json.load(open('public/assets/v54/audio/manifest.json'))
for a in rows:
 p='public'+a['url'];assert hashlib.sha256(open(p,'rb').read()).hexdigest()==a['sha256']
 with wave.open(p) as w:
  assert w.getnchannels()==1 and w.getsampwidth()==2 and w.getframerate()==44100
  x=np.frombuffer(w.readframes(w.getnframes()),dtype='<i2')/32768
  assert abs(len(x)/w.getframerate()-a['duration'])<1e-6
  assert .03<np.sqrt(np.mean(x*x))<.18
  assert .25<max(abs(x))<.85
  assert abs(x[0])<.001 and abs(x[-1])<.001
  # Genuine time-varying friction/breath texture, not a pure sine UI pip.
  spec=np.abs(np.fft.rfft(x));assert max(spec)/sum(spec)<.03
  levels=[np.sqrt(np.mean(c*c)) for c in np.array_split(x,16)]
  assert max(levels)>min(levels)*3
print('4 unique bounded original Foley waveforms')`],{encoding:'utf8'});assert.match(output,/4 unique bounded original Foley/);
});
test('the classroom mixer suppresses all retired nap and food Foley without requesting or starting those sounds',async()=>{
 const r=rig();r.manager.setScene('classroom');await r.manager.unlock();await flush();for(const e of manifest){r.manager.play(e.key,.5);r.manager.voice(e.key)}await flush();assert.ok(r.requests.includes('/assets/v54/audio/manifest.json'));for(const e of manifest){assert.equal(r.started(e.key).length,0,e.key);assert.equal(r.requests.includes(e.url),false,e.key)}assert.equal(r.started('amb_classroom').length,1);
});
test('later naps and eating in the classroom demonstration remain silent through pause and repeat input',async()=>{
 const r=rig({pendingKey:'sfx_v54_snore'});r.manager.setScene('demo:classroom');await r.manager.unlock();
 for(let i=0;i<3;i++){r.manager.play('sfx_v54_snore');r.manager.play('sfx_v54_eat_burger');r.manager.stopEffect('sfx_v54_snore');r.manager.pause();r.manager.resume()}r.release();await flush();
 for(const e of manifest){assert.equal(r.started(e.key).length,0);assert.equal(r.requests.includes(e.url),false)}assert.equal(r.started('amb_classroom').length,1);assert.equal(r.started('amb_classroom')[0].stops,0);
});

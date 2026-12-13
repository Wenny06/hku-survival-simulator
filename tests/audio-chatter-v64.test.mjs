import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {AudioManager} from '../src/audio.ts';
import {FIXED_CAST} from '../src/game/fixed-cast.ts';

const updated=JSON.parse(readFileSync('public/assets/v64/audio/manifest.json','utf8'));
const previous=JSON.parse(readFileSync('public/assets/v50/audio/manifest.json','utf8'));
const flush=async()=>{for(let n=0;n<90;n++)await Promise.resolve()};

test('only the two female base voices are replaced, covering all eight female appearances',()=>{
 assert.deepEqual(updated.map(row=>row.key),['F01','F02'].flatMap(id=>Array.from({length:6},(_,n)=>`sfx_v50_babble_${id}_${n}`)));
 assert.deepEqual(FIXED_CAST.filter(s=>s.base.startsWith('F')).map(s=>s.id),['U01','U02','U04','U06','U08','U10']);
 assert.equal(2+FIXED_CAST.filter(s=>s.base.startsWith('F')).length,8);
 for(const row of updated){
  assert.equal(row.kind,'sfx');assert.match(row.url,/^\/assets\/v64\/audio\/sfx_v50_babble_F0[12]_[0-5]\.wav$/);
  assert.equal(row.source,'scripts/create_audio_v64.py');assert.match(row.origin,/Original local feminine/);
  assert.equal(createHash('sha256').update(readFileSync('public'+row.url)).digest('hex'),row.sha256);
  assert.equal(row.duration,previous.find(old=>old.key===row.key).duration);
 }
});

test('the actual female syllables have soft edges, higher voiced pitch and no increase in RMS loudness',()=>{
 const result=execFileSync('python',['-c',`import json,wave,numpy as np
rows=json.load(open('public/assets/v64/audio/manifest.json'))
for row in rows:
 with wave.open('public'+row['url']) as w:
  assert w.getframerate()==24000 and w.getnchannels()==1 and w.getsampwidth()==2
  x=np.frombuffer(w.readframes(w.getnframes()),dtype='<i2')/32768
 with wave.open('public/assets/v50/audio/'+row['key']+'.wav') as w:
  old=np.frombuffer(w.readframes(w.getnframes()),dtype='<i2')/32768
 assert len(x)==len(old) and x[0]==0 and x[-1]==0
 rms=float(np.sqrt(np.mean(x*x)))
 assert .10<rms<=.1551 and rms<=np.sqrt(np.mean(old*old))+.0001
 assert abs(x).max()<.401 and abs(x.mean())<.001
 voiced=x[round(len(x)*.2):round(len(x)*.8)]
 ac=np.correlate(voiced,voiced,'full')[len(voiced)-1:]
 lo,hi=round(24000/450),round(24000/250)
 pitch=24000/(lo+int(np.argmax(ac[lo:hi+1])))
 assert (320<pitch<345) if '_F01_' in row['key'] else (350<pitch<380)
 assert np.sqrt(np.mean(x[-120:]*x[-120:]))<.02
print('12 softly voiced female syllables checked')`],{encoding:'utf8'});
 assert.match(result,/12 softly voiced female syllables checked/);
});

function rig(){
 const sources=[],requests=[];
 class Context{
  state='suspended';currentTime=0;destination={};
  async resume(){this.state='running'}async suspend(){this.state='suspended'}
  createGain(){return{gain:{value:1,cancelScheduledValues(){},setTargetAtTime(value){this.value=value}},connect(){},disconnect(){}}}
  createBufferSource(){const s={buffer:null,starts:0,stops:0,onended:null,connect(gain){this.gain=gain},disconnect(){},start(){this.starts++},stop(){this.stops++}};sources.push(s);return s}
  async decodeAudioData(bytes){return{url:new TextDecoder().decode(bytes),duration:.12}}
 }
 globalThis.window={AudioContext:Context};
 globalThis.fetch=async url=>{requests.push(url);return url.endsWith('manifest.json')?{ok:true,json:async()=>url.includes('/v64/')?updated:url.includes('/v50/')?previous:url.includes('/v58/')?[{key:'bgm_v58_home',kind:'loop',url:'/bgm_v58_home.ogg'}]:[]}:{ok:true,arrayBuffer:async()=>new TextEncoder().encode(url).buffer}};
 return{manager:new AudioManager(),sources,requests};
}

test('female replacements use their new URLs without restarting or ducking the music; male/professor stay on their old assets',async()=>{
 const r=rig();r.manager.setScene('menu:day');await r.manager.unlock();await flush();
 const before=r.manager.playbackState.activeLoopIds,gains=r.manager.playbackState.activeLoopGains;
 for(const speaker of ['F01','F02','M01','M02','prof']){
  for(let n=0;n<6;n++){r.manager.play(`sfx_v50_babble_${speaker}_${n}`,.16);await flush()}
 }
 for(const row of updated)assert.ok(r.requests.includes(row.url),row.key);
 for(const speaker of ['M01','M02','prof'])for(let n=0;n<6;n++)assert.ok(r.requests.includes(`/assets/v50/audio/sfx_v50_babble_${speaker}_${n}.wav`));
 assert.deepEqual(r.manager.playbackState.activeLoopIds,before);assert.deepEqual(r.manager.playbackState.activeLoopGains,gains);
 assert.equal(r.sources.filter(s=>s.buffer?.url==='/bgm_v58_home.ogg').length,1);
 const music=r.sources.find(s=>s.buffer?.url==='/bgm_v58_home.ogg');assert.equal(music.stops,0);
 assert.equal(r.sources.find(s=>s.buffer?.url===updated[0].url).gain.gain.value,.16*.5);
 const count=r.sources.length;r.manager.pause();r.manager.play(updated[0].key);await flush();assert.equal(r.sources.length,count);
});

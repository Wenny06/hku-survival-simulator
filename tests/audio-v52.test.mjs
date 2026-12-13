import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {AudioManager} from '../src/audio.ts';
const manifest=JSON.parse(readFileSync('public/assets/v52/audio/manifest.json','utf8'));
const old=['bgm','bgm_journal','bgm_runner_fast','bgm_boss_tense','amb_classroom','amb_alarm','amb_alarm_grip','amb_metro','amb_train','amb_steps_light','amb_escalator'].map(key=>({key,url:'/'+key+'.wav',kind:'loop'}));
const flush=async()=>{for(let i=0;i<30;i++)await Promise.resolve()};
function rig({blocked=false,pendingKey=null,pendingResume=false}={}){
 let denied=blocked,release;const gate=new Promise(r=>{release=r}),sources=[],contexts=[];
 class Context{
  state='suspended';currentTime=0;destination={};resumeCalls=0;constructor(){contexts.push(this)}
  async resume(){this.resumeCalls++;if(denied)throw Error('User gesture required');if(pendingResume&&this.resumeCalls===1)await gate;this.state='running'}async suspend(){this.state='suspended'}
  createGain(){return{gain:{value:1,cancelScheduledValues(){},setTargetAtTime(v){this.value=v}},connect(){},disconnect(){}}}
  createBufferSource(){const s={buffer:null,starts:0,stops:0,onended:null,connect(){},disconnect(){},start(){s.starts++},stop(){s.stops++}};sources.push(s);return s}
  async decodeAudioData(bytes){const key=new TextDecoder().decode(bytes).split('/').at(-1).replace('.wav','');if(key===pendingKey)await gate;return{key,duration:1}}
 }
 globalThis.window={AudioContext:Context};
 globalThis.fetch=async url=>url.endsWith('manifest.json')?{ok:true,json:async()=>[...old,...manifest,{key:'prof_question',kind:'voice',url:'/prof_question.wav'}]}:{ok:true,arrayBuffer:async()=>new TextEncoder().encode(url).buffer};
 const manager=new AudioManager();return{manager,sources,contexts,allow(){denied=false},release,starts:key=>sources.filter(s=>s.buffer?.key===key&&s.starts).length};
}
test('default sound is on, denied autoplay is reported honestly, first allowed unlock starts the selected scene once',async()=>{
 const r=rig({blocked:true});assert.equal(r.manager.muted,false);r.manager.setScene('demo:metro');r.manager.tryAutostart();await flush();
 assert.equal(r.manager.playbackState.autoplayAttempted,true);assert.equal(r.manager.playbackState.autoplayBlocked,true);assert.equal(r.manager.playbackState.unlocked,false);assert.equal(r.manager.playbackState.audible,false);assert.equal(r.sources.filter(s=>s.starts).length,0);
 r.allow();await r.manager.unlock();await flush();assert.equal(r.manager.playbackState.audible,true);assert.equal(r.manager.playbackState.autoplayBlocked,false);assert.equal(r.starts('amb_metro'),1);assert.equal(r.starts('bgm_v52_metro'),1);
 const resumes=r.contexts[0].resumeCalls;await Promise.all(Array.from({length:8},()=>r.manager.unlock()));await flush();assert.equal(r.starts('bgm_v52_metro'),1);assert.equal(r.contexts[0].resumeCalls,resumes);r.manager.setMuted(true);assert.equal(r.manager.playbackState.audible,false);
});
test('a genuine gesture can retry while the browser leaves its initial autoplay resume pending',async()=>{
 const r=rig({pendingResume:true});r.manager.setScene('demo:metro');r.manager.tryAutostart();await flush();assert.equal(r.manager.playbackState.audible,false);
 await r.manager.unlock();await flush();assert.equal(r.manager.playbackState.audible,true);assert.equal(r.contexts[0].resumeCalls,2);assert.equal(r.starts('bgm_v52_metro'),1);
 r.release();await flush();assert.equal(r.starts('bgm_v52_metro'),1);
});
test('each demonstration has audible appropriate chapter music and dialogue/incident scenes retain their major chapter underscore',async()=>{
 const r=rig();r.manager.setScene('demo:alarm');await r.manager.unlock();await flush();assert.equal(r.starts('bgm_v52_wakeup'),1);assert.equal(r.starts('amb_alarm'),1);
 for(const [scene,music]of[['demo:metro','bgm_v52_metro'],['demo:runner','bgm_runner_fast'],['demo:classroom','bgm_v52_class'],['demo:boss','bgm_boss_tense'],['runner:event','bgm_runner_fast'],['runner:dialogue','bgm_runner_fast'],['train','bgm_v52_metro']]){r.manager.setScene(scene);await flush();assert.ok(r.starts(music)>=1,scene);assert.equal(r.sources.filter(s=>s.starts&&!s.stops&&s.buffer?.key===music).length,1,scene)}
 r.manager.setScene('demo:classroom');r.manager.voice('prof_question');r.manager.play('prof_question');await flush();assert.equal(r.starts('prof_question'),0);
});
test('a paused demo never starts an old decoded loop; resume starts its current scene without duplication',async()=>{
 const r=rig({pendingKey:'bgm_v52_metro'});r.manager.setScene('demo:metro');const unlock=r.manager.unlock();await flush();r.manager.pause();r.release();await unlock;await flush();assert.equal(r.starts('bgm_v52_metro'),0);
 r.manager.setScene('runner:event');await flush();assert.equal(r.starts('bgm_runner_fast'),0);r.manager.resume();await flush();assert.equal(r.starts('bgm_runner_fast'),1);assert.equal(r.starts('bgm_v52_metro'),0);r.manager.resume();await flush();assert.equal(r.starts('bgm_runner_fast'),1);
});
test('new music and urgency feedback are local nonempty original PCM with matching duration and no clipped samples',()=>{
 assert.equal(manifest.length,15);assert.equal(new Set(manifest.map(a=>a.key)).size,15);for(const key of['sfx_v52_crisis','sfx_v52_resolved','sfx_v52_skill_warning','sfx_v52_book_flap','sfx_v52_clock_release','sfx_v52_return_chapter'])assert.ok(manifest.some(a=>a.key===key));
 for(const a of manifest){assert.match(a.origin,/Original local/);assert.match(a.origin,/no human voice/);assert.equal(a.source,'scripts/create_audio_v52.py')}
 const checked=execFileSync('python',['-c',`import json,wave,array,hashlib
from pathlib import Path
rows=json.load(open('public/assets/v52/audio/manifest.json'))
for a in rows:
 p=Path('public'+a['url'])
 assert hashlib.sha256(p.read_bytes()).hexdigest()==a['sha256'],a['key']
 with wave.open(str(p)) as f:
  assert f.getnchannels()==1 and f.getsampwidth()==2
  assert abs(f.getnframes()/f.getframerate()-a['duration'])<.000002
  values=array.array('h',f.readframes(f.getnframes()))
  assert 100<max(map(abs,values))<32767,a['key']
print('15 valid original PCM tracks')`],{encoding:'utf8'});assert.match(checked,/15 valid original PCM/);
});

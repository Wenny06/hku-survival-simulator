import test from 'node:test';
import assert from 'node:assert/strict';
import { AudioManager } from '../src/audio.ts';

const entries = [
  ...['amb_classroom', 'amb_metro', 'amb_train', 'amb_steps', 'amb_escalator', 'bgm'].map(key => ({ key, kind: 'loop', url: `/${key}.ogg` })),
  ...['prof_question', 'prof_call', 'student_homework', 'next_hku_yue', 'next_hku_zh', 'next_hku_en'].map(key => ({ key, kind: 'voice', url: `/${key}.ogg` })),
  { key: 'sfx_write', kind: 'sfx', url: '/sfx_write.ogg' },
];
const tick = async () => { for (let i = 0; i < 20; i++) await Promise.resolve(); };
const gate = () => { let resolve; const promise = new Promise(r => resolve = r); return { promise, resolve }; };

function setup({ manifestGate, decodeGates = {}, failOgg = [], customEntries = [] } = {}) {
  const sources = [], requests = [], contexts = [], decodes = [], gains = [], runtimeEntries = [...entries,...customEntries];
  class Context {
    state = 'suspended'; currentTime = 0; destination = {};
    constructor() { contexts.push(this); }
    async resume() { this.state = 'running'; }
    async suspend() { this.state = 'suspended'; }
    createGain() { const gain = { gain: { value: 1, cancelScheduledValues() {}, setTargetAtTime(value) { this.value = value; } }, connect() {}, disconnect() {} }; gains.push(gain); return gain; }
    createBufferSource() {
      const source = { buffer: null, loop: false, onended: null, starts: [], stops: 0, disconnected: 0,
        connect(gain) { this.gainNode = gain; }, disconnect() { this.disconnected++; },
        start: () => source.starts.push(this.state), stop: () => source.stops++ };
      sources.push(source); return source;
    }
    async decodeAudioData(bytes) {
      const url = new TextDecoder().decode(bytes);
      const key = url.split('/').at(-1).replace(/^synth_/, '').replace(/\.(ogg|wav|mp3)$/, '');
      decodes.push(url);
      if (failOgg.includes(key) && url.endsWith('.ogg')) throw new Error('Unsupported Ogg');
      if (decodeGates[key]) await decodeGates[key].promise;
      return { key, duration: runtimeEntries.findLast(e=>e.key===key)?.duration || 2 };
    }
  }
  globalThis.window = { AudioContext: Context };
  globalThis.fetch = async url => {
    requests.push(url);
    if (url.endsWith('manifest.json')) return { ok: true, json: async () => { if (manifestGate) await manifestGate.promise; return runtimeEntries; } };
    return { ok: true, arrayBuffer: async () => new TextEncoder().encode(url).buffer };
  };
  const manager = new AudioManager();
  const started = key => sources.filter(source => source.buffer?.key === key && source.starts.length);
  const voiceStarts = () => sources.filter(source => source.starts.length && runtimeEntries.some(entry => entry.kind === 'voice' && entry.key === source.buffer?.key));
  return { manager, sources, requests, contexts, started, voiceStarts, decodes, gains };
}

test('classroom, class, quiz, lecture, and chapter 4 block direct and play-routed voices; effects and ambience still start', async () => {
  for (const scene of ['classroom', 'class:quiz', 'quiz', 'lecture:active', 'chapter-4', 'boss', 'boss-tutorial']) {
    const rig = setup(); rig.manager.setScene(scene); await rig.manager.unlock(); await tick();
    rig.manager.voice('prof_question'); rig.manager.play('prof_call'); rig.manager.voice('sfx_write'); rig.manager.play('next_hku_yue');
    rig.manager.play('sfx_write'); await tick();
    assert.equal(rig.voiceStarts().length, 0, scene);
    assert.equal(rig.started('amb_classroom').length, 1, scene);
    assert.equal(rig.started('sfx_write').length, 1, scene);
    assert.equal(rig.requests.some(url => /prof_|next_hku/.test(url)), false, scene);
  }
});

test('play(voice) during a pending manifest is blocked before it can become an effect', async () => {
  const manifestGate = gate(); const rig = setup({ manifestGate }); rig.manager.setScene('classroom');
  const unlocked = rig.manager.unlock(); await tick(); rig.manager.play('prof_call'); rig.manager.voice('prof_question');
  manifestGate.resolve(); await unlocked; await tick();
  assert.equal(rig.voiceStarts().length, 0); assert.equal(rig.started('amb_classroom').length, 1);
});

test('entering class stops an outside voice and cancels its pending replacement', async () => {
  const pending = gate(); const rig = setup({ decodeGates: { student_homework: pending } });
  rig.manager.setScene('runner:still'); await rig.manager.unlock(); rig.manager.voice('next_hku_en'); await tick();
  const active = rig.started('next_hku_en')[0]; assert.ok(active);
  rig.manager.voice('student_homework'); await tick(); rig.manager.setScene('classroom');
  pending.resolve(); await tick();
  assert.equal(active.stops, 1); assert.equal(active.onended, null);
  assert.equal(rig.started('student_homework').length, 0); assert.equal(rig.started('amb_classroom').length, 1);
});

test('changing to class during an old loop decode leaves only the classroom loop', async () => {
  const pending = gate(); const rig = setup({ decodeGates: { amb_metro: pending } });
  rig.manager.setScene('metro'); const unlocked = rig.manager.unlock(); await tick();
  rig.manager.setScene('classroom'); pending.resolve(); await unlocked; await tick();
  assert.equal(rig.started('amb_metro').length, 0); assert.equal(rig.started('bgm').length, 0);
  assert.equal(rig.started('amb_classroom').length, 1);
});

test('classroom restriction survives stopAll, pause and resume; leaving class restores outside speech', async () => {
  const rig = setup(); rig.manager.setScene('classroom'); await rig.manager.unlock(); await tick();
  const ambience = rig.started('amb_classroom')[0]; rig.manager.pause(); await tick();
  assert.equal(rig.contexts[0].state, 'suspended'); rig.manager.voice('prof_call'); rig.manager.resume(); await tick();
  assert.equal(rig.contexts[0].state, 'running'); assert.equal(rig.started('amb_classroom').length, 1); assert.equal(ambience.stops, 0);
  rig.manager.stopAll(); rig.manager.voice('prof_call'); rig.manager.play('prof_question'); await tick();
  assert.equal(rig.voiceStarts().length, 0); assert.equal(ambience.stops, 1);
  rig.manager.setScene('train'); rig.manager.voice('next_hku_yue'); await tick();
  assert.equal(rig.started('next_hku_yue').length, 1); assert.equal(rig.started('amb_train').length, 1);
});

test('MTR voice replacement, ducking, mute, volume, and pause/resume preserve playback', async () => {
  const rig = setup(); rig.manager.setScene('metro'); await rig.manager.unlock(); await tick();
  rig.manager.voice('next_hku_yue'); await tick(); const first = rig.started('next_hku_yue')[0]; assert.ok(first);
  assert.equal(rig.started('amb_metro')[0].gainNode.gain.value, .46 * .18);
  assert.equal(rig.started('bgm')[0].gainNode.gain.value, .22 * .75 * .8 * .18);
  rig.manager.play('next_hku_zh'); await tick(); assert.equal(first.stops, 1);
  const second = rig.started('next_hku_zh')[0]; assert.ok(second);
  rig.manager.pause(); await tick(); assert.equal(rig.contexts[0].state, 'suspended'); assert.equal(second.stops, 0);
  rig.manager.setMuted(true); assert.equal(rig.manager.muted, true); rig.manager.setVolume(.3); rig.manager.setMuted(false);
  assert.equal(rig.gains[0].gain.value, .3);
  rig.manager.resume(); await tick(); assert.equal(rig.contexts[0].state, 'running'); assert.equal(rig.started('next_hku_zh').length, 1);
  assert.equal(rig.started('amb_metro').length, 1); assert.equal(rig.started('bgm').length, 1);
  second.onended();
  assert.equal(rig.started('amb_metro')[0].gainNode.gain.value, .46);
  assert.equal(rig.started('bgm')[0].gainNode.gain.value, .22 * .75 * .8);
  rig.manager.voice('next_hku_en'); await tick(); assert.equal(rig.started('next_hku_en').length, 1);
});

test('outside voice decoded while paused waits in the suspended context and resumes without restart', async () => {
  const pending = gate(); const rig = setup({ decodeGates: { next_hku_en: pending } });
  rig.manager.setScene('train'); await rig.manager.unlock(); rig.manager.voice('next_hku_en'); await tick();
  rig.manager.pause(); await tick(); pending.resolve(); await tick();
  const voice = rig.started('next_hku_en')[0]; assert.ok(voice); assert.deepEqual(voice.starts, ['suspended']);
  rig.manager.resume(); await tick(); assert.deepEqual(voice.starts, ['suspended']); assert.equal(voice.stops, 0);
});

test('WAV fallback stays environmental and supports the same voice-free scene guard', async () => {
  const rig = setup({ failOgg: ['amb_classroom'] }); rig.manager.setScene('classroom'); await rig.manager.unlock(); await tick();
  rig.manager.voice('prof_question'); await tick();
  assert.ok(rig.decodes.includes('/assets/audio/masters/synth_amb_classroom.wav'));
  assert.equal(rig.started('amb_classroom').length, 1); assert.equal(rig.voiceStarts().length, 0);
});


test('a recorded arrival exposes the actual audio clock, pause state and a complete end event', async()=>{
 const pending=gate(),rig=setup({decodeGates:{voice_arrival_admiralty:pending},customEntries:[{key:'voice_arrival_admiralty',kind:'voice',url:'/voice_arrival_admiralty.mp3',duration:64.776}]});rig.manager.setScene('train');await rig.manager.unlock();rig.manager.voice('voice_arrival_admiralty');await tick();assert.equal(rig.manager.voiceState.started,false);assert.equal(rig.manager.voiceState.ended,false);pending.resolve();await tick();assert.equal(rig.manager.voiceState.started,true);rig.contexts[0].currentTime=33.4;assert.equal(rig.manager.voiceState.elapsed,33.4);rig.manager.pause();await tick();assert.equal(rig.contexts[0].state,'suspended');assert.equal(rig.manager.voiceState.elapsed,33.4);rig.manager.resume();await tick();rig.contexts[0].currentTime=64.776;rig.started('voice_arrival_admiralty')[0].onended();assert.equal(rig.manager.voiceState.ended,true);assert.equal(rig.manager.voiceState.elapsed,64.776);rig.manager.setScene('runner');assert.equal(rig.manager.voiceState,null);
});
test('runner, boss and the final alarm grip select their distinct local music and ambience',async()=>{
 const modern=['bgm_runner_fast','amb_steps_light','bgm_boss_tense','amb_alarm_grip'].map(key=>({key,kind:'loop',url:`/${key}.mp3`}));const rig=setup({customEntries:modern});rig.manager.setScene('runner:steps');await rig.manager.unlock();await tick();assert.equal(rig.started('bgm_runner_fast').length,1);assert.equal(rig.started('amb_steps_light').length,1);rig.manager.setScene('boss');await tick();assert.equal(rig.started('bgm_boss_tense').length,1);rig.manager.voice('next_hku_en');await tick();assert.equal(rig.voiceStarts().length,0);rig.manager.setScene('alarm:grip');await tick();assert.equal(rig.started('amb_alarm_grip').length,1);
});
test('legacy Ogg decode failure falls back to its declared new local master',async()=>{
 const rig=setup({failOgg:['sfx_charge_full'],customEntries:[{key:'sfx_charge_full',kind:'sfx',url:'/sfx_charge_full.ogg',masterUrl:'/assets/v45/audio/masters/sfx_charge_full.wav'}]});await rig.manager.unlock();rig.manager.play('sfx_charge_full');await tick();assert.ok(rig.requests.includes('/assets/v45/audio/masters/sfx_charge_full.wav'));assert.equal(rig.started('sfx_charge_full').length,1);
});

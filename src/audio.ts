import {assetUrl} from './asset-base-v91.ts';
/** Local audio only. One mixer owns scene loops, short effects and a single voice. */
type AudioEntry = {
  key: string;
  url: string;
  kind: 'loop' | 'sfx' | 'voice';
  origin: string;
  subtitle?: { en: string; zh: string };
  duration?: number;
  fallbackUrl?:string;
  oggUrl?:string;
  masterUrl?:string;
};

const SILENT_CLASSROOM_FOLEY=/^sfx_v54_(?:snore$|eat_)/;

/** A stalled download or browser decoder must not block every track, or leave
 * an arrival announcement forever pending while the train waits for its end. */
async function boundedAudioLoad<T>(load:(signal:AbortSignal)=>Promise<T>,fallback:T):Promise<T>{
  const controller=new AbortController();let timer:ReturnType<typeof setTimeout>|undefined;
  try{
    return await Promise.race([
      Promise.resolve().then(()=>load(controller.signal)).catch(()=>fallback),
      new Promise<T>(resolve=>{timer=setTimeout(()=>{controller.abort();resolve(fallback)},8000)}),
    ]);
  }finally{if(timer!==undefined)clearTimeout(timer)}
}

/** Optional sound and subtitle metadata share the same bounded fetch/body
 * parsing. One unavailable manifest must not hold the game on its loading page. */
export function loadAudioManifest<T>(url:string):Promise<T[]>{
  return boundedAudioLoad(async signal=>{
    const response=await fetch(assetUrl(url),{signal});if(!response.ok)return [];
    const value:unknown=await response.json();
    return Array.isArray(value)?value.filter(row=>row&&typeof row==='object'&&typeof row.key==='string'&&row.key.length>0) as T[]:[];
  },[]);
}

type Track = { source: AudioBufferSourceNode; gain: GainNode; key: string; id:number };

export class AudioManager {
  private ctx?: AudioContext;
  private master?: GainNode;
  private entries = new Map<string, AudioEntry>();
  private buffers = new Map<string, Promise<AudioBuffer | null>>();
  private loops = new Map<string, Track>();
  private effects = new Set<Track>();
  private effectGenerations = new Map<string,number>();
  private speech?: Track;
  private manifestReady: Promise<void>;
  private scene = '';
  private unlocked = false;
  private paused = false;
  private volume = .58;
  private isMuted = false;
  private generation = 0;
  private voiceGeneration = 0;
  private speaking = false;
  // Keep this guard through stopAll(), including chapter-four result overlays.
  private voicesBlocked = false;
  private voiceClock:{key:string;started:boolean;ended:boolean;failed:boolean;at:number;duration:number}|null=null;
  private uiCtx?:AudioContext;
  private autoplayAttempted=false;
  private loadingSuccessAttempted=false;
  private loadingSuccessPlayed=false;
  private lastStartedEffect:string|null=null;
  private nextTrackId=0;
  private lastInputGain:number|null=null;
  private loadedDuration:number|null=null;
  private skillReadyBuffer?:AudioBuffer;
  private skillReadyCueCount=0;

  constructor() {
    this.manifestReady = Promise.all(['/assets/audio/manifest.json','/assets/v45/audio/manifest.json','/assets/v46/audio/manifest.json','/assets/v49/audio/manifest.json','/assets/v50/audio/manifest.json','/assets/v52/audio/manifest.json','/assets/v54/audio/manifest.json','/assets/v56/audio/manifest.json','/assets/v58/audio/manifest.json','/assets/v61/audio/manifest.json','/assets/v64/audio/manifest.json'].map(url=>loadAudioManifest<AudioEntry>(url)))
      .then(groups=>groups.flat())
      .then(entries => { for (const entry of entries) this.entries.set(entry.key, entry); })
      .catch(() => { /* Game remains playable with subtitles if an asset cannot load. */ });
  }

  get muted(): boolean { return this.isMuted; }
  /** The ready page allows the complete supplied cue to finish before entry. */
  get loadingSuccessDuration(){return this.loadedDuration??this.entries.get(this.loadingKey())?.duration??.65}
  /** A suspended browser context is not reported as audible or successfully unlocked. */
  get playbackState(){const state=this.ctx?.state||'uninitialized';return{state,unlocked:this.unlocked,paused:this.paused,muted:this.isMuted,scene:this.scene,activeLoopKeys:[...this.loops.keys()],activeLoopIds:Object.fromEntries([...this.loops].map(([key,track])=>[key,track.id])),activeLoopGains:Object.fromEntries([...this.loops].map(([key,track])=>[key,track.gain.gain.value])),lastInputGain:this.lastInputGain,lastStartedEffect:this.lastStartedEffect,skillReadyCueCount:this.skillReadyCueCount,loadingSuccessAttempted:this.loadingSuccessAttempted,loadingSuccessPlayed:this.loadingSuccessPlayed,autoplayAttempted:this.autoplayAttempted,audible:state==='running'&&!this.paused&&!this.isMuted,autoplayBlocked:this.autoplayAttempted&&state==='suspended'&&!this.paused&&!this.isMuted}}
  /** Safe at boot: an autoplay denial never blocks asset loading. Retry on any genuine user gesture. */
  tryAutostart():void{this.autoplayAttempted=true;if(!this.isMuted)void this.unlock()}

  get voiceState(){const s=this.voiceClock;return s?{key:s.key,started:s.started,ended:s.ended,failed:s.failed,duration:s.duration,elapsed:s.ended?s.duration:s.started?Math.min(s.duration,Math.max(0,(this.ctx?.currentTime||0)-s.at)):0}:null}

  /** Tiny UI tick lives outside the paused gameplay mixer and responds to real gestures. */
  input():void{
    void this.unlock();if(this.isMuted)return;
    const AudioCtx=window.AudioContext??(window as unknown as {webkitAudioContext?:typeof AudioContext}).webkitAudioContext;
    if(!AudioCtx)return;if(!this.uiCtx)this.uiCtx=new AudioCtx();const ctx=this.uiCtx;
    if(typeof ctx.createOscillator!=='function')return;if(ctx.state!=='running')void ctx.resume().catch(()=>undefined);
    const tone=ctx.createOscillator(),gain=ctx.createGain(),at=ctx.currentTime;
    tone.type='sine';tone.frequency.setValueAtTime(930,at);tone.frequency.exponentialRampToValueAtTime(620,at+.032);
    this.lastInputGain=.18*this.volume;gain.gain.setValueAtTime(this.lastInputGain,at);gain.gain.exponentialRampToValueAtTime(.0004,at+.035);
    tone.connect(gain);gain.connect(ctx.destination);tone.onended=()=>{tone.disconnect();gain.disconnect()};tone.start(at);tone.stop(at+.04);
  }

  /** A short two-note pixel chime, generated locally in the existing mixer.
   * No scene change, fetch, voice duck or music-source restart is involved. */
  skillReady():boolean{
    const ctx=this.ctx;
    if(!this.unlocked||this.paused||this.isMuted||ctx?.state!=='running'||typeof ctx.createBuffer!=='function')return false;
    if(!this.skillReadyBuffer){
      const rate=ctx.sampleRate,length=Math.ceil(rate*.38),buffer=ctx.createBuffer(1,length,rate),samples=buffer.getChannelData(0);
      for(const [start,frequency]of [[0,880],[.12,1174.66]]){
        for(let i=Math.floor(start*rate);i<length;i++){
          const t=i/rate-start;if(t<0||t>.24)continue;
          const envelope=Math.min(1,t/.008)*Math.pow(1-t/.24,2.2),phase=2*Math.PI*frequency*t;
          samples[i]+=(Math.sin(phase)*.52+Math.sin(phase*2)*.07)*envelope;
        }
      }
      this.skillReadyBuffer=buffer;
    }
    const track=this.makeTrack('sfx_skill_ready_v95',this.skillReadyBuffer,.24,false);if(!track)return false;
    if(this.effects.size>=10)this.stopTrack(this.effects.values().next().value);
    this.effects.add(track);track.source.onended=()=>{this.effects.delete(track);track.source.disconnect();track.gain.disconnect()};
    this.lastStartedEffect=track.key;track.source.start();this.skillReadyCueCount++;return true;
  }

  /** Call directly from the first click/touch/key handler to satisfy browser autoplay. */
  async unlock(): Promise<void> {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext ??
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();
      this.master = this.ctx.createGain();
      this.master.gain.value = this.isMuted ? 0 : this.volume;
      this.master.connect(this.ctx.destination);
    }
    // Start resume in the user gesture before waiting for any network or decode work.
    // Do not cache a suspended resume promise: browsers may leave an autoplay
    // attempt pending until a later gesture, which must still be able to retry.
    if (!this.paused && this.ctx.state!=='running') await this.ctx.resume().catch(() => undefined);
    if(this.ctx.state==='running')this.unlocked=true;
    if(!this.unlocked)return;
    await this.manifestReady;
    // Prime the tiny completion chime during ordinary journal playback. This
    // does not start it and never requests browser permission on its own.
    if(!this.loadingSuccessAttempted&&/journal/.test(this.scene)&&this.entries.has(this.loadingKey()))void this.getBuffer(this.loadingKey());
    await this.startLoops(this.generation);
  }

  setMuted(value: boolean): void {
    this.isMuted = value;
    this.applyMaster();
  }

  setVolume(value: number): void {
    this.volume = Math.max(0, Math.min(1, Number.isFinite(value) ? value : .58));
    this.applyMaster();
  }

  /** Keep shared loop sources running through UI/game-state changes. Explicit
   * chapter entry can clear old transients without restarting its music. */
  setScene(scene: string,options:{restartEffects?:boolean}={}): void {
    if(scene===this.scene&&!options.restartEffects)return;
    this.generation++;
    this.stopTransients();
    this.scene = scene;
    this.voicesBlocked = /class|quiz|lecture|boss|result|report|chapter[\s:_-]*0?4\b/i.test(scene);
    const wanted=new Set(this.sceneKeys());
    for(const [key,track]of this.loops)if(!wanted.has(key)){this.stopTrack(track);this.loops.delete(key)}
    // A cancelled voice must restore the gain of a retained music source.
    this.duckLoops();
    void this.startLoops(this.generation);
  }

  play(key: string, volume = 1): void {
    if (!this.unlocked || this.paused || SILENT_CLASSROOM_FOLEY.test(key)) return;
    const generation = this.generation,effectGeneration=this.effectGenerations.get(key)||0;
    void this.manifestReady.then(async () => {
      if (generation !== this.generation || this.paused || effectGeneration!==(this.effectGenerations.get(key)||0)) return;
      // Resolve the manifest before dispatching: a loading manifest must not let
      // play(voiceKey) bypass the classroom voice guard as a transient effect.
      if (this.entries.get(key)?.kind === 'voice') { this.voice(key); return; }
      const buffer = await this.getBuffer(key);
      if (!buffer || generation !== this.generation || this.paused || !this.ctx || effectGeneration!==(this.effectGenerations.get(key)||0)) return;
      // Bound bursts from pointer/key repeats, and retire the oldest transient sound.
      if (this.effects.size >= 10) this.stopTrack(this.effects.values().next().value);
      const track = this.makeTrack(key, buffer, Math.max(0, Math.min(1, volume)) * .50, false);
      if (!track) return;
      this.effects.add(track);
      track.source.onended = () => {
        this.effects.delete(track);
        track.source.disconnect();
        track.gain.disconnect();
      };
      this.lastStartedEffect=key;track.source.start();
    });
  }

  /** One gentle ready chime per boot. A blocked or muted loader never queues
   * this sound for a later click; loading itself is never held for audio. */
  async loadingSuccess():Promise<boolean>{
    if(this.loadingSuccessAttempted)return false;this.loadingSuccessAttempted=true;
    if(!this.unlocked||this.paused||this.isMuted||this.ctx?.state!=='running')return false;
    const generation=this.generation;
    await this.manifestReady;
    if(generation!==this.generation||this.paused||this.isMuted||this.ctx?.state!=='running')return false;
    const key=this.loadingKey();
    const buffer=await this.getBuffer(key);
    if(!buffer||generation!==this.generation||this.paused||this.isMuted||this.ctx?.state!=='running')return false;
    const track=this.makeTrack(key,buffer,key==='sfx_v61_loaded'?.28:.26,false);if(!track)return false;
    if(this.effects.size>=10)this.stopTrack(this.effects.values().next().value);
    this.effects.add(track);track.source.onended=()=>{this.effects.delete(track);track.source.disconnect();track.gain.disconnect()};
    this.loadedDuration=buffer.duration||this.entries.get(key)?.duration||.65;this.lastStartedEffect=key;this.loadingSuccessPlayed=true;track.source.start();return true;
  }

  private loadingKey(){return this.entries.has('sfx_v61_loaded')?'sfx_v61_loaded':'sfx_v58_loaded'}

  /** Stop one short effect, including an effect still waiting on fetch/decode.
   * Waking a student must not stop the classroom ambience, music or other Foley. */
  stopEffect(key:string):void{
    this.effectGenerations.set(key,(this.effectGenerations.get(key)||0)+1);
    for(const track of this.effects)if(track.key===key){this.stopTrack(track);this.effects.delete(track)}
  }

  /** A new line replaces the previous line, including a line still loading. */
  voice(key: string): void {
    if (!this.unlocked || this.paused || this.voicesBlocked || SILENT_CLASSROOM_FOLEY.test(key)) return;
    const generation = this.generation;
    const voiceGeneration = ++this.voiceGeneration;
    const clock={key,started:false,ended:false,failed:false,at:0,duration:this.entries.get(key)?.duration||0};this.voiceClock=clock;
    this.stopTrack(this.speech);
    this.speech = undefined;
    this.speaking = true;
    this.duckLoops();
    void this.getBuffer(key).then(buffer => {
      if (generation !== this.generation || voiceGeneration !== this.voiceGeneration || this.voicesBlocked) return;
      if (!buffer) { clock.ended=true;clock.failed=true;this.speaking = false; this.duckLoops(); return; }
      const track = this.makeTrack(key, buffer, .94, false);
      if (!track) { this.speaking = false; this.duckLoops(); return; }
      this.speech = track;
      track.source.onended = () => {
        track.source.disconnect();
        track.gain.disconnect();
        if (generation !== this.generation || voiceGeneration !== this.voiceGeneration) return;
        this.speech = undefined;
        clock.ended=true;
        this.speaking = false;
        this.duckLoops();
      };
      // If pause happened during decoding this source waits in the suspended context.
      clock.started=true;clock.at=this.ctx?.currentTime||0;clock.duration=buffer.duration||clock.duration;track.source.start();
    });
  }

  pause(): void {
    this.paused = true;
    void this.ctx?.suspend().catch(() => undefined);
  }

  resume(): void {
    this.paused = false;
    if (this.unlocked) {
      void this.ctx?.resume().catch(() => undefined);
      void this.startLoops(this.generation);
    }
  }

  stopAll(): void {
    this.generation++;
    for (const track of this.loops.values()) this.stopTrack(track);
    this.loops.clear();
    this.stopTransients();
    this.scene = '';
  }

  private stopTransients():void{
    this.voiceGeneration++;
    for (const track of this.effects) this.stopTrack(track);
    this.stopTrack(this.speech);
    this.effects.clear();
    this.speech = undefined;
    this.speaking = false;
    this.voiceClock=null;
  }

  private applyMaster(): void {
    if (!this.master || !this.ctx) return;
    this.master.gain.cancelScheduledValues(this.ctx.currentTime);
    this.master.gain.setTargetAtTime(this.isMuted ? 0 : this.volume, this.ctx.currentTime, .025);
  }

  private sceneKeys(): string[] {
    const scene=this.scene.toLowerCase().replace(/^demo:/,''),available=(modern:string,legacy:string)=>this.entries.has(modern)?modern:legacy;
    const music=(key:string,fallback:string)=>{const chosen=available(key,fallback);return this.entries.has(chosen)?[chosen]:[]};
    const homeMusic=available('bgm_v58_home',available('bgm_v56_healing',available('bgm_v52_morning','bgm')));
    // Only the equipped rainy homepage uses the supplied soft rain. Loading,
    // other home weather and the bedroom remain music-only.
    if(/^(?:menu|select|title|journal|sleep)(?:[:]|$)/.test(scene))return[homeMusic,...(scene==='menu:rain'&&this.entries.has('amb_v61_home_rain')?['amb_v61_home_rain']:[])];
    const complete=scene.match(/^(alarm|metro|runner|classroom|boss):complete$/);
    if(complete){
      const themes:Record<string,[string,string]>={alarm:['bgm_v58_wakeup','bgm_v52_wakeup'],metro:['bgm_v58_metro',available('bgm_v52_metro','bgm')],runner:['bgm_v58_runner',available('bgm_runner_fast','bgm')],classroom:['bgm_v58_class','bgm_v52_class'],boss:['bgm_v58_boss','bgm_boss_tense']};
      return music(...themes[complete[1]]);
    }
    if(/^(?:result|report)(?:[:]|$)/.test(scene))return music('bgm_v58_boss','bgm_boss_tense');
    if(!scene||/pause|fail|success|instruction|help|loading/.test(scene))return[];
    if(/alarm:grip/.test(scene))return[this.entries.has('amb_v61_alarm')?'amb_v61_alarm':'amb_alarm_grip',...music('bgm_v58_wakeup','bgm_v52_wakeup')];
    if(/alarm|bedroom|dodge|wake/.test(scene))return[this.entries.has('amb_v61_alarm')?'amb_v61_alarm':'amb_alarm',...music('bgm_v58_wakeup','bgm_v52_wakeup')];
    if(/boss/.test(scene)&&(this.entries.has('bgm_v58_boss')||this.entries.has('bgm_boss_tense')))return[available('bgm_v58_boss','bgm_boss_tense')];
    if(this.voicesBlocked)return['amb_classroom',...music('bgm_v58_class','bgm_v52_class')];
    // Travel stays in chapter two; every running challenge and its resolution
    // stays in chapter three. Only the five major chapters choose new music.
    const metroMusic=available('bgm_v58_metro',available('bgm_v52_metro','bgm'));
    if(/train|arrival/.test(scene))return['amb_train',metroMusic];
    if(/metro|maze|station|gate|mtr/.test(scene))return['amb_metro',metroMusic];
    const runnerMusic=available('bgm_v58_runner',available('bgm_runner_fast','bgm'));
    if(/runner:dialogue|still|idle/.test(scene))return[runnerMusic];
    if(/runner:event/.test(scene))return[runnerMusic,...(this.entries.has('amb_v52_incident')?['amb_v52_incident']:[])];
    if(/escalator/.test(scene))return['amb_escalator',runnerMusic];
    if(/runner|run|parkour|steps|campus/.test(scene))return[this.entries.has('amb_steps_light')?'amb_steps_light':'amb_steps',runnerMusic];
    return[];
  }

  private baseLoopVolume(key:string):number{
    const volumes:Record<string,number>={bgm_v58_home:.29,bgm_v58_wakeup:.27,bgm_v58_metro:.28,bgm_v58_train:.26,bgm_v58_runner:.29,bgm_v58_class:.26,bgm_v58_incident:.28,bgm_v58_boss:.29,amb_v58_breeze:.10,amb_v58_rain_drops:.12,amb_v58_leaves:.11,bgm_v56_healing:.34,amb_v56_breeze:.13,amb_v56_rain:.17,amb_v56_leaves:.15,bgm_journal:.32,bgm:.22,bgm_runner_fast:.25,bgm_boss_tense:.3,amb_steps_light:.19,amb_alarm_grip:.36,amb_classroom:.46,amb_alarm:.34,bgm_v52_morning:.28,bgm_v52_wakeup:.18,bgm_v52_metro:.24,bgm_v52_train:.11,bgm_v52_class:.16,bgm_v52_incident:.25,amb_v52_incident:.18};
    const scene=this.scene.replace(/^demo:/,'');
    const music=key.startsWith('bgm'),chapterMusic=music&&!/^(?:menu|select|title|journal|sleep)(?:[:]|$)/.test(scene);
    const importedVolumes:Record<string,number>={amb_v61_alarm:.32,amb_v61_home_rain:.10};
    // V6.5: every current or fallback music track is another 20% quieter.
    // Keep ambience, effects and voices at their existing levels.
    return(importedVolumes[key]??volumes[key]??.46)*(chapterMusic?.75:1)*(this.scene.startsWith('demo:')?.62:1)*(music?.8:1);
  }

  private async startLoops(generation: number): Promise<void> {
    if (!this.unlocked || this.paused) return;
    await this.manifestReady;
    if(this.paused)return;
    for (const key of this.sceneKeys()) {
      if (generation !== this.generation || this.paused || this.loops.has(key)) continue;
      const buffer = await this.getBuffer(key);
      if (!buffer || generation !== this.generation || this.paused || this.loops.has(key)) continue;
      const track = this.makeTrack(key, buffer, this.baseLoopVolume(key) * (this.speaking ? .18 : 1), true);
      if (!track) continue;
      this.loops.set(key, track);
      track.source.start();
    }
  }

  private duckLoops(): void {
    if (!this.ctx) return;
    for (const track of this.loops.values()) {
      track.gain.gain.cancelScheduledValues(this.ctx.currentTime);
      track.gain.gain.setTargetAtTime(this.baseLoopVolume(track.key) * (this.speaking ? .18 : 1),
        this.ctx.currentTime, this.speaking ? .025 : .13);
    }
  }

  private async getBuffer(key: string): Promise<AudioBuffer | null> {
    await this.manifestReady;
    const entry = this.entries.get(key);
    if (!entry || !this.ctx) return null;
    let pending = this.buffers.get(key);
    if (!pending) {
      const ctx = this.ctx;
      pending = boundedAudioLoad(async signal=>{
        // All compatibility encodings share one deadline. A late result from a
        // timed-out decoder cannot start a sound or overwrite a successful retry.
        const formats=[...new Set([entry.url,entry.oggUrl,entry.fallbackUrl,entry.masterUrl||'/assets/audio/masters/synth_' + key + '.wav'].filter((url):url is string=>!!url))];
        for(const url of formats){
          if(signal.aborted)return null;
          try{const response=await fetch(assetUrl(url),{signal});if(!response.ok)continue;return await ctx.decodeAudioData(await response.arrayBuffer())}
          catch{/* Try the next local encoding while the deadline remains. */}
        }
        return null;
      },null).then(buffer=>{if(!buffer)this.buffers.delete(key);return buffer});
      this.buffers.set(key, pending);
    }
    return pending;
  }

  private makeTrack(key: string, buffer: AudioBuffer, volume: number, loop: boolean): Track | null {
    if (!this.ctx || !this.master || (this.voicesBlocked && this.entries.get(key)?.kind === 'voice')) return null;
    const source = this.ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = loop;
    const gain = this.ctx.createGain();
    gain.gain.value = volume;
    source.connect(gain);
    gain.connect(this.master);
    return { source, gain, key, id:++this.nextTrackId };
  }

  private stopTrack(track?: Track): void {
    if (!track) return;
    track.source.onended = null;
    try { track.source.stop(); } catch { /* Already ended. */ }
    track.source.disconnect();
    track.gain.disconnect();
    this.effects.delete(track);
  }
}

export default AudioManager;

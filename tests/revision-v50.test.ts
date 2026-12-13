import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {ThoughtBubble,THOUGHTS,type ThoughtContext} from '../src/game/thoughts.ts';
import {castAssetId,preloadFixedAsset} from '../src/game/fixed-cast.ts';

const manifest=(part:string)=>JSON.parse(readFileSync(`public/assets/v50/${part}/manifest.json`,'utf8'));

test('all fourteen students have twelve distinct registered run phases, fixed identity scaling and an aligned transparent foot anchor',()=>{
 const rows=['motion-a','motion-b'].flatMap(manifest);
 const ids=['M01','F01','M02','F02',...Array.from({length:10},(_,i)=>'U'+String(i+1).padStart(2,'0'))];
 assert.equal(rows.length,168);assert.equal(new Set(rows.map(x=>x.key)).size,168);
 for(const id of ids){const frames=rows.filter(a=>a.key.startsWith(`v50-${id}-run`));assert.equal(frames.length,12,id);assert.equal(new Set(frames.map(a=>a.renderScale??a.runRenderCorrection)).size,1,id);assert.equal(new Set(frames.map(a=>a.scale)).size,1,id);for(let n=0;n<12;n++){const a=frames.find(a=>a.key===`v50-${id}-run${n}`);assert.ok(a,`${id} phase ${n}`);assert.equal(a.fps,16);assert.equal(a.baseline,282);const correction=a.renderScale??a.runRenderCorrection;assert.ok(correction>0&&Number.isFinite(correction));if(id.startsWith('U')){assert.equal(castAssetId(a.key),id);assert.equal(preloadFixedAsset(a.key,id),true);assert.equal(preloadFixedAsset(a.key,null),false);assert.equal(preloadFixedAsset(a.key,id==='U01'?'U02':'U01'),false)}}}
 const result=execFileSync('python',['-c',`import json,hashlib
from PIL import Image
rows=sum([json.load(open('public/assets/v50/'+p+'/manifest.json')) for p in ['motion-a','motion-b']],[])
hashes={}
for a in rows:
 im=Image.open('public'+a['url']);assert im.mode=='RGBA' and im.size==(192,288),a['key']
 alpha=im.getchannel('A');box=alpha.getbbox();assert alpha.getextrema()==(0,255) and box,a['key']
 assert abs(box[3]-(282-a.get('flightLift',0)))<=1,(a['key'],box,a.get('flightLift'))
 identity=a['key'].split('-')[1];hashes.setdefault(identity,set()).add(hashlib.sha256(im.tobytes()).hexdigest())
assert len(hashes)==14 and all(len(v)==12 for v in hashes.values()),hashes
print('168 alpha poses; 14 identities; 12 unique phases each')`],{encoding:'utf8'});
 assert.match(result,/168 alpha poses/);
});

test('new shop, rock-paper-scissors and challenge artwork uses real transparent rasters; scene and report art are six genuinely distinct full backgrounds',()=>{
 const icons=manifest('icons-fx'),scenes=manifest('scenes-cards');assert.equal(icons.length,31);assert.equal(scenes.length,6);
 for(const key of ['rock','paper','scissors'])assert.ok(icons.some(a=>a.key==='v50-rps-'+key));
 for(const skill of ['shield','laser','slow','pulse','aegis','supernova'])for(const kind of ['icon','fx'])assert.ok(icons.some(a=>a.key===`v50-${kind}-${skill}`));
 for(const part of ['loading-day','loading-rain','loading-sunset','report-journal','report-ticket','report-student'])assert.ok(scenes.some(a=>a.key==='v50-'+part));
 const result=execFileSync('python',['-c',`import json,hashlib
from PIL import Image
icons=json.load(open('public/assets/v50/icons-fx/manifest.json'))
for a in icons:
 im=Image.open('public'+a['url']);assert im.mode=='RGBA' and im.size==(a['width'],a['height']),a['key']
 alpha=im.getchannel('A');lo,hi=alpha.getextrema();assert lo==0 and hi>=245 and alpha.getbbox(),a['key']
 assert a.get('sourceSha256') and a.get('sourceCrop'),a['key']
scenes=json.load(open('public/assets/v50/scenes-cards/manifest.json'));hashes=set()
for a in scenes:
 im=Image.open('public'+a['url']);assert im.size==(1280,720),a['key'];hashes.add(hashlib.sha256(im.tobytes()).hexdigest())
assert len(hashes)==6
print('31 illustrated alpha assets; 6 unique full-scene backgrounds')`],{encoding:'utf8'});assert.match(result,/31 illustrated alpha assets/);
});

test('original syllable and new interaction effects are valid local PCM audio with truthful provenance and accurate duration',()=>{
 const rows=manifest('audio');assert.equal(rows.length,34);assert.equal(new Set(rows.map(a=>a.key)).size,34);
 for(const voice of ['prof','M01','F01','M02','F02'])for(let n=0;n<6;n++)assert.ok(rows.some(a=>a.key===`sfx_v50_babble_${voice}_${n}`));
 for(const a of rows){assert.equal(a.kind,'sfx');assert.match(a.origin,/Original/);assert.match(a.origin,/no human or Nintendo recording/)}
 const result=execFileSync('python',['-c',`import json,wave,array,math
rows=json.load(open('public/assets/v50/audio/manifest.json'))
for a in rows:
 with wave.open('public'+a['url'],'rb') as w:
  assert w.getsampwidth()==2 and w.getnchannels()==1 and w.getcomptype()=='NONE',a['key']
  duration=w.getnframes()/w.getframerate();assert abs(duration-a['duration'])<1/w.getframerate()+1e-6,(a['key'],duration)
  samples=array.array('h',w.readframes(w.getnframes()));assert samples and max(abs(s) for s in samples)>100,a['key']
  assert max(abs(s) for s in samples)<32767,a['key']
print('34 nonempty unclipped PCM effects')`],{encoding:'utf8'});assert.match(result,/34 nonempty unclipped PCM effects/);
});

test('a live inner thought cannot be replaced by overlapping events and expires only with valid active simulation time',()=>{
 const thought=new ThoughtBubble();assert.equal(thought.show('metro'),true);const line=thought.line;
 assert.equal(thought.show('runner-bump'),false);assert.equal(thought.line,line);assert.equal(thought.context,'metro');
 for(const dt of [0,-1,NaN,Infinity,-Infinity])thought.tick(dt);assert.equal(thought.remaining,3.2);assert.equal(thought.elapsed,0);
 thought.tick(1.2);assert.ok(Math.abs(thought.remaining-2)<1e-9);assert.equal(thought.show('door'),false);
 // The paused scene supplies no simulation ticks: wall-clock time is irrelevant.
 assert.equal(thought.remaining,2);thought.tick(2);assert.equal(thought.remaining,0);assert.equal(thought.show('door'),true);assert.equal(thought.elapsed,0);assert.equal(thought.context,'door');
 thought.tick(100);assert.equal(thought.remaining,0);assert.equal(thought.show('boss'),true);thought.clear();assert.equal(thought.remaining,0);assert.equal(thought.elapsed,0);assert.equal(thought.show('classroom'),true);
});

test('each thought context has short localized copy and repeated appearances rotate through its available lines',()=>{
 for(const [context,pool] of Object.entries(THOUGHTS)){assert.ok(pool.length>=2,context);const thought=new ThoughtBubble(),seen=new Set<string>();for(let n=0;n<pool.length;n++){assert.equal(thought.show(context as ThoughtContext),true);assert.ok(thought.line.en&&thought.line.zh);assert.ok(thought.line.en.length<90&&thought.line.zh.length<40);seen.add(thought.line.en);thought.clear()}assert.equal(seen.size,pool.length,context)}
});

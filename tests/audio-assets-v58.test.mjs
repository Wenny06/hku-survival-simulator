import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
const manifest=JSON.parse(readFileSync('public/assets/v58/audio/manifest.json','utf8'));
const expected={bgm_v58_home:80,bgm_v58_wakeup:104,bgm_v58_metro:112,bgm_v58_train:86,bgm_v58_runner:120,bgm_v58_class:92,bgm_v58_incident:124,bgm_v58_boss:128};

test('eight original chapter arrangements have distinct local masters, real sixteen-bar lengths and both encodings',()=>{
 assert.equal(manifest.length,12);assert.equal(new Set(manifest.map(a=>a.key)).size,12);assert.equal(new Set(manifest.map(a=>a.sha256)).size,12);
 for(const a of manifest){
  assert.equal(a.source,'scripts/create_audio_v58.py');assert.match(a.origin,/Original local composition/);assert.match(a.origin,/no sampled song/);
  assert.match(a.url,/^\/assets\/v58\/audio\/.+\.ogg$/);assert.match(a.fallbackUrl,/\.wav$/);
  for(const [url,hash]of[[a.url,a.sha256],[a.masterUrl,a.masterSha256]])assert.equal(createHash('sha256').update(readFileSync('public'+url)).digest('hex'),hash);
  if(a.key in expected){assert.equal(a.kind,'loop');assert.equal(a.bpm,expected[a.key]);assert.ok(Math.abs(a.duration-64*60/a.bpm)<1/32000);assert.ok(a.duration>=30);assert.ok(a.rms>=.08&&a.rms<=.10);assert.ok(a.peak<=.420001)}
 }
 assert.deepEqual(manifest.filter(a=>a.key.startsWith('bgm')).map(a=>a.key),Object.keys(expected));
 const done=manifest.find(a=>a.key==='sfx_v58_loaded');assert.equal(done.kind,'sfx');assert.equal(done.duration,.65);
});

test('new masters stay quiet, rounded and free of clipped samples or a heavy continuous rain bed',()=>{
 const result=execFileSync('python',['-c',`import json,wave,numpy as np
rows=json.load(open('public/assets/v58/audio/manifest.json'))
for a in rows:
 with wave.open('public'+a['masterUrl']) as w:
  assert w.getframerate()==32000 and w.getsampwidth()==2 and w.getnchannels()==a['channels']
  x=np.frombuffer(w.readframes(w.getnframes()),dtype='<i2').reshape(-1,a['channels'])/32768
  assert abs(len(x)/32000-a['duration'])<.000002
  rms=np.sqrt(np.mean(x*x));peak=abs(x).max()
  assert abs(rms-a['rms'])<.000025 and abs(peak-a['peak'])<.00004
  assert peak<.43 and abs(x.mean(axis=0)).max()<.00001
  spectrum=abs(np.fft.rfft(x[:,0]))**2;freq=np.fft.rfftfreq(len(x),1/32000)
  assert spectrum[freq>6000].sum()/spectrum.sum()<.012,'no harsh high-frequency wash '+a['key']
  if a['kind']=='loop':
   assert max(abs(x[0]-x[-1]))<=np.percentile(abs(np.diff(x,axis=0)),99)*1.2+.0025,'seam '+a['key']
  if a['key'].startswith('amb'):
   assert rms<.025 and peak<=.181,'quiet environment master'
  if a['key']=='amb_v58_rain_drops':
   # Sparse small drops leave real quiet spaces; this cannot pass with a constant rain hiss.
   quiet=np.max(abs(x),axis=1)<.0001
   assert quiet.mean()>.65,'rain must have quiet gaps instead of a continuous shower'
   assert rms<.016
  if a['kind']=='sfx':
   assert abs(x[0]).max()<.0001 and abs(x[-1]).max()<.0001
   assert np.sqrt(np.mean(x[-320:]*x[-320:]))<.006,'cue fades before menu'
print('12 bounded original masters checked')`],{encoding:'utf8'});
 assert.match(result,/12 bounded original masters checked/);
});

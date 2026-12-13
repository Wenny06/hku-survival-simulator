import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';

const manifest=JSON.parse(readFileSync('public/assets/v61/audio/manifest.json','utf8'));
const originals={
 amb_v61_alarm:['闹铃.mp3','1e05d4341368c5646b36d1214703ed99df5a86c98234922694616c9abc9f8e46',16.08,1,'loop'],
 amb_v61_home_rain:['雨.mp3','de923275f5c5d758f35ee2c5ef0445bd3e1c76663f47f44589b3b68648ad126a',119.664,2,'loop'],
 sfx_v61_loaded:['xm3617.mp3','d5dfb245ae9d9b55ca32333d4d74d4b19e609db56a20de93c7ec86f2119cf69c',1.488,2,'sfx'],
};
const hash=path=>createHash('sha256').update(readFileSync(path)).digest('hex');

test('the three selected attachments retain their original bytes and traceable runtime encodings',()=>{
 assert.deepEqual(manifest.map(a=>a.key),Object.keys(originals));
 for(const a of manifest){
  const [name,digest,duration,channels,kind]=originals[a.key];
  assert.equal(a.sourceFilename,name);assert.equal(a.sourceSha256,digest);
  assert.equal(hash(`public/assets/v61/audio/sources/${name}`),digest);
  assert.equal(a.sourceDecodedDuration,duration);assert.equal(a.channels,channels);assert.equal(a.kind,kind);
  assert.match(a.origin,/User-supplied recording/);
  assert.equal(a.source,'scripts/prepare_audio_v61.py');
  assert.equal(a.url,`/assets/v61/audio/${a.key}.ogg`);
  assert.equal(a.fallbackUrl,`/assets/v61/audio/${a.key}.wav`);
  assert.equal(hash('public'+a.url),a.sha256);
  assert.equal(hash('public'+a.masterUrl),a.masterSha256);
  assert.ok([a.url,a.fallbackUrl,a.masterUrl].every(url=>!url.includes('/sources/')));
 }
});

test('PCM fallbacks and Vorbis files have gentle measured levels and clean endpoints',()=>{
 const result=execFileSync('python',['-c',`import json,wave,subprocess,numpy as np
rows=json.load(open('public/assets/v61/audio/manifest.json'))
bounds={'amb_v61_alarm':(.07,.09),'amb_v61_home_rain':(.032,.045),'sfx_v61_loaded':(.09,.11)}
for a in rows:
 with wave.open('public'+a['masterUrl']) as w:
  assert w.getframerate()==32000 and w.getsampwidth()==2 and w.getnchannels()==a['channels']
  x=np.frombuffer(w.readframes(w.getnframes()),dtype='<i2').reshape(-1,a['channels'])/32768
 assert abs(len(x)/32000-a['duration'])<1/32000
 rms=float(np.sqrt(np.mean(x*x)));peak=float(abs(x).max())
 assert abs(rms-a['rms'])<.000002 and abs(peak-a['peak'])<.000002
 assert bounds[a['key']][0]<=rms<=bounds[a['key']][1]
 assert peak<=.551 and abs(x.mean(axis=0)).max()<.00002
 if a['kind']=='loop':
  # A loop boundary must be no sharper than ordinary adjacent waveform samples.
  assert abs(x[0]-x[-1]).max()<np.percentile(abs(np.diff(x,axis=0)),99)+.002
 else:
  assert abs(x[0]).max()==0 and abs(x[-1]).max()==0
  assert np.sqrt(np.mean(x[-3200:]*x[-3200:]))<.0003,'success cue keeps its quiet natural tail'
 info=json.loads(subprocess.check_output(['ffprobe','-v','error','-show_entries','stream=codec_name,sample_rate,channels,duration','-of','json','public'+a['url']]))['streams'][0]
 assert info['codec_name']=='vorbis' and int(info['sample_rate'])==32000 and info['channels']==a['channels']
 assert abs(float(info['duration'])-a['duration'])<.01
print('3 bounded PCM and Vorbis recordings checked')`],{encoding:'utf8'});
 assert.match(result,/3 bounded PCM and Vorbis recordings checked/);
});

test('runtime waveforms match the attachments and the complete success cue is retained',()=>{
 const result=execFileSync('python',['-c',`import json,wave,subprocess,numpy as np
for a in json.load(open('public/assets/v61/audio/manifest.json')):
 raw=subprocess.check_output(['ffmpeg','-hide_banner','-loglevel','error','-i','public/assets/v61/audio/sources/'+a['sourceFilename'],'-f','f32le','-ac',str(a['channels']),'-ar','32000','-'])
 source=np.frombuffer(raw,dtype='<f4').reshape(-1,a['channels'])
 with wave.open('public'+a['masterUrl']) as w:
  x=np.frombuffer(w.readframes(w.getnframes()),dtype='<i2').reshape(-1,a['channels'])/32768
 offset=round(a['loopJoinSeconds']*32000)
 assert len(source)-len(x)==offset,'only the documented circular overlap shortens loops'
 first=3200;last=first+32000
 # Independent content check: a level change must preserve the supplied recording.
 assert np.corrcoef(x[first:last].ravel(),source[first+offset:last+offset].ravel())[0,1]>.995
 if a['key']=='sfx_v61_loaded':
  assert len(x)==len(source)==47616,'the entire 1.488-second uploaded success sound remains available'
print('3 attachment waveforms and complete success duration checked')`],{encoding:'utf8',maxBuffer:40*1024*1024});
 assert.match(result,/3 attachment waveforms and complete success duration checked/);
});

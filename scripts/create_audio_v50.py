"""Original short formant-babble syllables and gentle feedback. No sampled speech.

The dialogue texture is inspired by the brief character chatter requested by the
user. Each syllable is an independently synthesized harmonic pulse shaped by
vowel formants. It does not use Nintendo recordings, a voice actor, or a TTS API.
"""
from pathlib import Path
import json,math,wave
import numpy as np
OUT=Path(__file__).resolve().parents[1]/'public/assets/v50/audio'
OUT.mkdir(parents=True,exist_ok=True)
RATE=24000
rng=np.random.default_rng(702550)
rows=[]
def save(key,data):
 data=np.asarray(data);data=np.clip(data,-.9,.9)
 with wave.open(str(OUT/(key+'.wav')),'wb') as f:
  f.setparams((1,2,RATE,0,'NONE','not compressed'));f.writeframes((data*32767).astype('<i2').tobytes())
 rows.append(dict(key=key,url='/assets/v50/audio/'+key+'.wav',kind='sfx',duration=len(data)/RATE,origin='Original formant/harmonic game synthesis; no human or Nintendo recording'))
vowels=[(780,1150,2450),(450,1850,2650),(310,2150,2950),(520,900,2400),(350,720,2200),(670,1600,2500)]
for voice,f0 in [('prof',150),('M01',230),('F01',300),('M02',195),('F02',335)]:
 for n,forms in enumerate(vowels):
  dur=.105+n%3*.012;t=np.arange(round(RATE*dur))/RATE
  # Rapid soft syllable, not an intelligible spoken word.
  pitch=f0*(1+.09*np.sin(t*32)+(.11 if n%2 else -.06)*t/dur)
  phase=np.cumsum(pitch)/RATE*math.tau;y=np.zeros_like(t)
  for harmonic in range(1,35):
   f=f0*harmonic
   formant=sum(np.exp(-.5*((f-target)/(90+target*.08))**2) for target in forms)
   y+=(.04+.7*formant)/harmonic*np.sin(phase*harmonic)
  y/=max(.01,np.max(np.abs(y)))
  env=np.minimum(1,t/.008)*np.minimum(1,(dur-t)/.032)*(.88+.12*np.cos(t*18))
  consonant=rng.normal(0,.08,len(t))*np.exp(-t*100)
  save(f'sfx_v50_babble_{voice}_{n}',(y*.37+consonant)*env)
for key,freqs in [('match',[659,830,988]),('balance',[523,659]),('timing',[784,988,1175]),('thought',[740,880])]:
 seconds=.3;t=np.arange(round(RATE*seconds))/RATE;y=np.zeros_like(t)
 for i,f in enumerate(freqs):
  u=t-i*.045;mask=u>=0;y+=np.where(mask,.13*np.sin(math.tau*f*u)*np.exp(-np.maximum(u,0)*20),0)
 save('sfx_v50_'+key,y)
(OUT/'manifest.json').write_text(json.dumps(rows,indent=2)+'\n')
print(f'{len(rows)} local original formant and interaction sounds')

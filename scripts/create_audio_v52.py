"""Reproducible original V5.2 music and feedback. No sampled voices or songs.

Small harmonic/square-pulse instruments, filtered deterministic noise and envelopes
are composed locally for this game.  Source is this script; all output is PCM WAV.
"""
from pathlib import Path
import math,json,wave,hashlib,csv
import numpy as np
ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/'public/assets/v52/audio'; OUT.mkdir(parents=True,exist_ok=True)
RATE=22050
rng=np.random.default_rng(702552)
rows=[]
def save(key,data,kind,use):
 data=np.asarray(data,dtype=np.float64)
 peak=max(float(np.max(np.abs(data))),.001)
 if peak>.84:data*=.84/peak
 # Remove any DC offset and feather both ends to prevent waveform discontinuities.
 data-=np.mean(data); edge=min(round(RATE*.018),len(data)//4)
 data[:edge]*=np.linspace(0,1,edge);data[-edge:]*=np.linspace(1,0,edge)
 data=np.clip(data,-.9,.9)
 pcm=(data*32767).astype('<i2').tobytes()
 path=OUT/(key+'.wav')
 with wave.open(str(path),'wb') as f:f.setparams((1,2,RATE,0,'NONE','not compressed'));f.writeframes(pcm)
 rows.append(dict(key=key,url='/assets/v52/audio/'+key+'.wav',kind=kind,duration=round(len(data)/RATE,6),origin='Original local harmonic/noise game composition; no human voice, sampled song or official recording',use=use,source='scripts/create_audio_v52.py',sha256=hashlib.sha256(path.read_bytes()).hexdigest()))
def note(freq,length,amp=.1,bright=False):
 t=np.arange(round(length*RATE))/RATE
 y=np.sin(math.tau*freq*t)+(.18*np.sin(math.tau*freq*2*t) if bright else .1*np.sin(math.tau*freq*3*t))
 env=(1-np.exp(-t*180))*np.exp(-t*(7 if bright else 4))
 return amp*y*env

def phrase(key,bpm,roots,melody,use,mood='warm'):
 beat=60/bpm; seconds=beat*32;t=np.arange(round(seconds*RATE))/RATE;y=np.zeros(len(t))
 def add(at,x):
  j=round(at*RATE);n=min(len(x),len(y)-j)
  if n>0:y[j:j+n]+=x[:n]
 for n in range(32):
  root=roots[(n//8)%len(roots)];f=melody[n%len(melody)]
  if n%2==0:add(n*beat,note(f,beat*1.6,.095 if mood!='tense' else .072,True))
  if n%4==2:add(n*beat,note(f*1.5,beat*.9,.035,True))
  if n%4==0:
   add(n*beat,note(root,beat*3.5,.085))
   add(n*beat,note(root*2.5,beat*3.5,.022))
  if mood in ['drive','tense']:
   u=np.arange(round(.08*RATE))/RATE
   kick=.075*np.sin(math.tau*(95*u-160*u*u))*np.exp(-u*45)
   add(n*beat,kick)
   if n%2:
    noise=rng.normal(0,1,len(u));noise=np.convolve(noise,[.2,.6,.2],mode='same')
    add(n*beat,.018*noise*np.exp(-u*65))
 if mood=='quiet':y*=.78
 save(key,y,'loop',use)
phrase('bgm_v52_morning',100,[130.81,146.83,164.81,130.81],[523.25,659.25,783.99,659.25,587.33,698.46,880,698.46], 'Menu / bedroom / warm scene transitions')
phrase('bgm_v52_wakeup',120,[130.81,174.61,146.83,196],[659.25,783.99,1046.5,783.99,698.46,880,987.77,880], 'Alarm play and its demonstration; low-volume energetic pulse','drive')
phrase('bgm_v52_metro',112,[146.83,196,130.81,174.61],[587.33,739.99,880,739.99,659.25,783.99,987.77,783.99], 'Maze / metro demonstration; bright commuter rhythm','drive')
phrase('bgm_v52_train',80,[130.81,174.61,146.83,130.81],[392,523.25,659.25,523.25,440,587.33,698.46,587.33], 'Train ambience underscore; transport speech still ducks the loop','quiet')
phrase('bgm_v52_class',92,[130.81,164.81,146.83,130.81],[523.25,659.25,783.99,659.25,493.88,587.33,739.99,587.33], 'Quiet classroom / classroom demonstration, no human speech','quiet')
phrase('bgm_v52_incident',144,[110,130.81,98,123.47],[440,523.25,659.25,523.25,493.88,587.33,698.46,587.33], 'Incident challenge tension; moderate volume, no full-volume alarm loop','tense')
# Soft moving texture underneath an incident, not a continuous loud siren.
t=np.arange(RATE*4)/RATE
save('amb_v52_incident',.018*np.sin(math.tau*55*t)*(1+.28*np.sin(math.tau*t/2))+.012*np.sin(math.tau*110*t),'loop','Soft incident pressure bed')
def fx(key,seconds,use):
 t=np.arange(round(seconds*RATE))/RATE;y=np.zeros(len(t))
 if key=='sfx_v52_crisis':
  # Three urgent, recognisable notes, followed by a short upward air/riser.
  for at,f in [(0,440),(.14,554.37),(.28,659.25)]:
   u=t-at;y+=np.where(u>=0,.26*(np.sin(math.tau*f*u)+.13*np.sin(math.tau*f*2*u))*np.exp(-np.maximum(u,0)*12),0)
  u=np.maximum(t-.12,0);riser=.1*np.sin(math.tau*(280*u+560*u*u))
  y+=riser*np.sin(np.pi*np.minimum(1,t/seconds))**2
 elif key=='sfx_v52_resolved':
  for at,f in [(0,523.25),(.1,659.25),(.2,783.99),(.32,1046.5)]:
   u=t-at;y+=np.where(u>=0,.2*np.sin(math.tau*f*u)*np.exp(-np.maximum(u,0)*7),0)
 elif key=='sfx_v52_scene_turn':
  noise=rng.normal(0,1,len(t));smooth=np.convolve(noise,np.ones(11)/11,mode='same')
  y=.28*smooth*np.sin(math.pi*t/seconds)**2+.1*np.sin(math.tau*220*t)*np.exp(-t*19)
 elif key=='sfx_v52_breath':
  noise=rng.normal(0,1,len(t));smooth=np.convolve(noise,np.ones(35)/35,mode='same')
  y=.23*smooth*np.sin(math.pi*t/seconds)**2
 elif key=='sfx_v52_skill_warning':
  for at,f in [(0,988),(.075,1318.51)]:
   u=t-at;y+=np.where(u>=0,.15*np.sin(math.tau*f*u)*np.exp(-np.maximum(u,0)*24),0)
 elif key=='sfx_v52_book_flap':
  noise=rng.normal(0,1,len(t));smooth=np.convolve(noise,[.15,.7,.15],mode='same')
  y=.11*smooth*np.sin(math.pi*t/seconds)**2+.06*np.sin(math.tau*165*t)*np.exp(-t*22)
 elif key=='sfx_v52_clock_release':
  y=.16*np.sin(math.tau*(510*t+900*t*t))*np.exp(-t*8)+.055*np.sin(math.tau*1046.5*t)*np.exp(-t*4)
 elif key=='sfx_v52_return_chapter':
  for at,f in [(0,783.99),(.08,659.25),(.18,523.25)]:
   u=t-at;y+=np.where(u>=0,.16*np.sin(math.tau*f*u)*np.exp(-np.maximum(u,0)*11),0)
 save(key,y,'sfx',use)
for row in [('sfx_v52_crisis',1.05,'Crisis banner slide-in; urgent three-note/riser stinger'),('sfx_v52_resolved',.85,'Incident completed; VN dialogue / relief'),('sfx_v52_scene_turn',.4,'Dialogue speaker change / cinematic transition'),('sfx_v52_breath',.44,'A soft original nonverbal relief texture'),('sfx_v52_skill_warning',.2,'Ability has 3 / 2 / 1 seconds left; one cue per second'),('sfx_v52_book_flap',.4,'Animated book gust / changing journal page'),('sfx_v52_clock_release',.55,'Alarm escapes the grip'),('sfx_v52_return_chapter',.5,'Return to the previous chapter')]:fx(*row)
(OUT/'manifest.json').write_text(json.dumps(rows,ensure_ascii=False,indent=2)+'\n')
DOC=ROOT/'docs';DOC.mkdir(exist_ok=True)
with (DOC/'audio-v52.csv').open('w') as f:
 writer=csv.DictWriter(f,fieldnames=['key','url','kind','duration','origin','use','source','sha256']);writer.writeheader();writer.writerows(rows)
(DOC/'audio-v52.md').write_text('''# V5.2 local audio integration\n\nAll 15 new tracks are original local harmonic/noise synthesis, reproduced with `python scripts/create_audio_v52.py`. They use no human recordings, Nintendo samples, online speech engine or sampled commercial melody. The exact keys, runtime files, durations, uses and hashes are in `audio-v52.csv`.\n\nSix chapter music loops and one restrained incident pressure bed make scene changes audible. The crisis stinger is three clear ascending notes and a short riser. The completion cue resolves into a warm chime for the short dialogue. Separate page, chapter-back, clock-release and skill-expiry cues keep player actions distinct.\n\nAudio starts unmuted by default. `AudioManager.tryAutostart()` requests playback without blocking boot. Browser policies can suspend Web Audio until a genuine click/key gesture. `playbackState` reports that suspended state honestly; any first genuine gesture can retry `unlock()`. This implementation never bypasses browser autoplay policies. A deliberate mute remains respected.\n\nCurrent demos use `demo:<chapter>` scenes, with a quieter mix. Tutorial music must not be paused by the main scene transition. Normal pause/background behavior suspends the game mixer; resume keeps the selected scene and avoids duplicated loops. Transient effects remain generation-checked and bounded. Existing classroom/boss human-voice blocking and local MTR recordings are preserved.\n''')
print(json.dumps(dict(tracks=len(rows),bytes=sum((OUT/(r['key']+'.wav')).stat().st_size for r in rows))))

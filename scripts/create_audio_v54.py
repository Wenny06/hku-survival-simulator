"""Original nonverbal classroom mouth/breath Foley; deterministic PCM synthesis.

No speech, sampled human recording, melody, musical-note sequence or web audio.
Food uses irregular damped friction/crackle and closed-mouth resonances; snoring
uses a rough glottal source, breathing noise and a changing nasal tract.
"""
from pathlib import Path
import csv, hashlib, json, math, wave
import numpy as np
from scipy.signal import butter, sosfilt, iirpeak, lfilter
ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/'public/assets/v54/audio';OUT.mkdir(parents=True,exist_ok=True)
RATE=44100
rng=np.random.default_rng(702554)
rows=[]

def filt(y,lo=None,hi=None,order=3):
    if lo and hi:sos=butter(order,[lo,hi],btype='bandpass',fs=RATE,output='sos')
    elif lo:sos=butter(order,lo,btype='highpass',fs=RATE,output='sos')
    else:sos=butter(order,hi,btype='lowpass',fs=RATE,output='sos')
    return sosfilt(sos,y)
def noise(n,lo=200,hi=5500):
    y=filt(rng.normal(size=n),lo,hi);return y/(np.std(y)+1e-10)
def window(n,p=.9):return np.sin(np.linspace(0,np.pi,n))**p

def grain(length,lo,hi,decay=25):
    n=round(length*RATE);t=np.arange(n)/RATE
    y=noise(n,lo,hi)*np.exp(-t*decay)
    y[:min(n,round(.002*RATE))]*=np.linspace(0,1,min(n,round(.002*RATE)))
    y[-min(n,round(.008*RATE)):]*=np.linspace(1,0,min(n,round(.008*RATE)))
    return y

def mouth(length,base=145,rough=.22):
    """Quiet closed-mouth hum with flutter and breath; not a pitched UI note."""
    n=round(length*RATE);t=np.arange(n)/RATE
    jitter=filt(rng.normal(size=n),hi=24);jitter/=np.std(jitter)+1e-10
    frequency=base*(1+.03*jitter+.055*np.sin(2*np.pi*3.4*t))
    phase=2*np.pi*np.cumsum(frequency)/RATE
    # Asymmetric air pulse approximates glottal airflow, then nasal resonances.
    source=np.maximum(np.sin(phase),0)**3
    source-=np.mean(source)
    source*=1+rough*noise(n,14,60)
    source+=.14*noise(n,250,2300)
    y=np.zeros(n)
    for centre,q,amp in [(380,3.5,.6),(850,4,.35),(1540,5,.11)]:
        b,a=iirpeak(centre,q,fs=RATE);y+=amp*lfilter(b,a,source)
    y/=np.max(np.abs(y))+.001
    return y*window(n,1.3)

def add(dst,at,x,amp=1):
    j=round(at*RATE);n=min(len(x),len(dst)-j)
    if n>0:dst[j:j+n]+=x[:n]*amp

def save(key,data,use,description):
    data=filt(np.asarray(data,dtype=float),lo=38,order=2)
    data-=np.mean(data)
    # Consistent quiet-Foley energy; retain the peaks of individual crunches.
    rms=float(np.sqrt(np.mean(data**2)))
    data*=.14/max(rms,.0001)
    peak=float(np.max(np.abs(data)))
    if peak>.8:data*=.8/peak
    edge=round(RATE*.012);data[:edge]*=np.linspace(0,1,edge);data[-edge:]*=np.linspace(1,0,edge)
    pcm=(np.clip(data,-.84,.84)*32767).astype('<i2')
    path=OUT/(key+'.wav')
    with wave.open(str(path),'wb') as f:
        f.setparams((1,2,RATE,0,'NONE','not compressed'));f.writeframes(pcm.tobytes())
    rows.append(dict(key=key,url='/assets/v54/audio/'+path.name,kind='sfx',duration=round(len(data)/RATE,6),origin='Original deterministic nonverbal mouth/breath Foley synthesis; no sampled recording, words, melody or UI beeps',use=use,description=description,source='scripts/create_audio_v54.py',sha256=hashlib.sha256(path.read_bytes()).hexdigest(),peak=round(float(np.max(np.abs(data))),6),rms=round(float(np.sqrt(np.mean(data**2))),6)))

# Soft burger bite: initial bread break, then two small closed-mouth munches.
y=np.zeros(round(1.28*RATE))
for at in [.055,.105,.16]:add(y,at,grain(.065,1050,4900,32),.105)
for at,length,base in [(.19,.23,166),(.54,.25,153),(.9,.22,159)]:
    add(y,at,mouth(length,base),.21)
    add(y,at+.035,grain(.07,470,2700,28),.05)
    add(y,at+.16,grain(.035,900,4700,60),.026)
save('sfx_v54_eat_burger',y,'Classroom burger action, cute quiet bite and three soft munches','Dry soft bread fracture, rounded closed-mouth chewing and tiny crumb crackles; no lip-smacking exaggeration')

# Fries: irregular crunchy grains around small quiet jaw/closed-mouth pulses.
y=np.zeros(round(1.24*RATE))
for start in [.06,.43,.82]:
    for offset in [0,.018,.052,.086]:
        add(y,start+offset+rng.uniform(-.003,.003),grain(.06,1500,7800,rng.uniform(35,58)),rng.uniform(.045,.095))
    add(y,start+.1,mouth(.20,175+rng.uniform(-9,9)),.13)
save('sfx_v54_eat_fries',y,'Classroom fries action, small crisp bites','Three irregular crunchy bites and gentle closed-mouth chewing, with softened high frequencies')

# Cola: straw friction and fluid movement, ending in a modest nonverbal swallow.
y=np.zeros(round(1.30*RATE))
n=round(.79*RATE);t=np.arange(n)/RATE
sip=noise(n,550,3600)*( .63+.16*np.sin(2*np.pi*14.7*t)+.12*np.sin(2*np.pi*23.3*t))
add(y,.065,sip*window(n,.65),.12)
for at in [.16,.33,.53,.69,.83]:
    length=rng.uniform(.045,.075);n=round(length*RATE);t=np.arange(n)/RATE
    burst=noise(n,180,1300)*window(n,.7)
    # A fluid cavity resonance in noise, never a clean oscillator bubble tone.
    b,a=iirpeak(rng.uniform(330,550),2.1,fs=RATE);burst=lfilter(b,a,burst)
    add(y,at,burst,.19)
add(y,.94,mouth(.22,128),.13)
save('sfx_v54_eat_cola',y,'Classroom drink action, little straw sip','Continuous gentle straw sip with irregular liquid gurgles and a soft swallow; no glass-glint chime')

# A short nasal snore cycle. Pitch drifts continuously with rough irregularity,
# and the breath envelope is clearly inhale -> small pause -> airy exhale.
y=np.zeros(round(1.90*RATE));n=round(1.04*RATE);t=np.arange(n)/RATE
jitter=filt(rng.normal(size=n),hi=19);jitter/=np.std(jitter)+1e-10
freq=98+9*np.sin(np.pi*t/1.04)+2.5*jitter
phase=2*np.pi*np.cumsum(freq)/RATE
source=(np.maximum(np.sin(phase),0)**2.4-.21)
flutter=.6+.4*np.sin(2*np.pi*(27*t+1.2*t*t))**2
source*=flutter
source+=noise(n,100,3500)*.18
nasal=np.zeros(n)
for centre,q,amp in [(270,2.5,1),(630,3.2,.43),(1280,4.1,.19)]:
    b,a=iirpeak(centre,q,fs=RATE);nasal+=amp*lfilter(b,a,source)
nasal/=np.max(np.abs(nasal))+.001
inhale=np.sin(np.pi*np.minimum(t/.98,1))**.75
inhale[t>.92]*=np.linspace(1,0,np.sum(t>.92))
add(y,.025,nasal*inhale,.3)
# Exhale is breathier and less periodic than inhale, with no musical note.
n=round(.64*RATE);t=np.arange(n)/RATE
exhale=noise(n,150,2100)*window(n,.8)
exhale*=.75+.14*np.sin(2*np.pi*7*t)
add(y,1.17,exhale,.11)
# Tiny soft terminal snort to make the joke recognisably a sleepy character.
add(y,1.72,grain(.10,260,1500,24),.055)
save('sfx_v54_snore',y,'Classroom nap action and tutorial, one gentle snore every 2.4s','Soft rough nasal snore inhale, short breath pause, airy exhale and a tiny final snort; no words or sleep melody')

(OUT/'manifest.json').write_text(json.dumps(rows,ensure_ascii=False,indent=2)+'\n')
with (ROOT/'docs/audio-v54.csv').open('w') as f:
    writer=csv.DictWriter(f,fieldnames=list(rows[0]));writer.writeheader();writer.writerows(rows)
(ROOT/'docs/audio-v54.md').write_text('''# V5.4 classroom Foley\n\nFour original local nonverbal effects replace the classroom’s old sleep and food cues. Reproduce them with `python scripts/create_audio_v54.py`; NumPy and SciPy are authoring dependencies only. Runtime uses ordinary 44.1 kHz mono 16-bit PCM WAV and the existing mixer. Exact files, durations and hashes are in `audio-v54.csv`.\n\nBurger and fries combine irregular band-limited crumb/crunch friction with quiet closed-mouth resonances. Cola is a short straw sip with liquid movement and a restrained swallow, rather than a sparkle or glass chime. The 1.90-second snore has a rough glottal/nasal inhale, a pause and a breathy exhale. It fits the existing 2.4-second nap cue interval without a looping sample. These are deterministic procedural Foley, not human recordings; no words, commercial samples, songs or UI note sequences are used.\n\nThe parent integrator maps classroom and tutorial actions to `sfx_v54_eat_burger`, `sfx_v54_eat_fries`, `sfx_v54_eat_cola`, and `sfx_v54_snore`. Bedroom ambience and other effects are retained. `AudioManager` loads the additional manifest and otherwise preserves generation, mute, pause, voice guards and loop mixing. Asset checks verify nonempty PCM, duration, edge feathering, absence of clipping and unique hashes.\n''')
print(json.dumps({'tracks':len(rows),'bytes':sum((OUT/(r['key']+'.wav')).stat().st_size for r in rows),'rows':[{'key':r['key'],'seconds':r['duration'],'rms':r['rms']} for r in rows]}))

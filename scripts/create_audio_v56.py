"""Original slow felt-piano/modal-string music and periodic environmental Foley.

No downloaded music, soundfont, speech or sampled recording is used. Every note
and noise grain is composed/synthesized here. Ogg/WAV are runtime assets; NumPy/SciPy
are only authoring dependencies. Loops wrap note/grain tails instead of cutting.
"""
from pathlib import Path
import csv,hashlib,json,math,wave,subprocess
import numpy as np
from scipy.signal import butter,sosfilt
ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/'public/assets/v56/audio';OUT.mkdir(parents=True,exist_ok=True)
RATE=32000
rng=np.random.default_rng(702556)
rows=[]

def add_wrap(dst,at,signal,amp=1,pan=0):
    """Circular tails preserve reverb/decays at the loop boundary."""
    n=len(dst);at=round(at*RATE)%n
    signal=np.asarray(signal)*amp
    if dst.ndim==2 and signal.ndim==1:
        angle=(pan+1)*np.pi/4
        signal=signal[:,None]*np.array([np.cos(angle),np.sin(angle)])[None,:]
    offset=0
    while offset<len(signal):
        count=min(n-at,len(signal)-offset)
        dst[at:at+count]+=signal[offset:offset+count]
        offset+=count;at=0

def filt(x,lo=None,hi=None):
    freqs=[lo,hi] if lo and hi else lo or hi
    typ='bandpass' if lo and hi else 'highpass' if lo else 'lowpass'
    return sosfilt(butter(3,freqs,btype=typ,fs=RATE,output='sos'),x)

def periodic_noise(seconds,lo,hi,power=.5):
    n=round(seconds*RATE);freq=np.fft.rfftfreq(n,1/RATE)
    raw=rng.normal(size=n);spectrum=np.fft.rfft(raw)
    gain=np.zeros_like(freq)
    mask=(freq>=lo)&(freq<=hi)
    gain[mask]=np.maximum(freq[mask],lo)**(-power)
    # Smooth spectral shoulders avoid a narrow hiss/whistle resonance.
    gain*=np.minimum(1,np.maximum(0,(freq-lo)/max(30,lo)))
    gain*=np.minimum(1,np.maximum(0,(hi-freq)/max(120,hi*.12)))
    y=np.fft.irfft(spectrum*gain,n=n)
    return y/(np.std(y)+1e-10)

def save(key,x,use,description,bpm=None):
    x=np.asarray(x,dtype=np.float64);x-=np.mean(x,axis=0)
    # A quiet mastering ceiling leaves room for game effects and layered ambience.
    rms=float(np.sqrt(np.mean(x*x)))
    target=.115 if key.startswith('bgm') else .13
    x*=target/max(rms,.00001)
    peak=float(np.max(np.abs(x)))
    if peak>.76:x*=.76/peak
    pcm=np.round(np.clip(x,-.8,.8)*32767).astype('<i2')
    path=OUT/(key+'.wav')
    with wave.open(str(path),'wb') as w:
        w.setparams((1 if x.ndim==1 else x.shape[1],2,RATE,0,'NONE','not compressed'));w.writeframes(pcm.tobytes())
    ogg=path.with_suffix('.ogg')
    subprocess.run(['ffmpeg','-y','-hide_banner','-loglevel','error','-i',str(path),'-c:a','libvorbis','-q:a','4',str(ogg)],check=True)
    rows.append(dict(key=key,url='/assets/v56/audio/'+ogg.name,fallbackUrl='/assets/v56/audio/'+path.name,masterUrl='/assets/v56/audio/'+path.name,masterSha256=hashlib.sha256(path.read_bytes()).hexdigest(),kind='loop',duration=round(len(x)/RATE,6),origin='Original local modal-string composition and environmental-noise Foley; no sampled song, recording, soundfont or human voice',use=use,description=description,source='scripts/create_audio_v56.py',sha256=hashlib.sha256(ogg.read_bytes()).hexdigest(),channels=1 if x.ndim==1 else x.shape[1],sampleRate=RATE,bpm=bpm,peak=round(float(np.max(np.abs(x))),6),rms=round(float(np.sqrt(np.mean(x*x))),6),boundaryStep=round(float(np.max(np.abs(x[0]-x[-1]))),6)))

def felt(midi,seconds,velocity=1):
    """Soft hammer and two lightly detuned inharmonic string modal banks.

    Per-partial decay and imperfect octave spacing distinguish this from the old
    short pure-sine game notes. High modes disappear gently rather than buzz.
    """
    n=round(seconds*RATE);t=np.arange(n)/RATE;f=440*2**((midi-69)/12)
    y=np.zeros(n)
    for k in range(1,10):
        inharmonic=k*np.sqrt(1+.00012*k*k)
        decay=(2.6+1.8*(midi<60))/(1+.31*k)
        for detune in [1-.0006,1+.0006]:
            y+=(1/k**1.65)*np.sin(2*np.pi*f*inharmonic*detune*t)*np.exp(-t/decay)
    attack=(1-np.exp(-t/0.012))**1.8
    release=np.minimum(1,np.maximum(0,(seconds-t)/.4))
    # Quiet broad felt contact only at onset, no percussive beat or metronome.
    hammer=filt(rng.normal(size=n),500,2200)*np.exp(-t*65)*.035
    return (y+hammer)*attack*release*velocity

BPM=72;beat=60/BPM;seconds=64*beat
music=np.zeros((round(seconds*RATE),2))
# Cmaj9 / Am9 / Fmaj7 / G6 / Dm9 / Em7 / Fmaj9 / Gsus2,
# repeated once with a new higher-register answering phrase.
chords=[(48,[60,64,67,71,74]),(45,[60,64,67,71,76]),(41,[57,60,64,67,72]),(43,[55,59,62,64,69]),(38,[57,60,64,65,69]),(40,[55,59,62,67,71]),(41,[57,60,64,67,72]),(43,[55,57,62,67,69])]
melodies=[[(.5,76,1.3),(2.25,74,.9)],[(.25,72,1.3),(2,71,1.5)],[(.5,69,1),(2,72,1.25)],[(.75,74,1.3)],[(.5,77,1.1),(2.25,76,1)],[(.5,74,1.3),(2.25,71,1)],[(.25,72,1.4),(2.5,69,.9)],[(.5,67,1.3),(2.25,71,1.1)],[(.25,79,1),(1.75,76,1.2)],[(.5,76,1.25),(2.25,74,1)],[(.25,72,1.6),(2.5,69,.9)],[(.75,71,1.2),(2.5,74,.9)],[(.5,77,1.5)],[(.5,76,1.1),(2,74,1.2)],[(.25,72,1.5),(2.5,69,1)],[(.5,71,1),(2,74,1.25)]]
for bar in range(16):
    base,notes=chords[bar%8];start=bar*4*beat
    add_wrap(music,start,felt(base,5,.085),pan=-.22)
    pattern=[(0.1,0),(1.15,2),(2.65,1),(3.4,3)]
    for at,index in pattern:
        jitter=rng.uniform(-.009,.009)
        add_wrap(music,start+at*beat+jitter,felt(notes[index],3.7,.047*rng.uniform(.9,1.1)),pan=(index-1.3)*.12)
    for at,note,length in melodies[bar]:
        add_wrap(music,start+at*beat+rng.uniform(-.007,.007),felt(note,(length+.8)*beat,.074*rng.uniform(.92,1.08)),pan=.12)
    # Low, breathy slow chord bloom carries the pauses in the melody.
    length=4*beat;n=round(length*RATE);t=np.arange(n)/RATE
    env=np.sin(np.linspace(0,np.pi,n))**1.5
    bloom=sum(np.sin(2*np.pi*(440*2**((m-69)/12))*t+rng.uniform(-np.pi,np.pi)) for m in notes[:3])*.006*env
    add_wrap(music,start,bloom,pan=-.08)
# Circular, low-level cross-channel room reflections; never a bright delay beat.
dry=music.copy()
for delay,gain in [(.071,.15),(.113,.12),(.173,.09),(.241,.06)]:
    music+=np.roll(dry[:,::-1],round(delay*RATE),axis=0)*gain
save('bgm_v56_healing',music,'Home menu and all loading-journal scenes only','Original72BPM sixteen-bar C-major/relative-minor felt-piano/modal-string instrumental. Quiet bass, soft broken chords and a slow answering melody; no drums, pulse square waves or UI pips.',BPM)

DURATION=18;n=round(DURATION*RATE);t=np.arange(n)/RATE
# Broad, slow air movement with no oscillating pitch or periodic whoosh beat.
air=periodic_noise(DURATION,65,1550,.67)
body=periodic_noise(DURATION,130,600,.75)
swell=.62+.18*np.sin(2*np.pi*t/DURATION+.3)+.11*np.sin(2*np.pi*3*t/DURATION+1.4)
breeze=(.69*air+.31*body)*swell
save('amb_v56_breeze',breeze,'Daylight loading journal','Soft open-window breeze: broad low air, slowly irregular swells, no voices, bird calls or notes.')

# Fine rain on glass + occasional irregular soft droplets (noise-driven cavities).
rain=.46*periodic_noise(DURATION,900,6900,.08)+.18*periodic_noise(DURATION,180,1500,.55)
for _ in range(126):
    length=rng.uniform(.025,.13);m=round(length*RATE);u=np.arange(m)/RATE
    centre=rng.uniform(450,2100)
    grain=filt(rng.normal(size=m),max(200,centre*.6),min(7000,centre*2))
    grain*=np.exp(-u*rng.uniform(24,65))*(1-np.exp(-u*700))
    grain*=np.minimum(1,np.maximum(0,(length-u)/.01))
    add_wrap(rain,rng.uniform(0,DURATION),grain,rng.uniform(.025,.12))
rain*=.88+.08*np.sin(2*np.pi*t/DURATION+1.8)
save('amb_v56_rain',rain,'Rainy loading journal','Even soft rainfall on glass with many irregular quiet droplet ticks and distant lower water texture; no thunder, melody or spoken words.')

# Loose dry leaves: restrained airy foundation and different crackly clusters.
leaves=.22*periodic_noise(DURATION,130,1800,.68)
for _ in range(39):
    length=rng.uniform(.35,1.45);m=round(length*RATE);u=np.arange(m)/RATE
    texture=filt(rng.normal(size=m),1150,6500)
    envelope=np.sin(np.linspace(0,np.pi,m))**1.4
    flutter=.63+.17*np.sin(2*np.pi*rng.uniform(9,17)*u+rng.uniform(0,6))+.13*np.sin(2*np.pi*rng.uniform(19,31)*u)
    add_wrap(leaves,rng.uniform(0,DURATION),texture*envelope*flutter,rng.uniform(.07,.16))
# Tiny friction crackles are noise bursts, deliberately not pitched leaf chimes.
for _ in range(65):
    length=rng.uniform(.012,.042);m=round(length*RATE);u=np.arange(m)/RATE
    x=filt(rng.normal(size=m),2000,7800)*np.sin(np.linspace(0,np.pi,m))**1.7
    add_wrap(leaves,rng.uniform(0,DURATION),x,rng.uniform(.02,.055))
save('amb_v56_leaves',leaves,'Sunset loading journal','Low wind and uneven dry-leaf brush/rustle clusters, softened crackles; no footsteps, voices or musical notes.')

(OUT/'manifest.json').write_text(json.dumps(rows,ensure_ascii=False,indent=2)+'\n')
with (ROOT/'docs/audio-v56.csv').open('w') as f:
    writer=csv.DictWriter(f,fieldnames=list(rows[0]));writer.writeheader();writer.writerows(rows)
print(json.dumps({'tracks':len(rows),'bytes':sum((OUT/(r['key']+ext)).stat().st_size for r in rows for ext in ['.wav','.ogg']),'metrics':[{k:r[k] for k in ['key','duration','channels','rms','peak','boundaryStep']}for r in rows]}))

"""Original small-orchestra chiptunes and quiet weather Foley for V5.8.

All melodies, arrangements and waveforms are authored here. No external song,
recording, soundfont, human voice or third-party samples. Soft band-limited
triangle/pluck voices replace both the old felt composition and harsh arcade
buzz. Circular note tails and delays make every music loop seamless.
"""
from pathlib import Path
import csv, hashlib, json, math, subprocess, wave
import numpy as np
from scipy.signal import butter, sosfilt

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'public/assets/v58/audio'
OUT.mkdir(parents=True, exist_ok=True)
RATE = 32000
RNG = np.random.default_rng(702558)
ROWS = []

def circular(dst, at, signal, amp=1, pan=0):
    """Mix a whole tail across the loop boundary, with equal-power panning."""
    signal = np.asarray(signal) * amp
    if dst.ndim == 2 and signal.ndim == 1:
        theta = (pan + 1) * np.pi / 4
        signal = signal[:, None] * np.array([np.cos(theta), np.sin(theta)])[None, :]
    index = round(at * RATE) % len(dst)
    read = 0
    while read < len(signal):
        n = min(len(dst) - index, len(signal) - read)
        dst[index:index+n] += signal[read:read+n]
        read += n
        index = 0

def hz(midi):
    return 440 * 2 ** ((midi - 69) / 12)

def lp(x, freq=4400):
    return sosfilt(butter(3, freq, fs=RATE, output='sos'), x)

def voice(midi, seconds, instrument='chip'):
    """Rounded, band-limited sources with soft attacks, never raw square waves."""
    t = np.arange(round(seconds * RATE)) / RATE
    f = hz(midi)
    attack = (1 - np.exp(-t / .009)) ** 1.5
    tail = np.minimum(1, np.maximum(0, (seconds - t) / min(.09, seconds / 3)))
    if instrument == 'musicbox':
        y = (np.sin(2*np.pi*f*t) * np.exp(-t/1.05)
             + .14*np.sin(2*np.pi*f*2*t)*np.exp(-t/.25)
             + .055*np.sin(2*np.pi*f*3.002*t)*np.exp(-t/.12))
        return y * attack * tail
    if instrument == 'wood':
        y = (np.sin(2*np.pi*f*t)*np.exp(-t/.28)
             + .21*np.sin(2*np.pi*f*3.98*t)*np.exp(-t/.055))
        return y * attack * tail
    if instrument == 'flute':
        # A restrained triangle/sine pipe with no hiss or shrill chiff.
        y = np.sin(2*np.pi*f*t + .006*np.sin(2*np.pi*4.5*t)) + .13*np.sin(2*np.pi*2*f*t)
        envelope = (1 - np.exp(-t/.025)) * np.exp(-t/1.3) * tail
        return y * envelope
    if instrument == 'bell':
        y = (np.sin(2*np.pi*f*t)*np.exp(-t/.52)
             + .17*np.sin(2*np.pi*f*2*t)*np.exp(-t/.20)
             + .05*np.sin(2*np.pi*f*3*t)*np.exp(-t/.075))
        return y * attack * tail
    if instrument == 'bass':
        y = np.sin(2*np.pi*f*t) + .11*np.sin(2*np.pi*2*f*t)
        return y * (1-np.exp(-t/.017)) * np.exp(-t/.4) * tail
    # Only five triangle partials, each attenuated by k^2: soft pixel timbre.
    y = np.zeros_like(t)
    for k in (1, 3, 5, 7, 9):
        if f*k < 6000:
            y += ((-1)**((k-1)//2) / k**2) * np.sin(2*np.pi*f*k*t)
    y = .8*y + .2*np.sin(2*np.pi*f*t)
    return y * attack * np.exp(-t/.65) * tail

def muted_beat(kind='tap'):
    length = .14 if kind == 'kick' else .065
    t = np.arange(round(length*RATE))/RATE
    if kind == 'kick':
        phase = 2*np.pi*(58*t+3.1*(1-np.exp(-t*35)))
        return np.sin(phase) * (1-np.exp(-t/.005)) * np.exp(-t*35)
    noise = RNG.normal(size=len(t))
    noise = lp(noise, 1800 if kind == 'tap' else 2500)
    return noise * np.sin(np.linspace(0,np.pi,len(t)))**2 * np.exp(-t*38)

# Each entry has its own key, chord route, melody, voicing and rhythmic layout.
# Melody tuples: half-beat index, MIDI pitch; long notes leave plenty of air.
SCORES = [
 dict(key='bgm_v58_home', bpm=80, tonic=60, lead='musicbox', arp='wood', beat='none',
      chords=[(48,[60,64,67,71]),(45,[57,60,64,67]),(41,[57,60,64,67]),(43,[59,62,67,69])],
      phrases=[[(0,76),(3,79),(6,74)],[(1,72),(4,76),(7,74)],[(0,69),(3,72),(6,76)],[(1,74),(4,71)],
               [(0,76),(3,79),(6,81)],[(1,79),(4,76),(7,72)],[(0,74),(3,72),(6,69)],[(1,71),(4,74),(7,72)]],
      use='Homepage, bedroom, journal and short runner completion dialogue',
      description='80 BPM C-major music-box/wood-pluck lullaby, slow answering melody and soft triangle bass. Relaxed lightweight home theme; no drums.'),
 dict(key='bgm_v58_wakeup', bpm=104, tonic=62, lead='wood', arp='chip', beat='bounce',
      chords=[(50,[62,66,69]),(47,[59,62,66]),(43,[59,62,67]),(45,[61,64,69])],
      phrases=[[(0,74),(1,78),(3,81),(6,78)],[(0,74),(2,71),(5,74),(7,78)],[(0,79),(3,78),(4,74),(6,71)],[(1,73),(3,76),(6,78)],
               [(0,81),(2,78),(3,74),(6,78)],[(0,78),(1,74),(4,71),(7,74)],[(1,79),(3,78),(5,74),(6,71)],[(0,73),(3,76),(5,74)]],
      use='Alarm dodging and escape-grip chapter, including its demonstration',
      description='104 BPM D-major wooden pluck, bouncy little call-and-response tune, soft rounded chip offbeats and restrained low taps. Playful waking-up pace.'),
 dict(key='bgm_v58_metro', bpm=112, tonic=65, lead='chip', arp='wood', beat='shuffle',
      chords=[(41,[60,65,69]),(46,[58,62,65]),(43,[59,62,67]),(48,[60,64,67])],
      phrases=[[(0,77),(2,81),(3,79),(6,77)],[(1,74),(3,77),(5,81),(7,77)],[(0,79),(2,83),(5,81),(6,79)],[(0,76),(3,79),(6,77)],
               [(1,81),(2,84),(5,81),(7,77)],[(0,77),(3,74),(4,77),(6,81)],[(1,83),(3,81),(5,79),(7,74)],[(0,76),(2,79),(4,77)]],
      use='Gate and crowded-metro maze, including its demonstration',
      description='112 BPM F-major rounded triangle lead and hollow wood replies; short syncopated metro-travel motif, quiet shuffle taps and warm bass. No crowd/noise baked into music.'),
 dict(key='bgm_v58_train', bpm=86, tonic=67, lead='flute', arp='musicbox', beat='none',
      chords=[(43,[59,62,67,69]),(40,[59,62,67,71]),(36,[60,64,67,71]),(38,[57,62,66,69])],
      phrases=[[(1,79),(4,78)],[(0,76),(3,74),(6,71)],[(1,72),(5,76)],[(0,74),(4,78)],
               [(1,79),(4,83),(7,81)],[(1,79),(5,76)],[(0,76),(3,72),(6,74)],[(1,78),(4,74),(7,79)]],
      use='Seated train ride and station-arrival transition',
      description='86 BPM G-major soft triangle-flute over spacious music-box broken chords. Smooth unhurried train interlude, no percussion or rumble baked into music.'),
 dict(key='bgm_v58_runner', bpm=120, tonic=60, lead='bell', arp='chip', beat='run',
      chords=[(48,[60,64,67]),(43,[59,62,67]),(45,[60,64,69]),(41,[60,65,69])],
      phrases=[[(0,76),(1,79),(3,84),(5,79),(7,76)],[(0,74),(2,79),(4,83),(7,79)],[(0,81),(1,79),(3,76),(6,72)],[(0,77),(2,81),(5,79),(7,77)],
               [(0,79),(2,84),(3,83),(6,79)],[(1,83),(3,79),(4,74),(6,76)],[(0,81),(2,76),(4,79),(7,76)],[(0,77),(2,74),(4,72)]],
      use='Auto-run, three stairs and check-in race, including the running demonstration',
      description='120 BPM C-major round bell lead, soft staccato triangle arpeggios and gently bouncing bass. Energetic cute platform-game tune without bright cymbals or heavy beats.'),
 dict(key='bgm_v58_class', bpm=92, tonic=69, lead='wood', arp='flute', beat='tiptoe',
      chords=[(45,[60,64,69]),(41,[60,65,69]),(48,[60,64,67]),(43,[59,62,67])],
      phrases=[[(1,76),(4,72),(6,71)],[(0,69),(3,72),(5,77)],[(1,76),(3,79),(6,76)],[(0,74),(4,71)],
               [(1,81),(4,76),(7,72)],[(0,77),(3,76),(6,72)],[(0,79),(3,76),(5,72)],[(1,74),(4,71),(7,69)]],
      use='Classroom survival, professor reaction and question rescue, including demonstration',
      description='92 BPM A-relative-minor/major playful tiptoe pizzicato, muted wood melody and airy triangle replies. Curious rather than threatening, sparse quiet taps and no noisy classroom texture baked in.'),
 dict(key='bgm_v58_incident', bpm=124, tonic=67, lead='chip', arp='bell', beat='puzzle',
      chords=[(43,[62,67,71]),(48,[60,64,67]),(45,[60,64,69]),(38,[62,66,69])],
      phrases=[[(0,79),(1,83),(3,81),(5,79),(7,74)],[(0,76),(2,79),(5,84),(7,79)],[(1,81),(3,76),(4,72),(6,76)],[(0,78),(2,81),(4,78),(7,74)],
               [(0,83),(2,86),(3,83),(6,79)],[(1,84),(3,79),(5,76),(7,72)],[(0,81),(2,79),(4,76),(6,72)],[(1,78),(3,74),(5,79)]],
      use='All six sudden-incident minigames and their instruction segments',
      description='124 BPM G-major little puzzle-game chiptune, rounded lead, bell answers and quiet clipped bass. A quicker curious rhythm without siren-like repetition, buzzing or piercing highs.'),
 dict(key='bgm_v58_boss', bpm=128, tonic=62, lead='chip', arp='wood', beat='boss',
      chords=[(50,[62,65,69]),(46,[62,65,70]),(41,[60,65,69]),(48,[60,64,67])],
      phrases=[[(0,74),(1,77),(3,81),(4,77),(6,74)],[(0,77),(2,82),(3,81),(6,77)],[(0,81),(1,84),(3,81),(5,77),(7,76)],[(0,79),(2,76),(4,72),(6,74)],
               [(1,81),(2,86),(4,84),(6,81)],[(0,82),(2,81),(4,77),(7,74)],[(0,84),(1,81),(3,77),(5,76),(7,77)],[(0,79),(2,76),(4,74)]],
      use='Final assignment-rain boss chapter and its demonstration',
      description='128 BPM D-minor-to-major mischievous arcade finale: two rounded triangle voices, quiet wood ostinato and soft bass/kick. Fastest theme remains restrained and cute, with no distorted synth or cymbal wash.'),
]

for score in SCORES:
    beat = 60 / score['bpm']
    length = 64 * beat
    music = np.zeros((round(length*RATE), 2))
    for bar in range(16):
        base, chord = score['chords'][bar % 4]
        start = bar * 4 * beat
        energy = score['beat']
        # Home/train have long, airy broken chords; stages get gentle offbeats.
        if energy == 'none':
            arp_pattern = [(0.0,0),(1.5,2),(2.5,1),(3.5,len(chord)-1)]
            arp_amp = .10
            bass_positions = [0]
        elif energy == 'tiptoe':
            arp_pattern = [(.5,0),(1.5,1),(2.5,2),(3.5,1)]
            arp_amp = .075
            bass_positions = [0,2.5]
        else:
            arp_pattern = [(.5,0),(1.5,1),(2.5,2),(3.5,1)]
            if energy in ('run','boss','puzzle'):
                arp_pattern += [(1.0,2),(3.0,0)]
            arp_amp = .075
            bass_positions = [0,2]
        for at, i in arp_pattern:
            circular(music,start+at*beat,voice(chord[i],.95,score['arp']),arp_amp,pan=-.26 if i%2 else .26)
        for at in bass_positions:
            circular(music,start+at*beat,voice(base if at==0 else base+7,.85,'bass'),.18,pan=0)
        # Original eight-bar statement and sixteen-bar answering phrase.
        phrase = score['phrases'][bar%8]
        for i,(half,note) in enumerate(phrase):
            n = note
            if bar >= 8 and bar%4 in (0,2) and i == len(phrase)-1:
                n += (2 if score['key'] in ('bgm_v58_home','bgm_v58_train') else 0)
            next_half = phrase[i+1][0] if i+1<len(phrase) else 8
            duration = max(.22,min(1.45,(next_half-half)*.5*beat+.10))
            amp = .19 if score['lead'] != 'flute' else .15
            circular(music,start+half*.5*beat,voice(n,duration,score['lead']),amp,pan=.08)
        if energy != 'none':
            for at in ([0,2] if energy not in ('tiptoe','puzzle') else [0]):
                circular(music,start+at*beat,muted_beat('kick'),.055 if energy!='boss' else .065)
            for at in ([1,3] if energy!='tiptoe' else [3]):
                circular(music,start+at*beat,muted_beat('tap'),.055,pan=-.1)
            if energy in ('run','boss','shuffle'):
                for at in [.5,1.5,2.5,3.5]:
                    circular(music,start+at*beat,muted_beat('tick'),.018,pan=.18)
    # Short warm stereo room: no big reverb wash, repeated alarm or sharp echo.
    dry = music.copy()
    for delay, gain in [(.065,.10),(.113,.065),(.173,.035)]:
        music += np.roll(dry[:,::-1],round(delay*RATE),axis=0)*gain
    score['audio'] = music


def periodic_soft_air(seconds, lower, upper):
    n = round(seconds*RATE)
    freqs = np.fft.rfftfreq(n,1/RATE)
    spectrum = np.fft.rfft(RNG.normal(size=n))
    filt = np.zeros_like(freqs)
    keep = (freqs>lower)&(freqs<upper)
    filt[keep] = (freqs[keep]/lower)**-.9
    filt *= np.minimum(1,np.maximum(0,(freqs-lower)/lower))
    filt *= np.minimum(1,np.maximum(0,(upper-freqs)/(upper*.25)))
    x = np.fft.irfft(spectrum*filt,n=n)
    return x/(np.std(x)+1e-9)

DURATION = 24
n = round(DURATION*RATE)
t = np.arange(n)/RATE
# Breeze: extremely quiet low air with slow organic variation, no windy roar.
air = periodic_soft_air(DURATION,90,850)
breeze = air*(.75+.11*np.sin(2*np.pi*t/DURATION)+.07*np.cos(6*np.pi*t/DURATION))
# Sparse, genuinely small drops. No continuous rainfall/noise layer at all.
rain = np.zeros((n,2))
for i in range(44):
    seconds = RNG.uniform(.065,.16)
    u = np.arange(round(seconds*RATE))/RATE
    f = RNG.uniform(780,1600)
    phase = 2*np.pi*f*(u+.0035*(1-np.exp(-u*90)))
    drop = (.85*np.sin(phase)+.16*np.sin(phase*1.73))*np.exp(-u*RNG.uniform(38,58))
    drop *= (1-np.exp(-u/.006))**1.3 * np.minimum(1,np.maximum(0,(seconds-u)/.025))
    # A tiny softened glass contact, always quieter than its droplet body.
    drop += lp(RNG.normal(size=len(u)),2700)*np.exp(-u*90)*(1-np.exp(-u/.003))*.025
    circular(rain,(i+.3+RNG.uniform(-.22,.22))*DURATION/44,drop,RNG.uniform(.5,.8),pan=RNG.uniform(-.55,.55))
# Leaves: a barely audible soft brush, not crunchy paper, no wideband rustle bed.
leaves = periodic_soft_air(DURATION,100,650)*.05
for i in range(12):
    seconds = RNG.uniform(.6,1.3)
    u = np.arange(round(seconds*RATE))/RATE
    grain = lp(RNG.normal(size=len(u)),1850)
    envelope = np.sin(np.linspace(0,np.pi,len(u)))**2
    envelope *= .76+.13*np.sin(2*np.pi*RNG.uniform(3,6)*u)
    circular(leaves,(i+.4)*DURATION/12,grain*envelope,RNG.uniform(.4,.7))


def save(key, x, use, description, kind='loop', bpm=None, target=.09, ceiling=.42):
    x = np.asarray(x,dtype=float)
    x -= np.mean(x,axis=0)
    x *= target/max(float(np.sqrt(np.mean(x*x))),1e-8)
    peak = np.max(np.abs(x))
    if peak > ceiling:
        x *= ceiling/peak
    pcm = np.round(x*32767).astype('<i2')
    channels = 1 if x.ndim==1 else x.shape[1]
    wav = OUT/(key+'.wav')
    with wave.open(str(wav),'wb') as w:
        w.setparams((channels,2,RATE,0,'NONE','not compressed'))
        w.writeframes(pcm.tobytes())
    ogg = wav.with_suffix('.ogg')
    subprocess.run(['ffmpeg','-y','-hide_banner','-loglevel','error','-i',str(wav),'-c:a','libvorbis','-q:a','4',str(ogg)],check=True)
    ROWS.append(dict(key=key,url='/assets/v58/audio/'+ogg.name,fallbackUrl='/assets/v58/audio/'+wav.name,masterUrl='/assets/v58/audio/'+wav.name,
        kind=kind,origin='Original local composition and synthesis; no sampled song, recording, soundfont or human voice',source='scripts/create_audio_v58.py',use=use,description=description,
        duration=round(len(x)/RATE,6),bpm=bpm,channels=channels,sampleRate=RATE,rms=round(float(np.sqrt(np.mean(x*x))),6),peak=round(float(np.max(np.abs(x))),6),
        boundaryStep=round(float(np.max(np.abs(x[0]-x[-1]))),6),sha256=hashlib.sha256(ogg.read_bytes()).hexdigest(),masterSha256=hashlib.sha256(wav.read_bytes()).hexdigest()))

for score in SCORES:
    save(score['key'],score['audio'],score['use'],score['description'],bpm=score['bpm'])
save('amb_v58_breeze',breeze,'Day/night homepage and daylight journal','Extremely gentle low air at the window; no gust, crowd, whistle, bird or broadband wind roar.',target=.022,ceiling=.10)
save('amb_v58_rain_drops',rain,'Rainy homepage and journal','Sparse small softened drops against glass, with quiet gaps and no continuous rain hiss, heavy shower, thunder or splash.',target=.022,ceiling=.18)
save('amb_v58_leaves',leaves,'Sunset homepage and journal','Quiet occasional low-passed leaf brushes and barely audible air, no sharp crackles or busy rustle wash.',target=.024,ceiling=.12)
# Single non-looping loading-success sparkle, with a low soft ending cadence.
seconds = .65
loaded = np.zeros((round(seconds*RATE),2))
for at, midi, gain, pan in [(0,72,.18,-.12),(.085,76,.17,.12),(.17,79,.16,-.06),(.255,84,.12,.08)]:
    v = voice(midi,min(.43,seconds-at),'musicbox')
    begin = round(at*RATE)
    angle=(pan+1)*np.pi/4
    v=v[:,None]*np.array([np.cos(angle),np.sin(angle)])[None,:]*gain
    loaded[begin:begin+len(v)] += v
# End at true zero, with a soft complete release and no cancellation click.
loaded *= np.minimum(1,np.maximum(0,(seconds-np.arange(len(loaded))/RATE)/.14))[:,None]
save('sfx_v58_loaded',loaded,'Once when actual asset loading reaches100%, before menu entry','A short quiet ascending C-E-G-C music-box success sparkle; single-shot, never looped.',kind='sfx',target=.075,ceiling=.30)

(OUT/'manifest.json').write_text(json.dumps(ROWS,ensure_ascii=False,indent=2)+'\n')
with (ROOT/'docs/audio-v58.csv').open('w') as f:
    writer=csv.DictWriter(f,fieldnames=list(ROWS[0]))
    writer.writeheader();writer.writerows(ROWS)
print(json.dumps({'tracks':len(ROWS),'bytes':sum((OUT/(r['key']+ext)).stat().st_size for r in ROWS for ext in ['.wav','.ogg']),
    'metrics':[{k:r[k] for k in ['key','duration','bpm','rms','peak','boundaryStep']}for r in ROWS]}))

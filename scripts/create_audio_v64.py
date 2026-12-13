"""Gentle feminine game chatter. Original local synthesis, no sampled speech.

The existing two female base voices serve all eight female character appearances.
Raise the vocal resonances as well as pitch, soften the glottal buzz and consonant
attack, and leave phrase timing, mixer levels and every other audio asset alone.
"""
from pathlib import Path
import hashlib
import json
import math
import wave
import numpy as np

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'public/assets/v64/audio'
OUT.mkdir(parents=True, exist_ok=True)
RATE = 24000
VOWELS = [(780,1150,2450),(450,1850,2650),(310,2150,2950),
          (520,900,2400),(350,720,2200),(670,1600,2500)]
rows = []

for voice, base_pitch, colour in [('F01',325,1.0), ('F02',355,1.035)]:
    for n, old_formants in enumerate(VOWELS):
        rng = np.random.default_rng(702564 + n + (100 if voice == 'F02' else 0))
        duration = .105 + n % 3 * .012
        t = np.arange(round(RATE * duration)) / RATE
        u = t / duration
        # A light voiced inflection, rather than a high, whistling pitch shift.
        contour = 1 + .025*np.sin(math.tau*u*.7) + (.035 if n%2 else -.025)*(u-.5)
        pitch = base_pitch * contour
        phase = np.cumsum(pitch) * math.tau / RATE
        formants = [old_formants[0]*1.15*colour,
                    old_formants[1]*1.24*colour,
                    old_formants[2]*1.16*colour]
        signal = np.zeros_like(t)
        for harmonic in range(1, 35):
            frequency = base_pitch * harmonic
            resonance = sum(np.exp(-.5*((frequency-target)/(110+target*.075))**2)
                            for target in formants)
            weight = (.025 + 1.1*resonance) / harmonic**1.12 * np.exp(-frequency/8500)
            signal += weight*np.sin(phase*harmonic)
        signal /= max(.001, float(np.max(np.abs(signal))))
        # A little breath supports the softer voice without a sharp noise burst.
        noise = rng.normal(0,1,len(t))
        spectrum = np.fft.rfft(noise)
        frequencies = np.fft.rfftfreq(len(t), 1/RATE)
        spectrum *= (1-np.exp(-(frequencies/900)**4))*np.exp(-(frequencies/4300)**4)
        breath = np.fft.irfft(spectrum, n=len(t))
        breath /= max(.001,float(np.max(np.abs(breath))))
        envelope = np.sin(np.minimum(1,t/.014)*math.pi/2)**2
        envelope *= np.sin(np.minimum(1,(duration-t)/.041)*math.pi/2)**2
        signal = (signal*.37 + breath*.011)*envelope
        signal -= signal.mean()
        signal *= envelope
        with wave.open(str(ROOT/f'public/assets/v50/audio/sfx_v50_babble_{voice}_{n}.wav')) as original:
            previous = np.frombuffer(original.readframes(original.getnframes()),dtype='<i2')/32768
        # Keep these small conversational sounds gentle, never gain-match upward.
        rms = float(np.sqrt(np.mean(signal*signal)))
        target_rms = min(.155,float(np.sqrt(np.mean(previous*previous))))
        signal *= min(1,target_rms/max(rms,.001),.40/max(float(abs(signal).max()),.001))
        signal[0]=signal[-1]=0
        pcm=(signal*32767).astype('<i2')
        key=f'sfx_v50_babble_{voice}_{n}'
        filename=f'{key}.wav'
        with wave.open(str(OUT/filename),'wb') as output:
            output.setparams((1,2,RATE,0,'NONE','not compressed'))
            output.writeframes(pcm.tobytes())
        decoded=pcm.astype(float)/32768
        rows.append(dict(key=key,url='/assets/v64/audio/'+filename,kind='sfx',
            duration=len(pcm)/RATE,sampleRate=RATE,channels=1,basePitch=base_pitch,
            formants=[round(x,3) for x in formants],
            rms=float(np.sqrt(np.mean(decoded*decoded))),peak=float(abs(decoded).max()),
            sha256=hashlib.sha256((OUT/filename).read_bytes()).hexdigest(),
            source='scripts/create_audio_v64.py',
            origin='Original local feminine formant/harmonic game synthesis; no human recording or TTS'))

(OUT/'manifest.json').write_text(json.dumps(rows,indent=2)+'\n')
print(f'{len(rows)} feminine chatter syllables generated; all other sounds unchanged')

"""Level-match the three selected user-supplied V6.1 recordings.

Run with --source-dir pointing at the attachment directory on first import.
Thereafter the preserved, hash-verified source copies make this reproducible.
No song, generated Foley or downloaded sample is substituted for an attachment.
"""
from pathlib import Path
import argparse, csv, hashlib, json, shutil, subprocess, wave
import numpy as np

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'public/assets/v61/audio'
SOURCES = OUT / 'sources'
RATE = 32000
SPECS = [
    dict(key='amb_v61_alarm', name='闹铃.mp3', kind='loop', channels=1,
         target=.08, peak=.55, join=.08,
         use='Alarm chapter and its demonstration, replacing the former alarm ring',
         description='The supplied alarm recording, gently level-matched and joined as a continuous loop.'),
    dict(key='amb_v61_home_rain', name='雨.mp3', kind='loop', channels=2,
         target=.038, peak=.42, join=.16,
         use='Equipped rainy homepage only; not the loading page or other home scenes',
         description='The supplied full rain recording, with occasional peaks softened; the mixer places it quietly beneath home music.'),
    dict(key='sfx_v61_loaded', name='xm3617.mp3', kind='sfx', channels=2,
         target=.10, peak=.55, join=0,
         use='One sound at actual 100-percent asset loading, before entering the homepage',
         description='The complete supplied loading-success cue, retaining its natural quiet tail.'),
]

def sha(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()

def decode(path, channels):
    raw = subprocess.check_output(['ffmpeg', '-hide_banner', '-loglevel', 'error',
        '-i', str(path), '-f', 'f32le', '-ac', str(channels), '-ar', str(RATE), '-'])
    return np.frombuffer(raw, dtype='<f4').reshape(-1, channels).astype(np.float64)

def loop_join(x, seconds):
    """Circular overlap: retain all material, overlap the endpoint padding only.

    The output starts joinSeconds into the source; its last crossfaded sample
    leads naturally back into that source point instead of a sudden silence.
    """
    n = min(round(seconds*RATE), len(x)//4)
    angle = (np.arange(n)+.5)/n*np.pi/2
    blend = x[-n:]*np.cos(angle)[:, None] + x[:n]*np.sin(angle)[:, None]
    return np.concatenate((x[n:-n], blend))

def gentle_peak_limit(x, ceiling):
    knee = ceiling*.68
    magnitude = np.abs(x)
    shaped = np.where(magnitude<=knee, magnitude,
        knee+(ceiling-knee)*(1-np.exp(-np.maximum(0, magnitude-knee)/(ceiling-knee))))
    return np.sign(x)*shaped

def loudness(path):
    result = subprocess.run(['ffmpeg', '-hide_banner', '-i', str(path),
        '-af', 'loudnorm=I=-23:TP=-2:LRA=7:print_format=json', '-f', 'null', '-'],
        text=True, stdout=subprocess.DEVNULL, stderr=subprocess.PIPE, check=True)
    try:
        block, _ = json.JSONDecoder().raw_decode(result.stderr[result.stderr.rfind('{'):])
        return {k:float(block[k]) for k in ['input_i','input_tp','input_lra']}
    except (ValueError, KeyError):
        return {}

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--source-dir', type=Path, default=SOURCES)
    args = parser.parse_args()
    OUT.mkdir(parents=True, exist_ok=True)
    SOURCES.mkdir(parents=True, exist_ok=True)
    rows = []
    for spec in SPECS:
        original = args.source_dir/spec['name']
        preserved = SOURCES/spec['name']
        if original.resolve()!=preserved.resolve():
            shutil.copy2(original, preserved)
        source_hash = sha(preserved)
        raw = decode(preserved, spec['channels'])
        source_rms, source_peak = np.sqrt(np.mean(raw*raw)), np.max(np.abs(raw))
        x = loop_join(raw, spec['join']) if spec['join'] else raw.copy()
        # Remove only DC, then leave all ordinary samples under the soft knee
        # unchanged except for one fixed gain. No denoising, new notes or edits.
        x -= np.mean(x, axis=0)
        gain = spec['target']/max(.000001, np.sqrt(np.mean(x*x)))
        x = gentle_peak_limit(x*gain, spec['peak'])
        if spec['kind']=='sfx':
            attack, release = round(.002*RATE), round(.025*RATE)
            x[:attack] *= np.linspace(0, 1, attack)[:, None]
            x[-release:] *= np.linspace(1, 0, release)[:, None]
        pcm = np.round(np.clip(x, -.99, .99)*32767).astype('<i2')
        path = OUT/(spec['key']+'.wav')
        with wave.open(str(path), 'wb') as w:
            w.setparams((spec['channels'], 2, RATE, 0, 'NONE', 'not compressed'))
            w.writeframes(pcm.tobytes())
        ogg = path.with_suffix('.ogg')
        subprocess.run(['ffmpeg','-y','-hide_banner','-loglevel','error','-i',str(path),
                        '-c:a','libvorbis','-q:a','4',str(ogg)], check=True)
        mastered = pcm.astype(np.float64)/32768
        rows.append(dict(key=spec['key'], url='/assets/v61/audio/'+ogg.name,
            fallbackUrl='/assets/v61/audio/'+path.name, masterUrl='/assets/v61/audio/'+path.name,
            kind=spec['kind'], origin='User-supplied recording; level-matched locally, not an original composition or synthesized substitute',
            source='scripts/prepare_audio_v61.py', sourceFilename=spec['name'],
            sourceSha256=source_hash, sourceDecodedDuration=round(len(raw)/RATE, 6),
            sourceRms=round(float(source_rms), 6), sourcePeak=round(float(source_peak), 6),
            duration=round(len(x)/RATE, 6), channels=spec['channels'], sampleRate=RATE,
            loopJoinSeconds=spec['join'], normalizingGain=round(float(gain), 9),
            processing='32kHz resample; DC removal; scalar gain; soft peak knee; '+('circular endpoint overlap' if spec['join'] else '2ms attack and 25ms tail fade'),
            rms=round(float(np.sqrt(np.mean(mastered*mastered))), 6),
            peak=round(float(np.max(np.abs(mastered))), 6),
            boundaryStep=round(float(np.max(np.abs(mastered[0]-mastered[-1]))), 6),
            measuredLoudness=loudness(path), sha256=sha(ogg), masterSha256=sha(path),
            use=spec['use'], description=spec['description']))
    (OUT/'manifest.json').write_text(json.dumps(rows, ensure_ascii=False, indent=2)+'\n')
    docdir = ROOT/'docs'
    docdir.mkdir(exist_ok=True)
    with (docdir/'audio-v61.csv').open('w', newline='') as f:
        writer = csv.DictWriter(f, fieldnames=rows[0].keys())
        writer.writeheader();writer.writerows(rows)
    print(json.dumps([dict(key=r['key'], duration=r['duration'], rms=r['rms'], peak=r['peak'], loudness=r['measuredLoudness']) for r in rows]))

if __name__=='__main__':
    main()

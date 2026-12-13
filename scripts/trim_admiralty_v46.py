#!/usr/bin/env python3
"""Sample-accurate phrase edit of the retained, normalized Admiralty recording.

No download or new speech synthesis. Leaves all original uploads/V4.5 assets
untouched. Run from any cwd; FFmpeg is required for local MP3/Ogg encodes.
"""
from pathlib import Path
from array import array
import hashlib
import json
import subprocess
import sys
import wave

ROOT = Path(__file__).resolve().parents[1]
OLD = ROOT / 'public/assets/v45/audio'
OUT = ROOT / 'public/assets/v46/audio'
KEY = 'voice_arrival_admiralty'
STEM = 'voice_arrival_admiralty-short'
SEGMENTS = [(0.0, 8.80), (11.70, 20.65), (23.80, 31.72)]
GAP = .32
EDGE_FADE = .008

def sha(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()

def run(*args):
    return subprocess.run(args, check=True, stdout=subprocess.PIPE, stderr=subprocess.PIPE).stdout

def decoded_seconds(path, rate):
    pcm = run('ffmpeg', '-nostdin', '-v', 'error', '-i', str(path), '-map', '0:a:0', '-ac', '1', '-ar', str(rate), '-f', 's16le', '-')
    return len(pcm) / 2 / rate

def main():
    old = next(e for e in json.loads((OLD / 'manifest.json').read_text()) if e['key'] == KEY)
    source = ROOT / 'public' / old['masterUrl'].lstrip('/')
    before = sha(source)
    original = OLD / 'sources/voice_arrival_admiralty-original.mp3'
    prior_ledger = next(e for e in json.loads((OLD / 'asset-ledger.json').read_text()) if e['key'] == KEY)
    assert before == prior_ledger['master']['sha256'], 'Retained source master changed'
    assert sha(original) == prior_ledger['source']['sha256'], 'Retained original upload changed'
    OUT.mkdir(parents=True, exist_ok=True)
    (OUT / 'masters').mkdir(exist_ok=True)
    with wave.open(str(source), 'rb') as w:
        assert (w.getnchannels(), w.getsampwidth()) == (1, 2), 'Expected V4.5 mono PCM16 master'
        rate = w.getframerate()
        samples = array('h', w.readframes(w.getnframes()))
    if sys.byteorder != 'little':
        samples.byteswap()
    fade = round(EDGE_FADE * rate)
    gap_frames = round(GAP * rate)
    result = array('h')
    source_edits = []
    cues = []
    for index, (start, end) in enumerate(SEGMENTS):
        first, last = round(start * rate), round(end * rate)
        clip = samples[first:last]
        output_start = len(result) / rate
        for i in range(fade):
            gain = i / max(1, fade-1)
            clip[i] = round(clip[i] * gain)
            clip[-i-1] = round(clip[-i-1] * gain)
        result.extend(clip)
        output_end = len(result) / rate
        source_edits.append({'language': ['yue', 'zh', 'en'][index], 'sourceStart': start, 'sourceEnd': end, 'outputStart': output_start, 'outputEnd': output_end})
        for cue in old['cues']:
            if cue['start'] >= start and cue['end'] <= end:
                assert not any(word in cue['en'] for word in ['Doors', 'End of', 'Thank', 'exit'])
                new = dict(cue)
                new['start'] = round(output_start + cue['start'] - start, 6)
                new['end'] = round(output_start + cue['end'] - start, 6)
                cues.append(new)
        if index < len(SEGMENTS)-1:
            result.extend(array('h', [0]) * gap_frames)
    master = OUT / 'masters' / f'{STEM}.wav'
    encoded = array('h', result)
    if sys.byteorder != 'little':
        encoded.byteswap()
    with wave.open(str(master), 'wb') as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(rate)
        w.writeframes(encoded.tobytes())
    common = ['ffmpeg', '-nostdin', '-v', 'error', '-y', '-i', str(master), '-map_metadata', '-1', '-metadata', 'title=Admiralty - next station and interchange only']
    mp3, ogg = OUT / f'{STEM}.mp3', OUT / f'{STEM}.ogg'
    run(*common, '-c:a', 'libmp3lame', '-q:a', '3', str(mp3))
    run(*common, '-c:a', 'libvorbis', '-q:a', '4', str(ogg))
    duration = len(result) / rate
    measured = {format_: decoded_seconds(path, rate) for format_, path in [('wav', master), ('mp3', mp3), ('ogg', ogg)]}
    assert measured['wav'] == duration
    assert abs(measured['mp3'] - duration) < .002
    assert abs(measured['ogg'] - duration) < .020
    assert len(cues) == 9
    assert [c['language'] for c in cues] == ['yue']*3 + ['zh']*3 + ['en']*3
    assert all(0 <= c['start'] < c['end'] <= duration for c in cues)
    assert sha(source) == before
    entry = {
        'key': KEY, 'url': f'/assets/v46/audio/{STEM}.mp3',
        'oggUrl': f'/assets/v46/audio/{STEM}.ogg',
        'masterUrl': f'/assets/v46/audio/masters/{STEM}.wav',
        'kind': 'voice', 'origin': 'user-supplied recording 金钟.mp3 · V4.6 phrase edit; original speed; no new speech',
        'duration': measured['mp3'], 'masterDuration': duration, 'oggDuration': measured['ogg'],
        'subtitle': {
            'en': 'Next station: Admiralty. Interchange station for the Island Line, Tsuen Wan Line and South Island Line.',
            'zh': '下一站：金钟，乘客可以转乘港岛线、荃湾线或南港岛线。',
        }, 'cues': cues,
        'sourceMaster': old['masterUrl'], 'sourceMasterSha256': before,
        'sourceSegments': source_edits,
        'insertedSilenceBetweenLanguages': GAP,
        'edgeFadeSeconds': EDGE_FADE,
        'removedSourceIntervals': [[8.80, 11.70], [20.65, 23.80], [31.72, old['duration']]],
        'speed': 1, 'languageOrder': ['yue', 'zh', 'en'],
        'cueVerification': 'Rebased existing V4.5 ASR/VAD/10ms RMS cue evidence after sample-accurate sentence edits. Cuts fall in inter-sentence low-energy intervals. Not manually listened/native-speaker verified.',
    }
    (OUT / 'manifest.json').write_text(json.dumps([entry], ensure_ascii=False, indent=2) + '\n')
    ledger = {
        'sourceOriginalName': '金钟.mp3', 'sourceMaster': old['masterUrl'],
        'sourceMasterSha256Before': before, 'sourceMasterSha256After': sha(source),
        'sourceOriginalPath': '/assets/v45/audio/sources/voice_arrival_admiralty-original.mp3',
        'sourceOriginalSha256': sha(original), 'sourceOriginalMatchesV45Ledger': sha(original) == prior_ledger['source']['sha256'],
        'originalDuration': old['duration'], 'sampleRate': rate, 'outputFrames': len(result),
        'retained': source_edits, 'removed': entry['removedSourceIntervals'],
        'gapSeconds': GAP, 'edgeFadeSeconds': EDGE_FADE, 'speed': 1,
        'contains': 'Original opening ambience, then Cantonese / Mandarin / English next-station and interchange only.',
        'excluded': 'All three right-hand-door sentences; all terminus / thank-you / exit announcements.',
        'evidence': ['/assets/v45/audio/evidence/machine-admiralty-asr.json', '/assets/v45/audio/evidence/machine-targeted-asr.json', '/assets/v45/audio/evidence/machine-silero-vad.json', '/assets/v45/audio/evidence/voice_arrival_admiralty-rms.csv'],
        'validation': {'decodedDurations': measured, 'cueCount': len(cues), 'sourceUnchanged': sha(source) == before, 'humanListening': False},
        'outputs': [{'file': '/assets/v46/audio/' + str(p.relative_to(OUT)), 'sha256': sha(p), 'bytes': p.stat().st_size} for p in [master, mp3, ogg]],
    }
    (OUT / 'edit-ledger.json').write_text(json.dumps(ledger, ensure_ascii=False, indent=2) + '\n')
    print(json.dumps({'duration': measured['mp3'], 'masterDuration': duration, 'oggDuration': measured['ogg'], 'cues': len(cues), 'sourceUnchanged': True}, ensure_ascii=False))

if __name__ == '__main__':
    main()

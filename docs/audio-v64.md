# V6.4 feminine character chatter

The eight female appearances (Chloe, Iris, Aurora, Celine, Jade, Sienna, Aria and Luna) already route to female base voices F01/F02. Their twelve short chatter syllables now use locally synthesized, softer feminine vocal resonances, lightly raised pitch (325/355 Hz base), a smoother onset and a very quiet breath layer. This preserves the cute game chatter rhythm without making it a piercing pitch-shift effect.

`scripts/create_audio_v64.py` reproduces the PCM files and `public/assets/v64/audio/manifest.json`. The manifest overrides only the twelve existing female chatter keys, with new asset URLs so returning browsers receive the updated sounds. Each syllable retains its prior duration; measured RMS never exceeds the old sound or 0.155, and peak stays below 0.40. The mixer gains remain unchanged.

Male characters, professor, music, input ticks, loading chime, rain and incident sounds are unchanged. Chatter remains a short transient effect and does not restart or duck the music. Automated checks cover file integrity, actual waveform pitch/loudness/endpoints, all female roster routes and runtime source continuity.

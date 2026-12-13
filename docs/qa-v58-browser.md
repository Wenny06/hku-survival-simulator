# V5.8 focused browser and signal verification

13 December 2026, Hong Kong. Managed Vite preview in Chrome, 1363×936 viewport. All interactive checks used DEV fixtures with isolated storage; real player coins, ownership, equipment and guide history were not modified.

## Loading and sound

- Observed the real progress indicator at100%, loader still visible, with the new “加载完成，准备出发。” message. The homepage followed the short success cue.
- Live WebAudio diagnostics after that transition reported `loadingSuccessAttempted:true`, `loadingSuccessPlayed:true`, and `lastStartedEffect:sfx_v58_loaded`. New manifest cue duration is650ms; code plays it before menu entry and permits720ms only when playback actually starts. Decode waiting is bounded to500ms. Muted/autoplay-locked paths are verified separately by mixer tests and do not defer a cue to a later click.
- Rain-equipped actual homepage selected only `bgm_v58_home` and `amb_v58_rain_drops` at respective base gains0.29/0.12, with context running/unlocked and audible state true. The old broad rain loop was absent.
- Day homepage selected new home music and `amb_v58_breeze`; opening tabs/equipment did not change these keys or replay the loading cue.
- Real alarm/grip view selected `bgm_v58_wakeup` (base0.27); a real balance incident selected `bgm_v58_incident` (0.28); classroom selected `bgm_v58_class` (0.26); Boss introduction selected `bgm_v58_boss` at the demonstration gain0.1798. Waiting for asynchronous decoding confirmed both classroom loops after the initial ambience started.
- Automated routing tests additionally cover distinct metro, train, runner, sleep/journal, all equivalent demonstrations and grip routing, retiring previous loops and retaining voice/mute/pause guards.

These browser checks inspect actual running audio sources and gains. They do not claim a separate human listening study. Independent signal review found12 valid original assets, distinct16-bar arrangements, quiet rain gaps over approximately81% of20ms windows, no continuous rain noise layer, bounded levels/high-frequency energy, normal loop seams and a650ms chime tail fading to silence. Details and reproducible provenance are in `audio-v58.md`/CSV and the asset tests.

## Equipment clipping

- Opened Luna's equipment from her collection card with only the included celebration owned. In Celebrations, full character preview, name, description and disabled Equipped button all fit within the card.
- Measured the card at approximately284px high; its preview, copy and button rectangles were all inside the article, and the complete article fit inside the existing list viewport.
- Checked the report tab: preview and button also remained inside its independent complete card, without inheriting figure sizing on the article.
- Purchased the two available optional celebrations with isolated fixture coins, returned to Luna's equipment, and checked all three owned cards. Each retained the same complete height, with every child inside its article. List client height was349px and scroll height587px; the list scrolled instead of shrinking its cards.
- Clicked the last celebration's Equip button: it became Equipped, the summary and large portrait updated, and the button was visible at the bottom of its complete card. No external purchase or real storage mutation occurred.

## Integration

The accelerated ordinary-input QAPilot reached the final report with Luna/U10 on HKU Main Campus: all five chapter grades present, zero failures, no missing images, successful load cue and an empty browser error log. Incidents retained the prior visitor/travel-card/lost-kitten stories and timing/memory/match mechanics.

This was an accelerated integration smoke check (`normalSpeed:false`), not a human-paced playthrough. Full regression suite:353 tests passed. Focused audio tests include33 mixer tests and2 asset tests. TypeScript and production build validation are run before publication. No game-model, difficulty, reward, scoring, route, character-art or catalogue changes were made in V5.8.

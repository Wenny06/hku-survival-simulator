# V4.6 — My Students, Campus Coins and a shorter train journey

12 December2026, Asia/Hong_Kong. This revision adds optional custom students alongside the approved four. Existing stage rules, timers, difficulty, local retries, both campuses, stage grading and original skills remain unchanged.

## Student wardrobe and library

Home has Campus Students and My Students tabs, a Create a Student button and a device-wide Campus Coins balance. The existing four cards remain available. My Students holds named saved looks and an Edit Look control. Selecting the same completed custom student again opens that student's own passport/chapters. Names, appearance, selected skill, wardrobe ownership and balances survive reload in the same browser on the same device. No account, remote avatar API or payment service is added. Names accept up to24 Unicode code points after normalization/control-character removal and are escaped before HTML insertion.

The editor has a large live pixel preview, gender selection, nine category tabs, owned/locked states, previews, exact coin prices and a clear Save & Select control. A locked item can be previewed, but cannot be saved/equipped until bought. Selecting a top/bottom leaves onepiece mode. Selecting a onepiece preserves the stored separates underneath. The same purchased item is usable on all compatible DIY students; shared accessories/eye colours/skills work across genders.

| Choice | Male | Female |
| --- | ---: | ---: |
| Hair style + palette |6|6|
| Tops |4|4|
| Bottoms |4|4|
| Onepieces |4|4|
| Eye colours |4 shared|4 shared|
| Glasses |none, round, square, sunglasses|same|
| Hats |none, cap, beanie, bucket|same|
| Bags |navy, burgundy, yellow, charcoal|same|

There are56 catalogue entries, including four skills. New devices own only starter hair, a cream tee, navy denim, brown eyes, no glasses/hat, the navy bag and Time Buffer. The initial spendable balance is0. Other45 entries are locked. Full catalogue names, prices and palettes are exported to workshop-catalog-v46.csv/json from the actual source catalogue.

Each custom student has a stable random ID, separate from all four approved IDs. A template ID is retained internally only for NPC/legacy compatibility; actual player textures, display name, history, reward identity and chosen skill come from the custom session snapshot. Runtime builds40 complete character frames and6 complete scene frames for the selected look, rather than loading a mismatched approved character. The rig covers running/jumping, all four maze directions, classroom reactions, separate sleep/eating, resource expressions, packing, portraits/face puzzle and victory. Two new neutral generated backgrounds let the renderer integrate the custom student lying under the duvet and sitting on a crowded train bench. Original bedroom/train artwork already containing a fixed approved student is not reused as the DIY complete scene. Final train composite is244×450 at bottom centre(430,635), with a0.82 train-only head scale. See diy-art-v46.md for exact generated prompts, fixed geometry and the Canvas2D layer contract. No runtime external generator is used.

## Coins and unlocks

Campus Coins are device-wide and earned through play. They buy permanent compatible wardrobe items or DIY skill ownership; original students retain their existing signature skills.

| Cleared chapter | Base coins | Added |
| --- | ---: | --- |
| Alarm |8|2 per chapter star|
| Crowd maze |12|2 per star|
| Race/check-in |18|2 per star|
| Classroom |22|2 per star|
| Assignment boss |32|2 per star|

Practice pays half the clear amount, rounded down. Each full day adds25. First full clear with each student adds50; each new campus cleared with that student adds15. Newly earned achievements add6–120 according to their challenge; a newly earned whole-day title adds10–65. For example, first full-day achievement20, both campuses50, a clean day35, all chapters five stars120,5/10 failures10/18,3/10 boss losses12/24, water8/20 uses15/30, thirty nap seconds12, ten foods20, five burgers25, three rescues30. Exact values live in workshop.ts.

DIY skill prices: Time Buffer0, Deadline Shield180, Laser Focus240, Paper Shredder220. Every ability still requires the ordinary four-stage charge and permits one five-second boss activation. The selected purchased ability controls the real boss behavior, visual effect, colour and sound. Buying a skill does not equip it automatically on saved students; Save & Select commits the editor's choice.

A chapter claim uses the full-run ID plus chapter. Retries/rendering/callbacks cannot claim that clear twice. A genuinely completed practice replay gets a new reward ID; failed retries do not manufacture a payout. Permanent full-day/campus/title/achievement entitlements are kept separately from the bounded recent chapter-claim log and use persistent claim IDs and credited-clear counters, so opening the app again does not repeat catch-up rewards. Existing completed histories receive appropriate one-time retroactive milestone coins; no old chapter grades are invented. Purchase checks refreshed ownership and balance, deducts exactly once and refuses insufficient balances. Storage failures retain a playable tab-memory state with an explicit message. Coins have no backend, real-money purchase or exchange.

## Loading and train edit

The packing student is now selected from a persistent shuffled bag. All four appear in each complete bag; the next bag cannot begin with the last student from the previous bag. Consecutive opens therefore do not repeat. A window crossing a bag boundary can contain an earlier non-adjacent repeat. The loader still uses actual asset progress and does not impose an artificial minimum duration.

The Admiralty announcement is now26.310s. It retains complete Cantonese→Mandarin→English next-station/interchange segments and removes right-door, terminus, thanks and exit material. Nine phrase captions were rebased to the edited recording; playback speed remains1. Train transition duration is approximately27.71s including its existing lead/tail, and it still waits for actual audio completion. The original64.776s master/upload remain intact. HKU and the preferred SoundCloud closing recording remain unchanged. See audio-v46.md for exact cut intervals and output validation.

## Storage and scope

Workshop key: hku-avatar-workshop-v1. History remains hku-device-progress-v1 with additive support for validated diy- IDs. Packing order uses hku-loading-shuffle-v1. Active run clocks/progress remain unsaved. All records depend on the same retained browser profile/site data; they do not sync across browsers/devices. The Site audience and external repository identity remain unchanged.

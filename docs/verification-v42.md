# Verification — V4.2

12 December2026, Asia/Hong_Kong. Latest user clarification: memory preview2s, recall has no separate timer, overall race countdown continues. Ordinary key challenge remains3s. Maths/IP wrong answer remains1s each.

## Completed checks

- Strict TypeScript check passed.
- **86 rule/resource/audio tests passed**,0failed,0skipped. Final packaging reruns these and production build on the delivered source.
- Eight character/route model runs completed with ordinary action methods at1/120s, including all four skills. `docs/qa-v4-model-results.json` contains outputs.
- **409 runtime images**: unique keys, file existence and decoded dimensions checked. New boss has8 true-alpha256×256 sprites and preserved original generation prompts/masters.

## Actual browser runs

Desktop Chrome, managed Vite preview. Both routes ran from selection to report using the development-only **normal-speed ordinary-input pilot** (`speed=1&audit=timing`). This is automatic input at1× game speed, not a human manual playthrough. It never sets game outcomes, score or clocks.

The pilot deliberately waits for the timed-key round to expire, holds memory recall beyond the previous3s deadline before entering a wrong key, and answers one IP and one maths question wrongly. This observes actual runtime consequences rather than only checking constants.

| Observation | Matthew / Admiralty / English | Iris / HKU / Chinese |
| --- | --- | --- |
| Full flow through report | Passed | Passed |
| Retries / runner collisions |0 /0|0 /0|
| Memory preview, wall observation |2.000s|1.999s|
| Memory input held with no automatic reset |4.516s|4.515s|
| Race time spent during that recall hold |4.51567s|4.51566s|
| Ordinary keys timeout refresh, wall observation |3.016s|3.017s|
| IP mistake queued delay |1s|1s|
| Maths mistake cumulative delay |2s|2s|
| Actual door delay, wall observation |2.000s|2.000s|
| Door delay, simulated race time |1.99953s|1.99959s|
| Final check-in time left |58.18603s|58.20269s|
| Class survival / energy / food |60s /100% /100%|60s /100% /100%|
| Boss survival |30s|30s|
| Boss work generated / peak visible |264 /39|264 /39|
| Ability used / work cleared |Shield /3|Shredder /30|
| Missing registered images |None|None|
| Final grade |5★,98/100|5★,98/100|

Wall observations sample a rendered state at frame boundaries. The approximately16ms key timeout difference is one60Hz frame; model tests verify the exact3s transition. Full summarized evidence is in `docs/qa-v42-browser-results.json`.

The phase logs confirm alarm, gate, metro, route-correct arrival, runner/card/face check, class, boss and result. HKU Chinese UI displayed the corresponding station and the updated untimed-recall explanation. No game-origin console error was observed. Browser-extension metadata errors were excluded from this game error count.

## Targeted visual/control checks

- New boss sprites, arena, trails and post-hit retry were inspected in a dedicated late-phase fixture. Native pointer movement and Q activated the shockwave beam; its rings, core, glow and single-use cooldown were visible.
- The normal-speed Admiralty run showed the shield, telegraphed barrage, open escape gap and subsequent30s completion. The HKU run activated the radial shredder and completed.
- Found and fixed a visibility problem: the generic giant final countdown could cover incoming boss objects. Only the boss now keeps the countdown in its top clock. Other chapter countdown displays are unchanged.
- Earlier retained V4 checks covered real alarm alternation, actual five-key recall, RPS and sorting controls, boss local retry, pause and in-pause language retention. V4.2 rule tests cover the new memory semantics and boss tuning; these old observations are not presented as new manual full runs.

## Rule coverage

Alarm five dodges/grip decay/alternation/two hits; metro25s/full-body boarding/reachability; frozen event readings;3s timed-key refresh;2s memory preview/untimed recall/global-time expiry;1s maths/IP queue and click-spam guard; zero-error door access and exact queued waits; fixed corridor projection; three collisions; final face placement deadline atomicity; classroom food/energy/shared rescue; dense deterministic boss rain,0.7s prewarning and two empty barrage lanes; larger avatar collider; four abilities and five-second expiry;30s victory boundary; unique charge and local retries; voice guard and mixer cleanup.

## Limits

Physical mobile touch/orientation, broad Safari/Firefox regression, human first-attempt difficulty and a human manual full playthrough remain unverified. All tested full routes used automatic input at normal speed. The dodge pilot has precise full-state observations and is not a measure of human difficulty. MTR-style audio remains the accurately labeled local game synthesis; this revision adds no claimed official recordings or new human voice.

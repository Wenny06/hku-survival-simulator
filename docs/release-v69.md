# V6.9 — audible startup and a local testing wallet

- Each full-page visit starts unmuted and attempts autoplay. A valid positive
  saved master level is retained; zero/invalid levels return to the existing
  gentle0.58 master setting. Players can still mute or change volume during
  that visit. Browser autoplay restrictions are respected; existing pointer/key
  handlers retry playback without restarting the current BGM.
- The first-visit gift is resolved before new sound preferences are persisted,
  so creating mute/volume keys cannot turn a new device into a legacy visitor.
- An explicit playtest link enables unlimited coins only in the current
  browser. Query activation survives the private Site's sign-in return URL;
  fragment activation also works for a page already open. Activation parameters
  are removed from the address after being saved. Ordinary links do not grant
  testing to another browser.
- Testing shows`∞` on the homepage, Campus Store and chapter wallet labels.
  Existing affordability checks use a finite allowance, while purchases retain
  their normal item validation and manual unlock/equip behavior. Only deductions
  are bypassed: original earned coins, legitimate rewards, first-gift claims,
  purchase ownership and saved records are retained. No Infinity/null balance
  is written to the ordinary wallet.
- No saves are reset. The local playtest flag is separate from the wallet and
  can be retired when a fresh testing profile is requested later. This is a
  game testing convenience, not account authentication or real currency.

## Verification

- Full regression suite:528 passed,0 failed; TypeScript and diff checks passed.
- Unit coverage includes old mute/zero preferences, blocked storage/autoplay,
  valid volume retention, ordinary/invalid activation links, query and fragment
  cleanup, browser-local persistence, and all normal/test wallet purchase paths.
- Browser baseline showed554 ordinary coins. Without a click, the audio mixer
  reported running/audible, unmuted, autoplayAttempted=true, and unchanged home
  BGM gain0.232.
- Activated testing from the real homepage: a720-coin Celine,2000-coin Supernova
  and160-coin report card were manually bought/equipped while the balance stayed
  `∞`. Reload retained both the test flag and the increased collection count.
- A manual mute worked during the visit; reloading restored unmuted audible
  home playback. Query activation and activation of an already-open page both
  returned to the clean homepage URL.
- An isolated fresh visitor still showed0 coins,0/10 collectible students and
  the original red-emphasised first-look gift as step1 of11.
- Existing ordinary-wallet, first-look, equipment and record tests remain in
  the full regression suite. No music files, mixer gains, prices, reward values,
  gameplay difficulty or saved-record schemas were changed.

# V7.9 — classroom orientation and concise teaching sequence

- The distant professor uses only a strict rear-view sprite during teaching.
  The new transparent pixel asset has no visible face or profile and preserves
  the existing foot baseline. Looking warnings and student selection use the
  existing front-facing gestures. Drawing resolves the current model state
  immediately, including the first frame after a transition.
- The classroom guide demonstrates resource decline, Z to sleep/wake and E to
  eat/put away food, stopping during the turn warning, and separate caught-
  sleeping and caught-eating failure examples. It then shows the three-second
  choice window, matching any neighbour to lower suspicion, a nonmatching
  action increasing suspicion, quizzes, the three-save limit and dismissal
  after sixty active seconds. Captions stay short in both languages.
- Demonstrations use isolated instances of the production classroom rules,
  public actions and active-time ticks. Real play's drain, warning, reaction,
  quiz, save-limit and dismissal rules are unchanged. Sleep/eating remain
  silent in the guide. Other chapters and their demonstrations are unchanged.

## Validation

- Professor expression regression covers 256 seeds, first frame and every
  return to teaching; line expressions remain stable through time and pause.
- Browser checks confirm the strict rear-view teaching pose and front-facing
  pose together with the visible turn warning in formal classroom gameplay.
- All 715 automated checks pass, including real Z/E recovery and explicit
  warning stops, both caught failures, three distinct NPC reactions, the
  three-second choice, suspicion increase, quiz success/failure, all three
  earned saves, an actual sixty-second win, deterministic replay and silent
  sleep/eating. Chinese captions stay within 30 characters and English within
  80 characters. TypeScript and git diff checks pass.
- Browser review covers sleeping behind the back-facing professor, Z during
  the visible turn countdown, E already putting food away before zero, the
  caught-eating failure, the 2.8-second NPC choice, a real +33.3 suspicion
  result, the English quiz layout and a sixty-second dismissal. After a
  correct quiz answer the distant professor returns to the rear-view pose.
- Production build verifies all 1,645 registered runtime asset URLs. Expanded
  output is 241,745,385 bytes, below the deployment cap; source artwork is
  retained in the repository and excluded from the deployed runtime.

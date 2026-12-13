# Dejected chapter failure presentation

All fourteen students use their own existing V52 worried portrait after any
chapter failure. The portraits were visually inspected individually: each has
downturned brows, an uneasy mouth and a visible sweat/tear detail, while keeping
the student's actual hair, accessories and clothing. The surprise/running
`stumble` poses were inspected and rejected for this use.

The side portrait makes one small shoulder-drop gesture and settles into a
slightly slumped pose. A muted cloud and short drooping lines make the failure
state legible without switching facial art during dialogue. Reduced motion
retains the settled pose. The embedded practice outcome uses the same portrait
at a smaller size.

This is a presentation of existing authored art, not new raster artwork. It adds
no image assets, changes no character identity, and leaves chapter failure rules
and retry actions intact. Existing failure-story dialogue already uses the same
student's worried portrait (the secondary left portrait when the professor is
speaking).

| Student | Failure portrait key |
| --- | --- |
| Matthew | `v52-portrait-M01-worried` |
| Chloe | `v52-portrait-F01-worried` |
| Ethan | `v52-portrait-M02-worried` |
| Iris | `v52-portrait-F02-worried` |
| Aurora | `v52-portrait-U01-worried` |
| Celine | `v52-portrait-U02-worried` |
| Nico | `v52-portrait-U03-worried` |
| Jade | `v52-portrait-U04-worried` |
| Felix | `v52-portrait-U05-worried` |
| Sienna | `v52-portrait-U06-worried` |
| Rowan | `v52-portrait-U07-worried` |
| Aria | `v52-portrait-U08-worried` |
| Hugo | `v52-portrait-U09-worried` |
| Luna | `v52-portrait-U10-worried` |

`tests/failure-avatar-v62.test.ts` checks the exact playable roster, individual
runtime asset hashes, both panel sizes, safe legacy fallback and the single
nonrepeating gesture. Main chapter/practice panel integration is performed by
the integrating agent.

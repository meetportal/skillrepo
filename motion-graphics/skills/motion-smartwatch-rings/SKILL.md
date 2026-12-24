---
name: motion-smartwatch-rings
description: Make voiced smartwatch activity ring reels (1080x1920, 30 fps) in Remotion, drawn in code. A rugged invented smartwatch fills the frame on a wrist, with the strap and a knit sleeve cropped at the edges; its face tells the story with activity rings that fill, lap and snap empty, a coach alert with a pace dial, soft haptic ripples, badges for injuries and achievements, a training plan of three rings that close day by day, and the call to action on the watch face. Use for "too much too fast, then a steady plan" stories: pacing, warm-up, habits, goals, recovery, in English or Hinglish.
---

# motion-smartwatch-rings

> **Build to `motion-build`.** This skill supplies the device, the scene ideas and the code starting point. Where it names fonts, text sizes, colours, safe zones, a script length or sounds, `motion-build`, `motion-brief`, `motion-voice` and `motion-sound` win.

The watch is the argument: one ring is the goal, going all in laps it until the coach says "Too fast", the ring snaps empty and an injury badge appears; then a training plan of smaller rings closes one small step a day, a rest day protects what matters, and an achievement badge pays it off. The viewer knows activity rings in the first second, so the story reads with the sound off.

Argument: the device is the watch face and its rings. New ideas need new ring names, new badge words and new coach lines; the case, wrist, rings, ripples and faces stay.

Start a new reel by copying the example: `cp -r studio/src/v4/reel149 studio/src/v4/reel<NN>`, then in `timing.ts` point the `words.json` import at `studio/public/vo/<id>/`, set `DURATION` to the bed length times 30, and rewrite the beat objects (`HOOK`, `ALLIN`, `ALERT` and so on) with word indices from the new voice. Rename the composition in `entry.ts` and `index.tsx`. Write `reels/<id>/cues.json` and `shots.json` from `sound.ts` with a one-line `bun -e` that imports `buildCues` and `buildShots`.

Example reel: `reels/149-english-smartwatch-rings/` (code in `studio/src/v4/reel149`, composition `CloseRings`, kit `studio/src/v4/kits/smartwatch-rings-pro.tsx`).

## Design system

| Token | Value | Use |
|---|---|---|
| Screen | `SW.oled` near black, glass sheen from the top left | every face |
| Main ring | `SW.ember` lap one, `SW.hot` lap two, `SW.red` lap three | the main domain, going all in |
| Plan rings | `SW.mint`, `SW.sky`, `SW.violet` | the three sending domains |
| Alert | `SW.red` on a deep red radial face, `SW.redDeep` badge rim | coach alert, injury |
| Rest | `SW.rest` indigo on a night face | the main domain resting |
| Achievement | `SW.gold`, `SW.goldDeep` on a dark gold face | the payoff badge |
| Go | `SW.green` | Ready, Tap to start, the reply |
| Case | graphite, brushed, four screws, an ember bezel line, crown and an ember button on the right | the hero object |
| Wrist | warm skin with cylinder shading, slate ribbed strap with a keeper and pin holes, navy knit sleeve along the bottom | fills the frame around the case |

- Type: Geist 650 to 760 for face statements (`BigWord` 116 to 220 px) and the coach line (58 to 76 px), Inter 700 for headers, pills and legends (40 to 46 px), Instrument Serif italic only for the offer line. Sizes are before the camera scale of about 1.1, so they read larger on screen.
- Motion: faces change on hard cuts on the beat with a faint `Sweep` of light; inside a face, entrances use `settle`, badges and envelopes `snap`; rings fill with `EASE.inOut`, snap empty with `EASE.in` over 8 frames. The camera holds a different scale per scene (1.08 to 1.13) and pushes about one percent through the scene.
- Haptics: one `Ripples` ring at a time expands from the case over the skin and strap, with a 12 frame `buzz` of the case of under 3 px. Never more than one or two ripples close together, never a flashing screen: `SoftPulse` is a single soft rise and fall.

## Layout

World: `CASE` is x 24 to 1056, y 186 to 1494; `SCREEN` is x 70 to 1010, y 232 to 1448 with a corner radius of 170. Children of `WatchCase` use screen-local coordinates (940 by 1216). The whole world scales around (540, 840).

Face grid (screen-local): header at y 44 (icon, label, pill on the right); one big ring centred at (470, 500), radius 300, width 112, or three concentric rings centred at (470, 462), radii 296, 200 and 104, width 84; legend at y 818; coach line at y 884 (one ring) or 1022 (three rings); a pill at y 1078. Keep text inside x 96 to 844 so the rounded corners never cut it.

## Components (`studio/src/v4/kits/smartwatch-rings-pro.tsx`)

| Component | Props | For |
|---|---|---|
| `Wrist` | `f` | skin, strap with ribs, keeper and pin holes, knit sleeve |
| `WatchCase` | `f`, `children`, `screen`, `dx`, `bezelGlow` | case, crown, buttons, screws, bezel, screen with glass |
| `Ripples`, `buzz` | `f`, `at` (frames), `color` | haptic rings over the wrist, case micro shake |
| `Ring` | `cx`, `cy`, `r`, `w`, `p` (laps, can pass one), `colors` per lap, `track`, `glow`, `glowColor`, `goal` | an activity ring; laps over one get a shadowed tip |
| `Header` | `f`, `icon`, `label`, `color`, `right` | the face's top row |
| `Pill` | `text`, `color`, `ink`, `size`, `icon`, `solid` | status chips |
| `CoachLine` | `f`, `words` (`Wd[]`), `y`, `size` | the spoken line, word by word, unspoken words dim |
| `BigWord` | `f`, `at`, `lines`, `y`, `size`, `color`, `align` | statements on the face |
| `EnvelopeStack` | `f`, `n`, `at`, `s` | envelopes piling up inside a ring |
| `PaceDial` | `f`, `cx`, `cy`, `r`, `needle` (0 to 1), `hot` | green, amber and red pace gauge |
| `IconShield` | `stamp`, `label` | the spam filter, with a stamp |
| `InjuryBadge` | `f`, `at`, `label`, `sub` | hexagon badge with crossed bandages |
| `Invoice` | `s`, `stamp` | paper invoice with a SPAM stamp |
| `Medal`, `IconReply` | `f`, `at`, `icon` | the achievement badge |
| `IconMoon`, `IconRings`, `IconWhistle`, `IconCheck`, `IconEnvelope` | colours, scale | face icons |
| `Legend` | `f`, `rows` (`color`, `label`, `status`, `closedAt`, `at`) | ring names with Closed checks |
| `ReplyCard` | `f`, `at`, `name`, `body` | the reply on the watch |
| `CoachPanel`, `Logo` | rows with `state`, `color`, `at` | the Mailinfra panel and logo on the face |
| `SoftPulse`, `Sweep`, `Sparks` | `f`, `at` | one soft colour pulse, a cut glint, ring close sparks |

## Scene grammar

| Scene | Job | Face | Timing |
|---|---|---|---|
| Goal | the setup, frame 0 | one ember ring a little filled, an envelope, "Goal: a few" | first word |
| All in | the cause | the ring laps itself, ember to red, envelopes pile up | on "all in" |
| Alert | the warning | red face, huge "Slow down", then "Too fast.", pace dial pinned | one ripple per phrase |
| Filter | the failure | shield drops in, the ring snaps empty, SPAM stamp | on "steps in" |
| Injured | decisive | injury badge in the empty ring, the invoice slides out stamped | on "injured" |
| Plan | the fix | three rings light up with their domain names | one ring per word |
| Days | gradual | Today, Tomorrow pills; rings fill in small steps | per "a few" |
| Rest | protection | night face, sleeping moon, main domain Resting | on "rests" |
| Closed | the build | each ring closes with sparks and a soft ripple | on each "closed" |
| Achievement | payoff | gold medal, "First reply", the reply card | on "achievement" |
| Coach | the product | Mailinfra logo and panel | on the brand line |
| Call to action | close | "Start free", the address underlined, the offer line, Tap to start | to the end |

## Writing a script for this style

- 70 to 95 words in a calm coach voice, short sentences: "Slow down, it says. Too fast." "Ring closed."
- Repetition is the rhythm: a few today, a few more tomorrow; ring closed three times.
- One alert, one injury, one plan, one achievement. Every line is a face or a change on a face.
- No digits anywhere: no step counts, times or percentages. Fill, words, pills and icons carry it.

## Variations

- Sleep score: rings become sleep stages, the alert is "Late night", the payoff badge "Rested".
- Hydration: one ring per glass, the injury is "Dehydrated".
- Team challenge: three friends' rings side by side, one burns out, the steady ones finish.
- Round face: keep the kit but clip the screen to a circle and shrink the legend into a ring of words.

## Sound

`r6-riser-1` and `15-whir` under the lapping ring, `r6-pop` per envelope, `10-error` and `14-buzz` for each alert phrase, `r6-spam-2` with `r6-thud-1` on the snap, `08-fail` on the injury badge, `06-stamp` on the invoice, `12-click` (the crown) on each face change into the plan, `05-tick` and `08-tick` on the small fill steps, `10-chime` rising half a semitone per ring closed with a quiet `14-buzz`, `05-sting` and `10-swell` for the medal, `r6-notify-1` for the reply, `09-ding` on "Start free".

## Checks

- The case fills most of the frame in every scene; strap and sleeve are cropped at the edges, the bottom never shows bare skin.
- Every face opens with its hero already on screen; nothing waits on a blank face.
- One ripple at a time; no flashing; no digits on the face, pills or badges.
- Coach line words light up with the voice; when the face shows the words large, the coach line steps aside.
- The reply is fresh for each reel.

## Pitfalls

- `Ring` laps over one draw a shadowed tip; keep `p` under about three or the overlaps get muddy.
- `Ring` uses gradient ids from its centre and radius; two rings with the same centre and radius in one frame share ids, so give them different radii.
- Text sizes are set before the camera scale; at scale 1.13 a face corner moves toward the frame edge, so keep text inside x 96 to 844 screen-local.
- Envelopes in `EnvelopeStack` stack upward from the bottom of their box; past about eight they rise into the header.

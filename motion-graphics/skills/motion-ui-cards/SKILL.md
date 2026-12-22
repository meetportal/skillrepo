---
name: motion-ui-cards
description: Build a voiced 2.5D product UI reel (1080x1920, 30 fps) in Remotion, with no footage. Crisp DOM product panels (domain tiles, risk bar, reputation gauge, warm-up rows, SPF/DKIM/DMARC checks, safe limit bars, growth chart) laid on a grid in 3D space; a camera flies panel to panel on the voice with motion blur, then pulls back to reveal the whole setup. Big masked headlines, processed voice, ducked music, word keyed SFX, frame QA and a blind review loop. Use for Mail Infra product explainer reels or any SaaS that swaps in its own brand.json.
---

# motion-ui-cards (v2)

> **Build to `motion-build`.** This skill supplies the device, the scene ideas and the code starting point. Where it names fonts, text sizes, colours, safe zones, an end card, a script length or stock sounds, `motion-build`, `motion-brief`, `motion-voice` and `motion-sound` win: no Poppins or Lora, no `EndCard`, no library music.

Reference build: `reels/02-english-one-domain` (composition `OneDomainV2`, code in `studio/src/v2/reel02/`). Read `research/motion-bible.md` first. The pipeline (script, voice, shot list, render, `tools/qa.py`, `tools/mix.py`, `tools/export.py`, blind review loop) is the same as `skills/motion-kinetic-type/SKILL.md`; only the picture system differs.

v1 (one card swapped for the next inside a static frame, small widgets, empty space) was the wrong approach: nothing carried the eye from idea to idea. v2 puts every idea in one space and moves the camera.

## v3: one persistent morph card (what the review loop converged on)

Blind reviews of the camera-world version (v2) kept flagging the same two things: whips between panels pass through empty space, and DOM motion blur shows stepped ghost copies of text. The current build (`v2/reel02/slot.tsx`, `MorphCard`) replaces the camera with one card that stays on screen:

- Segments `{ id, from, h, kicker, color, content }`. The shell height eases between segment heights over 12 frames; the label crossfades; content leaves over 4 frames and the next content rises in over 7, overlapping by a frame or two so the card is never an empty shell. Two segments with the same `id` change only the label (for a headline change over the same content).
- Card heights are set per segment and checked on a still of every segment: content is anchored under a reserved 112 px label band, so it can never cover the label or overflow the bottom.
- Card centred at x 110 to 970, top 800; idle float of 10 px and 1.2 % breathing so long holds are never frozen.
- No motion blur on DOM text.
- The voice-over gets 0.42 s pauses at sentence ends (`tools/space_vo.py`, cuts only between words) so each headline holds while the card builds; headlines hand over exactly as in the kinetic skill.
- The payoff is a full size summary card, not a shrunken overview: tiny tilted overview panels were scored illegible.

The camera-world version below is kept for reference.

## The world (v2, superseded)

- `World` (`v2/reel02/world.tsx`): a `preserve-3d` container with perspective 2200 and the focus point at (540, 1130). The camera is the inverse transform of the world: `translateZ(-z) rotateX rotateY rotateZ translate3d(-x, -y)`. `BlurredWorld` wraps it in a 10 sample `CameraMotionBlur`.
- `camTrack(POS, TILT)`: keyframed camera position and tilt, `IN_OUT` moves of about 16 frames that start 9 frames before the word that introduces the next panel, a 1 degree roll alternating per panel, a small push while a panel holds.
- Grid: `CELL` 1180 x 1480 px, so neighbouring panels stay out of the headline band. The problem row is row 0, the solution row is row 1, the result is row 2.
- `Panel`: 880 x 780 glass panel (layered gradient, inner top highlight, two shadows, border that lights in the kicker colour when focused), kicker with a glowing dot, content centred. Unfocused panels dim to 16 %; `hide` fades a panel out.
- The payoff: on "That's the setup Mail Infra builds for you" the camera pulls back to z 4300 with a 14 degree tilt while the three solution panels slide 20 % closer together and the problem panels fade, so the viewer sees the whole setup at once while `MorphLogo` rises to hero size.

## Panels and widgets

Widgets live in `cards/widgets.tsx` (kept from v1, they animate on absolute frames): `Tile`, `Stack`, `RiskBar`, `Gauge`, `ReplyList`, `SplitDomains`, `ProgressRow`, `CheckRow`, `LimitRow`, `LineChart`. Panels compose them in `v2/reel02/panels.tsx` (`SendPanel` with growing send bars funnelling into one domain, `RiskPanel`, `ReputationPanel`, `DomainsPanel`, `AuthPanel`, `LimitsPanel`, `ResultPanel`). Card text at least 44 px; no numbers or claims outside `approvedClaims`.

## Rules that held up

- One panel per spoken idea; the camera arrives as the idea is said, never after.
- Headlines (`v2/type.tsx`) sit in y 300 to 760 over the world, left aligned, auto-fit to 900 px, chained so one leaves as the next arrives.
- Colour meanings are fixed: red problem, yellow pending, green fixed, orange emphasis, blue Mail Infra. The backdrop tint follows the story beat.
- Frame 0 is moving: the first panel is already building and the first word is on screen.
- The end card wipes in from the result panel with an eased 16 frame circle.

## Make a new reel in this style

Start: `python3 tools/new_reel.py --from 02 --id <NN>-<language>-<slug> --comp OneDomainNew`, then follow "Make a new reel in any style" in the README (script, voice, word indexes, stills, beats, render).

- Keep: one persistent card that morphs through every idea, headlines on the voice, soft shadows, camera that follows the card.
- Change for the new idea: the card states (tiles, bars, gauges, checks, charts) and the headline per state.
- Scene grammar: hook state; one state per problem; the turn; one state per fix; a summary state; end card. Key every scene start to the first word of its sentence (`t(i) - 6`) and every hit to its own word.
- Script shape: 5 to 7 sentences, each naming one thing that can be shown as UI; at most 50 words.
- Variations: card colour theme, widget set (toggles, sliders, lists), background world.
- Fits: product features, settings explainers, metrics stories without numbers.
- Check before rendering: stills of every scene and transition, meaning text at least 44 px, safe area x 60 to 1020 and y 250 to 1650, no numbers or claims, end card from the reference reel.

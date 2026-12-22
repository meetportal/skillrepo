---
name: motion-myth-or-fact
description: Build a fast, flat-colour quiz-show reel (1080x1920, 30 fps) in Remotion: a title slam, three myths each asked, timed with a countdown and busted by a rubber stamp with ink splats, then a FACT payoff card with a ticking checklist and the end card. No 3D, no footage. Use for Mail Infra myth-busting reels in Hinglish or English, or any brand that wants a punchy "myth ya fact" short.
---

# motion-myth-or-fact

> **Build to `motion-build`.** This skill supplies the device, the scene ideas and the code starting point. Where it names fonts, text sizes, colours, safe zones, an end card, a script length or stock sounds, `motion-build`, `motion-brief`, `motion-voice` and `motion-sound` win: no Poppins or Lora, no `EndCard`, no library music.

Reference build: `reels/09-hinglish-myth-or-fact` (composition `MythOrFact`, code in `studio/src/v4/reel09/`, entry `entry.ts`). Same voice pipeline as `skills/motion-kinetic-type/SKILL.md`, except pauses are per word: `reels/09-hinglish-myth-or-fact/space.py` holds a `GAPS` map (word index to seconds) so every question gets a suspense beat of about 0.4 s and the answers stay tight. Build with `ENTRY=src/v4/reel09/entry.ts OUT=out/v4 CONC=3 MUSIC=studio/public/music/arpent.mp3 MUSIC_START=58 MUSIC_DB=-12 GL=swangle tools/build.sh 09-hinglish-myth-or-fact MythOrFact <name> <cover s>`.

## Format

| Beat | Layout | Move |
|---|---|---|
| Title | navy with rotating sunburst rays | MYTH (red) / ya (Lora italic) / FACT? (green) slam in on the words, then lift away as a cream page wipes up; the title becomes a persistent navy pill banner at the top |
| Myth 1 | card centre on cream | white quote card flips in on Y, words rise in on the voice, envelopes fly into one domain chip, MYTH or FACT buttons with a countdown ring between them, MYTH presses, stamp slams into the card's empty lower right (never on the question), each question line gets its own strike, explanation with a red cross |
| Myth 2 | horizontal split, yellow over navy | question top, speed gauge bottom; needle slams into red on "full speed", the divider becomes a draining timer, the stamp lands across the divider, then the needle drops and climbs slowly into green on "warm-up" |
| Myth 3 | full bleed on navy | three dim tile slots drop in on the cut and light up on SPF, DKIM, DMARC, "optional?" with a timer bar, a screen-wide MYTH stamp over a navy scrim with heavy shake, the stamp leaves, then the toggles flip on one by one |
| Fact | green circle burst | white FACT stamp, a cream card rises with Mail Infra in brand blue and a checklist that ticks on the spoken words |
| End | the cream fact card grows to full frame in 12 frames (palette bridge), then `EndCard reveal="fade"` starts 7 frames before the card fills | cream, logo, gold mailinfra.co pill |

## Kit (`studio/src/v4/reel09/parts.tsx`)

- `Stamp`: SVG rubber stamp; a low-frequency displacement warps the edges and a high-frequency noise mask punches ink gaps. Scale 2.4 to 1 on a snap spring with a growing drop shadow, so it reads as falling onto the page.
- `Splat`: seeded ink droplets that fly out on impact (ellipses stretched along their path that settle round).
- `Ring`: countdown ring that depletes, ticks every 6 frames with a pulse, with a head dot; no digits (brand bans numbers and counters).
- `Choice`: pill buttons; the picked one fills and pops, the other dims.
- `Gauge`, `Toggle`, `Check`, `Rays`, `Dots`, `Shake`, `Word` (spring rise per word).

## Rules

- Each myth uses a different layout (card, split, full bleed), and the stamp grows each time (corner, divider, whole screen). Escalation keeps the repeated format from feeling repetitive.
- Countdown sits in the voice pause after the question; MYTH button presses 4 frames before the spoken "Myth" and the stamp lands on the word with thud plus buzzer. FACT gets thud plus a two-note ding, the only bright sting.
- Colour has one meaning: red is the myth, green the fact and anything safe, orange the word that matters, brand blue only for Mail Infra.
- Keep stamp grit moderate: too many ink holes and a thin stamp turns into noise at phone size.
- No digits anywhere, no "1/3" question counters, no invented stats in the explanations.

## Pitfalls found in the finishing pass

- A stamp is decoration: it may hit the card, the divider or empty panel space, never the letters of the question. When the stamp is the whole screen, put a scrim under it and take it away before the next state shows.
- Text that explains the answer must end above y 1500; the split shot's lower half is tight, so size the gauge to the half, not to the frame.
- A shot that opens before its first spoken word needs its objects on screen as dim slots, or the cut lands on an empty panel.
- Cross-dissolving a coloured shot into the cream end card reads as a muddy double exposure; grow a cream object into the frame instead.
- Title slams at 1.7x scale need the word to fit the frame at the start scale too, or QA flags edge clipping.

## Rules from the blind review

- A container must land full: write its text in ghost grey on landing and colour each word on its spoken word.
- Slam the verdict stamp big and centred first, then shrink it out of the way while the next content flies in; never leave a small stamp alone on an empty panel.
- Stamps go on the claim being busted (the headline), not on the evidence (the gauge).
- Overscan any panel that shakes; fade header chrome during a push that would slide content under it.
- Give every illustration one secondary behaviour: redline shake and glow on the gauge, a squash on each toggle click, a growing shadow when a card lifts.
- Leave air before each verdict and put a sub under every stamp.

## Sound

Synthesized in `reels/09-hinglish-myth-or-fact/sfx.py` into `studio/public/sfx/09-*.wav`: buzzer (detuned square through a one-pole low-pass), two-note bell ding, stamp thud (pitch-dropping sine plus filtered noise crack), card flip (band-passed noise with flutter), countdown tick.

## Make a new reel in this style

Start: `python3 tools/new_reel.py --from 09 --id <NN>-<language>-<slug> --comp MythOrFactNew`, then follow "Make a new reel in any style" in the README (script, voice, word indexes, stills, beats, render).

- Keep: flat-colour quiz show, title slam, each myth asked with a countdown and busted by a stamp with ink splats, a FACT card with a ticking checklist.
- Change for the new idea: the three myths, their busting answers, the fact checklist.
- Scene grammar: title slam; myth 1, 2, 3 each with countdown and stamp; fact card; end card. Key every scene start to the first word of its sentence (`t(i) - 6`) and every hit to its own word.
- Script shape: three myth lines, each answered in one or two words, then a fact list of three or four; at most 50 words.
- Variations: colour per round, stamp words (MYTH, FACT, NOPE), layout of the choice row.
- Fits: myth-busting on any topic.
- Check before rendering: stills of every scene and transition, meaning text at least 44 px, safe area x 60 to 1020 and y 250 to 1650, no numbers or claims, end card from the reference reel.

---
name: motion-neon-sign
description: Make voiced neon sign reels (1080x1920, 30 fps) in Remotion with no footage, for any topic. A dark brick wall at night where glass tubes flicker on letter by letter and glow on the bricks, a pink cold email sign sparks and dies, a buzzing red SPAM sign takes its place, then a blue MAIL INFRA sign lights a checked list in green and a framed INBOX sign lights up. Use for moody night hooks, "your sign is broken" problem stories, launches and before and after stories, in Hinglish or English.
---

# motion-neon-sign

> **Build to `motion-build`.** This skill supplies the device, the scene ideas and the code starting point. Where it names fonts, text sizes, colours, safe zones, an end card, a script length or stock sounds, `motion-build`, `motion-brief`, `motion-voice` and `motion-sound` win: no Poppins or Lora, no `EndCard`, no library music.

The signs are the captions: every line the voice says lights as a tube, the colour of the light tells the mood (pink hook, red problem, blue brand, green result), and breaking tubes are the failure. New ideas need new sign words and shapes; the wall, backplate, flicker, glow, sparks and wall tint stay.

Starter: `studio/src/v4/starter-neon-sign/` (composition `NeonSign`, sample Hinglish script in its `script.json`, placeholder word timings in `studio/public/vo/starter-neon-sign/words.json`). Start a reel with `python3 tools/new_reel.py --from neon-sign --id <NN>-<language>-<slug> --comp <Name>` and follow "Make a new reel in any style" in the README. Preview a script before voicing it with `python3 tools/sample_words.py reels/<id>/script.json --out studio/public/vo/<id>/words.json`.

Example reel: `reels/32-hinglish-neon-sign/` (code in `studio/src/v4/reel32`, final `mailinfra_reel32_neon-sign_hinglish.mp4`), voiced from the starter's sample script.

## Design system

| Token | Value | Use |
|---|---|---|
| Wall | `Wall`, dark brick (`WALL` `#17111A`) with grit and a vignette; `tint` and `amount` wash it in the current sign colour | background |
| Pink | `PINK` `#FF3EA5` | the hook sign |
| Red | `RED` `#FF3B3B` | the problem sign, buzzing |
| Blue | `BLUE` `#3FA9FF` | the brand sign and frames |
| Green | `GREEN` `#38F29A` | checks and the result |
| White | `WHITE` `#F4F1FF` | plain information signs (ONE DOMAIN, list rows) |
| Amber | `AMBER` `#FFB23F` | sparks |

- Type: Lora Bold italic (`font="script"`) for the warm hook word, 150 to 180 px; Poppins Bold (`font="block"`) for everything else, 66 px for list rows, 88 to 120 px for sign lines, 200 to 250 px for the one-word payoff.
- A lit tube is a near-white core in the tube colour with five stacked glows; an unlit tube is the colour at 22 percent on dark glass, so a sign can be seen before it lights.
- Motion: tubes switch on with a 14 frame stutter (`power`), letter by letter one or two frames apart; a broken sign stutters off with sparks and a 9 frame jolt; a sick sign `buzz`es with random dips; outlines draw on (`drawAt`) before they light; the wall slowly pushes in over the whole reel.

## Layout

All signs sit on one acrylic backplate (`Backplate`, 960 x 930, centred at `y` 855) hung from two wires, inside `y` 390 to 1320. Top line at `y` 530, main shape at about 800, second line at about 1170. List rows go at `y` 820, 1020 and 1220 with a check at `x` 150 and text from `x` 220. Keep every sign inside `x` 100 to 980 so the glow does not clip at the edges.

## Components (`studio/src/v4/kits/neon.tsx`)

| Component | Props | For |
|---|---|---|
| `Wall` | `tint`, `amount` | brick wall washed by the sign colour |
| `Backplate`, `Wires` | `x`, `y`, `w`, `h`; `x` list, `to` | the clear plate and its hanging wires |
| `NeonText` | `f`, `text`, `color`, `size`, `x`, `y`, `font`, `power`, `stagger`, `tracking`, `anchor` | a tube sign, one flicker per letter |
| `NeonPath` | `f`, `d`, `view`, `color`, `x`, `y`, `w`, `h`, `width`, `power`, `drawAt`, `drawLen` | tube shapes: `ICON_PATHS` envelope, check, heart, arrow, frame |
| `power` | `{at, offAt, buzz, seed, dieLen}` | the light level of a tube on a frame |
| `Pool` | `f`, `x`, `y`, `w`, `h`, `color`, `power` | the glow the sign throws on the bricks |
| `Sparks` | `f`, `at`, `x`, `y`, `n` | sparks when a tube breaks |
| `Mount` | `f`, `from`, `to` | shows a group of tubes only in its own scene, with a 6 frame fade |
| `Jolt` | `f`, `at`, `amount` | the shake when a sign breaks |

## Scene grammar

| Scene | Job | Signs | Timing |
|---|---|---|---|
| Hook | the promise | the envelope outline draws, the script word flickers on in pink, the wall turns pink | outline from the first words, light on the key word |
| Problem | the cause | a white information sign lights above, then starts to buzz | on the cause word |
| Break | the failure | the hook sign stutters off with sparks and a jolt, the wall goes dark | on the failure word |
| Spam | the result | a red SPAM sign buzzes on where the hook word was | on "spam" |
| Fix | the brand | everything off, the brand sign lights in blue, list rows light with green checks | brand on its name, each row on its word |
| Payoff | the result | a blue frame draws and lights, an envelope and INBOX light in green, the wall turns green | INBOX on its word |
| End card | CTA | `EndCard reveal="dissolve" top={420}` | at the URL word |

## Writing a script for this style

- 30 to 45 words with night and light words: glow, shine, lights up, broken sign, switch on.
- A sign line holds at most 12 characters at 88 px and 16 characters at 66 px; the payoff is one word.
- Keep one idea per sign: the screen should never hold more than two lit signs plus a list.
- No numbers: neon digits read as prices or opening hours.

## Variations

- An OPEN and CLOSED sign: the hook is a shop sign switching from CLOSED to OPEN for replies.
- A motel sign: an arrow tube that chases (lights segment by segment) toward INBOX.
- A Hindi or Hinglish script word in the hook sign, in Devanagari, if the font is loaded.
- Rain: falling streaks in front of the wall and wet reflections under the plate.
- Topics that fit: launches, "your setup is broken", brand reveals, night-time sends and timing.

## Sound

A low `14-buzz` under every lit sign (-32 dB, louder when a sign buzzes), `11-click` for each tube switching on, `06-crack` and `11-crack` when a sign breaks, `07-fire` softly under the sparks, `10-error` when SPAM lights, `12-snap` for each checked row, `10-chime` with INBOX, `05-sting` on the end card.

## Checks

- Only one scene's tubes are on screen at a time (`Mount`), so unlit glass never piles up.
- The payoff word is fully lit at least 20 frames before the end card starts.
- Lit text at least 66 px; the glow never clips at the frame edge.
- The wall tint matches the sign that is lit.
- Flicker stays inside the first 14 frames of a tube; a long flicker reads as a bug unless the sign is meant to be broken.

## Pitfalls

- `NeonText` centres on `x` by default; list rows need `anchor="left"`.
- A tube with `offAt` and a later `Mount` end can show a dark tube for a moment; end the `Mount` a few frames after `offAt` plus `dieLen`.
- `seed` must be unique per tube, or two signs flicker in sync and look copied.

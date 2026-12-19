---
name: motion-retro-collage
description: Make voiced retro paper-collage reels (1080x1920, 30 fps) in Remotion with no footage and no stock photos, for any topic. Cut-out figures with white outlines on kraft paper, a TV for a head, repeated-word patterns that tear away, a phone over a crowd stacking one word, ransom-letter titles, torn graph-paper notes, pointing hands, leaves and a megaphone, all moving in stop-motion steps. Use when a script has a clear problem then fix, or a list of points, and should feel playful, editorial and handmade, in English or Hinglish.
---

# motion-retro-collage

A vintage magazine collage brought to life in stop motion. Everything is drawn in code, so any idea can be told with the same pieces: change the words, the colours and which props appear.

Reference build: reel 16, `reels/16-english-retro-collage`, composition `RetroCollage`, code `studio/src/v4/reel16/`. Start a new one with `python3 tools/new_reel.py --from 16 --id <NN>-<language>-<slug> --comp <Name>` and follow "Make a new reel in any style" in the README.

## Design system

| Token | Value | Use |
|---|---|---|
| Kraft ground | `#C9A47A` (`Kraft` default) | most scenes; any warm or muted tone works (`#B9C9A6` sage, `#CDA97E` sand) |
| White page | `#FBFAF6` | the "turn" scenes, so a cut to white reads as a new chapter |
| Ink | `INK` `#151515` | headlines, outlines on display type |
| Pop colours | `PINK` `#E8337A`, `SKY` `#7FB2D9`, `TANGERINE` `#F2622E`, `RED` `#D8283C` | TV screens, patterns, labels; one pop colour per scene |
| Fix colours | brand blue `C.brandBlue`, `C.success` | the Mail Infra name and checks, so the fix looks like the brand |

- Type: Poppins 900 for headlines (84 to 230 px), Poppins 800 for labels (60 to 70 px), Lora italic 700 for the spoken aside (70 to 80 px). Display words get a 4 px ink stroke and an offset ink shadow.
- Material: every object is a cut-out: `filter: CUTOUT` (4 px white outline plus soft shadow). Paper notes use `SHADOW`. Halftone (`halftone()`) only on large photo-like areas.
- Motion: stop motion. Positions step every 2 frames (`step(f, 2)`), objects wobble with `jit(f, seed, amount)` held 3 frames (0.5 to 3 px, 0.5 to 1.5 degrees). Entrances are fast `expoOut` slides of 10 to 14 frames from off-screen; hits overshoot with `backOut` over 5 to 6 frames.

## Components

Paper kit `studio/src/v4/craft.tsx`:

| Component | Props | For |
|---|---|---|
| `Kraft` | `color`, `seed` | textured paper ground |
| `tearClip(progress, seed)` | 0 to 1 | `clipPath` that tears a whole scene away along a jagged diagonal; render the next scene underneath |
| `PaperHand` | `x`, `y` (fingertip), `rot`, `scale`, `point`, `nails` | hands sliding things in or pointing; rot 80 points right, -80 points left, 160 reaches down from the top |
| `Leaf` | `x`, `y`, `rot`, `s`, `color` | framing foliage at the bottom edge |
| `Tape` | `x`, `y`, `w`, `rot` | taped corners on notes and photos |
| `GraphNote` | `w`, `h`, `rot`, children | torn graph-paper strip for list items |
| `typed(text, f, at, perChar)` | | typewriter text inside notes |

Collage kit `studio/src/v4/kits/collage.tsx`:

| Component | Props | For |
|---|---|---|
| `Suit` | `w`, `cloth` (two colours) | the faceless figure; put a `TV` on its collar |
| `TV` + `TVText` | `w`, `glitch`; `TVText` `text`, `bg` (auto-sizes) | the head that counts, reacts ("?!", "NO", "SLOW") or shows a pattern |
| `Pattern` | `word`, `size`, `color`, `outline` | rows of one repeated word, scrolling in opposite directions; fills a TV or the whole frame |
| `Crowd` | | rows of silhouettes in 3D glasses, the "everyone is watching" ground |
| `WordStackPhone` | `words` (`{at, word, color}`), `rows`, `enter` | phone over the crowd that stacks one repeated word and swaps it on each spoken item |
| `RansomWord` | `text`, `size`, `colors` | cut-out letter title (brand name, a key word) |
| `Megaphone` | `x`, `y` | announcement prop for the payoff |

## Scene grammar

Map every sentence of the script to one scene. Pick from these; each lists its job, its pieces and its timing.

| Scene | Job | Pieces | Timing |
|---|---|---|---|
| Countdown or hook head | stop the scroll | `Suit` + `TV` with `TVText` changing on each word | one change per word at `t(i)`, 2 frame glitch |
| Pattern dive | name the problem | `TV` with `Pattern`, hands slide it in, camera scales into the screen until the pattern fills the frame, red label slams the key word | slide 14 f, dive 16 f centred on the problem word |
| Tear to white | the turn ("not this, but that") | `tearClip` over 12 frames, white page with a headline and one paper object, a stamp | tear starts 5 f before the sentence |
| Two-weight headline | name the real cause | small grey line plus one huge red word, the figure returns with a reacting TV head, two hands point | big word lands on its own word |
| Phone over crowd | list the problems fast | `Crowd` + `WordStackPhone`, one item per spoken word | swap exactly at `t(i)` |
| Fix board | the solution as a list | `RansomWord` title, one `GraphNote` per fix typing in, tape, a check after each, `Megaphone` | note enters 6 f before its word, check 18 f after |
| Tear to end card | CTA | `tearClip` reversed, shared `EndCard` | at the URL word minus 6 f |

Order for a typical 20 to 26 s reel: hook head, pattern dive, tear to white, two-weight headline, phone over crowd, fix board, end card. Shorter scripts drop the tear or the crowd; list-heavy scripts use two fix boards.

## Writing a script for this style

- 35 to 50 words, 6 to 8 sentences. The first two to four words should be countable or punchy ("Three. Two. One. Go.", "Stop.", "Look closer.").
- One problem word per sentence that can become a pattern, a stack or a stamp (SPAM, BURNED, COLD, ONE DOMAIN).
- A "not X, but Y" turn suits the tear. Lists of three suit the fix board.

## Variations

- Ground: kraft, sage green, newsprint grey, or white with a single pop colour.
- The head: TV, a framed portrait, an envelope, a speech bubble; keep it a cut-out with an outline.
- The crowd scene: swap `Crowd` for a wall of envelopes or a grid of inboxes; keep the stacked word.
- Fix board: notes on a cork board (change `Kraft` colour to `#B07A4A`), polaroids taped in a row, or a receipt strip.
- Topics that fit: warm-up schedules, deliverability myths, before and after setups, "three things your domain needs", launch countdowns.

## Sound

`11-click` (TV channel change, -24 dB), `07-slap` (cut-out lands, -19), `07-tear` (scene tears, -19), `07-rustle` (paper), `06-stamp` (label slams, -19), `14-whoosh` (dive), `12-click` (stack swaps, -24), `05-type` (notes typing), `pop` (checks), `09-ding` (the "right" moment), `05-sting` (end card). Keep sharp clicks at -24 dB or quieter and export with `EXPORT_TP=-2.4`.

## Checks

- Every display word at least 84 px, labels at least 60 px, notes at least 56 px.
- TV text through `TVText` so it never overflows the screen.
- Hands point with the fingertip at the target; the wrist never covers the figure.
- Nothing important in the top 250 px or below 1650 px except framing props (leaves, megaphone).
- One frame from every scene and every tear checked as a still before the full render.

## Pitfalls

- A full-size SVG pattern rect inside a cut-out shows as a pale box behind the figure; clip it to the shape.
- A suit drawn as a dome reads as a blob; keep square shoulders, a tie, buttons and a pocket square, and seat the TV on the collar.
- When a scene tears away, render the next scene first in the DOM and the tearing scene above it with `tearClip`.
- Sharp click sounds on top of a consonant overshoot the true peak after AAC encoding; see Sound.

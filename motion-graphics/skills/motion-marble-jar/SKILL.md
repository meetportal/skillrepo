---
name: motion-marble-jar
description: Make voiced marble jar reels (1080x1920, 30 fps) in Remotion with no footage, for any topic. Glossy glass jars on a wooden pantry shelf with a dashed safe line etched on each one; colourful marbles pour into one big jar, pile up, spill over the rim and roll along the shelf until the glass cracks with a flash and shards, a SPAM sticker slaps on, then three tall jars slide in and fill slowly from three streams, stop exactly at their glowing safe lines, flip their DOMAIN labels to INBOX and a MAIL INFRA sign swings in. Use for capacity, overload, "spread the load" and pacing stories, in Hinglish or English.
---

# motion-marble-jar

> **Build to `motion-build`.** This skill supplies the device, the scene ideas and the code starting point. Where it names fonts, text sizes, colours, safe zones, an end card, a script length or stock sounds, `motion-build`, `motion-brief`, `motion-voice` and `motion-sound` win: no Poppins or Lora, no `EndCard`, no library music.

The jar is the argument: every marble is one email, the jar is one domain, the safe line is the limit, and the crack is what happens when you pour everything into one place. New ideas need new labels and caption words; the shelf, jars, marbles, safe lines, crack and labels stay.

Starter: `studio/src/v4/starter-marble-jar/` (composition `MarbleJar`, sample English script in its `script.json`, placeholder word timings in `studio/public/vo/starter-marble-jar/words.json`). Start a reel with `python3 tools/new_reel.py --from marble-jar --id <NN>-<language>-<slug> --comp <Name>` and follow "Make a new reel in any style" in the README. Preview a script before voicing it with `python3 tools/sample_words.py reels/<id>/script.json --out studio/public/vo/<id>/words.json`.

Example reel: `reels/56-english-marble-jar/` (code in `studio/src/v4/reel56`), voiced from the starter's sample script.

## Design system

| Token | Value | Use |
|---|---|---|
| Wall | `WALL` `#EFE4D2`, plank lines, grain, a window light top left | the pantry, one continuous set |
| Shelf | `SHELF` `#8A5A34` with grain and a soft shadow | where every jar stands, `y` 1410 |
| Glass | pale tint back wall, white rim, two vertical highlights, threaded neck | jars |
| Marbles | `MARBLE_COLORS`: blue, orange, green, red, purple, yellow, teal; specular dot and a swirl band | emails |
| Danger | `RED` `#E23B46` | SPAM sticker, red captions |
| Good | `GREEN` `#24B07C` | safe line glow, SAFE LINE tag, INBOX labels, jar glow |
| Ink | `INK` `#23262E` | labels and the default caption pill |

- Type: Poppins Black for jar labels (56 to 76 px, sized to the label), the sticker 140 px, the brand sign 96 px; Poppins ExtraBold 56 to 70 px for the caption pill.
- Motion: every marble is a pure function of the frame: it falls under gravity from above the frame to a precomputed packing slot (`jarSlots`, hex rows filled bottom up in a shuffled order) and bounces a little when it lands (`fall`). Overflow marbles land on the rim and roll off the side, then hop and roll along the shelf (`spill`). The crack draws seven jagged branches in 8 frames with a white flash; shards fly on ballistic arcs and stop at the shelf.

## Layout

World coordinates equal screen coordinates at camera scale 1; the shelf top is `y` 1410 and jars stand on it (`bottom: 1410`). Act one: one jar at `x` 540, 640 by 960, 60 px marbles, safe line nine rows up, label at 56 percent of the height, crack at (760, 1150). Act two: three jars at `x` 190, 540, 890, 330 by 960 (as tall as the act one jar), 48 px marbles dropping every 2.2 frames per jar, safe line thirteen rows up, labels at 20 percent of the height so they stay above the marbles, camera at scale 1.0 centred on `y` 960 so the jars fill the frame from `y` 450 to the shelf. The caption pill is fixed on screen at `y` 1540; the brand sign hangs at world `y` 200 above the jars.

## Components (`studio/src/v4/kits/marble.tsx`)

| Component | Props | For |
|---|---|---|
| `Pantry` | `shelves` (list of `y`) | wall and shelves (world layer) |
| `jarCam` | `f`, `shots` (`{at, x, y, s, r}`) | transform for the world layer (origin `0 0`) |
| `JarBack`, `JarFront` | `j` (`{x, bottom, w, h}`), `glow`, `safe`, `safeAt`, `safeGlowAt`, `label`, `labelY`, `flipAt`, `flipTo` | the jar behind and in front of its marbles; the label flips on a word |
| `jarSlots`, `levelY`, `inner` | jar, marble size, seed | packing slots and the `y` of a given row (use it for the safe line) |
| `fall` | `f`, `at`, `from`, `to` | one marble falling to its slot |
| `spill` | `f`, `at`, `from`, `rim`, `dir`, `floorY` | one marble rolling over a rim or out of a crack and along the shelf |
| `Marble` | `x`, `y`, `d`, `color`, `seed` | one glossy marble |
| `Crack`, `Shards` | `f`, `at`, `x`, `y` | the decisive event |
| `Sticker` | `f`, `at`, `x`, `y`, `text`, `size` | SPAM slapped on the glass |
| `SafeTag` | `f`, `at`, `x`, `y`, `outAt` | the SAFE LINE tag |
| `Sparkles` | `f`, `at`, `x`, `y` | when a label flips |
| `Caption`, `Shake` | | the pill that names each beat, hits |

## Scene grammar

| Scene | Job | Shelf | Timing |
|---|---|---|---|
| Hook | the rule of the world | close on the empty jar, single marbles drop in | one marble per word |
| Pour | the habit | pull back, a stream of marbles fills the jar past its safe line | stream on "pour" |
| Overflow | the warning | marbles pile over the rim and roll along the shelf | on "overflows" |
| Crack | the decisive event | push in, the glass cracks with a flash and shards, marbles leak out, shake | on "cracked" |
| Spam | consequence | SPAM sticker on the glass | on "spam" |
| Share | the turn | the cracked jar slides off, three tall jars slide in, three slow streams start | on "share" |
| Safe line | the method | lines draw, the tag pops, streams stop exactly at the line, lines glow green | on "safe line" |
| Payoff | inbox | labels flip from DOMAIN to INBOX one by one with sparkles, jars glow, the brand sign swings in | on "every jar", "inbox", brand |
| End card | CTA | `EndCard reveal="dissolve" top={420}` | at the URL word |

## Writing a script for this style

- 35 to 45 words. Container words carry it: marble, jar, pour, fill, overflow, crack, safe line.
- Jar labels at most 6 characters in act two (DOMAIN, INBOX), 10 in act one (ONE DOMAIN).
- Caption texts at most 20 characters.
- Give the overflow at least a second before the crack word so the spill can be seen.
- No numbers on jars, captions or the sign; never show a marble count.

## Variations

- An hourglass: sand pours too fast and cracks the glass, then several small timers run steadily.
- Water glasses filled from one jug, the overfilled glass spills, the fix shares the jug.
- A gumball machine instead of jars, the same physics.
- Topics that fit: sending volume, workload, budgets, any "spread it out" message.

## Sound

`11-plop` for the first single marbles, `10-rack` under the pour, `07-rustle` for the spill, `11-crack` plus `06-crack` for the crack, `13-slap` for the sticker, `14-whoosh` for the jar change, `06-slide` as jars arrive, soft `11-plop` while they fill, `13-marker` for the safe lines, `10-green` when they glow, `09-flip` for each label, `10-chime` for INBOX, `11-pop` for the sign, `05-sting` on the end card.

## Checks

- Act two marbles never pass the safe line: filter slots with `levelY` before rendering.
- Labels fit their jar: at the jar width `w`, the label is `w - 24` wide; 6 characters at 56 px need at least 300 px.
- Every jar stays inside `x` 60 to 1020 at the act two zoom (scale at most 1.08 with jars at 215 and 865).
- The crack is visible in the push in and the SPAM sticker does not cover it.
- The pour and overflow are timed by landing, not spawn: a marble takes about 30 frames to fall from above the frame to the shelf, so spawn about 26 frames before the word.

## Pitfalls

- `JarBack` must be drawn before the marbles and `JarFront` after, or the glass looks empty.
- `spill` runs past the shelf edge forever; that is fine inside the frame, but slide the whole act one group off before act two to clear it.
- `jarSlots` uses the jar geometry to place slots; when a jar slides in, pass the original jar to `jarSlots` and add the slide offset to each marble, or the slots move with the slide and the random seeds change.
- Hundreds of marbles are plain divs with gradients; keep act one under about 200 to keep stills fast.

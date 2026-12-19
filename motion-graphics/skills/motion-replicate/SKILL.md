---
name: motion-replicate
description: Recreate a reference motion graphics video frame by frame as a voiced Mail Infra reel (1080x1920, 30 fps) in Remotion, then make it Mail Infra's own (its words, colours, voice and end card). Studies the reference into labelled sheets of every frame with its cuts, holds and sound hits, measures positions and fits easing curves instead of guessing, and compares the build beside the reference until the frames match. Use when someone shares a reel, ad or launch video and says "make one like this", "copy this style", "recreate this", "do this for Mail Infra", or gives any reference video to match.
---

# motion-replicate

Every other skill in this repo starts from a style. This one starts from a video someone likes. The reference sets the timing, layout and motion; Mail Infra supplies the words, colours, voice and end card. The tools measure everything, so the build is judged against the reference frame by frame rather than by eye.

All commands run from the repo root. `F123` always means frame 123 of the study's `reference.mp4`, at 30 fps in a 1080x1920 frame: the sheets, the tools and the code count the same frames.

## 0. The reference and its rights

- Put the file in `refs/` (gitignored; references never go into git or the skill repo). Short videos work best: 5 to 40 s. For part of a longer one, use `--start` and `--end`.
- Recreating to learn the motion is fine. A Mail Infra reel built on someone else's video copies its timing and layout, never its assets: no logos, footage, photos, illustrations or music from the reference. Everything is redrawn in code with Mail Infra content, and the reference's sound is replaced by our own voice and music.
- Filmed footage (people, places) cannot be redrawn. Keep those beats as graphics that do the same job, or drop them.

## 1. Study

```bash
.venv/bin/python tools/study.py refs/<file>.mp4 --id <study> [--start 12 --end 31.5]
```

It writes `refs/studies/<study>/`:

| File | What it is |
|---|---|
| `reference.mp4` | the reference as a steady 30 fps video in the 1080x1920 frame (a wide video is fitted and padded; the note says where it sits) |
| `overview.jpg` | the first frame of every scene plus frames spread over the video. Look at this first |
| `sheets/F0000-0029.jpg` | every frame, 30 per sheet, labelled `F<n>` (and `<s>S` on whole seconds). Red label: a cut. Orange: a jump |
| `sound.jpg` | loudness per frame (blue), sound hits (yellow, labelled), scene starts (red) |
| `study.json` | size, scenes with background colours and transition frames, cuts, jumps, holds, hits, loudness, motion per frame |
| `BREAKDOWN.md` | the breakdown to fill in, one block per scene (written once, never overwritten) |

A **cut** starts a new scene; a fast wipe over 2 to 4 frames shows as one cut with a `transition` span. A **jump** is something changing on one frame (a pop, a swap). A **hold** is 6 or more frames where nothing moves. A **hit** is a sudden sound, usually a word or an effect.

Fill `BREAKDOWN.md` from the sheets before building: every element (what, where in px, font, size, weight, colour, first frame, how it enters, how it leaves), every move (`F..` to `F..`, from where to where, the curve) and the sound per scene. Look at the first frame of every cut, every entrance and every word: most mistakes hide there.

## 2. Read and measure

Look closer, with the frame's own pixel grid:

```bash
.venv/bin/python tools/look.py <study> 96-120 --every 4
.venv/bin/python tools/look.py <study> 110 --crop 600,300,400,240 --grid
```

Measure an element inside a box that holds only that element (read the box off a `--grid` look):

```bash
.venv/bin/python tools/measure.py <study> --box x,y,w,h --frames 96-130 [--ink dark|light|#RRGGBB] [--fit mx] [--spring]
```

Per frame it prints the ink box (`x0 y0 x1 y1`, with `x1` one past the last pixel), its centre (`cx cy`), the weighted centre to a fraction of a pixel (`mx my`, best for tracking a move), the size (`w h`), the amount of ink (`amt`, 1 at the fullest frame, which tracks a fade), the ink colour and the box's background colour.

`--fit` fits a curve to a column (`mx`/`my` for a slide, `w`/`h` for a scale, `amt` for a fade; `--fit` alone picks the column that moves most). Measure from 2 or 3 frames before the move to 2 or 3 after it lands, inside one scene. It prints the best curves with their RMS error and the line to paste, such as `ramp(f, 66.25, 71.5, 572, 386, "emphasized")`, and a `use:` line that picks the simplest curve within a whisker of the best. `--spring` also tries a spring for moves that overshoot. If nothing fits within about 2 px, the move has two parts (fit each), something else is in the box (make it smaller), or the move rides on a camera move (measure something still and subtract).

`--ink #RRGGBB` picks one coloured element among others; `dark` and `light` pick text on a plain ground. When the box's border is mostly the element itself, the printed `bg` is wrong but `#RRGGBB` mode still works.

Fonts: use the brand fonts (Poppins, Lora) unless the look depends on the reference's typeface; then pick the closest free font, size it by measuring the same word in ours and in the reference (`size x reference height / our height`), and correct letter spacing by the width difference.

## 3. Build, one scene at a time

```bash
.venv/bin/python tools/replica_scaffold.py --study <study> --id <NN>-<language>-<slug> --comp <Name>
```

It creates `studio/src/v4/reel<NN>/` with the reference's scenes as grey placeholders on their background colours (`Todo` inside a `Span` per scene), the Mail Infra `EndCard` where the reference's last scene was (`--keep-ending` keeps it and adds the end card after), and `reels/<id>/` with an empty script and `shots.json`.

The replica kit (`studio/src/v4/kits/replica.tsx`) counts in frames of the reference, so the code reads like the breakdown:

| Helper | What it does |
|---|---|
| `ramp(f, a, b, from, to, curve)` | a value moving from frame `a` to `b` on a named curve (`cubicOut`, `expoOut`, `emphasized`, `easyEase`, ...) or `[x1, y1, x2, y2]` |
| `keys(f, [[12, -400, "cubicOut"], [30, 0], [80, 0, "expoIn"], [92, 1500]])` | keyframes; the curve on a key leads to the next one |
| `settle(f, a, from, to, { zeta, w })` | a spring, with the numbers `measure.py --spring` prints |
| `track([[78, 1621], [80, 1402.5], ...])` | a smooth path through measured points that never overshoots (`measure.py --code mx` prints one) |
| `Span from to` | a scene that exists only on those frames; `useCurrentFrame()` inside stays the video's frame |
| `speed(fn, f)`, `speedBlur(v)`, `DirBlur x y` | motion blur along a fast move, sized from its speed. Copy the reference: add blur only where its frames are smeared |
| `EASES`, `bezier` | the curves `measure.py` fits, with the same names and maths |

Patterns: a slide is `transform: translateX(ramp(...))`; a rise from behind a line is an `overflow: hidden` box with the text moving inside; a wipe is `clipPath: inset(0 ${ramp(...)}% 0 0)`; a camera push wraps the scene in a scaled `AbsoluteFill`. Positions are absolute px of the 1080x1920 frame, measured, not calculated.

The compare loop, after every change that matters:

```bash
.venv/bin/python tools/compare.py <study> studio/src/v4/reel<NN>/entry.ts 96 104 112 120 [--box x,y,w,h] [--hq]
```

Each row is REF, OURS, a 50/50 MIX (an offset shows as a double edge) and a DIFF heat map, with a score. Under 1.5 is a match, under 5 close, above that look. The score ignores a uniform colour shift (video encoding moves colours by a few levels) and reports it as `colour offset`: over about 6 on a background means the colour itself is off, so measure it. As a guide, identical frames score about 0.7, a 2 px offset about 3, a 6 px offset or a 2 frame timing slip about 7. Without frames it takes the start, middle and end of every scene. Fix the biggest difference first and remove each scene's `Todo` once it matches.

## 4. Make it Mail Infra's

Change what must change and keep the reference's language:

- **Words**: a Mail Infra script in the reference's rhythm. Each line of on-screen text keeps the reference's position, size and timing; a longer line travels further on the same frames. Hinglish words carry a Devanagari pronunciation after `=`.
- **Colours**: brand tokens from `studio/src/brand.json` in the places the reference's colours were, one accent per frame. The gold CTA pill appears only on the end card.
- **Claims**: no numbers or customer names unless approved (`approvedClaims` is empty). Replace the reference's stats with words.
- **Logos and pictures**: never the reference's. Mail Infra's own logo and icons from `studio/src/lib`.
- **End card**: `EndCard` at the URL word, holding at least 3 s.
- **Safe area**: meaningful text at least 44 px and inside x 60 to 1020, y 250 to 1650. A reference that puts text outside this moves it in and says so.

After the swap, compare scores rise where the content changed; judge only the parts that did not.

## 5. Voice, timing and sound

The reference sets the timing, so the voice fits the picture rather than the other way round:

1. Write the script so each sentence fits its scene (about 2.3 words per second in English, 2.6 in Hinglish), put it in `reels/<id>/script.json`, voice it and space it as in the README ("Make a new reel in any style", step 3).
2. Compare word starts with the scene starts in `study.json`. Where a sentence lands late, move the whole scene by the difference (shift every frame number in that scene by the same amount) rather than squeezing its moves. Keep the reference's motion inside each scene intact.
3. Sound effects go on the reference's own hit frames where they still match an event (`sound.jpg`), through `reels/<id>/beats.json` and `tools/beats.py`.

## 6. Render and check

```bash
EXPORT_TP=-2.4 OUT=out/v4 ENTRY=src/v4/reel<NN>/entry.ts tools/build.sh <id> <Comp> mailinfra_reel<NN>_<slug>_<language> <cover s>
.venv/bin/python tools/compare.py <study> studio/src/v4/reel<NN>/entry.ts <8 to 12 key frames> --hq
```

`build.sh` renders at 2x and shrinks it back so slow moves glide, then `qa.py` checks size, frame rate, pops, holds and quiet seconds. Then the first-draft checklist in `skills/motion-review/SKILL.md`. Deliver the reel with one compare sheet of 4 key moments and a line per change from the reference, including anything that is not exact and why (a substitute font, a dropped footage beat).

## Worked example: reel 29

`reels/29-english-replicate/` (code in `studio/src/v4/reel29`) rebuilds the graphics of one of the team's own talking-head reels as a pure motion reel.
- Study: `tools/study.py refs/<team reel>.mp4 --id v25` found 7 scenes; the graphics are a navy caption bar (x 60 to 1020, y 1185 to 1365) over a navy card (y 1395 to 1700) with an orange small-caps label, one card idea per sentence, a blue and orange diagonal wipe, then a cream logo outro.
- Measured: the card panel fades in over 7 frames (`easyEase`), its inner items 5 frames later; caption words arrive one by one, fading in from 14 px right while a blue underline grows under the active word; accent words are orange Lora italic with their own underline.
- Footage: the speaker cannot be redrawn, so a large scene icon in a glowing disc takes the speaker's place above the panels, and a slow warm bokeh backdrop stands in for the room.
- Changed on purpose: both panels moved up about 100 px into the safe area and every text grew to 44 px or more; the reference's stats, page counters ("01 / 09") and old logo lockup were dropped for words, nothing and our logo. `compare.py --box` therefore scores about 69 on the panels: high because of the deliberate move, not a timing slip. Judge the overlay (MIX) for the same structure instead.
- Timing: a talking-head reference gets its rhythm from speech, so scenes follow our voice (`t(i)`) rather than the reference's frame numbers.

## Pitfalls

- A box that catches two elements fits neither: a small marker or a rule inside the box shifts `y0` and the centre. Make the box smaller, or pick the element by colour.
- Moves never run across a cut; fit each side separately.
- Wide references are fitted inside the vertical frame with bars. That is a re-layout, not a copy: rebuild the layout for 9:16 and keep only the timing and motion.
- A reference with a varying frame rate is made steady by the study; always use the study's frame numbers, never the original file's timestamps.
- Remotion renders text on whole pixels; a reference made in After Effects moves on sub-pixels. Compare with `--hq` before judging slow drifts.

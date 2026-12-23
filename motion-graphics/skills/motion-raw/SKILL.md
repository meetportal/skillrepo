---
name: motion-raw
description: Make motion reels that look printed by hand and filmed on a phone instead of generated (1080x1920, 30 fps), with Remotion for the print and Blender for the desk. Artwork is drawn clean on one plate per ink, then run through a simulated bad press - halftone screens, plates out of register, starved ink, sheets dragged on the scanner glass - then thrown, dealt, piled and burned as real paper on a photo-scanned desk under window light, with a handheld phone camera and only the sounds of the room. Takes real photos and phone footage too. Use when asked for something raw, authentic, handmade, gritty, riso, photocopy, xerox, zine or punk, when a reel "looks like AI" or "too clean", or to give another motion-* style a rawer finish.
---

# motion-raw

> **This skill sets the look and the motion.** `motion-brief`, `motion-voice` and `motion-review` apply as usual, and so do the safe zones, brand spelling, no-digits, no-end-card and call-to-action rules in `motion-build`. Where the two disagree on type, easing, light, grain, captions or music, this file wins for raw reels.

**Draw it clean, print it badly.** A clean layout with grain, tape and a wiggle on top still looks generated, because every flaw is the same size and sits above the picture. Here the flaws come from one process that touches everything: the same screen that turns a shadow into dots also chews the edge of the headline.

**Then film it.** Printed texture on a flat screen still reads as coded: there is no place, no light and no camera. The finished form of this style is the desk (next section). The flat print alone is a draft, or a quick social cut.

Example reel, filmed: `reels/127-english-desk-print/`. Flat print it is made from: `reels/126-english-raw-print/` (code in `studio/src/v4/reel126`, composition `RawPrint`), on the voice-over of reel 20. Kit: `studio/src/v4/kits/raw.tsx`. Start a reel with `python3 tools/new_reel.py --from 126 --id <NN>-<language>-<slug> --comp <Name>`.

## The desk

Pages and envelopes are printed (with `Press`, or as frames of any other style), then become objects in a Blender scene. The engine is general: `tools/desk_scene.py` makes the materials, light and camera, `tools/desk_stage.py` the events. A reel is one file, `reels/<id>/desk.py`; copy the one from reel 127, change its pages and beats, and key every event to a word with `t(i)`. The voice files go in `studio/public/vo/<id>/` as usual.

Work one clip at a time, as in the team's prompting workflow:

1. **List the beats** with timing, camera, material and the one hero object. Group them by physical event.
2. **Give each beat one event you could do with your hands**, and say it physically: "the page burns from the corner", "it is snatched off the desk", "envelopes are dropped and pile up", "cards are dealt and friction stops them", "the sun comes out". If you cannot name the force, it is a transition, not an event.
3. **Check** (`tools/desk.sh check <id>`): two small frames per beat, and every place where a page cuts through another. Fix only what is wrong, and keep what works.
4. **Render, finish, assemble**, then look at every cut.

| Event | Call |
|---|---|
| a page as a material | `st.print(page, height)`, or `st.cut_out(frame, "<Comp>", (x, y, w, h))` to lift a sheet out of another style |
| page slid onto the desk | `st.toss(...)`; `leave=` snatches it away; `at=-40` when it lies there from the first frame |
| envelopes chucked in, piling up | `st.rain(...)`, simulated with Bullet, never keyframed |
| cards dealt | `st.deal(...)` |
| page on fire | `st.burn(...)` from one frame until the page that covers it; the flames are added in `finish` |
| the sun comes out | `st.sunrise(at)`, on a stage built with `sun=(0.0, ...)` |

Rules learned from notes on this style:

- *"It still looks coded"* (on the flat print): it had texture but no place. Real surface scans, one light source with a window in it, paper with an edge and a shadow, and a camera held by a person.
- Paper bends round one axis at a time and never stretches. It is also never flat: `toss` gives letters a fold and every sheet a slow wave. Leave 0.045 or more between stacked pages, and keep props clear of where pages land.
- Mix the light: room light desaturated and a little cool, sun warm. All-warm looks like a filter.
- Let the light carry the turn of the story: shade for the problem, sun for the fix.
- *"The video is not clean"*: everything moves at the full 30 fps. On twos, under a camera that drifts at 30, it judders. Pages slide in low; anything that passes close to the lens is a grey blur that hides the headline. Keep the shutter at 0.2, or moving halftone turns into barcodes.
- Render at the final 1080 px. A smaller render scaled up reads as soft and unfinished, and grain does not hide it.
- When a page lands on another, set `covered=` on the lower one to the landing frame, so it is flat before the next one is over it.
- Look at every landing frame by frame (`--frames 60-75`) before showing anyone. The check finds pages in pages, but not black patches or a page touching a prop.
- One or two objects that belong on a desk, half out of frame. More looks like a mock-up.
- Sound is only what the desk would make: paper, slaps, fire, and a quiet room. No bed.
- It is a rendered scene, so never call it real footage.

```bash
tools/desk.sh setup                       # once: Blender and the CC0 scans, about 1 GB
tools/desk.sh print <id>                  # print the pages listed in desk.py
tools/desk.sh check <id>                  # sound cues, pages that cut through each other, a contact sheet
tools/desk.sh render <id>                 # the long step; run it again after an interruption and it carries on
tools/desk.sh finish <id> <name> <cover s> # flames, phone look, sound, export
```

A 22 s reel takes one to two hours to render on a laptop, so settle everything on small frames first. `phone_look.py` adds the hand, exposure, sensor noise and phone sharpening; keep it last, and do not add grain anywhere else.

The rest of this file is about the print.

## What gives a reel away, and what to do instead

| Looks generated | Looks made |
|---|---|
| every element eases in on a spring | things are there or not there: they arrive whole, on a drawing, and stay |
| smooth movement on every frame | ten drawings a second (`HOLD` = 3), counted from the cut |
| a grain layer and a vignette over a clean frame | flaws inside the ink; no `Grain`, no `Vignette` |
| everything wobbles by the same amount | plates slip, objects do not; one careless plate, one good one |
| a handwriting font, each "e" identical | hand marks only as strokes (`mark`, `ring`); words in poster or typewriter type |
| a caption pill repeating the voice | the spoken words are the picture, printed as big as they fit |
| a gentle camera push on every scene | no camera; the next sheet replaces this one |
| icons and flat vector objects | something with tone: a lit object, a photo, a frame of phone footage |
| the same layout with new words | each phrase breaks the press in its own way |
| a music bed with a drop | the machine (`tools/raw_bed.py`), paper, stamps, and the room |

## The idea comes first: one fault per phrase

Before layout, write one line per phrase: what the voice says, and which printing fault says the same thing without the voice. If a sheet only shows the words, it is not finished.

| Phrase in reel 126 | Fault |
|---|---|
| Replies dry up | the same word reprinted until the drum runs out of ink |
| Opens vanish | a copy of a copy, dragged on the glass until it breaks apart |
| Bounces pile up | envelopes stack, each with a crooked RETURNED stamp |
| One domain doing all the work | one sheet overprinted until it is mud |
| Separate domains | six sheets, one pass each, nothing overlapping |
| the fix as a whole | registration error falls from 13 px to 1 px |

That last row runs through the whole reel: **the press is bad while the problem lasts and good once it is fixed.** Set it with the `amount` in `slip`. Do not repeat a fault within a reel, and do not reuse this table for the next one. Others to draw from: a jammed sheet, the wrong ink loaded, a plate left out, a page printed upside down, show-through from the other side, a fold printed over, a counterfeit beside the original, a hole punched through the word.

## Look

- **Inks**: three at most, on uncoated paper (`INK.paper`). Black carries objects and plain statements, red the problem, blue the fix. A fourth colour only ever comes from two inks overlapping. Swap the two colours per campaign, not the logic.
- **Screens**: each ink has its own angle (black 45, red 75, blue 15) or the dots clash. `cell` 10 to 12 for objects that must read, 14 to 17 when the dots should be seen. Coverage under 0.1 disappears.
- **Type**: `block` sets one or two words to fill a box exactly, in Geist 900, stretched like wood type. Boxes run the full 940 px and vary a lot in height (100 to 770 px), so no two sheets share a grid. `typed` (at least 44 px) is for things a person typed: a letter, an address. Small type needs bare paper behind it: `knock` a strip out of the tint.
- **Objects**: draw tone, not outlines. `envelope` shows how: light from the top left, a dark crease, a blurred cast shadow.
- **Fill the sheet**: objects run off the edges and into the area the app covers. Words stay inside x 70 to 1010, y 200 to 1300.
- **Frame 0** is a finished sheet with the problem on it, and so is the first drawing after every cut: a headline and an object, never bare paper waiting for its word.

## Use something real

This helps more than any setting. One photo of an actual desk, hand, screen or pile of post, taken on a phone, beats any object drawn in code.

- Ask for two or three phone photos before building. Hard side light, plain background, slightly crooked. Never stock and never generated: both look wrong once printed.
- Put them in `studio/public/raw/<id>/`, load with `const img = usePhoto("raw/<id>/desk.jpg")`, and inside a plate call `if (img) photo(c, img, img.naturalWidth, img.naturalHeight, x, y, w, h, contrast, bright)`. For two inks, call it on both: high contrast on black, lower contrast and brighter on the colour. Dots darken a photo: raise `bright` (1.4 to 1.9) until about a third of the picture is bare paper.
- Video: extract frames at the reel's drawing rate (`ffmpeg -i clip.mov -vf fps=10 studio/public/raw/<id>/%03d.jpg`) and show frame `p` (`usePhoto` with the frame's file name).
- Leave one piece unprinted now and then, such as a small window of the real photo inside a halftone sheet.
- Use only footage you shot or have the rights to, and get consent from anyone recognisable.

## Motion

- `pose(f, start)` counts drawings from the cut. `held >= t(i) - 2` puts a word on the drawing nearest its sound, so cuts stay tight even at ten a second.
- Pass `sheet` a value that changes once per drawing: the ink is new on every sheet, the layout is not.
- Hard cuts only, on the first word of the phrase. Sheets run 25 to 90 frames and never the same length twice in a row.
- `drag` pulls the sheet across the glass: two drawings after a cut at most, on two or three cuts per reel, or as the fault itself.
- Marks draw on over 5 or 6 drawings. A ring overshoots its start.
- Let the last sheet settle and hold for at least 2 s, with only the ink still changing.

## Sound

- `.venv/bin/python tools/raw_bed.py --seconds <length> --stop <seconds> --out studio/public/music/<id>/bed.mp3` synthesises a duplicator at 120 BPM, off by a few milliseconds each time. Stop it about 1.5 s before the end so the room is heard.
- One paper or stamp sound per event: `07-sheet`, `07-slap`, `13-slap`, `06-stamp`, `07-stamp`, `07-tear`, `13-marker`. No whooshes, risers or chimes.
- The voice should sound recorded, not produced. Best is the owner's own phone recording, breaths left in; otherwise follow `motion-voice`.

## Kit (`studio/src/v4/kits/raw.tsx`)

| Export | For |
|---|---|
| `Press` | prints `plates` onto `paper`; `sheet` picks the ink texture, `drag` moves the page on the glass |
| `Plate` | `{ ink, draw(c), cell, angle, load, dx, dy, rot }`; in `draw`, alpha is ink coverage |
| `slip(seed, p, amount)` | registration error for a plate: a fixed offset plus a little per drawing |
| `block`, `typed` | type fitted to a box; typewriter line |
| `mark`, `ring` | marker strokes with pressure and shake |
| `envelope`, `fire`, `usePhoto`, `photo` | tonal subjects, drawn or real |
| `streak`, `knock`, `ink` | starve an area, cut a hole in the plate, set coverage |

The canvas is 1080x1920, so supersampling gains nothing: always build with `SS=1`.

```bash
SS=1 EXPORT_TP=-2.4 OUT=out/v4 CONC=5 ENTRY=src/v4/reel<NN>/entry.ts MUSIC=studio/public/music/<id>/bed.mp3 MUSIC_START=0 MUSIC_DB=-15 MUSIC_LIFT=3 tools/build.sh <id> <Comp> <name> <cover s>
```

Ink that changes on every sheet compresses badly: a 22 s master is about 100 MB. Upload the master; for chat and review make a copy:

```bash
ffmpeg -i <master>.mp4 -c:v libx264 -preset fast -b:v 14M -maxrate 18M -bufsize 28M -c:a copy -movflags +faststart <master>_share.mp4
```

## Rawer finish for another style

Keep the style's device and story, and change these in order, stopping when it is enough: hold its motion at three frames; replace springs with whole arrivals; remove `Grain`, `Vignette` and the caption pill; swap its flat objects for photos; then rebuild its key sheets on `Press`. Glass, launch-film and UI styles are meant to be clean: pick another style instead.

## Check

`motion-review` applies with these changes: `qa.py` lists pops on most drawings and `flashes.py` may flag ink changes, both expected at ten drawings a second, so look at the frames instead. Then:

- [ ] cover the words: does each sheet still say its phrase?
- [ ] sound off, 360 px wide: every word reads
- [ ] no fault, layout or sheet length repeats back to back
- [ ] nothing eases, fades or floats
- [ ] at 100 percent, the flaws differ between a headline, a shadow and a tint
- [ ] at least one thing on screen is real, or you can say why not
- [ ] nobody mentions the texture first; if they do, there is too much of it

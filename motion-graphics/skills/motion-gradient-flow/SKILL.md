---
name: motion-gradient-flow
description: Make an elegant brand film (1080x1920, 30 fps, 18 to 28 s) in Remotion where one short thought is told in large, perfectly set words on two grounds only, a slow living gradient field and a clean near-white card. A mouse cursor directs it (selects, pulls, drags, clicks), one small actor such as a full stop carries it from scene to scene, one line runs through, and the camera glides through one continuous space. No characters, no cartoons, no 3D world, no interface. Use for brand statements, launches, a quiet turn of thought, premium explainers, with a voice or with designed sound only, when the client asks for restraint, wit and typography.
---

# motion-gradient-flow

> `motion-brief`, `motion-voice`, `motion-sound` and `motion-review` hold. `motion-build` holds except where this file differs: here empty space is wanted, a soft gradient field is wanted, there is no physical world, and the film ends on a designed brand lock-up.

Examples: `reels/232-english-gradient-flow` (voice, one long space, pine and apricot) and `reels/233-english-gradient-flow` (no voice, electric blue; it was cut before the kit was ready and runs on its own small code, so take ideas from it and structure from reel 232). Starter: `studio/src/v4/starter-gradient-flow/`. Kit: `studio/src/v4/kits/gradient-flow/` (`index.tsx` parts, `ease.ts` curves, `type.tsx` outlines, `field.tsx` ground). Commands: below.

## When to use, and when not

- Yes: one opinion worth saying, a product whose value is calm or invisible, a launch, a manifesto line, a before and after of an idea.
- No: a list of features, a demo of an interface, figures, a joke that needs a character. Fast word play with a new typeface on every card is `motion-word-objects`. Loud synced captions are `motion-kinetic-type`. One morphing object is `motion-one-shape`.

A change of ground should mean something: in reel 233 the card is the outside of a door and the field is the room behind it.

## The taste, as rules

1. **One idea per picture.** One or two words, or one thing. On a normal card at least 90 percent of the frame is bare ground.
2. **Two grounds, one accent.** The field is one hue into almost black. The card is near-white, never `#FFFFFF`. The accent belongs to one small actor and to the one moment it stands for; it is not a highlight colour.
3. **The word does what it says.** "Shorter" is squeezed until it is shorter. If a word cannot act, leave it alone and use scale.
4. **Nothing illustrates.** An object may stay only if removing it breaks the sentence.
5. **Things turn into the next thing.** The full stop becomes the pen, the line becomes the sign, the card becomes the reply. Aim for one hard cut in the film, on the dry joke.
6. **Arrive fast, land softly, rest.** Words never overshoot. Objects with weight overshoot 5 percent, once.
7. **Contrast of scale is the drama**: 66 px alone in an empty frame after a 200 px word, never everything mid-sized.
8. **The joke is dry.** Set it up, pay it off with less than expected, and let it come back once near the end.
9. **The end is the calmest picture**, in place for at least 75 frames, with one tiny sign of life. A single scene under 10 s: one ground change, two or three devices, the last word in place for a third of the length (`flow_check.py --scene`).

## Numbers

| Thing | Value |
|---|---|
| Quiet line | 84 to 96 px, weight 500, tracking -0.022 em, line spacing 1.12 |
| Key word | 180 to 292 px, weight 650 to 700, tracking -0.038 to -0.045 em; italic for at most two words of the film |
| Tiny word | 60 to 70 px, once |
| Safe area | x 70 to 1010, y 270 to 1300; middle of the group near y 800 to 860; with a box round the key word the quiet baseline sits about 330 above the key baseline |
| Words appear | 0 to 2 frames before they are spoken; rise 0.3 em with a 5 frame fade |
| Curves | `soft` 14 frames for words and pills, `glide` 22 for cards and camera, `hand` for cursor and drags, `leave` 5 to 7 for exits |
| Camera glide | 20 to 26 frames, at most 5 in a film, rest between |
| Cursor | 16 to 34 frames a trip, always on an arc, stops 2 to 4 frames before it clicks (`at` in `pointer` is the arrival, so `clicks: [at + 3]`); press 3 down, 4 up; `hold` for a drag |
| Rest | a silent text stays 10 frames plus 6 per word; a spoken line at least 8 frames after its last word, better 15 |
| Ground changes | 3 to 5 in a film, at least 45 frames apart |
| Field drift | `t` grows about 0.0135 per frame; add 0.35 to 0.45 through a `glide` before a change, so the ground breathes in |

## From a line of copy to a picture

1. Write the thought in six to ten short spoken lines with a turn in the middle. Read only the screen words aloud: they must make sense alone.
2. In each line find the word that carries the change. Ask: what does this word do in real life?
3. Try in this order and stop at the first that works: **(a)** the word does it to itself (weight, width, bend, size); **(b)** the cursor does it to the word (select, pull a handle, drag away, set in place); **(c)** the actor does it (a stop that hops, rolls, falls, rises); **(d)** the line draws it; **(e)** only scale and an empty frame.
4. Chain the pictures: name the one thing on screen at the end of a line and ask what it could be in the next. If nothing carries over, cut hard, but only once.
5. Bring one early thing back changed near the end. The viewer feels the film was planned.

| Line | Bad | Good |
|---|---|---|
| "Shorter." | an arrow pointing in | the cursor takes the right handle and the letters really condense |
| "Add a joke." | a laughing face | the full stop does a drum fill along the letters and lands as the missing dot of the j |
| "If they arrive." | an envelope icon | the word rides in on the line and comes to rest on it |
| "Where it's sent from." | a server icon | the line that carried the word writes an at sign |
| "Warmed up." | a thermometer | the letters gain weight while the actor sinks and comes up as a sun |

## Devices

Use each once. Not two films in a row with the same three.

| Device | Fits | Frames | Kit |
|---|---|---|---|
| Marquee drawn round the key word | naming the subject | 26 draw, handles pop 8 | `boxOf`, `Select`, `pointer` |
| Pull a side handle, the word condenses | shorter, focus; seven letters or more, the axis gives only 20 percent | 16 | `wdth` 100 to 75, box measured again every frame |
| Pull a corner, the word shrinks to the quiet line or grows past it | less, more, small | 16 | mix `size`, `wght`, `track`; hold the top left ink corner: baseline = top + `layout().cap`; cursor tip on the box corner |
| Pull the lower edge, the word bends | friendlier, ease, mood | 14, back in 9 | `smile`, `Select sag` |
| Word rolls over inside the box | one of several | out 5, in 10 | clip to the box |
| Stop hops along the letters | joke, rhythm, step by step | 6 to 10 a hop, letters dip 9 px | `stopOf`, parabola |
| Tiny word on an empty card | dry answer, silence | hard cut, 24 to 30 | `Type` 66 px |
| Line runs and carries a word | arrive, connect | 15 per letter, 1.6 apart | `FlowLine`, `onLine`, `reach` |
| Line writes a sign, then gains weight | name the object | 28 draw, 13 thicken | `atSign`, or your own path in one stroke; `Road` in `reel232/index.tsx` joins it to the line |
| Pill dragged out, dotted slot, lighter pill in | swap this for that | grab 4, throw 13, in 16 | `Pill` solid, slot, glass |
| Weight 400 to 700 while it is spoken | warm, strong, sure | 30 | `wght` |
| Actor becomes a sun or a lamp behind a line | begin, warm, ready | 30 | clip above the line, `Field warm` and `sun` |
| Round shape grows into the next ground | release | 11 | circle, colour mixed to the card |
| Card folds into a bubble, a pill, a badge | statement becomes thing | 20 | one `rect`, width, height and radius on one `glide`; the end of the starter, backwards |
| Pill becomes the address, dots become its points | ending | 20 | `seat` and `fly` in `Reply`, `reel232/index.tsx` |
| Full stop grows and we go in through it | why, look closer | 16 | scale the scene round `stopOf` with exp(4.8 t²); it must cover all four corners |
| Pills as bolts drawn back | steps, open | see reel 233 | grip the empty end, never the word |
| Glass badge | parts of a whole, three at most | 12 each, 8 apart | `Badge` |

Taken by the client's references, never repeat: a bin that eats labels, an eye that looks at badges, a ball on a white wave, cards circling a word, a globe as an O, red with black and white.

## Type and colour

- **One family for the film.** Instrument Sans (clean, slightly wide, real width axis) or Hanken Grotesk (rounder, warmer, no width axis). Another open licence variable font: put it and its licence into `studio/public/fonts`, run `tools/type_outlines.py`, add it to `FACES` in the kit.
- Type is drawn from outlines: `layout` knows the ink edges, so boxes, pills and centring are exact. Closing punctuation hangs outside the centre.
- If a word changes size, set the scene left aligned (`align="l"`, x about 128) so that nothing else has to move.
- **The stop as actor**: draw the word with `ghostStop` and a `circle` at `stopOf(...)` with the same style, align and pairs, every frame. When it travels it needs a radius of at least 15 px, better 20.
- Look at every key word at full size, the brand name first, and set `pairs`, for example `{ "s.": 0.03 }` when a coloured stop touches an italic s. Check r, f, t, y and any letter before the stop.
- **Palette**: choose the hue from the thought, not from the brand guide. `deep` near black in the same hue, `mid` at about a third of the light, `lit` strong but not neon. Ink on the card is the dark hue, not black. Good starts: pine `#02110E #07493C #17906F` with apricot `#FFA63D`; indigo `#0B0A1E #2A2478 #5A62D8`; plum `#14060F #571B45 #A83E83`. Do not reuse the palette of another film.
- A second hue in the field is allowed only as an event with a meaning (dawn at "warmed up"). The shader darkens the field round it, otherwise two hues mix to mud.
- Keep the field darker behind type with `calm`.

## Voice and sound

- Voice first, then design to it. With `motion-voice`, or without a key: `tools/voice_lines.py` cuts whole lines from recorded tracks of one speaker. Check that the cut ends on a falling pitch, and take start frames from the waveform: word lists can be six frames late.
- One small dry sound per event, on the frame of contact, tuned to one key (`film.json`, names in `tools/flow_sound.py`). Take the bed away for the dry joke. The bed changes chord where the thought turns.
- Without a voice pick a pulse of 90 to 110 and put contacts on it.
- `flow_sound.py` prints the levels. Bed and effects at least 15 dB under the voice, master -14 LUFS, true peak under -1 dB.

## Steps

1. Thought and copy; voice; frame list in `timing.ts`.
2. Three or four stills at full size: opening, signature moment, a card, the end. If they would not hang on a wall, redesign now.
3. `python3 tools/new_reel.py --from gradient-flow --id <NN>-english-<slug> --comp <Name>` copies the starter to `studio/src/v4/reel<NN>/`. Set the frame count in `entry.ts`, build scene by scene, a sheet of stills after each.
4. `reels/<id>/film.json`: every text with its frames and box, grounds, bed, sounds. Run `flow_check.py` and `flow_sound.py`.
5. Draft: `tools/flow_render.sh <entry> <Comp> <frames> <id> <name> draft`. Look at a sheet of 4 to 6 frames a second and at every transition. Run `flashes.py`.
6. A fresh critic with stills, sheet and the nine rules above. Fix. Final render with the same script, critic again.

Honest times on 4 cores without a graphics card: twenty stills 20 s with JOBS=4, 35 s with JOBS=2, draft about 2 minutes, final with both copies about 7. A film takes 1 to 3 hours, most of it looking and moving things by a few frames.

## Commands and kit notes

```bash
cd motion-graphics
(cd studio && bun install)
python3 -m venv .venv && .venv/bin/pip install numpy scipy pillow opencv-python-headless fonttools brotli uharfbuzz
export REMOTION_BROWSER=/opt/pw-browsers/chromium-*/chrome-linux64/chrome     # write the real path, not the star

# stills, about 0.3 s each after the bundle
(cd studio && JOBS=4 SCALE=0.5 node stills.mjs src/v4/starter-gradient-flow/entry.ts StarterGradientFlow /tmp/s 0,30,60,90,120)
# check, sound, picture
.venv/bin/python tools/flow_check.py reels/<id>/film.json [film.mp4]
.venv/bin/python tools/flow_sound.py reels/<id>/film.json --out out/v4/<id>_mix.wav [--voice studio/public/vo/<id>/vo.wav]
tools/flow_render.sh src/v4/<reel>/entry.ts <Comp> <frames> <id> <file name> [draft]      # needs out/v4/<id>_mix.wav for the final
# sheets
montage /tmp/s/*.jpg -tile 8x -geometry 216x+4+4 /tmp/sheet.png
ffmpeg -i out/v4/<id>_draft.mp4 -t 7 -vf "fps=6,scale=230:-1,tile=11x4" -frames:v 1 /tmp/sheet.png
.venv/bin/python tools/flashes.py out/v4/<id>_draft.mp4     # must list no flashes
```

- Type is outlines, not browser text: `layout()` gives exact ink edges, `Type` draws, `boxOf()` measures a selection box, `stopOf()` gives the full stop as a loose dot.
- `Field` takes `t` (position on the drift): add `glide()` terms to hurry it before a change. `lift` darkens or brightens, `warm` with `sun` puts a glow into it.
- `Field` is a canvas, not SVG: it stands beside `Stage`, never inside. To open a box into the field, put `Field` into an `AbsoluteFill` with `clipPath: inset(top right bottom left)` mixed from the box to -40 px, one `Stage` below, one above. Run past the frame edge: `glide` has a long tail and leaves a hairline.
- The outlines hold western European letters, quotes and dashes. A missing sign stops the render with its name.
- `film.json`: `{"frames":600,"rest_from":520,"texts":[{"say":"We draw less.","in":2,"out":56,"size":96,"box":[128,480,720,881]}],"grounds":[["card",0],["field",60]],"bed":[],"sounds":[]}`. `rest_from` is when the last information is in place, `last` on a text is when its last spoken word appears. No digits in `say`, `size` 44 or more. Sounds and bed: see the head of `tools/flow_sound.py`.
- Reel 233 has no `sounds` or `bed` in its `film.json`. Its sound comes from `tools/flow_b_sound.py studio/src/v4/reel233/timing.ts <out.wav>`; `flow_sound.py` is for films built on the kit.

## Traps

- **A frame without its type.** A WebGL canvas on the page sat in its own layer and the drawing above it was missing in some frames. `Field` now copies into a plain canvas and waits two animation frames. Run `flashes.py` on every render all the same.
- An edge of the next world peeking in at the side of a resting frame: keep 60 px between a world's edge and the frame.
- A word that appears while the camera still moves fast is a smear. Start the glide earlier, not the word later.
- Two texts at the same place in the same frames, leaving and arriving. Let the old one finish.
- An italic word bent on a curve looks broken; bend upright letters, seven or more of them.
- Everything on the voice's beat and nothing between: let the actor fill a pause.
- **Colour and peak on the delivery file.** Compare a patch of the finished film with the still: the renderer writes bt601, and relabelling it as bt709 turned every green teal. Measure true peak after the AAC encode, not on the mix. `flow_render.sh` handles both; look anyway.
- Text measured in the browser before its font is loaded is spaced wrongly on the first frame of each tab, so it shows up at random. Outlines avoid this; with browser text render nothing until the face is ready.
- Banding shows in the small copy first, in the darkest third. Keep the grain, use `aq-mode=3`.
- A cursor that covers the word it clicks: click beside the text. A ripple through letters looks like a scratch: rings go behind type or away.
- Two arrivals at once at the end. Order: address, then name, then offer. The critic of reel 232 could not see its best idea until everything else waited.
- A warm glow left under the brand card turns to mud and steals the accent. Let it fade before the name comes.
- A layer that changes from clipped to whole in one frame reads as a swap. Fade the hidden half in over 6 frames.

## Other subjects

Hiring ("we read every one"), a studio's manifesto, privacy, a clinic's calm, a bank's plain promise, an architecture practice, a book, an apology, a farewell to an old product. The cursor may become a pen, a finger or a light switch, if it still does one thing.

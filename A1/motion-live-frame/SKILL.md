---
name: motion-live-frame
description: Make a brand film (1080x1920, 30 fps, 18 to 28 s) in Remotion in which the picture frame itself is the actor. One or two exact rectangles on a flat dark or light screen change place, size and shape (letterbox, slit, square, tall door, three panes, full screen) and look at one large world behind them; what they show, cut off, miss and find tells the story. Use for a cinematic or film trailer look without footage, letterbox animation, aspect ratio changes, reframing, split screen, window or panel reveal, a camera move over huge type, "something outside the picture", with a voice or with sound only.
---

# motion-live-frame

> This folder is complete: every path below starts here. The spoken takes of the example films are not in it (see Voice); their cut lists, word times, notes, sheets and code are.

Examples: `reels/302-english-live-frame` (a trailer voice and a very serious letterbox, for an email; the sunrise is the dot of an i), `reels/303-hinglish-live-frame` (the frame is a domain with a belly: fed a little it hops, fed everything it bursts). Starter: `studio/src/v4/starter-live-frame/` (a museum is open late, 18 s, no voice). Kit: `studio/src/v4/kits/live-frame/`; every form, ratio, split and push on three stills: `gallery.ts` (Commands).

## When to use, and when not

- Yes: something is left out, overlooked, kept in, too big for its place; one thing among very many; a small thing treated as an epic (or the reverse); two who share one world; a promise that only fits when the picture opens.
- No: letters as holes (`motion-type-window`), bands that move (`motion-stripes`), a comic page with gutters (`motion-comic-page`), a real trailer with footage and titles (`motion-movie-trailer`), one page and a camera (`motion-long-page`).
- Test: make the pane full screen for the whole film. If it still says the same, the frame is decoration and another skill is better.

## The look, as rules

1. **One flat colour outside, and it is a place.** The dark is where the narrator stands, where things go to and come from. It is never empty by accident.
2. **Exact rectangles.** No radius, tilt, border, shadow. Edges lie on whole pixels (the kit does it).
3. **The world is larger than the pane, and the viewer knows it:** something is cut by an edge in every picture that is not a title, or a move has just shown that it goes on.
4. **Crop hard or not at all.** A form is cut by a third or more, or stands 40 px free. A word at rest is whole; a word cut on purpose is there under a second, or is so large that it is a landscape.
5. **One pane. Two or three only when the thought has two or three parts.** More than three: a burst, under a second.
6. **Forms in the colour of the outside** are holes in the pane: a black hill in an ochre pane on black. It joins inside and outside without a line. Use it on one side of a pane only, so that the rectangle stays readable; no check sees this, look.
7. The accent waits: not seen before the last third.

| Thing | Value |
|---|---|
| Scope over the whole width | 1080 x 452, the serious one: `ratio("scope", { w: 1080, cy: 760 })` |
| Pane with air round it | 860 to 940 wide, x 70 to 110 |
| Door | 300 to 420 wide, 900 to 1260 high; may run to the lower edge of the screen |
| Slit | 2 to 12 px; a slit that stays on screen 6 px or more |
| Gap between panes of one world | 36 to 40 px |
| Optical middle | y 760 to 820. What is read: x 70 to 1010, y 270 to 1300 with its descenders |
| Below 1300 | doors, crowds, full screen, a pane that opens downwards: two or three times a film |
| Key word in the pane | 850 to 920 px of ink, one word; `size: fit("inbox", 900, "gloock")` |
| Narrator outside | 76 to 128 px (height of a capital), one to three words, 90 to 130 px below the pane to the base line; smallest text 54 |

## Type, colour

- One face for all. Its dots must be round and its forms good at any size, because they are also landscape: a display serif with contrast (Gloock) gives cliffs and dunes, a round heavy sans (Urbanist, Gabarito) gives blocks and discs. Look at "i n r a g" at 3000 px before you choose. A new one: `make_face.py`.
- Put the narrator above, below, left of a door; not in one place for the whole film. When the pane moves, the words go first.
- Outside: near black with a little warmth, white, or a quiet middle tone. Inside: two neighbours (ground and floor, 15 to 20 percent apart), one light tone for things, `ink` near to or the same as the outside. One accent. At least 3 to 1 between word and ground, 4.5 under 90 px.

## Motion: a film maker's timing

| Move | Frames | Curve | Says |
|---|---|---|---|
| New aspect | 16 to 24 | `glide`, `hand` when the camera moves too | think of it in another way |
| Shutter | 5 to 7, then 10 to 14 of dark | `slam` | end of discussion |
| Squint to a slit | 10 to 14 | `fall` | filter, doubt |
| Slit opens | 12 to 14 | `soft` | begin |
| Door opens a crack | 6, rest 12, then 28 to 34 | `soft`, `hand` | something is in there |
| Pan, tilt | 18 to 34 | `hand` | look over there |
| Double take | 19 past it, 4 rest, 12 back | `hand` twice | it almost missed it |
| Crane back | 22 to 26, zoom to a third or less | `hand` | it was only a part |
| Slow pan or dolly under a voice | 40 to 80, 10 to 400 px | `creep` | wait |
| Into or out of a thing | 24 to 28, zoom 30 to 90 times | `hand` | this is all there is |

- Pane and camera start and stop together (same `at`, `len`, `curve`), or one stands quite still. Half together looks like a mistake.
- The pane moves *before* the word that explains it by 2 to 5 frames. Rest after each move: 10 frames plus 6 a word.
- A cut from pane to pane only through dark, a slit, or a full screen of one colour: there the world can be changed unseen.
- First frame: a pane is open and its picture already moves. Last second: one more change of the frame, 20 to 26 frames, done 16 or more before the end.
- **Ten seconds** hold three shapes of the pane (a split and its join count as one), one turn, about ten words. All words stand by frame 200 of 300; a change of the frame without words may follow.

## From a line of copy to a picture

1. Say the line and hold up two hands as a frame. What would you leave out?
2. Stop at the first that works: **(a)** the frame leaves out the very thing the line names; **(b)** the frame has the shape of the thought (narrow, split, squeezed, open); **(c)** what we took for one thing is a part of another (draw back); **(d)** the thing acts on the frame (pushes, is pulled out, slips by); **(e)** the word, as wide as the pane.
3. Look for a letter that is a landscape: an i has a sun, n and m are hills, l and h are towers, o is a ring.

| Line | Bad | Good |
|---|---|---|
| "Every inbox has a filter" | a funnel icon | the pane with the word "inbox" squints to a slit |
| "One company sent everything" | flying letters | one letter stands like a hero; the crane goes up: they reach to the horizon |
| "It came for the invoices" | a monster | the thing tilts back, the frame bites: two thirds shut, a pause, shut |
| "There is more" | arrows | the pane rests on a half form, then opens by the other half |
| "Changes everything" | flash, shake | the first full screen of the film |

## Devices

Each once in a film. The signature comes from the first six.

| Device | Says | Frames | Kit |
|---|---|---|---|
| Landscape is a letter | it was something small | 22 | `camera: [{ at, len, v: [x, y, 1], curve: "hand" }]` from a view at zoom 2.5 on a `say` |
| Dot of an i is a thing | sun, ball, answer | | `dotOf(film, "title", 0)`, `nodot: [0]` on the text, a `disc(d.r)` there |
| Out of a dot | the whole was a point | 26 | view `[d.x, d.y, 1500 / d.r]`, then `v` at zoom 1 |
| Missed, then found | oh, there | 35 | two camera keys, the first 200 px too far |
| The narrator is let in | now it is complete | 24 | `inside: "#..."` on the outside text, `shape` that opens over it |
| Half in, half out | on the edge | | the same text at rest on an edge, `inside` with 4.5 to 1 |
| One world, three panes | shared | 14 each | `from: "a", piece: [0, 3, "rows"]`, `shape` to `part(box, 0, 3, "rows", 40)`, `hold: "world"` |
| Panes join again | agreed | 16 | `shape` to `part(box, i, 3, "rows")` (no gap), then `from: ["a", "b", "c"]` |
| Single file, then a jam | through one door | 50 | `ratio("door")`, `many: { nx: 1, ny: 26, dx: 0, dy: 172 }` with an `even` move, then `step: 0.84` |
| Crowd to the horizon | all at once | 24 | `many: { nx: 27, ny: 13, dx: 185, dy: 62, grow: 0.9, brick: true }`, `dolly: 0.3` |
| Shutter | finished | 6 | `shape` with `curve: "slam"` to height or width 0 |
| Door ajar | suspense | 6 + 30 | `crack(x, 12)`, later wider |
| Edge gives way | too much | 5 | `push: [{ at, side: "right", by: 60, back: 1 }]`; `back: 0` keeps it |
| The frame bites | it is the one that took it | 5 + 4 | `slam` to two thirds, 8 frames, `slam` to a line on the thing; the thing gets `out` there |
| It bursts | too much at once | 9 + 15 | `...burst("a", box, { at: 286, go: 295, cols: 3, rows: 4 })` among the panes: cracks, then pieces with the picture on them |
| A glad pane | it likes that | 23 | `shape: [...hopBox(box, 74, 84)]`, `...hopMove(886, 74, 84)` for what stands in it |
| A word in the word | this part may go | 14 | two texts, "do" and "main"; `shape` cuts the first off; as outside text with `inside` it changes colour on the edge and walks away |
| One becomes three | each its own | 14 + 14 | a copy rises from behind (earlier in the list), then `from` it three panes with a `box` each, and a word each |
| Three are one | it was for this | 18 | `shape` of each to `part(box, i, 3, "columns")`, 1 px wider but for the last; the name comes up in their shared world |
| A storey lower | it gets heavy | 8 | with each word the lower edge gives way by one line, `soft` |
| A tired pane | let it rest | 16 | a flat box, its word with `sy: 0.36` and `sx` up to the width |
| Pressed flat | what becomes of many | 7 | a door `slam`s into a scope, next frame the word on the same box |
| Something sits on the edge | not let in, waiting | | outside `disc` with its foot on the y of the pane, `inside` in its colour so that it can drop in |
| Pulled out of the picture | taken | 3 + 5 | two `move` keys: back 14 px with `soft`, away 600 with `fall` |
| Squint | filter | 12 | `shape` to `slit(760, 34)`, `cut: true` on the word |
| Full screen | everything | 24 | `shape` to `ratio("full")`, once a film |

Taken by the example films, do not repeat as a signature: a sunrise that is the dot of the i in "inbox" and a full screen that is the dot of the i in the name; an army of letters; a dot that the filter leaves outside and that is the missing dot of the name at the end; a frame that bites "invoices"; a sun behind three panes (302); "domain" cut to "main", a frame that hops, swells, cracks into twelve and lies flat, three small frames that are fed and become the name (303). Taken palettes: near black, ochre, bone, pale blue (302); white, coral, aubergine, mint (303); grey green, navy, coral, sand (starter). From the references, never rebuild: a numeral cut out of black over a grey city; three upright colour panels that take turns; a toy browser window on mint; interface cards round a line.

## Six structures

1. **Too close.** We see parts and believe in something big; at two thirds the camera draws back.
2. **The frame that is wrong.** Three shapes that do not fit the thing; the fourth does, and it is the product.
3. **Trailer.** Serious shapes, small matter: letterbox, shutter, dark, one word, full screen for the least of all things (302).
4. **Two panes.** Each has its own view; they come closer until it is one world.
5. **Pushed.** The pane is a room with a size; what comes in decides what it becomes (303).
6. **Outside voice.** The narrator comments from the dark what the pane fails to show, and is let in at the end.

## Sound

Each edge that stops makes one dry sound: `knock` (panes, landings), `slam` (shutters), `click`, `tick` (slits). `hit` for an opening that matters, twice or three times; `braam` only if the film is serious on purpose; `creak` for a door, `yank` for the thing pulled out, `air` for a crane or pan, `pling` for the smallest answer. Others: `tap key thud deep pluck glass pop drag draw stretch rim tom hat dot lift swish sheet crease land pat stamp tear ink`. All in one key, `note: "D3"`. A bed of two or three low notes at -33 to -36, cut off 3 frames before a shutter; dark is silent. Without a voice: put the shape changes on a pulse of 18 or 24 frames, one bar of nothing before the turn.

## Voice

Put a track with word times into `studio/public/vo/<id>/` (`vo.wav`, `words.json`: a list of `{ "text", "start", "end", "line" }` in seconds). To cut one from recorded tracks write `reels/<id>/voice-cut.json` and run `.venv/bin/python tools/voice_lines.py reels/<id>/voice-cut.json --out studio/public/vo/<id>`; `"tempo": 1.05` gains a second in 24. `.venv/bin/python tools/voice_onsets.py studio/public/vo/<id>` gives the word starts in frames from the waveform. To voice the examples again: put the tracks named in their `voice-cut.json` into `studio/public/vo/` and run the same line. Without a voice leave `--voice` out.

## Steps

1. Copy, then one line a picture: shape of the pane, what it shows, **what it leaves out**. Signature and end first.
2. Word starts; all frames into one table `T` in `film.ts`. `new_reel.py`, things, panes, `frame_check`. Twenty stills at `SCALE=0.2` in one sheet: the shapes of the panes alone must be a good row.
3. Outside words, colours, five stills at full size. Sounds.
4. Draft, sheet of 6 frames a second, every move frame by frame; a fresh critic with stills and the rules above. Two or three rounds.
5. Final, checks on the finished file, both copies.

Honest times on 4 cores without a graphics card: check 1 s, 12 stills 15 s, a draft of 28 s film 25 s, final with both copies 1 to 2 minutes. A film one to two hours, most of it the idea and the timing.

## How the kit thinks: `film.ts`

```ts
export const film: Film = {
  id: "300-english-my-film", frames: 540,
  look: { outside: "#C8D3C6", inside: "#22406B", ink: "#F4EAD5", face: "urbanist-black" },   // dark: [{ at, len, ink }] changes the colour outside
  things: [
    { id: "ring", draw: ring(560, 150), x: 2400, y: 640, ink: "#F0765A" },                     // back to front, world pixels, y down
    { id: "late", say: "late", size: 400, x: 540, y: 4150, at: 330, enter: "rise" },           // x middle, y base line, size height of a capital
  ],
  panes: [
    { id: "a", box: ratio("scope", { cy: 760 }), view: [1900, 980, 0.75], camera: [{ at: 0, len: 78, pan: 420, curve: "creep" }], shape: [{ at: 78, len: 20, box: ratio("door", { h: 940, cy: 740 }) }] },
  ],
  outside: [{ id: "n", say: "You have seen", size: 84, x: 540, y: 1100, at: 4, out: 76, enter: "rise", leave: "rise", beats: [4, 9, 14], ink: "#22406B" }],   // screen pixels
  rest_from: 465,          // frame at which the last word is there; 75 frames before the end at least, in ten seconds 100
  bed: [{ from: 0, to: 540, chord: ["D3", "A3", "F#4"], db: -36, fade: 30 }], sounds: [{ f: 98, s: "knock", note: "D3", db: -24 }],
};
```
The world has no end: put each scene somewhere else on it (y 0, y 4000, x 9000), or give it a name (`world: "night"` on things and pane).

- **Thing**: `id, x, y` and `say` or `draw`.
  - `say`: `size`, `align` "c" (default) "l" "r" (the ink itself is aligned), `track` thousandths of the size, `"two\nlines"` with `leading` 1.5 sizes, `beats: [frame, ...]` one a word, `nodot: [0]` leaves the dot of the first i away, `last` frame of the last spoken word.
  - `draw`: a form below; `ink` fills it, `ink2` is its line.
  - Both: `at`, `out` frames, `ink`, `s` scale, `sx`, `sy` squash, `rot` degrees, `enter` and `leave` "rise" "drop" "left" "right" (from behind its own line) or "cut", `len` of the entrance (12), `with: "other"` hangs it on another thing (x, y from there; moves, turns and grows with it), `only: ["a"]` seen in these panes only, `cut: true` may rest cropped, `far: 0.3` a distant thing: it travels only 0.3 as much as the world when the camera pans.
  - `move: [{ at, len, x, y, dx, dy, s, sx, sy, rot, ink, curve }]`: name only what changes; `dx, dy` from where the key before ended. Keys may overlap.
  - `many: { nx, ny, dx, dy, grow, brick, lag }`: columns, rows going up and away, distances in px; `grow` 0.9 makes each row that much smaller; `lag` frames each row comes later in its `move`; `step: 0.85` in a `move` closes the ranks.
- **Pane**: `box: [x, y, w, h]` on the screen, `view: [x, y, zoom]` the world point in its middle.
  - `hold: "pane"` (default): the world goes with the pane. `hold: "world"`: the world stands still on the screen and the pane is a hole over it; then `view` is the point in the middle of the screen, and `[540, 960, 1]` makes world and screen pixels the same.
  - `shape: [{ at, len, box, curve }]`. `camera: [{ at, len, curve, ... }]` with `v: [x, y, zoom]`, or from where it is `pan: px`, `tilt: px`, `dolly: 2` (twice as near), `crane: [px, 0.5]`, or `to: "thing", zoom: 2, off: [0, -80]`.
  - Keys of `shape`, `camera` and `move` may overlap. A point of the world stands at screen x = middle + (x - view x) * zoom; the middle is that of the pane, with `hold: "world"` 540, 960.
  - A pane that opens to one side only: use `hold: "world"`, or the picture shifts with the middle of the pane; else add `tilt` or `pan` by half the growth, same frames, same curve.
  - `push: [{ at, side: "left" "right" "top" "bottom" "all", by: 60, len: 5, back: 1 }]`: `by` px outwards (minus: inwards), on top of a running `shape`; several add up.
  - `from: "a"` takes over from pane a at `at` without a jump, also with the other `hold` (let moves of a end first); `box` a part you choose, for unequal letters: `{ id: "l", from: "a", at: 86, box: [90, 560, 311, 560], hold: "world", shape: [...] }`; `hold` is not handed on, write it again; `piece: [i, n, "rows" | "columns"]` a part of it; `from: ["a", "b"]` the box round both. The old pane ends by itself.
  - `ground: "#..."`, `tint: [{ at, len, ink }]` changes it, `world: "name"`, `at`, `out`.
- **Outside**: as a thing, in screen pixels. `inside: "#..."` its colour where a pane lies over it (texts and forms: so a thing can fall from outside into a pane), else the pane hides it; `over: true` above all panes.
- **Boxes**: `ratio("scope" 2.39 | "wide" 1.85 | "academy" 1.37 | "square" | "portrait" 0.8 | "door" 0.42 | "full", { w, h, cx, cy })`, `slit(y, h, w)`, `crack(x, w, y, h)`, `part(box, i, n, "rows", gap)`.
- **Curves**: `glide` (default) `hand soft creep even fall slam cut`.

| Form | 0,0 is | |
|---|---|---|
| `disc(r)`, `ring(r, t)`, `rect(w, h)` | middle | `r` outer radius, `t` thickness inwards |
| `stroke([[0, 0], [90, -60]], 12)` | as written | line 12 px wide in `ink`; several: a list of lists |
| `letter(w, h, { open: true, width: 6 })` | middle of its foot | envelope, flap band in `ink2` |
| `half(r)`, `hill(w, h, lean)` | middle of its foot | `lean` -1 to 1 |
| `steps(n, w, h)` | left foot | up to the right |
| `corners([[x, y], ...])`, `path("M0 0L90 0L90 60Z", [x0, y0, x1, y1])` | as written | absolute commands in capitals; give the box for arcs. Parts that overlap stay solid, `{ ...path(d), holes: true }` cuts holes |

Others: `<LiveFilm film={film} f={f}>` draws all, children lie above it (svg, screen pixels); `widthOf("late", 400, "gloock")`, `paneState(film, pane(film, "a"), 90).box`, `boxAt(film, thing(film, "ring"), 90)`, `letterOf(film, "title", 2)` the box of the third letter as `[x0, y0, x1, y1]` in the world, to look at one letter. A floor: `draw: path("M-9000 0L9000 0L9000 6000L-9000 6000Z")`.
A thing made of parts hangs them on one that moves, as deep as you like:
```ts
{ id: "bike", draw: stroke([[-150, 0], [0, -140], [150, 0]], 18), x: 0, y: 900, move: [{ at: 0, len: 90, x: 1400, curve: "even" }] },
{ id: "wheel", draw: ring(90, 16), x: 150, y: 0, with: "bike", move: [{ at: 0, len: 90, rot: 890, curve: "even" }] },
{ id: "spoke", draw: rect(170, 6), x: 0, y: 0, with: "wheel" },
```

## Commands

```bash
cd <the folder of this SKILL.md>
(cd studio && bun install)
python3 -m venv .venv && .venv/bin/pip install -q numpy scipy pillow opencv-python-headless fonttools brotli uharfbuzz
export REMOTION_BROWSER=$(ls -d /opt/pw-browsers/chromium-*/chrome-linux*/chrome 2>/dev/null | head -1)   # again in every new shell; empty: Remotion fetches its own

(cd studio && SCALE=0.6 node stills.mjs src/v4/kits/live-frame/gallery.ts LiveFrameGallery /tmp/g 0,40,80)      # all parts on three stills
# another typeface
#   (mkdir -p /tmp/font && cd /tmp/font && npm pack @fontsource/young-serif && tar xzf *.tgz)     then files/<font>-latin-<weight>-normal.woff2
.venv/bin/python tools/make_face.py /tmp/font/package/files/young-serif-latin-400-normal.woff2 young-serif      # --axes wght=800,wdth=90 for a variable font; then look.face: "young-serif"
#   cp /tmp/font/package/LICENSE studio/src/v4/kits/live-frame/faces/young-serif-OFL.txt, and a line into CREDITS.txt
# new film: a copy of the starter; <NN> is a number of two or three digits, the same everywhere
.venv/bin/python tools/new_reel.py --from live-frame --id <NN>-english-<slug> --comp <Comp>      # reels/<id>/script.json: write the words of the film there, for the record
cd studio
bunx tsc -p .                                                 # T.pump[0] may be undefined for it: write T.pump[0]! or single numbers
bun ../tools/frame_check.ts src/v4/reel<NN>/film.ts           # names, values, contrast, words cut at rest, empty panes, reading time; writes reels/<id>/film.json
SCALE=0.5 node stills.mjs src/v4/reel<NN>/entry.ts <Comp> /tmp/s 0,30,60,90
cd ..
.venv/bin/python tools/flow_check.py reels/<id>/film.json [film.mp4] [--scene]      # reading time, digits, safe area, ending; --scene for ten seconds or less
.venv/bin/python tools/flow_sound.py reels/<id>/film.json --out out/v4/<NN>_mix.wav [--voice studio/public/vo/<id>/vo.wav]
tools/flow_render.sh src/v4/reel<NN>/entry.ts <Comp> <frames> <NN> <file name> draft        # out/v4/<NN>_draft.mp4, half size, no sound
tools/flow_render.sh src/v4/reel<NN>/entry.ts <Comp> <frames> <NN> <file name>              # out/v4/final/, with sound, two copies
# after a change of sound only: the same line with `encode` at the end
.venv/bin/python tools/flashes.py out/v4/<NN>_draft.mp4          # wanted: flashes []
.venv/bin/python tools/dropouts.py out/v4/<NN>_draft.mp4 out/v4/<NN>_final.mp4      # after the final
ffmpeg -i out/v4/<NN>_draft.mp4 -ss 0 -t 7 -vf "fps=6,scale=170:-1,tile=11x4" -frames:v 1 /tmp/sheet.jpg     # seven seconds; ten: -t 10, tile=12x5
```
Stills are `f0030.jpg`; with `FORMAT=png` png. Of the two finals the plain one is for keeping, `-drive` the smaller one for sending.

## Checks and traps

- `frame_check` prints when each text stands whole: read it aloud, it is the film as a reader gets it. Exit code 1 of a check means a line that starts with FAULT. Safe area and length are tested by `flow_check`, the rest by `frame_check`: run both.
- **"rests cut off"**: the pane stops in the middle of a word. Usually the pane is 60 px too narrow, or a narrator line stands where a pane will come.
- **"is a twitch"**: right for a bite or a slit, wrong for a new aspect.
- **The pane looks like a banner**: nothing is cut, nothing goes on behind the edge. Move the view until a form leaves the picture.
- **Light letters in a pane on a white screen** eat its edge where they are cropped: cropped letters take the dark ink. Read cropped pieces as a stranger would: they can spell something.
- **Three pictures too close to read** that turn out to be one name: strong, but nobody asks what they were. Show what a pane stands for first.
- **The end is a list**: both example films lost marks there. Let the frame take in one line at a time, and keep one thing waiting outside that is let in last.
- **A door beside text**: it opens towards the text. Measure the longest line with `widthOf` and stop 50 px before it.
- **"nothing but its ground"**: an empty pane is good for eight frames after something has gone, and bad for a second.
- **Huge zoom**: text inside a dot has a `size` of 2 or 3. That is right; reading size is size times zoom.
- **A pane that closes to a slit and vanishes** needs `out` on the frame the slit is 0, else a line stays.
- At most two strong changes of brightness in a second (shutters and full screens count), no digits: both are checked. Crowds: 350 things are quick, 900 the limit.
- **"the last frames are frozen"**: let the last change of the frame end 16 frames before the end and a disc or a dolly of 1.02 go on.

## Other subjects

- **A night train, "Sleep through France."** Outside deep green, inside sand. A row of six small square panes, one long landscape behind all of them (`hold: "world"`): one hill takes two seconds to pass from the first to the last. One pane after the other closes. The last one: a round sun, full screen, "Good morning."
- **A bakery, "Sold out by nine."** Outside flour white, inside brown. A wide pane, a shelf, twelve half discs. Each time the pane closes and opens there are fewer, and it is smaller, until it fits one. That one is pulled out. Pane stays empty: "Tomorrow, then."
- **A chess club for beginners, "You only see your move."** Outside grey, inside ink blue. A tight square with one disc. The narrator: "Good move." The crane goes back: a huge ring of discs round it. "We teach the rest."

---
name: motion-laid-out
description: Make a calm, exact brand film (1080x1920, 30 fps, 18 to 28 s) in Remotion in which small flat things are laid in perfect order on a plain ground, seen straight from above, and the order tells the story. One comes in and the others make room; a knock breaks the order, a straight edge sweeps it clean, things gather into a word, a sticker is pulled off, a heap is put away. A family of over sixty drawn things, words set as pieces on the same grid, equal gaps to the pixel. Use for knolling, flat lay, overhead or top down view, things in a grid, tidy and mess, collection, museum, toolkit, unboxing, packing list, ingredients, desk from above, sorting, making room, domino cards, word made of objects, sticker peel, with a voice or with small table sounds only.
---

# motion-laid-out

> This folder is complete: `studio/` and `tools/` beside this file hold everything the skill calls, and every path below starts here. The spoken takes of the example films are not in it (see Voice); their cut lists, word times, notes, sheets and code are.

Examples: `reels/264-english-laid-out` (a museum with two rooms: the heap, and a reply nobody may touch), `reels/265-hinglish-laid-out` (a desk, a glass of tea and the ring it leaves). Starter: `studio/src/v4/starter-laid-out/` (a repair table, 20 s, every part of the kit once). All things on three pages: `gallery.ts` (Commands).

## When to use, and when not

- Yes: too much against enough; what belongs together; one thing that does not fit; before and after of a desk, a plan, a list; a collection; what is in the box; anything where care is the message.
- No: papers and notes on a drawn desk (`motion-paper-desk`), one letter that becomes a thing (`motion-word-objects`), modelled clay (`motion-clay-stopmotion`), one folded sheet (`motion-one-sheet`), abstract colour forms (`motion-shape-posters`), things that fall under gravity (`motion-word-weight`: here the table is flat, nothing falls sideways).
- Test: could one careful hand do it on a table under a camera? If something would have to float, grow or melt, it belongs to another skill.

## The look, as rules

1. **Straight from above, one plain ground.** No desk texture, no horizon, no perspective.
2. **One family.** Solid silhouette, at most two tones of its own colour, one second colour, one dark detail colour; radius 10, lines 5 px, no outline. The silhouette touches all sides of its cells.
3. **One gap.** Everything covers whole cells. In every resting picture all gaps are the same number of pixels, up, down and across.
4. **Words are pieces.** They fill their cells like a thing: highest letter at the top edge, baseline (or the tail of a g) at the bottom, first and last ink at the sides.
5. **One hard shadow, lower right.** It gets longer and paler when a thing is lifted. No blur. Words on the ground have none.
6. **Straight is the rule, crooked is an event.** 3 degrees or more, so that it is seen to be meant, and somebody puts it right, or the joke is that nobody does.
7. **A thing keeps its size** in the whole film. Nearer is done by the camera.

| Thing | Value |
|---|---|
| Cell and gap | 120 and 16 (7 columns = 936 px) or 100 and 20 (7 = 820). Gap 0.13 to 0.2 of the cell |
| Things at once | up to 25 of many kinds; a heap of one kind may have 35; a picture of only 1 to 4 every five seconds. A thought with four things is a film with four things, drawn large |
| Largest thing | 5 to 7 columns; at least four times the area of the smallest |
| Middle | y 820 for a lay that is read; it may run down to 1850, but words stay in y 270 to 1300 |
| Key words | a row of 1 cell is about 165 px type; bare words with `sizes()` 200 to 260 px |
| Print on things | 44 px and up; two sizes at most, 2 to 1 or more |
| Contrast | words 4.5 to 1; body colours beside the ground clearly lighter or darker, paper on cream needs the shadow |

## Motion

- `slide`: 14 frames, fast at once and evenly braked, stops dead, is turned square in the last third. `place`: 14 to 18, carried in and put down. `drop`: 8 to 9. Leaving: 9 to 12, faster than coming.
- Newcomers follow each other by 2 to 5 frames; a heap by 2; precious things by 6 to 8. Make the last one late: 10 frames of nothing, then it comes.
- The others make room **before** the new thing arrives (5 frames, `room`) or when it touches them (`push`).
- A knock: the push 9 to 11 frames, then at least 10 of nothing. Putting it right takes 11 and is not commented on.
- Rest: 24 frames after each full lay, silent words 10 plus 6 per word. No breathing, no drift; a table does not move.
- Camera: 3 to 5 moves a film, 22 to 30 frames, `glide`; close to one thing 1.3 to 1.6. A new place is a camera move across a wall or along the table, not a cut.
- Ten seconds hold: one lay, one event, one answer, about 12 words; the last information stands for a third of it (`--scene` checks that).
- The very end is not dead: one small act in the last 40 frames (a press, a nudge, a last thing put straight).

## From a line of copy to a picture

1. Write a list of the things the sentence is about, as somebody would put them on a table. Cross out all that need explaining.
2. For each line stop at the first that works: **(a)** the *order* says it (alone, equal, too many, out of line, a gap that waits); **(b)** the *hand* says it (put down carefully, swept away, straightened); **(c)** a thing *carries the word* and what happens to the thing happens to the word; **(d)** the next thing is laid beside it.
3. Give abstract things a name plate, once and early: a sign "yourbrand.com" is a domain from then on.
4. Plant a small action early and break it late: 264 puts an envelope straight in its first ten frames; in the last second somebody touches one and leaves it crooked.

| Line | Bad | Good |
|---|---|---|
| "Everything, sent to everyone." | a counter and paper planes | one envelope lies there like an exhibit; 23 more land on it and on its label |
| "It all went to spam." | a red warning sign | a folder comes up from below, the heap goes in, last of all its own label |
| "One is enough." | the word One, big | the full lay goes, thing by thing; the gap round the last one is the picture |
| "Kept safe." | a shield | a pane of glass is laid over the plate, nothing else changes |
| "Now it's your turn." | an arrow on a button | the sign "Please, no touching." turns over: "Please touch." |

## Devices

Use each once. The signature needs one of the first six.

| Device | Says | Frames | Kit |
|---|---|---|---|
| Put straight | somebody cares | 11 | move `rot` to 0 after a crooked start |
| Make room | one more, still in order | 14 to 20 | `insert`, act `how: "push"` or `slide` |
| Knock | that was one too many | 11, then 20 rest | `jolt` as the next lay |
| Label goes last | the name of the mistake | 13 each, step 1 | `stack` and `row` in one `both`, `order: [...]` |
| Touched by the camera | we were too curious | 24 in, 9, 20 back | `lens` with zoom, move `rot`, lens back |
| Sign turns over | the opposite, same place | 14 | `back` and move `turn: 1` |
| Heap | too much | step 2, 45 in all | `heap`, `how: "drop"` |
| Late one | still not finished | 9 after 10 of rest | a second `heap` of one, act of its own |
| Swept clean | start again | 24 to 28 | `sweeps`, `tool` |
| Pushed together | crowded, under pressure | 20 | sweep with `to`; things push each other |
| Swallowed | gone, put away | 13 each | back piece, `stack`, front piece in this order |
| Solved again | the same things, better | 16 to 20 | two `pack` with other `seed` or `cols` |
| Letters out of things | what it is all for | 18, step 1, stands 40 | `spell`, one to four letters |
| Cards fall flat | one after the other | 9, step 3 to 4 | `how: "stand"`, then the same lay `how: "fall"` |
| Sticker off | the old claim goes | 16 pull, 14 away | `sticker`, move `peel: 1`, then `x`, `y` |
| Glass on top | protected | 17 | `pane` with `over: true` |
| Next room | another way of doing it | 28 to 30 | `rooms`, `lens`, act `cut` when out of sight |
| The gap waits | something is missing | 20 to 40 | `without("full", ["key"])` |
| One is followed | its way through | 26 each | lens `follow: "key"` |
| What is left behind | something was here, it will be back | 30 of nothing else | `ring` under `glass`, a sweep whose `ids` leave the ring out |
| They come back | sent, and refused | step 1.2 | first `out: "up"`, then the same things in a `heap`, some with a word on them |
| Words between things | the plan speaks | step 1.4 | one `map` in which words and things share the rows |
| Something louder on top | interrupted | 8 to 16 | one large thing, `over: true`, straight while all else is crooked |
| Wing by wing | it is being built | step 5 | `how: "place"`, one act a group |

Taken by the example films, do not repeat as a signature: a museum with labels, a folder that swallows a heap with its label on top, a knocked exhibit, walls laid round it, a sign that turns to "Please touch." (264); a tea ring that keeps the place, a phone on the mess, a ruler that sweeps the desk (265). Taken palettes: periwinkle, cream, navy, chartreuse (264); mint leaf, dark green, pale mint, tea (265); pale blue, brick, mustard (starter). From the references, never rebuild: pink things round one letter; discs that meet as a greeting; an orange sticker with a camera on cream.

## Six structures

1. **Two rooms.** Heap, wall, order, the one piece that counts (264).
2. **One thing too many.** A full, perfect lay; one more is pushed in; it still works; one more; it does not.
3. **Down to one.** Everything is there. Each sentence takes a part away. The last thing carries the name.
4. **What is in it.** A closed box or folder; the things come out one by one and lie down in the order they are needed.
5. **Same things, four times.** One set of things, laid again for each sentence: by size, by colour, as a word, as a tool.
6. **The missing piece.** A gap stands from the first frame. Everything tries it. At the end the right one slides in.

## Colour, type, sound

- Ground first, a strong flat tone or a warm pale one with a name; then paper, one deep and one pale tone of a second hue, ink as a very dark tone. **One colour is kept back** and appears once, on the thing that matters.
- One face a film, all three with a width axis so that words can fill their cells: `mona` (sure, modern), `archivo` (robust, wide and narrow), `encode` (friendly). Weight 700 to 800, small print 500 to 550. Another one: `tools/type_outlines.py` with `--wdth` and `addFace("name", json)`, licence into `studio/public/fonts`.
- Every landing makes its own small sound of its material (paper, wood, metal, china, soft, stone), on its frame, on the next note of `tune`; the check writes them, and those of `sweeps` and `peel`. Add by hand only what is special: `slide`, `thud`, `rim`, `click`, `air`, and the sound of your moves. `quiet: true` on an act or thing silences it. More names: head of `tools/flow_sound.py`.
- Bed `db` -37 to -40 under a voice, away before the joke; without a voice -48, and let the landings carry the rhythm: `step` 4 to 8, a motif of three things that returns, a rest of 20 before the turn.

## Voice

Put a track with word times into `studio/public/vo/<id>/` (`vo.wav`, `words.json`: a list of `{ "text", "start", "end", "line" }` in seconds). To cut one from recorded tracks write `reels/<id>/voice-cut.json` and run `tools/voice_lines.py reels/<id>/voice-cut.json --out studio/public/vo/<id>`; `tools/voice_onsets.py studio/public/vo/<id>` gives the word starts in frames from the waveform. To voice the examples again: put the tracks named in their `voice-cut.json` into `studio/public/vo/` and run the same line. Without a voice leave `--voice` out.

## Steps

1. The list of things, the sentence each one says. Voice cut, word starts; all frames into `T` in `film.ts`.
2. `new_reel.py`, things, lays as letter pictures, `lay_check`. The lays alone must tell the story as stills. Then acts, then moves, camera, sounds.
3. Four stills at full size: first, turn, signature, end. Would you hang them up?
4. Draft, sheet of 6 frames a second; a fresh critic with stills and the rules above. Expect two or three rounds.
5. Final, checks on the finished file, both copies.

Honest times on 4 cores without a graphics card: check under 1 s, 12 stills 10 s, a draft of 28 s film 15 s, final with both copies one to two minutes. A film is mostly thinking about things and frames.

## Commands

```bash
cd A1/motion-laid-out         # from the root of the repository
(cd studio && bun install)
python3 -m venv .venv && .venv/bin/pip install -q numpy scipy pillow opencv-python-headless fonttools brotli uharfbuzz
export REMOTION_BROWSER=$(ls -d /opt/pw-browsers/chromium-*/chrome-linux*/chrome 2>/dev/null | head -1)   # again in every new shell; empty: Remotion fetches its own

# every thing, three pages
(cd studio && SCALE=0.8 node stills.mjs src/v4/kits/laid-out/gallery.ts LaidOutGallery /tmp/g 0,1,2)
# new film; id: number, english or hinglish, a slug
.venv/bin/python tools/new_reel.py --from laid-out --id <NN>-english-<slug> --comp <Comp>
cd studio
bunx tsc -p . && bun ../tools/lay_check.ts src/v4/reel<NN>/film.ts              # gaps, overlaps, fit of words, when each word can be read; writes reels/<id>/film.json with the landing sounds
SCALE=0.5 node stills.mjs src/v4/reel<NN>/entry.ts <Comp> /tmp/s 0,30,60,90
cd ..
.venv/bin/python tools/flow_check.py reels/<id>/film.json [film.mp4] [--scene]      # reading time, digits, safe area, ending; --scene for ten seconds or less
.venv/bin/python tools/flow_sound.py reels/<id>/film.json --out out/v4/<NN>_mix.wav [--voice studio/public/vo/<id>/vo.wav]
tools/flow_render.sh src/v4/reel<NN>/entry.ts <Comp> <frames> <NN> <file name> draft        # out/v4/<NN>_draft.mp4, half size, with the mix if it was made before
tools/flow_render.sh src/v4/reel<NN>/entry.ts <Comp> <frames> <NN> <file name>              # out/v4/final/, with sound, two copies
# frames a browser drew wrong: compares two renders of the same sources, draft and final (dropouts.py below)
# after a change of sound only: the same line with `encode` at the end
.venv/bin/python tools/flashes.py out/v4/<NN>_draft.mp4
.venv/bin/python tools/dropouts.py out/v4/<NN>_draft.mp4 out/v4/<NN>_final.mp4
ffmpeg -i out/v4/<NN>_draft.mp4 -ss 0 -t 14 -vf "fps=6,scale=140:-1,tile=14x6:padding=4" -frames:v 1 /tmp/sheet.jpg
```
Exit code 1 of a check means a line that starts with FAULT. NOTE lines are for you to weigh.

## `film.ts`

```ts
export const film: Film = {
  id: "90-english-tea", frames: 300, rest_from: 220,          // rest_from: frame of the last information
  look: { ground: "#B9C7D6", ink: "#2A2E45", paper: "#F7F3E8", a: "#B94A33", b: "#E3B23C", c: "#5B7C99", font: "encode", wght: 750 },
  grid: { cell: 120, gap: 16, y: 820 },                        // for all lays, and every lay takes them too; x 540, y 820 is the middle; `top` instead of `y` for the upper edge
  things: { title: { word: "Tea" }, cup: { kind: "cup", mark: "a" }, sign: { kind: "sign", say: "At four", body: "ink", color: "paper" } },
  lays: { full: map(["TTT..", "cc...", "ccsss"], { T: "title", c: "cup", s: "sign" }), few: without("full", ["cup"]) },
  acts: [{ at: 0, lay: "few", how: "cut" }, { at: 8, lay: "full", how: "place", from: "left" }],
  moves: [{ at: 60, id: "cup", rot: 8, x: 20, len: 9 }], sweeps: [], lens: [{ at: 90, v: [540, 700, 1.4], len: 26 }],
  tune: ["D3", "A3", "F3", "C4"], bed: [{ from: 0, to: 300, chord: ["D2", "A2", "F3"], db: -38, fade: 30 }], sounds: [{ f: 60, s: "rim", db: -18 }],
};
```
- **things**: `kind` or `word`. Colours are names of `look` or hex: `body`, `mark` (second colour), `dark`, `color` (of the text). Size: `span: [cols, rows]`, or `size: [w, h]` in px, or left out: its cells in the first grid lay that holds it, else the kind's own span. `say`: a text with `\n`, or lines `[{ t, size, wght, color, align }]`; without `size` it is as large as the thing allows, so give signs that belong together the same `size`. `say: block(["Free mein", "start karo."], 804, { font: "archivo", wght: 780 })` gives lines of one width. Several lines stand left, on sticker, seal and tile in the middle. `z` order of drawing (later in `things` is higher), `over: true` may lie on others, `back: { kind, say, body }`, `set: true` not checked for reading, `last` frame of the last spoken word.
- **A word** fills its cells exactly or the check says which numbers of cells it can fill. `align: "l"` lets it be shorter. Several words in one size: `const [the, wing] = sizes(["The", "wing"], 880, { font: "mona", wght: 750 })`, then `size: the`, laid with `row([...], { down: true, edge: "start", gap: 40 })`. **A headline over a grid**: `head: row(["title"], { top: 290 })`, `body: map([...], { ... }, { top: 290 + height + 16 })`, `all: both("head", "body")`; the height is `sizes(...)[0][1]`. Words that stand one under the other always come from one `sizes()`: cells of the same height give "Bread" and "flour" different type sizes, because letters reach up and down differently.
- **acts**: `at`, `lay`, `how`; `step` frames between things, `len`, `order` (`"given" "near" "far" "left" "right" "up" "down" "random"` or a list of ids), `origin: [x, y]` for near and far, `from` and `out` (`"left" "right" "up" "down"`, per thing `from: { cup: "left" }`; left out: the free, shortest way), `room`, `tilt`, `but: { cup: "drop" }` another way for one thing. The kit lets a thing with `by: "salt"` come with that one, from the same side. A thing that is not in the lay leaves. The same lay again puts everything straight.
- **moves** say how far a thing stands from its place in the lay, not how far it goes from where it is: `rot: 8`, later `rot: 0` puts it straight. They stay until the next act of that thing.  `x y rot s lift flat turn peel`, `len`, `curve`, `back: true` there and back, `id` one or a list with `step`. Curves: `stop` `glide` (nine tenths of the way after half its length, so the next thing may start then) `soft` `hand` (slow at both ends) `fall` (ends at full speed: a bump) `lift` `cut`.
- **sweeps**: `{ at, len: 26, dir: "right", tool: "edge" }`; `tool` is a long thing, for example `edge: { kind: "bar", size: [110, 2100], body: "ink", over: true }`; `to: 700` stops there; `ids` only these; `chain: false` for a heap.
- **lens**: `{ at, v: [x, y, zoom], len }`; the point stands at 540, 820 of the picture. `follow: "cup"`: x, y are then added to the place of the thing: `v: [0, 0, 1.4]` has it at 540, 820, `v: [0, 200, 1.4]` 280 px higher.
- **rooms**: `[{ box: [x, y, w, h], ground: "#EFE7D3" }]`; put the lays of the second room at `x: 1940` and move the lens there. `grounds: [["#EFE7D3", 300]]` changes the ground at once, for a hard cut.

| Lay | One line of use |
|---|---|
| `map` | `map(["TTTT", "eekk"], { T: "title", e: "env", k: "key" }, { y: 800 })`: one sign is one cell, `.` empty |
| `pack` | `pack(["cup", "key", "pen"], { cols: 7, seed: 2 })`: solved without holes if it can be |
| `insert` | `insert("full", "cup", { col: 1, row: 4, hold: ["title"] })`: others make room, as few as possible move, those in `hold` never |
| `without` | `without("full", ["cup"])`; `{ close: true }` packs the rest again |
| `row` | `row(["cup", "key"], { y: 900 })`, `down: true`, `edge: "start" "middle" "end"` |
| `heap` | `heap(ids, { w: 1000, h: 1700, y: 900, seed: 4, turn: 34 })` |
| `stack` | `stack(ids, { x: 540, y: 1400, off: 6 })` |
| `jolt` | `jolt("full", [330, 900], { power: 170, turn: 34, keep: ["title"] })` |
| `spell` | `spell("OK", ids, { w: 800 })`: things of 1 by n become strokes, 1 by 1 fill the rest; the error says how many are missing |
| `nudge` | `nudge("mess", { cup: { x: -120, y: 80, rot: 12 } })`: one thing put elsewhere by hand, and it stays there |
| `both`, `shifted` | `both("a", "b")`; `shifted("a", 1400, 0)` |

**Kinds** (columns by rows): envelope 2x1, front 2x1, opened 2x2, letter 2x3, card 2x1, postcard 3x2, stamp 1x1, parcel 2x2, sign 4x1, tag 2x1, ticket 3x1, sticker 2x2, seal 2x2, folderback 4x3, folder 3x2, invoice 1x2, bill 3x2, mailer 3x2 (an envelope with room for a word), book 2x3, notebook 2x2, pencil 1x4, pen 1x3, brush 1x4, ruler 1x5, eraser 1x1, scissors 2x3, clip 1x2, pin 1x1, tape 2x2, battery 1x2, key 1x2, lock 2x2, coin 1x1, button 1x1, glasses 3x1, shirt 3x3, hat 3x3, sandals 2x3, umbrella 1x5, camera 3x2, comb 3x1, matchbox 2x1, match 1x2, spool 1x2, cup 2x2, glass 2x2, ring 2x2 (what a cup leaves), plate 3x3, spoon 1x3, biscuit 1x1, leaf 1x2, bell 2x2, record 3x3, magnet 2x2, laptop 4x3, phone 3x5, bulb 2x3, cable 2x2, switch 1x2, pane 4x3, frame 3x3, tile 1x1, dot 1x1, bar 1x3. Any `span` of a like shape works. `ring` and `glass` belong together, same span. Print goes on card, sign, tag, ticket, sticker, seal, tile, folder, book, bill, mailer, laptop and phone (on a screen the print stands on `mark` or a darker body). Laid across (4x1 for a pencil) a thing is turned; those with print are drawn anew.

**A new thing**, before `film` in `film.ts` (`addThing rr disc hole poly seg`, like all else, come from `"../kits/laid-out"`):
```ts
addThing("bone", { span: [3, 1], mat: "wood", draw: (w, h) => ({ sil: disc(h * 0.28, h * 0.28, h * 0.28) + disc(h * 0.28, h * 0.72, h * 0.28) + disc(w - h * 0.28, h * 0.28, h * 0.28) + disc(w - h * 0.28, h * 0.72, h * 0.28) + rr(h * 0.3, h * 0.3, w - h * 0.6, h * 0.4, 0), parts: [{ d: rr(h * 0.5, h * 0.42, w - h, h * 0.07, 9), f: "hi" }] }) });
```
Recipe: the silhouette first, from `rr(x, y, w, h, radius)`, `disc(cx, cy, r)`, `hole(cx, cy, r)` (after a form in the same path), `poly([x, y], [x, y], ...)` closed, `seg(...)` the same open, for lines; it must touch all four sides. Then one inner form in `lo` or `hi`, one in `mark`, one small one in `dark`. More than five parts is too much. Roles: `body lo hi mark marklo dark paper paperlo ground`; or hex; `s` and `sw` for a line. `print: [x, y, w, h]` beside `parts` is where `say` stands, `on: "mark"` the colour it stands on. Hold it beside three others of the gallery: same weight? `mat` is its sound: paper, wood, metal, china, soft, stone.

`index.tsx` is one line, `<Table film={film} f={useCurrentFrame()} />`. Own drawings in world px: `<Table film={film} f={f} layers={[{ over: "cup", node: <circle cx={540} cy={820} r={20} /> }]} />`, also `under`, `hide={["cup"]}`, children on top. `poseOf(film, "cup", f)` gives place, angle and height.

## Checks and traps

- "does not fit its place": one thing has two sizes in two lays. Same number of cells everywhere.
- "almost straight": under 1.2 degrees looks like a mistake. Square it or mean it.
- "slide through each other": weigh it. A few frames are not seen; else `how: "place"`, or another `from`.
- **A form instead of a table:** rows of the same width with centred text look like a web page. Break them with things of other sizes.
- **Too even.** Lays that all come at one beat are a slide show: one fast, one slow, one late.
- **Nothing in the lower third.** The lay may be 10 rows high; words in the upper seven, things below.
- **A new scene that crosses the old one**: let the camera walk on, and cut the old lay away when it is out of sight (`how: "cut"`, 30 frames after the lens starts).
- A thing moved or left behind out of sight is still in its lay and comes back with the camera or the next act: let it go while the camera stands, in an act of its own. After a `peel`, the next lay is one without the sticker.
- One short word alone on the last line of a headline: break the lines yourself, by sense.
- Paper on a pale ground vanishes: ground at least 6 percent darker than `paper`, `shadow: 0.22`.
- **Two words side by side** with one gap between them read as one word: a thing between them, or two rows. A word that takes the place of another comes 8 frames after the old one has left.
- **Too much at the end.** Name, offer, address and a joke do not fit into one picture. Let one leave before the next comes: at most four pieces stand in the last second.
- Two lays or two things with one name: the later one wins without a word, `bunx tsc -p .` in `studio/` finds it.
- Digits are refused by `flow_check`: write numbers as words.

## Other subjects

- **A clockmaker, "Nothing left over."** A watch is not drawn: springs, screws, a glass lie in rows; each sentence takes some away; one screw stays. "Hm." It is put into the drawer. Bottle grey, brass, bone; `archivo`.
- **A school kitchen, "Today: soup."** Spoons, plates, carrots of our own; a hundred hands are three spoons more each time (`insert`). At the end the plates stand in one row, empty. Tomato, oat, leaf; `encode`.
- **A travel bag, "You will not need it."** Everything for a journey, perfectly laid; a sticker "Just in case" on half of it, pulled off one by one; what stays fits under one word. Sky, sand, coral; `mona`.

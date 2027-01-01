---
name: motion-letter-tiles
description: Make a brand film (1080x1920, 30 fps, 18 to 28 s, or one scene of ten seconds) in Remotion in which one small set of letter tiles makes every word. Square tiles seen straight from above slide, swap, hop, drop out, turn over and close up with a knock, and the same letters say one thing and then another (HERE and THERE, LATE and TEA, STEAM and MATES). With a solver that finds each letter its way, a search for words that share letters in English and Hinglish, and a check that reads every rest. Use for letter tiles, anagram, word puzzle look, same letters new word, letters rearrange, tile typography, word blocks, hidden word, spelling animation, "one letter changes everything", with a voice or without.
---

# motion-letter-tiles

> This folder is complete: `studio/` and `tools/` beside this file hold everything the skill calls, and every path below starts here. The spoken takes of the example films are not in it (see Voice); their cut lists, word times, notes, sheets and code are.

Examples: `reels/286-english-letter-tiles` (HELLO? NOT HERE, and one tile makes THERE of it), `reels/287-hinglish-letter-tiles` (the O of ERROR is the O of OK; EK, one domain, carries everything; E and R change places and it is REPLY). Starter: `studio/src/v4/starter-letter-tiles/` (a tea room, 19 s). Every way and turn on one sheet: `gallery.ts` (Commands).

## When to use, and when not

- Yes: a thought that turns on one letter; the same thing said again and again; something missing, one too many, in the wrong place; order and disorder; a name that was there all the time.
- No: guessing a word or colours that say right and wrong (`motion-word-guess`), a grid of clues (`motion-crossword`), flaps that change in place (`motion-split-flap`), letters that change their form (`motion-living-type`), things laid in order (`motion-laid-out`), a text edited on a screen (`motion-live-edit`).
- Test: take the tiles into your hand. Can you lay the whole film on a table with one set, without cheating? Then it belongs here.

## The look, as rules

1. **One set, known by heart.** 8 to 20 tiles in the whole film. A letter that is needed again is the same tile again. What drops out stays lying there and comes back later: that is where the wit is.
2. **Seen straight from above.** No perspective, no wood, no points on the tiles, no board, no rack: nothing that looks like a known game.
3. **One ground, one tile colour, one ink.** The accent look (ink and tile changed about) belongs to what makes the difference, 1 to 5 tiles, never to decoration.
4. **The shadow is a hair when a tile lies and grows only when it is lifted.** Nothing floats, nothing glows.
5. **The grid is law.** Everything stands on a cell. Only waste lies crooked, and only in the lower third.
6. **A rest is a word.** Whenever the tiles lie still, what stands there can be read and is spelled right. Halves of words pass in movement.
7. Plain lines (no tiles) are for the quiet second voice: who is speaking, from where, the offer. One at a time.

| Thing | Value |
|---|---|
| Tile | `step` 188: five in a row fill the reading zone at zoom 1, six at 0.83, four at 1.25, seven at 0.71. More than seven: break over rows with "/" |
| Letter | height of a capital 0.56 of the tile (`look.letter`), heavy weight, set by its real outline |
| Gap, radius | 7 px and 0.085 of the tile; leave them |
| Rows in a picture | 1 to 3, all starting at the same left edge; 4 only for the name |
| Plain line | `size` 56 to 64, 44 at least on the screen after zoom; one row under the tiles; 21 letters of 60 fill five tiles |
| Reading zone | x 70 to 1010, y 270 to 1300. Optical middle 820, where the camera puts its point (`y`) |
| Waste | rows 5 to 6.5 from the first row, turned 5 to 15 degrees, two thirds of a tile apart |
| Contrast | tile to ground 1.35 to 1 at least, letter to tile 4.5, plain line to ground 3, under 60 px 4.5 |

## Motion

- **Few at a time.** The eye follows four or five tiles that go different ways. A word that moves as one block counts as one (`gap: 0`).
- Slide 8 to 12 frames, tiles 2 to 4 apart; a hop over others 12 to 16; round a corner 12 to 18. Leave out `len` and the kit takes it from the distance.
- A tile that lands beside others: `curve: "hit"`. It speeds up, knocks, the row gives way a few px and stands. Once or twice a film for weight, and always for the tile that decides.
- Out of the picture 12 to 14 frames, `fall` is taken by itself. What is sent leaves as a block, `gap: 0`.
- **The walk:** the deciding tile moves one cell at a time, 9 frames a step, 7 frames between. Everybody sees what is coming, and that is the pleasure.
- Turning over: 12 to 14 frames a tile, 2 apart, row after row 5 frames later. At most twice in a film, the second time for the name.
- Rest: 10 frames plus 6 a word; the word of the joke 40 to 50. After "sent": 40 frames of empty ground.
- Camera: still most of the time. It goes back when somebody is alone (0.83 to 0.66, 46 frames, `hand`), comes nearer when it is settled. Never while tiles are changing places.
- First frame: tiles are already coming (`at: -12`). Last second: one small act with a tile the viewer had forgotten; something must move in the last 20 frames, if nothing else a camera that comes 4 percent nearer over the whole rest (`curve: "even"`), or the check says the end is frozen.
- **Ten seconds** hold one set of 5 to 8 tiles, three words, one turn; the last word stands for a third of it.

## From a line of copy to a picture

1. Write the key word of each line in capitals. Run `tools/word_pairs.py` on each: what is one tile away, what is hidden inside, what are the same letters?
2. Look for **the pair that is the argument**: the wrong word and the right one share nearly all tiles. Build the film round it. HERE and THERE: one tile in front. LATE and TEA: the L must go.
3. Look upwards: rows read as one sentence. HELLO? over NOT over HERE is an answer. HEY! over HELLO over THERE is one too.
4. For each other line ask, and stop at the first that works: **(a)** one tile comes, goes or changes place; **(b)** the word itself does what the line says (leaves, falls apart, comes back, is pushed); **(c)** the place on the ground says it; **(d)** a plain line says it. Else leave the line to the voice.
5. Look for one tile that belongs to two words of the story (the O of ERROR and OK): stronger than any new word.
6. Count the letters of the name. Which earlier picture has the same number in the same rows? It turns over into the name.

| Line | Bad | Good |
|---|---|---|
| "Shorter." | a shorter word comes in | the second row of the message drops out and lies there |
| "A better subject." | a new text | the ! is knocked out by a ? |
| "It was never meant for this." | a cross over the word | two tiles from outside and one from the waste: NOT, above HERE |
| "Give it its own." | tiles fly about | N and O leave, T takes the accent colour and walks out of the picture to a ground of its own; the camera goes with it |
| "We are late, but tea helps." | LATE fades, TEA fades in | L falls out of LATE, T and E change places |
| The name | letters arrive one by one | the block everybody has read turns over, two blank tiles are too many and slide off |

## Devices

Use each once, the ones from "One tile walks out" on only once in a film and as its signature. Word names and tile names are yours.

| Device | Says | Frames | Kit |
|---|---|---|---|
| Comes up letter by letter | somebody begins to speak | 22 | `spell: "HELLO", place: [0, 1], from: "below", gap: 2, len: 16` |
| Sent | out into the world | 13 | `out: "message", to: "above", gap: 0` |
| Falls back | nobody wanted it | 12 | the same `spell` with the same `id`, `from: "above", gap: 0, curve: "hit"` |
| Drops out and lies there | less, given up | 13 | `lie: ["T", "H2"], spots: [[-0.1, 5.2, -11], [1.1, 5.8, 7]], curve: "fall"` |
| Comes out of the waste | we had it all along | 13, 5 apart | `spell: "HERE", use: ["H2", "E2", "R", "E3"], gap: 5` |
| Knocked out | no, this one | 10 | `lie: "!"` 6 frames before `spell: "HELLO?", from: "right", curve: "hit"` |
| One tile, two words | the cure is part of the fault | 10 | `move: "O", by: [0, 1]` out of ERROR beside a waiting K, `press: ["O", "K"]`, back with `curve: "hit"` |
| The load | everything on two tiles | 30 | rows laid one on the other, the widest on top, over a word of two |
| One each | a place for everyone | 48 | `spell: "A L A G"`, then M A I L one tile at a time above them |
| Two change places | think again | 14 | `swap: ["T", "E"]` (one goes round above, one below) |
| Same letters, new word | the same, understood | 24 to 30 | `spell: "MATES", gap: 5` after `STEAM` |
| Hops over the row | in a hurry, skips the queue | 12 to 16 | `move: "T", to: [3, 1], way: "hop"` |
| Makes room | there is something between | 12 | `move: "ask", by: [0, -1]`, then `spell: "NOT"` in the free row |
| Row closes up | it holds | 8 | `move: "ask", by: [0, 1], curve: "hit"` |
| Refuses | not with me | 9 | `knock: "S", dir: "left"`, twice, 12 frames apart, nothing else moves |
| Pressed | yes, do it; or: a load on it | 5 | `press: ["O", "K"]` |
| Lifted and put back | look at this one | 14 | `lift: "E", until: frame` |
| Blank tiles build | steps, wall, gate, table | 20 | `set: "... _*9"`, `spell: "_ _ _/_ _ _", from: "below", gap: 1` |
| Long word breaks over rows | too much for one line | 24 | `spell: "TOO/MUCH"` |
| Letters only, on arcs | light, a thought | 24 to 40 | `look.tile: "none"`, `spell` with `way: "arc", gap: 0, len: 30` |
| Left alone | nobody answers | 46 | camera back to 0.66 round one small row |
| Missing tile comes home | late, but here | 18 | `turn` to "_EAF_", blank ones `out`, then `spell: "LEAF", curve: "hit"` |
| One tile walks out to another place | this changes everything | 8, then 30 | `move` by one cell, then `move` to a cell far away while the camera goes with it; `fields` gives the place its ground |
| The others follow and run up against it | now it is complete | 20 | `move: ["H2", "E2", "R", "E3"], to: [-8, 2], curve: "hit"` |
| Walks round a corner | nearly there | 15 | `move: "T", path: [[-0.35, 1], [-0.35, 2], [0, 2]], curve: "hit"` |
| Block turns over | it was the name | 30 | one `turn` a row, 5 frames apart, `into: "MAIL"`, `into: ".CO__"` |
| Two too many have the last word | and on it goes | 17 | blank tiles `lie` straight in the lower third, `turn: ["R", "E3"], into: "HI", id: "hi", set: true` 64 frames before the end, `out` in the last 20 |
| Answer comes with the question | it got through | 13 | in a look of its own, hung at the other edge: `spell: " HEY/HELLO", id: "reply", from: "above", gap: 0, curve: "hit"` |

Taken by the example films, do not repeat as a signature: HELLO? NOT HERE, a T that leaves for another ground and makes THERE of HERE, HEY! HELLO THERE that turns over into the name, two spare tiles that say HI (286); an O that falls out of ERROR to make OK, OK turned to EK, ERROR turned to REPLY, MAIL letter by letter over ALAG, K that steps under .CO (287); the late L that comes home to LEAF (starter). Taken palettes: dusty rose, deep rose, ivory, oxblood (286); off white, cobalt, yellow (287); sage, cream, orange (starter). From the references, never rebuild: tiles with points on a grey table in perspective; wooden tiles laid by a hand.

## Six structures

1. **One tile short.** A word stands, wrong; all the film looks for the one tile that makes it right (286).
2. **Same letters.** Three or four words out of five tiles, each the next step of a story; the last is the name or its promise (starter).
3. **Peeling.** A long word loses a tile with every line until the smallest true word is left. START, STAR, TAR, AT.
4. **Two rows argue.** The upper row asks, the lower answers, with each other's tiles.
5. **The waste.** Everything thrown out lies below; in the end the good word is made of it.
6. **It was there.** The first picture and the last are the same block of cells, turned over.

## Colour, type, sound

- Ground: a middle tone with a name (dusty rose, sage, slate blue, straw, clay), so that light tiles lift off it; dark tiles on a light ground work too. Ink: the darkest tone of the ground's own hue, not black. `accent` is the ink as tile, or one strong colour from the far side.
- Faces: `hanken` (plain, open), `gothic` (narrow, dry), `funnel` (wide, friendly), `parkin` (round, soft). Look at each word at full size: I and ! stand alone on their tiles and that is right; W and M are the widest, the check says when they are too wide.
- Sound: every contact makes its own from the movement (`tile`, `knock`, `turn`, `slide`) in the notes of `key`, place from left to right; `quiet: true` on an event mutes it. Add only what is no contact: `pluck` or `glass` when it is settled, `deep` under the one big knock. Others: `tap click tick key thud pop air drag draw stretch rim tom hat sheet crease land pat stamp tear ink dot lift swish`. Bed -38 to -42, out for the empty ground after "sent" (`fall: 6`), another chord after the turn. Without a voice: put the landings on a pulse of 15 frames, the walk is the bar before the turn.

## Voice

Put a track with word times into `studio/public/vo/<id>/` (`vo.wav`, `words.json`: a list of `{ "text", "start", "end", "line" }` in seconds). To cut one from recorded tracks write `reels/<id>/voice-cut.json` and run `tools/voice_lines.py reels/<id>/voice-cut.json --out studio/public/vo/<id>`; `"tempo": 1.05` gains a second in 24. `tools/voice_onsets.py studio/public/vo/<id>` gives the word starts in frames from the waveform. To voice the examples again: put the tracks named in their `voice-cut.json` into `studio/public/vo/` and run the same line. Without a voice leave `--voice` out. A word must stand when it is heard: start its tiles 8 to 10 frames before.

## Steps

1. Words: `word_pairs.py` until the pair is found, then lay the film with paper squares. Voice cut, word starts; all frames into `T` in `film.ts`.
2. `new_reel.py`, set and events, `tiles_check.ts` until what stands is what you meant. Twelve stills, small. Then camera, lines, sounds.
3. Four stills at half size or larger: first second, turn, signature, end. Would you hang them up?
4. Draft, sheet of 6 frames a second, every change of places frame by frame; a fresh critic with stills and the rules above.
5. Final, checks on the finished file, both copies.

Honest times on 4 cores without a graphics card: check 1 s, 20 small stills 5 s, a draft of 28 s film 25 s, final with both copies 2 minutes. A film one to two hours, most of it the words.

## Commands

```bash
cd A1/motion-letter-tiles        # from the root of the repository
(cd studio && bun install)
python3 -m venv .venv && .venv/bin/pip install -q numpy scipy pillow opencv-python-headless fonttools uharfbuzz brotli
export REMOTION_BROWSER=$(ls -d /opt/pw-browsers/chromium-*/chrome-linux*/chrome 2>/dev/null | head -1)   # again in every new shell; empty: Remotion fetches its own

.venv/bin/python tools/word_pairs.py LATE HERE              # one tile more, less, changed; same letters; hidden inside. --lang hinglish or english
.venv/bin/python tools/word_pairs.py --set MAILINFRA        # every word in a set; --phrase MAILINFRA uses it up; --chain LATE MATES finds a way; --moves LATE TEA says who jumps
# every way, turn and face on one sheet
(cd studio && SCALE=0.4 node stills.mjs src/v4/kits/letter-tiles/gallery.ts LetterTilesGallery /tmp/g 20,48,54,60,110,116,160,200,206,250)
# new film: a copy of the starter; <NN> is a number of two or three digits, the same everywhere
.venv/bin/python tools/new_reel.py --from letter-tiles --id <NN>-english-<slug> --comp <Comp>
cd studio
bun ../tools/tiles_check.ts src/v4/reel<NN>/film.ts           # what stands when, spelling against reads, tiles in one another, size; writes reels/<id>/film.json with all contact sounds
SCALE=0.3 node stills.mjs src/v4/reel<NN>/entry.ts <Comp> /tmp/s 0,30,60,90
cd ..
.venv/bin/python tools/flow_check.py reels/<id>/film.json [film.mp4] [--scene]      # reading time, digits, safe area, ending; --scene for ten seconds or less
.venv/bin/python tools/flow_sound.py reels/<id>/film.json --out out/v4/<NN>_mix.wav [--voice studio/public/vo/<id>/vo.wav]
tools/flow_render.sh src/v4/reel<NN>/entry.ts <Comp> <frames> <NN> <file name> draft        # out/v4/<NN>_draft.mp4, half size, no sound
tools/flow_render.sh src/v4/reel<NN>/entry.ts <Comp> <frames> <NN> <file name>              # out/v4/final/, with sound, two copies; needs the mix
# after a change of sound only: the same line with `encode` at the end
.venv/bin/python tools/flashes.py out/v4/<NN>_draft.mp4
.venv/bin/python tools/dropouts.py out/v4/<NN>_draft.mp4 out/v4/<NN>_final.mp4
ffmpeg -i out/v4/<NN>_draft.mp4 -vf "fps=6,scale=130:-1,tile=17x10" -frames:v 1 /tmp/sheet.jpg     # the whole film; ten seconds: tile=17x4
```
Exit code 1 of a check means a line that starts with FAULT. Stills are `f0030.jpg`; with `FORMAT=png` png. Of the two finals the plain one is for keeping, `-drive` is kept under 6.6 MB for sending (for a short scene the plain one is often smaller, then send that). A new face: `.venv/bin/python tools/type_outlines.py studio/public/fonts/<file>.woff2 --tile wght=800 --text wght=600 --out studio/src/v4/kits/letter-tiles/<name>.json`, then one line in `faces.ts`.

## How the kit thinks: `film.ts`

```ts
export const film: Film = {
  id: "300-english-my-film", frames: 560,
  look: { ground: "#B9CDBE", tile: "#FBF6E9", ink: "#26352D", accent: "#D9622B", accentInk: "#FFF6E6", face: "funnel", step: 188 },
  set: "LATE SM _*9",                       // every tile of the film; _ is blank, _*9 nine of them
  accent: ["L"],                            // these wear the accent look from the start
  events: [
    { at: -6, spell: "LATE", place: [0, 0], from: "below", gap: 4 },
    { at: 44, lie: "L", spots: [[3, 4, 14]], curve: "fall", len: 16 },
    { at: 74, spell: "TEA", place: [0.5, 0], gap: 4 },
  ],
  lines: [{ at: 96, out: 130, text: "is never too late", place: [1.5, 1], align: "c", size: 62 }],
  camera: [{ at: 0, on: [1.5, 0], zoom: 1.2 }, { at: 124, on: [1.5, 0], zoom: 1, len: 24 }],
  reads: ["LATE", "TEA"],                   // what must be found standing, in order; rows that stand together are one entry: "HELLO? NOT HERE"; a word that only travels counts once
  rest_from: 480,                           // frame of the last news, a plain line counts too: 75 frames before the end at least, with --scene a third of it
  key: ["D4", "F#4", "A4"],                 // notes of the contacts, by column from left to right
  bed: [{ from: 0, to: 560, chord: ["D3", "A3", "F#4"], db: -42, fade: 30 }], sounds: [{ f: 462, s: "pluck", note: "D4", db: -24 }],
};
```
**Grid**: `[column, row]`, rows go down, halves are allowed. **Names**: a tile is its letter, the second of a kind `L2`, the third `L3`, in the order of `set`; `_`, `_2` are blank. A word is its text or its `id`. Wherever tiles are named you may write a word (`"TEA"`), a tile (`"L"`), a letter of a word (`"TEA.1"` the first) or a list. A name of one letter is always the tile.

Every event has `at`; those that bring tiles to a place (spell, move, swap, out, lie, turn) take `len`, `gap` (frames between tiles), `order` ("left" "right" "middle" "near" "far" or a list of tiles), `curve` (`even glide soft hand hit fall cut`), `quiet`, `spell` and `turn` also `set: true` (not checked for size and place).

- **spell**: text; "/" next row, " " empty cell. `place` cell of the first letter, `align` "l" "c" "r" for rows of unequal length. `from` "left" "right" "above" "below": where tiles come in that are not on the ground. `use: ["O2"]` picks by hand; else the nearest. A word gives its letters away only when it was spelled last and the new one is laid on one of its rows, or when you name it with `of: "ERROR"`; words elsewhere keep theirs; the `id` of an earlier word brings the same tiles back. `rest: "below"` sends the tiles of the last word that are not needed out of the picture (default they stay). `of` names which word that is.
- **way** (spell, move, lie, swap): "auto" takes the cheapest way on which nobody runs through anybody; "slide" straight, "round" one row above, "under" one below, "hop" lifted over all, "arc" a wide bow.
- **move**: `by: [1, 0]`, or `to: [3, 1]` (place of its first tile), or `path: [[c, r], ...]` for one tile. `rot` degrees: `rot: 0` stands a lying tile up.
- **swap**: `["T", "E"]`. **out**: `to` an edge. **lie**: `spots: [[c, r, degrees], ...]`, one a tile.
- **turn**: `into` letters in reading order, "_" blank; `axis` "x" (over its upper edge) or "y"; `look: "accent"` puts on another look; `id`.
- **knock**: `dir`, `far` in cells (0.1). **lift**: `until`, `high` (1), `gap`. **press**: pushed into the ground until `until` (5 frames), `deep` (0.7). **tint**: `look`, without turning.
- **fields**: another ground for another place: `fields: [{ cols: [-60, -2.4], color: "#A3525A" }]` (also `rows`; in cells, a tile reaches half a cell to each side of its number). The camera travels over the border; lines there take their own `ink`.
- **looks**: more colours: `look.looks: { night: { tile: "#1B2A4A", ink: "#FFFFFF" } }`, then `look: "night"` or at the start `paint: { T: "night" }`.
- **lines**: `place` a cell (moves with the camera; the text begins at the edge of that tile) or `x, y` in px; `how` "set" letter by letter, "rise" from its base line, "cut"; `ink`; `last` frame of the last spoken word; `hold: true` keeps its size while the camera zooms; `set: true` not checked.
- **lines, becomes**: `becomes: [{ at: 600, text: "from its own domain" }]` changes only the words that differ.
- **camera**: `on` cell point at the middle, `zoom`, `y` where on the screen (820), `len`, `curve`. The first key at 0. To travel with a tile give both the same `at`, `len` and `curve: "glide"`.

Parts for own scenes: `<TilesFilm film={film} f={f}>` draws all, its children lie above; `<Tiles film={film} f={f} only={["T"]} />` some tiles; `<Tile film={film} ch="A" x={540} y={820} size={300} tile="#FFFFFF" ink="#222222" />` one; `<PlainLine film={film} line={film.lines![0]!} f={f} />`; `at(film, "T", f)` gives its `x, y, size`; `toScreen(film, f, 2, 1)` a cell in px.

## Checks and traps

- The list "what stands, whenever everything lies still" is the film as a reader gets it. Read it aloud.
- **"lie in one another"**: give `gap` more frames, `way: "hop"`, or let the one that is in the way start first (`order`). A tile that waits still fills its cell.
- **It lands later than it should**: "auto" lets a tile wait until its way is free; the check lists who waits how long. Take `way: "hop"` and it goes at once.
- **Everybody waits twenty frames**: the event that clears a row must lie before the one that fills it.
- **Blank tiles say nothing by themselves**: give a block a letter as soon as it stands for something.
- **The wrong L went**: two of a kind. Name them with `use`, or give the word its old `id`.
- **A spelling by accident**: T left of HERE with a cell between reads "T HERE". Good when you want it, check it when not.
- **Lines under tiles**: a line stands one row under the last row, and tiles may pass over it, never rest on it. The check finds it.
- **Waste runs off the edge** when the camera comes nearer later: look at the last zoom too.
- **Everything at the same size for twenty seconds**: the camera must breathe once, and one picture must be one single row.
- Row 1 first, not row 0, when something will be put on top of it later.
- Digits: none; write numbers as words. Marks such as ! and ? are tiles of their own and the best actors of all.

## Other subjects

- **A bakery that opens early, "EARLY".** Straw, cream, brown. EARLY stands. The Y drops out, the R jumps to the front: REAL. Plain line: "bread, before seven". The Y lies in the waste until the last second and comes home: R back, Y at the end, EARLY.
- **A hearing aid maker, "LISTEN".** Slate blue, white, one coral. SILENT stands. Nothing for forty frames. The same six tiles, slowly, one after the other: LISTEN. Plain line: the name. Everybody knows the pair; the rest of forty frames is the idea.
- **A bicycle repair shop, "BRAKE".** Clay, bone, green. BREAK: the E hops over A and K to the end: BRAKE. It is knocked twice and holds. "We fix the small difference."

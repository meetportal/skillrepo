---
name: motion-plain-list
description: Make a brand film (1080x1920, 30 fps, 18 to 28 s) in Remotion in which one short list is the whole picture and what happens to its rows is the drama. Large rows with hanging rings, boxes or dashes are added, ticked, struck, refused, moved to the front, pushed down, renamed, postponed, folded into one or left open; a row grows to fill the frame, a ring opens into the next ground. Use for checklist animation, to-do list, plan, packing list, rules, manifesto, agenda, priorities, steps, before and after, "plan A plan B", reorder, tick off, cross out, kinetic typography with a list, with a voice or with sound only.
---

# motion-plain-list

> This folder is complete: `studio/` and `tools/` beside this file hold everything the skill calls, and every path below starts here. The spoken takes of the example films are not in it (see Voice); their cut lists, word times, notes, sheets and code are.

Examples: `reels/304-english-plain-list` (the row that jumps to first place in Plan A is pushed down to the very end by Plan B, and stays there until the last second), `reels/305-hinglish-plain-list` (the heaviest row wants to be first and falls; the rows above it get a little heavier every day, then it is simply the next one). Starters without voice: `studio/src/v4/starter-plain-list/` (packing light, 18 s) and `studio/src/v4/starter-plain-list-short/` (a garden in March, ten seconds). Kit: `studio/src/v4/kits/plain-list/`; **every event with one line of use: `gallery-sheet.tsx`** in it, drawn by `gallery.ts` (Commands).

## When to use, and when not

- Yes: a plan, rules, priorities, a habit, an argument in points, a promise kept item by item; anything where **first, last, missing, struck or still open** is the message.
- No: a page of running text (`motion-long-page`), words edited with a cursor (`motion-live-edit`), values compared (`motion-plain-chart`), columns or grids of text (`motion-laid-out`), ranks with tiers.
- Test: shuffle the rows. If the film says the same, it is not a list film. Find the row whose place matters, or choose another skill.

## The look, as rules

1. **One flat ground, one face, one ink, one accent.** The accent belongs to what is decided: ticks, lines through, one word. A second ground comes once, out of a ring.
2. **Two sizes in a list**: header 1.5 to 1.7 times the rows. Posters are the third. Nothing else is set.
3. **Marks hang.** All rows start on one edge, the mark stands left of it; the header starts on the left edge of the marks (`indent: -1`).
4. **No app, window, card, paper, shadow, cursor, icon, digit.** No full stops after rows.
5. **Two to five words a row, one to three are better.** A row is a name of a thing or an order, not a sentence.
6. **Nothing fades in.** Words rise out of their own line, rows come from below, fall, or are pushed.

| Thing | Value |
|---|---|
| Rows | `size` 120 with five rows; 138 with four; 150 with three; 170 with one or two. Never under 100 in the main list |
| Header | as row with `mark: "none", indent: -1`, 1.69 times the rows |
| Poster | 190 to 430, one to three lines, `lines: ["Plan", "B"]` |
| Left edge | x = 100 + 0.9 times the size: the marks then start at 100 |
| First base line | y = 278 + 0.7 times the header size. Last row that has to be read: base line 1280 at most |
| `lead` | 1.34. From one row to the next it is `lead` times the mean of the two sizes: header 203 above rows of 120 gives 216 px. 1.5 for two or three rows; 1.25 is the tightest. Two lists need the same distance between them: work it out, the check only says when they touch |
| Width | "One at a time" is 6.0 times the size in Instrument 680: 13 letters are the limit at 124. The check says what does not fit |
| Safe area | all that has to be read: x 70 to 1010, y 270 to 1300. Both checks insist; `set: true` on a row or aside that is only part of a crowd or a wink |
| Aside | `size` 0.38 to 0.62: a part of the size of *its own* row; under a header 0.25. Never under 44 px |
| Lower third | no row to be read, but use it: a row that was sent away stands there, things fall through it |

## Motion

- **One event at a time, and a row must have been read before something happens to it**: 3 frames and 3 a word at the least. The rest after it is the joke.
- Add 12, tick 9, strike 8, reorder 22 to 26 (`10 + 3` a passed row is the minimum, the check insists), poster 16 to 20, flood 18 to 20, place 14 to 22.
- **Who passes whom**: the mover lies in front on a plate of ground, so letters never mix, and swings out to the right (`{ at, move: "a", after: "head", swing: 0.34 }`, in parts of its size; 3 and more goes visibly round a short word); each other row makes way when the mover reaches it, never all at once. Move one row at a time.
- A new row **pushes** those below it with a little weight (`knock`). Say "one place down" by that and not by a move.
- Rows ticked `every: 0` are one act; `every: 12` is a count; ticks spaced with the voice are work.
- Nothing wobbles. Only `refuse` shakes, once.
- Rhythm: runs of 4 to 6 quick events, then one row alone for 60 frames or more. First frame: something already half drawn (`at: -4`). Last second: one small act.
- **Ten seconds** hold one list of three or four rows, one change of order and one answer; the last information stands for a third of it.

## From a line of copy to a picture

1. Write the sentence as a list of its parts, by hand. Strike what is only decoration.
2. For each line ask, and stop at the first that works: **(a)** does the *place* of a row say it (first, last, above)? **(b)** does its *mark* (ticked, open, refused)? **(c)** does one *word* change in a row that stays? **(d)** does a row *go* (fall, struck, missing)? **(e)** only then add a row that says it.
3. Look for **one row that is in the first list and in the last**. Its way through the list is the story. Plant it in the first five seconds.
4. Say once what the list is: header or goal row.

| Line | Bad | Good |
|---|---|---|
| "Everyone at once." | rows fly in from all sides | four ticks land in one frame, after a silence |
| "And it went wrong." | the list turns red and shakes | "Alarms" is added as the last point of the plan, and ticked |
| "Sleep comes first." | the word sleep glows | "Sleep" stood last; it goes up past all others, they make way |
| "We are not there yet." | a progress bar | one ring stays open and the film ends |
| "We do the whole job." | a row of icons | the four ticked rows fold into the name |
| "You forgot something." | a question mark | an empty row: only its ring, the rest dimmed, for a second |

## Devices

Use each once. The signature needs one of the first six.

| Device | Says | Frames | Kit |
|---|---|---|---|
| Queue jumper | vanity, priority | 22 to 26 | `{ at, move: "main", after: "head" }` |
| Pushed down, row by row | not you, not now | 12 each | `{ at, add: "new", before: "main" }`, again and again |
| All at once | careless, or done | 7 | `{ at, tick: ["a", "b", "c"], every: 0 }` |
| The flaw as a point of the plan | dry joke | 10, 16 later the tick | `add` with `last: true`, then `tick` |
| The goal of frame one is ticked last | promise kept | 10, flood 5 later | a list of its own with one row, `place` it out and back |
| Left open | it is up to you, not yet | 0 | no event; everything else is ticked |
| Refused | no entry | 19 | `refuse: "a"`, `hold: 5` lets the tick stand a moment before it is taken back |
| Empty row | suspense | 40 to 60 | `hole`, `only`, then `rename` fills it |
| One word changes | same plan, new mind | 12 | `{ at, rename: "head", say: "Plan B" }` rolls only what differs |
| Ending is added | the address | 10 | `rename: "head", say: "Brand\|.co"`: the bar cuts a word in two without a gap |
| Struck row by row | no, no, no | 3 to 5 apart | `strike: [...]`, `every: 3` |
| Forgiven | back in the game | 9 | `unstrike`, `untick` |
| Ticked and through | done and forgotten | 16 | `tick: "a", thru: true` |
| Somebody tries to lift it | too heavy | 12, hold 10, falls in 5 | `heave: "a", by: 5, hold: 11`; `jolt: ["head"], by: 0.3` lets the others hop when something lands |
| Weight is the weight of the type | it gets harder, or easier | with the adds | each row its own `size` and `wght` from 430 to 900, face `golos` |
| Lets go | dropped | 22 | `drop`; `keep: true` leaves the hole |
| Postponed | later, left alone | 16 | `gap: "a", by: 1` or `move: "a", to: "car"`, a second list |
| Row becomes a poster | this is it | 16 to 20 | `grow` with `lines`, then `back` |
| Folded into one | all included | 16 | `fold: [...], into: "head"`, back with `open` |
| Belongs to it | a detail of | 12 | `indent: ["b", "c"], by: 1` |
| Only this one | look | 6 | `only`, `dim`, `light` |
| The dot goes down the list | now this one | 12 | `mark: "a"`, `mark: "b"`, `unmark: true` |
| Ring opens into the ground | the answer | 18 to 20 | `flood: "#1B2C8F", from: "goal", ink, dim, accent` |
| Waiting, and let in one by one | patience, order | 15 each | a second list low in the frame, `move` with `to` |
| A crowd in one frame | everyone at once | 1, rest 14, fall 13 | `add: [six rows], from: "cut", every: 0`, rows with `set: true`, then `drop` |
| Cut to black and back | alarm, then as if nothing had been | 20 | `flood` without `from`, a row added `from: "cut"` and grown with `len: 1, curve: "cut"`, both undone in one frame |
| Read down | the list was a sentence | 30 | `sentence: ["a:0", "b:0"], x, y, size, lines: [1, 1]` |
| The list gets smaller as it fills | it is getting crowded | 14 | `place` with a smaller `size` at each `add` |
| Longer than the frame | endless | 40 to 90 | rows below 1920, then `place` with `y` far up, `curve: "hand"` |
| Small words | a wink | 10 | `aside: "a", say, under: true`; `hush` takes them away |

Taken by the example films, do not repeat as a signature: a main row that jumps the queue and ends parked at the bottom, "Alarms" ticked as a point of the plan, three that wait below and are let in, a ring that floods blue, a poster whose words are pushed out by the name (304); a heavy row that falls and leaves its ring hanging, a ring that shrinks to the first day, rows that grow heavier like a stair (305). Taken palettes: pale apricot, black, deep blue (304); pale sea, ink, hot coral (305); sage, bottle green, burnt orange (starter). From the references, never rebuild: turquoise ticks on a white card, names on black with a picture beside them, "we believe" on alternating cards.

## Six structures

1. **Two plans.** The same header twice; the first list is struck, the second differs by its order (304).
2. **The forgotten row.** All is ticked, one ring has no words. What was it? (starter)
3. **First things last.** A long list; one row climbs from the bottom to the top, one place with every scene.
4. **The list that shrinks.** Seven rows, each scene one goes. The last is the brand, or the point.
5. **The open ring.** Everything is ticked quickly; one row refuses, twice. The product is why it works the third time.
6. **Read it down.** Five innocent rows; at the end their first words are the sentence that was meant.

## Colour, type, sound

- Ground: a light tone with a name (apricot, sage, sea, oat) or one deep one. Ink near black with the hue of the ground. `dim` is the ground gone 35 percent to the ink, 2 to 3 to 1: gone back, not gone. Accent 4.5 to 1 on the ground. After a flood give `ink`, `dim` and `accent` for the new ground.
- Faces: `instrument` 400 to 700 (304: 680, `track: -0.022`), `hanken` 400 to 900 (starter), `madefor` 400 to 800, `golos` 400 to 900 (305). Another: put a variable OFL font into `studio/public/fonts`, run `.venv/bin/python tools/type_outlines.py studio/public/fonts/<font>.ttf --wght 400 800 --out studio/src/v4/kits/plain-list/<name>.json` (needs `pip install fonttools brotli uharfbuzz`), then `addFace("name", json)` at the top of `film.ts`. A face for lists has even, open small letters; its t, y and g show on every row.
- Look at each row at full size. `track` is in parts of the size; -0.01 to -0.025 for 120 and more.
- Sound: **every event brings its own, on its contact**: ticks are plucks that climb `film.scale` one note a tick, a strike is a falling tone, a mover lands with a tom. `snd: false` silences one, `snd: { s: "tap", note: "D4", db: -24 }` replaces it. `sounds: [{ f, s, note, db }]` adds your own and replaces an automatic one within 2 frames. Names: `tap click tick key thud deep pluck glass pop air drag draw stretch rim tom hat stamp land pat`. Bed -36 to -39, none during the silence before the turn. Without a voice let adds fall on a pulse of 14 or 15 frames.

## Voice

Put a track with word times into `studio/public/vo/<id>/` (`vo.wav`, `words.json`: a list of `{ "text", "start", "end", "line" }` in seconds). To cut one from recorded tracks write `reels/<id>/voice-cut.json` and run `tools/voice_lines.py reels/<id>/voice-cut.json --out studio/public/vo/<id>`; `"tempo": 1.05` gains a second in 24. `tools/voice_onsets.py studio/public/vo/<id>` gives the word starts in frames. Start an `add` or `rename` 2 frames before its word. To voice an example again put the track named in its `voice-cut.json` into `studio/public/vo/` and run the same line. Without a voice leave `--voice` out.

## Steps

1. The list on paper, the row whose place matters, the signature, what stays open. Voice cut, word starts.
2. `new_reel.py`, rows and events, `list_check`. Write the words into `reels/<id>/script.json` for whoever comes after you; no tool reads it. Read its first table aloud: that is the film as a reader gets it.
3. Twelve stills at quarter size on one sheet; then four at full size: first frame, turn, signature, end.
4. Draft, sheet of 6 frames a second, every reorder frame by frame; a fresh critic with stills and the rules above. Two or three rounds.
5. Final, checks on the finished file, both copies.

Honest times on 4 cores without a graphics card: check 1 s, 12 stills 10 s, a draft of 28 s film 30 s, final with both copies 2 to 3 minutes. A film one to two hours, most of it the list on paper.

## Commands

```bash
cd A1/motion-plain-list        # into this folder, wherever it lies
(cd studio && bun install)
python3 -m venv .venv && .venv/bin/pip install -q numpy scipy pillow opencv-python-headless
export REMOTION_BROWSER=$(ls -d /opt/pw-browsers/chromium-*/chrome-linux*/chrome 2>/dev/null | head -1)   # again in every new shell; empty: Remotion fetches its own

# every event at work (46) and what it leaves behind (90)
(cd studio && SCALE=0.9 node stills.mjs src/v4/kits/plain-list/gallery.ts PlainListGallery /tmp/g 46,90)
# new film: a copy of a starter, plain-list (560 frames) or plain-list-short (300); <NN> is a number of two or three digits, the same everywhere
.venv/bin/python tools/new_reel.py --from plain-list --id <NN>-english-<slug> --comp <Comp>
cd studio
bun ../tools/list_check.ts src/v4/reel<NN>/film.ts           # plays the list; writes reels/<id>/film.json
SCALE=0.25 node stills.mjs src/v4/reel<NN>/entry.ts <Comp> /tmp/s 0,30,60,90
cd ..
.venv/bin/python tools/flow_check.py reels/<id>/film.json [film.mp4] [--scene]      # reading time, digits, safe area, ending; --scene for ten seconds or less
.venv/bin/python tools/flow_sound.py reels/<id>/film.json --out out/v4/<NN>_mix.wav [--voice studio/public/vo/<id>/vo.wav]
tools/flow_render.sh src/v4/reel<NN>/entry.ts <Comp> <frames> <NN> <file name> draft        # out/v4/<NN>_draft.mp4, half size, and <NN>_draft-sound.mp4 when the mix is there
tools/flow_render.sh src/v4/reel<NN>/entry.ts <Comp> <frames> <NN> <file name>              # out/v4/final/, with sound, two copies
# after a change of sound only: the same line with `encode` at the end. Copies under -14.5 LUFS: LIMIT=0.82 before the command (limiter, 0.64 without)
.venv/bin/python tools/flashes.py out/v4/<NN>_draft.mp4
.venv/bin/python tools/dropouts.py out/v4/<NN>_draft.mp4 out/v4/<NN>_final.mp4      # after the final only
ffmpeg -i out/v4/<NN>_draft.mp4 -vf "fps=6,scale=130:-1,tile=21x8" -frames:v 1 /tmp/sheet.jpg
```
Exit code 1 of a check means a line that starts with FAULT; a NOTE is a question to you. The remark about a memory flag of `stills.mjs` means nothing. Stills are `f0030.jpg`; with `FORMAT=png` png. Of the two finals the plain one is for keeping, `-drive` the smaller one for sending.

## How the kit thinks: `film.ts`

```ts
export const film: Film = {
  id: "300-english-my-film", frames: 560, rest_from: 470,     // rest_from: frame of the last information
  look: { ground: "#CFE0C3", ink: "#14231A", dim: "#7F957C", accent: "#C2410C", font: "hanken", wght: 760, track: -0.012, mark: "ring" },
  lists: [{ id: "bag", x: 220, y: 480, size: 124, lead: 1.34, rows: ["head", "book"] }],     // x: left edge of the words, y: base line of the first row; rows: what stands at frame 0
  rows: [{ id: "head", say: "Pack light", mark: "none", size: 150 }, { id: "book", say: "One book" }, { id: "coat", say: "The big coat" }],     // every row of the film, also those that come later
  events: [{ at: 20, add: "coat" }, { at: 60, tick: "book" }, { at: 90, strike: "coat" }],
  bed: [{ from: 0, to: 560, chord: ["G2", "D3", "B3"], db: -38 }], scale: ["D4", "G4", "B4"],
};
```
- **Every event** has `at` (may be negative), one verb, and may have `len`, `curve` (`glide soft knock leave fall hand even cut`), `snd`. Where a verb takes several rows, `every` is the frames from one to the next.
- **Places**: `first`, `last` (each `true`), `before: "id"`, `after: "id"`. A header is a row too: "to the top" is `after: "head"`.
- **Orders add up**: a row can get a new place while still on its way; nothing jumps.
- **rows**: `mark` ring, box, dash, bar, dot, none; `size` px while the list has its first size, later it scales with the list; `indent`, `tint`, `wght`, `lines: ["Pay only", "when it works"]` for a row of two lines.
- **add**: `to: "list"` (default the first list), `from` line (default), below, above, right, left, cut; `beats: [frame, ...]` one a word. A row that fell can be added again, clean.
- **grow**: a poster of the row as it is; to change the words as well, `rename` with `lines` 8 frames later. `x, y, size` of the poster (y: first base line), `lines`, `bare: true` without its mark, `over: true` with the mark above the words, so that they can take the whole width, `rest: "stay"` leaves the other rows where they are. End it with `back`, or let the film end on it. A poster may be sent on with a second `grow`.
- **Several lists**, `rows: []` for one that is empty at first: one for what has to come back (a goal), one for what waits (`move: "a", to: "plan", before: "b"` lets it in), one for what was sent away. `place` moves a list, `curve: "cut", len: 1` unseen. `front: true` on a list: it lies before the others when they pass; only a row that moves or falls lies before it.
- **rest_from**: the frame in which the last thing to be read has *landed* (end of its `add` or `rename`), at least 75 frames before the end; in ten seconds 100.
- **drop**, several rows: the lowest lets go first, whatever the order you write.
- **Two lines become one** by `rename`: start 4 to 5 frames early and give `beats` for the new word; old and new then never share the line.
- **A ring that outlives its words**: `add` a row with `say: ""` for the ring, and keep the words in a list of their own.
- **light**: `share: 0.4` only part of the way back. Place a list together with a `back`, not before it: rows that a poster pushed away would come into the frame.
- **resize**: `"head", size: 166` one row in its list. **tint** takes `"head:1"` for one word, counted from 0; `color` on a tick or strike gives it a colour of its own. **remark**: another kind of mark.
- `import { fit, widthOf, addFace } from "../kits/plain-list"`: `fit("Mailinfra.co", 880, { font: "instrument", wght: 680, track: -0.02 })` the size at which it is 880 wide, `widthOf(text, size, style)`.

## Checks and traps

- **"the row stood only n frames"**: the joke came before the line was read. Later, not longer.
- **Two lists that cross** lie on each other for some frames: let one leave in the direction from which the other comes, or give one `front: true`.
- **"is never whole in the frame"**: the check tests every wording of a row, also the one that comes by `rename`. Give the size for the longest.
- **A list that only fills up** is a menu. After three adds something else must happen.
- **Ticks for decoration**: if all rows get one in order, leave them out and tick only the one that matters.
- **Struck text is still read.** Strike what is wrong, not what is done; done is a tick.
- **A poster whose letters touch the edge**: 860 px is the widest good poster; `fit` gives the size.
- **"the last frames are frozen"** (`flow_check` with the mp4): a tick or rename has to *begin* in the last 16 frames, or a `place` with `len: 60` over the whole rest.
- **Empty lower third**: rest the list lower when it is short (first base line near 560), park a row there, let things fall through.
- `rename` on a row that has `lines` needs `lines` again when the words change.

## Other subjects

- **A bakery, "Sold out by nine."** Oat ground, chestnut, one raspberry. Five breads; they drop out one after the other, quicker and quicker, with a hole left each time (`keep: true`). One row stays: "Tomorrow", its ring open.
- **A sleep clinic, "First."** Deep night blue, warm white. Mail, Dishes, One more episode, Sleep. Sleep is last and every new row pushes it further down, out of the frame. Silence. It climbs up past all of them; they dim as it passes.
- **A choir looks for voices, "We have everything."** Sea ground, ink, one yellow. Soprano, Alto, Tenor ticked at once. An empty ring for a second. "You". The ring refuses to be ticked by us.

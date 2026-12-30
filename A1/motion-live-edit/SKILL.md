---
name: motion-live-edit
description: Make a calm, witty brand film (1080x1920, 30 fps, 18 to 28 s) in Remotion in which a text is being worked on in front of us and the edits tell the story. What is typed, taken back, selected, replaced, moved, struck, covered, sent away or commented says more than the final line. Plain ground, one excellent text face set large, carets, selection, pointer, name flags and notes drawn by us; no window, no toolbar, no known app. A film is one data file, a first text and a list of edits, and every frame is computed from it. Use for live editing, typing and deleting, type and delete, cursor edits the word, many cursors in one text, multiplayer document, fill the blank, what stays (erasure), comment pins, highlighter in a paragraph, a sentence rewritten until it is true, with a voice or with designed sound only.
---

# motion-live-edit

> This folder is complete: `studio/` and `tools/` beside this file hold everything the skill calls, and every path below starts here. The spoken takes of the example films are not in it; their cut lists, word times, notes, sheets and code are. Other skills named in this text live in `motion-graphics/skills/` of this repository and are not needed.

Examples: `reels/256-english-live-edit` (voice; two people, two margins, one sentence), `reels/257-hinglish-live-edit` (voice; one person at night, and a world that answers). Starter: `studio/src/v4/starter-live-edit/` (an apology, 20 s). Kit: `studio/src/v4/kits/live-edit/`; every edit on one sheet with `gallery.ts` (Commands).

## When to use, and when not

- Yes: a promise that was reworded until it was honest, an apology, a contract, a menu, a motto, a farewell, a rule, two people who disagree, a mistake that stays visible, a plan at night. Anything whose story is *what somebody nearly said*.
- No: a sheet of paper marked by hand (`motion-red-pen`), a query with results (`motion-search-bar`), code in a console (`motion-terminal`), large words tugged by a design tool on gradients (`motion-gradient-flow`), letters that act by themselves (`motion-living-type`), one interface control (`motion-one-control`).
- Test: write down only the edits, without the final text. If that list is not a story, it is the wrong skill.

## The look, as rules

1. **The text is the only picture.** Ground, text, carets. No window, no paper edge, no toolbar, no file name, no icons.
2. **Every edit is a decision by somebody.** Before the first frame you know who writes: their speed, what they hesitate over, what they are ashamed of. Two people never type alike.
3. **An editor colour belongs to a person.** Letters arrive in it and dry to ink in 40 frames (`dry`). Nothing else is coloured.
4. **One thing at a time.** What is not meant now is `pale`; what would only disturb is `hide`. Pale is for a comparison, hide for a picture of one word.
5. **The camera goes from paragraph to word and back.** Six to ten moves. Between two rests the size of the type changes by 1.5 or more, or the camera stays.
6. **Left margin is law.** All pictures keep the same margin whatever the zoom (the camera does it). A second person may own the right margin.
7. **Like no known product.** The pointer, the flag, the handles and the note are ours; keep them.

| Thing | Value |
|---|---|
| Working text | 104 to 150 px, weight 440 to 520, `lead` 1.12 to 1.28, `track` -0.02 to 0 |
| Close-up of a word | zoom 1.7 to 2.6, so 190 to 290 px on screen; one to three words |
| Second size | 0.5 to 0.75 of the first; three sizes in a film at most |
| Rows on screen | up to three in a normal picture, eight only when two versions are compared |
| Column | `x` 90, `width` 900; the longest row about 0.9 of it; break rows by sense with `\n` |
| Notes | `noteSize` 58 to 80 px (0.5 to 0.7 of the text), one to five words |
| Colours | ground, ink, pale, one or two people. Ink on ground 7 to 1, a person on ground 3 to 1, pale 1.5 to 2.2 |
| Middle | y 800 on screen: the app covers the bottom third. What is read stands inside x 70 to 1010, y 270 to 1300 |

## Motion

- **Hands.** `quick` 1.7 frames a key, `calm` 2.7, `slow` 3.6. Words start late, commas and stops breathe, backspaces run faster than keys: `typing` does it. A thinking pause `|` (9 frames) stands *before the word that matters*, never in the middle of an easy one. A typing error `<` once in a film, by the quick hand.
- **Deleting tells more than typing.** Rest 12 to 24 frames before a word is taken back, so that we read it and see the doubt.
- **Order of an exchange:** pointer arrives (20) - selection runs over the words (8 to 20) - rest (8 to 14) - first key replaces them - rest.
- **Reflow is calm.** Letters beside a key make way in 6 frames, lines in 11 to 18. A word that changes its row fades over there, it does not fly. Look at each such place; a forced break often avoids it.
- **Rest:** typed words 8 frames plus 2 per word after the last key, words that appear at once 10 plus 6 per word, before anything touches them.
- **One thing after another:** note closes, the gap closes, the camera goes. Hide the old lines 2 to 6 frames before the camera leaves, light the new ones on the way.
- The first frame is a half written word with carets in it; a key falls before frame 6. In the last second and a half one small correction is allowed, then a clean picture for at least 30 frames in which only a caret blinks or a person leaves about 18 frames before the end: `flow_check` refuses a frozen end.
- Nothing bounces but what is thrown (`send`, `put` with `from`).

- **Ten seconds:** one person or one and a half, five to eight edits, at most two or three camera moves, no `hours`; set the text in short rows (600 to 700 px) so that the view can be near from the start. The last information stands for a third of the film (`flow_check --scene` asks for it). One word that changes one letter is enough.

## From a line of copy to a picture

1. Write the text as it should have been from the start. Then write what they typed first. The film is the way between.
2. For each line ask in this order, stop at the first that works: **(a)** a word is taken back and replaced; **(b)** a word is added in the middle and changes the sense; **(c)** something is moved, struck, covered, sent away; **(d)** somebody else comes in; **(e)** the camera shows only part of it; **(f)** a new line is typed.
3. Let the shape of the word help: Mon, Wednes, Fri share "day"; "for weeks" and "by us" share the place. The fewer letters change, the stronger.
4. Read the text aloud after every edit: `edit_check.ts` prints it. Each state must be a sentence somebody would leave standing for a second, right or wrong.
5. Read the words on screen without the voice. Who is it, what went wrong, what is it now?

| Line | Bad | Good |
|---|---|---|
| "The invoices bounce." | "Invoices bounce" typed under a red cross | "sent." flies out of the frame; the place stays empty; "bounced." comes back and knocks |
| "He searches how to get out of it." | a search field is drawn | the search is typed into the shared text, in small letters, with an error; the other one notes "Wrong window." |
| "Three days later." | a calendar, a clock | the front of the day is rewritten, "day" stays |
| "Same effort, different setup." | two columns with ticks | all goes pale but the words both sentences share; then those go pale and only the difference stands, in two colours |
| "We are sorry for any inconvenience." | crossed out in red | "any" is selected, the caret waits, "the" is typed |
| "They both agree." | two hands, a tick | two carets write one word from both ends |
| "Nobody wanted to say it." | "silence" fades in | somebody types, takes it back, types it again; the third time it stays |

## Devices

Use each once. Not two films in a row with the same three.

| Device | Says | Frames | Edit |
|---|---|---|---|
| Typed, taken back, typed better | doubt, honesty | 2 a key, rest 16, 1 a key back | `type`, `erase: "words"`, `type` |
| Selected and typed over | a decision | 20, 12, 10, 2 a key | `select`, then `type` by the same person |
| Fill the blank | one of many, choose | 14 each, rest 24 | `select` and `put`, three to five times in the same place |
| A word goes in between | one condition changes all | 2 a key | `type` with `after: "words"` |
| Words are carried | order, what comes first | 20 to 28 | `drag` with `before` |
| A line pushes the others apart | room for one more | 18, then typing | `open` with `after: "line id"` |
| Return key in the middle | now two thoughts | 18 | `split` |
| Struck and left standing | not any more, but not forgotten | 12 to 18 | `strike` |
| Marker runs over it | this, remember | 12 to 18 | `mark` |
| What stays | the true sentence was always in it | 4 a word, rest 40 | `keep: "words\|words"` |
| Lights up in reading order | listen | with the voice, `ats` | `pale: "*"`, then `light` |
| Same words, then the difference | compare | 8 each, rest 24 | `pale`, `light`, `tint` |
| Two become one | the same, agreement | 20 in, rest 10, 20 out | `meet: "Cold email", until: 609` |
| Sent away, comes back changed | rejection, answer | 13 out, 6 empty, 7 in | `send`, `put` with `from` |
| Note under the words | somebody reads along; the joke | 7 to open, rest 23 | `note`, `add` |
| Two carets in one word | agreement | 3 to 5 a key, both at once | two `type` at one place: the right half starts a frame earlier |
| Two hands, two margins | two people, two sides | - | a paragraph with `align: "r"` |
| An answer that comes back | it cannot be taken back | 6 empty, then at once | `put` by a `ghost`, after an `erase` of the same words |
| The hour changes | later; before and after | 32 to 38 | `hours` |
| Undo | he takes it back, literally | 16 | `undo: 1` |
| Full stop for an exclamation mark | character, the last word | 6, 7 | `enter`, `erase: 1`, `type: "."` |
| Close-up of the word that is changed | the time, the point | 20 in, 24 out | `view` with `when` |
| Somebody leaves | done; alone | 6 | `leave` |

Taken by the example films, do not repeat as a signature: half words on two margins, `sent.` and `bounced.`, "Wrong window.", two equal sentences that lie down on each other, the brand written by two carets, the exclamation mark taken back (256); results that are deleted and fall in again, a sentence begun by him and finished by nobody, morning as an edge, a whole plan replaced by one word (257). Taken palettes: shell pink, maroon, vermilion, bottle green (256); night brown, morning sky, marigold, coral (257); sage, forest, rust, blue (starter). From the references, never rebuild: a chosen word in a filled box on a red gradient; a white ruled card on black that is typed and emptied; one helper bubble at a small bar with cursors that bring parts; soft blots over a centred serif paragraph.

## Seven structures

1. **Until it is true.** One sentence, rewritten four to six times. The last version is shorter than the first.
2. **Two hands.** Same first words, two endings, a week of consequences, one sentence again (256).
3. **What stays.** A full, polite paragraph; everything but four words is covered; those are the message.
4. **The reader.** One writes, the other only leaves notes. The notes get shorter; the last is one word.
5. **The blank.** A line with one place that is filled again and again; in the end it stays empty, or the brand fits.
6. **The answer.** One writer and a world that replies under his text. The replies can be deleted, they return; only when a word of the text itself changes do they leave (257).
7. **The list.** Lines are opened, struck and moved; the order at the end is the story.

## Steps

1. The person or people, the first text, the last text, the edits between them on paper. Then the voice: `tools/voice_lines.py` cuts whole lines from recorded tracks, `tools/voice_onsets.py` gives word starts from the waveform. Without a voice: a pulse of 14 to 18 frames, contacts on it, and typing as the rhythm.
2. `new_reel.py` copies the starter. Fill `text` and `edits` first, no camera. Run the check, read the printed states as a story.
3. Then `view`. Then `pale` and `hide`. Four stills at full size: first frame, turn, signature, end. If you would not hang them up, start again here.
4. Draft, a sheet of 6 frames a second, every camera move and change of rows frame by frame. A fresh critic. Expect three rounds.
5. Final, both checks on the finished file, both copies.

Honest times on 4 cores without a graphics card: a check 1 s, eight stills at quarter size 8 s, a draft of 28 s film 30 s, final with both copies 2 to 3 minutes. A film 1 to 2 hours, most of it in the choice of words.

## Commands

```bash
cd A1/motion-live-edit          # from the root of the repository
(cd studio && bun install)
python3 -m venv .venv && .venv/bin/pip install -q numpy scipy pillow opencv-python-headless fonttools brotli uharfbuzz
export REMOTION_BROWSER=$(ls -d /opt/pw-browsers/chromium-*/chrome-linux*/chrome | head -1)   # your own Chrome or Chromium elsewhere; leave it out and Remotion fetches one

# every edit of the kit on one sheet
(cd studio && SCALE=1 node stills.mjs src/v4/kits/live-edit/gallery.ts LiveEditGallery /tmp/g 72)
# new film; the id is <number>-english-<slug> or <number>-hinglish-<slug>
.venv/bin/python tools/new_reel.py --from live-edit --id <NN>-english-<slug> --comp <Comp>
cd studio
bun ../tools/edit_check.ts src/v4/reel<NN>/film.ts          # the text after every edit, then notes and faults; writes reels/<id>/film.json
JOBS=4 SCALE=0.3 node stills.mjs src/v4/reel<NN>/entry.ts <Comp> /tmp/s 0,30,60,90     # /tmp/s/f0030.jpg
cd ..
# a voice: recorded tracks lie in ../../motion-graphics/studio/public/vo/<track>/ (vo.wav, words.json); the plan is described at the top of the tool
.venv/bin/python tools/voice_lines.py reels/<id>/voice-cut.json --source ../../motion-graphics/studio/public/vo --out studio/public/vo/<id>
.venv/bin/python tools/voice_onsets.py studio/public/vo/<id>
.venv/bin/python tools/flow_sound.py reels/<id>/film.json --out out/v4/<NN>_mix.wav [--voice studio/public/vo/<id>/vo.wav]
tools/flow_render.sh src/v4/reel<NN>/entry.ts <Comp> <frames> <NN> <file name> draft      # out/v4/<NN>_draft.mp4, half size, no sound
.venv/bin/python tools/flow_check.py reels/<id>/film.json out/v4/<NN>_draft.mp4 [--scene]     # --scene for ten seconds or less
.venv/bin/python tools/flashes.py out/v4/<NN>_draft.mp4
ffmpeg -i out/v4/<NN>_draft.mp4 -i out/v4/<NN>_mix.wav -c:v copy -c:a aac -shortest /tmp/draft_sound.mp4      # the draft with its sound
ffmpeg -i out/v4/<NN>_draft.mp4 -ss 0 -t 7 -vf "fps=6,scale=170:-1,tile=11x4" -frames:v 1 /tmp/sheet.jpg      # 7 seconds a sheet, then -ss 7, 14, 21; ten seconds on one: without -ss and -t, tile=12x5
setsid nohup tools/flow_render.sh src/v4/reel<NN>/entry.ts <Comp> <frames> <NN> <file name> > /tmp/render.log 2>&1 &    # out/v4/final/, with sound, two copies
.venv/bin/python tools/dropouts.py out/v4/<NN>_draft.mp4 out/v4/<NN>_final.mp4            # same sources: any frame that differs was drawn without something
```

A change of sound only: run `flow_sound.py`, then the render line with `encode` at the end. Exit code 1 of a check means a line that starts with FAULT; a NOTE is to be looked at.

## The film file

`film`: `id frames rest_from` (frame on which the last new words begin, at least 75 before the end), `look cast text edits view`, then `sounds bed fx_db bed_db`.

- `look`: `ground ink pale font size wght`, and `lead track pairs x width align gap noteSize mark sel dry`. Fonts: `newsreader` (300 to 700, elegant, has a true italic), `literata` (300 to 800, sturdy, warm), `rethink` (400 to 800, a clear sans), `bricolage` (a sans with character, good when bold and large). Colours are `#rrggbb`.
  `lead`, `gap` and `track` are shares of the type size (1.2, 0.35, -0.02); `size`, `noteSize`, `x`, `width` are pixels; `dry` is frames.
- `cast`: `{ me: { name, color, hand, flag, side, edge, note, db, on } }`. `name: ""` is a hand without a name, good for time that passes. `flag`: `"active"`, `"always"`, `"never"` or spans of frames. The flag looks for a free side itself; `side` fixes it: `"right" "over" "under" "over left" "under left"`. `edge` `"l"` or `"r"` is where the pointer comes from. `note` and `db` are pitch and level of the keys, `on` the ink on the flag. `ghost: true` writes and puts without caret and name: a machine, an answer from outside, the world; `dry` for one person, `Infinity` never dries.
- `hours`: another set of flat colours comes in behind one straight edge, for night and morning: `hours: [{ at: 540, len: 38, from: "b", ground: "#CFE4EC", ink: "#2A1812", pale: "#93A3A8", cast: { me: "#B24A08" } }]`; at most two in a film.
- `text`: the lines that stand at frame 0, `{ id, say }` with `size wght font italic align tone gap lead track width` where a line differs. `text` may be one half word.
- `edits`: `{ at, by, <one verb> }`. **Words are found as they stand on that frame**; `line: "id"` and `nth: 2` narrow the search, `"#id"` is a whole line, `\n` counts as a space.

| Verb | Example, each with `at` and `by` |
|---|---|
| `type` | `type: "late", after: "I was "`; `line: "a"` is the end of that line; without a place at the own caret, or over the own selection. In the text `<` is a backspace, `\|` a pause, `\n` a new row. `pace: 2`, `end: 90` or `words: [40, 52]` (a frame for each word) |
| `erase` | `erase: 5` from the caret, `erase: "soon."` these words; `pace` |
| `select` | `select: "any", len: 10`; the pointer arrives at `at` (it sets out 20 frames before) and steps aside below the words after it; ends with the next key, `put`, `cut` or `select: null` |
| `put` | `put: "at home"` over the selection or with a place, at once; `from: "r"` thrown in from that edge |
| `send` | `send: "sent.", len: 13`; `from: "l"` leaves to the left |
| `cut` | `cut: "Really"`: gone, with its space |
| `drag` | `drag: "never", before: "late", len: 24` |
| `open` | `open: "b", after: "a", type: "Again."`: `after` and `before` are line ids here; look of the line as in `text`; the first key falls 7 frames later |
| `split`, `join`, `drop` | `split: "b", before: "after"`; `join: "b"` to the line above; `drop: "b"` takes the whole line away. `cut` and `drop` take `crisp: true`: gone on the frame, for what a person deletes; without it the words fade, for what leaves by itself |
| `strike`, `mark` | `strike: "today", len: 14`, the pointer draws it |
| `pale`, `hide`, `light`, `tint` | `pale: "#a", len: 1`; `by` is needed only for `tint`; `"*"` is everything; `ats: [frames]` a frame for each word; `len` is the time from the first word to the last, 1 for all at once; the latest wins, so `light: "*"` also lights what was pale before: light line by line |
| `keep`, `blot` | `keep: "Sorry.\|again.", len: 34`: the rest is covered; `how: "pale"` or `"hide"` instead |
| `clear` | `clear: "words"` or `"*"` lifts strikes, marks, covers and tones |
| `note`, `add` | `note: "Busy?", on: "busy", id: "n", out: 140`; `add: "\nReally?", to: "n"`; `under: false` puts it above, where you must leave room |
| `meet` | `meet: "Tea", until: 90, len: 20`: every place where the word stands glides onto one spot; the words must be set alike; hide the rest |
| `undo` | `undo: 1`: the last edit of anybody goes back |
| `click`, `enter`, `leave`, `goto` | `click: "free"` pointer sets the caret; `enter: true, after: "free"` caret alone, also at a negative frame; `leave: true`; `goto: [700, 300], len: 20` the pointer is there at `at` (world of the text, as in `view`) and waits `len` frames |

- Any edit may have `tag: false`: the name is not shown for it, neither at the caret nor at the pointer, useful when two people write close together.
- `view`: `{ at, to, zoom, len, y, when }`. `to`: words, `"#id"`, `"all"`, or `[x, y]`, the point that comes to the middle of the screen, in the world of the text (column 90 to 990, first line at y 0, so x is 540 for the whole column). `when` is the frame on which the words are measured, needed when they are not yet there. `follow: "me"` keeps a caret in the middle. `curve: "cut"` jumps. Without `zoom` it fits.
- `sounds`: keys, clicks, notes, drops are made from the edits. Add only what is yours: `{ f: 500, s: "glass", note: "D4", db: -30 }`; names: `tap click tick key thud deep pluck glass pop air drag draw stretch rim tom hat`; `len` in frames for `air drag draw stretch`. `bed`: `[{ from: 0, to: 600, chord: ["D2", "A2", "F3"], db: -38, fade: 24 }]`. Under a voice `fx_db: 14`; `flow_sound.py` prints how far the effects lie under it, 13 to 16 dB is right.

## Your own drawing

`<LiveEdit film={film} />` draws everything. `under` and `over` add to the world of the text, `front` in screen pixels, `hide` and `move` change single letters:

```tsx
<LiveEdit film={film}
  over={({ f }) => { if (f < 160) return null; const [x0, , x1, y1] = boxOf(film, f, "late"); return <rect x={x0} y={y1 + 14} width={x1 - x0} height={6} fill="#B5410F" />; }}
  move={(id) => (id === 3 ? { dy: -20 } : undefined)} />
```

From `../kits/live-edit`: `boxOf(film, f, words)`, `letterAt(film, id, f)`, `findIds(film, f, words)`, `stateAt(film, f)`, `onScreen(film, f, box)`, `cameraAt(film, f)`, `caretAt(film, who, f)`, `measure(text, style)`, `styleIn(film)`; eases `settle glide leave reach stroke lin mix`; `tint contrast`; parts `Letters Caret Pointer Flag Note Stroke Page`. `boxOf` stops with an error on frames where the words are not there: ask for the frame first, as here. One line of type: `<Letters text="Ana" x={90} y={400} style={styleIn(film)} fill="#26313A" align="l" />`.

Another typeface: put the font and its licence into `studio/public/fonts`, run `tools/type_outlines.py`, add the file to `FACES` in `face.ts`.

## Traps

- **Empty for half a second** between two close-ups. Let the next caret be there, or key the first letter while the old word leaves.
- **Two flags at one place.** Let one person leave, or type 26 frames later: a flag stays that long.
- **A caret through a word at rest**, after a word is changed in its middle: `leave` 10 frames after the last key.
- **Back from a close-up**: `light` each line by itself while the camera returns, `pale` again what was pale.
- **Results in the colour of the writer**: give what the world says its own person, `ghost`, `dry: Infinity`, a colour of its own.
- **Too much text.** Seven rows are not read on a phone. `hide` and go near.
- **Words not found**: a stop, a comma or a backspace changed them. The error prints the text as it stands.
- **A line jumps up and down** when a word is replaced by a shorter one: use `\n`, or lines of their own.
- **A note over a line that leaves**: `out` 4 frames before the camera goes.
- **Right aligned typing** pushes the row to the left with every key: calm hand, short rows.
- Two people who type at once: only when both words can be guessed from the first letters.
- Digits are refused by the checks; write numbers as words or do without.
- A render piece can hang; `flow_render.sh` stops it and tries again. Not two renders on one machine.

## Other subjects

- **A museum label, "Not touched."** "Please do not touch." A child's hand (slow, no name) types "why" under it. The curator opens a line: "It is old." - "It is fragile." - "It remembers every hand." Everything but "Please ... every hand" is covered. Ground bone, ink umber, one person in cobalt.
- **A bakery's sign, "Sold out."** "Fresh every morning" stands; "every morning" is selected and filled with "at six", "at noon", "until it is gone". Then "Fresh" is dragged to the end. Last edit: "Sold out" loses its "Sorry,". Ground flour grey, ink rye, live plum.
- **A union and a company, "Fair."** One sentence, two margins, three nights. Each side takes back one word of the other. When both leave, one word is not struck. Ground pale slate, ink blue black, brick and pine.
- Also: a wedding speech, a resignation, terms of service made human, a poem that loses its adjectives, a birth announcement, a eulogy with one line opened late.

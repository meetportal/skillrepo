---
name: motion-letter-relay
description: Make a brand film (1080x1920, 30 fps, 18 to 28 s) in Remotion in which one round-ended stroke writes words in time. A letter leans, flows into the next letter and stands upright again; words are taken apart into strokes and regrouped into other words; parts roll, stretch and dock; very wide words come stroke by stroke. Own alphabet of strokes in three faces (round, tall, square), no font file, morph by length and bend. Use for letter morphing, kinetic typography with monoline letters, letter into letter, letters built from parts, shape to letter, a word that turns into another word, logo made of strokes, title stroke by stroke, with a voice or without.
---

# motion-letter-relay

> This folder is complete: `studio/` and `tools/` beside this file hold everything the skill calls, and every path below starts here. The spoken takes of the example films are not in it (see Voice); their cut lists, word times, notes, sheets and code are.

Examples: `reels/312-english-letter-relay` (a green stroke is the l of "filter", is looked at, and gets through; film code `studio/src/v4/reel312/film.ts`). Starter: `studio/src/v4/starter-letter-relay/` (Jump. Wait. Swim. Slowly., 18 s, every part once). Kit: `studio/src/v4/kits/letter-relay/`; every letter and many in-betweens: `gallery.ts` (Commands).

## When to use, and when not

- Yes: a thing that changes and stays itself; a word hidden in another word; a question that becomes its answer; something that gets through, is let in, is missing; short words, few of them.
- No: handwriting (`motion-ink-line`), one typeface that swells and moves (`motion-living-type`), letters as solid blocks of print (`motion-word-weight`), lines that measure a page (`motion-guide-lines`), a glowing sign (`motion-neon-sign`). Long sentences: no.
- Test: can the thought be told with one word turning into another? Then it belongs here.

## The look, as rules

1. **Strokes only.** Every picture is a few lines of one relative weight with round ends. No fill, no outline, no shadow, no texture.
2. **One actor.** One form in the accent colour goes through the whole film; everything else is ink and stands still or reacts. It is never more than one word long.
3. **Nothing appears, nothing fades.** A stroke grows from a point, comes out of another stroke, or moves in. It goes the same way.
4. **Rest upright.** A letter bends only on its way. Between two changes it stands 5 frames at least, a word 10 plus 6 per word.
5. **Traces.** More than three letters one after another are not read, unless each leaves itself standing (`leave`) or the whole word is known already.
6. Great contrast of scale: one letter as large as the frame, then a word, then a small line.

| Thing | Value |
|---|---|
| `look.weight` | share of the size: 0.13 to 0.15 normal, 0.07 elegant, 0.2 heavy; the check allows 0.04 to 0.24 |
| One letter alone | `size` 700 to 900 (height of a capital in px) |
| Key word, face `round` | 4 letters 250, 6 letters 275 if narrow (filter), 9 letters 150: use `fit(text, 920, look)` |
| The same, face `tall` | about 1.4 times as large; take it when words are longer than five letters |
| Small line | 78 to 100; never under 60 |
| Reading zone | x 70 to 1010, y 270 to 1300 with tails; base line of a centred key word 900 to 960. Single letters and long strokes may use the lower third, text may not |
| Colours | ground, ink, accent. Accent on ground at least 2.9 to 1 (large only), small text 4.5 to 1 |

## Motion

- Letter to letter: `len` 9 to 12, rest 5 to 8, `lean` 8 to 14 in the direction of travel, curve `land` (four percent too far, then home). Word to word: 14 to 20. To a shape as large as the frame: 14 to 18.
- **The eye follows 75 px a frame.** A letter that crosses the frame needs 12 frames. The check says when it is too quick.
- Strokes that come one by one: `each` 1 to 3 frames apart, `len` 7 to 10. In a clever `order` each 8 to 20 frames apart: uprights first, the stroke that makes the word last.
- `arc` 60 to 240 px for a jump. A letter that only changes needs none.
- Being looked at: neighbours `lean` 11 to 18 degrees towards it in 7 to 10 frames and hold for a second; give each a `shift` of about 1.3 px a degree outwards at size 275 or they touch.
- Refused: `refuse: 0.55` to 0.9, `len` 18 to 22; it goes, holds, is thrown back.
- Change the whole frame at most every 45 frames; runs of letters may be as quick as 12 frames each.
- First frame: a letter stands there large and leaves by frame 5. Last second: a small act, last movement ending 8 to 12 frames before the end.
- **Ten seconds** hold one turn, three words, and a third of it is rest.

## From a line of copy to a picture

1. Write the key words in capitals and in small letters, monoline, and look at the strokes. Which word holds another, or misses one stroke of it? Which single letter is already the subject (l upright and alone, o open and shut, i with its dot, m two arches)?
2. For each line stop at the first that works: **(a)** the strokes of this word are the next word; **(b)** one letter of it is the actor; **(c)** one stroke is missing, late, or refused; **(d)** the letters behave (lean, step aside, shrink); **(e)** only the word, large.
3. Look for a word with the actor already in it at the beginning **and** in the name. Plant it in the first three seconds.
4. Say it in one or two words. The voice has the sentence.

| Line | Bad | Good |
|---|---|---|
| "The filter stops you." | a stroke bumps into a wall | the stroke is the l of "filter"; the other letters lean over it |
| "Who sent this?" | a question mark pops up | "filter" is regrouped into "who", the l bends to be the "?" |
| "Take your time." | the word slowly fades in | "slow" stands without its l; the l comes, is too early, waits, comes again |
| "We listen." | an ear | "hear" and "heart": one stroke more |
| "Open late." | a clock | the o of "closed" opens to a c, its strokes go on to "open" |
| "Now with two." | 1 becomes 2 | one l splits into two, which are the sides of an "n" |

## Devices

Use each once. The signature needs one of the first six.

| Device | Says | Frames | Kit |
|---|---|---|---|
| Letter walks through a word | one thing, step by step | 15 to 20 a letter | `relay({ word, at, beat, len, leave })` |
| Word regrouped into a word | it was this all the time | 16 to 22 | a form with `to: { write: "other" }`, `each: 1` |
| One letter is the actor | here it stands among them | 14 | two forms in one place: `without: [2]` in ink, `only: [2]` in accent |
| Letters lean and look | all eyes on it | 7 to 10, hold 30 | `to: { lean: [11, 18, 0, -18], shift: [...] }` |
| A stroke is refused | not yet, not you | 18 to 22 | `refuse: 0.7` |
| The stroke that closes it | now it is a word | 10 to 14 | `without: [1]`, later a second form with `only: [1]` moves in |
| Letter in place | more and more, quickly | 12 to 16 each | `relay({ word, stay: true })` |
| One is many | the same, several times | 16 to 20 | several forms with the same first pose, each goes to its own place |
| Many are one | it comes together | 12 to 16 | several forms go to the same pose, all but one get `out` |
| Doors | shut in | 12 to 14 | two halves (`only`) with `enter: { how: "move", from: [-620, 0] }` |
| Steps aside | let through | 8 to 10 | `shift: [[-26, 0], [0, 0], [26, 0]]` with a small `lean` away |
| Flat line wakes | quiet, then a voice | 10 to 14 | `draw: bar(250)`, then a small word, then a larger one |
| Through a dot | and now something else | 18 to 22 | `via: "dot"`, or `"bar"` for a quick one |
| Dot rolls, flies, closes the ring | play, then it fits | 26 and 16 | `ride` on a `bow`, then `arc` to `bow(w, -h)` |
| The dot is the ground | all of it | 16 to 18 | `grounds: [{ at, color, x, y }]` |
| Very wide, stroke by stroke | wait for it | 90 to 150 | `spread: 860`, `enter: { each: 12, order: [...] }`, then `to: { spread: undefined }` |
| Letter runs out as a line | this carries the rest | 12 to 16 | `to: { draw: post(1180), y: 1510 }`, text hangs beside it |
| Clears its throat | warms up | 11 a step | the same word at a larger `size`: 190, 330, 800 |
| Name to address | there it is | 12 | `match: "letters"` from "Name" to "name.co" |
| Shared stroke | they belong together | 14 | two words crossing in one letter: the second `without` it |

Taken by the example films, do not repeat as a signature: a green l in "filter" that becomes "?" and "@" (312). Taken palettes: white, strong green, near black (312); pale peach, dark wine, brick (starter). From the references, never rebuild: a small white condensed capital on deep violet with an orange shadow; a white ring out of bowl and ball on bright blue.

## Six structures

1. **The one among the many.** An accent letter stands in a word of ink, is singled out, changes, is at home in the last word (312).
2. **Word ladder.** Four words, each made of the strokes of the last; the fifth is the name.
3. **One stroke short.** A word is unreadable for five seconds; the missing stroke is somewhere else in the film.
4. **Relay.** One letter at a time in one place; the letters are the initials of the steps.
5. **All at once, then one by one.** The word comes too quickly and falls into strokes; each is set again with patience.
6. **Ball and bowl.** Two parts play for the whole film and are a letter only at the end.

## Colour, type, sound

- Ground first: white, peach, sand, or one deep colour. Ink is never pure black. The accent is the actor and nothing else, not even one word of text.
- One face a film: `round` is friendly and wide, `tall` is quiet and holds long words, `square` is technical. Spacing is done by the kit; `track` opens it (units of 1/100 of the size, 4 to 12 for small lines). Look at each key word at full size.
- Small and capital letters, figures 0 to 9 and `. , : ! ? ' - / + & @ ( )`. No accents. In films of this house write numbers as words: `flow_check` refuses figures.
- Sound: a small dry note when a letter has landed (`arrivals(form)` gives the frames), higher with each letter. Names: `tap click tick key thud deep pluck glass pop air drag draw stretch rim tom hat`; `draw` and `stretch` glide from `note` to `to` in `len` frames: a stroke on its way. Level -20 is an event, -28 a detail. Bed -36 to -39, silent for the signature. Without a voice put the landings on a pulse of 15 or 20 frames, with one bar of rest before the turn.

## Voice

Put a track with word times into `studio/public/vo/<id>/` (`vo.wav`, `words.json`: a list of `{ "text", "start", "end", "line" }` in seconds). To cut one from recorded tracks write `reels/<id>/voice-cut.json` and run `.venv/bin/python tools/voice_lines.py reels/<id>/voice-cut.json --out studio/public/vo/<id>`; `.venv/bin/python tools/voice_onsets.py studio/public/vo/<id>` gives the word starts in frames. To voice the examples again: put the tracks named in their `voice-cut.json` into `studio/public/vo/` and run the same line. Without a voice leave `--voice` out. A letter or word must stand 2 to 4 frames before it is spoken.

## Steps

1. Key words in strokes on paper; the actor; where it stands in the first and in the last word. Voice cut, word starts.
2. `new_reel.py`, forms, `relay_check`, twelve stills at half size. Then the in-betweens of each big change frame by frame. Then sounds.
3. Four stills at full size. Would you hang them up?
4. Draft, sheet, a fresh critic with the stills and the rules above. Expect two or three rounds.
5. Final, checks on the finished file, both copies.

Honest times on 4 cores without a graphics card: check 1 s, 12 stills 10 s, a draft of 28 s film 30 s, final with both copies 2 to 3 minutes. A film one to two hours, most of it the words.

## Commands

```bash
cd A1/motion-letter-relay        # from the root of the repository
(cd studio && bun install)
python3 -m venv .venv && .venv/bin/pip install -q numpy scipy pillow opencv-python-headless
export REMOTION_BROWSER=$(ls -d /opt/pw-browsers/chromium-*/chrome-linux*/chrome 2>/dev/null | head -1)   # again in every new shell; empty: Remotion fetches its own

# the three faces (0, 1, 2), words (3), what turns into what, step by step (4, 5)
(cd studio && SCALE=0.75 node stills.mjs src/v4/kits/letter-relay/gallery.ts RelayGallery /tmp/g 0,1,2,3,4,5)
# new film: a copy of the starter; <NN> is a number of two or three digits, the same everywhere
.venv/bin/python tools/new_reel.py --from letter-relay --id <NN>-english-<slug> --comp <Comp>
cd studio
bun ../tools/relay_check.ts src/v4/reel<NN>/film.ts            # names, values, speed, when each word can be read; writes reels/<id>/film.json
SCALE=0.5 node stills.mjs src/v4/reel<NN>/entry.ts <Comp> /tmp/s 0,30,60,90
cd ..
.venv/bin/python tools/flow_check.py reels/<id>/film.json [film.mp4] [--scene]      # reading time, figures, safe area, ending; --scene for ten seconds or less
.venv/bin/python tools/flow_sound.py reels/<id>/film.json --out out/v4/<NN>_mix.wav [--voice studio/public/vo/<id>/vo.wav]
tools/flow_render.sh src/v4/reel<NN>/entry.ts <Comp> <frames> <NN> <file name> draft        # out/v4/<NN>_draft.mp4, half size, no sound
tools/flow_render.sh src/v4/reel<NN>/entry.ts <Comp> <frames> <NN> <file name>              # out/v4/final/, with sound, two copies
# after a change of sound only: the same line with `encode` at the end
.venv/bin/python tools/flashes.py out/v4/<NN>_draft.mp4
.venv/bin/python tools/dropouts.py out/v4/<NN>_draft.mp4 out/v4/<NN>_final.mp4              # needs both
ffmpeg -i out/v4/<NN>_draft.mp4 -ss 0 -t 7 -vf "fps=6,scale=170:-1,tile=11x4" -frames:v 1 /tmp/sheet.jpg     # seven seconds; ten: -t 10, tile=12x5
```
Exit code 1 of a check means a line that starts with FAULT. Stills are `f0030.jpg`; with `FORMAT=png` png. Of the two finals the plain one is for keeping, `-drive` the smaller one for sending.

## How the kit thinks: `film.ts`

```ts
export const film: Film = {
  id: "300-english-my-film", frames: 540, rest_from: 440,                // rest_from: frame at which the last information stands; 75 before the end at least
  look: { ground: "#FBE3D6", ink: "#3A1420", accent: "#C8371B", face: "round", weight: 0.14 },
  forms: [
    { id: "slow", at: 0, pose: { write: "slow", x: 540, y: 940, size: 300, without: [1] }, enter: { how: "grow", len: 10, each: 3 } },
    { id: "late", ink: "accent", at: 30, pose: { write: "slow", x: 540, y: 940, size: 300, only: [1] }, enter: { how: "move", from: [0, 700], len: 14 }, steps: [
      { at: 70, len: 16, to: { write: "!", x: 540, y: 1100, size: 800, only: undefined }, lean: 8 },
    ], exit: { at: 120, how: "middle", len: 8 } },
  ],
  bed: [{ from: 0, to: 540, chord: ["D3", "A3", "F#4"], db: -37, fade: 30 }], sounds: [{ f: 44, s: "tap", note: "D4", db: -23 }],
};
```
Pixels, y down. The order of the list is the order on the picture, the last lies on top.

- **Form**: `id`, `at` its first frame, `pose`, and if wanted `ink` ("ink", "accent", "pale", "ground" or "#RRGGBB"), `enter`, `steps`, `exit`, `out` (frame it is cut, for handing over to another form in the same place), `read: false` (not text, not checked).
- **Pose**: `write` with `x, y` (base line), `align` "c" (default) "l" "r", `size`; or `draw` (a shape in px, `x, y` its middle) with `s` to scale and `weight` in px (default 50). Both: `rot`, `ink`, `face`, `track`, `weight` px.
  - By place in the text, 0 first: `only: [2]`, `without: [2]` (the letter keeps its place in the word), `lean: [0, 12, 0]` degrees to the right about the foot, or one number for all; `shift: [[dx, dy], ...]` px. Places that are missing get 0.
  - `spread: 860`: middle of the first to middle of the last letter in px, all steps even.
- **Step**: `at`, `len` (16), `to`. A `to` names only what changes: `write, x, y, size, align, only, without, lean, shift, rot, ink ...` stay as they were as long as it names neither `write` nor `draw`. With a new `write` or `draw` only `x, y, size` stay, all else starts afresh.
  - `curve` (`glide`), `lean` degrees on the way, `arc` px upwards, `each` frames from stroke to stroke, `order: [2, 0, 1]` of the strokes, `via`, `refuse`, `supple` 0 to 1 (1: corners go soft on the way).
  - `leave: "ink"` lets a copy stand where it was; `leave: { ink: "pale", until: 90 }` until a frame.
  - `match: "letters"`: letter 0 becomes letter 0; or for each new stroke the number of the old one, `match: [0, 0, 1]`. Left out, the calmest pairing is found; strokes left over split out of a neighbour or merge into one.
  - `ride: { on: "bowl", stroke: 0, from: 0, to: 1, up: 64 }` instead of `to`: goes along a stroke of another form, `up` px beside it.
- **enter, exit**: `how` "grow" (from its start), "middle" (from and to its middle), "move" with `from: [dx, dy]` or `to: [dx, dy]`; `len`, `each`, `order`, `back: [1]` (these strokes from the other end), `curve`.
- **relay**: `relay({ id, word, x, y, size, at, beat: 15, len: 9, wait: { 2: 6 }, lean: 10, arc, leave, stay, via, ink, enter })` is a form; `beat` from step to step, `wait` more rest after a letter. Spread it to add more: `{ ...relay({...}), out: 92 }`.
- **Strokes of a letter** count left to right: stem first, bar of f, t, A, H and dot of i, j last. In `enter.order` they are numbered through the whole text.
- **camera**: `[{ at: 0, v: [540, 960, 1] }, { at: 40, len: 26, v: [x, y, zoom] }]`: the point in the middle of the picture. **grounds**: a circle that grows from `x, y` in `len` frames; put the ink of later forms in the colour that reads on it.
- **Curves**: `land` arrives with weight; `glide` quick start, long landing; `soft` arrives at once; `hand` rest to rest; `fall` faster and faster; `even`; `cut`.

Shapes: `bar(w)`, `post(h)` (foot at 0,0), `dot()`, `ring(rx, ry)`, `bow(w, h)` (bowl; negative h a bridge), `wave(w, h, n)`, `way([[x, y], ...], r)` (corners rounded by r), `dots(n, gap)`, `join([bar(200), 0, 0], [dot(), 0, -80])`. Helpers: `fit(text, width, look)` a size, `widthOf(text, size, look)`, `box(strokesOf(look, pose))` is `[x0, y0, x1, y1]` of what is drawn, so text can hang on a letter. `<RelayFilm film={film} f={f}>` draws all, its children lie above.

**A new letter or sign**: one line in `letters.ts`: strokes as corners `[x, y, radius]` on a height of 100, base line 0, y down; radius 0 is a sharp corner, left out it is as round as the face allows.

## Checks and traps

- The list "when each word stands and can be read" is the film as a reader gets it. Read it aloud.
- **"little in common, look at frames ..."** is a note, not a fault: look at these frames. If it is a knot for more than four, use `via: "dot"`, another `match`, fewer letters or a shorter `len`.
- **w, m, M, W, k into round letters** tangle most; l, i, o, c, r, n, u, t, e flow into nearly all.
- **A word regrouped into a longer one**: strokes split and look doubled for some frames. Keep the numbers of strokes near each other (f 2, i 2, l 1, t 2, e 1, r 2, m 3, o 1, w 1, a 2).
- **Two forms for one word** must have the same `write`, `x, y, size` and steps at the same frames, else the word falls apart. Keep the pose in a `const`.
- **Overlap fault**: with `each` a step ends at `at + len + each` times the strokes. Start the next one after that.
- **Neighbours that lean touch the actor**: `shift` them away by as much as their tops come nearer.
- **A letter extended to a line is no letter any more.** Draw it in again before the last second, or the address is not read.
- **"the last frames are frozen"**: the last small act must end 8 to 12 frames before the end, not earlier.
- **Green, yellow, orange on white** are often too pale: the check wants 2.9 to 1.

## Other subjects

- **A bakery, "Open at six."** Sand, dark brown, one butter yellow on brown ground. "flour" stands; the l is yellow. The others lean in; it lies down flat, rises as a bow, is the crust of "loaf", which has the l again.
- **A music school, "Again."** White on deep blue, `tall`. "play" comes too quickly and falls into strokes; "again" small; each stroke is set on its own note; "play" stands.
- **A lake, "Jump in."** The starter: a walker jumps through "jump", its strokes become "wait", a ball and a bowl are the o, "swim" is on the ground of its own colour.

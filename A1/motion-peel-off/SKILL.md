---
name: motion-peel-off
description: Make a brand film (1080x1920, 30 fps, 18 to 28 s) in Remotion in which flat stickers and labels are stuck on, curl at a corner, come off and uncover what is true under them. Real cylinder curl with print that bends, pale back, short shadow, print on the back, tape that takes a word along, torn rests, piles that come off as one, a whole ground that is peeled away, glue sounds made from the speed of the fold. Use for sticker, label, decal, seal, tape, peel, peel off, reveal under a label, "what is under it", claim and truth, before and after, relabel, price under the offer, with a voice or with the sound of the glue only.
---

# motion-peel-off

> This folder is complete: `studio/` and `tools/` beside this file hold everything the skill calls, and every path below starts here. The spoken takes of the example films are not in it (see Voice).

Examples: `reels/322-english-peel-off` (cheerful labels, the price under each, then the whole ground is a label too), `reels/323-hinglish-peel-off`. Starter: `studio/src/v4/starter-peel-off/` (a flat to let, 18 s). Kit: `studio/src/v4/kits/peel-off/`; every outline and every peel on one sheet: `gallery.ts` (Commands).

## When to use, and when not

- Yes: a claim and what is under it; a price that was hidden; something labelled wrongly and then properly; one word of a sentence that was pasted over; layers of older truths; a promise that holds (the same word stands under it).
- No: a sheet that is folded (`motion-one-sheet`), loose cards dealt and turned (`motion-plain-cards`), torn paper, tape and photos as a collage (`motion-paper-zine`, `motion-retro-collage`), a word changed in a line (`motion-one-slot`), a text covered by bars (`motion-what-stays`).
- Test: say what the viewer **expects** under the sticker. If you cannot, do not peel it. If he gets exactly that, change it.

## The look, as rules

1. **Flat until something lifts.** One ground, labels in two or three strong colours, a breath of sheen. Curl, back and shadow appear only where the glue has let go; they are the whole richness of the picture.
2. **Every peel uncovers a meaning.** A word, a smaller word, the same word, or a clean empty place when the emptiness is the point.
3. **The cover is larger and merrier than the truth**, or the truth larger than the cover. Never the same size, unless the joke is that they are the same.
4. **The back is pale and plain.** It is a second place for a word, once a film.
5. No hand, no finger, no texture photo, no drawn outline, no drop shadow under flat labels.
6. Labels are straight, or crooked for a reason (3 to 6 degrees) and put right later.

| Thing | Value |
|---|---|
| Key word on a label | `size` 190 to 350 (font size), margin inside the label at least 40 px |
| Truth under it | 130 to 400; the dry one may be 150 in an empty frame |
| Smallest text | 100 on a label; nothing under 44 |
| Label | 860 to 940 wide, 200 to 700 high, corner radius 40 to 60; two of a list 30 px apart |
| Round or seal | 500 to 1000 across |
| Reading zone | x 70 to 1010, y 270 to 1300, else a FAULT. Labels run to the foot of the frame, their words do not |
| At once in the picture | one thing that moves, one to three labels; a pile counts as one |

## Motion

| What | Frames |
|---|---|
| Corner lifts as a tease | 8 to 12, `to` 0.1 to 0.25, and back in 5 |
| Glue holds (`slow`) | 5 to 9 for a small joke, 18 for the big one, 0 for impatience |
| Release (`len`) | 9 to 13; whole ground 18 |
| Print on the back: fold to its stop | 14 to 18, then rest |
| Press with one stroke | 8 to 14 and 5 to 8 to fly in; slow on purpose 36 |
| Slap | 5 to 7 |
| Straighten | 9, at least 12 after it was stuck on |
| Rest of an uncovered word | 10 plus 6 per word, and the longest rest after the largest surprise |

- The peel waits for the voice: the word of the claim, a beat of nothing, then the corner. With a dry voice let the word that is uncovered speak instead of the voice.
- Slow start, sudden end. `rip` does it. An even peel looks like a screen wipe.
- Peel a wide label from `tr` or `r`, a tall one from `b`. Away from the word that must be seen first. The cover flies in the direction of the pull: not over the truth if the truth has to be read at once.
- First frame: a corner is already up (`curl` with `at: -20`). Last second: one small act, a corner that lifts and is pressed down.
- **Ten seconds** hold two peels and one thing stuck on; the last information stands for a third.

## From a line of copy to a picture

1. Write the claim on a real sticky note, the truth under it. Read both in order: is the second shorter, and does it hurt or please?
2. For each line stop at the first that works: **(a)** the label covers only the word that lies (ground: "All in", label "one domain", under it "spam."); **(b)** the truth is on the back; **(c)** nothing changes, because it was true; **(d)** the way it comes off says it (torn off without patience for "Skipped"); **(e)** it is stuck on, slowly, for a promise.
3. Put the peel that is different from all others at the turn: the back, the pile, the whole ground, the torn rest. Three equal peels in a row are a list.

| Line | Bad | Good |
|---|---|---|
| "Skipped." | a sticker "Skipped" is peeled | the label "Warm-up" is torn off on the word; under it "cold." |
| "He never saw it." | a crossed out eye | the label folds up, on its back "never saw it." |
| "We changed everything." | ten labels change | the ground they stick on comes off |
| "No small print." | a tiny text appears | the corner of "No small print" is lifted: bare ground, a long look, pressed down again |
| "Home-made." | a label with a stamp | "Home" is a sticker, crooked; under it "Factory"; it is put on again, straight |

## Devices

Each once in a film. The signature comes from the first seven.

| Device | Says | Frames | Kit |
|---|---|---|---|
| The ground is a sticker | all this was only a surface | 18 and 18 | `shape: sheet()`, everything `on` it, `rip(id, { from: "br", slow: 18, len: 18 })` |
| Truth on the back | the label itself knew it | 16, rest 30 | `back: { say, size, y, stop: 0.34, from: "b" }`, `peel(id, { from: "b", to: 0.34 })` |
| A pile in one pull | too many, all the same | 9 and 13 | `shape: pile(["a", "b"])` |
| The same word under it | it is true | 13, rest 14, back 5 | two stickers of one shape and word in one place, `curl(id, { to: 0.46 })`, `snap` |
| A torn rest stays | it will not quite go away | 10 and 12 | `tear: { at: 0.55 }`, `rip` |
| Tape takes the word along | touched, and gone | 20 | `shape: strip(700, 200), clear: 0.45, takes: "word"`, `rip` |
| Strip through the whole frame | open here | 30 to 40 | two `label(1080, 860, 0)` and between them `strip(1400, 200)`, `peel(id, { from: "l", to: "off", len: 34 })`, then `slide` both halves out |
| Only the last word is covered | the sentence lied | 15 | text on the ground, label over its end |
| Corner up, falls back | do you want to know? | 9 and 5 | `curl`, `snap` |
| Half way, stays | you have seen enough | 12 | `curl(id, { to: 0.45 })` and go on with the film |
| No patience | skipped | 9 | `rip(id, { slow: 0, len: 9, from: "r" })` |
| Laid on with one slow stroke | done with care | 36 | `press(id, { from: "t", len: 36, curve: "even" })` |
| Air pushed out | now it is right | 6 and 16 | `bubble(id, { x, y, r: 80, push, to: [500, 20] })` |
| Crooked, put right | tidy now | 9 | `rot: -6`, `straighten(id, { at })` |
| Carried away | here, nothing to hide | 31 | `carry(id, { y, from: "t" })` |
| Slapped quicker and quicker | one more, one more | gaps 10 down to 4 | `slap` for each |
| A list stuck on | each its own | every 7 | `press` for each, `from` in turn left and right |
| Clean place stays | it hung there for years | | `patch: 0.3` |
| Die cut word | a name, a badge | | `shape: cut("Word", 280, 30)` |
| Layers of one colour | older promises | 3 x 14 | three stickers in one place, each smaller |

Taken by the example films, not again as a signature: a seal "Shortcut", "All in" and "spam.", a lead on the back, dots "Hi!", "Replies" under "Replies", a label carried from over the price to below it (322). Taken palettes: apricot, ultramarine, lemon (322); pale blue, brick, amber (starter). From the reference, never rebuild: a drawn camera on an orange square label on cream.

## Six structures

1. **Label by label, then the wall** (322): three claims, three prices, the ground itself comes off, the same things labelled properly.
2. **One label, many layers.** The same place is peeled again and again; each layer is an older truth; the last is the ground.
3. **One sentence.** It stands for the whole film; stickers sit on single words; when all are off it says the opposite.
4. **It will not come off.** Tease, half, torn rest; the last rest is what the film is about.
5. **Stuck on.** Nothing is peeled until the last second; labels are laid on with care and make one picture.
6. **Two walls.** The same claims twice; the first time something else is under them, the second time the same word.

## Colour, type, sound

- Ground light and warm or one strong colour; labels in its opposite, white, and one loud small colour (lemon, coral). Ink is one of the label colours, so the whole film has four tones. The back `look.back` is a little warmer than white; if labels are white give them a back that is clearly darker, or the fold is lost.
- A heavy friendly sans with round counters; one weight. In the kit: `gabarito`, `rubik`, `onest`, `bricolage`. `track` -0.03 to -0.02.
- Sounds come by themselves from the fold: `peel` crackles by its speed, wide labels lower; `stroke`, `pat`, `slap`, `pop` at the release, `tap`, `puff`. Add only what has no contact, as `sounds: [{ f: 400, s: "deep", note: "D2", db: -24 }]`; others: `thud pluck glass tick click air`. `contacts: -4` makes all glue sounds 4 dB quieter, `false` none. Bed -42 to -50, silent for the signature. Without a voice put the releases on a pulse of 30 frames and leave one out before the turn.

## Voice

Put a track with word times into `studio/public/vo/<id>/` (`vo.wav`, `words.json`: a list of `{ "text", "start", "end", "line" }` in seconds). To cut one from recorded tracks write `reels/<id>/voice-cut.json` and run `tools/voice_lines.py reels/<id>/voice-cut.json --out studio/public/vo/<id>`; `tools/voice_onsets.py studio/public/vo/<id>` gives the word starts in frames. The examples name their tracks in their `voice-cut.json`. Without a voice leave `--voice` out.

## Steps

1. Claims and truths as two columns. Mark the peel that is different. Voice cut, word starts; all frames into `T` in `film.ts`.
2. `new_reel.py`, stickers from the lowest to the top one, moves, `peel_check`. Fifteen stills.
3. Four stills at full size: first frame, a half peel, the turn, the end.
4. Draft, a sheet of 6 frames a second, every release frame by frame; a fresh critic. Expect two or three rounds.
5. Final, checks on the finished file, both copies.

Honest times on 4 cores without a graphics card: check 3 s, 15 stills 15 s, draft of 28 s film 30 s, final with both copies 2 to 4 minutes. A film one to two hours, most of it the copy.

## Commands

```bash
cd A1/motion-peel-off        # from the root of the repository
(cd studio && bun install)
python3 -m venv .venv && .venv/bin/pip install -q numpy scipy pillow opencv-python-headless uharfbuzz fonttools brotli
export REMOTION_BROWSER=$(ls -d /opt/pw-browsers/chromium-*/chrome-linux*/chrome 2>/dev/null | head -1)   # again in every new shell; empty: Remotion fetches its own

(cd studio && SCALE=0.8 node stills.mjs src/v4/kits/peel-off/gallery.ts PeelGallery /tmp/g 40)   # all outlines and peels on one sheet
# new film: a copy of the starter; <NN> is a number of two or three digits, the same everywhere
.venv/bin/python tools/new_reel.py --from peel-off --id <NN>-english-<slug> --comp <Comp>
cd studio
bun ../tools/peel_check.ts src/v4/reel<NN>/film.ts      # names, layers, print that does not fit, when each word can be read; writes reels/<id>/film.json with the sounds
SCALE=0.5 node stills.mjs src/v4/reel<NN>/entry.ts <Comp> /tmp/s 0,30,60,90
cd ..
.venv/bin/python tools/flow_check.py reels/<id>/film.json [film.mp4] [--scene]      # reading time, digits, safe area, ending; --scene for ten seconds or less
.venv/bin/python tools/flow_sound.py reels/<id>/film.json --out out/v4/<NN>_mix.wav [--voice studio/public/vo/<id>/vo.wav]
tools/flow_render.sh src/v4/reel<NN>/entry.ts <Comp> <frames> <NN> <file name> draft        # out/v4/<NN>_draft.mp4, half size, no sound
tools/flow_render.sh src/v4/reel<NN>/entry.ts <Comp> <frames> <NN> <file name>              # out/v4/final/, with sound, two copies
# after a change of sound only: the same line with `encode` at the end
.venv/bin/python tools/flashes.py out/v4/<NN>_draft.mp4
.venv/bin/python tools/dropouts.py out/v4/<NN>_draft.mp4 out/v4/<NN>_final.mp4
ffmpeg -i out/v4/<NN>_draft.mp4 -ss 0 -t 7 -vf "fps=6,scale=170:-1,tile=11x4" -frames:v 1 /tmp/sheet.jpg     # seven seconds; ten: -t 10, tile=12x5
```
Exit code 1 of a check means a line that starts with FAULT. Stills are `f0030.jpg`; with `FORMAT=png` png. Of the two finals the plain one is for keeping, `-drive` the smaller one for sending.

## How the kit thinks: `film.ts`

```ts
import { Film, label, press, rip } from "../kits/peel-off";
export const film: Film = {
  id: "300-english-my-film", frames: 300,
  look: { ground: "#CDE3F0", ink: "#2A1A14", back: "#FFF8EA", font: "rubik", track: -0.03 },   // sheen: 0 to 1 (0.5), shadow: 0 to 1 (0.5)
  stickers: [ // the first is the lowest
    { id: "park", shape: label(800, 290, 50), color: "#DE4F2A", word: "park", size: 250, ink: "#FFF8EA", x: 510, y: 985, rot: -2 },
  ],
  texts: [{ say: "motorway", x: 130, y: 985, size: 172, align: "l", at: 14 }],     // on the ground, under every sticker
  moves: [...press("park", { at: 0, from: "l" }), ...rip("park", { at: 64, from: "tr", slow: 8 })],
  rest_from: 86,          // frame in which the last information can be read
  bed: [{ from: 0, to: 300, chord: ["D3", "A3", "F#4"], db: -44, fade: 30 }],
};
```
Picture px, y down; x and y are the middle. Everything is data; a misspelt name is an error.

- **Outlines**: `label(w, h, r)`, `dot(d)`, `strip(w, h)`, `burst(d, points, depth)`, `cut("Word", size, edge)` (prints its word itself), `form("arrow", size, edge)` (also `dot ring half quarter square triangle bar bars tick cross`), `sheet()` the frame, `pile([ids])` many as one. Own: `{ loops: [[[x, y], ...]] }` round 0,0.
- **Sticker**: `id`, `shape`, `color`, `x`, `y`, `rot`, and `word`, `size`, `ink`, `wx`, `wy` (word moved from the middle, `\n` breaks the line, always centred). Several texts or one at the left: `print: [{ say: "Warm-\nup", size: 290, align: "l", x: -415, y: 0 }, { form: "tick", size: 120, x: 300, color: "#FFFFFF" }]`, from the middle of the sticker.
  - `on: "wall"`: sticks on that sticker, bends and leaves with it. `x`, `y` stay those of the picture where the wall lies at first. Texts have `on` too.
  - `back: { say, size, x, y, ink, color, stop, from }`: read while the peel stands at `stop`, `x`, `y` as seen then, from the middle. The check says where the paper lies.
  - `tear: { at: 0.55, rough: 26 }`, `clear: 0.45` (share you see through), `takes: "<id of a text>"`, `patch: 0.3` (lighter, below 0 darker) with `patchOut: <frame>`, `r: 40` (px of the curl), `read: false` (need not be read), `at`, `out` (frames; a slap or a press sets `at` itself).
- **Text**: `say`, `x`, `y`, `size`, `align` "c" "l" "r" (then x is that edge), `color`, `font`, `rot`, `at`, `out`, `on`, `id`. It appears and goes at once: do it while a sticker covers it.
- **Moves**, each a list, so write `...`. `from` is where the peel begins: "tr" "br" "bl" "tl" "t" "r" "b" "l" or degrees (0 right, 90 bottom). For `press` and only there it is the side that **touches first**. Shares: 0 stuck, 1 just free.

| Move | |
|---|---|
| `curl(id, { at, from, to: 0.18, len: 9 })`, `snap(id, { at, len: 5 })` | up and stays; back |
| `peel(id, { at, to, from, len: 20, curve })` | to any share, `"off"` out of the picture |
| `rip(id, { at, from, slow: 12, grip: 0.2, len: 13 })` | holds to `grip`, then lets go; gone at `at + slow + len` |
| `press(id, { at, from: "l", fly: 8, len: 14, in, rot })` | on with a stroke; lies at `at + fly + len`; `in: [dx, dy]` where it comes from, `in: false` held up in its place |
| `slap(id, { at, len: 7, in: [0, 260] })` | lies at `at + len` |
| `straighten(id, { at, rot: 0, x, y })`, `slide(id, { at, x, y, rot, s, len })` | on the ground |
| `carry(id, { at, x, y, from: "r", off: 12, len: 14, on: 11 })` | off, over, on again |
| `bubble(id, { at, x, y, r: 70, push, to: [dx, dy] })` | air, pushed out from frame `push` |
| `{ id, at, len, to: { rot: 3 }, curve, hit: "tap" }` | any channel by hand: `x y rot s peel bend r lift bx by br` |

- **camera**: `[{ at: 0, v: [540, 960, 1] }, { at: 170, v: [1740, 960, 1], len: 14 }]`, x, y of the middle and zoom. A next picture lies beside the first on the same wall: add 1200 to x.
- **grounds**: `[{ at: 300, color: "#F2B632" }]` changes the lowest ground at once: only while a `sheet()` covers it. The next scene lies **before** the sheet in the list and under it in the picture.
- **Curves**: `glide soft slide hand even fall leave release slips knock cut`.
- **notes**: `["D4", "A4"]` are given to the contacts in turn. `<PeelFilm film={film} f={f}>` draws all, its children lie above.
- `fit("Mailinfra.co", 880, "gabarito")` gives the size at which a text is 880 wide. Another face: `tools/type_outlines.py font.woff2 --name x --wght 800`, then one line in `type.ts`; licence beside the font.

## Checks and traps

- The list "when each word can be read" is the film as a reader gets it. Read it aloud.
- **"lies on ... and does not go with it"**: a sticker on another one needs `on`, or must come off first.
- **"is peeled while ..."**: a sticker that is half off cannot leave with its ground: `snap` it 12 frames before.
- **Text that shines out beside its cover**: the cover must be larger than the truth, or give the text `at` the frame in which the cover lies.
- **Fold not to be seen**: white label, white back. Darker `look.back`.
- **Label too dark while it is laid on**: it leans away from the light, which comes from the top left. Press `from: "l"` or `"t"`.
- **Ground or sheet edge in sight after a camera move**: one `sheet()` covers one picture; its `x`, `y` is that of the camera's rest.
- **Many labels in the same place**: the last in the list is on top from its first frame; use `at` or the order.
- **Half peeled for long**: more than 40 frames and it looks forgotten. Go on or snap.
- **"the last frames are frozen"**: end the last small act 8 to 12 frames before the end.
- Digits are a FAULT: write numbers as words.

## Other subjects

- **A restaurant's house wine.** Ground tomato, cream labels. "Reserve" on the bottle's place, under it "Table", under it "Tuesday". The last label is put back on: "Tuesday" was the best anyway.
- **A museum, "The frame is new."** Pale ground. A gold seal "Original" peels; its clean patch stays and is the title of the exhibition.
- **Language lessons.** One sentence in English; stickers with the French word sit on three of its words; they are peeled, and the viewer finds he could read it.

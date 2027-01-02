---
name: motion-one-slot
description: Make a brand film (1080x1920, 30 fps, 18 to 28 s) in Remotion in which one large sentence stands still and only one place in it changes. Each new word in the slot turns the meaning; the line closes up to the new width in exact kerning, the slot can stand empty, a wrong word is thrown out, the slot wanders through the sentence, grows, or its full stop becomes the next ground. Use for a changing last word, rotating word, word swap, fill in the blank, word wheel or picker, "You chose ...", "I am ...", one sentence many endings, kinetic typography with one sentence, with a voice or with small dry sounds only.
---

# motion-one-slot

> This folder is complete: `studio/` and `tools/` beside this file hold everything the skill calls, and every path below starts here. The spoken takes of the example films are not in it (see Voice); their cut lists, word times, notes, sheets and code are.

Examples: `reels/308-english-one-slot` ("You chose today": what you choose and what comes of it stand in the same slot), `reels/309-hinglish-one-slot`. Starter: `studio/src/v4/starter-one-slot/` (what the cake needs, 21 s, every part once). Kit: `studio/src/v4/kits/one-slot/`.

## When to use, and when not

- Yes: a thought with one variable: a choice and its consequences, an excuse that changes, a promise that gets smaller, three people who finish the same sentence, a word for which the sentence is suddenly not true.
- No: text that somebody types and corrects (`motion-live-edit`), letters on tiles (`motion-letter-tiles`), a row of short entries (`motion-plain-list`), a dial or switch (`motion-one-control`), the same word on many pages (`motion-marked-word`). If more than one place changes at once, it is not this skill.
- Test: write the sentence with a line for the blank. If three different words make three different statements, and one of them makes you smile, it carries a film. If the words are only synonyms (fast, quick, rapid) it does not.

## The look, as rules

1. **One sentence, one face, one weight, one ground.** Two to four words stand, one changes.
2. **The accent belongs to the slot**, never to a word that stands still. The full stop keeps the ink of the sentence.
3. **The full stop is an actor.** It always stands behind the last word, glides to the new width, and in an empty slot goes up to the line above: "You chose." is a sentence too.
4. Nothing decorates the slot: no box that blinks, no arrows, no drum, no lamps. An empty slot is empty (or a plain rule, or a flat plate).
5. **Words fill the width.** Words in the slot are set with `fit` to the measure of the page, so that a short word is huge and a long one small: that is the whole contrast of size in the film.
6. Left edge or middle axis: choose one and keep it for the sentence.

| Thing | Value |
|---|---|
| Sentence | `size` 200 to 300, two or three lines, one to three words a line |
| Word in the slot | `fit: 924` with `x: 72` (left edge to right edge); 110 px at least, so about 16 letters a line |
| Small second sentence | 110 to 140, smallest to be read 44 |
| Leading | `leading` 0.94 to 1 for two or three lines; 1.05 if many g, p, y stand over capitals |
| Tracking | `look.track` -0.03 to -0.02 above 150 px |
| Reading zone | x 70 to 1010, y 270 to 1300, else a FAULT. A `y` is a base line: with size 281 the first one at 500, the third at about 1030 |
| Use of the frame | neighbours of a wheel, falling and refused words use the lower third; the sentence itself never stands there |
| Words on screen | three to six; a list in the slot (`add`) at most three lines |

## Motion

- **Every exchange has a reason.** The ten ways to change are ten meanings (table below). Do not use them by turns.
- An exchange takes 10 to 12 frames, old and new visible together, the letters half a frame apart. The word rests 10 frames plus 6 per new word; the check counts only what is new in the sentence.
- Put `at` 3 to 5 frames before the word is spoken: the letters must stand when it is heard. A `drop` lands at `at` + 6.
- **Never an even beat.** Three quick, one long, one empty. An empty slot holds 15 to 30 frames; longer needs a voice in it.
- A run: `run(at, words, brake(6, 4, 14))`. Words that stand under 5 frames are swapped (`cut`), nobody reads them; the last one must be read.
- Only the line with the slot moves. The whole sentence changes place or size (`place`) at most every four seconds, and together with an exchange, never alone.
- **Ten seconds** hold one sentence, four words in the slot, one empty beat; the last word stands for a third of it.

## Devices

Use each once; a wheel or a refusal may return as a joke. The signature needs one of the first six.

| Device | Says | Frames | Kit |
|---|---|---|---|
| The consequence takes the place of the choice | you chose that too | 9 | `how: "drop"` |
| Empty slot, the stop goes up | silence, what now | 9 and 15 to 30 of rest | `how: "empty"` |
| Wrong word thrown out | no | 22 | `how: "refuse", from: "below"`, `depth`, `hold` |
| The sentence changes, the word stays | now it is about the word | 12 | all words as slots: `"{you:You}\n{verb:chose}\n{pick}."`, change the others |
| The stop floods the frame | the end | 18 to 22 | `floods: [{ at, from: "a.stop", ink }]` |
| The film runs back | let us try that again | 24 to 30 | `back: [{ at, len, to }]` |
| One letter more | a hair of difference | 10 | `how: "keep", mark: 18` (chose, choose) |
| Out of the seam | separate, divided | 18 | `how: "lift", apart: true, word: "separate\ndomains"` |
| The slot wanders to the front | it was somebody else | 10 to 14 | a fill in another slot and `accent: [{ at, slot }]` |
| Wheel that passes the right word | nearly | 12 a step | `how: "wheel", list, stops, below: 3` |
| Wheel with the same word on every line | no choice needed | 30 to 45 | `list: ["tea", "tea", "tea"], start: 0` |
| It adds up | nothing is taken away | 12 to 20 each | `how: "add"` |
| Pushed out from the side | forced | 12 | `how: "push"`, `dir` |
| First gone, then the new one | thinks about it | 16 | `how: "lift"` |
| Next | and then | 12 | `how: "roll"`; `dir: -1` downwards, back in time |
| Quicker and quicker | too many | 60 to 90 | `...run(at, words, brake(8, 14, 3))` |
| A blank to fill | you say it | 20 to 40 | `how: "empty", gap: 300, line: true` |
| Word grows, the rest is small | that is what it is about | 16 | `how: "size", fit: 924` and `place` with a smaller `size` |
| Plate | stamped, official | | `plate: "#C2410C"` on the sentence, `slot` is the colour of the word on it |
| The slot is the next ground | inside it | 20 | `floods` with `from: "a.pick"` |
| The stop is the dot of the address | it goes on | 12 | a slot behind it: `"{pick}.{co}"`, `{ at, word: "co", how: "roll" }` |
| The slot stays, the line moves round it | the word is the centre | 16 | `v: "slot:pick"` |

Taken by the example films, do not repeat as a signature: the stop that floods and runs back and ends as the dot of an address, "today" that tries three times, the wheel of identical names (308). Taken palettes: pale grey blue, near black, coral (308); cream, aubergine, rust (starter). From the references, never rebuild: a bold slab line on black with a lime word; a numeral between two hairlines with grey flaps; white pills dragged over dotted gaps.

## From a line of copy to a picture

1. Write all lines of the script under each other. Look for the sentence whose end can be swapped for the key word of every other line. Usually it needs an "I", "you" or "it" and a plain verb.
2. Read the series aloud: only the sentences, no voice track. It must tell the story alone, and every second word must be unexpected.
3. For each line ask, and stop at the first that works: **(a)** its key word goes into the slot; **(b)** the slot does what the line says (waits, refuses, goes back); **(c)** another place in the sentence changes; **(d)** nothing changes, the sentence is only now true.
4. Decide which word comes back. A word that was let in once and is refused later is the cheapest good joke of this skill.

| Line | Bad | Good |
|---|---|---|
| "Every email lands in spam." | "You chose {spam folder}" with an icon | "You chose {spam}." It falls into the slot where "today" stood |
| "Your invoices land there too." | a second sentence below | "You" stays, "r invoices" joins it: "Your invoices chose spam." |
| "Let's go back." | an arrow, a rewind sign | the film runs back through its own words |
| "It's easy." | "{Easy}." with a bounce | the wheel opens and every option is the same |
| "We open at noon." | a clock face | "Open at ____." The blank stays until the voice says it |

## Six structures

1. **The choice.** One word, its consequences in the same slot, back, another word (308).
2. **Everything is fine.** Five things for which the sentence is true; the sixth is not; the slot stays open.
3. **Three people.** The first word changes, the end stays: I, my sister, the dog "ate the cake".
4. **It gets smaller.** "Back in {an hour}." ... {a day}. {spring}. Each word larger than the last, or smaller.
5. **Wrong answer.** An open blank, three words refused, each thrown out sooner; the right one does nothing special at all.
6. **The sentence turns.** All along the last word changes; in the end that word stays and the sentence before it is another.

## Type, colour, sound

- Faces in the kit: `dmsans` (round stop, friendly, tight), `radio` (open, plain), `reddit` (warm, sturdy), `gantari` (drawn with a compass, narrow eyes), `fraunces` (soft serif, for a storyteller). Another one: `.venv/bin/python tools/make_face.py <name> <font.ttf> --axes wght=800 --licence OFL.txt`; it is then `face: "<name>"`. Look at the full stop first: at 300 px it is a picture. Round or square decides the character.
- Ground light and with a name (pale grey blue, butter, clay); ink near black with a hue; `slot` is the far side of the colour circle, 3 to 1 against the ground at least; `pale` is the ground made a tenth darker. A flood takes the slot colour, and on it text is the ground colour.
- Sound: every change makes its own small sound on its contact frame, in one key: nothing to do. `clicks: -4` makes all quieter, `clicks: false` none, `sound: { s: "pluck", note: "D4", db: -22 }` on a fill another one. More in `sounds: [{ f, s, note, db }]`: `slip tap click tick key thud deep pluck glass pop air drag draw stretch rim tom hat dot lift swish page sheet crease land pat stamp tear ink marker`. Bed -38 to -43, silent in the empty beat (let it end there, `fall: 6`).
- Without a voice the slot is the rhythm: changes on a pulse of 15 or 20 frames, one bar empty before the turn.

## Voice

Put a track with word times into `studio/public/vo/<id>/` (`vo.wav`, `words.json`: a list of `{ "text", "start", "end", "line" }` in seconds). To cut one from recorded tracks write `reels/<id>/voice-cut.json` (see 308) and run `.venv/bin/python tools/voice_lines.py reels/<id>/voice-cut.json --out studio/public/vo/<id>`. `tools/voice_onsets.py studio/public/vo/<id>` gives the word starts in frames from the waveform. To voice the examples again: put the tracks named in their `voice-cut.json` into `studio/public/vo/` and run the same line. Without a voice leave `--voice` out.

## Steps

1. The sentence and its words on paper, read aloud. Mark the empty beat, the joke, the last word. Voice cut, word starts; all frames into `T` in `film.ts`.
2. `new_reel.py`, sentences and fills, `slot_check`: it prints the film as it is read. Twelve stills.
3. Four stills at full size: first frame, signature, longest word, end. Would you hang them up?
4. Draft, a sheet of 10 frames a second, every exchange frame by frame: does any word cross another? A fresh critic with stills and the rules above. Expect two or three rounds.
5. Final, checks on the finished file, both copies.

Honest times on 4 cores without a graphics card: check 2 s, 12 stills 10 s, a draft of 28 s film half a minute, final with both copies 2 to 3 minutes. A film one to two hours, most of it the sentence.

## Commands

```bash
cd A1/motion-one-slot        # from the root of the repository
(cd studio && bun install)
python3 -m venv .venv && .venv/bin/pip install -q numpy scipy pillow opencv-python-headless        # only for make_face.py also: fonttools uharfbuzz
export REMOTION_BROWSER=$(ls -d /opt/pw-browsers/chromium-*/chrome-linux*/chrome 2>/dev/null | head -1)   # again in every new shell; empty: Remotion fetches its own

# every part of the kit: stills of the starter
(cd studio && SCALE=0.4 node stills.mjs src/v4/starter-one-slot/entry.ts StarterOneSlot /tmp/g 20,49,96,148,177,230,270,310,352,390,420,500,560,610)
# new film: a copy of the starter; <NN> is a number of two or three digits, the same everywhere
.venv/bin/python tools/new_reel.py --from one-slot --id <NN>-english-<slug> --comp <Comp>
cd studio
bun ../tools/slot_check.ts src/v4/reel<NN>/film.ts           # names, values, safe area, touching lines, jumps, reading time; writes reels/<id>/film.json
SCALE=0.5 node stills.mjs src/v4/reel<NN>/entry.ts <Comp> /tmp/s 0,30,60,90
bunx tsc -p .                                                # types, if you wrote code
cd ..
.venv/bin/python tools/flow_check.py reels/<id>/film.json [film.mp4] [--scene]      # length, rests, ending; --scene for ten seconds or less: allows a short film, wants a third of it as rest
.venv/bin/python tools/flow_sound.py reels/<id>/film.json --out out/v4/<NN>_mix.wav [--voice studio/public/vo/<id>/vo.wav]
tools/flow_render.sh src/v4/reel<NN>/entry.ts <Comp> <frames> <NN> <file name> draft        # out/v4/<NN>_draft.mp4, half size, no sound
tools/flow_render.sh src/v4/reel<NN>/entry.ts <Comp> <frames> <NN> <file name>              # out/v4/final/, with sound, two copies
# after a change of sound only: the same line with `encode` at the end
.venv/bin/python tools/flashes.py out/v4/<NN>_draft.mp4
.venv/bin/python tools/dropouts.py out/v4/<NN>_draft.mp4 out/v4/<NN>_final.mp4
ffmpeg -i out/v4/<NN>_draft.mp4 -ss 0 -t 7 -vf "fps=10,scale=180:-1,tile=14x5" -frames:v 1 /tmp/sheet.jpg     # seven seconds
```
Exit code 1 of a check means a line that starts with FAULT. Stills are `f0030.jpg`; with `FORMAT=png` png. Of the two finals the plain one is for keeping, `-drive` the smaller one for sending.

## How the kit thinks: `film.ts`

```ts
import { Film } from "../kits/one-slot";
export const film: Film = {
  id: "300-english-my-film", frames: 300,
  look: { ground: "#F3E3C3", ink: "#3B1F2B", slot: "#C2410C", pale: "#DDC6A0", face: "reddit", track: -0.03 },
  sentences: [{
    id: "a", text: "I like\n{what:tea}.", x: 72, y: 640, size: 260,
    slots: { what: [
      { at: 40, word: "coffee", how: "roll", fit: 924 },
      { at: 90, how: "empty" },
      { at: 120, word: "you", how: "drop", fit: 924 },
    ] },
  }],
  rest_from: 120,          // frame of the last information
  bed: [{ from: 0, to: 300, chord: ["F2", "C3", "A3"], db: -42, fade: 30 }],
};
```

- **Sentence**: `id`, `text` (`\n` a new line, `{name}` an empty slot, `{name:word}` one with its first word; several are allowed), `x, y` (base line of the first line), `size` px; `align` "l" (default) "c" "r": x is that edge or the middle. `v`: which height `y` means: "top" first base line (default), "mid" the block stays centred on y while it grows, "end" last base line, "slot:<name>" that slot stays at x, y. `leading` 1, `face`, `track`, `ink`, `slot`, `plate`.
  - `in: { at, len, how, dir }` the words rise one after another; without it the sentence is there from frame 0. `out: { at, len, keep: ["pick"] }`. `how` "roll" or "cut".
  - `place: [{ at, len, x, y, size, align, v, curve }]`: the whole sentence goes there; name only what changes. 22 frames, `glide`. Together with an exchange: the same `at`. Curves: `even glide soft hand fall cut`.
  - `accent: [{ at, slot, len }]`: who has the slot colour; without it the last slot in the text, `""` nobody. First entry with a negative `at`.
  - `set: [[from, to]]`: in these frames the sentence may run off the frame, nothing is checked.
- **Fill** (one change of one slot, in order of time): `at`, `how`, `word`; `\n` in a word makes two lines.
  - Size: none = that of the sentence, `size: 1.4` times the sentence, `fit: 924` px wide including the stop.
  - `len` frames, `step` frames from letter to letter (0.5), `ink`, `sound`.
  - `keep`: `mark: 18` the new letters have the slot colour for so many frames. `roll`, `lift` of a word with two lines: `apart: true` they come out of the seam between them, one up, one down. `drop` comes as one block and pushes the old words out through the foot of the frame.
  - `wheel`: `list` (the word in the slot is looked up in it; `start` says another place, -1 = before the first), `stops: [[frame, number from 0, frames of the turn], ...]`, `above` 0 and `below` 2 neighbours, `close` the frame it shuts. Long words are made narrower by themselves. Keep `above: 0` when lines stand over the slot.
  - `refuse`: `from` "below" "right" "left", `depth` 0.5 how far into an empty slot, `hold` 2 frames there, `size` or `fit`. Before a word it only knocks on it. The slot stays as it was. From "right" needs free room behind the line.
  - `empty`: `gap` px stay open, `line: true` a rule as the blank. `push`: only for a slot alone in its line.
- **floods**: `{ at, len, from: "a.stop" or "a.pick", ink, out: { at, len } }`. Sentences that begin after it stand on it, the older ones lie below. Without `out` it is the new ground.
- **back**: `{ at, len, to }`: the picture runs back to frame `to` (choose a frame at rest). What happened between `to` and `at` is undone and the sentence goes on from there.
- `<SlotFilm film={film} f={f}>` draws all, its children lie above. `widthOf("tea.", 260, "reddit")`, `fitSize("tea.", 924, "reddit", -0.03)` the size at which it is that wide (give the track of the film), `slotBox(film, f, "a.pick")` place of a slot for own parts, `contact(fill)` the frame of its touch.

## Checks and traps

- The list "the film as it is read" is the film with the sound off. Read it aloud. If a line could be left out, leave it out.
- **Too wide**: words without `fit` keep the size of the sentence. The fixed lines must fit too: "choose." at 281 is 920 wide.
- **Two slots at once** are a muddle: three frames apart, or one after the other.
- **All words leave** on the same frame: give them the same `at`, and let `place` begin there too.
- **A list that grows while it leaves** runs off the side: `place` six frames after `empty`.
- **Same size for a word and its ending** (name and address): `fit` counts only the sign behind the word; for both take `size: fitSize("Name.co", 924, "dmsans", -0.03) / 281`.
- **A frame with nothing new for two seconds** is right once, before the turn. Else the voice is telling what the sentence does not.
- **It looks like a gambling machine**: too many neighbours, runs without an end, a bounce at the stop. Show neighbours only below, let it turn one or two steps.
- **"the last frames are frozen"**: let the last small thing (a refused word, the stop) end 8 to 15 frames before the end.
- Digits: write numbers as words; the check refuses them.

## Other subjects

- **A cinema for late people, "It starts when you sit."** Butter ground, ink blue, `gantari`. "It starts {at eight}." Refused. {at nine}. Refused, sooner. Empty. {when you sit}. The stop comes last and sits down.
- **A dog school, "Sit."** Clay ground, black green, `reddit`. "He can {sit}." {stay}. {wait}. A run of ten, quicker. Empty. "{You} can {sit}." The slot has wandered to the front.
- **A seed shop, "Plant it now."** Pale sand, bottle green, `fraunces`. "You will have {tomatoes}." The film runs back, the slot is empty: "You would have {tomatoes}." One word at the front has changed everything.

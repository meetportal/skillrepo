---
name: motion-type-cast
description: Make a brand film (1080x1920, 30 fps, 18 to 28 s) in Remotion in which every voice has its own typeface. Faces are cast like actors - the loud one, the careful one, the one who doubts, the machine - and play the scene with size, place and timing alone. They interrupt each other, whisper, take over each other's look; one word changes its face in the middle of a thought, letter by letter, on a beat or as a true outline blend; letters of one line stay behind and become the next. 23 open faces levelled on the measured height of a small x. Use for dialogue in type, kinetic dialogue, inner voices, myth and fact, question and answer, two people talking without pictures, typeface as character, font casting, mixed typefaces, "each speaker has a font", type only comedy, voice over with moods.
---

# motion-type-cast

> This folder is complete: `studio/` and `tools/` beside this file hold everything the skill calls, and every path below starts here. The spoken takes of the example films are not in it (see Voice); their cut lists, notes, sheets and code are.

Examples: `reels/296-english-type-cast` (one person, four faces: the question "What could go wrong?" loses its letters until "Oh no." is left), `reels/297-hinglish-type-cast` (myth and fact: whatever leans is knocked over with one small word, until the last claim stands because a fact is pushed under it). Starter: `studio/src/v4/starter-type-cast/` (a party, 18 s). Kit: `studio/src/v4/kits/type-cast/`; all faces on two sheets: `gallery.tsx` (Commands).

## When to use, and when not

- Yes: somebody talks to somebody, or to themselves; a claim and its answer; a person who changes their mind; a voice track with moods; a joke that lives in the tone.
- No: one face that gets heavier or wider (`motion-living-type`), a list (`motion-plain-list`), bubbles (`motion-chat-story`), a voice drawn as a line (`motion-voice-line`), a statement without a speaker (`motion-kinetic-type`).
- Test: cover the words and look at the shapes only. Can you still tell who is speaking, and how they feel? Then it belongs here.

## The look, as rules

1. **A face is a person.** It is never chosen because a word "needs something". Who speaks in Dela at the start speaks in Dela at the end. A change of face is an event in the story.
2. **Two faces in a picture at rest, five in a film.** Most films need three.
3. **All faces stand level.** `size` is the height of a small x in pixels, for every face. Never correct by eye; louder is a bigger `size`, on purpose, at least 1.6 times.
4. **Faces must be far apart**: weight, width, slant or contrast. The check measures it: under 0.8 it is a mistake, 1.5 and more are two people. Two heavy sans serifs are one person with a cold.
5. **Each role has its manners**: its side, its entrance, its tempo, its sound. Keep them; then the one time it breaks them is the scene.
6. **Nothing but type.** No bubbles, lines, icons, name tags, underlines. One ground at a time, two inks and one colour that belongs to one role or one place.
7. Great contrast of size: a word as wide as the frame beside one of 40.

| Thing | Value (height of a small x) |
|---|---|
| Loud word | `width: 920` (x 100 to 190), rows with `block: true` |
| A whole frame of two short words | 400 to 470 in a tall thin face, `set: true` |
| Normal speech | 70 to 120 |
| Second text | 56 to 70; aside 46; least 22 (a FAULT below) |
| Reading zone | x 70 to 1010, y 270 to 1300 with tails, else FAULT. Optical middle 820. A last row with g or y: base line at 1260 at most for 62 px |
| Words in a picture | 1 to 7 |

## Who can play whom

| Character | Faces |
|---|---|
| sure, loud | `dela` takes up room, `unbounded` has a plan, `alfa` a headline, `chango` sells something |
| vain | `abril` a star and knows it, `syne` stretched and self-important, `shrikhand` flatters |
| well meaning | `bagel` childlike, `fredoka` a helper |
| afraid, in a hurry | `antonio` holds its breath, `league` no time |
| has learnt something | `newsreader` has read up on it, `young` older and warm, `gloock` tells a story |
| thinks, whispers | `newsreader-italic` a second thought, `instrument-italic` an aside, `bodoni-italic` a sigh |
| plain | `familjen` no opinion, `instrument-sans` a colleague |
| firm, factual | `archivo` upright and solid |
| office, machine, power | `courier` states it, `spacemono` pedantic, `stencil` orders, `grenze` a verdict |

Pairs that always work (apart 1.5 and more): `dela` + `newsreader`, `unbounded` + `instrument-italic`, `abril` + `spacemono`, `chango` + `antonio`, `shrikhand` + `courier`, `alfa` + `bodoni-italic`, `grenze` + `instrument-sans`. Another face, any open licence font with small letters: `.venv/bin/pip install -q fonttools brotli uharfbuzz skia-pathops`, then `.venv/bin/python tools/add_face.py <name> <font.ttf> --licence <OFL.txt> --kind "patient, always there" [--set wght=700]`.

## Motion

- **The entrance is the temper.** `push` comes from below and lands hard (7 frames); `drop` from above; `rise` out of its own base line, calm (12, for slow speech `enterLen: 24`); `cut` simply is there; `spell` letter by letter; `grow` blows up; `left`, `right` walk in. One for each role.
- Never let a word fly over words that stand. A stack grows from below: `push` with `climb`.
- A word stands when it is heard: start `push`, `drop` at the spoken frame, `rise` 2 to 3 before, `cut` 1 before.
- Exits are faster than entrances; most lines go with a `cut` when the next one speaks. `drain` (16) only once.
- Rest 10 frames plus 6 a word; a line built with the voice 8 after its last word.
- **Silence is a line too.** 10 to 20 frames before the turn, nothing moves, nothing sounds.
- First frame: the first word already lands (`at: -5`). Last second: one small thing is still said.
- Grounds: at most one change in 45 frames. A cut for a blow, a wipe of 12 for a change of mood.
- `from` and `drain` together: falling letters cross the ones that stay for 6 to 8 frames. Let the new line stand above the first row of the old one, or use `exit: "cut"`.
- **Ten seconds** hold two roles, one change of face and about ten words.

## Devices

Use each once. The signature needs one of the first five.

| Device | Says | Frames | Kit |
|---|---|---|---|
| The answer was in the question | you said it yourself | 14 a word | `from: { line: "question", len: 14 }` on the next line; the letters it needs stay, the rest leaves by the `exit` of the first line |
| Word is taken over | it is theirs now | 2 a letter | `recast: [{ at, word: 0, to: "world", how: "spread", len: 11 }]` |
| Cold turns into warm | changed, letter after letter | 2 a letter | the same with `say: "warm"` |
| Speaks like the other | has learnt | 20 | `recast` with `how: "blend"`, same word |
| Same words, other mouth | now it is meant | cut | the first line of the film again, other `role`, same place |
| Tries every face | choice, doubt | 4 each | `how: "run", via: ["sure", "faint"], len: 8` on a line with `width` |
| Interrupted | no | 9 | `stop: { at, after: 3 }` and `push: [{ by: "other", dy: -150 }]` |
| Said by the other | agrees, or mocks | with the beat | `say: "Eight? [guest:Eight.]"` |
| Name as a poster | that is all | 7 a row | the same in two rows with `block: true`, then `.co` comes in by `recast` |
| One name, two faces | together | 7 | `say: "Mail[learns:infra]"` without a space |
| Takes all the room | sure of itself | 7 a row | `width: 920, block: true, climb: 1285` |
| Very small in an empty frame | hurt, sulks | | `size: 50` in the loud face, low at one side |
| Aside | not for everyone | cut | `manner: "aside"` or `"whisper"` |
| Scream | fear | 14 | tall thin face over the whole frame, `set: true`, `shiver` |
| Two verdicts, one place | the same judge | cut | two lines, same role, place and ground, far apart in time |
| One word louder | stress | | `say: "quite [*1.9:loud]"` |
| One word is enough | wrong | 5 and 18 | `enter: "knock", shove: "claim"` on the answer, `exit: "topple"` on the claim |
| It leans | doubtful | 16 | `tip: [{ at: 125, len: 16, rot: 2.2 }]`; a second entry with `rot: 0` sets it upright |
| Stands on a floor | what is sure | | a ground with `top: 1290`; letters of the same colour on it are one piece with it |
| Pushed off the page | no discussion | 14 | `exit: "shoved"` and at the same frame a ground with `how: "right"` |
| Letters step apart | separate | 12 | `open: [{ at, len: 12, px: 40 }]` |
| All fall down | the plan is off | 16 | `exit: "drain"` |
| Slow word | patience | 20 | `enter: "spell", enterLen: 4` (frames a letter) or `"rise", enterLen: 24` |
| One word, a stack of faces | so many | 5 a row | one line for each face, same `width`, `quick: true`, 16 frames in all, then the chosen one alone |
| Word grows into an address | that is where | 12 | `recast` `say: "infra.co", how: "blend"` on a line with `width` |
| Last word | has learnt nothing | 7 | a tiny line of the loud one in the last second |
| Back to back | disagree | | `align: "l"` high, `align: "r"` low, never the same height |

Taken by the example films, do not repeat as a signature: "Oh no." out of the letters of a question, "cold" to "warm", Spam and Reply on one spot, "Told you." (296); a leaning claim that is toppled by one word, the last one set straight by "Fact." under it, letters that are one piece with the floor (297). Taken palettes: butter yellow, black, brick (296); white, black, one strong blue (297); cream, navy, rust with pink (starter). From the references, never rebuild: white grotesque on black with the last word in a blue serif italic; slab capitals and a script stacked for a lyric; words in one heavy face on bright green.

## From a line of copy to a picture

1. Read the script aloud and write in front of each line **who** says it and **to whom**. Same person in another mood is another role only if the mood stays for more than one line.
2. Cast: take the two roles that meet most often and put their faces side by side in the gallery. Then the others.
3. For each line ask, and stop at the first that works: **(a)** do letters of the last line already say it? **(b)** does one word change hands? **(c)** does somebody cut in? **(d)** is it louder or smaller than expected? **(e)** the words alone, well placed.
4. Look in the longest line for a hidden short one: a small program that takes letters away is quicker than the eye. Keep the order of the letters free: they may travel.
5. Plan where each role stands. Two lines in one picture: different side, height and size.

| Line | Bad | Good |
|---|---|---|
| "What could possibly happen?" | every word in another font | the loud face fills the frame; then silence |
| "We can pick different ones." | three icons | "different" is set in three faces, always equally wide |
| "He finally listened." | fade to a new text | his word, in his face, blends into hers and gets smaller |
| "It took everything." | the word is crossed out | the word turns letter by letter into the face of the thief |
| "Well, fine." | sad colour | the loudest face at 50 px, low left, alone for a second |

## Six structures

1. **The inner parliament.** One person, three or four moods; the loud one begins, the quiet one decides, the loud one claims it (296).
2. **Claim and answer.** Two faces, two sides. Each answer is shorter than the claim. In the last line both are in one sentence (297).
3. **The interruption.** One never gets to the end of a sentence, until the last one, which is worth it.
4. **The convert.** The same sentence three times; each time one more word is in the other face.
5. **The authority.** One voice without a face we know: always the same place, the same ground. First it refuses, then it allows.
6. **The translator.** A says it grandly, B says what it means, in a third of the words.

## Colour, type, sound

- A ground with a name (butter, putty, salmon, bone, slate), one black that leans to it, one strong colour. The colour belongs to somebody: a role, or the world outside. Contrast 3 at least, 4.5 for small text; pale grounds want a darker colour than you think.
- A role on a dark ground: give the line `colour`, or a second role with the same face.
- Letters are set with the kerning of the font and on the edge of the ink, so that rows stand exactly under each other. `track` (role, thousandths) opens caps.
- **Every role has its sound**: the loud one `thud`, a thin one `glass`, a calm one `pluck`, a machine `key` and `stamp`. All from one chord. Put a `thud` 7 frames after a `push` starts: that is its landing. Others: `tap click tick deep pop air drag draw stretch rim tom hat swish sheet crease land pat tear`.
- Bed -37 to -40, broken off (`fall: 5`) for the silence before the turn. Without a voice: give each role a rhythm (loud: on the beat, careful: behind it), one bar of rest before the turn.

## Voice

One speaker may play all roles; the faces do the rest. Put a track into `studio/public/vo/<id>/` (`vo.wav`, `words.json`: a list of `{ "text", "start", "end", "line" }` in seconds). To cut one from recorded tracks write `reels/<id>/voice-cut.json` and run `tools/voice_lines.py reels/<id>/voice-cut.json --out studio/public/vo/<id>`; `"tempo": 1.07` gains two seconds in 28. `tools/voice_onsets.py studio/public/vo/<id>` gives the word starts in frames: they are your `beats`. To voice the examples again: put the tracks named in their `voice-cut.json` into `studio/public/vo/` and run the same line. Without a voice leave `--voice` out. Always look where a cut falls: words that are joined ("And it") cannot be parted.

## Steps

1. Roles in front of the lines; cast; the signature. Voice cut, word starts into a table `T` in `film.ts`.
2. `new_reel.py`, lines, `cast_check`. Twelve stills. Then places and sizes, then sounds.
3. Four stills at full size: first second, signature, the middle, end. Would you hang them up?
4. Draft, sheet of 6 frames a second; read only the words, in order; a fresh critic with the stills and the rules above.
5. Final, checks on the finished file, both copies.

Honest times on 4 cores without a graphics card: check under 1 s, 12 stills 12 s, draft of 28 s film 25 s, final with both copies 60 to 80 s. A film one to two hours, most of it casting and where words stand.

## Commands

```bash
cd A1/motion-type-cast        # from the root of the repository
(cd studio && bun install)
python3 -m venv .venv && .venv/bin/pip install -q numpy scipy pillow opencv-python-headless
export REMOTION_BROWSER=$(ls -d /opt/pw-browsers/chromium-*/chrome-linux*/chrome 2>/dev/null | head -1)   # again in every new shell; empty: Remotion fetches its own

(cd studio && SCALE=0.6 node stills.mjs src/v4/kits/type-cast/gallery.tsx TypeCastGallery /tmp/g 0,1)      # every face with its character
# new film: a copy of the starter; <NN> is a number of two or three digits, the same everywhere
.venv/bin/python tools/new_reel.py --from type-cast --id <NN>-english-<slug> --comp <Comp>
cd studio
bun ../tools/cast_check.ts src/v4/reel<NN>/film.ts            # names, values, faces at rest, contrast, overlap, when each line can be read; writes reels/<id>/film.json
SCALE=0.5 node stills.mjs src/v4/reel<NN>/entry.ts <Comp> /tmp/s 0,30,60,90
bunx tsc -p .                                                  # types
cd ..
.venv/bin/python tools/flow_check.py reels/<id>/film.json [film.mp4] [--scene]      # reading time, digits, safe area, ending; 50 to 70 % still frames is usual; --scene for ten seconds or less
.venv/bin/python tools/flow_sound.py reels/<id>/film.json --out out/v4/<NN>_mix.wav [--voice studio/public/vo/<id>/vo.wav]
tools/flow_render.sh src/v4/reel<NN>/entry.ts <Comp> <frames> <NN> <file name> draft        # out/v4/<NN>_draft.mp4, half size, no sound
tools/flow_render.sh src/v4/reel<NN>/entry.ts <Comp> <frames> <NN> <file name>              # out/v4/final/, with sound, two copies
# after a change of sound only: the same line with `encode` at the end
.venv/bin/python tools/flashes.py out/v4/<NN>_draft.mp4
.venv/bin/python tools/dropouts.py out/v4/<NN>_draft.mp4 out/v4/<NN>_final.mp4
ffmpeg -i out/v4/<NN>_draft.mp4 -ss 0 -t 7 -vf "fps=6,scale=170:-1,tile=11x4" -frames:v 1 /tmp/sheet.jpg     # seven seconds; ten: -t 10, tile=12x5
```
Exit code 1 of a check means a line that starts with FAULT; while names or values are wrong there is no `film.json`. Stills are `f0030.jpg`; with `FORMAT=png` png. Of the two finals the plain one is for keeping, `-drive` the smaller one for sending.

## How the kit thinks: `film.ts`

```ts
export const film: Film = {
  id: "300-english-my-film", frames: 540,
  cast: {
    loud: { face: "unbounded", colour: "#14213D", side: "l", enter: "push", tempo: 6 },
    calm: { face: "instrument-italic", colour: "#B23A12", side: "r", enter: "rise", tempo: 4, scale: 1.1 },
  },
  grounds: [{ at: 0, colour: "#F3E9D8" }, { at: 214, colour: "#F2B5A7", how: "up", len: 14 }],      // how: cut up down left right
  lines: [
    { id: "plan", role: "loud", say: "Just a\nsmall\nparty.", at: -5, beats: [-5, 2, 12, 26], width: 900, block: true, y: 560, out: 84, exit: "drain" },
    { id: "hm", role: "calm", say: "small?", at: 50, size: 62, y: 1210, out: 84 },
  ],
  rest_from: 400,          // frame of the last thing one must know, 75 before the end (with --scene a third of the film: 200 of 300); a closing joke does not count
  bed: [{ from: 0, to: 540, chord: ["D3", "A3", "F#4"], db: -38, fade: 30 }], sounds: [{ f: 2, s: "thud", note: "D3", db: -18 }],
};
```
Pixels, y down. Frames are whole numbers, 30 a second. Colours with six figures.

- **Role**: `face`, `colour`; `side` "l" "c" "r", `enter`, `exit`, `tempo` frames from word to word without `beats`, `caps: true` (a capital is then 1.3 times `size`), `scale` 0.8 to 1.3, `track`.
- **say**: `\n` new row; `[role:words]` another role says them; `[*1.7:word]` larger; `[role*1.7:word]` both; no space before the bracket: one word. Apostrophes become curly by themselves. Capitals as you write them.
- **Place**: `x, y` is the base line of the first row; `x` is the left edge, middle or right edge by `align`. Without `x`: 80, 540 or 1000. Rows follow at the natural distance, or `lead` in sizes; `rot` degrees.
- **Size**: one of `size`; `width` (the widest row gets so wide); `width` with `block: true` (every row does, `gap` px between). `manner`: "say" 88, "shout" block of 920, "aside" 46, "whisper" 36 and spelled, "mutter" 30.
- **Time**: `at`, `beats` one frame for each word (a piece in brackets without space counts as a word, a whole `[*1.7:two words]` as two), `out` the frame it leaves (without: stays). `enter` "cut" "drop" "push" "rise" "left" "right" "grow" "spell" "knock", `enterLen`, `exit` "cut" "up" "down" "left" "right" "shrink" "sink" "drain" "topple" "shoved", `exitLen`. A word of another role enters in that role's way unless the line has `enter`.
- **moves**: `[{ at, len: 18, x, y, size, rot, colour, curve }]`: `size` is times the set size; name only what changes. Curves `even glide soft hand fall cut`.
- **recast**: `[{ at, word, to, how, len, say, via }]`: `word` is its number from 0, its text, or "*" for the whole line. `how`: "cut" (default), "spread", "blend" (only for the same or nearly the same letters), "run" (needs `via`). The word takes the colour of the new role; on another ground give the cast a second role with the same face and the colour for that ground. With `width` the row stays equally wide. In a line of several rows with `width` but without `block` all rows change size: give the word a line of its own.
- **stop**: `{ at: 136, after: 3 }`: word number 3, counted from 0, gets a dash at frame 136, later words never come. Set `at` after that word has landed; the other one cuts in 2 to 6 frames later. **push**: `[{ by: "cops", dx, dy, len }]`.
- **from**: `{ line: "question", len: 14 }`: letters arrive on the `beats` of this line and start `len` before; the first line's `out` is when the others leave. Capitals count as the same letter; the nearest of the same role is taken; if letters pass each other, give each a beat: `[sit:S][sit:i][sit:t.]`; a letter that is missing there simply appears (the check says which).
- **climb**: 1285: the newest row stands there, older ones go up and out (with `block`, `set: true`). On a floor let the rows `cut` or `grow`, a `push` comes through the floor. **drift**: 1.03 grows slowly all its life, from its `x`, `y`: with `width` start at 890 or less. **shiver**: `[{ at, len: 18, px: 9 }]`, once.
- **tip**: `[{ at, len: 16, rot: 2.2, curve }]` leans the line on the corner of its foot, the side it leans to; a leaning block gets wider: `width` 850 at most. **open**: `[{ at, len: 12, px: 40 }]` more room between the letters.
- **shove**: "claim": with `enter: "knock"` (always from the left) and `at` five frames before the other line's `out`: keeps touching it while it topples. **under**: `{ at, colour }` letters change to `colour` where a ground of their own colour comes over them.
- **Grounds**: `at`, `colour`, `how`, `len`; `top`, `bottom` keep one to a band, for example a floor `{ at: 0, colour: "#1238D8", top: 1290 }`; a line with `y: 1290` stands on it; `from` is the height where a rising one starts.
- **over: true** may lie on another line; **set: true** may leave the frame, its place and contrast are not checked; **quick: true** one of a run, not read on its own, its time is not checked.
- Helpers: `<CastFilm film={film} f={f}>` draws all, children lie above; `boxOf(film, "plan", 120)` the ink `[x0, y0, x1, y1]` with all words as they stand at frame 120 (before a `recast` the old word, without a frame the last one); `apart("dela", "newsreader")`; `signs(film, f)` every letter of a frame with its box.

## Checks and traps

- The list "when each line can be read" is the film as a reader gets it. Read it aloud.
- **Ransom note**: three faces at once, or a face only for one word without a reason. Take one away.
- **"lie on each other"**: a tall face at a `width` is much higher than a wide one. Ask `boxOf`, leave 40 px.
- **The wrong word is the giant**: with `block` the shortest row becomes the tallest. Break the rows so that the word that matters is short.
- **Accidental words** while a `spread` runs ("Boy" between "Buy" and "Borrow"): look at each step; `len` at 1 frame a letter hides it.
- **Blend looks like a stain**: the letters are different. Use `spread`.
- **Thin faces** vanish under size 60 on a phone: `antonio` from 80 up.
- **`width` with `infra.co`**: the row gets longer, so everything in it gets smaller; that is meant.
- **"contrast 1.0"** during a wipe: the line outlives its ground. Move `out` before the wipe ends or cut.
- **All at the left edge in the middle of the frame**: the commonest weakness. Use the right edge, the height, and one word that fills the frame.
- **Empty lower third**: let rows come from below (`push`), let a thin face stand over the whole height. No reading text there.
- **Digits**: the faces have them; `flow_check` calls them a fault because numbers as words read better. Skip that line of the check if you need one.
- **"the last frames are frozen"**: in the last 20 frames something must still move, a `cut` or a landed word does not count. Give the last line `drift: 1.1`.

## Other subjects

- **A museum, "Please touch."** Bone ground, black, one blue. The rule in `stencil`: "Do not touch." A child in `bagel`, small: "why?" `stencil` has no answer; "Do not" drains away, "touch" is recast letter by letter to `bagel`.
- **A restaurant that closes early.** `abril`: "We are open until" and `familjen` cuts in: "nine." Three times, each time sooner; the last time both say "Good night."
- **A running club, "Nobody is fast."** `league` runs through its words at tempo 3; `young` takes one word at a time, tempo 14, and is the one still there at the end.

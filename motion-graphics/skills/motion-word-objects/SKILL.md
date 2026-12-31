---
name: motion-word-objects
description: Make elegant typographic reels (1080x1920, 30 fps) in Remotion where the meaning of a word happens to the word itself. The dot of an i is a doorbell and its stem is a door, "spam" lies packed in a tin whose lid rolls back, "seen" is pressed blind into the paper, an o is a fingerprint. Empty grounds, one heavy grotesque with one italic serif, two grounds and one accent, small tactile objects with one dry joke each, hard cuts on a pulse and designed sound instead of music. Use for brand statements, launches, manifestos and "one thought" ads, with or without a voice, when the client asks for elegant, minimal, witty, typographic, word play, no cartoons, no complex animation.
---

# motion-word-objects

> `motion-brief`, `motion-voice`, `motion-sound` and `motion-review` hold. `motion-build` holds except for four things this style turns round: empty space is wanted, flat grounds are wanted, there is no physical world, and the film ends on a designed brand lock-up. It "stays alive" by one tiny action of its object, once, about 45 frames before the end; otherwise it stands still.

Every card holds one thought: a word, a thing, or a word with one thing in it. The thing does one small physical action, and that action says what the word says. Nothing else is on the card. The viewer smiles because they understood it themselves, so never explain the joke.

Starter: `studio/src/v4/starter-word-objects/` (five seconds, three cards). Full film: `studio/src/v4/reel230/`. A second film with a voice, its own palette and other objects (pencil, postmark, dial, radiator) is `studio/src/v4/reel231/`. It was drawn before the kit was ready and runs on its own small code, so take ideas from it and structure from reel 230; it also shows letters that change weight and real motion blur. Kit: `studio/src/v4/kits/word-objects.tsx`.

## The taste, in numbers

1. **Empty.** 85 to 97 percent of a card is bare ground. One idea per card. If you can take something away and the card still works, take it away.
2. **Type is the picture.** Key word 700 to 900 px wide; quiet line 84 px; a lone small word 74 to 80 px, once or twice in a film; nothing that must be read under 44 px.
3. **Two faces do the talking.** Archivo 900 for what is certain, Instrument Serif italic for the human voice. Other faces only as single letters inside one word, on one or two cards.
4. **Two grounds, one accent.** Pale, deep, ink, accent, and no fifth colour except the material of an object (steel, wood). The accent sits on the thing that acts, or on the key word, not on both; what falls off the thing (crumbs, sparks) counts as the thing. Never the palette of an earlier film.
5. **One left edge.** Cards are set from the same left margin (92 px). Breaking it, by a centred card or a word pushed right, is an event.
6. **Fast in, soft landing, rest.** Letters 1 to 2 frames apart, 11 frames each. Type never overshoots. Only things with weight do, 5 percent, once.
7. **Everything rests.** At least 15 frames after the last event of a card, 24 when a line has to be read. Nothing drifts, breathes or wobbles while it rests.
8. **Uneven pace.** Cards of 1, 2, 3, 4, 5 and 8 beats (a beat is 15 frames). Quick run at the start, long breath on the signature moment, longest hold at the end.
9. **Light and dark is a chapter, not a cut.** Change ground three to five times in a film, at a turn of the thought. Never three strong brightness changes inside a second.
10. **Position.** Ink inside x 70 to 1010, y 270 to 1300, optical centre about y 800. The app covers the rest.
11. **Mix three card shapes.** Big word over the full width; small line over a set piece; one tiny word alone. Not "header plus word" more than twice in a row.

Not this style: icons beside the word they illustrate, faces on things, bounce, glow, a camera that keeps flying, several jokes on one card, gradients.

## From a line of copy to a word object

Write the copy first. Read only the screen words, in order, aloud: it must be one thought with a small turn, in words a person would say. Link the sentence across cards with grammar ("its own address, / proof it's you, / and no cold start."); loose fragments read as a feature list.

Then, for each line:

1. Find the one word that carries the change.
2. Ask what that thing does in real life: falls, opens, weighs, warms, hides, rings.
3. Look for the letter with the same outline as the thing that does it: i and l are doors, matches, flags; o is a print, a bell, a hole; d and b carry a mast; a full stop has weight.
4. No letter fits? Let the ground do it (press it in, tilt it), or put the word inside the thing (a tin, a slot).
5. Still nothing? Use a desktop sign (caret, selection box, cursor) or plain scale. Two or three cards per film should be plain type.
6. Test: cover the rest of the film. Does the object say the word by itself? Would the word lose its joke without the object? If one answer is no, drop the object.

The best objects come back. In reel 230 the bell on "Hi" rings unanswered at the start; at the end the same bell is pressed, the door under it opens and we walk through it into the brand name, whose i is that door.

## Devices

Do not use one twice the same way in a film, and do not reuse one that a film for the same client already has (reel 230 used those marked *; reel 231 a word on a pencil that is sharpened, a smiling line, a jack in the box as the dot of the j, a letter that rolls in, a postmark, a glass dome, a dial, a radiator).

| Device | Fits | How | Frames |
|---|---|---|---|
| Letter is a thing* (`Obj` in a `gap`) | nouns you can draw: match as l, bell as dot | object height = letter height plus 10 to 40 percent; weight close to the stems | acts at beat 1 to 2 |
| Neighbours react* (`pose` with `oy: 1`, `r`) | warm, trust, fear | letters lean 5 to 8 degrees from the foot; the rest stay exact | 14 |
| Stem opens as a door* (`Door`) | open, answer, in, start | light falls away from the hinge; a reply can stand in the light | 22 |
| Flag on an upright* (`FlagD`) | address, arrived, raise | hinged on top of the d, lies flat, snaps up once; the letter stays whole | 11 |
| Letter is pressed in* (`word-objects.print.json`) | proof, you, sign | leave the gap empty first, that is the setup | 5 |
| Blind emboss* (`Emboss`) | unseen, quiet, hidden | word in ground colour; a low light makes it readable for one beat, then goes | light 12, hold 16 |
| Packed in a container* (Blender `tin`) | spam, stuck, too many | prerender 31 frames, opening with an ease; the opener stops before it covers the last letter | 30 |
| Object is the baseline* (`level`) | setup, balance, straight | tilt 8 degrees, wait, true up; the word is fixed to it | 16 |
| Goes through a slot* (clip at the lip) | send, submit, choose | the thing speeds up, vanishes at the lower lip, flap shuts on the beat | 14 |
| Faces change* (`faces` in `setWord`) | rewrite, many, unsure | mixed letters matched by x-height; each step a hard change | 2 to 11 a step |
| Scale drop* | ignored, alone | huge, small, tiny on three cards | 30, 15, 30 |
| Caret types and waits (`Caret`) | doubt, writing | 2 to 3 per letter, then blink 15 | |
| Selection box acts (`Select`) | choose, cut, narrow | pull the box and the word changes meaning (cold, old) | 8 |
| Cursor taps (`Cursor`) | fix, start | curved path, stop, then click | 15 + 6 |
| Label peels off | truth under a claim | sent, seen | 14 |
| Letter falls or hangs loose | broken, lost | one letter only, turns round its foot | 9 to 38 |
| Full stop travels | end, wait, begin | capsule stretched by speed | 12 to 36 |
| Word sags under weight | too much, volume | y offset by a bell curve round one letter | 18 |
| Crowd thins to one | focus, you | wall of one word empties row by row | 26 |

## Steps

1. **Copy** (20 min). One thought, about 35 to 45 words without a voice, no digits, no invented results. Offer lines: "Start free." and "Pay only when it works." on two lines, never "pay once".
2. **Film file.** `python3 tools/new_reel.py --from word-objects --id <NN>-english-<slug> --comp <Name>` copies the starter to `studio/src/v4/reel<NN>/` and makes `reels/<id>/`. In `film.json` give each card `id`, `beats`, `ground`, `say` and the frames in `on` at which things happen. Picture, sound and check all read these numbers, so never write one twice. Reading time: a card needs 8 frames plus 7 per word, the last card at least 90. Run the check on the data alone and fix this now (`--short` for tests under 18 s).
3. **Three posters.** Build the hook, the signature moment and the end first and look at them at full size. If one would not hang on a wall, change the idea, not the effects.
4. **Objects.** Draw flat things in SVG. Render tactile ones with `tools/word_objects_blender.py` (`pip install bpy`), then `tools/word_objects_pack.py <png folder> studio/public/word-objects`. Other letters or faces: `tools/word_glyphs.py`. Seen straight from above, light top left, soft shadow to the lower right. Two to five per film.
5. **Cards.** One component per card, `({f, len})`. Set words with `setWord`, place their ink with `at`, draw with `Type`.
6. **Sound.** Write `reels/<id>/cues.json`, make the mix.
7. **Look.** Contact sheet at 5 pictures a second, every transition at full size, every key word for kerning. Give the sheet to a fresh reviewer who has not seen the copy and ask what the film says and where it breaks. Fix the top five. Again on the finished film.
8. **Render** and make the two copies.

```bash
cd studio
node word-objects.mjs stills reel<NN> /abs/stills 0.5 every:15
FAST=1 node word-objects.mjs render reel<NN> /abs/draft.mp4 0.5
JOBS=4 node word-objects.mjs render reel<NN> /abs/raw.mp4
cd ..
.venv/bin/python -I tools/word_objects_check.py studio/src/v4/reel<NN>/film.json draft.mp4 reels/<id>/cues.json
.venv/bin/python -I tools/word_objects_sound.py studio/src/v4/reel<NN>/film.json reels/<id>/cues.json mix.wav
ffmpeg -i raw.mp4 -i mix.wav -map 0:v -map 1:a -c:v libx264 -preset slow -crf 13 -maxrate 9M -bufsize 18M -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart film.mp4
```

First time: `bun install` in `studio/`, and `python3 -m venv .venv && .venv/bin/pip install numpy scipy pillow pyloudnorm fonttools brotli`.

## The kit in one minute

- `setWord(text, {size, face, faces, track, kern, gap, fit})` returns letters and the real ink box. `fit: 896` sizes the word to that ink width. `kern: {3: 0.02}` adds em before letter 3. `gap: {2: 0.24}` leaves a hole of that many em for an object, so hide that letter in `pose`. An apostrophe is `’`.
- `at(word, {left | right | cx, base | cy})` gives the origin that puts the ink there. `inkOf(word, i, origin)` gives one letter's box, for objects, selection boxes and doors.
- `<Type word x y fill pose={(letter, n) => ({x, y, r, s, o, fill, d, hide, ox, oy})} blur />`. `d` swaps the outline, but keeps the advance and turning box of the old letter: `"M60 0V-528H259V0Z"` is the i of the grotesque without its dot. `ox`, `oy` set the turning point inside the letter.
- Time: `soft` (type), `glide` (large things), `leave` (exits), `move` (rest to rest), `weigh` (objects, overshoots), `press` (buttons), `rise(f, from, step)` (letters come up).
- Units: letter outlines are 1000 per em, y down, baseline 0. Multiply by `letter.k` for pixels.
- A card's first word starts before the cut: `rise(f, -4, 1)` shows letters still arriving, good inside a film; the very first card must stand complete on frame 0, so use -16 there, or no entrance.
- `Cut` takes shapes out of a letter (bites, notches). `drop(f, land)` times the height gives a fall with one low hop. `eventsOf(film)` gives `E.card.event`.

## Sound

No music. A felt pulse and one soft low note per bar carry the film; every event has one small dry sound in D, at the moment of contact. Mute the bed where the film holds its breath: the opening, the signature moment, before the answer. The last chord is the first full chord of the film. Sounds: `bell button key tick thud tap tok paper flap stamp lift peel pop ring slide wood strike flame latch hinge air glow mallet chord`. In a run of letters, sound the first, one or two in between and the last. With a voice: `"beat": false`, use the sound tool for the effects only and mix the voice over them with `tools/mix.py`, effects 15 dB under the words.

## Other subjects it suits

A clinic (a word that breathes in), a bakery (a counter that rises), a bank (letters that weigh the same), a language school, a law firm, an architect, an app launch, a job advert, a museum. Change the objects, the pair of faces, the palette and the pace; keep the numbers above.

Other pairs that work: Inter Tight 800 with Newsreader italic; Hanken Grotesk 800 with Instrument Serif italic; Archivo 900 wide with Bodoni Moda italic. Other palettes: blush, aubergine, green; pale lilac, night violet, raspberry; stone, petrol, yellow.

## Checks

- [ ] Words alone, in order, make one thought; a stranger can say what it is about.
- [ ] `word_objects_check.py` has no fault. It measures the ink in the last third of a card, when things rest; look at the moves yourself.
- [ ] Every object says its word without help, and at phone size.
- [ ] No pair of letters touches by accident (rt, ra, ff, ta); no gap looks larger than its neighbours.
- [ ] No event later than 15 frames before the cut, except a light going out.
- [ ] First frame is a poster, something moves within 12 frames; all of the ending stands for 75 frames.
- [ ] Shadows are not cut off at the edge of an object's picture.

## Traps

- An object that is much thinner than the letters looks pasted in. Match its width to about two thirds of a stem.
- A flame on "cold" contradicts the word until the sentence says "no cold start". Read the whole line with the object in it.
- Small coloured patches on letters look like a rendering fault. An object needs a silhouette: a pole and a plate, not a tab.
- Fine lines in the accent turn into a pale tint on a phone. Six thick ridges, not twenty thin ones.
- A dark ink word in a beam of light must fit inside the beam at every letter.
- Coloured letters throw red slivers into steel; the script hides them from reflections.
- Metal seen from above looks like plaster unless its surroundings go from bright to dark across the zenith; the Blender script sets that up.
- Prerendered frames of a moving object belong to one set. After a change of material render all of them.

## Honest times (4 cores, no GPU)

Stills about 1 s each after 8 s start. Draft at half size 80 s for 28 s of film, full size 4 to 6 min. Blender stills 3 to 10 s, the tin animation 10 min. Copy and object ideas take longer than all the code. A whole film with two critic rounds: 2 to 3 h.

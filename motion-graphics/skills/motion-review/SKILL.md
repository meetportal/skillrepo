---
name: motion-review
description: Review Mail Infra motion graphics reels at every gate (styleframes, animatic, final) with a premium rubric and a slop checklist, and turn feedback on a reel into exact fixes. Use whenever someone sends notes on a reel made with any motion-* skill ("at 0:05 the logo is too small", "too fast", "it feels choppy", "the highlight looks like a bug", "make the CTA stay longer"), asks for a revision or a v2, or before delivering a first draft. Works with every style in this repo.
---

# motion-review

Every reel style in this repo shares one way of taking notes and one first-draft checklist. The style's own skill says what the scenes are; this skill says how to find and fix what a note points at without breaking anything else.

## A notes round

1. Make a new version, so the delivered file stays: `python3 tools/new_reel.py --from <NN> --id <next free number>-<language>-<slug>-v2 --comp <Name>V2`, then copy the old reel's voice files (`studio/public/vo/<old id>/`) into the new id's folder. When nobody has seen the file yet, keep working in the same reel.
2. Turn every note into frames: a time `0:05` is frame 150. Render the moment and its neighbours in one run: `cd studio && SCALE=1 node stills.mjs src/v4/reel<NN>/entry.ts <Comp> <out> 140 150 160`.
3. Match the note to a row below, fix only what the note touches, and keep every other timing, word and look exactly as it was. "Like before, but slower" means the same start frame with a longer duration.
4. If a note is unclear, pick the reading that fits the earlier notes, build it, and say in one line how you read it. People prefer seeing a version to answering questions.
5. Render (`tools/build.sh`, supersampled by default), read the `tools/qa.py` report, and reply with one line per note saying what changed.

When a note removes something, look at that stretch again: taking an element out often leaves a quiet second where it used to move. Fill it with the camera or the background, not a new element.

## Notes and their fixes

| The note says | What it usually means | Fix |
|---|---|---|
| "too fast", "make it longer" | entrances or moves land in under about 15 f | lengthen 1.5 to 2x (entrances 18 to 30 f, glides 30 to 48 f), keep the decelerating ease so they settle softly |
| "appears fast and then just stays", "stuck" | a burst of moves, then a long hold | overlap the actions, start the next beat sooner, keep a slow push on the scene; `qa.py` quiet seconds and holds point at it |
| "not smooth" (one move named) | the move starts or stops abruptly, or stops halfway and restarts | an in-out ease for moves from rest to rest, no stop inside a move, a longer duration |
| "choppy", "laggy", "frame drops" (nothing named) | slow moves stepping one pixel at a time | render with `SS=2` or `SS=4` in `tools/build.sh`; check you sent the final and not a `SS=1` draft |
| "confusing", "I don't get X" | two new things at once, or something with no label | one new thing at a time (move the second 15 to 30 f later); add a 2 to 4 word label and say you added it |
| "boring" (a fill, a list, a static card) | nothing happens while it fills or holds | give it a small story: items light up as a line passes, a check mark, a pulse ring, a slow push-in |
| "it just vanishes" | something fades out in place or is cut | keep it, move it off the frame, or hand it to the next scene |
| "it changes after it appears" | a late highlight, a reflow, a strong zoom on final text | highlight with the word, reserve widths, keep end-card text out of strong zooms |
| "the highlight looks like a bug" | the word is highlighted after the line landed | the highlight arrives with its word, nothing in the line moves after |
| "there's an outline that stays" | a ring left standing | rings grow and fade out in 24 to 30 f |
| "not centred" | something positioned from its corner, or uneven padding | centre with flexbox or `translate(-50%, -50%)`; equal padding |
| "hard to read", "too small" | small or thin text, a busy background | statements 110 px or more, interface text at least 36 px as seen after any zoom, a solid panel behind captions |
| "too much text" | body copy on screen | keep the headline, drop the description, make the headline bigger |
| "make the CTA stay longer" | the ending hold is short | lengthen the final hold so the call to action stays readable at least 2 s after it lands |
| "shorter, but not faster" | a beat too many | cut a whole sentence from the script and its scene; keep every speed; voice again |
| "the colour change looks bad" | a cross-fade between two colours | wipe the new colour in from one side over 12 f |
| "more emphasis on X" | X weighs the same as everything else | dim the rest to about 60 %, make X 10 to 15 % bigger, a pulse ring on it |
| "should land on the beat" | events are off the music | the music is 120 BPM, a beat every 15 f: move the event onto the nearest beat the voice allows |
| "music too loud / quiet" | levels | `MUSIC_DB` in the build command (-10 to -16), see `motion-sound` |
| "add a sound when X" | a sound effect on an event | a cue on that word in `reels/<id>/beats.json`, `python3 tools/beats.py <id>` |
| "make it like the other one" | reuse a scene's style | copy that scene's pattern (same eases, timings and sizes) instead of inventing a new one |
| "the voice sounds rushed", "robotic", "AI" | even gaps, a flat take, a narrator voice | raise `gap_after` on the lines, pin other takes, or change the voice, see `motion-voice` |
| "not clean", "no finishing" | small faults around landings, soft picture, judder | go through "Finish" in `motion-build` line by line with the frames open; list every fault with its time before fixing any |
| "looks like AI", "looks like a template" | defaults nobody changed | run the slop checklist below and fix every hit, starting with type, layout and the ending |
| "still looks like AI" after that | texture without a place: no surface, light or camera | for paper styles, shoot it on the desk ("Shoot paper on a real desk" in `motion-build`); for others, one real photo or a phone recording of the voice does more than another effect |
| "I only see half of it" | a partial preview went out | send whole reels; if a part must go out, say so before the link |

## Gates

Review early, when changes are cheap. Each gate has its own question.

| Gate | Look at | Pass when |
|---|---|---|
| Styleframes | three full-size stills (hook, decisive event, payoff) rendered from the real components | the rubric scores at least 18 of 24 and the slop checklist has no hits; the frames still read at 360 px wide |
| Animatic | key poses held on the voice and music, sound off first | a stranger can say who it is for, what is wrong and what to do, with the sound off |
| Final | the export, plus stills every 30 frames and on every transition | rubric at least 20 of 24, zero slop hits, the first-draft checklist below, and a blind reviewer's notes answered |

Blind review: give a fresh reviewer only the file (no brief, no script) and ask: what is this for, who is it for, what happens, where did your attention drift, what looks generic or machine made, score it on the rubric. Fix what two or more notes point at, then run it again.

## Premium rubric (0, 1 or 2 each)

1. Hook: frame one shows the viewer's situation and reads in under a second.
2. Idea: one promise, one tracked object, the device maps cleanly onto the mechanism.
3. Hierarchy: one focal point per frame, the most important word is the biggest.
4. Type: a display face with character, statements 110 px or more, tight tracking, at most two families.
5. Composition: the frame is filled edge to edge, layouts are left or off-centre, no floating small objects.
6. Colour and light: a limited palette, semantic red and green only, one light direction, real shadows.
7. Texture and finish: grain, material, no banding, no default glass and gradient blobs.
8. Motion: an easing family with weight, staggered siblings, one lead move at a time, settles, no pops.
9. Rhythm: varied beat lengths, holds on results, cuts on the music.
10. Proof: something is shown, not claimed, before the halfway mark.
11. Sound: a natural voice, a bed cut to picture, one designed sound per event, room under the voice.
12. Ending: the device or product reaches its end state, a spoken and written call to action, no end card.

## Slop checklist (any hit fails the gate)

- [ ] the same easing or spring on everything, or everything moving at once
- [ ] the same 20 px fade-up stagger on every element
- [ ] dark slate with a purple or blue blurred blob, glowing borders, glass on everything
- [ ] symmetric centred layouts in every scene, same radius and padding everywhere
- [ ] icons in rounded squares, sparkles, emoji used as icons
- [ ] placeholder data: "example.com", "John Doe", identical rows, perfect states only
- [ ] flat light, shadows in different directions, over-saturated colour
- [ ] a generic sans at medium weight and small size, default tracking
- [ ] copy a real founder would not say out loud ("supercharge", "all-in-one", "the X way")
- [ ] the same transition on every cut, every scene the same length
- [ ] a flat, evenly paced voice; stock library music that ignores the edit; no foley
- [ ] gradient banding, crushed text edges, text smaller than 36 px on screen
- [ ] a static logo end card, or the same ending as the previous reel
- [ ] a hook that does not lead into the story
- [ ] a list of three features in one sentence on screen
- [ ] large empty areas, or the subject smaller than half the frame
- [ ] a drawn sheet or card floating on a plain dark background with one soft shadow
- [ ] things stepping at 15 fps under a smooth camera; one object showing through another at a landing
- [ ] text and state the viewer must read outside x 70 to 1010, y 270 to 1300

## First-draft checklist


Before showing anything, look at stills of every scene start, every hand-off, the middle of every move and every landing, plus the `qa.py` report:

- [ ] something on screen by frame 6, text by frame 9; no quiet second before the final hold
- [ ] no ghosted text at a hand-off (look at the overlap frames)
- [ ] entrances settle softly (`settle` or `EASE.out`), `snap` only on clicks and toggles
- [ ] one new thing at a time; every text held at least 0.3 s per word plus 1 s
- [ ] highlights arrive with their words; nothing shifts after it lands; no rings left standing
- [ ] statements 110 px or more, interface text at least 36 px on screen, meaningful text inside x 70 to 1010 and y 270 to 1300
- [ ] no numbers or unapproved claims; "Mail Infra" in captions; captions or device text carry every spoken line
- [ ] every visual event on its word, cuts on beats, the call to action readable for at least 2 s at the end
- [ ] every landing looked at two frames before, on and after contact; nothing pokes through, nothing floats
- [ ] `qa.py`: spec has no problems, no pops outside cuts, no `judder` outside stop-motion styles, about -14 LUFS and a true peak at or under -1 dBTP on the export

The longer rules behind these are in `research/motion-bible.md`, `research/r6-premium-converting.md` and `research/r6-process.md`.

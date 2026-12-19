---
name: motion-review
description: Turn feedback on a Mail Infra motion graphics reel into exact fixes, and run the first-draft checks before anyone sees a reel. Use whenever someone sends notes on a reel made with any motion-* skill ("at 0:05 the logo is too small", "too fast", "it feels choppy", "the highlight looks like a bug", "make the CTA stay longer"), asks for a revision or a v2, or before delivering a first draft. Works with every style in this repo.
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
| "hard to read", "too small" | under 44 px, thin grey text, a busy background | at least 44 px (36 for mono), a solid darker colour, a card or clear area behind it |
| "too much text" | body copy on screen | keep the headline, drop the description, make the headline bigger |
| "make the CTA stay longer" | the end card is short | extend `END_LEN` in `timing.ts`; the end card holds at least 3 s |
| "shorter, but not faster" | a beat too many | cut a whole sentence from the script and its scene; keep every speed; voice again |
| "the colour change looks bad" | a cross-fade between two colours | wipe the new colour in from one side over 12 f |
| "more emphasis on X" | X weighs the same as everything else | dim the rest to about 60 %, make X 10 to 15 % bigger, a pulse ring on it |
| "should land on the beat" | events are off the music | the music is 120 BPM, a beat every 15 f: move the event onto the nearest beat the voice allows |
| "music too loud / quiet" | levels | `MUSIC_DB` in the build command (-10 to -16) |
| "add a sound when X" | a sound effect on an event | a cue on that word in `reels/<id>/beats.json`, `python3 tools/beats.py <id>` |
| "make it like the other one" | reuse a scene's style | copy that scene's pattern (same eases, timings and sizes) instead of inventing a new one |
| "the voice sounds rushed" | sentences run into each other | `tools/space_vo.py --gap 0.32` or more, then re-time with the new `words.json` |

## First-draft checklist

Before showing anything, look at stills of every scene start, every hand-off, the middle of every move and every landing, plus the `qa.py` report:

- [ ] something on screen by frame 6; no quiet second or hold before the end card
- [ ] no ghosted text at a hand-off (look at the overlap frames)
- [ ] entrances 18 f or longer, settling softly; no pops, snaps or bounces except the one success beat
- [ ] one new thing at a time; every text held at least 0.3 s per word plus 1 s
- [ ] highlights arrive with their words; nothing shifts after it lands; no rings left standing
- [ ] meaningful text at least 44 px, inside x 60 to 1020 and y 250 to 1650
- [ ] no unapproved numbers or claims; "Mail Infra" in captions; the gold CTA pill only on the end card
- [ ] every visual event on its word (`t(i)`), and the end card on the URL word for at least 3 s
- [ ] `qa.py`: spec has no problems, no pops outside cuts, about -14 LUFS and a true peak at or under -1 dBTP on the export

The longer rules behind these are in `research/motion-bible.md`.

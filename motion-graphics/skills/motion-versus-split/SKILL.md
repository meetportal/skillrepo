---
name: motion-versus-split
description: Build a voiced split-screen "hard way vs right way" reel (1080x1920, 30 fps) in Remotion with no footage and no 3D. A vertical divider with a VS badge splits a desaturated, jittery red-tinted world from a calm navy and green Mail Infra world; mirrored rows of the same four actions build on each side, the divider slides to give space to whichever side is talking, then sweeps all the way across for the payoff, and each side's envelope drops into a SPAM or INBOX tray. Use for any comparison script: wrong setup against right setup, before against after, us against the hard way (never against a named competitor).
---

# motion-versus-split

> **Build to `motion-build`.** This skill supplies the device, the scene ideas and the code starting point. Where it names fonts, text sizes, colours, safe zones, an end card, a script length or stock sounds, `motion-build`, `motion-brief`, `motion-voice` and `motion-sound` win: no Poppins or Lora, no `EndCard`, no library music.

Reference build: `reels/14-english-versus-split` (composition `VersusSplit`, code in `studio/src/v4/reel14/`, entry `studio/src/v4/reel14/entry.ts`).

Build: `GL=swangle CONC=2 ENTRY=src/v4/reel14/entry.ts OUT=out/v4 MUSIC=studio/public/music/arpent.mp3 MUSIC_START=80 MUSIC_DB=-9 tools/build.sh 14-english-versus-split VersusSplit mailinfra_reel14_versus-split_english 11.6`. Voice spaced by `reels/14-english-versus-split/pauses.py` (0.3 s at sentence ends, 0.5 s before each payoff word, 0.6 s before the URL; raw timings in `words_raw.json`); sound effects from `reels/14-english-versus-split/sfx.py`, cues and shots from `cues.py`.

## The look

- Two worlds, one frame. Left, THE HARD WAY: maroon to near-black radial ground, a drifting diagonal hatch, a red flicker and random red glitch lines, every row slightly rotated and jittering on twos, red X badges and a red strike through each row. Right, THE MAIL INFRA WAY: navy radial ground with a slow scrolling blueprint grid, a green glow that grows as the rows land, rows floating gently on a sine, green check badges.
- Divider: a white 10 px bar with a red-to-green glow and a white VS badge at the pill line; the glow widens and the badge tilts with the divider's speed.
- Labels are bold pills with a small "THE" kicker: HARD WAY in red, RIGHT WAY in green, which swaps to MAIL INFRA WAY (brand blue) on the spoken "Mail".
- Type: Poppins 800 for row words (52 px, two lines per row, each line wipes in left to right on its own word), Lora is not needed here.

## Recipe

1. Geometry: each side owns a content region between the safe bound and the divider (left: x 60 to divider minus 34, right: divider plus 34 to x 940). The side's 640 px column is centred in its region and scaled by region width / 640 (capped at 1), so a side that loses space shrinks and dims instead of being cut.
2. Divider keys: sweep in from the right on frame 0 to 500, slide to 780 on "The hard way", to 230 on "The Mail Infra way" (back-out overshoot, 16 to 18 frames), and fully off to the left on "Straight to the inbox" so the Mail Infra world takes the whole frame.
3. Rows: four mirrored pairs at the same y (domain, inbox, records, limit). Each row's tile animates its idea (an overloaded globe vs three globes splitting, a frozen inbox vs a warm one, a dashed shield with a question mark vs a solid shield that checks on "set", a gauge pinned in red vs a gauge settling in green).
4. Result: on "Straight" the rows dim, STRAIGHT TO wipes in above a 600 px box at the centre of the side, the envelope docked at the bottom flies up into it, and SPAM. or INBOX. slams in on the spoken word with a shake (spam) or a particle ring (inbox).
5. End: a cream iris with a green rim grows out of the INBOX box, then the reel's own end card (`endcard.tsx`).

## Sound

Synthesized: a band-swept whoosh with a sub tail for every divider move, a low hit when the divider lands, a dull saw buzz for each hard-way X, a big fail thud on SPAM, a two-note chime for each Mail Infra check and for INBOX, ticks for SPF, DKIM and DMARC, a sting on the iris and a final hit on the pill.

## Pitfalls

- Centre each side's content in its own region, not in its half of the frame, or the right side crosses x 900 and the left side touches x 0.
- Long labels (MAIL INFRA WAY, STRAIGHT TO THE INBOX) need their own font size; check them at the narrowest width they are shown at.
- Keep the losing side visible but small and dim; hiding it loses the comparison.

## Files

| Piece | File |
|---|---|
| Palettes, glyphs, gauge, envelope, tile, badge, wipe, pill | `studio/src/v4/reel14/parts.tsx` |
| Divider keys, worlds, rows, payoff box, sliver icon, intro title, iris | `studio/src/v4/reel14/index.tsx` |
| Word frames and beat constants | `studio/src/v4/reel14/timing.ts` |
| End card | `studio/src/v4/reel14/endcard.tsx` |
| Script, pauses, cues, shots, sfx | `reels/14-english-versus-split/` |
- Land a headline in the first 6 frames (here COLD EMAIL plus both pills); split colour fields and envelopes alone are not a hook.
- Never rotate the VS badge with the divider position; tilt it with the divider's speed so it is level whenever the split is still.
- No placeholder outlines: rows build from nothing on their words.
- A side under about 0.42 of the column shows only colour, texture and one icon; a shrunken copy of the list reads as illegible clutter.
- The payoff word is the biggest type in the section: about 60 % of the frame width, one container, a hit frame and a sub hit, with the list dimmed behind it and 0.4 s of silence before the word.
- Keep the end card's iris-colour glow to the first few frames, or it reads as a stain while the logo lands.
- Round 2 lessons: whip the divider in the first half second (to the side being named), give the talking side almost the whole frame, and make the envelope a courier that visits each row and is delivered into the front of the payoff box. Grow the box through the pause so the word lands on its last scale frame, clear the rows completely first, hold the payoff 0.8 s before any bloom, and never reveal heavy caps with a clip wipe.

## Make a new reel in this style

Start: `python3 tools/new_reel.py --from 14 --id <NN>-<language>-<slug> --comp VersusSplitNew`, then follow "Make a new reel in any style" in the README (script, voice, word indexes, stills, beats, render).

- Keep: a vertical divider with a VS badge, a desaturated jittery red world against a calm navy and green world, mirrored rows building on each side, the divider sliding to the winner.
- Change for the new idea: the two sides' labels and the four mirrored actions.
- Scene grammar: split hook; mirrored rows one per action pair; the divider slides; winner side fills; end card. Key every scene start to the first word of its sentence (`t(i) - 6`) and every hit to its own word.
- Script shape: a hard way and a right way with three or four mirrored actions; at most 50 words.
- Variations: side colours, row icons, the badge word.
- Fits: comparisons, old vs new, manual vs automatic.
- Check before rendering: stills of every scene and transition, meaning text at least 44 px, safe area x 60 to 1020 and y 250 to 1650, no numbers or claims, end card from the reference reel.

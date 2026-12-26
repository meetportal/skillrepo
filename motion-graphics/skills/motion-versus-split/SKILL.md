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

## Premium kit

`studio/src/v4/kits/split-desks-pro.tsx` is the premium version of this style, built on `kits/premium.tsx`. The flat red and navy halves become a true split screen shot like a cinematic comparison ad: two matching founder desks, each its own camera window, seen over the founder's shoulder (only the top of the head and the shoulders at the bottom edge, forearms and hands on the laptop keyboard). Both desks share one horizon line (the back edge of the desk) and one centre divider, with a split-flap day card at the top of the divider. The losing desk sits under harsh blue-white overhead light on grey laminate and gets messier each day (empty mug, sticky notes, a paper cup that tips over, crumpled paper, a stamped printout, a flicker on the last day); the winning desk sits in warm golden window light through blinds on walnut and gets calmer and tidier (papers squared away, notebook aligned and then open with ticks, a plant, a steaming mug). Each laptop screen is the story's device: one invented mail app, the same on both sides, with a tall screen that fills about 45 percent of the frame height inside each half and interface text at 44 to 60 px, so every word reads at phone size. Everything is 2D: no CSS 3D; the day card flip is two `scaleY` flaps with the faces swapped at the midpoint, depth is draw order and shadow. Use it instead of the flat halves for new versus reels; build to `motion-build`.

Example reel: `reels/159-english-versus-split/` (composition `SameMonday`, code in `studio/src/v4/reel159`: `index.tsx` holds the screen states, desk dressing per day, mirrored camera and divider, `timing.ts` the word frames, `sound.ts` the cues and shots). Monday: both compose screens, `willowrig.co` to five hundred contacts against `trywillowrig.com` to twenty. Left clicks Send and a giant counter races up; right sends with a "Warmed up" badge, rising warm-up bars and a calm ring counting a small number. The day card flips to Tuesday (Sent and Replies on the left, the first reply lands on the right), Wednesday (a red BOUNCED banner slams across the invoices; two more replies stack gently), Friday (the founder types how to get out of spam; the right calendar fills with call blocks over a reply card from Sophie Turner, "Booked Thursday! Bringing my team."). On "Same effort" both cameras pull back and both founders type the same words with the same hands; on "Different setup" the From lines light red and green, then the divider slides left and the warm desk takes the whole frame. Its screen shows the Mailinfra panel, then the camera pushes in until the screen is the call to action: Start free, a mailinfra.co button the cursor clicks, and the offer line.

| Component | Props | For |
|---|---|---|
| `SideWindow` | `x0`, `x1`, `cam` (`s`, `m`, `oy`), `mirror` (`-1` left, `1` right), `dim`, children | one side's camera window; children use scene coordinates with x relative to the laptop centre, and the window centres the laptop in whatever width it has, so sliding the divider re-frames both sides |
| `Room` | `tone` (`cool`, `warm`), `level`, `f` | wall, desk, horizon lip and light for one desk; `level` makes the cool desk harsher and the warm desk more golden |
| `Laptop` | `tone`, `f`, `keyTimes`, children | lid, bezel, tall screen (children use screen coordinates, 496 by 870) and the keyboard deck whose keys flash on `keyTimes` |
| `Founder` | `tone`, `f`, `keyTimes`, `lean` | over-the-shoulder founder: head, shoulders, sleeves, hands whose fingers press on `keyTimes`; give both sides the same times to show the same effort |
| `sideTint` | `tone`, `level`, `f`, `flicker` | the light colour cast over a side, passed to `SideWindow` as `tint` so it stays one unscaled window-sized layer; `flicker` dips the cool light on random frames |
| `DayCard` | `f`, `labels`, `flips`, `x`, `y`, `lift` | split-flap card on the divider; `lift` sends it off the top when the divider moves |
| `Divider` | `x`, `speed` | the centre bar with a cool and a warm glow that widens with speed |
| `StickyNote`, `Mug`, `PaperCup`, `Crumple`, `Paper`, `Notebook`, `Plant` | position, `rot`, `tone`, plus `text`, `full`, `tipped`, `stamp`, `open`, `grow` | desk dressing; hard shadows on the cool desk, soft long shadows on the warm one |
| `ScreenBar`, `Glyph`, `MiniCursor`, `Avatar`, `NotifyCard`, `Toggle` | | screen interface pieces at phone-readable sizes |
| `SideCaption` | `f`, `words`, `voAt`, `cx`, `width`, `y`, `max`, `from`, `to` | captions centred under the side being talked about, or across both |
| `Preload` | `extra` | hidden `Img` for the grain tiles and logos |

Making a reel: keep both cameras identical in scale and vertical offset so the horizon never breaks at the divider, and mirror any horizontal drift (both laptops move toward the divider as they push in). Dim the side that is not talking with an overlay inside its window, never by fading it. Change the day with a jump cut on the card flip: the desks change state on the flip frame and the cameras cut back to wide, then push in again. Put every story state on the laptop screens, one big thing per screen with no filler rows, and dress the desks so the mood reads without the screens. Keep sticky notes and props off the screen area and clear of the day card. For the ending, slide the divider all the way to one side and push into the winning screen until it fills the frame; the call to action is that screen.

Rules that keep it working: no CSS 3D and no filters on big layers; two scene windows only (never a stack of full-page copies), and no full-size overlays inside the scaled scene (tints go on the window through `tint`). Any image used as a CSS background (the grain) must also be in `Preload`. Check one real video render across the divider slide and the final push, not only stills.

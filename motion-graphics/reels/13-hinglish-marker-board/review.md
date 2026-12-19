# Reel 13 builder QA notes

Final (defect pass after review round 3): `deliverables/v4/mailinfra_reel13_marker-board_hinglish.mp4`, 28.4 s, -14.0 LUFS, -1.6 dBTP, one full render through light.sh. QA: no pops, no holds; frames 549 and 550 are mid-pan with motion blur.

Voice: Bella (Hinglish), 42 words, scribe-verified take; `tools/space_vo.py --gap 0.5` adds 8 sentence pauses (26.8 s). Music: hear-what-they-say.mp3 from 92 s (reels 05 and 07 use 0, reel 10 uses 31, reel 11 uses 62), bed at -12 dB.

## Build passes

1. First draft on a landscape board layout: every idea filled only the top half of the portrait frame, the intro text sat cropped at the top while the camera was on the wrong-way diagram, the end card arrived after a blank cream frame run.
2. Re-laid the board as one tall column per idea (intro, then wrong way below it; right way in a second column; brand and payoff below that), camera anchored at screen (480, 900) and keyed so the newest stroke sits around y 950 to 1150 with earlier lines above. The intro gained a hand-drawn envelope and an arrow down to the diagram; the end card starts 12 frames before the last eraser pass ends.
3. Stills: "Chalo," now writes from frame 0 (frame 0 had only a stroke); the intro arrow crossed the "saare emails" label and was rerouted.
4. Full build QA: empty frames 80 to 83 while the camera landed on an undrawn diagram; the domain circle now starts drawing as the pan lands (frames 60 to 99 re-rendered and spliced).

## Review round 1 fixes (blind score 6.5)

Findings in `reviews/reel13_r1/review.md`; checked with half-scale stills through light.sh.

1. Eraser teleport: the eraser now travels one continuous zigzag path (8 passes, 18 frames) with a short motion smear, and the drawing is revealed-masked along that exact path (an SVG mask stroke drawn with the same progress), so only what it passes over disappears; a faint ghost stays.
2. Unused frame: every beat is composed for the full portrait frame at rest (content between y 280 and 1490, diagrams centred around y 800 to 1300, drawings about 25 % larger).
3. Edge crops: the camera rests on three fixed pages and only moves between rests (two pans), so nothing live sits on a frame edge.
4. Scratch sound: marker sounds are short (0.18 to 0.3 s), low-passed twice around 7 kHz, cued only at stroke starts and 8 to 10 dB lower; the eraser is low-passed too.
5. SPAM box: 440 px wide with SPAM at 116 px centred inside; "seedha" sits left of the red arrow, clear of the envelopes.
6. Style clash: the eraser is drawn flat (ink outline, flat fills, no gradient or 3D shadow).
7. Unreadable zoom-out: removed. A fast pull-back pan lands straight on a new page: "Ye poora setup", a blue-boxed recap row of four doodles, then "Mail / Infra" at 240 px and "karta hai.".
8. Inbox icons: inboxes are trays with envelope stacks kept below a thick dashed green "safe limit" line; one extra envelope above the line is crossed out in red.
9. Transitions: eraser scrub (wrong way to right way), pan, pull-back pan, a big sticky note slapping on for the payoff, and a page flip that reveals the cream end card.
10. Hook: frame 0 already shows the finished "ek domain, saare emails, seedha SPAM" diagram with its red cross, it rewinds stroke by stroke while "board pe samjhaati hoon" is spoken, then redraws in sync with the explanation.

After the full render, QA found 4 blank frames between the scrub and the heading and 7 frames of an empty sticky: the scrub now ends as "Sahi tareeka?" starts, and the payoff sticky lands on "Safe" already carrying that word.

## Review round 2 fixes (blind score 6.5)

Findings in `reviews/reel13_r2/review.md`, compared with round 1; the structural ones first.

1. Eraser: one large flat ink eraser (160 x 470) on a three-pass path over 22 frames (about 230 px per frame instead of 600) with a horizontal motion blur, revealing the board exactly where its 500 px band passes; no ghost copies.
2. Unused frame: the camera follows the drawing. While a page holds only its first items (the heading and balloons, or the three sticky notes), it sits 230 to 450 px lower so those items are centred, then eases back as the page fills. The right-way page is laid out lower (balloons at y 860, baskets at 1100, "pehle warm" at 1268) and the sticky notes are bigger.
3. Cropped strokes at the top edge: pages are 1,900 px apart, so no previous drawing remains above a resting page.
4. Ghost of the wrong way: the erased drawing is cleared completely.
5. Diagram drawn twice: the cold open stays up; instead of a redraw, the hub pulses on "Ek domain", envelope tokens fly along the arrows into it on "saare emails", and the red arrow and SPAM box thump on "seedha spam".
6. The X: drawn on "spam." with an impact and a slap, held about 0.6 s before the scrub starts (0.5 s sentence pauses give the room).
7. "ek domain": the hub is 15 % bigger (232 x 192) and the label smaller (68 px).
8. Whip pan strobe: pans are 18 frame eases with a vertical motion blur scaled to camera speed.
9. Plastic sticky: the board reflection band is down from 50 % to 14 %, so the sticky reads as matte paper.
10. Mix: 0.5 s sentence pauses, no marker sound under the cold open, the cap click low-passed; marker sounds only at stroke starts.

## Defect pass (review round 3, blind score 7)

Hard defects from `reviews/reel13_r3/review.md`, each checked with half-scale stills at the cited moments before one full render.

- Eraser teleport (7.03 to 7.40 s): one wide flat ink eraser sweeps straight down the page in 26 frames and the drawing is clipped exactly above it (no zigzag, no blur, no jumps).
- Near-empty after the erase (7.4 to 9.5 s): the balloons start drawing as "Sahi tareeka?" finishes.
- Blank page after the whips (12.5 and 18.3 s): the rules page carries a "Sahi tareeka?" header, so it is never blank; "Ye poora setup" starts writing as the pan to the brand page lands.
- Small handwriting: "saare emails", "alag alag domains" and "har inbox ki" are 92 px.
- Stray strokes on the baskets (16.0 to 17.0 s): the basket crossbar is gone and the envelope stacks appear whole instead of drawing on stroke by stroke.
- Sticky notes alone (12.5 to 15.8 s): the rules page keeps the green header, with bigger notes lower on the page.
- Plate behind the hero sticky (24.9 s): the page flip is gone; the hero sticky's text fades as the note grows to fill the frame, and the end card fades in over it.
- End card hold: a local fast end card (`reel13/endcard.tsx`, 8 frame build, logo visible from its first frame).

## Known weaknesses

- QA flags frame 206 (heading just starting over the erased board) and frames 351, 522 and 523 (mid-pan) as low-content frames.
- A whiteboard is mostly white: frame coverage stays low by design, and the newest drawing sits in the middle band, so the lowest part of the safe area is often bare board.

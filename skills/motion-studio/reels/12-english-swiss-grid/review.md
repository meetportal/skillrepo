# Reel 12 builder QA notes

Final (review round 2 fixes): `deliverables/v4/mailinfra_reel12_swiss-grid_english.mp4`, 29.5 s, -14.1 LUFS, -1.7 dBTP. One full render through light.sh, then the cited moments were checked on the rendered frames and four short ranges (frames 88 to 104, 236 to 250, 322 to 338, 755 to 883) were re-rendered and spliced in. QA: frames 781 and 782 are the 2 frame handoff where the blurred logo arrives on cream.

Voice: Brian (English), 46 words, scribe-verified take; `tools/space_vo.py --gap 0.55` adds 8 sentence pauses. Music: arpent.mp3 from 90 s (reel 04 and 08 use 2.3, reel 06 31, reel 09 58), bed at -12 dB.

## Build passes

1. First draft written against the word timings, then stills of every shot at half scale: type widths all inside x 900 (DMARC at 176 px ends at x 720, DOMAINS. at 160 px at x 869), the content band runs y 380 to 1460, the caption zone stays empty.
2. Transition stills (4 per transition): column wipe, hard cut, row wipe, checker wipe, cell grow, hard cut and the reversed end wipe all clean, no leftover slivers. Fixed: the outgoing navy shot unmounted 5 frames before the checker wipe finished; the limits shot opened on 8 nearly empty frames (green block now lands at the wipe); the end card faded in only after the last wipe so 6 frames were blank cream (end card now starts 17 frames early under the wipe); the first end card proof line wrapped.
3. First full build: QA flagged 35 near-still frames in the auth shot and 22 in the opener. The domain circles under "on every domain." now arrive one per beat during the DMARC hold, and the orange block in the opener slides two columns left on a beat after SYSTEM. (with a paper snap).

## Review round 1 fixes (blind score 7)

Findings in `reviews/reel12_r1/review.md`; checked with half-scale stills through light.sh.

1. Empty cream frame before the result: the navy strip lands on the cut frame and SAFE one frame later (the cut moved to 3 frames before "Safe").
2. Empty blue panel: MAIL types on while the blue block is still expanding.
3. Glitchy exit: the result lines slide out whole to the left with a 2 frame stagger and the navy strip drops away; no slicing wipe.
4. and 5. Staircase wipe, seam and checkerboard: every wipe is now one antialiased block that grows out of the orange header marker (along the rule then down the frame, or down the marker column then across); SPF lands on the last wipe frame.
6. "and" removed from the auth list.
7. Ghost DOMAINS sits fully above the bottom rule (330 px, y 1105 to 1435).
8. Flat craft: a static paper fibre texture under the grain, blocks drift slightly against the type (parallax), blocks settle with a 4 % overshoot, circles, squares, ticks and icons pop with a spring.
9. Audio: sentence pauses raised to 0.45 s (`space_vo.py --gap 0.45`), a synthesized sub hit (`12-sub`) under MAIL INFRA and under SAFE DOMAINS., thumps land on each wipe.
10. Limit: the rule is 8 px and stops at x 770, "limit" sits on its right end clear of the bars, bars are narrower.

## Review round 2 fixes (blind score 7)

Findings in `reviews/reel12_r2/review.md`, compared with round 1; hard defects checked at each cited moment on the rendered frames.

1. Muddy exit: the result lines slide out and the navy strip drops away before anything else arrives; the end card (a local copy in `reel12/endcard.tsx` with an 8 frame build and the logo visible from its first frame) builds on clean cream.
2. Staircase wipe into the auth shot: now the same single straight block from the header marker as the other wipes (along the rule, then down), landing SPF, while the block finishes.
3. Unused bottom: the bottom rule sits at y 1640 and the graphics grow into it (module row, circles, bars to y 1580, the result strip, the brand tiles); text stays above y 1500.
4. Brand beat: MAIL INFRA at 262 px, the four chips start about 0.5 s sooner.
5. Ghost word: the whole word DOMAINS at 172 px sits below the caption, barely drifting.
6. Near-empty frames after wipes: SEPARATE and SPF land while their wipe is still closing; INBOXES lands on the cut frame.
7. WARMED and the slab: the slab is one column wide with a clear gutter.
8. Secondary type: header labels 50 px at about 80 % contrast; "each one on its own" 60 px.
9. Flat craft: titles land with a spring overshoot, on top of the existing block parallax and settle.
10. Air: sentence pauses 0.55 s; the sub hits under MAIL INFRA and SAFE DOMAINS. are 3 dB stronger.

## Known weaknesses

- The auth shot still counts about 24 near-still frames while DKIM and DMARC are spoken.
- The grid lines are faint at phone size; the system reads mainly through the header row and the hopping orange square.
- The Swiss look is deliberately still; reviewers who want constant camera motion may score pacing lower.

## Defect pass (reviews/reel12_r3)

Hard defects fixed, each checked with a half-scale still at the cited time:

- 8.0 to 11.0 s stray navy column on the right edge: removed.
- 7.97 s cream frame with only the header: INBOXES and the header land before the cut, and the inbox boxes scale from their own centres without overshoot, so they never overlap (8.5 s).
- 19.33 s blue wipe slicing SAFE LIMIT.: the Mail Infra wipe opens across the header first and comes down with a straight edge.
- 26.00 s empty frame and blurred ghost logo: the local end card starts 5 frames earlier with a circle reveal and the logo sharp from its first frame.
- Ghost DOMAINS watermark: removed.
- Small type: header labels 56 px, the Mail Infra tile labels in bold sans (50 px, the SPF, DKIM, DMARC tile on three lines at 46 px), "each one on its own" 68 px.

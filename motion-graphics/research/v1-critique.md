# v1 critique (frame by frame)

Measured with `tools/qa.py` on `mailinfra_reel01_spam-folder_hinglish.mp4` (v1) plus 30 fps strips around every page change.

| Problem | Evidence |
|---|---|
| Dead open | frames 0 to 5 empty, the first word lands at frame 7 at 100 px |
| Tiny content in a big empty frame | detail coverage 4 to 10 % of the frame in 8 of 9 shots; content spans 20 to 30 % of the frame height |
| Text on a background, no world | every shot is words floating over the same navy gradient; nothing in the frame is an object, a place or a product |
| No continuity | every page exits by blur-fading and the next one starts from nothing; no element carries across a cut, no match cut, no camera travel through space |
| Lone-word dead air | after each exit a single small word sits alone for about 11 frames |
| Muddy motion | slams use a 14 px Gaussian blur plus scale, which reads as smear, not motion blur; SPAM clips both frame edges for 2 frames (frames 96 to 97 edge clipping) |
| Pops | single frame jumps at frames 95, 543, 557 |
| Static holds | the list shot has 73 still frames out of 172; the brand shot 33 |
| Weak icons | 1.6 px stroke icons at 190 px read as thin outlines, not illustrations |
| Collisions | "cold" overlaps "Aapke" during its slam; accent words collided with neighbours |
| Audio | music bed by fixed volume curve, no voice processing (no EQ, compression, de-essing), SFX placed by hand without a cue sheet |
| Verification | only 1.25 fps contact sheets were checked before delivery |

Reel 2 (UI cards) shares the same root problems: small widgets inside one repeated card frame, cards swap with a blur, no object travels between ideas, and most of each card is empty space.

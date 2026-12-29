# 248-hinglish-shape-posters

Delivered: yes, as `shape-posters-v3-hinglish.mp4`.

- 28.0 s, 840 frames, 1080x1920, 30 fps, H.264 yuv420p bt709. Normal copy 3.5 MB (AAC 192k), Drive copy 6.59 MB (AAC 96k).
- Sound -14.1 LUFS, true peak -2.6 dB after encoding, bed 18 dB and effects 15 dB under the voice. Measured only, nobody has listened to it.
- Built on the lead's kit. New general parts are in the kit folder, see ENGINE-ISSUES.md. Sounds: `studio/src/v4/reel248/sounds.py` writes them into `film.json` after `poster_check.ts --write`.

**Critics** (a fresh one each round): 7.6, 7.6, 7.8, 7.8. The aim of 8.5 was not reached within four rounds. After the fourth mark the points it ranked were worked in once more (the jam clears from the door, the offices slide out of one another, two hard knocks, the old office recognisable again, the disc finds an open door at the end). That last version was checked by the maker only and has no mark of its own.

**Checks.** `poster_check.ts` without a fault, `flow_check.py` clean, `flashes.py` none, `qa.py` no pops, judder or empty frames; its edge and safe-area lists come from the forms that run off the frame on purpose, type is inside. Sheet at 6 frames a second over the whole film, the reworked transitions at 2 to 3 frames apart.

**Weak.**
- The voice is 7 percent faster than the recording, at the same pitch, to fit twelve sentences into 28 s.
- The last sentence is on screen about 20 frames before it is spoken, so that the end card stands long enough.
- "Roz thodi gaadiyan" is short, a second and a half; small brick discs on green are the lowest contrast in the film.
- On screen "Ab bhi nahi nikal rahe" stands beside a disc labelled "Invoices", the voice says "Ab invoices bhi nahi nikal rahe". On purpose, but it is a difference.
- Compared with film A by its posters and with film B by its storyboard only: different palette, typeface, idea and signature moment. Both B and C use dark green, B as night, C as the town.

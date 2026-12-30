# 253-hinglish-one-sheet
Delivered: yes, `one-sheet-v2-hinglish.mp4`.
- 1080x1920, 30 fps, 840 frames, 28.0 s. Drive copy 6.34 MB, normal copy 19.3 MB.
- Sound measured, not heard: -14.4 LUFS, true peak -1.8 dB in the Drive copy; bed 39 dB below full scale, voice at -22 dB.
- Checks: `sheet_check` clean, `flow_check` clean, no flashes, draft and final show the same picture on every frame, all stamps on the frame of their sound.
- Critics, four fresh ones: 7.6, 7.6, 7.6, 7.6. The aim of 8.5 was not reached. After the last one these were changed and not marked again: the block and its print now have the same angle, "Mana." covers its line, "Spam." is larger, the page reads "roz thoda", the close-up shows whole fields only.

Weak:
- The stretch from 338 to 462 is three quiet cards after each other.
- The paper is blank for about ten frames while the slip folds up after "Mana."
- What Mailinfra does is said only by "Alag domain." and the voice; the picture does not explain it.

For the lead: `stamper.tsx` (`Stamper`, `slab`, `fit`), later stamps lie on top, no hairline at creases, `strip` and `behind` in `reel253/film.ts` are worth taking into the kit. Details in `ENGINE-ISSUES.md`.
The voice is not in the folder: put track 146 into `studio/public/vo/`, then `tools/voice_lines.py reels/253-hinglish-one-sheet/voice-cut.json --out studio/public/vo/253-hinglish-one-sheet`.

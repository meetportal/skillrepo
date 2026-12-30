# 257-hinglish-live-edit

Delivered: yes. `live-edit-v2-hinglish.mp4`, 28.0 s, 840 frames, 1080x1920, 30 fps.
Sizes: normal copy 4.88 MB (AAC 192k), Drive copy 6.13 MB (AAC 96k).
Sound, measured only, nobody has listened: -14.1 LUFS, true peak -2.5 dB, voice about 14 dB over the effects.

Critic marks, each a fresh reader of stills and sheets: 7.6, 8.0, 8.1, 8.2. The aim of 8.5 was not reached in four rounds.
After the last one these were corrected and not marked again: no caret beside the words that come back, deleted text goes at once, a selection moves letter by letter, "Invoice bhi." leaves earlier, the last picture stands longer.

Checked: edit_check, flow_check, flashes and dropouts clean; every change frame by frame; sheet of 6 frames a second (before the last small corrections); 270 px width; digits; safe area. Film 256 still passes edit_check with the changed kit.

Weak:
- Without sound "Invoice bhi." has to be understood from "Bounce. Spam." above it.
- The picture shows that Mailinfra takes the place of the plan; that it does the setup is only spoken.
- The second "Reply aaya." stands 28 frames before the end; the offer is dimmed at frame 795.
- "Do hafte baad, reply aaya." leaves out words of the recorded sentence between its two halves ("terminal pe sirf ek line"), because this film has no terminal.
- Offer lines are typed a little ahead of the voice, so that they rest long enough.

Kit changes for the harvest are in ENGINE-ISSUES.md. Sources: `studio/src/v4/reel257/`. The voice comes back with
`voice_lines.py reels/257-hinglish-live-edit/voice-cut.json --out studio/public/vo/257-hinglish-live-edit --source <folder with the recorded tracks>`.

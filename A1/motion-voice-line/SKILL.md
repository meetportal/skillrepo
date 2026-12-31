---
name: motion-voice-line
description: Make a calm, exact brand film (1080x1920, 30 fps, 18 to 28 s) in Remotion in which the voice itself is the picture. One line across the frame trembles with the real recording, frame by frame, and becomes what it says. Its bars settle into the word, it opens to let a word stand in it, curls into a ring, sags, splits, falls away, lies dead flat when nobody answers, or swells until it fills the frame. Two flat fields, one line, one face. Use for voice line, sound wave film, spoken word film, voice becomes text, waveform typography, talking line, two voices, interview, podcast or radio spot, caller and host, silence, whisper, audio driven type, with a voice or with hummed syllables only.
---

# motion-voice-line

> This folder is complete: `studio/` and `tools/` beside this file hold everything the skill calls, and every path below starts here. The spoken takes are not in it (see Voice); what the line needs of them, `voice.json`, is.

Starter: `studio/src/v4/starter-voice-line/` ("Is she asleep?", hummed, 18 s). Kit: `studio/src/v4/kits/voice-line/`; every part on one sheet: `gallery.ts` (Commands).

## When to use, and when not

- Yes: somebody speaks and it matters how: advice, a confession, a call, two people, a question without an answer, a whisper, a lullaby, a name said aloud.
- No: chat bubbles with recordings (`motion-voice-notes`), a radio with hosts and a dial (`motion-radio-show`), a pulse or a monitor (`motion-vital-signs`), an even line that draws things without a voice (`motion-dot-and-line`), text whose letters change form (`motion-living-type`).
- Test: turn the sound off. Is the line still somebody who speaks, stops, and is answered? If it only decorates, take another skill.

## The look, as rules

1. **One line is the voice.** It moves only while its speaker speaks. In a pause it lies still, and that is a picture.
2. It is the edge of two flat fields, so the lower third is always in the picture. `field` gives the second.
3. Words come out of the line, stand on it or in it, and go back into it. Nothing flies in from outside.
4. One colour for one speaker. A second colour is a second voice, never decoration.
5. One face, one weight. No glow, no gradient, no player, no microphone, no pill with bars in it, no spectrum.
6. The line changes its form four to seven times in a film, each time because of a word.

| Thing | Value |
|---|---|
| Line | `w` 10 to 14; a thick one 24 to 40 for one scene |
| Voice | `amp` 30 quiet, 90 to 130 speaking alone, 160 loud; 20 to 40 near words; `swell` 20 to 60 |
| Place of the line | y 850 to 1250. Words above it, on it or in it |
| Word in the line (`bars`, `inline`) | baseline 0.35 of the size below the line |
| Word on the line (`rise`) | baseline 30 to 60 above it; with `amp` over 60 leave amp plus 40 |
| Key words | 200 to 380 px, one or two in a picture; second size at most half of it |
| Bars | `pitch` 22, `bar` 10; wide ones 40 and 22. Never under 16 and 7 |
| Contrast | words 4.5 to 1 on the field they stand on; second field within 1.5 to 1 of the ground |

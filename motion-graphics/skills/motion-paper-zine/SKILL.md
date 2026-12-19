---
name: motion-paper-zine
description: Build a voiced cut-paper zine reel (1080x1920, 30 fps) in Remotion with no footage and no 3D. Kraft and coloured paper scraps with torn white fibre edges, halftone envelope cutouts, masking tape, ransom-note letters in mixed Poppins and Lora italic, marker scribbles, rubber stamps, paper flames, all animated on twos with per-hold boil, and page transitions made of sliding sheets, a torn page and a slapped cover. Use for Mail Infra explainer reels (Hinglish or English) or any brand that wants a handmade, stop-motion feel.
---

# motion-paper-zine

Reference build: `reels/07-hinglish-paper-zine` (composition `PaperZine`, code in `studio/src/v4/reel07/`, entry `studio/src/v4/reel07/entry.ts`). Style reference: Nafay 3D "Zine Collage" and "Paper Craft" (`research/untrusted/r3/sheets/zine-collage.jpg`, `paper-craft.jpg`).

Pipeline: `tools/tts.py` (Bella, Devanagari say-tokens), `tools/space_vo.py --gap 0.28`, then

```
bash reels/07-hinglish-paper-zine/music.sh
GL=swangle ENTRY=src/v4/reel07/entry.ts OUT=out/v4 CONC=3 MUSIC=out/v4/07-music-wide.wav MUSIC_START=0 MUSIC_DB=-10 \
  bash tools/build.sh 07-hinglish-paper-zine PaperZine mailinfra_reel07_paper-zine_hinglish 3.4
```

`music.sh` cuts a steady 40 s section of the track (from 96 s) and widens it. DOM only: about two minutes at concurrency 3 on a GPU machine, about 14 minutes on the shared CPU box. Sound effects are synthesized by `reels/07-hinglish-paper-zine/sfx.py` (slap, tear, rustle, stamp, scribble, sheet, fire) and cued from frames by `cues.py`.

## Kit (`studio/src/v4/reel07/paper.tsx`)

| Piece | What it does |
|---|---|
| `paperFill(color)` | colour plus two SVG `feTurbulence` layers as data URIs: grain noise and long white fibres. No image files. |
| `torn(w, h, seed, rough, edges)` | clip-path polygon with jagged edges only on the sides you mark as torn; cut sides stay straight. |
| `Scrap` | a paper piece: white rim layer clipped with a gentle tear under a coloured layer clipped with a rougher tear, so the white fibre edge shows only on torn sides; drop shadow on a wrapper so the clip does not eat it. |
| `slap(f, at)` | four-hold pose table (scale 1.3, 0.95, 1.02, 1 with a rotation kick and lift). Pieces are slapped down, never eased in. |
| `boil(f, seed)` | per-hold jitter (about 1 px and 0.35 degrees) so everything breathes like paper under a rostrum camera. |
| `Ransom` | one torn scrap per letter, face, colour, size and tilt picked from a seed; auto-fits to 940 px. |
| `Strip`, `Tape`, `Halftone`, `Envelope` | torn caption strip with Lora italic accent, translucent tape with torn ends, code-drawn halftone dots, halftone envelope. |

Shots in `shots.tsx`; transitions in `index.tsx`, six kinds so no type repeats more than twice: `Fold` (the page folds away on its left edge), `Tear` (current page rips along a jagged slanted line, both halves fly apart over the next page), `Punch` (the next page punches through a rough hole that grows from the centre), `Sheet` (next page slides in from a side with a torn leading edge, used for the limit page and the end card), `Slapped` (the next page is slapped down whole like a cover), plus one hard cut on the burn. End card in `end.tsx` keeps the brand (cream, colour logo, gold `mailinfra.co` pill) but builds from taped scraps.

## Recipe

1. Step time globally: `f = frame - frame % 2`. Every key time is rounded to even frames (`ev`) so slaps land on a hold.
2. One paper colour per page and change it every shot (kraft, black, cream, sky, kraft, cream, pink, cream). This replaces camera moves as the cut grammar.
3. One hero idea per page, built by slapping pieces in on the spoken word: a ransom word, a prop, and at most one caption strip.
4. Physical verbs carry the story: scribble over the mistake, burn and tear the single domain, envelopes fall into a SPAM bin, cards taped in a fan, suns rise behind inboxes, tickets stamped SET, a taped knob slides into the safe zone, envelopes leave at an even pace.
5. Score the gestures, not the letters: one rustle per ransom word, slaps for pieces, a stamp for the big word, tear and sheet sounds on the transitions.

## Pitfalls found

- Ransom words overflow fast because every letter carries padding; always auto-fit to the safe width.
- A pink scribble disappears on pink paper; keep the mistake colour off the page colour.
- Stamps need to sit off the label (over the ticket edge) or they cover the word they approve.
- Keep the first frame full: the background scraps are on screen at frame 0 and the first letter slaps at frame 0.
- A full-frame `Sheet` needs its own drop shadow on an unclipped wrapper; the clip-path goes on an inner layer.
- Frame times must include the mix offset: `tools/mix.py` starts the voice at 0.2 s, so `t(i)` is the word start plus 6 frames. Without it every slap lands 6 frames before its word.
- Bring the page's props in with the transition and land only the words on the voice (ticket blanks slide in first, each label wipes in on its word); a page that waits for its first word shows 15 frames of bare paper.
- A stamp beside a label needs a gap of at least 40 px after the label's last letter at the stamp's rotated corner, and the scaled group must keep it inside x 880.
- Tape goes on scrap corners, never across letters; check the final page's tapes after any rescale.
- Pages with one ransom block should sit around y 900; move the whole block down rather than leaving the lower 40 % to bare paper.

## Rules from blind review round 2

- Ransom words drop whole: each letter lands 0 to 4 frames late (jitter), never one letter per 2 frames, or the word sits half built.
- Never cut to a near-empty page: tear the old page away over the new one, and land the new caption before it is revealed.
- Fill each container on its landing frame (ticket labels, warm bars, domain cards).
- Keep effects (flames, smoke, falling scraps) below the caption strip.
- Travelling props start and end inside the frame (a waiting pile, a landing stack), never half off the edge.
- Strike-throughs: two or three bold rough strokes with gaps, not a dense scribble.

## Make a new reel in this style

Start: `python3 tools/new_reel.py --from 07 --id <NN>-<language>-<slug> --comp PaperZineNew`, then follow "Make a new reel in any style" in the README (script, voice, word indexes, stills, beats, render).

- Keep: kraft and coloured paper scraps with torn fibre edges, halftone cutouts, tape, ransom letters, marker scribbles, stamps, everything on twos.
- Change for the new idea: the scraps per beat, the ransom words, what gets stamped or burned.
- Scene grammar: ransom hook; a burn or tear for the problem; scraps that build the fix; stamp; end card. Key every scene start to the first word of its sentence (`t(i) - 6`) and every hit to its own word.
- Script shape: 5 to 7 punchy sentences, Hinglish or English, with one stampable word each; at most 50 words.
- Variations: paper colours, cutout subjects, marker colour.
- Fits: myths, warnings, punchy tips.
- Check before rendering: stills of every scene and transition, meaning text at least 44 px, safe area x 60 to 1020 and y 250 to 1650, no numbers or claims, end card from the reference reel.

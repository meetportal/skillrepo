---
name: motion-marker-board
description: Build a voiced whiteboard explainer reel (1080x1920, 30 fps) in Remotion with no footage and no fake hand: marker strokes draw on along slightly wobbly hand-drawn paths, hand-lettered words appear letter by letter, sticky notes slap on, red crosses mark the wrong way and green ticks the right way, an eraser wipes between ideas, and a slow camera drifts, scrolls and pulls back across a tall board. Use for Mail Infra "let me explain on the board" reels in Hinglish or English, or any brand that wants a friendly teacher-style short.
---

# motion-marker-board

> **Build to `motion-build`.** This skill supplies the device, the scene ideas and the code starting point. Where it names fonts, text sizes, colours, safe zones, an end card, a script length or stock sounds, `motion-build`, `motion-brief`, `motion-voice` and `motion-sound` win: no Poppins or Lora, no `EndCard`, no library music.

Reference build: `reels/13-hinglish-marker-board` (composition `MarkerBoard`, code in `studio/src/v4/reel13/`, entry `entry.ts`). Voice: Bella (Hinglish) with `tools/space_vo.py --gap 0.3` (8 sentence pauses, 25.2 s). Cues and shots from `reels/13-hinglish-marker-board/cues.py`, sfx from `sfx.py`. Build (machine rules: lock, CONC 2):

```bash
GL=swangle CONC=2 ENTRY=src/v4/reel13/entry.ts OUT=out/v4 MUSIC=studio/public/music/hear-what-they-say.mp3 MUSIC_START=92 MUSIC_DB=-12 \
  tools/build.sh 13-hinglish-marker-board MarkerBoard mailinfra_reel13_marker-board_hinglish 6.4
```

## Board and camera

- One board in board pixels (2600 x 3400), transformed as a whole: `translate(480 - x z, 900 - y z) scale(z)`, so the camera target always lands at screen (480, 900), the centre of the safe area. Keyframes ease in and out with a geometric zoom blend plus a few pixels of sine drift, so the board never freezes.
- Lay the board out portrait: one idea per column about 840 board px wide and 1,100 to 1,500 tall. A landscape layout leaves the lower half of every frame empty.
- Keep the newest stroke around screen y 950 to 1150 with the earlier lines still visible above; scroll down as the explanation grows, pull back (z about 0.6) for the summary, push in again for the payoff.
- Board look: off-white `#F8F8F5`, faint ghost marks from old erasures (rough grey strokes at 7 %), a broad soft reflection band in screen space that shifts with the camera, a light inner vignette and 4 % grain.

## Kit (`board.tsx`)

| Piece | What |
|---|---|
| `roughLine`, `roughEllipse`, `roughRect` | seeded perpendicular jitter, smoothed with quadratic midpoints; ellipses overshoot their start like a real hand; rectangles overshoot their corners |
| `Stroke` | draws a path on with `pathLength=1` dash offset, slightly eased so the marker speeds up and slows down |
| `Arrow`, `Cross`, `Tick`, `Dashed` | curved arrow with the head drawn after the shaft, two-stroke red cross, one-stroke green tick, dashed limit line revealed through a drawn mask |
| `Hand` | Poppins ExtraBold or Lora Bold Italic, letters appear one by one (each whole, never half drawn) with seeded rotation and baseline jitter |
| `Sticky` | yellow note that drops from 1.35x with a lift shadow, slaps flat with a small wobble, folded corner |
| eraser | three horizontal passes (alternating direction) clip the erased group with an `evenodd` hole path, the felt block rides the active pass, a 5 % ghost stays behind |

## Story shape (reel 13)

1. "Chalo, board pe samjhaati hoon." The cap clicks off, an orange swoosh and "Chalo," are already drawing on frame 0, then an envelope doodle and an arrow pointing down.
2. Wrong way: one circle "ek domain", six envelopes with arrows into it, a red arrow down to a red SPAM box, a red cross over the domain. The eraser wipes it in three passes.
3. Right way, a new column: "Sahi tareeka?" in green, three globe doodles (domains), an inbox under each with orange marker hatching for "warm", three sticky notes SPF, DKIM, DMARC with green ticks on "set", then bars under a dashed green limit line with a tick.
4. Pull back: "Ye poora setup", a brand blue box drawn around the whole right way, "Mail Infra" in brand blue, underlined, "karta hai."
5. A big sticky note slaps over the page on "Safe", "domains. Scalable sending." write onto it with an orange underline, then the whole board page flips up and away to reveal the cream end card.

## Rules from the blind review

- Hook with the problem already drawn on frame 0, then rewind it (drive every stroke and letter with a progress floor: hook up, rewind down, then the normal write-on).
- Compose each page for the full portrait frame and let the camera rest on pages; move only between rests.
- Erase along one continuous scrub path and mask the drawing with that same path; never cross-fade.
- Keep every prop in the drawn, flat style (flat eraser, flat sticky shadows); no glossy 3D objects on a line board.
- Marker sounds only at stroke starts, short and low-passed, well under the voice.
- Use the board's own objects as transitions: eraser, pan, a sticky slap, a page flip into the end card. Never repeat one more than twice.
- Inboxes read as trays with envelopes, never as empty rectangles.

## Rules

- Brand blue only for Mail Infra items (the box, the name and its underline); red only for the wrong way, green for the right way, orange for emphasis.
- Text that matters at 64 board px or more at zoom 0.9 to 1.0 (56 px or more on screen); only the summary pull-back shrinks it, and by then it has been read.
- Start the end card 12 frames before the last eraser pass ends, or the frame goes blank cream.
- Decoration never crosses a label: route arrows around words (the intro arrow first crossed "saare emails").

## Sound

`studio/public/sfx/13-*.wav`: marker strokes in three lengths (band-passed hiss with a flutter and a faint squeak), cap click, eraser swipe (felt noise in three strokes, stereo offset), sticky-note slap (noise crack plus a low body). Shared `impact` under the SPAM cross and the end, `whoosh` on camera moves, `ding` on the CTA pulse.

## Make a new reel in this style

Start: `python3 tools/new_reel.py --from 13 --id <NN>-<language>-<slug> --comp MarkerBoardNew`, then follow "Make a new reel in any style" in the README (script, voice, word indexes, stills, beats, render).

- Keep: a whiteboard with wobbly marker strokes drawing on, hand-lettered words letter by letter, sticky notes, red crosses and green ticks, an eraser wipe between sections.
- Change for the new idea: the drawings per section, the notes, what gets crossed and ticked.
- Scene grammar: title hook; the wrong way drawn and crossed; eraser; the right way drawn and ticked; summary; end card. Key every scene start to the first word of its sentence (`t(i) - 6`) and every hit to its own word.
- Script shape: a teacher explaining: problem, why, fix, summary; at most 50 words.
- Variations: marker colours, board colour (white, glass, chalk), drawing subjects.
- Fits: how-to explainers, comparisons, step lists.
- Check before rendering: stills of every scene and transition, meaning text at least 44 px, safe area x 60 to 1020 and y 250 to 1650, no numbers or claims, end card from the reference reel.

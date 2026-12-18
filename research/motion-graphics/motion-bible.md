# Motion bible (v2)

The rules every v2 shot follows. Distilled from `web-premium-motion.md` (119 sources), `yt-reference-breakdowns.md`, the tutorial notes, and `lottiefiles/motion-design-skill` (MIT, read as reference). 30 fps throughout; "f" = frames.

## One easing family

| Use | Curve | Code |
|---|---|---|
| entrances, reveals, landings | M3 emphasized decelerate (0.05, 0.7, 0.1, 1) | `EMPH` |
| exits | M3 accelerate (0.3, 0, 1, 1) | `ACCEL` |
| on-screen moves, camera | M3 standard (0.2, 0, 0, 1) for short, (0.65, 0, 0.35, 1) for long camera arcs | `STD`, `IN_OUT` |
| ambient drift | sine | `Math.sin` |
| never | linear motion, cartoon elastic, preset spins | |

Overshoot: 0 to 2 % on brand objects and type. One success beat per reel may overshoot 5 to 10 % (the final inbox landing / green seal set).

## Timing at 30 fps

| Element | Frames |
|---|---|
| tag, badge, icon | 8 to 12 |
| word or line reveal | 10 to 14 |
| object move inside a shot | 12 to 24 |
| hero reveal | 18 to 36 |
| shot transition (whip, zoom-through, mask) | 12 to 16, swap at peak speed |
| hold after a move settles | 6 to 10 before the next big change |
| exits | 65 to 75 % of the matching entrance |
| type on screen | at least max(25, chars / 20 * 30) |

## Choreography

- Lead with the hero: the hero object moves first and furthest; supporting elements follow 2 to 4 f later and move less.
- Children trail the parent 2 to 4 f (follow-through); a secondary reaction 1.5 to 3 f after the primary.
- With 3 or more animated elements, at most a third move at once.
- No move travels more than a third of the screen without an arc or a speed change.
- Counter-motion: when the hero enters, the background drifts the other way at 20 to 30 %.
- Depth layers: background 0.2x, mid 0.5x, hero 1.0x. Type never parallaxes.
- No frame is fully static before the end card: 1 to 3 % push per shot plus a 2 to 4 px drift.

## Transitions

- Every cut is carried by an object or the camera: whip pans with motion blur, an object that becomes the next scene, a zoom-through, or a mask in the shape of the hero. Never a fade to an empty frame.
- The swap happens at the fastest frame of the move.
- One lighting arc: problem shots are cold and low key with a red or neutral rim; the brand turn brings a warm key and blue brand rim; the solution is evenly lit.

## Type in the frame

- Hero headline 120 to 160 px Poppins ExtraBold, tracking -0.03 em; secondary 64 to 90 px; nothing meaningful under 48 px.
- One accent word per line in Lora Italic, accent orange (or red for a mistake, green for a fix).
- Safe zone x 65 to 960, y 270 to 1500. The 3D hero sits in y 800 to 1400, headlines in y 300 to 760.
- Type interacts with objects: a word may sit behind the hero (depth), fall into the folder, or land on a row.
- Word reveals are masked rises; exits are masked rises out (up), never blur fades.

## Hand-offs and things that have landed

- Something moves at all times. No stretch of 30 f or more before the end card where nothing changes; `tools/qa.py` lists these as quiet seconds and holds.
- Overlap beats: the next entrance starts while the last one is still settling. A burst of moves and then a long hold reads as "fast, then stuck".
- No ghosted text at a hand-off. Two text layouts cross-fading over each other look like a mistake: the outgoing text leaves first (a 10 to 14 f lift and fade) while the new text arrives somewhere else, or one wipe covers the old scene at full strength until it is fully covered.
- No stop inside a move. A move that passes through a point keeps its speed through it; easing to rest and starting again reads as a stutter.
- A highlight arrives with its word. Never highlight a word after its line has landed, and never shift neighbouring words afterwards.
- Rings ring out. A pulse ring grows and fades in 24 to 30 f and is gone; a ring left standing looks like a bug. Rings are centred on what they mark.
- Numbers that change keep their width (tabular figures, reserved width), so nothing beside them moves.
- Colour changes are wipes, not cross-fades: a fade from grey to the accent shows a muddy middle for several frames.
- Dim what is done: when attention moves on, finished elements ease to about 60 % opacity and stay. No blur.
- A fill or progress line gets a small story: steps light up as the line reaches them (compute the frame where the eased line passes each step, never guess it).
- Reading time: text holds at least 0.3 s per word plus 1 s before it moves or leaves.

## Smooth slow moves

Browsers put text and edges on whole pixels, so a slow drift or a gentle zoom steps one pixel at a time and looks choppy. `tools/build.sh` renders every frame at 2x and shrinks it back with an area filter (`SS=4` for shots that are mostly slow drift, `SS=1` for a fast draft), which turns the steps into fractions of a pixel.

## Sound

- Music at 120 BPM so a beat is 15 f; big cuts land on beats where the voice allows.
- Voice chain: high-pass 80 Hz, light FFT denoise, -2.5 dB at 250 Hz, +2 dB at 3.2 kHz, air shelf, de-esser, 3:1 compression, limiter.
- Music ducked 12 to 18 dB under the voice by sidechain; up on the end card.
- Few SFX, each tied to a visible event: whoosh on whips, one impact on the spam landing, a soft tick per seal, one glint on the logo, a riser into the end card. Each 8 to 14 dB under the voice.
- Master -14 LUFS, true peak at most -1.5 dBTP.

## Verification

Each shot is checked on its 30 fps strip (first 10, middle, last 10 frames) and by `tools/qa.py`: no empty frames, no edge clipping, no single-frame pops outside planned cuts, no holds over 40 f before the end card, content covering a real share of the frame. Then an independent reviewer with no context scores the reel, and the scores drive the next pass.

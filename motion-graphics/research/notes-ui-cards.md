# Notes: animated UI cards / SaaS dashboard reels

Target: vertical 1080x1920, 30 fps, Remotion. Navy UI cards (gauges, bars, checklists, toggles, flowing items, counters
without real numbers) synced to a voiceover, with short kinetic captions above the cards.

## 1. Sources

| id | channel | title | url | what it covers |
|---|---|---|---|---|
| NPpeX_Suhpg | Sharp Motion | The Full SaaS Animations Masterclass in After Effects | https://www.youtube.com/watch?v=NPpeX_Suhpg | Blurred gradient backgrounds, a counter with glow and camera drift, a 12-card fly-in grid with glass, a full search-bar explainer (pill entrance, click arrow, typewriter, response card, typing dots, card morph) |
| VJRrD6N7zjM | Motion Mirror | Clean UI Dashboard Animation in After Effects | https://www.youtube.com/watch?v=VJRrD6N7zjM | Dashboard reveal through a growing rounded mask, Y-rotation wave across panels, hinged 3D panel unfold, staggered inner widgets, rotating border stroke, gradient bg drift, grain |
| zWbLfFA9l8s | Joseph, Video Editing | How to Edit Viral SaaS Animations in 2026 | https://www.youtube.com/watch?v=zWbLfFA9l8s | Soft gradient bg, per-word text animator, icon tiles with layered shadows and inner glow, glass cards popping from two sides, circle wipe transition, 3D cursor with hover reactions, camera moves |
| Cz-GcIITNrs | Joshua Craigie | 10 Motion Design Principles Every Animator Needs | https://www.youtube.com/watch?v=Cz-GcIITNrs | Timing/spacing, easing, mass, anticipation, arcs, squash, follow-through, exaggeration, secondary motion, appeal |
| f393grXJn9E | MoSidd | Full Remotion Tutorial to Create Insane Motion Graphics | https://www.youtube.com/watch?v=f393grXJn9E | Remotion workflow in frame ranges, staggered bar chart, easing comparison, div-as-camera punch-ins with holds, VO-first scene splitting, slow push into fast fly-through with blur burst, grain |

## Conventions used below

- AE tutorials give frame counts; they are treated as 30 fps frames. Seconds are converted at 30 f/s.
- AE pixel values come from 1920x1080 comps; card-level values (shadows, strokes, blur) map roughly 1:1 onto a 1080-wide frame.
- "Bounce" in the AE tutorials means an overshoot preset; in Remotion that is a spring with overshoot.
- "Fast ease" / "start fast end slow" means a steep start and a long settle (expo out).
- Shared Remotion constants (used by name below):
  - `OUT = Easing.bezier(0.16, 1, 0.3, 1)` (expo out, entrances)
  - `INOUT = Easing.bezier(0.65, 0, 0.35, 1)` (moves between two rest states, camera)
  - `IN = Easing.bezier(0.7, 0, 0.84, 0)` (exits, wipes that must cover the screen)
  - `POP = { damping: 12, stiffness: 180, mass: 0.7 }` (visible overshoot, about 5 to 8 percent, settles in about 18 to 22 frames)
  - `SOFT = { damping: 20, stiffness: 140, mass: 1 }` (barely any overshoot)
- Items marked "derived" have no number in the sources; the number is my translation of the principle.

## 2. Rules

### Card build-ons (how a card and its children appear)

- **Container first, contents after, contents zoom inside the mask.** The dashboard card grows as a rounded mask while
  the content inside scales from 1.7 down to 1.0; inner widgets start after the shell is mostly in.
  Numbers: shell 20 to 30 frames with OUT; inner scale 1.7 -> 1.0 over the same span; children begin around frame 20.
  Source: VJRrD6N7zjM [04:24], [04:56]. Remotion: outer div with `overflow: hidden` and animated `clipPath: inset(...) round 32px`
  (or width/height); inner div `scale(interpolate(f, [0, 25], [1.7, 1], {easing: OUT}))`.
- **Children rise and fade in, offset from each other.** Each inner widget moves up from a Y offset with opacity 0 -> 1,
  eased, then the copies are offset in time. Numbers: 30 frames per child in the source; use 18 to 24 frames, Y offset
  24 to 40 px. Source: VJRrD6N7zjM [12:19], [12:35]. Remotion: `const t = f - i * STAGGER;` then
  `translateY(interpolate(t, [0, 20], [32, 0], {easing: OUT, extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}))`.
- **Stagger siblings by 3 frames.** Card grid, typing dots and similar siblings are offset by 3 frames each; the chart
  uses "a few frames" per bar. Numbers: 3 frames for small items (dots, rows), 4 to 6 for big cards; keep a full cascade
  under about 20 frames so it reads as one gesture (derived cap). Source: NPpeX_Suhpg [13:31], [22:16]; f393grXJn9E [08:20].
  Remotion: `delay = i * 3` passed into `spring({ frame: f - delay, fps, config: POP })`.
- **Cards fly in from in front of the camera.** Twelve 3D cards start pushed toward the viewer (off-frame) and settle back
  with a sharp ease-out. Numbers: 30 frames (second 2 -> 3), 3-frame stagger. Source: NPpeX_Suhpg [10:39], [13:31].
  Remotion: parent `perspective: 1400px`; child `translateZ(interpolate(t, [0, 24], [700, 0], {easing: OUT}))` plus opacity 0 -> 1 over first 6 frames.
- **Pill/search bar hero entrance, hold, settle.** A fully rounded bar rises from the bottom while scaling to 2.3x and
  centering, drifts sideways during the hold, then settles slightly smaller. Numbers: entrance 20 frames, hold 60 frames
  with slow horizontal drift, settle 30 frames to 0.9x. Source: NPpeX_Suhpg [14:35], [14:50], [15:07].
  Remotion: `borderRadius: 9999`; scale via `interpolate(f, [0, 20, 80, 110], [1, 2.3, 2.3, 2.07])` with OUT on segments.
- **Icons and badges pop with overshoot on position, scale and rotation together.** The tile comes up from below, scaled
  down and rotated, all three properties bounced. A circle behind text starts at scale 0, rotation -14 deg.
  Numbers: rotation -14 deg -> 0, scale 0 -> 1, spring POP. Source: zWbLfFA9l8s [04:51], [05:39].
  Remotion: one `spring` value `s` drives `scale(s)`, `rotate((1 - s) * -14 deg)`, `translateY((1 - s) * 60px)`.
- **Two-sided glass card entrance.** Icon and its shadow arrive from opposite sides, the label scales up, the card body
  slides in from the left with a small rotation; everything bounced and slightly delayed. Numbers: card rotation about
  -6 deg -> 0 (derived), 3 to 4 frame delays. Source: zWbLfFA9l8s [14:09], [14:25], [14:41].
- **Hinged panel unfold.** A second panel pivots on its edge from rotateY 110 deg to flat, while a parent rotates,
  scales and repositions the pair. Numbers: 110 deg -> 0 over about 30 to 45 frames, INOUT. Source: VJRrD6N7zjM [07:30], [07:52], [08:09].
  Remotion: `transformOrigin: 'right center'`, `rotateY(...)`, parent `perspective: 1600px`, `transformStyle: 'preserve-3d'`.
- **Rotation wave across panels.** One controller value drives each panel's Y rotation with an index-based offset,
  so panels settle in a ripple. Numbers: controller -110 -> 0 over 60 frames. Source: VJRrD6N7zjM [00:45], [02:43].
  Remotion: `rotateY(base(f - i * 4) * (1 + i * 0.15))` where `base` interpolates -110 -> 0 with INOUT.
- **Card morph from an anchor corner.** A small chip grows into a large card anchored at its left corner; scale uses a
  sharp ease, size/position use ease in-out. Numbers: 15 frames to 3x. Source: NPpeX_Suhpg [21:11], [21:26].
  Remotion: `transformOrigin: 'left top'`; animate width/height with INOUT and a scale bump with OUT.
- **Kinetic caption words.** Per-word animator: each word starts offset, blurred 10 px, at 30 percent opacity and tinted
  accent, then resolves; words ramp in by index. Then the caption block slides left in eased steps as new words arrive.
  Numbers: blur 10 -> 0, opacity 0.3 -> 1, 3 to 4 frame per-word stagger, 8 to 10 frames per word (derived).
  Source: zWbLfFA9l8s [02:59], [03:15], [03:30]. Remotion: split caption into spans; per span `filter: blur()`,
  `opacity`, `translateY(12px -> 0)`, `color` interpolated from accent to white.

### Data animations (bars, gauges, lines, counters, checklists)

- **Order: frame, then axis, then bars, then labels.** Headline and source land first, then the axis, then bars grow
  from the left one after another, then values. Numbers: bar 20 to 25 frames with OUT, 4 to 6 frames apart (derived from
  "a few"). Source: f393grXJn9E [08:20], [08:37]. Remotion: `scaleX` with `transformOrigin: 'left'`, or width interpolate.
- **Data uses ease-out or ease in-out, not spring.** Spring pop on bars reads cartoonish for serious content.
  Source: f393grXJn9E [10:14], [10:46]. Remotion: bars and gauges use OUT; keep POP for icons, ticks and badges only.
- **Counter decelerates into its final value.** Counter 0 -> 99, eased so it slows at the end. Numbers: 40 to 50 frames.
  Source: NPpeX_Suhpg [06:07], [06:38]. Remotion: `Math.round(interpolate(f, [0, 45], [0, 99], {easing: OUT}))`.
  For unlabeled counters, show a percent or score without units claiming a real stat.
- **Counter stays centered when digit count changes.** Source re-centers the number by hand when it goes from 2 to 1 digit.
  Source: NPpeX_Suhpg [06:38]. Remotion: `fontVariantNumeric: 'tabular-nums'`, `textAlign: 'center'` in a fixed-width box.
- **Counter glow and outline.** A blurred copy behind (blur 10, scale 1.2) and an 8 px white outline copy, plus a bounce
  entrance. Source: NPpeX_Suhpg [06:55], [07:43]. Remotion: stacked spans; back span `filter: blur(10px)`,
  `scale(1.2)`, opacity 0.6; outline via `WebkitTextStroke: '8px #fff'` and transparent fill.
- **Gauge or progress ring as an animated stroke.** Trim-path stroke with end at 30 percent and an animated offset gives
  a rotating edge; stroke width grows from 0; tapered ends. Numbers: segment 30 percent of perimeter, stroke 10 px.
  Source: VJRrD6N7zjM [05:50], [06:09], [06:25]. Remotion: SVG circle/path, `strokeDasharray = len`,
  `strokeDashoffset = len * (1 - p)`, p via OUT over 30 to 40 frames; `strokeLinecap: 'round'`.
- **Status flash inside a bar or button.** A gradient sweeps through the element in screen blend, in and out.
  Numbers: 10 frames in, 10 frames out. Source: NPpeX_Suhpg [17:31], [18:03]. Remotion: absolutely positioned gradient
  div, `mixBlendMode: 'screen'`, translateX across, opacity 0 -> 1 -> 0. Use for "warm-up complete", "DKIM passes".
- **Checklist rows (derived).** Treat each row as a staggered child (rise + fade, 3-frame stagger), then draw the tick as
  a stroke and pop its circle with POP 4 frames after the row lands. Source principle: VJRrD6N7zjM [12:19] (child build),
  VJRrD6N7zjM [06:09] (stroke draw), Cz-GcIITNrs [03:46] (secondary motion: the row nudges 2 to 3 px when the tick lands).
- **Typing dots.** Three dots bounce up 6 frames, down 6 frames, repeated, 3-frame offset between dots, fade in over
  3 frames, removed 3 frames before the card morphs. Source: NPpeX_Suhpg [21:43], [22:16], [22:34].
  Remotion: `translateY(-Math.abs(Math.sin(((f - i * 3) / 12) * Math.PI)) * 8)`.
- **Typed input.** Text types into a field, then a color pass sweeps over the typed text 3 frames later with ease, then
  the text fades. Source: NPpeX_Suhpg [19:04], [19:36], [19:53]. Remotion: `text.slice(0, n)` with n from interpolate;
  use for domain names or mailbox addresses.
- **Flowing items along a track.** One continuous move across stops with no cuts, holding at each stop, with a highlight
  marker appearing per stop. Numbers: about 45 frames hold per stop. Source: f393grXJn9E [12:11], [13:00].
  Remotion: precomputed stop list; `x = interpolate(f, stopFrames, stopXs, {easing: INOUT})`.

### Cursor, click, hover and toggle interactions

- **Cursor look.** Light gradient fill, a hard dark drop shadow at full opacity with about 11 px offset, slight 3D tilt
  (rotateY 4, rotateX -7). Source: zWbLfFA9l8s [19:13]. Remotion: SVG arrow, `filter: drop-shadow(5px 10px 2px #0b1730)`,
  wrapper `rotateX(-7deg) rotateY(4deg)` under perspective.
- **Cursor moves in two layers.** The cursor eases slow-in slow-out while a parent adds a second slower drift and its
  rotations change during travel; both curves eased. That gives arcs, not straight lines. Source: zWbLfFA9l8s [19:29],
  [19:46], [20:02]; Cz-GcIITNrs [02:09]. Remotion: x with INOUT, y with a different curve (e.g. OUT) so the path bends;
  rotate 0 -> -6 -> 0 deg over the trip (derived).
- **Hover: target grows and wobbles.** When the cursor enters a card it scales up and returns when it leaves; its Y
  orientation nudges up twice then back to 0. Numbers: scale 1 -> 1.06 (derived), rotateY 0 -> 6 -> 10 -> 0 deg over about
  20 frames (derived). Source: zWbLfFA9l8s [20:02], [20:17], [20:33].
- **Click: anticipation then release inside a mask.** The arrow in a round button dips 5 frames, shoots up and out over
  5 frames, a new arrow comes up from below over 7 frames with a bounce, all clipped to the circle; then a color flash over
  10 frames. Source: NPpeX_Suhpg [16:29], [16:44], [17:31]; Cz-GcIITNrs [01:38]. Remotion: button `overflow: hidden`,
  `borderRadius: '50%'`; cursor `scale(1 -> 0.85 -> 1)` across those first 5 frames (derived).
- **Toggle (derived from principles).** Knob squashes about 10 percent for 2 to 3 frames (anticipation), travels with POP
  in 8 to 10 frames, track color crossfades over the same span, a nearby label shifts or brightens 3 frames later
  (secondary). Source: Cz-GcIITNrs [01:38], [02:41], [03:46]. Keep squash small: Cz-GcIITNrs [02:57].

### Camera moves over UI (zoom, pan, 3D tilt)

- **Never fully static: slow drift.** Camera pushes forward and up while sliding slightly sideways across the shot, and
  two segments are merged into one continuous curve. Numbers (derived): scale 1.00 -> 1.06 and 30 to 40 px drift per
  scene, INOUT. Source: NPpeX_Suhpg [08:15], [08:47]; zWbLfFA9l8s [20:49]. Remotion: wrap the scene in a "camera" div.
- **Punch-in on a detail, hold, pan, no cut.** Remotion has no camera: move the container div. Numbers: scale 1 -> 2.8,
  hold about 45 frames per stop, continuous pan between stops. Source: f393grXJn9E [12:11], [12:26], [13:00].
  Remotion: `transform: scale(s) translate(-cx, -cy)` with the target's center computed from layout constants.
- **Slow push that turns into a fly-through.** Gentle 1 -> 1.16 push, then accelerate to 6.8x across 30 frames (46 -> 76)
  and pass through the element into the next scene. Source: f393grXJn9E [16:14], [18:41]. Remotion: piecewise
  `interpolate(f, [0, 46, 76], [1, 1.16, 6.8])` with IN on the second segment.
- **3D tilted dashboard entrance.** A parent null carrying the UI rotates in Y, scales and moves; a hero dashboard
  travels from outside the frame to center while growing over 3 s. Numbers: 90 frames for a hero, 30 to 45 for a normal
  card; tilt about rotateX 12, rotateY -18 -> 0 deg (derived). Source: VJRrD6N7zjM [02:09], [08:09], [08:28].
- **Cut the camera where the cursor enters.** A new camera segment starts at the cursor's arrival, closer in Z and
  drifting. Source: zWbLfFA9l8s [20:49], [21:05].

### Transitions between UI scenes

- **Blur burst peaked at the fastest frame.** Blur 0 -> 30 -> 0, 5 frames either side of the cut (10 frames total); in
  the Remotion build, 0 -> 9 px -> 0 across frames 54, 61, 72 at the camera's peak speed. Source: NPpeX_Suhpg [09:02];
  f393grXJn9E [19:14]. Remotion: `filter: blur(interpolate(f, [cut - 5, cut, cut + 5], [0, 30, 0]) px)` on a scene wrapper.
- **Circle wipe with trailing rings.** A circle scales from 0 to cover the frame with ease-in (slow start, fast end);
  3 to 4 duplicates follow with delays, each lighter; the last one becomes the next background. Numbers: 3 to 4 frame
  delays (derived). Source: zWbLfFA9l8s [15:29], [15:46]. Remotion: stacked `borderRadius: '50%'` divs, scale via IN.
- **Shape fill exit with a pop.** A background shape scales to fill the frame (ease-in), while the headline pops to
  110 percent then collapses to 0 with bounce. Numbers: 110 percent beat 4 to 6 frames, collapse 6 to 8 frames (derived).
  Source: zWbLfFA9l8s [06:43], [06:59].
- **Background flash between moods.** Tint the background dark -> light over 5 frames, fading the old content.
  Source: NPpeX_Suhpg [09:17].
- **Carry an element across the cut (weld then detach).** Frame and photo move as one object until frame 62, then split;
  in the AE builds, a white shape from one scene becomes the mask of the next. Source: f393grXJn9E [16:45], [18:58];
  zWbLfFA9l8s [17:22]. Remotion: render the shared card outside both `<Sequence>`s and animate it across the boundary.

### Depth and polish

- **Two stacked soft shadows on cards.** Shadow A: 17 px down, 40 px blur, 25 percent. Shadow B: 20 px down, 20 px blur,
  15 percent. Very soft tile: 15 px, 45 px, 7 percent. Source: zWbLfFA9l8s [04:18], [09:06]. Remotion:
  `boxShadow: '0 17px 40px rgba(2,8,23,.25), 0 20px 20px rgba(2,8,23,.15)'`; on navy, darken the shadow color, not opacity.
- **White inner glow rim.** Inner glow white, size 90, opacity 21 percent. Source: zWbLfFA9l8s [04:35].
  Remotion: `boxShadow: 'inset 0 0 90px rgba(255,255,255,.21)'` (lower to .08 to .12 on navy) plus `1px` border at 12 percent white.
- **Glass.** A blurred, scaled copy of what is behind (blur 100, scale 1.6; or blur 5, scale 1.2 for subtle) under a
  1 px white stroke. Source: NPpeX_Suhpg [12:09], [15:23]; zWbLfFA9l8s [12:02]. Remotion: `backdropFilter: 'blur(24px)'`
  with a translucent fill.
- **Light sweep for appeal.** A thin bright band crosses text or icons once, with mild glow. Numbers: edge thickness 3,
  edge intensity 75, glow exposure 0.5; sweep 20 to 30 frames (derived). Source: zWbLfFA9l8s [09:37]; Cz-GcIITNrs [04:33].
  Remotion: `background-clip: text` or overlay with a moving `linear-gradient(105deg, transparent 40%, #fff8 50%, transparent 60%)`.
- **Rotating border highlight.** A 30 percent stroke segment orbits the card edge. Source: VJRrD6N7zjM [05:50].
  Remotion: SVG rect with `strokeDasharray` and animated `strokeDashoffset`, or a rotating conic-gradient border.
- **Living background, kept slow.** Blurred gradient blobs (blur 350, 50 percent; a mirrored, hue-shifted copy at
  30 percent) under slow turbulence; corner gradient points wander. Wave speed was 0.1: motion should be barely noticed.
  Background props behind UI at 10 percent opacity. Source: zWbLfFA9l8s [01:53], [02:26], [18:12]; VJRrD6N7zjM [10:30];
  NPpeX_Suhpg [02:37]. Remotion: radial-gradient divs, positions from `noise2D` (`@remotion/noise`) at `f / 300`.
- **Edge-only blur and chromatic aberration.** Blur 5 plus aberration only near the frame edges via an inverted feathered
  ellipse (feather 330). Source: NPpeX_Suhpg [13:47]. Remotion: overlay with `mask-image: radial-gradient(...)`.
- **Fade the bottom of a big panel into the background.** Gradient luma matte. Source: VJRrD6N7zjM [10:51].
  Remotion: `maskImage: 'linear-gradient(to bottom, #000 70%, transparent)'`.
- **Grain.** Grain at intensity 0.5 on top; paper grain makes it less digital. Source: VJRrD6N7zjM [13:41];
  f393grXJn9E [10:46]. Remotion: SVG `feTurbulence` overlay at opacity 0.05 to 0.08, seed changed every 2 frames.
- **Unify mismatched assets with one treatment** and an offset shadow so they sit above the page. Source: f393grXJn9E
  [13:32], [14:06]. For us: one icon set, one stroke width, one radius scale.

### Sound sync

- **Lay the voiceover first and build to it.** Source: zWbLfFA9l8s [01:37]; f393grXJn9E [15:08].
- **One VO line, one scene.** Split the script so each sentence owns a scene. Source: f393grXJn9E [15:24], [15:41].
  Remotion: one `<Sequence from={line.startFrame}>` per line, start frames from word timestamps.
- **Specify motion as frame ranges.** "From frame 40 to 150, the chart goes live." Source: f393grXJn9E [05:05].
  Remotion: derive ranges from `Math.round(seconds * 30)` of word timings, never hand-typed seconds.
- **Peak effects on the fastest frame.** The blur burst peaks at maximum camera speed; put the whoosh peak there.
  Source: f393grXJn9E [19:14]. (derived extension)
- **Derived hit points.** Click SFX on the press frame (not release); pop SFX on spring start; caption word lands 0 to 2
  frames before the spoken word; card build begins 3 to 6 frames before the noun it illustrates.
- **Expose timings as props** so sync can be tuned in Studio without code edits. Source: f393grXJn9E [05:53], [19:14].
  Remotion: zod schema on the composition.

### Mistakes to avoid

- Linear motion on anything that starts or stops. Source: Cz-GcIITNrs [00:48]; f393grXJn9E [10:14].
- Everything starting on the same frame. Source: f393grXJn9E [08:20]; zWbLfFA9l8s [06:27] ("delay the layers").
- Spring pop on data, and overdone squash or exaggeration. Source: f393grXJn9E [10:46]; Cz-GcIITNrs [02:57], [03:30].
- Groups that stop dead together; let children overshoot or settle slightly after parents. Source: Cz-GcIITNrs [03:12].
- Children spilling outside their card; clip them. Source: VJRrD6N7zjM [12:50].
- Counter text that jumps sideways as digits change. Source: NPpeX_Suhpg [06:38].
- Straight-line cursor paths. Source: Cz-GcIITNrs [02:09].
- Fast backgrounds that compete with UI. Source: NPpeX_Suhpg [02:37].
- Content that arrives before the moment it belongs to; nudge it later. Source: NPpeX_Suhpg [22:49].
- Dropping to stepped frame rates (posterize, 12 fps) on clean UI: VJRrD6N7zjM [13:41] and f393grXJn9E [19:33] use it for a
  stylized look, but Cz-GcIITNrs [00:16] shows smoothness drops with fewer frames. Keep UI at a true 30 fps.
- Mixed asset styles. Source: f393grXJn9E [13:32].

## 3. Top 10 rules by visual impact

1. Ease every move (OUT for entrances, INOUT for camera and pans, IN for wipes); no linear. Cz-GcIITNrs [00:48]
2. Stagger siblings by 3 frames, container first then children. NPpeX_Suhpg [13:31]; VJRrD6N7zjM [12:35]
3. Constant slow camera drift plus punch-ins to 2.8x with about 45-frame holds. NPpeX_Suhpg [08:15]; f393grXJn9E [12:11]
4. Card reveal through a growing rounded mask with inner content scaling 1.7 -> 1.0. VJRrD6N7zjM [04:24]
5. Overshoot springs for icons, ticks and badges only; ease-out for data. zWbLfFA9l8s [04:51]; f393grXJn9E [10:46]
6. Blur-burst transitions peaked at the fastest frame (0 -> 30 -> 0 over 10 frames). NPpeX_Suhpg [09:02]
7. Two-layer soft shadows, white inner rim and glass for depth. zWbLfFA9l8s [04:18], [04:35]; NPpeX_Suhpg [15:23]
8. Cursor on arcs with click anticipation (5-frame dip) and hover grow plus wobble. NPpeX_Suhpg [16:29]; zWbLfFA9l8s [20:02]
9. Per-word caption reveal: blur 10 -> 0, opacity 0.3 -> 1, accent tint resolving to white. zWbLfFA9l8s [02:59]
10. Slow living gradient background plus light grain and an occasional light sweep. zWbLfFA9l8s [01:53]; VJRrD6N7zjM [13:41]

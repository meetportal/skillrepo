---
name: motion-blueprint
description: Build a voiced engineering-drawing reel (1080x1920, 30 fps) in Remotion with no footage. One giant blueprint sheet in deep brand blue with a drafting grid; every idea is drafted line by line by a technical pen (pencil construction lines first, then ink), with dimension lines, leader callouts in Lora italic, hatching, a revision cloud and a title block; the camera travels across the one sheet, pushes into details and ends on an APPROVED stamp and a tilted overview of the whole drawing. Use for infrastructure, setup or "how it is built" explainers in English or Hinglish.
---

# motion-blueprint

> **Build to `motion-build`.** This skill supplies the device, the scene ideas and the code starting point. Where it names fonts, text sizes, colours, safe zones, an end card, a script length or stock sounds, `motion-build`, `motion-brief`, `motion-voice` and `motion-sound` win: no Poppins or Lora, no `EndCard`, no library music.

Reference build: `reels/06-english-blueprint` (composition `Blueprint`, entry `studio/src/v4/reel06/entry.ts`, code in `studio/src/v4/reel06/`). Render with `GL=swangle CONC=2 ENTRY=src/v4/reel06/entry.ts OUT=out/v4 MUSIC=studio/public/music/arpent.mp3 MUSIC_START=30 MUSIC_DB=-9 tools/build.sh 06-english-blueprint Blueprint mailinfra_reel06_blueprint_english 7.0`. The voice is spaced by `reels/06-english-blueprint/pauses.py` (0.22 s at sentence ends, 0.45 s before "Mail Infra" and "Approved."; raw timings in `words_raw.json`).

## The look

- One sheet, many regions. The sheet is a world of about 2400 x 5000 px laid out as two columns by three rows of 1080 x 1500 regions, one per spoken idea. Neighbouring regions peek into frame, so the viewer always knows it is one drawing.
- Paper: vertical gradient from `#18407F` to `#0E2B60`, a 40 px minor and 200 px major grid, two faint fold creases, a pre-printed double border with zone letters, a dark desk around the sheet with a soft blurred shadow.
- Line hierarchy: pencil construction lines (thin, 40 % opacity, overshooting the corners, drawn first and fading later), ink lines at 3 to 4 px, detail lines at 2 px, dimension lines in a lighter blue with filled arrowheads.
- Colour carries meaning, as in the brand kit: red for the failing design (crack, revision cloud, strike-through), warm orange for "warm" and the hand-written underline, green for approved and fitted, brand blue tints as material fills.
- Type: big Poppins 800 words drafted as outlines that then fill (SVG text with a growing `stroke-dasharray`, which draws every glyph at once), a hollow outline word for contrast, Lora italic for notes and callouts, small tracked Poppins for title-block labels typed in letter by letter.

## Kit (`studio/src/v4/reel06/draft.tsx`)

| Piece | What it does |
|---|---|
| `Stroke` | draws a polyline by truncating it to the eased fraction, so dash styles such as centre lines still work; `pencil` mode thins, fades and later dims the line; optional fill that fades in after the draw |
| `DText` | text revealed by a clean left-to-right clip wipe (at most 12 frames, expoOut) with a thin ink line riding the wipe edge; `outline` keeps it hollow. Never stroke-dash the glyph outlines: every letter looks broken for 6 to 10 frames. |
| `Type` | typewriter text for title blocks |
| `Dim`, `Arrow`, `Head`, `Callout` | dimension lines with extension lines and arrowheads, arrows, leader callouts with a dot and shoulder |
| `Hatch`, `cloud`, `circle`, `arc`, `rect`, `extend`, `Envelope` | section hatching, revision clouds, geometry helpers, a line envelope icon |

`drawing.tsx` holds the six regions and `PenTip`: a technical pen whose nib follows the current "lead" stroke (`LEADS`), glides lifted between leads less than a second apart (bigger, softer shadow while lifted) and fades out otherwise. `index.tsx` holds the keyframed camera (`KEYS` with an optional zoom `arc` so long moves rise up and come back down), shake impulses, speed-based blur, the 3D tilt finale and the ending, where the whole sheet flips over in 14 frames (rotateY with a scale dip) to show its cream back, which is the reel's own end card (`endcard.tsx`).

## Recipe

1. Script of at most 50 words with one drawable idea per sentence. Give each idea a region and a time from the word timings (`t(i)`).
2. Draw each region in the order the voice speaks: pencil guides, then the main ink outline (make it a lead so the pen draws it), then details, labels last.
3. Show the failing design first in red (here a single column carrying every envelope that cracks, with debris, a revision cloud and a red callout), strike it through, then move the camera to "REV. B" for the fix. The strike-through gives the turn a visible beat.
4. Use the camera to direct the eye: push in on the moment (crack, fittings), track down a long element (the pipe), pull out to show a set is complete (all three fittings checked).
5. Finish on a stamp with ink texture (`feTurbulence` displacement plus a noise alpha mask), a shake and a hard stamp sound, then pull back to the whole sheet, tilt it like paper on a desk and put the last two lines above it.

## Timing

- Visual events land on `t(i) = round(start * 30) + 6`, the voice starts 0.2 s in.
- Pencil guides 6 to 10 frames before the ink, ink outlines 10 to 18 frames, labels 12 to 16 frames.
- Camera moves of 12 to 28 frames with ease in-out; the long diagonal moves use a zoom arc of 0.25 to 0.4.

## Sound

Synthesized with numpy (script pattern in the review notes): pen scratch (band-passed noise with a nib-rate amplitude wobble), ruler slide, crack (crackle bursts plus a low thud), rubber stamp (pitched-down sine thump plus noise), paper slide and a soft tick. Only the drawing gestures that matter get a sound; the stamp is the loudest accent.

## Pitfalls found

- An empty first frame kills the hook: start drawing on frame 0, camera close on the hero object.
- Pans through empty paper read as dead air; put a section line or a note between regions so a pan always crosses some drawing.
- The finale tilt needs the sheet pushed down (translateY) and zoomed out, or the last lines collide with the drawing.
- Keep big words under 880 px wide at the zoom they are seen at; zoomed shots shrink the safe width.

## Pitfalls from the blind review (5/10, fixed in round 2)

- The pen covered the words being spoken. The pen now leans down and to the right from its nib (a right hand below the line), so headlines above a diagram stay clear, and it only follows diagram strokes, never text.
- Pans cropped headlines and slid half-cut words through the frame. Frame each section once so all of it sits inside x 60 to 900 and y 280 to 1500 (compute the zoom from the section's sheet extent: zoom = 840 / width, camera x so the section centre lands at screen x 480), move between sections with 12-frame whips, and only breathe the zoom inside a section.
- Neighbouring sections leak into a frame (an old IT CRACKS. above SAFE LIMIT, a warm-up chart above SPF, "fitted" above the title block). Fade each finished region out while the camera works below it and bring everything back for the overview.
- The paper must extend well beyond every camera view (here x -60 to 2740, y -1200 to 5000), or the desk shows as a dark band at the top or right edge.
- A section that waits for its first spoken word looks empty: draft pencil construction lines for the coming boxes and axes while the previous line is spoken.
- Do not use a blurred drop shadow (`feGaussianBlur` with a 40 px deviation) on the 2400 x 5000 sheet; four stacked translucent rects look the same and render far faster on a CPU.
- Sound transients must sit on the visual impact, not the start of the motion: the crack sound 2 frames after the crack starts, the stamp sound when the snap lands (start + 6 frames).
- Round 2 lessons: never pan backwards across finished sections (turn the page forward instead); keep one drawing scale; draft the next section's first strokes before the move lands so no frame is blank paper; hide the pen when its nib leaves the safe frame; reveal the end card underneath a page turn so no frame is edge-on dark.

## Defect checks before final

- Start the next section's headline and first drawing during the whip, so the landing frame is never bare paper.
- Labels drawn near a section edge get cropped when the camera moves on; keep them for the final recap instead.
- Callouts sit on the side of the drawing with room inside the 60 px margin.
- In the recap tilt, put the headline band at full opacity before the headline lands, and frame the last shot below it.

## Make a new reel in this style

Start: `python3 tools/new_reel.py --from 06 --id <NN>-<language>-<slug> --comp BlueprintNew`, then follow "Make a new reel in any style" in the README (script, voice, word indexes, stills, beats, render).

- Keep: one giant blueprint sheet, pencil construction then ink, dimension lines and Lora callouts, a pen that drafts, sections framed one at a time, APPROVED stamp and a tilted overview.
- Change for the new idea: the drawings per section (what is built), the callouts, the failing design and its revision.
- Scene grammar: title block hook; one region per idea drafted in voice order; the failing design in red; revision B with the fix; stamp; overview. Key every scene start to the first word of its sentence (`t(i) - 6`) and every hit to its own word.
- Script shape: 5 to 7 sentences about building or structure, one drawable thing each; at most 50 words.
- Variations: sheet colour (blue, white, black), drawing subjects (pipes, rooms, circuits).
- Fits: infrastructure, architecture, process design.
- Check before rendering: stills of every scene and transition, meaning text at least 44 px, safe area x 60 to 1020 and y 250 to 1650, no numbers or claims, end card from the reference reel.

## Premium kit

`studio/src/v4/kits/drafting-sheet-pro.tsx` turns the blueprint into a physical object: a real architect's sheet pinned on a wooden drafting table under a warm desk lamp. The paper is deep cyan with a fine fibre grain (a tiled texture blended over a vertical gradient), a faint printed grid, a double border with zone letters and a printed title block. Every line is crisp white ink drafted stroke by stroke while a technical pen (or a red drafting pencil for corrections) rides the tip of the current stroke, lifts and glides between strokes and leaves the frame when idle. The camera stays close (scale 0.86 to 1.16) so the drawing fills the frame, glides between areas of one sheet and only shows the table at the very end. Everything is 2D: the overlay sheet slides in flat, breaker handles flip with a vertical squash, depth comes from draw order and shadows down and to the right.

Example: reel `120-english-blueprint`, composition `Circuits`, folder `studio/src/v4/reel120`. Start a new reel by copying that folder; `buildA` and `buildB` in `index.tsx` hold all geometry and every mark's start frame (from `timing.ts`), `CAMS` holds the camera, `sound.ts` derives pen sounds from the marks.

| Component | Props | For |
|---|---|---|
| `line(id, at, dur, pts, opts)` | `w`, `color`, `dash`, `opacity`, `tool`, `tone`, `smooth`, `wobble`, `fadeAt` | one drafted stroke; a polyline truncated to the eased fraction so dashes survive; `tool` decides whether the pen or the red pencil rides it (`none` draws without a tool); `tone(f)` changes colour and glow over time (a wire going hot, then dead) |
| `pencil(id, at, dur, pts, fadeAt)` | | a faint construction line that overshoots its ends and fades once the ink covers it |
| `text(id, at, dur, s, x, y, opts)` | `size`, `family`, `weight`, `tracking`, `anchor`, `rot`, `hand`, `tool` | lettering revealed by a left-to-right wipe with the tool bobbing along it; `hand` places Kalam letters one by one with a little jitter |
| `fill`, `rect`, `rectPts`, `circlePts`, `cloudPts`, `hatch`, `arrowHead` | | solid shapes that fade in, boxes, arcs, revision clouds, section hatching, filled arrowheads |
| `dim(id, at, a, b, offset, label)` | `size`, `color` | a dimension line with extension lines, arrowheads and a word label (never a number) |
| `callout(id, at, from, elbow, label)` | `size`, `color`, `tool`, `hand` | a leader with a dot, shoulder and label |
| `Ink` | `f`, `marks` | renders every mark that has started |
| `poseAt(f, marks, tool, home, windows)` | | where the pen or pencil is: on the active stroke, lifted between strokes, parked at `home` when idle, sliding in and out of the frame outside its `windows` |
| `TechPen`, `RedPencil` | `s` (pose), `angle` | the drafting tools with soft lift-dependent shadows; they lean down and to the right so the line being drawn stays visible |
| `SheetPaper` | `x`, `y`, `w`, `h`, `tint`, `edgeShadow` | the cyan paper with grain, gradient and edge shadow |
| `Grid`, `Border` | | the faint printed grid and the double border with zone letters |
| `bulbMarks` + `BulbGlow` | `on`, `flicker`, `pool` | a drafted bulb symbol and its warm glow, halo and light pool on the floor; `flicker` for a failing circuit |
| `breakerMarks` + `BreakerHandle` | `tripped` 0 to 1, `appear` | a drafted breaker module and its live handle that snaps from the top to the bottom of the slot, turning red |
| `Spark` | `x`, `y`, `at`, `size` | a short burst of light and streaks at a failing joint |
| `Tag` | `label`, `appear`, `swing`, `family`, `rot` | a paper tag on a string (LIMIT on a breaker); keep tag text at 40 sheet units or more |
| `StickyNote` | `drop`, `from`, `body`, `rot` | a yellow note that drops and is pinned on, with a curled corner |
| `Stamp` | `at`, `label`, `rot`, `w`, `h`, `size` | an ink stamp with a textured mask that slams down |
| `Straightedge`, `SetSquare`, `Pin`, `Tape`, `Desk` | | the physical table: an acrylic straightedge with metal ends, a translucent set square, pushpins, tape and the wood |
| `LampLight` | `f`, `cool` | the warm lamp from the top left; `cool` 1 dims the sheet under a cold light without any flash |
| `camAt`, `camCss` | keys `{at, dur, s, x, y, drift}` | the glide camera in sheet units, with a slow push while it holds |
| `SheetCaption` | `words`, `voAt`, `skip`, `y`, `hide` | captions on a dark drawing-label pill in Geist; skips chunks the sheet already shows large |
| `Preload` | `extra` | hidden images for the paper, desk, stamp mask and grain tiles, so the renderer waits for every CSS texture |

Scene grammar in the example: the hook is close on a section through a three-floor office with a pen drafting one thick wire up from the MAIN DOMAIN breaker while each room's bulb lights as the wire reaches it; a rooftop sign is lettered YOUR EMAIL; the rooms are lettered BILLING, SUPPORT, HIRING on the voice; a red drafting pencil adds a COLD OUTREACH branch to the same wire and clouds the junction with OVERLOAD; the wire turns hot, sparks, the breaker snaps OFF and the bulbs go dark in turn while the lamp cools; a fresh sheet slides over it (REV B, "drawn properly"), the building keeps its own breaker and the cold email panel is inked the moment the sheet lands, and a cold email panel gets three breakers and three separate circuits named with the sending domains, each with a slow ramp curve under a dashed limit line and a LIMIT tag; one breaker trips and only its wire goes dark, the camera glides up to the still lit building; the bulbs on the cold circuits light one by one and a large sticky note reply is pinned on, centred, for a beat; a printed product label lands in the title block; APPROVED is stamped and the call to action is hand-lettered in the title block's approval field at hero size, with the drafting table showing below.

Checks for this kit: labels at least 36 px on screen after the camera scale (most labels here are 44 to 66 sheet units at scale 0.86 to 1.16); keep the overlay sheet's subject printed or pencilled before it slides in, so no frame shows bare paper; keep captions below the drawing's key labels in every shot; no digits in dimensions, title block or tags; never use CSS 3D; mount every texture in `Preload`; verify a short real video render of the sheet change and the trip for flicker, not only stills.

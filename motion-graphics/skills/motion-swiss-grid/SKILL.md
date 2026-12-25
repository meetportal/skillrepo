---
name: motion-swiss-grid
description: Build a voiced International Typographic Style reel (1080x1920, 30 fps) in Remotion with no 3D and no footage: a visible twelve column grid, huge flush-left Poppins Black type, flat colour blocks that snap into grid cells on the beat, thin rules that draw, small Lora italic annotations, and simple geometric diagrams (circles for domains, squares for inboxes, bars for limits), cut with hard cuts and grid-cell wipes. Use for Mail Infra explainers that list the parts of a system in English or Hinglish, or any brand that wants a calm, editorial, poster-like short.
---

# motion-swiss-grid

> **Build to `motion-build`.** This skill supplies the device, the scene ideas and the code starting point. Where it names fonts, text sizes, colours, safe zones, an end card, a script length or stock sounds, `motion-build`, `motion-brief`, `motion-voice` and `motion-sound` win: no Poppins or Lora, no `EndCard`, no library music.

Reference build: `reels/12-english-swiss-grid` (composition `SwissGrid`, code in `studio/src/v4/reel12/`, entry `entry.ts`). Voice: Brian (English) with `tools/space_vo.py --gap 0.45` (8 sentence pauses, 27.0 s). Cues and shots from `reels/12-english-swiss-grid/cues.py`, sfx from `sfx.py`. Build (machine rules: lock, CONC 2):

```bash
GL=swangle ENTRY=src/v4/reel12/entry.ts OUT=out/v4 MUSIC=studio/public/music/arpent.mp3 MUSIC_START=90 MUSIC_DB=-12 \
  tools/build.sh 12-english-swiss-grid SwissGrid mailinfra_reel12_swiss-grid_english 2.8
```

## System

- Grid: 12 columns from x 60 to 1020, 16 px gutters (`colX`, `spanW` in `grid.tsx`), drawn as faint column edges that draw in from opposite ends. Top rule at y 360, bottom rule at y 1500; the caption zone below stays empty.
- Header row (y 282): "Cold email" in Lora italic on the left, the section name in Poppins Bold right-aligned at x 900, and a small orange square that hops one column along the top rule every beat (15 frames at 120 BPM). It is the reel's metronome and the secondary motion in every hold.
- Type: Poppins Black, tracking -0.035 em, line height 0.9, flush left at x 54, 150 to 250 px. Each word appears whole on its first syllable (2 frame fade, 5 frame rise of 16 % of its size). Annotations are Lora italic 52 to 72 px. Nothing that matters under 44 px.
- Colour has one job per shot: cream or navy ground, orange for the word that matters, red for the mistake, green for the safe state, brand blue only for the Mail Infra shot (as a full ground, the brand moment).
- Diagrams: circle = domain, square = inbox, bar = limit, green square with a tick = authentication. The same vocabulary reappears as tiles in the brand shot and as a row in the result shot, so the system visibly assembles.
- Decoration that crops on purpose (the giant ghost "DOMAINS" in the navy shot) is low contrast and never a key word; key words never leave x 60 to 900.

## Shots and transitions

| Shot | Ground | Content | In |
|---|---|---|---|
| System | cream | GOOD / COLD / EMAIL over an orange block, "is a" SYSTEM., a rule and the five module icons connected by a line | grid draws, block snaps in from frame -4 |
| Domains | navy | SEPARATE / DOMAINS, four circles split apart, one turns red with a cross and gets boxed off, the rest turn green with ticks | column wipe (12 strips, 0.5 frame stagger) |
| Inboxes | cream | INBOXES / WARMED, six squares fill orange bottom-up, send arrows | hard cut with a navy column snapping down |
| Auth | navy | SPF, / DKIM / DMARC with green tick squares, "on every domain." and four circles going green | row wipe from the right |
| Limits | cream | SAFE / LIMIT., bars overshoot red past the limit rule, then settle green just under it | checkerboard cell wipe |
| Brand | brand blue | MAIL / INFRA at 250 px, "builds the whole system for you.", four cream tiles (domains, inboxes, SPF DKIM DMARC, limits) | the metronome cell grows to full frame |
| Result | cream | SAFE / DOMAINS. rule SCALABLE / SENDING., navy band with the module row | hard cut |
| End | cream | `EndCard reveal="fade"` starting 14 frames before the end so its content arrives as the last column wipe completes | reversed column wipe from the bottom |

Every wipe is the system's own move: the next shot grows out of the orange header marker as one antialiased `inset()` block, either along the rule and then down the frame (`hv`) or down the marker column and then across (`vh`). Hard cuts land with content on the cut frame. The result leaves by sliding whole lines out with a 2 frame stagger. Avoid staircase strips, checkerboards and column slices: a blind reviewer read them as aliasing and glitches.

## Craft

- A static paper fibre texture (`PaperTexture`) under 6 % grain.
- Blocks drift 0.12 px per frame against the type (parallax) and settle with a 4 % overshoot; diagram parts pop with a spring.
- A sub hit (`12-sub`) under the brand word and under the result headline; 0.45 s voice pauses before them.

## Pitfalls

- When a wipe's incoming shot is clipped, keep the outgoing shot mounted until the wipe's last cell completes, or the frame shows the root background through unfinished cells.
- A shot that opens before its first spoken word needs a block or diagram already landing in its first frames.
- Fade the end card in under the last wipe; starting it after the wipe leaves blank cream frames.
- Measure Poppins Black widths on stills: caps run about 0.7 em, so DMARC at 176 px and DOMAINS. at 160 px are the largest that keep inside x 900 with room for a tick.

## Sound

`studio/public/sfx/12-*.wav` from `reels/12-english-swiss-grid/sfx.py`: tight click (blocks, ticks, modules), low thump (cuts and big words), paper snap (cuts, the red mistake, checker wipe), wipe (column and row wipes, panned). A shared `ding` on the CTA pill pulse.

## Defect checks before final

- No decorative full-height slabs or ghost words: on a phone they read as leftovers.
- Wipes open from the header rule or a frame edge, never from a thin column through a headline.
- Boxes in a grid scale from their own centre with no overshoot, so neighbours never touch.
- Tile labels in bold sans, split onto lines when long; nothing under 44 px.
- End card: circle reveal with the logo sharp from frame one, no dissolve blur.

## Make a new reel in this style

Start: `python3 tools/new_reel.py --from 12 --id <NN>-<language>-<slug> --comp SwissGridNew`, then follow "Make a new reel in any style" in the README (script, voice, word indexes, stills, beats, render).

- Keep: a visible twelve column grid, huge flush-left Poppins Black, flat blocks snapping into cells on the beat, thin rules, small Lora italic notes, simple geometric diagrams.
- Change for the new idea: the headline words, the diagrams, the block colours per beat.
- Scene grammar: grid hook; one grid layout per sentence; a diagram for the cause; blocks for the fixes; end card. Key every scene start to the first word of its sentence (`t(i) - 6`) and every hit to its own word.
- Script shape: 5 to 7 declarative sentences, one strong word each; at most 50 words.
- Variations: colour pair, grid column count, diagram shapes.
- Fits: principles, systems, clear statements.
- Check before rendering: stills of every scene and transition, meaning text at least 44 px, safe area x 60 to 1020 and y 250 to 1650, no numbers or claims, end card from the reference reel.

## Premium kit

`studio/src/v4/kits/swiss-poster-pro.tsx` turns the grid into a physical object: a series of International Typographic Style posters, screen printed in black and signal red on heavy off-white stock and taped side by side on a wall. Each sheet carries its own printer's furniture (crop marks at the trim, registration targets, a colour control strip), a visible twelve-column grid in faint registration blue with column letters, a heavy top rule and a header row, and the poster's content. The type is Inter Tight (`fonts/swiss-InterTight-Variable.ttf`, SIL Open Font License) at weight 900 with tight tracking, sized to fill the grid. Ink is physical: a slight spread on every edge, red printed a hair out of register, red shapes overprinted in multiply so black shows through them, and a paper fibre texture plus an ink wear speckle (`public/swiss/paper.jpg`, `public/swiss/ink-wear.png`) blended over the whole sheet. One poster re-composes itself while the grid snaps (column lines jolt and flash on the beat); between acts the camera pulls back a little and pans along the wall to the next poster, where the taped corners and shadows show for a moment. Everything is 2D: depth comes from the wall pan, shadows and draw order.

Example: reel `123-english-swiss-grid`, composition `Poster`, folder `studio/src/v4/reel123`. Start a new reel by copying that folder: `timing.ts` holds every beat (word indexes through `w`, hits snapped to the music with `onBeat`), the pans and the sheet ranges; `index.tsx` holds one render function per sheet; `sound.ts` builds `cues.json` from the same timing.

| Component | Props | For |
|---|---|---|
| `useSwissReady` | | loads the grotesk and holds the render until it is ready |
| `Wall` | `pans` (`{at, dur}`), `sheets` (`{from, to, render(f, live)}`), `kickY`, `focusY` | the wall of posters: a slow push on each sheet, a pull back and pan between sheets, tape and shadows only while panning, at most two sheets mounted at once; `live` is true only on the sheet the viewer is on |
| `Sheet` | `grid` (`at`, `snaps`, `strength`, `letters`, `rows`), `under` | one printed sheet: paper, light from the top left, grid, printer's marks, content, paper and ink wear on top |
| `GridLines`, `PrinterMarks` | | the registration-blue grid with snap jolts, and the crop marks, targets and colour strip (already inside `Sheet`) |
| `Meta` | `left`, `leftSub`, `mid`, `right` | the poster's header row and heavy top rule |
| `Slab` | `lines`, `size`, `y`, `x`, `color`, `weight`, `tracking`, `leading`, `enter` (`slam`, `drop`, `rise`, `set`, `cut`), `lineAt`, `out`, `outTo` (`left`, `up`, `cut`), `rate`, `outline`, `fillAt`, `accent` | huge type blocks: `slam` lands at full opacity on the hit frame with a small overshoot, `set` places letters one by one like metal type, `outline` draws non-printing blue guide type that `fillAt` prints in black, `accent` colours a letter range red |
| `Strike` | `x`, `y`, `w`, `h`, `dur`, `rot` | a rough red strike drawn left to right through a word |
| `Disc`, `Block`, `Rule` | | overprinted red disc, solid colour block revealed along the grid (with children), drawn rule |
| `Label`, `BodyCopy` | | small set lines and column-aligned body copy for the colophon |
| `TempBar` | `from`, `to`, `y`, `cold`, `warm` | a typographic temperature bar: one outlined cell per column filling red, tick scale, pointer, word labels |
| `EnvelopeRow`, `Envelope` | `times`, `y`, `hot`, `replied` | solid envelope glyphs landing one per column on the beat; the newest or the replied ones in red |
| `QuoteMark` | `size`, `x`, `y` | a huge red hanging quotation mark for a quote poster |
| `SpecTable` | `rows` (`{label, value}`), `y`, `gap`, `stagger` | ruled specification rows with red tick squares (the product panel) |
| `PosterCaption` | `words`, `voAt`, `skip`, `y` | the caption set as a poster line under a short red bar, spoken words in ink and the rest dim; skip the words the poster shows large |
| `kick`, `onBeat`, `colX`, `spanW`, `Preload` | | camera kick on slams, beat snapping, grid geometry, hidden images so every CSS texture is waited for |

Scene grammar in the example: COLD EMAIL ADVICE fills the first poster over an overprinted red disc, shrinks to a kicker and WORDS. slams in; SHORTER., FRIEND-/LIER. and a red ADD A / JOKE. slam in on the beat, then shrink into a footnote corner under FINE.*; the type slides off the grid and THE WORDS ONLY MATTER IF THEY ARRIVE. rises as blue layout guides, ARRIVE. printing in black as it is spoken; the grid snaps into an email header with an empty red From field; the From label grows into FROM at full width and sam@willowrig.co is set letter by letter, struck through in red under a NEVER. band; the struck domain drops to a footnote and trywillowrig.com is set in its place; a pan along the wall to WARMED UP. with a temperature bar filling across the columns; a hard cut to HUMAN PACE. with envelopes landing one per beat; the earlier words drop back in, set in mixed weights on the grid; a pan to a reply poster quoting the prospect under a huge red quote mark; it re-composes into a Mailinfra specification sheet; a last pan to Start / free. at full width, mailinfra.co set letter by letter and the offer line in red.

Checks for this kit: every slam is fully visible on its first frame (a fade-in on a cut leaves a blank frame); measure grotesk widths before choosing sizes (caps run about 0.59 em at weight 900 and tracking -0.05 em, so eight capitals fit the grid at about 196 px); keep content between y 270 and 1150 and captions in the band at about y 1176; never let two big type blocks cross mid-move, use hard cuts on the beat for swaps; at most two sheets mounted at once; never use CSS 3D; mount the textures in `Preload`; verify a short real video render of a wall pan for flicker, not only stills.

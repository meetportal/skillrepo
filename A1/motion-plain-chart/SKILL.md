---
name: motion-plain-chart
description: Make a dry, exact brand film (1080x1920, 30 fps, 18 to 28 s) in Remotion in which one honest chart is the whole film. A line, a few flat bars, an area or a range draw themselves from plain data, the view glides and falls with the head of the line, the chart argues and jokes, and a bar or line becomes the next picture (ground, door, column of text, underline, ring). Words on the axes instead of digits, one ground, one ink, one accent, newspaper type. Use for animated chart film, line chart story, bars that argue, data joke, growth curve, before and after bars, unit chart, sliding timeline, counter in words, falling line, explain a trend, visualise slow progress, with a voice or without.
---

# motion-plain-chart

> This folder is complete: `studio/` and `tools/` beside this file hold everything the skill calls, and every path below starts here. The spoken takes of the example films are not in it (see Voice); their cut lists, word times, sheets and code are.

Examples: `reels/266-english-plain-chart` (a reputation climbs in steps, falls in a second and comes back slowly; one chart from the first to the last frame), `reels/267-hinglish-plain-chart` (one mad bar is caught by the spam filter, many small ones make the higher tower). Starter: `studio/src/v4/starter-plain-chart/` (the temperature of a cup of tea, 19 s, no voice). Kit: `studio/src/v4/kits/plain-chart/`; every part once, with a block to copy: `gallery-sheet.tsx` there.

## When to use, and when not

- Yes: something that grows, falls, waits or is compared; "too much at once" against "a little each day"; a before and after that is about amount; a rule everybody feels and nobody has seen drawn.
- No: a market with a ticker (`motion-stock-ticker`), a heartbeat (`motion-vital-signs`), a year in review (`motion-wrapped-stories`), a line that is only a character (`motion-dot-and-line`), numbers that must be looked up (make a real dashboard).
- Test: can you say in one breath what goes up, along what? "Trust, over time." If you need "and", it is two films.

## The look, as rules

1. **One chart, one world.** Everything has a place in the data. The view moves over it; the chart is not swapped for another one. The best last picture shows all of it at once.
2. **The scale is one for all marks.** The kit does it. Never move a mark by hand to make it look better: change the data or the copy.
3. **No digits, no invented data.** Levels and axes carry words that are known without a legend: "inbox, spam, blocked"; "too hot, just right, cold". Real figures only with `look.source`.
4. **Say that it is a drawing**, once, small and dry: "a drawing, not a measurement", "drawn from memory".
5. **Two masses.** The area under the line runs to the bottom of the frame (`area`, `floor: "frame"`). It uses the lower third, gives words a ground to stand on, and the edge is the line.
6. **One accent = one thing** (all mail, all tea). Only the newest stretch or the head carries it otherwise.
7. Bars are flat, square, as wide as each other, on a common foot. No legend, no grid, no frame, no shadow.

| Thing | Value |
|---|---|
| Plot | about `[90, 300, 900, 960]`; with a title above it `[90, 600, 900, 620]` |
| Words | stay inside x 70 to 1010, y 270 to 1300 (the app covers the rest); with words under the axis end the plot at about y 1210 |
| Units | make one data unit 90 to 100 px in the close view: `x: [0, 10], y: [0, 10]` on that plot |
| Line | 10 to 16 px, or `width: 0` when the area is the line; `head` 17 to 20 |
| Axis | 4 px, words 46, at most three on y and two on x |
| Bars | three to six; bar to gap 3 to 1 (`w: 0.75` at a step of 1); a bar that carries words at least 430 px wide |
| Key words | 145 to 310 px; statements 98 to 130; second size at most 0.7 of the first; notes 44 to 60 |
| Baseline on the land | exactly on the edge and on a whole pixel, else a light hairline shows: choose y so that `py` is whole |
| Contrast | words 4.5 to 1 on whatever is behind them, also on bars |

## Motion

- A line is drawn at the pace of its meaning: patient 60 to 90 frames across the frame with `even` or `glide`, a fall 14 to 22 with `fall`. The difference between the two speeds is often the whole film.
- The view follows a fall 2 frames late and lands with the line. Overshoot of the view at most 35 px, 10 frames.
- A bar grows in 14 to 20 frames, 5 to 26 apart; the one that matters 40 to 52 with `hand`, keyed to its words.
- The scale changes one way at a time: 26 to 44 frames, then 40 frames of peace. At most three changes of range in a film (one in ten seconds, or two when the second opens the view for the end); moving along without changing the range is free.
- Words arrive with the voice (`words`), leave in 6 frames. `rest_from`, the frame of the last new information, lies at least 75 frames before the end, in a film of ten seconds with `--scene` a third of its length.
- First 12 frames: the line is already on its way. Last 25: it goes on a little.
- Ten seconds hold one line with one surprise, one change of view and about 12 words.

## From a line of copy to a picture

1. Write the axis words first. If they are funny or painful alone, the film works.
2. Draw the whole film as one chart on paper: one line, its steps, its cliff, its long way back. Then decide where the view stands for each sentence.
3. For each line ask, and stop at the first that works: **(a)** the line does it (climbs, waits, drops); **(b)** the scale does it (a wider range makes yesterday's mountain a bump); **(c)** the amount is the argument (one bar, or five of the same sum); **(d)** the mark becomes the place of the word; **(e)** only a new word on the chart.
4. Put the joke in the data, not in the words. Plant a level early, reach it at the end.

| Line | Bad | Good |
|---|---|---|
| "You never see it." | an icon of an eye | the chart is wiped empty, only its two levels stay |
| "One big cold blast." | a red bar beside a grey one | a bar grows through the highest level, its words come up inside it |
| "That." | a red arrow down | the line drops out of the frame, the view falls after it to a word that lies at the bottom |
| "Spread it across sending domains." | five icons | the same bar is cut in five, the sum stays |
| "Slow is the strategy." | a snail, a clock | the view opens over the whole film: a cliff and a long climb |
| "It was perfect for a moment." | "perfect" in green | the line crosses the pale band in six frames; a small note: "There it was." |

## Devices

Use each once. The signature needs one of the first six.

| Device | Says | Frames | Kit |
|---|---|---|---|
| The view falls with the line | that was that | 22 | steep `data` with `"straight"`, `curve: "fall"`, a `views` key on `y` |
| All of it at once | now you see it | 36 to 44 | a `views` key with wide `x` and `y` |
| One bar cut into the same sum | less at once, not less | 24 | `cut`, then `turns` |
| Small ones become a tower | in the sum they win | 38 to 60 | `row`, then `pile` or `feed` |
| A bar runs into a bar that comes in from the side | stopped, caught | 11 in, 3 give way | `turns` `{ v }` with `even`, a second bar with `over: true`, the view gives way 20 px |
| Used up while something grows | patience pays | 46 each, 7 apart | `turns` to `v: 0` over a bar that grows |
| Yesterday becomes a bump | you ain't seen nothing | 30 | a `views` key with `y` three times as high |
| Bar becomes the ground | this is all there is | 22 to 24 | `turns` `{ box: [0, 0, 1080, 1920] }`, bar `over: true` |
| The empty chart | nobody knows | 20 to wipe | `erase` |
| Column of text | the amount speaks | 52 | says `within`, `clip: true` |
| A word stands on the line | this is the ground we stand on | 11 | baseline on the edge, `flip` for descenders |
| A word walks up the line | effort, one by one | as drawn | says `along` |
| A word lies where the view will land | it was coming | | says with `at: [x, y]` |
| Level planted, reached | arrived | | `axis.y.words`, a dot at the crossing |
| Too short a band | missed it | 6 | `ranges`, a `notes` after it |
| Door | come in, more behind it | 26 | `turns` `{ door: 0.8 }` on a bar over another |
| The line draws the thing | it was that all along | 40 | a dome of data under a fast head, then a wider view (a loaf, a hill, a wave) |
| One mail leaves its column | this one arrived | 16 | `turns` to a `box` on one piece of `units` |
| Bar falls onto the line | something arrived | 12 | `turns` `{ base }` with `fall`, the view gives way 10 px |
| Bars as lines of text | the offer is built | 11 each | a bar grows in under the name, says `within` it or `at` its foot, the name goes up with `go` |
| Line lies down | end of the argument | 18 to 26 | `turns` `{ rule: [x0, y0, x1, y1] }` |
| Line closes to a ring | complete, again | 34 | `turns` `{ path: [...] }` |
| The land climbs over the name | it grows past us, on its own | 148 | a `views` key along x, the line drawn on with the same curve, says with `flip` |
| One, one, two, two, three | a little more each day | 17 a column | `units` |
| Steps instead of a slope | rules, prices, habits | | `curve: "step"`, `dots` on it |
| The counter rolls words | never, sometimes, always | 14 a step | `counters` |
| The air changes | cold, warm | 90 to 150 | `grounds` |
| The head as a sun or full stop | here, now | 8 | `head`, or a `dots` entry with `r: 46` |

Taken by the example films, do not repeat as a signature: a line that falls off a bar with the view after it to the word "That.", a bar cut in five, "Slow" walking up the line, small mails in growing columns, a hill that climbs over the name and turns its colour (266); a bar as a lift for its words, caught by a slab that comes in from the side, small runs that slide into one tower, a name that rises run by run (267); a line through the band "just right" while the phone rings (starter). Taken palettes: lilac, bottle green, tangerine, apricot (266); indigo, coral, shell, soft lilac (267); mustard, aubergine, brick (starter).

## Six structures

1. **Cliff and way back.** Small steps, one greed, the fall, the long climb; the view opens at the end (266).
2. **The missed moment.** A line passes the good band while nobody looks (starter).
3. **One mad bar.** One bar breaks the scale and is stopped; many equal small ones follow; piled up they stand higher (267).
4. **Expected and real.** A straight dashed line and what happened. They meet once, by accident.
5. **Wider and wider.** The same curve, each time with a longer axis: a day, a year, a life. Each range turns the meaning round.
6. **The timeline that goes on.** One level line, stops with one word each; the last stop is empty and the line goes on.

## Colour, type, sound

- Ground a pale or strong flat colour with a name; ink a very dark tone, also for the land; the accent warm and lighter than you think: ink on it needs 4.5 to 1. No red against green for bad and good: height says it.
- Faces: `newsreader` (serif, display size, 560), `schibsted` (newspaper sans, 700), `sofia` (condensed sans, 800, for narrow bars and long words). One face for a film. Another one: `tools/type_outlines.py` makes the outline file, then `addFace("name", json)`; licence into `studio/public/fonts`.
- Sound: `trace` lets the line be heard: its value is the pitch, so a fall is a fall. `stretch` for a bar that grows, `deep` where something lands, `click` for a cut, `tap` in climbing notes for small equal things, `glass` for the one good moment. Others: `tick thud pluck pop air land stamp drag draw key rim tom hat`. Bed `db` about -38 under a voice, away for the fall and the silence after it. Without a voice -46, and the line is the melody.

## Voice

Put a track with word times into `studio/public/vo/<id>/` (`vo.wav`, `words.json`: a list of `{ "text", "start", "end", "line" }` in seconds). To cut one from recorded tracks write `reels/<id>/voice-cut.json` and run `tools/voice_lines.py reels/<id>/voice-cut.json --out studio/public/vo/<id>`; `tools/voice_onsets.py studio/public/vo/<id>` gives the word starts in frames from the waveform. To voice the examples again, put the tracks named in their `voice-cut.json` into `studio/public/vo/` first. Without a voice leave `--voice` out.

## Steps

1. Axis words, the whole chart on paper, copy of at most 45 words. Voice cut and word starts, or a pulse.
2. `new_reel.py`; data and `views` first, look at eight stills without words. Then words, then sounds.
3. `chart_check` until it is clean. Four stills at full size: first frame, turn, signature, end. Would you hang them up?
4. Draft, sheet of 6 frames a second, a fresh critic with stills and the rules above. Expect two or three rounds.
5. Final, checks on the finished file, both copies.

Honest times on 4 cores without a graphics card: check 1 s, 8 stills 10 s, a draft of 28 s film 15 s, the final with both copies 2 to 3 minutes. The rest is thinking about data and words.

## Commands

```bash
cd A1/motion-plain-chart        # from the root of the repository
(cd studio && bun install)
python3 -m venv .venv && .venv/bin/pip install -q numpy scipy pillow opencv-python-headless fonttools brotli uharfbuzz
export REMOTION_BROWSER=$(ls -d /opt/pw-browsers/chromium-*/chrome-linux*/chrome 2>/dev/null | head -1)   # again in every new shell; empty: Remotion fetches its own

# every part on one sheet
(cd studio && SCALE=0.9 node stills.mjs src/v4/kits/plain-chart/gallery.ts PlainChartGallery /tmp/g 30,64,86,150)        # writes /tmp/g/f0030.jpg ...
# new film: makes studio/src/v4/reel<NN>/ and reels/<id>/ (script.json there is for your copy, no tool reads it)
.venv/bin/python tools/new_reel.py --from plain-chart --id <NN>-english-<slug> --comp <Comp>
cd studio
bun ../tools/chart_check.ts src/v4/reel<NN>/film.ts            # honest scale, words, contrast, overlaps, sounds; writes reels/<id>/film.json
SCALE=0.5 node stills.mjs src/v4/reel<NN>/entry.ts <Comp> /tmp/s 0,30,60,90
cd ..
.venv/bin/python tools/flow_check.py reels/<id>/film.json [film.mp4] [--scene]      # reading time, digits, safe area, ending; --scene for ten seconds or less
.venv/bin/python tools/flow_sound.py reels/<id>/film.json --out out/v4/<NN>_mix.wav [--voice studio/public/vo/<id>/vo.wav]
tools/flow_render.sh src/v4/reel<NN>/entry.ts <Comp> <frames> <NN> <file name> draft        # out/v4/<NN>_draft.mp4, half size; with a mix in place also <NN>_draft-sound.mp4
tools/flow_render.sh src/v4/reel<NN>/entry.ts <Comp> <frames> <NN> <file name>              # out/v4/final/<file name>.mp4 and <file name>-drive.mp4 (smaller), with sound; the name without .mp4
# after a change of sound only: the same line with `encode` at the end
.venv/bin/python tools/flashes.py out/v4/<NN>_draft.mp4        # [] is good; else (frame, change before, after, across): look at the frame, under 1.5 is a small jump
.venv/bin/python tools/dropouts.py out/v4/<NN>_draft.mp4 out/v4/<NN>_final.mp4        # only when both exist and come from the same sources
ffmpeg -i out/v4/<NN>_draft.mp4 -vf "fps=6,scale=150:-1,tile=14x12" -frames:v 1 /tmp/sheet.jpg        # ten seconds: tile=10x6; from a final scale=150:-1:in_color_matrix=bt709,format=rgb24, else the colours shift
```
Exit code 1 of a check means a line that starts with FAULT.

## How the kit thinks: `film.ts`

Data units: `x v base w` of bars, `data draw.to erase.to recent` of lines, `at: [x, y]`, axis words, `views.x`, `views.y`, `span`. Pixels: `plot box rule path size width head r reach gap` and `x y` of says. Frames: `at in out len words last`. The frame is 1080 by 1920, y grows downwards in pixels and upwards in data.

```ts
export const film: Film = {
  id, frames: 585, look: { ground, ink, quiet, accent, font: "schibsted", wght: 700 },        // more names are free: pale: "#FBE9B7"
  plot: [90, 300, 900, 960],                                                                  // x, y, w, h
  views: [{ at: 0, x: [0, 10], y: [0, 10] }, { at: 96, x: [0, 24], len: 26 }],                // name only what changes
  axis: { x: { words: [[0, "poured"], [19, "later"]] }, y: { rules: true, side: "high", words: [[9, "too hot"], [1, "cold", [40, 200]]] }, in: 4, out: 306 },
  lines: [{ name: "tea", data: [[0, 9.6], [12, 8.6], [16.6, 1.2, "straight"], [24, 0.8]], draw: [{ at: 0, to: 12, len: 80 }, { at: 100, to: 24, len: 40 }], width: 14, head: 17, recent: 2.5, past: "ink", color: "accent", area: "quiet" }],
  bars: [{ name: "made", x: 1, v: 4.4, w: 0.75, in: 352, len: 20, color: "accent" }],
  turns: [{ at: 436, of: "made", to: { box: [0, 0, 1080, 1920] }, len: 24 }],
  notes: [{ on: ["tea", 15.7], say: "There it was.", side: "left", reach: 120, size: 60, in: 204, out: 306 }],
  says: [{ say: "Tea.", x: 90, y: 430, size: 190, align: "l", out: 92 }],
  rest_from: 510,      // frame of the last new information
  bed: [{ from: 0, to: 178, chord: ["D2", "A2", "F#3"], db: -46 }], sounds: [{ f: 178, s: "trace", line: "tea", len: 14, low: "D3", high: "D4", db: -22 }],
};
```
- **views**: `x`, `y` are `[from, to]`; `plot` moves the plot; `follow: "tea", hold: [0.6, 0.5], span: [10, 10], only: "y", calm: 6` keeps the head of a line or the top of a bar at a part of the plot (y from below). `y: standAt(film, 6.5, 760, 115)` gives the range in which the value 6.5 stands at pixel 760 with 115 px to a unit. To keep one x in its place while the range changes, give it the same part, (x - from) / (to - from), in both ranges. `curve`, the same six everywhere: `glide` takes hold at once and lands long (views, default), `soft` starts at full speed and lands long (arrivals, growing bars), `hand` slow, fast, slow (big changes), `fall` slow start and no landing, `even` constant (a line that is drawn, default there), `cut` at once. When line and view move together give both the same curve and frames, else the head runs out of the picture. The first key stands at 0 and has x and y.
- **lines**: `curve` `smooth` (default, never above or below its data), `straight`, `step`; `"straight"` as third value makes only the way to this point straight. `draw` keys go on from one another; without `draw` the line is all there; `{ at: 0, to: 2, len: 0 }` starts it with a piece. `erase` takes it away from its start. The front of an area is an upright wall that travels with the head; for ground that is simply there use a second line without `draw`. `floor` of the area: `"frame"` (default), `"base"`, or a data value. `dash: 18`. `out` takes the line away, not its area: that goes with `erase`. `headOn: [[0, 232], [268, 600]]` the frames in which the head shows. `out`. x has to grow from point to point: a cliff is 0.04 wide.
- **axis**: `color`, `size: 46`, `in`, `out`, `width: 4`; `from` pixel x where the levels begin, `side: "low" | "high"` is left or right for y, below or above for x; `rules: true` draws a level through the plot with its word on top; `line: false` no axis line; a word may have its frames. It is painted over areas: on dark land it needs a pale `color`.
- **bars**: `x` is the middle, `base` 0, `curve` of growth `soft`, `in` a frame (negative: already grown at frame 0; without `in` it is simply there), `out`, `show: [from, to]`, `over: true` above the lines, `tints: [["accent", 120, 10]]` changes colour. `row("over", [1, 2, 9], { x0: 1, step: 1, w: 0.75, at: 20, every: 5, len: 14, color: "quiet", colors: { 2: "accent" } })` names them over0, over1. `units("day", [1, 1, 2], { x0: 1, size: [0.62, 0.58], gap: 0.33, at: 20, every: 17, rise: 3, color: "accent" })` builds columns of equal pieces. To stack bars by hand give each the `base` where the one below ends.
- **pile**: `...pile(bars, { x: 5.8, at: 70, every: 8 })` in `turns` brings bars from all over the chart into one pile, each on top of the last: the sum of many small ones. `...feed(bars, { x: 7.8, at: 60, len: 30 })` for equal bars: each slides along its base line to the foot of a tower and lifts it, so the tower rises straight; better than a pile for more than ten.
- **cut**: `...cut(bar, 5, 120, { way: "upright" })` in `bars` instead of the bar: pieces bar-0 to bar-4 from frame 120. If a turn moved it before, tell where it stands: `{ x: 17, base: -16, w: 8.6, v: 5.93, way: "upright" }`. Then one turn for each piece, v times w unchanged.
- **turns**: a bar takes `{ x, v, base, w }`, `{ box: [x, y, w, h] }`, `{ door: 0.8 }`, `{ data: true }` (back to its data); a line takes `{ rule: [x0, y0, x1, y1] }`, `{ path: [[x, y], ...] }`, `{ data: true }`.
- **says**: place by one of: `x, y` (baseline of the first line); `at: [x, y]` in data (it travels with the chart: give it an `out` before it reaches x 70), then `x`, `y` are an offset in pixels; `within: "made"` (centred, or with `align: "l"`; words keep their size when the bar gets smaller) with x, y from the bar's top left corner, negative from right or bottom, `clip: true`; `over: "made"` above it; `along: "tea", from: 3, gap: 24` on a line. `align` `"l" "c" "r"`. `how` `rise` (default), `fade`, `wipe`, `drop`, `cut`. `words: [frames]` one for each word; `last` the frame of the last spoken word (shorter reading time). `flip: { by: "tea", color: "ground" }` changes its colour where that area or bar passes (`skip: 6` leaves the first pixels under the edge alone, so that round letters do not leave crumbs). `hi: { by: "accent" }`, `rot`, `lead` (times size), `track`, `pairs: { "Yo": -0.03 }`, `go: [{ at, x, y, size }]`, `fixed` (not moved by the lens), `set: true` (may be cropped, not checked), `note: true` (this one says that it is a drawing).
- **dots** `{ data: [[72, 8]], r: 46, in: 557, over: true }` or `{ on: "tea", xs: [2, 5], frames: [16, 37], r: 24 }`, `ring: 8`, `go: [{ at, x, y, r, len }]` sends a dot to another place in the data. **ranges** `{ data: [[x, low, high], ...], color, in, draw }`. **marks** `{ kind: "level", y: 6, dash: 18 }`, `{ kind: "span", x: [6, 7] }`, in pixels `rule from to dash`, `disc x y r`, `ring x y r width`, `box`. **counters** `{ values: ["one", "a few"], at: [10, 50], x, y, size, align }`.
- **grounds** `[["warm", 408, 150]]`: colour, frame, length. **lens** `[{ at, v: [x, y, zoom], len }]`: pixel point in the middle of the frame.

## Parts, one line each

```tsx
<Chart film={film} f={useCurrentFrame()} />                         // everything, in the right order; children stand below the words, `behind` below all
<Scene film={film} f={f}><Areas film={film} f={f} /><Axis film={film} f={f} /><Bars film={film} f={f} /><Lines film={film} f={f} /><Dots film={film} f={f} /><Notes film={film} f={f} /><Says film={film} f={f} /></Scene>
<Words film={film} f={f} s={{ say: "Tea.", x: 540, y: 800, size: 200, in: 10 }} />
```
Order: spans, areas, ranges, levels and axis words, bars, axis lines, dots, lines, bars and dots with `over`, marks, notes, says, counters. For own code: `scaleAt(film, f)` gives `px(x)` and `py(y)`, `headOf(film, f, "tea")`, `barAt(film, f, "made").box`, `valueOf(line, x)`, `lineAt(film, f, "tea")`, `fit(text, width, max, { font, wght })`.

## Checks and traps

- The list "when each word can be read" is the film as a reader gets it. Read it aloud.
- "scale wobbles": two changes of range too near. Make them one key, or only move along.
- "pieces are 104 %": width and height were changed in different turns.
- "covers axis: ...": give the word frames, `[value, word, [from, to]]`.
- **A bar that becomes the ground** needs `over: true` to cover lines, axis and other bars. What stands on the new ground is a `marks`, `says`, `counters`, or a bar with `over: true` that comes later in the list.
- **Two bars without a common foot**, or a foot outside the frame, cannot be compared.
- **A view key at the frame of a turn** moves the target: finish the turn first.
- **A flat line looks dead**: let the head creep, or let the view move along.
- **The end stands still**: give the lower third a slow row (`units`) and the line a last small step.
- **Too early**: a word that waits in the data (`at`) can come into the frame before its joke. Look at the frames before.
- Two says under each other: baselines at least 1 times the size apart, else "lie on each other".
- `flow_check` alone knows the safe area: run it right after `chart_check`.
- **A frame without a word**: the browser loses something now and then. `dropouts.py` finds it; render again.
- Digits are refused without `look.source`.

## Other subjects

- **A sourdough bakery, "Nothing happens. For hours."** The line lies flat on "dough" while the light changes; words get smaller with waiting. In the last stretch it rises to "bread" in one move, and the view has to go after it. Rye brown, flour, butter yellow; Newsreader.
- **A language school, "Fluent in five minutes."** A dashed straight line goes to "fluent". The real one is a staircase with long treads and a dip at "first phone call". The range widens until both meet. Petrol, chalk, coral; Schibsted Grotesk.
- **A repair shop, "Buy cheap."** Bars: bought, bought, bought, bought. One taller bar: repaired. The four slide on top of each other and are higher. The one bar opens as a door. Moss, bone, signal blue; Sofia Sans Condensed.

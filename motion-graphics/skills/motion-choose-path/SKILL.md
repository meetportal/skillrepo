---
name: motion-choose-path
description: Make voiced vertical reels (1080x1920, 30 fps) in Remotion styled as a choose-your-path game book lying open on a desk under a lamp, drawn in code with no footage. An illustrated page asks a question with two choice buttons, a pencil ticks one, and the page turns to the outcome; the wrong choice races through red pages to THE END, the bookmark ribbon pulls the reader back, the right choice turns through illustrated pages to a GOOD ENDING with a pinned reply, and the call to action is printed on the book's back cover. Use for "two ways to do this" stories, decisions, myths against good practice and "what happens if" warnings, in English or Hinglish.
---

# motion-choose-path

> **Build to `motion-build`.** This skill supplies the device, the scene ideas and the code starting point. Where it disagrees with `motion-build`, `motion-brief`, `motion-voice` or `motion-sound` on fonts, sizes, colours, safe zones, the ending or sound, those skills win.

The book is the argument. The first page is a decision everyone recognises (send it all today, or set it up properly), shown as a crossroads illustration and two large choice buttons. The viewer watches the wrong choice play out first, page by page, until a red THE END with the casualty (the invoice) pinned to it. Then the ribbon tugs, the pages riffle back, the wrong button gets struck through, and the right one is ticked: each page that follows is one part of the fix, and the last is a GOOD ENDING with the reply. Every page carries its own title, so a viewer follows it with the sound off.

The device is the argument `device` of this skill: any story with two paths through it. What varies per story is the question, the two choice labels, the outcome pages (title and illustration) and the endings. The desk, lamp, book, page turn, ribbon, pencil and back cover stay.

## Start a new reel

1. Copy `studio/src/v4/reel137/` to `studio/src/v4/reel<NN>/` and rename the composition in `entry.ts` and `index.tsx`.
2. Point `timing.ts` at `studio/public/vo/<id>/words.json`, set `DURATION` to the bed length times 30, and remap every beat object (`HOOK`, `ASK`, `CHOSE`, `STORM`, `INVOICE`, `END`, `BACK`, `SETUP`, `DOMAINS`, `WARM`, `LIMIT`, `HOME`, `GOOD`, `BRAND`, `OFFER`) to word indexes with `w(i)`, `wEnd(i)` and `beat()`. Nothing is typed as a frame number. Rebuild `GROUPS` (caption word ranges) and leave out the words a page shows large ("The end", "Good ending").
3. Edit `TURNS` and `ORDER` in `index.tsx` for the page sequence, the page texts in `renderPage`, the pencil keys in `penPath`, then `sound.ts`, and write `reels/<id>/cues.json` and `shots.json` from `buildCues()` and `buildShots()` with a short script (bundle it with the studio's `esbuild` and run it with `node`).
4. Styleframes, stills and typecheck as `motion-build` says.

Example reel: `reels/137-english-choose-path/` (composition `TwoEndings`, code in `studio/src/v4/reel137`).

## Design system

| Token | Value | Use |
|---|---|---|
| Desk | `B.desk` and a walnut plank texture, warm lamp pool from the top left | the world, `Desk`, `LampLight` |
| Paper | `B.paper` `#F5EBD3` with a fibre texture, gutter shadow on the spine side | every page, `Page` |
| Ink | `B.ink` `#2A1D13`, 5 px rough lines | illustration outlines, titles |
| Wrong path | `B.red` `#C9302A`, storm greys `B.storm` | the red choice, SPAM signs, THE END |
| Right path | `B.green` `#2C8A4D`, grass, sun yellow `B.sun` | the green choice, signposts, GOOD ENDING |
| Cloth | `B.cloth` `#1E4A3B` woven texture, gold `B.gold` foil | the cover boards and the back cover |
| Ribbon | `B.ribbon` `#B3202A` satin | the bookmark |

- Type: page titles in Instrument Serif at 110 to 130 px; choice buttons, labels and signs in Geist 600 to 800 at 42 to 68 px; THE END in Instrument Serif at about 236 px; the back cover in Geist 128 to 190 px with one serif italic line. Two families on screen at most.
- Illustrations are ink and watercolour drawn in SVG: `rough` and `roughEllipse` jitter every outline, `Wash` lays a fill with a darker bleed edge and an ink line. No filters on large areas.
- Motion: page turns take 14 frames (in-out), race turns 8, riffles back 6; the pencil ticks in 8 frames; buttons flood with colour from the left in 10; stamps and signs `snap` in from 1.5 to 1 times their size; small shakes on SPAM, THE END and the pin.

## Layout

World coordinates: the spine is at `x` 0, the right page covers `x` 0 to 1000 and `y` 0 to 1500 (`PAGE`), the left page `x` -1000 to 0. The camera keeps the right page filling the width at zoom 1 (`x` 500). Three framings:

- Hook, `y` 790: the title and the illustration sit in the safe band, the first choice peeks in below.
- Choices, `y` 1180: both buttons (page `y` 990 to 1406) sit in the band; the desk with its props fills the bottom.
- Outcome pages, `y` 780: title at page `y` 140, illustration at page `y` 300 to 1300 (`ART`). Keep labels in the top 700 px of the illustration, because the caption pill sits at screen `y` 1226.

Desk props sit where the page does not: a mug cropped by the right edge, a die, a note pad and erasers at the bottom, an eraser and a note pad above the book. They stay large and cut by the frame edge.

## Components (`studio/src/v4/kits/choose-path-pro.tsx`)

| Component | Props | For |
|---|---|---|
| `World`, `rig`, `Place` | `cam` (`{x, y, zoom}`), `shake`; keys `{at, dur, ease, cam}` | the 2D desk camera and placing things on it |
| `Desk`, `LampLight` | `x`, `y`, `r` | walnut desk and the lamp pool |
| `BookBed` | `pagesLeft`, `pagesRight` | cover boards and the page block edges |
| `Page`, `Verso` | `side`, `tint`, children | a page with paper, gutter and light; a printed back page |
| `TurningSheet` | `p` (0 to 1), `front`, `back` | the page turn: the front narrows to the spine, the back opens on the left, with a cast shadow; run `p` backwards to turn back |
| `Ribbon` | `onPage`, `tug`, `f` | the bookmark, on the page or hanging from the spine; `tug` pulls it |
| `PencilAt`, `Pencil` | `x`, `y` (tip), `rot`, `lift` | the pencil that ticks and strikes choices |
| `Choice` | `label`, `sub`, `tone`, `icon`, `state` (`hot`, `tick`, `fill`, `strike`) | the two choice buttons |
| `RunningHead`, `PageTitle`, `Folio` | `text`, `y`, `size`, `color`, `p` | page furniture |
| `CrossroadsArt` | `f`, `chosen` | the decision illustration with two signposted roads and the sack |
| `StormArt` | `f`, `fly` (per envelope), `spam`, `sign`, `dim` | envelopes flying into the SPAM pit |
| `DomainsArt`, `WarmArt`, `LimitArt`, `HomeArt`, `MeadowArt` | progress values per beat | signpost of sending domains, stepping stones, a gate with "a few a day", the main domain cottage, the sunny meadow |
| `RushPage`, `EndTitle`, `Stamp` | `k`; `text`, `color`, `p` | racing red pages, THE END, the GOOD ENDING stamp |
| `Invoice`, `Pin`, `ReplyCard`, `Env` | `stamp`; `color`; `name`, `subject`, `lines`, `tick` | the casualty, pins, the reply, envelopes |
| `MailinfraCard` | `rows`, `warm`, `limit` | the product card that slides over the last page |
| `BackCover`, `Deboss`, `Foil` | children; `size`, `sweep`, `color` | the cloth back cover, the blind-pressed offer lines it shows from the cut, and the gold foil that fills them as the voice reads |
| `Mug`, `Die`, `NotePad`, `Eraser` | sizes | desk props |
| `BookCaptions` | `f`, `lines` | the caption pill |

## Scene grammar

| Scene | Job | Book | Timing |
|---|---|---|---|
| The choice | the hook | chapter page with the crossroads, the pencil hovering over the red choice | frame 0 |
| Two paths | the question | camera slides to the buttons, each lights as it is read | on each option |
| Wrong choice | the decision | tick, red flood, page turn | on the chosen word |
| Outcome | the failure | one page per consequence, its art animating to the word | one turn per line |
| THE END | the decisive event | pages race in red, THE END slams, the casualty is pinned | on "the end" |
| Go back | the turn | ribbon tugs, pages riffle back, the red choice is struck | on "go back" |
| Right choice | the fix | tick, green flood, one page per part of the fix | one turn per fix |
| GOOD ENDING | the proof | a reply arrives and is pinned, the green stamp lands | on "reply" and "good ending" |
| Brand | the product | the Mailinfra card slides up over the page, the wordmark in the corner | on the brand name |
| Back cover | the call to action | hard cut to the back cover with the offer in foil | on "start free" |

## Writing a script for this style

- 70 to 90 words, second person, like a game book: "You're about to...", "Do you... or...?", "You chose...", "The end.", "Let's go back.", "This time, you choose...".
- Two options of at most four words each, both readable on a button.
- Three or four pages per path at most, each a short line the page title can echo.
- Say "the end" and "good ending" alone, so the pages can carry them without captions.

## Variations

- One path only, read as a dare: every page is a consequence until THE END, then the back cover offers the good path.
- Three choices on the first page for a "which one are you" story.
- A dungeon-map book: the illustrations are one map, and each turn moves a token along it.
- Hinglish: page titles in Latin-script Hinglish, choice buttons stay short.
- Topics that fit: launch decisions, migrations, pricing mistakes, onboarding paths, any "do it fast or do it right" choice.

## Sound

`r6-whoosh` rotated for each page turn, `r6-tap` for every page of a riffle, `r6-marker-short` and `r6-click` for the tick, `r6-marker` for the strike, `r6-riser` into the SPAM slam with `r6-spam` and `r6-thud`, `r6-thud` on THE END, `r6-pop` for each signpost board and flag, `r6-notify` for the reply, `r6-check` for proofs, `r6-toggle` for warm-up, `r6-thud` on the cut to the back cover.

## Checks

- Every page has a title and one illustration that tells its line on its own.
- The pencil tip touches the box when it ticks and the button floods only after the tick.
- During a turn the page underneath is the next page going forward and the current page going back.
- The caption pill never covers a label; it hides on THE END, GOOD ENDING and the back cover.
- No digits anywhere: dots on the daily limit sign, words on the flags.
- The desk shows large props in every frame where the page does not fill the screen.

## Pitfalls

- `TurningSheet` fakes the turn with `scaleX` and `skewY`; keep `overflow: hidden` on the page so art does not spill while it narrows.
- Page content renders with the current frame, so a page shown on a turning sheet keeps animating; start a page's animations after its turn ends.
- `keys` in `penPath` needs increasing frames; when two beats sit close, check the pencil does not jump.
- The Mailinfra card sits on the desk layer above the book, so the camera must move down to it; keep its text at 40 px or more at zoom 1.
- A page revealed by a fast turn must already show its title, or the race lands on a blank page; print THE END from the start of the last race turn.
- `Foil` uses background-clip text; give a solid `color` for lines that must read on small phones.

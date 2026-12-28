---
name: motion-newsprint
description: Make voiced vintage newspaper reels (1080x1920, 30 fps) in Remotion with no footage, for any topic. A front page spins in from nothing onto a dark desk, a blackletter masthead, a headline that stamps in word by word, halftone pictures that act out the story, a red pen that circles the cause and crosses out mistakes, then a late edition spins in over it with the fix as a checked list and a rubber stamp payoff. Use for "breaking news" hooks, problem and fix stories, myth busting, announcements and launches, in Hinglish or English.
---

# motion-newsprint

> **Build to `motion-build`.** This skill supplies the device, the scene ideas and the code starting point. Where it names fonts, text sizes, colours, safe zones, an end card, a script length or stock sounds, `motion-build`, `motion-brief`, `motion-voice` and `motion-sound` win: no Poppins or Lora, no `EndCard`, no library music.

The page is the caption: the headline says the hook, the pen marks say the problem, and the second edition says the fix. New ideas need new headlines, pictures and lists; the desk, pages, spin, masthead, pen and stamp stay.

Starter: `studio/src/v4/starter-newsprint/` (composition `Newsprint`, sample English script in its `script.json`, placeholder word timings in `studio/public/vo/starter-newsprint/words.json`). Start a reel with `python3 tools/new_reel.py --from newsprint --id <NN>-<language>-<slug> --comp <Name>` and follow "Make a new reel in any style" in the README. Preview a script before voicing with `python3 tools/sample_words.py reels/<id>/script.json --out studio/public/vo/<id>/words.json`.

Example reel: `reels/25-english-newsprint/` (code in `studio/src/v4/reel25`, final `mailinfra_reel25_newsprint_english.mp4`), voiced from the starter's sample script.

## Design system

| Token | Value | Use |
|---|---|---|
| Desk | `Desk`, `#3A3229` to `DESK` `#24201B` with a dark halftone | behind the pages |
| Newsprint | `NEWSPRINT` `#EFE8D8` with fibre noise, a centre fold and a warm vignette | every page (`Page`) |
| Ink | `INK` `#1A1714`, body bars at 34 percent | type, rules, pictures |
| Pen | `PEN` `#D33A2C` | circles, crosses, ticks, ribbons and the rubber stamp; the only colour on the page |

- Type: masthead in UnifrakturMaguntia (`BLACKLETTER`) at 118 px; headlines in Playfair Display Black (`NEWS_SERIF`, weight 900) at 120 to 140 px, upper case; lists in Playfair Bold at 54 to 66 px; captions in Playfair italic 30 px (decoration only); labels and ribbons in Poppins ExtraBold.
- Pictures (`Photo`) are drawn shapes in grey tones, forced to greyscale and covered with a 7 px halftone, so anything drawn inside them prints like a newspaper photo.
- Motion: `Spin` brings a page in from 4 percent scale with two turns and a motion blur that fades (22 frames, expo out); headline words slam from 135 percent scale with a blur (5 frames); pen strokes draw on through `pathLength`; the camera (`pageZoom`) eases between page regions over 18 frames.

## Layout

Page is 1000 x 1500 at `x` 40, `y` 210. Page coordinates: masthead 30 to 235, ribbon at 268, headline from 336 (two lines at 128 px end near 600), pictures and body from 640, a rule at 1130, the cause or list block from 1156. When the camera pushes in (scale 1.1 to 1.2), keep page text at least 100 px from the page's left edge so it stays inside `x` 60 on screen, and frame the shot so the page bottom sits near `y` 1650 rather than leaving empty desk.

## Components (`studio/src/v4/kits/news.tsx`)

| Component | Props | For |
|---|---|---|
| `Desk` | | background |
| `Page` | `x`, `y`, `seed`, `shade`, children | a newspaper sheet; `shade` darkens it when a newer page lands on top |
| `Spin` | `at`, `dur`, `turns`, `origin`, children | the spinning newspaper entrance |
| `Masthead` | `name`, `strip` (words for the dateline strip) | paper name, double rule and dateline |
| `Ribbon` | `at`, `text`, `x`, `y`, `color` | BREAKING NEWS, UPDATE, EXTRA bands that wipe in |
| `Headline` | `lines` (`{text, at, color}` per word), `size`, `y`, `x`, `w`, `align`, `weight` | the stamped headline |
| `BodyText` | `x`, `y`, `w`, `h`, `cols`, `seed`, `dropCap`, `line` | grey bars as body copy, with a drop cap |
| `Photo` | `x`, `y`, `w`, `h`, `caption`, `tone`, children | a halftone picture box |
| `InkEnvelope`, `Folder` | `w`, `x`, `y`, `rot`, `label` | picture props |
| `PenCircle` | `at`, `x`, `y`, `w`, `h`, `dur`, `seed` | a hand-drawn circle around a word |
| `PenMark` | `at`, `x`, `y`, `size`, `kind` (`x` or `check`) | crosses on mistakes, ticks on fixes |
| `RubberStamp` | `at`, `text`, `x`, `y`, `rot`, `size` | the payoff slammed across a picture (centre point coordinates) |
| `pageZoom` | `f`, `shots` (`{at, x, y, s}`) | camera transform for the page layer |

## Scene grammar

| Scene | Job | Page | Timing |
|---|---|---|---|
| Hook | breaking news | front page spins in, ribbon, headline words stamp | spin from frame 0, each headline word on its spoken word |
| Picture | show it | the photo acts out the headline (envelope drops into SPAM) | on the result word |
| Cause | why | push into the lower block; each cause line slides in with a pen X; the key phrase gets a pen circle | each line on its word |
| Fix | the update | late edition spins in over the shaded front page; UPDATE ribbon; the fix headline stamps | spin at the scene start, headline on the brand words |
| List | what changes | checkbox list, a pen tick on each item | each tick on its word |
| Payoff | the result | the picture plays the good outcome and a rubber stamp slams across it, 10 px shake | on the payoff word |
| End card | CTA | `EndCard reveal="dissolve" top={420}` | at the URL word |

## Writing a script for this style

- 30 to 45 words. Open like a news anchor: "Breaking news", "Today's update", "Extra".
- A headline is at most 12 characters per line at 128 px (COLD EMAILS, VANISH, SETS IT UP); write it so the voice says those exact words.
- Causes and fixes are short phrases of at most 26 characters at 54 px, three of each at most.
- No numbers anywhere on the page: no dates, prices, issue numbers or statistics. The dateline strip uses words (MORNING EDITION, PRICE: FREE).

## Variations

- A tabloid: red masthead band, condensed headline in white on red, bigger photo.
- A stack of papers: three editions spin in one after another, each headline worse, then the fix edition.
- Classified ads page: a grid of small boxed ads, one per mistake, the pen circles the one ad for the fix.
- A newsstand: the camera pulls out from the page to a rack of papers that all carry the fix headline.
- Topics that fit: product launches, myth busting, "what changed this month", industry warnings.

## Sound

`07-rustle` and `15-whoosh` under the spin, `07-slap` when the page lands, `06-stamp` or `13-slap` on each headline word (-26 dB), `06-pen` for circles and crosses, `06-pen-short` for ticks, `07-stamp` with the rubber stamp, `11-bell` for the late edition, `05-sting` on the end card.

## Shoot it on the desk

The front page and the late edition can be laid on a photo-scanned desk with real light, shadows and a handheld camera instead of the drawn background. See "Shoot paper on a real desk" in `motion-build`. Tested: print `FrontPage` and `LatePage` flat inside `<Page x={0} y={0}>` (1000x1500) with every mark in place. The late edition lands on the bad one on "update", turned a few degrees the other way so the old page still shows at the edge.

## Checks

- Headline lines fit the page width at their size (no clipping at `w`), and every headline word is on screen before the voice moves on.
- Meaningful page text is at least 44 px on screen; captions and the dateline are decoration only.
- During camera pushes nothing that carries meaning is outside `x` 60 to 1020; the desk never fills more than a third of the frame.
- Pen marks sit beside the text, never across the words they explain (except circles).
- The front page is hidden after the late edition has landed (`f < S_FIX + 24`).

## Pitfalls

- `Headline` keys words by text; two identical words in one headline need different text (add a non-breaking space) or they collide.
- `RubberStamp` uses multiply, so over a dark picture it disappears; place it over light areas.
- `Spin` scales around the frame centre; a page that is not centred spins off-axis, so pass `origin` to match the page centre.

## Premium kit

`studio/src/v4/kits/broadsheet-pro.tsx` puts a real broadsheet on a breakfast table in soft morning window light. The paper fills the frame in every shot; a coffee cup and a crumpled napkin sit on the table at its edge in the opening wide, and a window light with soft mullion shadows lies across everything. The paper is newsprint with fibres, a horizontal fold, a gutter shadow at the spine and a stack of sheets underneath; all print sits in one letterpress ink layer (multiply over the paper, masked by an uneven ink texture) so type, rules, engravings and halftone photos all print the same way. The red is a real rubber stamp: a wooden stamp comes down, presses and lifts, leaving a rough red impression. Nothing printed animates; the story moves by camera, by physical events (a page turn with a real curl and cast shadow, stamps, a new edition dropping onto the table) and by what the next page says. Use it instead of `kits/news.tsx` for new reels; build to `motion-build`.

Textures are generated, not downloaded: `python reels/84-english-newsprint/textures.py studio/public/broadsheet` writes the paper, ink and stamp masks, wood, window light, fold shading, the cup, the napkin and the halftone envelope photo (numpy only, the halftone is real rotated dots). Add a scene to `envelope_photo` for a new picture.

Example reel: `reels/84-english-newsprint/` (composition `FrontPage`, code in `studio/src/v4/reel84`). Hook: the whole front page of "The Morning Inbox" on the table, masthead and the headline LOCAL COMPANY SENDS A GREAT EMAIL readable at once, deck "Nobody sees it.", a halftone photo of the unopened envelope alone on a doormat. The camera pushes onto the headline, the photo, a witness pull quote and a teaser box, "So what happened? Turn the page." The page lifts from its right edge, curls over with shadow and lands on the left while the camera rides its edge onto page two: IT WENT OUT FROM THE MAIN DOMAIN, an engraved diagram of willowrig.co carrying cold email and invoices into a SPAM bin, and a MISSING notice for the invoice. Across the gutter, page three's corrections box is stamped CORRECTION in red and each fix gets a red tick stamp: own domains (domain signs), warmed up first (sand timer), a steady pace (metronome), with Mailinfra in the box footer. Tomorrow's edition drops onto the table with the headline A REPLY., a reply from Hannah Cole as the lead story and a second reply column. The call to action is a full width sponsor ad printed at hero size.

| Component | Props | For |
|---|---|---|
| `useBroadsheetReady`, `TexturePreload` | | font gate (render nothing until the fonts measure right) and the hidden `Img` mounts every CSS texture needs |
| `camAt(f, shots)`, `camTransform(cam)` | `{ at, dur, x, y, s, r }` | camera in world coordinates; the page is `PAGE` 1200 by 2600 with the spine at `x` 0 |
| `Table`, `WindowLight`, `Prop` | position, size, `src` (`TEX.cup`, `TEX.napkin`) | the breakfast table, the light over everything (multiply, last in the world), cup and napkin |
| `Sheet`, `Stack` | `gutter`, `seed`, `lift`, `stamps`, children | one newspaper page: paper, ink layer for children, stamp layer, fold shade, gutter |
| `Masthead`, `Headline`, `Text`, `Caps`, `Rule`, `Body` | `lines`, `w`, `max`, `cols`, `seed`, `dropCap` | print; headline lines are fitted to the column width, body copy is real justified English filler |
| `Halftone`, `PullQuote`, `Teaser`, `MissingNotice` | `src`, `caption`, `text`, `by`, `title`, `line`, `lines` | front page and page two furniture |
| `DomainDiagram` | `domain` | engraved figure: one domain sign, one pipe carrying cold email and invoices, a SPAM bin |
| `CorrectionsBox`, `correctionsRow` | `kicker`, `intro`, `fixes` (`icon`: signs, hourglass, metronome), `footer` | the corrections box; leave the band under the kicker clear for the red stamp |
| `IconSigns`, `IconHourglass`, `IconMetronome`, `IconEnvelope`, `IconInvoice` | `size` | small engraved icons with hatching |
| `RedStamp`, `CheckStamp` | `f`, `at`, centre `x`, `y`, `rot`, `text` | a wooden stamp comes down for nine frames, presses on `at`, lifts away; pass them in `Sheet`'s `stamps` |
| `ReplyLetter`, `SecondReply`, `SponsorAd` | names, `text`, `start`, `site`, `offer` | tomorrow's paper: the reply as the lead story, a second reply column, the full width ad that carries the call to action |
| `PageTurn`, `turnState` | `t`, `front`, `back` (flat page prints), `band` | the page turn, all in 2D and drawn from two flat prints of the pages (render each page once as a still through a small prints entry, like `reel84/prints.tsx`, at 1.5x, saved as JPG): a flat part, a curl of thin strips around a moving cylinder drawn as their flat projection (each strip is a `scaleX` slice of the front print or the back print, shaded by its angle to the light, with a highlight near the crest), the turned part landing on the left with a soft shadow, and a moving gradient shadow on the page beneath; `turnState` gives the curl and the left edge so the camera can ride it |
| `Drop` | `f`, `at`, `from` (`dx`, `dy`, `z`, `rot`), `origin`, `perspective` | a new edition falls onto the table, faked in 2D: a scale about the camera centre that shrinks to one as it lands, while its shadow tightens |
| `PressCaptions` | `words`, `hide` | captions on an ink pill at `y` 1336, hidden while the page prints the same words |

Rules that keep it working: key print sits between page `y` 300 and about 2050, because the camera may never show past the page edge and the safe band ends at screen `y` 1300; during the turn keep the frame's left edge right of the spine until the turned page covers the table there (`turnState(t).edgeL`); every CSS texture also mounted once as a hidden `Img`; no CSS 3D anywhere (no `perspective`, `preserve-3d`, `translateZ` or `rotateX/Y`): those layers get dropped or corrupted when two render tabs share the GPU, so the turn and the drop are projected by hand in 2D; never put live page DOM inside the curl strips: a copy of a masked, multiply blended sheet per strip runs Chrome out of GPU memory and the video shows repeated tiles, white blocks and black bands, so the strips slice the flat page prints as CSS backgrounds (mount the prints in `TexturePreload extra`); never mount a Remotion `Img` per strip either (a delayRender and a large decode per strip per frame stalls the renderer); and check one real video render of the turn, not only stills.

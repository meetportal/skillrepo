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

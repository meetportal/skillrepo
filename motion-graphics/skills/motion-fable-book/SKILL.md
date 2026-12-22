---
name: motion-fable-book
description: Make voiced storybook fable reels (1080x1920, 30 fps) in Remotion with no footage, for any topic. An open hardcover picture book on a warm wooden table, bound along a horizontal spine: a watercolour illustration on the upper page (wobbly washes, pigment granulation, darker pooled edges, sepia ink lines, paper grain) and the story text on the lower page with a red drop cap and red italic key words that ink in on their spoken word. The wrong way plays out as the first story, a real 3D page turn flips into the right way, and a moral card closes the fable. Use for "the tortoise and the hare" style contrasts, morals, and gentle explainers, in English or Hinglish.
---

# motion-fable-book

> **Build to `motion-build`.** This skill supplies the device, the scene ideas and the code starting point. Where it names fonts, text sizes, colours, safe zones, an end card, a script length or stock sounds, `motion-build`, `motion-brief`, `motion-voice` and `motion-sound` win: no Poppins or Lora, no `EndCard`, no library music.

The book is the argument: page one is the cautionary tale, the page turn is the change of heart, page two is the better way, and the moral card names the product. New ideas need new characters and illustrations; the table, book, page grain, text page, drop cap, page turn and moral card stay.

Starter: `studio/src/v4/starter-fable-book/` (composition `FableBook`, sample English script in its `script.json`, placeholder word timings in `studio/public/vo/starter-fable-book/words.json`). Start a reel with `python3 tools/new_reel.py --from fable-book --id <NN>-<language>-<slug> --comp <Name>` and follow "Make a new reel in any style" in the README. Preview a script before voicing it with `python3 tools/sample_words.py reels/<id>/script.json --out studio/public/vo/<id>/words.json`.

Example reel: `reels/58-english-fable-book/` (code in `studio/src/v4/reel58`), voiced from the starter's sample script.

## Design system

| Token | Value | Use |
|---|---|---|
| Paper | `PAPER` `#F4EAD3`, `PAPER_DARK` `#E4D3AF`, grain and fibre noise in multiply | both pages |
| Ink | `INK` `#3B2A1E` | body text and pen lines |
| Red | `RED` `#B3322B` | drop cap, key words, stamps, banners, wax seals, ribbon |
| Cover | `COVER` `#6E2422` cloth with a page block edge | the book |
| Washes | `WC` palette: sky, warm sky, hills, ground, hare, tortoise, shell, wood, stone, castle, roof, sun, three letterbox colours | illustrations |

- Type: Playfair Display (`BOOK_SERIF`, loaded by the kit) at 94 px for body text, a red 900 weight drop cap at three lines tall, key words in Lora bold italic red. Short beats ("all at once.", "He reached the inbox.") go up to 116 to 130 px.
- Watercolour: every shape goes inside `Wash` (displacement for wobbly edges, a grain mask for granulation, an eroded ring for pooled edges) at 0.55 to 0.8 opacity so overlaps deepen; outlines go inside `Ink` (a gentle wobble in sepia). Keep shapes simple and large; the filter does the painting.
- Motion: words ink in on their spoken frame (opacity, a blur and a small rise over 7 frames), the drop cap settles from 130 percent, the camera drifts and pushes gently (scale 1.0 to 1.06, a small roll), characters move like a picture book (two-pose run cycles, gentle bobs), a short shake on the big impact.

## Layout

The book cover spans `x` 30 to 1050 and `y` 196 to 1704; the upper page sits at `y` 226 and the lower page at `y` 954, each 968 by 720, with the spine at `y` 950. Illustrations draw in a 968 by 720 view box (1 to 1 with the frame) with the ground near `y` 620; keep characters at 1.4 to 1.6 scale so they read. Text sits centred in the lower page inside 64 px margins. A red ribbon bookmark hangs below the book.

## Components (`studio/src/v4/kits/fable-book.tsx`)

| Component | Props | For |
|---|---|---|
| `Table` | | the wooden table and warm lamp pool |
| `Book` | `top`, `bottom`, `leaf` | cover, page block, both pages and the spine shadow |
| `Page` | `side`, `id`, children | a paper page with grain, gutter shading and vignette |
| `Leaf`, `turnAngle` | `angle`, `front`, `back`; `f`, `at`, `len` | the 3D page turn around the spine with shading on both faces and cast shadows on both pages |
| `Illustration` | `id`, children | the SVG with the watercolour and ink filters |
| `Wash`, `Ink` | `id`, children, `opacity` | watercolour fill and pen line groups |
| `Landscape` | `id`, `warm`, `sun` | sky, hills, warm-up glow and a rising sun |
| `Hare`, `Tortoise` | `x`, `y`, `s`, `f`, `running` or `walking`, `shock`, `sack`, `smile` | the two characters |
| `Gate` | `x`, `y`, `shut` 0 to 1, `spam` 0 to 1 | the gate that slams, with a SPAM stamp |
| `Letterbox`, `Castle`, `Letter`, `Flight` | grow and flag; open and banner; flying letter bursts that fall into a pile | the world |
| `TextPage`, `words` | `f`, `from`, `to`, `drop`, `dropAt`, `lines`, `size`; text, word frames, emphasis indexes | the story text, one beat per `TextPage` |
| `MoralCard`, `Ornament` | `f`, `at`, `brandAt` | the closing moral with Mail Infra in words and a wax seal |
| `bookCam` | keys | camera transform for the whole scene |

## Scene grammar

| Scene | Job | Device | Timing |
|---|---|---|---|
| Once upon a time | hook | the book open, drop cap, the first character idle | first word |
| The mistake | the problem | the character acts (runs, sends, piles up) as the text inks in | each beat on its first word |
| The consequence | the turn of fortune | a big illustrated impact (gate slams, stamp) and a short shake | on the impact word |
| Page turn | the decisive event | `Leaf` flips the text page up over the spine; the back face is the new illustration | ends on the first word of the new story |
| The better way | the solution | the second character, each fix appears as a new object on its word | each beat on its first word |
| The happy ending | the payoff | arrival, a door opens, a banner names the result | on the result word |
| The moral | CTA setup | `MoralCard` slides onto the text page; Mail Infra lands, then holds | on "moral" and the brand words |
| End card | CTA | `EndCard reveal="dissolve" top={420}` | at the URL word |

## Writing a script for this style

- 40 to 50 words, fable voice: "Once upon a time", "The patient...", "The moral:".
- Two characters with one trait each; the second story mirrors the first.
- One sentence per text beat, 3 to 7 words on the page at a time; mark one or two key words for red italics.
- No numbers anywhere on the page.

## Variations

- A left and right spread for wider stories, with the camera panning between pages.
- Other animal pairs: ant and grasshopper (preparing ahead), crow and pitcher (small steps), lion and mouse (small helpers).
- A night edition: blue washes and a candle lamp pool on the table.
- A pop-up page instead of an illustration for the happy ending.
- Topics that fit: deliverability habits, patient growth, "slow is smooth" processes, onboarding morals.

## Sound

`07-sheet` and a soft `10-swell` to open, `07-rustle` for movement, `11-whoosh` for the burst, `09-thud` plus `15-clunk` on the slam, `07-stamp` on the stamp, `09-flip` plus `06-sheet` for the page turn, `11-pop` as objects appear, `08-tick` for each small step, `11-click` as the door opens, `14-chime` on the happy ending, `06-slide` for the moral card, `09-ding` on the brand, `05-sting` on the end card.

## Checks

- Every text word appears on or just after its spoken word; no beat shows more than about seven words.
- The page turn reads in at least three stills: lifting, edge on, landing.
- Characters are large, on the ground and not overlapping the gate or the castle.
- Nothing important outside `x` 60 to 1020 and `y` 250 to 1650; the camera never crops the text margin.

## Pitfalls

- `TextPage` lines are inline blocks; a drop cap floats, so the first line can wrap. Start the first word after the drop cap without its first letter ("nce", "he").
- Filters are found by id; give each `Illustration` and `Page` an id and reuse the same id for the same scene.
- During the turn the lower page must already show the new text and the upper page the old illustration; the leaf carries the old text on its front and the new illustration on its back.
- A low `perspective` makes the turn feel physical; at high values the leaf only squashes.

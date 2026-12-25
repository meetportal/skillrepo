---
name: motion-instruction-manual
description: Make voiced assembly manual reels (1080x1920, 30 fps) in Remotion with no footage, for any topic. A spiral-bound flat assembly booklet fills the frame: black line art, grey isometric parts, a wordless round-headed helper figure, big step badges in circles; pages flip up over the spiral one per step while parts drop into place on the voice's words, a red "do not" page crosses out the sad figure and a SPAM bin, and the last page snaps the exploded parts together under the Mail Infra plate with a green check. Use for setup guides, "how to do it right" sequences, step lists and "what happens if you skip a step" warnings, in Hinglish or English.
---

# motion-instruction-manual

> **Build to `motion-build`.** This skill supplies the device, the scene ideas and the code starting point. Where it names fonts, text sizes, colours, safe zones, an end card, a script length or stock sounds, `motion-build`, `motion-brief`, `motion-voice` and `motion-sound` win: no Poppins or Lora, no `EndCard`, no library music.

The booklet is the argument: each page is one step the voice names, the build grows page by page, and the "do not" page shows what happens when a step is skipped. New ideas need a new build (other parts made from the same primitives) and new step titles; the booklet, spiral, line style, figure, badges and the flip stay.

Starter: `studio/src/v4/starter-instruction-manual/` (composition `InstructionManual`, sample English script in its `script.json`, placeholder word timings in `studio/public/vo/starter-instruction-manual/words.json`). Start a reel with `python3 tools/new_reel.py --from instruction-manual --id <NN>-<language>-<slug> --comp <Name>` and follow "Make a new reel in any style" in the README. Preview a script before voicing it with `python3 tools/sample_words.py reels/<id>/script.json --out studio/public/vo/<id>/words.json`.

Example reel: `reels/48-english-instruction-manual/` (code in `studio/src/v4/reel48`), voiced from the starter's sample script.

## Design system

| Token | Value | Use |
|---|---|---|
| Sheet | `SHEET` `#F4F2EC` with grain and a grey inner border | every page |
| Line | `LINE` `#17181B`, stroke `SW` 7 px, round joins | all line art and type |
| Greys | `G1` `#E6E7E9`, `G2` `#C9CCD1`, `G3` `#9EA3AB` | front, side and shadow faces of parts |
| No | `NO_RED` `#D8303C` | the "do not" page, the prohibition sign, the SPAM bin |
| Yes | `YES_GREEN` `#23A06C` | the gauge's safe zone, the final check |
| Brand | `BRAND_BLUE` `#2870BC` | the last page header and the Mail Infra plate only |
| Table | `TABLE` `#2B3346` | under the booklet |

- Type: Poppins Black. Step badges are 236 px circles with the step written as a word (ONE, TWO, THREE, FOUR), never a digit; step titles 70 px uppercase on two lines (84 to 110 px for one short word); footers 56 to 84 px in an outlined box; the cover title 140 px.
- Art: oblique isometric boxes (`IsoBox`, depth offset 0.62 by 0.42), white tops, light fronts, darker sides, everything outlined in black. Flat colour only for meaning: amber flames, sand in the hourglass, the gauge zones, red for no, green for yes.
- Motion: parts drop in along black arrows with a back-out settle over 12 frames; flames flicker; the hourglass turns every 45 frames; the gauge needle sweeps in 16 frames; the page flips up over the spiral in 16 frames (`FLIP`) while a shadow passes over the next page; the big cross draws in two 6 frame strokes with a kick; the final build flies together from an exploded layout in 16 frames.

## Layout

The booklet is `BOOK` (x 60, y 230, 960 by 1540) with the spiral above it; every page uses page coordinates. Header (badge and title) from `y` 46 to 296, the art from 330 to 1320, an optional footer box from 1340 to 1490. In the example build the base sits at `y` 1300, three domain towers (175 by 250) stand on it at `x` 80, 285 and 490, trays and stacks sit on top, the figure stands at `x` 862 at scale 1.6, and the space above the build (330 to 760) holds the step's big icon (arrows, hourglass, gauge, INBOX box). Camera rule: the header must stay below screen `y` 250 and the footer above 1650, so use scale 0.97 centred at `y` 1000 on footer pages and at most 1.05 centred at `y` 950 or above on the others.

## Components (`studio/src/v4/kits/manual.tsx`)

| Component | Props | For |
|---|---|---|
| `Table`, `Vignette` | | background and light |
| `bookCam`, `BookCamShot` | `f`, `shots` | transform for the world layer (origin `0 0`) |
| `Booklet` | `f`, `pages` (`{at, node}`) | the stack, the flip and the spiral; a page's `at` is when its flip starts |
| `Sheet`, `Spiral`, `PageArt` | children | a page, the binding, an SVG layer in page coordinates |
| `StepHeader` | `f`, `at`, `word`, `title` (`\n` for lines), `color`, `size`, `badge` | the step badge and title |
| `Footer` | `f`, `at`, `text`, `icon`, `color`, `size` | a boxed rule under the art |
| `IsoBox`, `Tray`, `Envelope`, `Stack`, `Globe`, `House` | coordinates | parts of the build |
| `Pop` | `f`, `at`, `from` | a part dropping into place |
| `Arrow` | `d`, `head` (`[x, y, angle]`), `f`, `at`, `dur` | a thick manual arrow that draws on |
| `Flame`, `Hourglass`, `Gauge`, `Bin` | coordinates, `f` or `value` | step icons |
| `NoSign`, `BigCross`, `CheckBadge` | coordinates, `f`, `at` | no, the decisive cross, yes |
| `Figure` | `x`, `y` (head top), `s`, `pose` (`stand`, `carry`, `point`, `push`, `sad`, `cheer`, `wave`), `flip`, `f` | the helper |
| `BrandPlate`, `MailMark` | coordinates, `w` / `size` | the Mail Infra plate on the finished build, the icon for the last badge |
| `kick` | `f`, frames, amount | the hit on the cross and the check |

## Scene grammar

| Page | Job | Art | Timing |
|---|---|---|---|
| Cover | the promise | title, MANUAL pill, the finished build, the waving figure | on frame 0 |
| Steps | the fix, one per page | badge and title, the build gains its new parts, the step icon | flip 6 frames before "step", parts on their words |
| Rule | a warning inside a step | footer box with a prohibition icon | footer on the warning word |
| Do not | the cost of skipping | red cross badge, the wrong build, the figure turns sad, the big cross, a red SPAM footer | page on "skip", cross on the result word |
| Built | the payoff | exploded parts snap together, Mail Infra plate, cheering figure, green check | assembly on the verb, check on the last word |
| End card | CTA | `EndCard reveal="dissolve" top={420}` | at the URL word |

## Writing a script for this style

- 30 to 45 words in manual words: step, set up, assemble, skip, done.
- Four steps at most, each title at most two lines of 11 characters; footers at most 20 characters.
- Say "step one", "step two" so the badge words match the voice; badges show words, never digits.
- Give the warning its own short sentence ("Skip a step? Spam.") so the cross lands on one word.
- No numbers, quantities or durations anywhere in the art.

## Variations

- A parts list page first: every part laid out with its name, then the steps.
- A troubleshooting page: symptom, cause, fix as three wordless panels.
- Two figures: one follows the manual, one skips it, compared on the last page.
- A flat-pack box: the last page shows the closed box with the Mail Infra plate.
- Topics that fit: onboarding, setup checklists, process explainers, "do it in this order".

## Sound

`13-flip` on every page flip, `06-ruler` as an arrow draws, `15-clunk` for each part that lands, `11-plop` for trays, `11-pop` for small parts, `07-fire` softly under the flames, `10-tick-hi` with the gauge, `12-click` and `05-send` for the send button, `10-error` with a prohibition sign, `09-buzzer` and `13-marker` with the big cross, `10-green` and `10-chime` for checks, `14-whoosh` and `05-sting` into the end card.

## Shoot it on the desk

The booklet pages can be laid on a photo-scanned desk with real light, shadows and a handheld camera instead of the drawn background. See "Shoot paper on a real desk" in `motion-build`. Tested: one finished page per step, each landing on the last. Use a sheet 1100 wide with the art moved in by 40, because the figure reaches past the 960 page, and leave out the spiral.

## Checks

- Header text stays below screen `y` 250 and the footer above 1650 in every camera shot (see the camera rule in Layout).
- No digits anywhere: badges are words, the gauge has zones but no marks with numbers.
- Every part lands on the word that names it; the build on a page never loses parts the previous page added.
- The figure never covers the step icon or a part that is landing.
- The final build holds for at least 15 frames before the end card.

## Pitfalls

- A page's `at` starts the flip, and the new page is visible underneath from that frame; parts that should land later need their own later `at`.
- The page nodes are rendered by the `Booklet` both as the current and as the flipping page, so keep heavy SVG filters out of pages.
- `Figure` takes the top of the head as `y`; at scale 1.6 it is about 480 px tall.
- `IsoBox` takes the front bottom left corner; its top face rises by `d * 0.42` above `y - h`.
- Badges wider than four letters need the smaller font the kit picks automatically; keep step words short.

## Premium kit

`studio/src/v4/kits/assembly-manual-pro.tsx` is the premium version of this style, built on `kits/premium.tsx`. It replaces the spiral booklet with a flat-pack manual lying open on a plywood workshop floor, seen from straight above and filling the frame: thick matte paper with fibre texture and a visible page stack, clean black line drawings, steps numbered with dice pips instead of words or digits, a hard-hat mascot, and real objects (a plastic parts bag, steel screws, a reply card) lying on the paper. Pages turn with a true corner curl, which also makes the "people skip this page" gag possible.

Example reel: `reels/96-english-instruction-manual/` (code in `studio/src/v4/reel96`, composition `SomeAssembly`). Start a new reel by copying that folder, pointing `timing.ts` at the new `words.json`, and rewriting the page functions in `index.tsx`; the `TURNS` list decides which page turns into which and when.

| Component | Props | For |
|---|---|---|
| `M`, `DOMAIN`, `PAGE` | | palette, the fictional domains, page size (968 by 1760 at x 64, y 96) |
| `rig`, `World`, `shakeAt` | `f`, start `Cam`, keys / `cam`, `shake` | camera over the floor, hits |
| `Floor`, `Pencil`, `HexKey` | coordinates | the workshop floor and props at the frame edges |
| `Booklet` | `rot`, children | page stack, left page, gutter shadow, floor shadow |
| `Leaf` | `t` (0 to 1), `over`, `under` | the corner page curl; hold `t` near 0.12 for a peek |
| `Page`, `Art` | children, `tint` | a paper page; an SVG layer in page coordinates |
| `Pips`, `StepHead` | `n`, `title` lines, `size`, `at` | dice-pip step badge and the big step title with its rule |
| `Board` | `x`, `y`, `w`, `h`, `d`, `label`, `holes`, `screws`, `status` | an isometric flat-pack panel, labelled, with holes and a status dot |
| `Screw`, `ScrewOutline` | `rot`, `s`, `sink`, `spin`, `lift` | a steel screw that can fly, lift and sink into a hole; its printed outline |
| `PartsBag` | `open` (0 to 2), `wobble`, `labels`, children | the clear parts bag that tears open and empties |
| `Arrow`, `Measure`, `BigCross`, `Warning`, `Tick` | coordinates, `f`, `at` | manual marks: arrows, gap measures, the red cross, the warning sign, green ticks |
| `Mascot`, `POSE`, `mixPose` | `x`, `y` (hip), `s`, `pose`, `flip`, `lying` | the mascot with stand, scratch, wave, point, carry, press, cheer, sad, shrug, listen, thumbs, sit and chin poses |
| `Meter`, `Flame`, `Sun`, `Moon` | `fill`, `done` | warm-up progress without digits, day and night |
| `SendButton`, `Envelope` | `press`, `w`, `rot` | the big send button and the email |
| `Sticker` | `lines`, `f`, `at` | a sticker that slaps onto the cover |
| `ReplyCard` | `name`, `initials`, `role`, `subject`, `body` | the reply that proves it worked |
| `Logo`, `ManualCaptions` | `w`; `lines` | the brand on the back cover; captions in an ink pill at y 1176 |

Grammar of the example: cover with a confused mascot and loose parts on frame 0, a sticker on the promise line; a red warning page whose corner curls as the voice says people skip it; one page per step with the pips badge, parts that land on their words and a parts strip in the lower zone; warm-up as the same page turned slowly again and again while the mascot gets bored and falls asleep; the send button pressed by the mascot jumping on it; the reply card in the pause after "like this"; a page turn straight to the back cover, where the exploded unit is already waiting and snaps together and the call to action takes the page at hero size. Keep every page's art between page y 120 and 1070 so the caption band stays clear, and keep physical objects off a page while it turns.

---
name: motion-recipe
description: Make voiced top-down cooking show reels (1080x1920, 30 fps) in Remotion with no footage, for any topic. A marble counter seen from above with a recipe card at the top: envelope ingredients drop in, the mistake throws everything into one pan that overheats, flames lick the rim, smoke rises and a SPAM tag slaps on, then the pan slides away for three separate bowls on low heat with level bars that stop at the line while the recipe card ticks off each step, and the dish is served on a plate with steam and an INBOX tag. Use for step by step guides, "the right way to do it" stories, checklists and how-tos, in Hinglish or English.
---

# motion-recipe

> **Build to `motion-build`.** This skill supplies the device, the scene ideas and the code starting point. Where it names fonts, text sizes, colours, safe zones, an end card, a script length or stock sounds, `motion-build`, `motion-brief`, `motion-voice` and `motion-sound` win: no Poppins or Lora, no `EndCard`, no library music.

The recipe is the method: the ingredients are the emails, the pan is the setup, heat is volume, and the recipe card is the caption. The wrong way burns; the right way is plated. New ideas need new ingredients, cookware and steps; the counter, top-down drops, recipe card, flames, smoke, steam and tags stay.

Starter: `studio/src/v4/starter-recipe/` (composition `Recipe`, sample Hinglish script in its `script.json`, placeholder word timings in `studio/public/vo/starter-recipe/words.json`). Start a reel with `python3 tools/new_reel.py --from recipe --id <NN>-<language>-<slug> --comp <Name>` and follow "Make a new reel in any style" in the README. Preview a script before voicing it with `python3 tools/sample_words.py reels/<id>/script.json --out studio/public/vo/<id>/words.json`.

Example reel: `reels/35-hinglish-recipe/` (code in `studio/src/v4/reel35`, final `mailinfra_reel35_recipe_hinglish.mp4`), voiced from the starter's sample script.

## Design system

| Token | Value | Use |
|---|---|---|
| Counter | `MARBLE` `#ECE8E2` with soft grey veins | the whole ground |
| Card | `PAPER` `#FFFDF7`, faint red ruling | the recipe card |
| Tomato | `TOMATO` `#E0483A` | mistakes, burnt, SPAM |
| Basil | `BASIL` `#2E9E6A` | the right way, checks, level bars, INBOX |
| Saffron | `SAFFRON` `#F2A93B` | warmth: low heat, the served dish |
| Iron, char | `IRON` `#2B2B2E`, `CHAR` `#241A16` | the pan and burnt ingredients |

- Type: Poppins ExtraBold for eyebrows (44 px, tracked), steps (58 px) and tags (60 to 120 px); Lora Bold italic 84 px for card titles, like a handwritten recipe.
- Motion: everything enters from above the counter: it drops from 160 percent scale with a wide soft shadow that tightens as it lands, with a small bounce (`drop`); heat glows the pan from the centre; flames flicker around the rim; smoke puffs grow and drift up; steam curls rise in three wavy lines; the recipe card swaps pages by sliding in 60 px.
- Top-down only: no side views, no hands, no camera tilt.

## Layout

The recipe card sits at `y` 260 to 660 (920 wide). The counter scene uses `y` 700 to 1640 with its centre near (540, 1150): one pan (radius 280) with its handle to the right, or three bowls (radius 140) at `x` 220, 540 and 860, or one plate (radius 270). Tags go under the cookware at about `y` 1520, or across the pan for the failure tag.

## Components (`studio/src/v4/kits/recipe.tsx`)

| Component | Props | For |
|---|---|---|
| `Counter` | | marble ground |
| `RecipeCard` | `f`, `pages` (`{at, eyebrow, color, title, steps: [{text, at}]}`), `outAt` | the card; steps tick on their words |
| `Dropped` | `f`, `at`, `x`, `y`, `rot`, children | anything dropping onto the counter, centred on `x`, `y` |
| `Envelope` | `w`, `burnt` (0 to 1), `gold` (0 to 1) | the ingredient |
| `Pan` | `x`, `y`, `r`, `heat`, children | cast iron pan; children use the pan's own box |
| `Bowl` | `x`, `y`, `r`, `color`, `glow`, children | bowls and plates |
| `Flames`, `Smoke`, `Steam` | `f`, positions, `on`, `from`, `to`, `at` | heat effects |
| `Knob`, `LevelBar` | `f`, `at`, `x`, `y`, `label`; `w`, `level` | the low heat dial and the "stop at the line" limit |
| `Tag` | `f`, `at`, `x`, `y`, `text`, `color`, `rot`, `size` | ONE DOMAIN, SPAM, INBOX |

Place cookware inside `Dropped` with `x={0} y={0}`, so the cookware is centred on the drop point.

## Scene grammar

| Scene | Job | Counter | Card | Timing |
|---|---|---|---|---|
| Hook | the dish | ingredients drop in one by one with garnish | TODAY'S RECIPE and the dish name | one drop per stressed word |
| Mistake | the wrong way | one pan, every ingredient dropped into it, a tag naming the mistake | THE MISTAKE | drops spread over the sentence |
| Burn | the failure | heat glow, flames, smoke, burnt ingredients, a 9 frame shake, the SPAM tag | BURNT | burn on the failure word, tag on "spam" |
| Right way | the fix | the pan slides away, three bowls drop, one ingredient each, low heat glow and a knob, level bars | THE RIGHT WAY with ticked steps | each step on its word |
| Served | the result | a plate with the golden dish, garnish, steam, an INBOX tag | SERVED HOT | tag on "inbox", steam on the warm words |
| End card | CTA | `EndCard reveal="dissolve" top={420}` | | at the URL word |

## Writing a script for this style

- 30 to 45 words in kitchen words: recipe, ingredients, pan, burnt, low heat, served, hot, garnish.
- Card titles at most 22 characters (they wrap to two lines); steps at most 16 characters; tags at most 10.
- No numbers: no quantities, temperatures or timers. Say "a little", "low heat", "stop at the line".

## Variations

- A baking show: an oven door with a window, a cake that collapses, then three small cakes that rise.
- A tasting menu: three plates served one after another, one per fix.
- Street food: a big tawa where everything sticks, then a tidy thali with separate katoris for each fix.
- A blender: everything blended together turns grey, separate glasses stay bright.
- Topics that fit: setup guides, checklists, "the right way to warm up a domain", daily routines.

## Sound

`11-plop` for each ingredient that lands, `09-thud` when the pan lands, `07-fire` rising under the burn, `14-whoosh` with the flames, `10-spam` or `13-slap` with the SPAM tag, `06-slide` as the pan leaves, `11-thud` for each bowl, `12-snap` for each ticked step, `08-land` when the plate lands, `10-chime` with INBOX, `05-sting` on the end card.

## Checks

- Every piece of cookware is centred where it should be (cookware inside `Dropped` at `x={0} y={0}`).
- Level bars and tags sit clear of the bowls and the pan rim.
- The recipe card page always matches what the voice is saying, and each tick lands on its word.
- Smoke never covers the recipe card text.
- All text at least 44 px; card titles at most two lines.

## Pitfalls

- `Dropped` centres with a translate, so a child without its own size (a `Pan` or `Bowl` at non-zero `x`, `y`) lands off centre.
- `Flames` draw around a circle at the given radius; keep them in the same layer as the pan, or they stay behind when the pan slides away.
- Each `Scene` fades out over 10 frames after its end; start the next scene's drops a few frames later, or the two overlap.

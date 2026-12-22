---
name: motion-comic-page
description: Make voiced comic book page reels (1080x1920, 30 fps) in Remotion with no footage, for any topic. A cream comic page with empty inked panels that fill in one by one as the camera flies from panel to panel, an envelope hero with moods (happy, tired, dizzy, caped hero), speech and thought bubbles, yellow caption boxes, halftone backgrounds, speed lines and onomatopoeia bursts, ending with a pull back to the whole page before the end card. Use for story-led explainers with a character, before and after arcs and playful how-tos, in Hinglish or English.
---

# motion-comic-page

> **Build to `motion-build`.** This skill supplies the device, the scene ideas and the code starting point. Where it names fonts, text sizes, colours, safe zones, an end card, a script length or stock sounds, `motion-build`, `motion-brief`, `motion-voice` and `motion-sound` win: no Poppins or Lora, no `EndCard`, no library music.

One comic page tells the whole story: each sentence gets a panel, the camera visits the panels in reading order, and the last beat pulls back so the viewer sees the full page at once. New ideas only need new panel contents; the page, camera, hero and lettering stay.

Starter: `studio/src/v4/starter-comic-page/` (composition `ComicPage`, sample Hinglish script in its `script.json`, placeholder word timings in `studio/public/vo/starter-comic-page/words.json`). Start a reel with `python3 tools/new_reel.py --from comic-page --id <NN>-<language>-<slug> --comp <Name>` and follow "Make a new reel in any style" in the README. To preview a script before voicing it, run `python3 tools/sample_words.py reels/<id>/script.json --out studio/public/vo/<id>/words.json`, then voice it for real before the render.

Example reel: `reels/23-hinglish-comic-page/` (code in `studio/src/v4/reel23`, final `mailinfra_reel23_comic-page_hinglish.mp4`), voiced from the starter's sample script.

## Design system

| Token | Value | Use |
|---|---|---|
| Page | `PAGE` `#FFF4D6` with warm halftone dots and a vignette (`ComicPaper`) | the page and, while zoomed in, the space around it |
| Ink | `INK` `#121212`, lines `LINE` 8 px | panel borders, outlines, lettering |
| Primaries | `POW` `#E8402F`, `POP` `#FFD23F`, `CYAN` `#27B4E3`, `SKY` `#BFE6F5`, `HERO_BLUE` `#2870BC` | panel fills: sky for the intro, warm cream for the problem, red for the failure, brand blue for the fix |
| Table | `#2B2622` | what shows around the page on the final pull back |

- Lettering: Poppins 800 uppercase, bubbles slightly skewed (-4 degrees), bursts in Poppins 900 italic with an ink outline and a hard offset shadow.
- Texture: halftone dots (`halftone()` from `craft.tsx`) in every panel at 16 px, tinted to the panel colour.
- Motion: panels wipe in from a side over 9 frames; bubbles and bursts pop with an overshoot; bursts shake for 10 frames; the camera eases between panels over 12 frames.

## Layout

The page is the 1080 x 1920 frame. The starter grid: `P1` full width at the top (40, 220, 1000 x 560), `P2` and `P3` side by side (488 x 520 each, at y 804), `P4` full width at the bottom (40, 1348, 1000 x 520), gutters of 24 px. All panels are drawn as empty inked frames from the first frame and fill in when their scene starts.

`PageCamera` frames a panel to 1000 px wide (and at most 1500 px tall) and centres it at y 940, so a half-width panel is shown about 2x and a full-width panel 1x. Size text for the zoom: at least 44 px inside full-width panels and at least 30 px inside half-width panels (60 px on screen). On the full-page pull back only bursts need to be read, so make them large (size 460 and up).

## Components (`studio/src/v4/kits/comic.tsx`)

| Component | Props | For |
|---|---|---|
| `ComicPaper` | | page paper |
| `Panel` | `r` (`{x, y, w, h}`), `at`, `from`, `bg`, `dots`, children | an inked panel that wipes in; children use panel coordinates |
| `PageCamera` | `shots` (`{at, r, fit}`), `len`, children | the camera that flies between panels; use `FULL_PAGE` for the pull back |
| `pageCam` | `f`, `shots`, `len` | the same camera as numbers, to sync other layers to it |
| `Hero` | `mood` (`happy`, `tired`, `dizzy`, `hero`), `size`, `x`, `y`, `rot`, `bob` | the envelope character; `hero` adds a cape and a blue mask |
| `Bubble` | `at`, `x`, `y`, `w`, `tail`, `kind` (`speech`, `thought`, `shout`), `size`, `outAt` | speech lettering, tail points at the speaker |
| `Caption` | `at`, `x`, `y`, `size`, `color` | yellow narration box in a panel corner |
| `Burst` | `at`, `text`, `x`, `y`, `size`, `fill`, `color`, `rot`, `outAt` | onomatopoeia star (SPAM!, BOUNCE!, ZAP!) |
| `SpeedLines` | `w`, `h`, `cx`, `cy`, `color`, `count` | radial action lines behind the subject |
| `pop` | `f`, `at`, `len` | overshoot scale for any prop |

## Scene grammar

| Scene | Job | Panel | Timing |
|---|---|---|---|
| Hook | meet the hero | full-width sky panel, hero waves, caption names it, a bubble gives it a line | caption on the first word, bubble on its phrase |
| Problem | the cause | half panel, hero tired under a growing stack of envelopes, caption, thought bubble | one envelope per word |
| Failure | the cost | half panel in red with speed lines, hero dizzy falling into a SPAM folder, burst | burst on the failure word, camera shake |
| Fix | the solution | full-width blue panel, caped hero flying, MAIL INFRA caption, fix labels popping in | label on its word |
| Payoff | the whole story | camera pulls back to the full page, a big burst across the middle | burst on the payoff phrase |
| End card | CTA | `EndCard reveal="dissolve" top={420}` | at the URL word |

## Writing a script for this style

- 30 to 45 words, one sentence per panel, four or five panels. A character arc carries it: meet, struggle, fall, rescue, win.
- Captions and bubbles quote the voice in short pieces (at most about 20 characters per line).
- One failure word for the burst and three fix labels.
- Hinglish works well here: captions in Hinglish, labels in English (WARM-UP, SAFE LIMITS).

## Variations

- Other grids: three stacked wide panels, a tall splash panel for the failure, an inset panel over a bigger one, a diagonal split.
- Other heroes: an inbox, a domain as a little building, a team of envelopes for "spread the load"; reuse `Hero` moods and swap the body.
- Black and white noir page with one spot colour, or a manga style with screentone and speed lines.
- Topics that fit: origin stories, "a day in the life of your email", myth versus hero, a villain (spam filter) and a rescue.

## Sound

`11-pop` on each bubble, `07-slap` or `13-slap` on panel wipes, `06-sheet` on camera moves, `09-thud` and `14-hit` with bursts, `11-whoosh` for the flying hero, `10-chime` on the MAIL INFRA caption, `12-wipe` on the pull back, `05-sting` on the end card.

## Checks

- Text sizes against the zoom (44 px in full-width panels, 30 px in half-width ones) and inside `y` 250 to 1650 on screen.
- Nothing in a panel crosses its border except bursts placed on the page layer on purpose.
- Bubbles and bursts do not cover captions or the hero's face; tails point at the speaker.
- The camera never shows an empty panel for more than 6 frames: reveal each panel a few frames after its camera move starts.

## Pitfalls

- A panel's content is clipped to its frame; put page-wide bursts outside the `Panel`, inside `PageCamera`.
- Long words in half panels wrap badly at 30 px; keep captions to two or three short words.
- Full-width panels are only 1x on screen; give them bigger props and text than the half panels.

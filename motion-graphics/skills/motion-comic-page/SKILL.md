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

## Premium kit

`studio/src/v4/kits/comic-book-pro.tsx` is the premium version of this style, built on `kits/premium.tsx`. The flat page becomes a real printed comic book lying on a walnut desk under a warm lamp: newsprint paper with fibres and aged edges, Ben-Day dot shading in every fill, colour printed slightly off register from the black plate, bold hand-inked panel borders, hand-lettered captions in yellow boxes (Kalam), speech balloons with tails, and SFX lettering in Bangers with an extruded shadow (`public/fonts/comic-Bangers-Regular.ttf`, OFL). The camera dives into panels so each one fills the frame, pulls back to the page between beats, and turns pages with a curl built from flat vertical slices of pre-rendered page prints. Everything is 2D: no CSS 3D anywhere. Use it instead of `kits/comic.tsx` for new reels; build to `motion-build`.

Example reel: `reels/156-english-comic-page/` (composition `IssueOne`, code in `studio/src/v4/reel156`: `pages.tsx` holds the pages, `index.tsx` the desk, camera and turns, `prints.tsx` the page prints, `sound.ts` the cues and shots). A closed comic, MAILINFRA COMICS, ISSUE ONE: the caped envelope hero poses on the cover while the camera dives onto its subject-line chest emblem and its speech balloon. The cover turns. Page one: the hero launches from the willowrig.co tower with a WHOOSH, a cutaway shows the invoices working in the same building, a rubber stamp slams SPAM across a panel with a THUD, and the invoices end up behind bars. Page turn to the next issue: a cutaway secret base under a hill with three labelled hangars where recruits train slowly, a pace meter resting in the slow zone, and the main domain under a shield dome. Final page: a splash where a reply envelope lands in the hero's hands, a balloon from the prospect asks for a call, a phone rings, TO BE CONTINUED. The last turn reveals the inside back cover, a vintage mail-order ad whose clip-out coupon carries the call to action at hero size, circled in red marker.

| Component | Props | For |
|---|---|---|
| `PagePaper` | children | one page: paper image, an SVG with the halftone patterns, and a multiply pass of the paper over the ink |
| `Panel` | `r` (`x`, `y`, `w`, `h`), `id`, `bg`, `dots`, children | an inked, clipped panel; children use panel coordinates |
| `S`, `K`, `T` | `d`, `fill`, `dots`, `w` / text, `size`, `sfx`, `fill`, `outline` | printed shape (off-register fill plus ink stroke), solid ink, and lettering |
| `Caption` | `f`, `at`, `x`, `y`, `w`, `lines`, `size`, `rot` | yellow narration box that pops in on its word; leave `w` out and it sizes itself from the measured lettering |
| `Balloon` | `f`, `at`, `cx`, `cy`, `rx`, `ry`, `tail`, `lines`, `name`, `shout` | speech balloon, optional name tab |
| `Sfx` | `f`, `at`, `text`, `x`, `y`, `size`, `fill`, `shadow`, `shake` | sound effect lettering with extrusion and a short shake |
| `Hero` | `f`, `x`, `y`, `s`, `rot`, `pose` (`hips`, `fist`, `fly`, `catch`, `phone`, `crouch`, `dizzy`), `stream`, `look`, `emblem`, `mouth` | the caped envelope; `stream` blends the cape from billowing to streaming, `emblem` letters the subject line |
| `Envelope` | `x`, `y`, `s`, `color`, `dots`, `label`, `face`, `band`, `arms` | supporting envelopes (invoices, replies, recruits) |
| `Recruit` | `x`, `y`, `s`, `act` (`jog`, `lift`, `rope`), `f`, `band`, `speed` | an envelope training on a treadmill, with a dumbbell or a skipping rope |
| `Tower` | box, `sign`, `signSize`, `rows`, `cols`, `lit` | an office tower with a facade sign and halftone windows |
| `SpamStamp` | `f`, `at`, `cx`, `cy`, `w`, `h`, `rot`, `text` | a rubber stamp that drops, leaves a distressed red impression and lifts |
| `Bars`, `Dome`, `Gauge`, `OldPhone` | `drop` / `grow`, `shimmer` / `value`, `low`, `high` / `ring` | jail bars, shield dome, pace meter, ringing phone |
| `Sunburst`, `SpeedLines`, `StreakLines` | | backgrounds and motion lines |
| `Desk`, `BookEdges`, `Gutter`, `PrintPage`, `DeskLight` | `open` | the desk, page stack and shadow, the spine shading, a static print (the left page) and the lamp |
| `PageTurn` | `t`, `front`, `back`, `r0` | the page curl from two print images; mount the next page live underneath |
| `camAt`, `camCss`, `fitRect` | keys (`at`, `dur`, `s`, `x`, `y`, `cut`) | the camera in page coordinates; `fitRect` frames a panel by width or height |
| `Preload` | `extra` | hidden `Img` for the paper, desk, logo, grain and every print |

Making a reel: lay each page out on a 1000 x 1540 sheet and size panels near the frame's shape (a 470 x 835 panel fills 1080 x 1920 at 2.3x), so a dive fills the frame. Letter at 40 px or more on the page, so it still reads on the full-page pull back. Give every beat a caption or balloon that quotes the voice, popping in on its word. For each turn, render the outgoing page at the turn frame and its show-through back as prints (`prints.tsx`, one frame per print, `SCALE=1`), copy them to `public/comic-book/`, and list them in `Preload`. Re-render the prints whenever a page changes before its turn.

Rules that keep it working: shapes print themselves (fill off register, ink on top), so later shapes cover earlier ink, exactly like painter's order; never put a CSS 3D transform on a page; never mount more than the live page, the left page print and the turning slices at once; images inside SVG and CSS backgrounds must also be in `Preload`; check one real video render across a page turn and the stamp shake, not only stills.

---
name: motion-loading-screen
description: Make voiced vertical reels (1080x1920, 30 fps) in Remotion styled as a video game loading screen, drawn in code with no footage. Full-frame painted key art (a castle on a hill under a night or dawn sky, a river of envelope birds, a SPAM vortex, sending towers), a huge status title with a spinning emblem, a big tip card that flips to a new tip on every line, and a chunky gold progress bar that is the campaign itself: it fills, snaps back to empty, restarts in segments and completes. A pause menu is the turn and the call to action is the "Press to start" title screen. Use for "waiting for results that never come" stories, restart and retry arcs, and any process told as loading, in English or Hinglish.
---

# motion-loading-screen

> **Build to `motion-build`.** This skill supplies the device, the scene ideas and the code starting point. Where it disagrees with `motion-build`, `motion-brief`, `motion-voice` or `motion-sound` on fonts, sizes, colours, safe zones, the ending or sound, those skills win.

The loading screen is the argument. Everyone has stared at a game loading screen: art behind, a bar that crawls, a spinner, a tip that changes while you wait. The bar is the thing being waited for (the campaign, the launch, the payment), so its states tell the story with the sound off: crawling, rushing to full, snapping back to empty in red, refilling with the wrong thing, then restarting in calm segments that fill a little at a time until LOADING COMPLETE. The tip card carries each spoken line as a tip, and the key art shows the world the bar describes.

The device is the argument `device` of this skill: any story that can be told as something loading. What varies per story is the key art, the tip list, the bar labels and segments and the status titles. The status title, spinner, tip card, bar, pause menu and Press to start screen stay. Every look is invented: no real game's art, logo, fonts, HUD or button glyphs.

## Start a new reel

1. Copy `studio/src/v4/reel144/` to `studio/src/v4/reel<NN>/` and rename the composition in `entry.ts` and `index.tsx`.
2. Point `timing.ts` at `studio/public/vo/<id>/words.json`, set `DURATION` to the bed length times 30, and remap every beat object (`HOOK`, `WAIT`, `TIP`, `ONCE`, `FILTER`, `INVOICE`, `MENU`, `SPLIT`, `WARM`, `SAFE`, `DONE`, `REPLY`, `BRAND`, `CTA`) to word indexes with `w(i)`, `beat()` and `cut(i)` (a flip or cut lands four frames before the word, snapped to the beat). Nothing is typed as a frame number.
3. Edit the face lists (`act1Faces`, `act2Faces`), `TITLES`, the bar functions (`act1Bar`, `act2Bar`) and `streams` in `index.tsx`. Tip text uses `range(a, b)` so each word lights on its spoken frame. Then edit `sound.ts` and write `reels/<id>/cues.json` and `shots.json` from `buildCues()` and `buildShots()` with a short script run by `bun`.
4. Styleframes, stills and typecheck as `motion-build` says.

Example reel: `reels/144-english-loading-screen/` (composition `StillLoading`, code in `studio/src/v4/reel144`).

## Design system

| Token | Value | Use |
|---|---|---|
| Night | sky `#120D2E` to `#7A2E62` horizon, moon, stars, three ridges | act one key art |
| Dawn | sky `#0F3550` to `#E49A5C` horizon, low sun on the right | act two and the call to action |
| Spam tint | horizon mixes toward `#C8343A` | after the snap, eased over 26 frames, never a flash |
| Panel | `LS.panel` `#17133A` to `LS.panelDeep` | tip card, pause menu, spinner disc |
| Gold | `LS.gold` `#F4C352`, `goldLight`, `goldDeep` | card edge, bar frame, menu selector, Press to start |
| Type | `LS.cream` `#FFF4E2`, unspoken words `LS.dim` | titles and tip text |
| Problem | `LS.amber` fill while sending, `LS.red` `#E5433B` after the snap | bar, warning cards, SPAM |
| Fix | `LS.mint`, `LS.sky`, `LS.violet` per sending domain, `LS.green` when complete, `LS.shield` for the main domain | segments, towers, shield |
| Brand | `LS.brand` `#2870BC` | the Mailinfra card only |

- Type: status title Geist 740 at 136 to 200 px, tracking -0.05 em, left at x 70 from y 280, animated dots that bob instead of blinking; tip text Inter 720 at 56 to 66 px; card headers Geist 780 at 48 px upper case; bar labels Inter 780 at 46 px; segment labels Inter 760 at 40 px split at the dot; the offer line in Instrument Serif italic at 98 px.
- Motion: title words rise out of a mask with `settle`; the card flips on its X axis (82 degrees out, swap, back) in six frames each way; the bar's stripes crawl constantly; the snap back takes six frames with a red trail that fades over twenty and a small shake; segments fill in small eased steps three frames apart; the whole art layer breathes 1.5 percent.

## Layout

- Top, y 0 to 270: key art sky (moon or sun, clouds), the Wordmark at x 70, y 150 once the brand is named.
- Status title: y 280 to about 600, two lines at most, 760 px wide, with the spinner (176 px) at x 846, y 300.
- Tip card: x 60, y 620 to 630, 960 wide, 410 to 460 tall. Header strip 92 px, icon well 340 px on the left, tip text on the right.
- Bar: label row then the bar, ending by y 1300 (act one: label y 1118, bar y 1180, 112 tall; segmented: label y 1052, bar y 1112, 100 tall, names under each segment).
- Bottom, y 1300 to 1920: the castle on the left (gate and `willowrig.co` plaque), the envelope river, the SPAM vortex or the three towers on the right. The lower third is always full of art.

## Components (`studio/src/v4/kits/loading-screen-pro.tsx`)

| Component | Props | For |
|---|---|---|
| `KeyArt` | `f`, `dawn`, `spam`, `streams`, `shield`, `towers`, `vortex`, `gate` | the whole painted background; every prop is 0 to 1 so moods blend |
| `Stream` (type) | `path` (cubic points), `from`, `to`, `every`, `life`, `color`, `size`, `seed`, `spread`, `flap` | envelope birds born every few frames along a path |
| `Castle`, `Tower`, `Vortex` | `dawn`, `shield`, `gate`; `x`, `base`, `h`, `color`, `p`; `x`, `y`, `p` | the main domain keep, a sending tower with a lantern, the SPAM pit with its signpost |
| `StatusTitle`, `TitleState` | `states` (`{at, lines, color, size}`), `x`, `y`, `width` | the big loading status; a word ending in `...` gets bobbing dots |
| `Spinner` | `angle`, `color`, `done`, `size` | the emblem; integrate `angle` per frame so it can stall; `done` morphs it into a check |
| `FlipCard`, `Face` | `faces` (`{at, node}`), `x`, `y` | swaps faces with a flip that lands on each `at` |
| `TipFace`, `Chip`, `Frame`, `TONE` | `tone`, `header`, `badge`, `icon`, `words`, `size`, `foot` | the tip card; tones `tip`, `pro`, `warn`, `good`, `brand` |
| `Bulb`, `Star`, `Warn` | `color`, `size` | header badges |
| `IconHourglass`, `IconCobweb`, `IconChest`, `IconBlast`, `IconFilter`, `IconInvoice`, `IconTowers`, `IconDays`, `IconShield` | `f` and a progress (`open`, `at`, `stamp`, `lit`, `n`, `p`) | the illustration in the tip card's well |
| `LoadBar`, `Seg` | `segs` (`{fill, color, label, lit}`), `gap`, `ghost`, `shake`, `glow` | the bar: one segment or several, labels under, a fading ghost for the snap |
| `BarLabel` | `left`, `right`, `color` | what is loading and its state in words |
| `PauseMenu` | `select`, `press`, `options`, `from`, `to` | the turn: the selector slides and presses |
| `ReplyFace`, `BrandFace` | `header`, `name`, `subject`, `body`, `bodyAt`; `rows` (`{label, state, at, color}`) | the reply card and the Mailinfra card |
| `PressStart` | `text`, `p` | the call to action button, breathing softly |

## Scene grammar

| Scene | Job | Screen | Timing |
|---|---|---|---|
| Hook | tension at frame 0 | Sending..., the bar most of the way, a tip that promises replies soon | frame 0 |
| Still | the wait | the title rolls, the card flips to the empty replies tray | each line |
| Pro tip | the turn to the cause | gold card, a chest opens | on "tip" |
| All at once | the cause | the castle blasts mail, the bar rushes to full | on "at once" |
| Snap | the decisive event | the full bar snaps back to empty in red, Spam., spinner stalls, vortex swallows the stream | on "spam" |
| Invoices | the cost | the invoice stamped SPAM, the bar refills in red with the wrong thing | on "invoices" |
| Pause | the restart | Paused menu, the selector presses Restart, night turns to dawn under it | on "restart" |
| Domains | the fix | the bar in three named segments, three towers in the art | one segment lights per word |
| Warm-up | the pace | segments fill one small step at a time, weekday bars on the card | ticks through the line |
| Safe | the rule | a shield dome over the castle | on "main domain" |
| Complete | the payoff | LOADING COMPLETE, bar green, spinner check | on "complete" |
| Reply | the proof | the reply card, gold envelopes fly home | on "reply" |
| Brand | the product | the Mailinfra card ticks its rows | on the brand name |
| Press to start | the call to action | Start free, the URL, the offer line, Press to start, the full bar | on "start free" |

## Writing a script for this style

- 80 to 95 words in a calm, knowing voice, opening on the loading status itself ("Sending... Still sending...").
- One line per tip; each line must read as a tip on the card (short, second person).
- Name the restart out loud ("Let's restart.") so the pause menu has a word to press on.
- Say the completion line plainly ("Loading complete. You have a reply.").
- The reply is short, fresh and fits on one line of the bubble; never reuse a reply from another reel.
- No numbers: no percentages, no counts, no level numbers. The bar shows progress by fill and words.

## Variations

- Level map: the bar becomes a path of stages, each stage a segment.
- Boss fight: the restart is a "Continue?" screen instead of a pause menu.
- Patch notes: tips become patch note lines on a scroll.
- Hinglish: tips in short Latin-script Hinglish, the same bar states.
- Topics that fit: slow onboarding, launches that stall, retries, "nothing happens until you fix the setup".

## Sound

`05-bloom` and a soft `15-whir` under the hook; `06-flip` six frames before every card flip, pitch rotated; `05-sting` as the chest opens; `r6-whoosh` plus `15-whir-short` and `r6-riser` as the bar rushes; `08-fail`, `r6-spam` and `r6-thud` on the snap; `06-stamp` on the invoice; `12-click`, `r6-click` and `r6-toggle` in the pause menu with `10-swell` into dawn; `r6-pop` per segment; `05-tick` and `08-tick` alternating on warm-up steps; `15-sweep` for the shield; `10-green` and `10-chime` on complete; `r6-notify` on the reply; `r6-check` per brand row; `09-ding` on Start free.

## Checks

- No digits anywhere: no percentages, counts or level numbers. The bar uses fill and words.
- Every frame: the art reaches every edge, the castle and stream or towers fill the bottom, the card and bar are 960 wide.
- The snap is the only sudden change; the red sky eases in, night to dawn eases over about 25 frames under the menu.
- At most one or two soft pulses at a time (bar glow, Press to start breathing). No whole-frame flash.
- Each new screen opens with its card, title and bar already there; only their contents change.
- The Press to start screen is the largest thing in the last three seconds and shows the offer line word for word.

## Pitfalls

- `Spinner` angle must be integrated over frames (see `spinAngle`), or a stall jumps backwards.
- `FlipCard` switches faces two frames before each `at`; give the first face an `at` well before zero.
- Segment labels must fit about 300 px at 40 px: split long domains at the dot.
- `Stream` birth times beyond `to` are skipped, so a stream that should end on a cut needs `to` at that cut.
- Keep tip text under about five lines at the chosen size; long lines need a smaller `size`, never under 54.

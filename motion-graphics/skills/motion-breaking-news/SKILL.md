---
name: motion-breaking-news
description: Make voiced loud TV news package reels (1080x1920, 30 fps) in Remotion, drawn in code. An invented Hindi news channel in red and gold, a studio wall of monitors that fills the whole frame and flips screen by screen to one state, a gold framed main window, a spinning three dimensional BREAKING slab, a headline super that carries the voice, a crawling ticker, split screen live boxes, fact check stamps and a final full-screen news plate that carries the call to action. No anchor and no people. Use for "big news" stories: a shock, an investigation, an exposé, the right way and a fresh update, in Hinglish or English.
---

# motion-breaking-news

> **Build to `motion-build`.** This skill supplies the device, the scene ideas and the code starting point. Where it names fonts, text sizes, colours, safe zones, a script length or sounds, `motion-build`, `motion-brief`, `motion-voice` and `motion-sound` win.

The bulletin is the argument. The problem is the breaking story, every cause gets its own live box or fact check, the exposé names the real culprit, the "special report" shows the right way, and the fresh update ("Taaza khabar") is the payoff. Everyone in India understands a loud news package in the first second: a spinning red slab, a ticker, a wall of screens. The device is `breaking-news` (pass a different channel dressing in the arguments, for example a business channel in navy and silver or a sports desk in green, and keep the wall, slab, super, ticker and plate).

The channel is always invented. Never copy a real channel's name, logo shape, colour pairing with a known logo, anchor or desk. No people on screen: the studio is graphics and monitors only.

## Start a new reel

1. Copy `studio/src/v4/reel129/` to `studio/src/v4/reel<NN>/` and rename the composition in `entry.ts` and `index.tsx`.
2. Point `timing.ts` at `studio/public/vo/<id>/words.json`, set `DURATION` to the bed length times 30, and rebuild every beat from `w(index)`; snap cuts with `beat()`. `LINES` lists the word ranges the super shows, one spoken line each.
3. Rewrite the scene components in `index.tsx` for the new story (one component per beat, each returns a `Window`), the screen items, the ticker items in `tickerFor` and the wall changes in `WALL_CHANGES`.
4. Write `reels/<id>/cues.json` and `shots.json` from the same beats: one hero sound per slam, flip, stamp and arrival.

Example reel: `reels/129-hinglish-breaking-news/` (composition `Breaking`, code in `studio/src/v4/reel129`, kit `studio/src/v4/kits/breaking-news-pro.tsx`).

## Design system

| Token | Value | Use |
|---|---|---|
| Red | `N.red` `#D3121F`, `N.redDeep`, `N.maroon` | top band, slab faces, window light in the problem half, stamps |
| Gold | `N.gold` `#F4B62E`, `N.goldDeep` | window frame, slab edges, tags, ticker label, the URL envelope |
| Navy | `N.navy`, `N.night` | the investigation and the special report: window light after the turn |
| Green | `N.green` `#17A35E`, `N.greenDeep` | NAHI stamps on cleared suspects, INBOX folders, the reply, the TAAZA slab |
| Paper | `N.white`, `N.cream` | super bar, cards, envelopes, the reply |
| Ink | `N.ink` `#16070A` | text on paper and gold |

- Type: Geist 700 to 780 for everything broadcast (slab 100 to 170 px, super 62 px, ticker 46 px, tags 40 to 48 px, plate 106 to 150 px), Inter 40 to 64 px for anything that lives on a monitor or card (mail rows, the reply, the Mailinfra panel), Instrument Serif italic only for one accent word in the special report title. Two families per frame.
- Light: rays turn slowly inside the window, monitors carry scanlines and a glare from the top left, shadows fall down and right, `Grain` and `Vignette` on every frame.
- Motion: the slab spins on `settle` and lands on its face; stamps scale down from 1.8 on `snap`; monitors flip with a squash on one axis, 2 to 3 frames apart in a wave; the window pushes in 2 to 3 percent per scene; stingers are five diagonal bands crossing in 18 frames; shakes on slams only.

## Layout

- Top band `y` 0 to 262: channel emblem and name, LIVE pill, gold rule. Decoration: the platform covers it. The Mailinfra logo replaces the LIVE pill once the brand is named.
- Main window `WIN` `x` 40 to 1040, `y` 268 to 1062: every readable story element. Inside, positions are window coordinates (0 to 1000 by 0 to 794).
- Super `y` 1076 to 1294: tag on top, white bar with the spoken line.
- Ticker `y` 1306 to 1392.
- Below, the `ScreenWall` fills the frame to the bottom edge and also shows at the sides. It mirrors the story state (live, spam, calm, reply), so the bottom of the frame is never empty and the decisive flip covers the whole frame.

## Components (`studio/src/v4/kits/breaking-news-pro.tsx`)

| Component | Props | For |
|---|---|---|
| `TopBand` | `f`, `logoAt` | channel band, LIVE pill, Mailinfra logo from `logoAt` |
| `ScreenWall` | `f`, `changes` (`{at, mode}` list, modes `live`, `spam`, `calm`, `reply`), `top` | the studio wall that fills the frame; each change flips the monitors in a wave |
| `Window` | `f`, `tone` (`red`, `navy`, `green`), `push`, children | the gold framed main window with turning rays |
| `Slab` | `f`, `at`, `faces` (four words), `land`, `from`, `w`, `h`, `size`, `color` | the spinning four-sided news slab with a shine sweep |
| `Super` | `f`, `tag`, `tagColor`, `words` (`{text, at}`) or `text`, `at` | the headline super; words appear as spoken, "spam" in red |
| `Ticker` | `f`, `label`, `items`, `changeAt`, `color` | the crawl with a gold label |
| `Stinger` | `f`, `at`, `len` | diagonal band wipe over a cut |
| `Stamp` | `f`, `at`, `text`, `color`, `x`, `y`, `rot`, `size` | NAHI, KHATRA, BAHUT TEZ, SURAKSHIT |
| `MailScreen` | `f`, `flipAt`, `item`, `w`, `h`, `to` | one monitor showing a mail in Inbox that flips to Spam (or Inbox) |
| `FeedRow` | `f`, `at`, `enterAt`, `tag`, `item`, `sub`, `kind`, `travel`, `repeat`, `every`, children | a live box: a mail card travels into a SPAM or INBOX folder |
| `Bin` | `kind`, `hot`, `w` | the folder at the end of a row |
| `DayDots` | `f`, `at`, `count`, `every`, `label` | warm-up days as dots |
| `Gauge` | `f`, `value`, `label`, `size` | the speed dial, green to red, no numbers |
| `ReplyCard` | `f`, `at`, `name`, `role`, `subject`, `body`, `to` | the reply that lands in Inbox |
| `MailinfraPanel` | `f`, `at`, `domains` | sending domains Healthy, warm-up toggles, daily limit dots |
| `Envelope`, `shake`, `Flash` | | icons, slam shake, flash on the decisive frame |

## Scene grammar

| Scene | Job | Picture | Timing |
|---|---|---|---|
| Breaking | hook | the slab is mid-spin on frame 0 and lands, NEWS bar, envelopes scatter, a gold chip asks the question | first word |
| Wall | decisive event | six monitors with one mail each; the slab slams in and every screen, then the whole studio wall, flips to the same Spam folder | the slam on "spam" |
| Live boxes | the damage | three split screen rows, each item slides into a SPAM folder on its word | one row per word |
| Jaanch | clear suspects | fact check card ticks line by line, green NAHI stamp; then the second suspect | stamp on "Nahi" |
| Khulasa | the real cause | pipes from every kind of mail merge into one domain plate that turns red | on "domain" |
| Ek din | the cause, part two | calendar card, the gauge swings into red, the list pours in, BAHUT TEZ | on "list" |
| Khaas riport | the turn | stinger, navy window, a title with one serif accent | on "Ab dekhiye" |
| Fix | the right way | one row per sending domain, mails travel calmly to INBOX, warm-up dots fill | one row per fix word |
| Surakshit | protect the main domain | the main domain plate with a shield, its own mail in Inbox, cold email struck out | on "sirf" |
| Taaza khabar | payoff | the slab spins again in green, the wall flips to REPLY, the reply card lands | on "reply" |
| Setup | the product | the Mailinfra panel in the window, replies popping in | on the brand word |
| Plate | call to action | the full-screen news plate with the offer, the ticker repeats it | to the end |

## Writing a script for this style

- 80 to 95 words in a news reader's voice: "Breaking news!", "Kya ... ? Nahi.", "Sach yeh hai", "Ab dekhiye", "Taaza khabar".
- One shock line, two cleared suspects at most, one exposé line, three fix lines, one update, the brand line, the offer.
- Super lines read on their own: at most about twelve words per spoken line.
- No numbers on screen: no clock in the band, no counts in the ticker, dots and dials instead.

## Variations

- Business channel: navy and silver, a market wall instead of mail monitors, the gauge as a sentiment dial.
- Weather desk: the wall as a map, the slab says ALERT, the payoff is clear skies.
- Election night: live boxes as constituencies, the plate as the result.
- English: the same grammar with "Breaking", "Fact check", "Exposed", "Special report", "Just in".

## Sound

`r6-whoosh` on every slab spin and stinger, `r6-thud-2` plus `r6-spam-1` on the slam, quick `r6-tap` on the monitor flip wave, `r6-spam` when each row lands in SPAM, `r6-check` on each fact check tick, `r6-thud-1` on stamps, `r6-riser-1` under the exposé, `r6-notify` on the reply, `r6-pop` on the plate lines. The bed carries a news theme pulse; duck nothing, keep cues one per event.

## Checks

- Frame 0 shows the slab mid-spin with the red window and the wall lit.
- The decisive flip reaches every monitor, including the wall below the ticker.
- The super never repeats words the window shows large (fixed text there instead).
- Every readable word inside `x` 70 to 1010 and `y` 270 to 1300; the wall fills the rest.
- No digits anywhere, the channel is invented, no person or anchor on screen.
- The plate is the largest thing for the last three seconds and the ticker carries the offer.

## Pitfalls

- `Slab` uses `preserve-3d`; a parent with `filter`, `overflow: hidden` on the slab itself or opacity below 1 flattens it. Animate position and scale on a wrapper.
- `ScreenWall` draws about fifty monitors: keep their faces to plain divs and gradients, no blur or SVG filters, or frames get slow.
- `FeedRow` hides its first card until `enterAt`; pass it, or the rows stand empty until their words.
- The super re-animates whenever its `key` changes; key it by line start, not by frame.

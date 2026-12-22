---
name: motion-stock-ticker
description: Make voiced trading terminal reels (1080x1920, 30 fps) in Remotion with no footage, for any topic. A dark terminal with a header (symbol, allocation ring, status pill), a live candlestick chart with volume bars, a scrolling ticker tape and a news bar. One stock climbs candle by candle, volume spikes on a bad day and one wide red crash candle plunges to the floor with a shake and a SPAM stamp while the tape turns red, then the chart becomes a portfolio of several symbols whose green lines grow steadily through a warm-up band and under a safe limit line. Use for diversification and risk stories, "all eggs in one basket" metaphors, steady growth versus spikes, in English or Hinglish.
---

# motion-stock-ticker

> **Build to `motion-build`.** This skill supplies the device, the scene ideas and the code starting point. Where it names fonts, text sizes, colours, safe zones, an end card, a script length or stock sounds, `motion-build`, `motion-brief`, `motion-voice` and `motion-sound` win: no Poppins or Lora, no `EndCard`, no library music.

The terminal turns a setup into an investment: the one stock is the one domain, volume is sending volume, the crash candle is the day it burns, and the portfolio is the fix. Everything a business viewer already believes about diversification carries over. New ideas need a new symbol, new news lines and new portfolio names; the terminal, header, chart, tape and news bar stay.

Starter: `studio/src/v4/starter-stock-ticker/` (composition `StockTicker`, sample English script in its `script.json`, placeholder word timings in `studio/public/vo/starter-stock-ticker/words.json`). Start a reel with `python3 tools/new_reel.py --from stock-ticker --id <NN>-<language>-<slug> --comp <Name>` and follow "Make a new reel in any style" in the README. Preview a script before voicing it with `python3 tools/sample_words.py reels/<id>/script.json --out studio/public/vo/<id>/words.json`.

Example reel: `reels/51-english-stock-ticker/` (code in `studio/src/v4/reel51`), voiced from the starter's sample script. The decisive event, the crash candle, starts at frame 204 and reaches the floor by 218; the SPAM stamp lands at 248.

## Design system

| Token | Value | Use |
|---|---|---|
| Terminal | `BG` `#070B12` with a slowly scrolling 60 px grid and a vignette | background; `alarm` adds a red glow, `calm` a green one |
| Panel | `PANEL` `#0E1520` with a 2 px `EDGE` `#1E2A3C` inset and a deep shadow, radius 30 | header, chart, news |
| Up | `UP` brand success green | rising candles, steady lines, good news |
| Down | `DOWN` `#F2475C` | falling candles, the crash, SPAM, the red tape |
| Amber | `AMBER` `#F4B740` | the warm-up band and the safe limit line |
| Blue | `BLUE` `#4A8EDB` | the starting allocation ring, the brand on the tape |
| Text | `TEXT` `#E8EEF6`, `MUTED` `#6F7E96` | labels |

- Type: JetBrains Mono ExtraBold (`MONO`, loaded by the kit as `TickerMono`) for symbols and the tape: header symbol 72 px, tape 52 px, row symbols 62 px with their status 40 px, status pill 44 px, the SPAM stamp 170 px. Poppins ExtraBold for news headlines at 56 to 62 px (fitted to length) and Poppins SemiBold 40 px for header subtitles.
- No numbers at all: no prices, percentages, axis labels or volumes. Arrows (▲ ▼) and words (RISING, CRASH, STEADY, ALL IN) carry the meaning.
- Motion: candles open over 8 frames with expo-out and the chart rescales so the newest candle stays on the right; the live candle and price dot breathe; the crash candle is `wide` (about twice the width, with a red glow) and draws over 14 frames with a 18 px shake and a red flash; the stamp slams from 200 percent in 7 frames; headers, news and tape items slide in over 10 to 12 frames; portfolio rows slide in from the right 6 frames apart and their lines draw left to right across the rest of the reel; the camera (`termCam`) pushes to 1.05 on the bad day and again on the payoff.

## Layout

Screen coordinates. Header panel `y` 250 to 460, chart panel `y` 486 to 1338 (`CHART_H` 852: 70 px label strip, the candle area, a 170 px volume strip at the bottom), ticker tape `y` 1362 to 1472 full width (placed at `CHART_Y + CHART_H + 24`), news panel `y` 1484 to 1654. The terminal fills `y` 250 to 1650; never leave the lower third black. The zoomed shots aim at `y` 950, the middle of that stack. Panels run `x` 70 to 1010, so the 1.05 camera keeps them inside `x` 60 to 1020. The price tag sits at the right edge of the chart; the candles use the left 660 px so the tag never covers them. Portfolio rows split the chart panel below its label into equal rows.

## Components (`studio/src/v4/kits/stock-ticker.tsx`)

| Component | Props | For |
|---|---|---|
| `Terminal` | `f`, `alarm`, `calm` | background |
| `Panel` | `x`, `y`, `w`, `h`, `label`, `glow`, children | any terminal panel |
| `Header` | `f`, `items` (`{at, title, sub, pill, tone, brand}`), `donut` | symbol, subtitle and status pill; `brand` shows the Mail Infra icon |
| `Donut` | `f`, `parts` (`{at, n, color}`) | allocation ring: one solid segment, then several |
| `risingCandles` | `seed`, `n`, `from`, `to`, `startAt`, `step`, `prefill` | a rising series with a few red candles; `prefill` makes frame 0 complete |
| `CandleChart` | `f`, `candles` (`{at, o, c, h, l, v, dur, wide}`), `w`, `h`, `volH`, `slots`, `symbol`, `limit`, `fade` | candles, volume, area fill, live price line and tag |
| `lineSeries`, `LineRow` | `seed`, `n`, `warm`; `f`, `at`, `y`, `h`, `name`, `series`, `drawFrom`, `drawTo`, `warmAt`, `limitAt`, `limit` | one portfolio row with a growing line, warm-up band and limit line (render inside an `svg`) |
| `Tape` | `f`, `sets` (`{at, items: {text, tone}[]}`), `y`, `speed` | the scrolling tape; a set that is all `down` turns the strip red |
| `NewsBar` | `f`, `items` (`{at, text, tone}`), `label` | the headline that says the beat |
| `BigStamp` | `f`, `at`, `text`, `x`, `y`, `color`, `rot`, `size`, `outAt` | SPAM over the crash |
| `Flash`, `Shake`, `termCam` | | the hit and the camera |

## Scene grammar

| Scene | Job | Terminal | Timing |
|---|---|---|---|
| Hook | the risky bet | one symbol already climbing (prefilled candles), ring one solid colour, news names the setup | first word |
| Metaphor | the comparison | header pill ALL IN, candles keep coming, volume rises | on the comparison words |
| Bad day | tension | a big volume bar, a wobble candle, camera push | on "bad day" |
| Crash | decisive event | the wide red candle falls to the floor, shake, flash, ring turns red, tape turns red | on "crashes" |
| Consequence | the name of it | SPAM stamp on the chart, header pill SPAM | on "spam" |
| Spread | the fix | the chart fades, portfolio rows slide in, ring splits into segments | on "spread" |
| Fix steps | the how | lines draw; amber warm-up band; amber safe limit line; news says each step | on each fix word |
| Payoff | the result | lines steady near the top, tape reads INBOX, header STEADY, calm green glow | on "steady" and "inbox" |
| Brand | sign-off | header turns to Mail Infra, news "Mail Infra" | on "Mail Infra" |
| End card | CTA | `EndCard reveal="dissolve" top={420}` | at the URL word |

## Writing a script for this style

- 35 to 45 words built on one comparison ("like putting all your money in one stock").
- One crash word ("crashes", "tanks") and one name for it ("Spam.").
- News lines at most 21 characters; header subtitles at most 22; symbols at most 10 capital letters.
- Never say a number, a price or a percentage; the screen cannot show one.

## Variations

- A single green line instead of candles for a calmer, premium look.
- A head to head: two charts stacked, one crashing, one steady.
- A rebalancing animation: the crashed symbol's line visibly splits into five thinner lines.
- An order ticket panel instead of the news bar: BUY separate domains, SELL one domain.
- Topics that fit: deliverability, risk, diversification, slow and steady growth, scaling.

## Sound

`10-tick` on candles at a few key words, `06-stamp` for ALL IN, `14-sub` and `10-swell` for the bad day, `14-hit` plus `08-fail` for the crash, `07-stamp` plus `10-spam` for SPAM, `15-sweep` as the portfolio arrives, `05-pop` for the first rows, `10-swell` for warm-up, `06-ruler` for the limit line, `10-green` and `10-chime` for steady and inbox, `05-pop` for the brand, `14-whoosh` and `05-sting` on the end card.

## Checks

- No digits anywhere, including axis ticks and the tape.
- Symbols are invented (ONEDOMAIN, GETACME): never a real company ticker or exchange name.
- The crash candle is visibly the largest event: `wide`, the shake and the flash all on the same frame.
- The news bar always says what the voice says; headlines never truncate (keep them at most 21 characters).
- Portfolio lines stay under the safe limit line to the end.

## Pitfalls

- `CandleChart` rescales by the number of candles shown, so a late candle with a long `dur` still moves its neighbours; keep `slots` above the total count.
- `LineRow` renders SVG and must sit inside an `svg` element; it is not a positioned div.
- `Tape` items loop four times in a 1600 px cycle; a set with only one short item leaves gaps, so give each set at least four items.
- The header `donut` prop is replaced by the logo when an item has `brand`; give the first `Donut` part a negative `at` so frame 0 shows a full ring.

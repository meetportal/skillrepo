---
name: motion-weather-map
description: Make voiced TV weather forecast reels (1080x1920, 30 fps) in Remotion with no footage, for any topic. A broadcast weather package with a title bar, a map panel of a made-up continent with labelled pins, storm clouds and radar blobs that roll in over the problem, lightning with a screen flash, rain and falling envelopes over SPAM, then a warm front that sweeps the storm away, high pressure markers for each fix, suns over every pin and a forecast strip whose day cards flip from storm to sunshine. Use for "forecast" hooks, risk and warning stories, before and after explainers and seasonal or "what to expect" content, in Hinglish or English.
---

# motion-weather-map

> **Build to `motion-build`.** This skill supplies the device, the scene ideas and the code starting point. Where it names fonts, text sizes, colours, safe zones, an end card, a script length or stock sounds, `motion-build`, `motion-brief`, `motion-voice` and `motion-sound` win: no Poppins or Lora, no `EndCard`, no library music.

The forecast is the metaphor: problems are weather over places on the map, the fix is a front that clears it, and the forecast strip and advisory panel carry the words. New ideas need new pins, a new order of weather and new card words; the studio, map, clouds, radar, front, markers and strip stay.

Starter: `studio/src/v4/starter-weather-map/` (composition `WeatherMap`, sample Hinglish script with Devanagari pronunciations in its `script.json`, placeholder word timings in `studio/public/vo/starter-weather-map/words.json`). Start a reel with `python3 tools/new_reel.py --from weather-map --id <NN>-<language>-<slug> --comp <Name>` and follow "Make a new reel in any style" in the README. Preview a script before voicing with `python3 tools/sample_words.py reels/<id>/script.json --out studio/public/vo/<id>/words.json`.

Example reel: `reels/26-hinglish-weather-map/` (code in `studio/src/v4/reel26`, final `mailinfra_reel26_weather-map_hinglish.mp4`), voiced from the starter's sample script.

## Design system

| Token | Value | Use |
|---|---|---|
| Studio | `Studio`, `STUDIO_TOP` `#0D2546` to `STUDIO_BOTTOM` `#06101F` with drifting light bands | the background |
| Panel | `SEA` `#0F3A5A` with a lat and long grid | the map frame, rounded 30 px |
| Land | `LAND` `#3C9A6A` to `LAND_DARK` `#2B7650`, a white coast line | `CONTINENT` or your own path |
| Graphics | `BAR` `#1E5AA8` bars and cards, `SUN` `#F6C04A` accents and suns, `STORM` `#4A5466` clouds, `RAIN` `#7CC0FF`, `FRONT` `#E8573C`, `GREEN` `#36C77A` advisory | broadcast package colours |
| Radar | green, amber, red blobs by `heat`, blended with screen | how bad it is |

- Type: Poppins ExtraBold. Title bar 52 px, pin labels 44 px on a dark tag, card day labels 44 px in `SUN`, card words 46 px, advisory items 50 px.
- Motion: the title bar wipes in, the panel scales from 94 percent, pins pop with a back-out, clouds drift as a group (`translate` of one wrapper), radar grows with the storm, the bolt flickers twice in 14 frames with a soft flash, the front crosses the map in 26 frames, card contents spring in when their step changes.
- Map darkening: put a `rgba(4,10,26,0.38)` layer over the land while the storm is on, and fade it with the clouds on the fix.

## Layout

Title bar at `y` 236 (92 tall), map panel at `x` 40, `y` 350, 1000 x 940; the forecast strip and the advisory share the band at `y` 1330 to 1630 (one slides out before the other comes in). Map content uses panel coordinates; keep pins at least 120 px inside the coast so labels do not cross it. Clouds sit above pins by 100 to 200 px, never on the pin label.

## Components (`studio/src/v4/kits/weather.tsx`)

| Component | Props | For |
|---|---|---|
| `Studio` | | background |
| `TitleBar` | `at`, `text`, `x`, `y` | the segment title |
| `MapPanel` | `at`, `x`, `y`, `w`, `h`, children | the clipped map frame |
| `Land` | `d`, `w`, `h` | the continent |
| `Pin` | `at`, `x`, `y`, `label`, `side`, `color`, `outAt` | named places (DOMAIN, INBOX, SPAM) |
| `Cloud` | `x`, `y`, `w`, `dark`, `rain` (0 to 1), `seed`, `opacity` | storm or fair clouds with rain |
| `Radar` | `blobs` (`{x, y, r, heat}`), `grow`, `heat`, `opacity` | precipitation blobs |
| `Bolt`, `Flash` | `at`, `x`, `y`, `size` | lightning and the screen flash (put `Flash` outside the shake layer) |
| `Front` | `at`, `dur`, `color` | the sweeping warm front |
| `HighMarker` | `at`, `x`, `y`, `outAt`, `size` | an H marker per fix item |
| `SunIcon` | `at`, `x`, `y`, `size` | rotating sun |
| `ForecastStrip` | `days` (`{label, steps: {at, icon, word, color}[]}`), `at`, `outAt`, `backAt` | day cards whose icon and word change on cue; `icon` is `storm`, `rain`, `sun` or `empty` |
| `Advisory` | `title`, `items` (`{at, text}`), `at`, `outAt` | the fix list with green ticks |
| `Icon` | `kind`, `size` | the card icons, for custom layouts |

## Scene grammar

| Scene | Job | Map | Timing |
|---|---|---|---|
| Hook | today's forecast | title bar, panel, the destination pin, the strip with empty cards | strip on the word "forecast" |
| Storm | the problem arrives | dark clouds and radar roll in over the source pin, map darkens, bolt and flash, 12 px shake, first card flips to storm | bolt on the storm word |
| Rain | the cost | the cloud group drifts over SPAM, rain on, envelopes fall into SPAM, second card flips to rain | rain on the cost word |
| Fix | the solution | strip slides out, advisory slides in, the front sweeps, clouds and radar fade, an H marker and an advisory line per fix item | each item on its word |
| Sun | the result | advisory out, strip back, suns pop over every pin, every card flips to sun | one flip per word in the payoff sentence |
| End card | CTA | `EndCard reveal="dissolve" top={420}` | at the URL word |

## Writing a script for this style

- 30 to 45 words, in weather words: forecast, storm (toofan), rain (baarish), clear skies, sunshine (dhoop), warning, advisory.
- Card words are at most 8 characters (TOOFAN, BAARISH, DHOOP, CLEAR); advisory lines at most 18 characters.
- Day labels are words (AAJ, KAL, PARSON or TODAY, TOMORROW, LATER); never show temperatures, percentages or wind speeds, since every number on screen needs approval.

## Variations

- A warning bulletin: a red banner across the title bar and a hatched warning zone over the map before the fix.
- A satellite view: zoom from the whole continent into one pin with a `transform` on the panel children, clouds swirling as a spiral.
- A seven day strip: smaller cards that flip one by one from storm to sun as a warm-up story (slowly better each day).
- Wind arrows instead of a front to show sending spread across many pins.
- Topics that fit: deliverability risks, launch weather (what to expect), seasonal campaigns, "storm warning" myths.

## Sound

`14-whoosh` under the panel, a low `09-sub` as the storm rolls in, `06-crack` or `11-crack` with the bolt, rain from `07-rustle` at -28 dB, `11-plop` for each falling envelope, `15-sweep` with the front, `09-ding` per advisory line, `10-chime` as the suns pop, `05-sting` on the end card.

## Checks

- Pin labels stay readable above clouds and radar (draw pins after the storm layer when they must stay legible).
- The flash is never brighter than about 35 percent and lasts at most 10 frames.
- Strip and advisory never overlap; one leaves before the other lands.
- Every card flip happens on the word it shows, and the last flip lands at least 12 frames before the end card.
- Nothing from the front or clouds is visible outside the panel.

## Pitfalls

- Moving clouds one by one drifts them apart; move one wrapper for the whole storm group.
- The radar uses `mixBlendMode: screen`, which vanishes on a white or very light panel; keep the sea dark.
- `ForecastStrip` with both `outAt` and `backAt` sums the fades, so set `backAt` after `outAt` plus 10 frames.

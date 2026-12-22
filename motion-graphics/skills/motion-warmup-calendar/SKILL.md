---
name: motion-warmup-calendar
description: Make voiced habit calendar reels (1080x1920, 30 fps) in Remotion with no footage, for any topic. A month calendar lies in perspective on a wooden desk; day one shoots up a huge red column with a tag and gets a SPAM stamp, the scene rewinds, then days fill one by one like a habit tracker (a warming tint, a small rising green column and a tick per day), habit chips light up in the header, the rest of the month fills in a fast cascade and an INBOX READY stamp lands with a green glow. Use for warm-up, consistency, "slow and steady beats all at once", schedules and streaks, in Hinglish or English.
---

# motion-warmup-calendar

> **Build to `motion-build`.** This skill supplies the device, the scene ideas and the code starting point. Where it names fonts, text sizes, colours, safe zones, an end card, a script length or stock sounds, `motion-build`, `motion-brief`, `motion-voice` and `motion-sound` win: no Poppins or Lora, no `EndCard`, no library music.

The calendar is the argument: time is the grid, effort is the column in each day, and the contrast is one giant day against many small ones. New ideas need a new title, new chips and a new spike tag; the desk, pad, grid, columns, ticks, stamps and rewind stay.

Starter: `studio/src/v4/starter-warmup-calendar/` (composition `WarmupCalendar`, sample Hinglish script in its `script.json`, placeholder word timings in `studio/public/vo/starter-warmup-calendar/words.json`). Start a reel with `python3 tools/new_reel.py --from warmup-calendar --id <NN>-<language>-<slug> --comp <Name>` and follow "Make a new reel in any style" in the README. Preview a script before voicing it with `python3 tools/sample_words.py reels/<id>/script.json --out studio/public/vo/<id>/words.json`.

Example reel: `reels/50-hinglish-warmup-calendar/` (code in `studio/src/v4/reel50`), voiced from the starter's sample script.

## Design system

| Token | Value | Use |
|---|---|---|
| Desk | warm wood, `WOOD_DARK` `#3A2416` at the edges | under the pad |
| Pad | `PAD` `#FBF7EE` with grain, an ink strip on top, `GRID_LINE` `#E2D9C6` cells | the calendar |
| Ink | `INK` `#1E2230` | the title and weekday letters |
| Spike | `SPIKE` `#E8404F` | the day-one column, its tag, the SPAM stamp and pill |
| Good | `GOOD` `#22A873`, top `GOOD_TOP` `#7FE3B8` | daily columns, ticks, chips, INBOX READY |
| Warm | `WARM` `#F4A24A`, `heat(k)` cream to apricot | the warm-up chip and each filled day's tint (warmer as the month goes on) |

- Type: Poppins. Title 88 px Black on the pad, chips 56 px Black (they wrap into two rows), the spike tag 62 px Black, SPAM stamp 190 px on the pad, INBOX READY 124 px. Weekday letters only (S M T W T F S), never day numbers.
- Motion: the pad is a 3D plane tilted 15 degrees (`Plane`), so cells recede; columns are billboards that always rise straight up on screen, with a darker side and a lighter top; a filled day fades its tint in over 8 frames and grows its column over 12 frames (expo out); ticks pop with a back-out and draw their check; the SPAM stamp falls onto the pad from above in 7 frames; the rewind runs 28 frames with blue tint, scan lines and a rewind badge while the spike sinks; the INBOX READY stamp slams from 190 percent with a kick.

## Layout

The pad is `PLANE` (centre 540, 1000, 1000 by 1310, tilt 15). In pad coordinates the title sits at `y` 40, the chips wrap from `y` 152 (two rows of 56 px chips fit above the weekdays), weekday letters from `HEAD_H` 380, and five rows of 143 by 166 cells below (`cellBox(i)`). `FIRST` sets the weekday the month starts on (cells before it are hatched); put day one in a column that does not sit under the title (column 4 or later), because its spike rises over the header. The spike tag must stay below screen `y` 250, so the hook camera is centred near `y` 780.

## Components (`studio/src/v4/kits/calendar.tsx`)

| Component | Props | For |
|---|---|---|
| `Desk`, `Lamp` | | background and light |
| `calCam` | `f`, `shots` | transform for the world layer (origin `0 0`) |
| `Plane`, `Pad` | children | the tilted 3D plane and the paper pad on it |
| `GridLines` | `first`, `days` | weekday letters and cells |
| `cellBox` | cell index | a cell's box and centre in pad coordinates |
| `CellFill` | `i`, `f`, `at`, `color`, `outAt` | a day's tint |
| `Column` | `x`, `y`, `w`, `h`, `color`, `top`, children | a rising column; children sit on its top (tags) |
| `Bar3D` | `x`, `y`, `w`, `h`, `color` | a true 3D box on the plane (use only for short boxes, tall ones flare toward the lens) |
| `Tick` | `i`, `f`, `at` | the day's check |
| `Chip` | `f`, `at`, `text`, `color` | a habit chip in the header |
| `PlaneStamp` | `f`, `at`, `x`, `y`, `text`, `outAt` | a stamp printed on the pad |
| `ScreenStamp` | `f`, `at`, `x`, `y`, `text` | a stamp over everything, for the payoff |
| `Rewind` | `f`, `at`, `len` | the rewind overlay |
| `heat`, `kick` | | tint ramp, camera hit |

## Scene grammar

| Scene | Job | Calendar | Timing |
|---|---|---|---|
| Hook | the mistake | day one is already tinted red on frame 0, then its column shoots up with a tag | column on the "day" words, tag on the volume word |
| Spam | the consequence | SPAM pill in the header, SPAM stamp falls on the first row | stamp on "spam" |
| Rewind | the turn | rewind overlay, the column sinks, stamp and tint fade | on "sahi" or "instead" |
| Days | the fix as a habit | first week fills one day every 5 frames, then ticks on "tick" | fills on the habit words |
| Chips | the parts of the fix | one chip per fix word, a slower third week | chip on its word |
| Cascade | the payoff | the rest of the month fills every 3 frames, glow, INBOX READY | cascade on "dheere", stamp on "inbox" |
| End card | CTA | `EndCard reveal="dissolve" top={420}` | at the URL word |

## Writing a script for this style

- 25 to 40 words in calendar words: din, roz, har din, month, tick, ready.
- One spike sentence, one consequence word, one turn word, then the habit and the fixes.
- Title at most 11 characters, chips at most 12 characters each (two chips per 920 px row at 56 px), the spike tag at most 16 characters.
- No day numbers or counts: weekday letters, ticks and columns carry the time.

## Variations

- A week view: seven tall cells and bigger columns, for a short routine.
- Two calendars side by side: one spike month that goes red, one steady month that goes green.
- A year view: twelve small months filling like a contribution grid.
- A broken streak: one skipped day turns grey and the columns after it start low again.
- Topics that fit: warm-up schedules, consistency, sending limits per day, habit building.

## Sound

`06-sheet` on the first frame, `10-swell` as the spike rises, `05-pop` for its tag, `10-error` with the SPAM pill, `07-stamp` and `09-thud` for the stamp, `08-whip` and `14-suck` for the rewind, `05-tick` as days fill, `06-tick` for the tick words, `05-chip` for each chip, `10-tick-hi` through the cascade, `06-stamp` and `10-chime` for INBOX READY, `14-whoosh` and `05-sting` into the end card.

## Checks

- The spike tag stays below screen `y` 250 and the title is never covered by the spike.
- No digits anywhere on the pad.
- Each chip lands on its word; the month is fully filled before INBOX READY.
- Columns never grow tall enough to hide the row behind them (keep them under about 120 px).
- The payoff holds at least 20 frames before the end card.

## Pitfalls

- `Bar3D` boxes extend along the plane normal, which mostly points at the lens at a low tilt, so tall ones flare toward a corner; use `Column` for anything taller than a cell.
- Anything that must sit on top of the columns (the payoff stamp) belongs in the world layer after the `Plane`, not on the pad, or the columns cut through it.
- `cellBox` returns pad coordinates; columns are anchored at a point, so add an offset toward the cell's lower part or they look like they float.
- Perspective widens the near edge of the pad: keep camera scale at most 1.1 or the bottom corners leave the frame.

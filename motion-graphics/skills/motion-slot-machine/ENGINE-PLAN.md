# Slot machine engine: plan for film B

Written before the engine exists, so film B can design now. `ENGINE-READY.md` replaces it when the tools run.

## What was weak in the old films (trap list)

- 41: a flat drawn cabinet, front view for the whole film, symbols as small icons, panel words doing all the work, end card.
- 85: a three.js cabinet with plastic light, soft bokeh as a "place", three small reels with tiny labels nobody can read on a phone, caption pills repeating the voice, the inside of the machine as a neat diagram, a sign at the end.
- Both: the reels never carried the message. The verdict was a 100 px label under them.

## The look

A real cabinet, path traced: lacquer, chrome, thick glass, backlit signs, brass inside. **Five drums, one giant letter each**: S P A M, I N B O X, R E P L Y, S T A R T, F R E E land letter by letter. That gives suspense (I N B O ... ?) and words over 200 px high. Around it a real room with a row of sleeping machines.

## How it is built

Blender (Cycles) renders **plates**: per camera view one picture per lamp group, plus a black-drum and a white-drum version and a UV map of drums, marquee and pay glass. A numpy step prints letters and signs on them, spins the drums with true motion blur, mixes the lamps over time, adds bloom, grade and grain. So words, symbols, reel timing, lamps and signs need **no new plates**. Moving parts (lever, doors, coins, exploded cabinet) are traced as small patches or short runs.

## The machine (metres, floor z 0, front face y 0 looking to -y, centre x 0)

| Part | where |
|---|---|
| marquee (backlit glass, any word) | z 1.47 to 1.73, 0.70 wide |
| drum window, five drums, letters 0.19 high | centre z 1.25, 0.70 wide |
| deck with coin plate (one slot or five) | z 0.98 to 1.07, sticks out |
| pay glass (backlit, two lines of text) | z 0.74 to 0.95, 0.70 wide |
| tray, coins | z 0.50 to 0.70 |
| lever with ball | right side, pivot z 1.10 |
| inside: one shared shaft or five motors, warm-up valves, limit gauge | y 0.10 to 0.50 |

## Film file `reels/<id>/film.json`

`duration`, `vo_at`, `machine` (colours, `trim`, `inside`, `slots`), `place` (name, or your own `reels/<id>/place.py` with `build(S)`), `strips` (tiles per drum), `spins` (`at` = the last drum lands, `land`: five tiles, `creep` for a near miss), `signs` (`marquee`, `pay`: text over time), `light` (lamp groups over time), `moves` (parts over time), `coins`, `views` (cameras, still or path), `shots`, `hits`. A time is seconds or `{"word": i, "plus": s}`.

Tiles: any letter, and symbols `envelope open skull burnt fire cherry bell star clover diamond crown coin tick cross arrow invoice question blank`; own PNG in `reels/<id>/tiles/`.

Lamp groups: `key`, `fill`, `drums` (lamps behind the window frame), `marquee`, `pay`, `bulbs`, `alarm` (red), `inside`, `room` and what your place adds.

## Commands (planned)

`tools/slot.sh setup | new <id> | check <id> | look <id> <view> | plates <id> [views] | stills <id> <frames> | film <id> | sound <id> | finish <id> <name>`

## Rely on

Everything above. Your own place file, colours, words, strips, cameras, light and sound events.

## May not come

People, liquids, bending paper, a film-long moving camera, more than about 90 fully traced frames per film.

Film A plays in an old Bombay games parlour, teal and red, monsoon night. Please choose another place, colours and signature moment.

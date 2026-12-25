# Engine ready

Start signal for reels 163 to 166. Merge this branch (`claude/split-flap-next`) into yours, then `tools/flap.sh setup` once more (two new scans). Everything below was rendered and looked at. `SKILL.md` has every key; this file has state, times and limits.

## Works

| Feature | State |
|---|---|
| Colour flaps, pictures, giant words, waves, `short` drum | works, from 4 x 1 giant modules to 36 x 52 small ones |
| Path views | push-in and pass along the flaps looked at frame by frame: no seams, no doubled edges. Orbit past the edge of the case also seen and good; crane down seen in a test clip and good |
| Lamps as layers, `light`, a lamp group called like one of your own emitters | works on board, flaps and hall |
| `people` | works; soft walker, case on wheels, coat |
| `movers` (railway `train`, or your own from `S.mover`) | works, throws its shadow and reflects; no motion blur of its own, so keep it behind the board |
| Sound with `beat`, `hits`, steps, train, rain | works, measured only |
| Sets: new `gallery`, wet tiled railway platform with luggage and lamps, terminal with runner, ropes, cases | works |
| `check` | also reports: one view over 40 %, no flight, cut words, small key words, dead stretches, unknown lamps, digits |
| `text` with `font`, `theme.flap.big_font`, `rain` {amount, from, until} | added on request of reel 163 |


## Commands

```bash
tools/flap.sh check <id>
tools/flap.sh look <id> <view,view> <second>        # path views give beginning, middle and end
tools/flap.sh plates <id> <view,view> draft|good    # leave the views out for all of them
tools/flap.sh stills <id> 0,45,90-99
tools/flap.sh film <id>
tools/flap.sh finish <id> <name>
```

## Minutes on four cores, nothing else running

| Step | Minutes |
|---|---|
| `look`, a still view / a path | 0.7 / 1.5 |
| plates of a still view, draft / good | 1.5 / 3; a wall of 1900 modules 7 |
| plates of a path of 3 s, draft / good | 5 / 10 |
| moving hall (`movers`), per second of film, draft / good | 4 / 6 to 10 (the railway is the slowest) |
| film | about 2 s of one core per frame: 28 s in 10 to 15 minutes, close-ups with many flaps take longest |

A path that was stopped goes on where it was when started again.

## Changed against ENGINE-PLAN.md

- `cell`, `unit`, `show`, `path`, `light`, `people`, `beat`, `hits` are as planned.
- New: `board.bars: false` takes the bars between the rows away; do that under giant words.
- Give a giant word a multiple of its letters as columns (SPAM on 4 or 8), then the gaps fall alike in every letter.
- White on red under a red lamp goes pink: keep `key` near 0.3 and the red lamp near 0.7, and bring the lamps back before green flaps show.
- A person needs a real aperture (`ap` 12 or more) and should not cross a word that must be read.

## Fixes after this file

- 20:34 UTC: no stripes on fast flaps any more; `dust` can be seen; `stick`, `fail`, `beams` and `rain` seen and good. Only the film step changed, no new plates needed.
- 20:41 UTC: orbit seen, good.
- 20:59 UTC: times measured again at good quality with the machine free. Classic cells cut giant words into stripes; `square` or `tight` cells with more rows look better for them.
- 21:16 UTC: close-ups develop about a third faster; the picture is the same.
- **21:18 UTC, IMPORTANT for every film that changes lamps:** a lamp that went out took too much of its colour away, so white turned cyan after a red room (and pink inside it). Fixed with an extra matt picture per view. Merge, then run `flap.sh plates <id>` again: still views are rendered anew (3 min each), flights keep their hall pictures and only redo the board (about 3 min). Old plates still develop, with the old colours. `key` 0.3 in a red room now gives clean white.
- 21:19 UTC: `rain` takes `pane` (from reel 163), same code as on that branch.
- 21:41 UTC: giant words are set better: on a multiple of their letters each letter has its own modules, otherwise the word is set like a line of type with one squeeze and even gaps (MAILINFRA.CO on 8 to 12 columns). No new plates. The starter film now uses square cells.

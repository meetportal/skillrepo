# The kit works. How to use it

```bash
cd A1/motion-clean-slice
(cd studio && bun install)
python3 -m venv .venv && .venv/bin/pip install -q numpy scipy pillow opencv-python-headless
export REMOTION_BROWSER=$(ls -d /opt/pw-browsers/chromium-*/chrome-linux*/chrome 2>/dev/null | head -1)
.venv/bin/python tools/new_reel.py --from clean-slice --id 285-hinglish-clean-slice --comp CleanSlice285
cd studio
bun ../tools/slice_check.ts src/v4/reel285/film.ts        # names, slivers, when each word can be read; writes reels/<id>/film.json with the sounds of all cuts
SCALE=0.5 node stills.mjs src/v4/reel285/entry.ts CleanSlice285 /tmp/s 0,30,60,90
cd ..
.venv/bin/python tools/flow_check.py reels/285-hinglish-clean-slice/film.json [film.mp4]
.venv/bin/python tools/flow_sound.py reels/285-hinglish-clean-slice/film.json --out out/v4/285_mix.wav [--voice studio/public/vo/285-hinglish-clean-slice/vo.wav]
tools/flow_render.sh src/v4/reel285/entry.ts CleanSlice285 <frames> 285 clean-slice-v2-hinglish draft     # 20 s; without `draft`: final, two copies
```
Read `studio/src/v4/starter-clean-slice/film.ts` (each part once) and the types at the top of `kits/clean-slice/film.ts`. What differs from the plan or is easy to miss:

- `size` is the height of a capital. `fit("atak", 900, "geologica")` gives the size for a width. Small text: size 34 is the least (47 px type).
- Cut `at`: 0 top of the capitals, 1 base line (default 0.6; below the base line more than 1). For steep cuts share of the width. The check names a clean place when a cut leaves slivers.
- Parts are numbered from the top (steep cuts: from the left) from 0. `along: [60, -60]` one value a part, `along: 0` back in line: the hair closes by itself in the last 2 frames. `apart: 160` opens the gaps, both sides give way; `hold: 0` keeps the top.
- `curve: "jam"`: goes to 62, 86, 100 percent and catches each time; give as target where it sticks. `do: "hit", part, by: 16`; `do: "strain", by: 3, len: 20` trembles under pressure. Then `curve: "click"` when it comes free; `recoil: 5`.
- `start: { along: [1300, -1300] }`: comes in already cut, from outside.
- `gap: ["id", 0]`: text inside an opened cut, x y from the middle of the gap; `level: true` if it should not lean.
- `trade({ at, n, ats: [60, 80] })`: strips of one word push out those of the next; with `ats` far apart half of one stands on half of the other. Both words need the same `size`, `y` and cut places.
- `form: frame()` is the whole picture as a slab: `do: "cut"`, then `apart: 600` shows what lies under it in the list. A word with `follow: "slab"` is cut by the same line and goes with it. `with: ["slab", 1]` rides on one part whole.
- Between letters: `cuts: [{ after: "or" }]`, then `dx`, `dy`, `s`, `ink` with `part`.
- Camera: `camera: [{ at: 0, v: [540, 960, 1] }, { at: 60, len: 24, v: [540, 960, 1.4, -9] }]`; the fourth number is the angle that is brought level.
- Sounds of cuts, joins, blows are made by themselves (`sound: false` or a name on a move; `auto: { notes: ["D3", "A3"] }`).

Names stay. Missing something? Write it as a general part into the kit folder and into `reels/<id>/ENGINE-ISSUES.md`; I read that.

## News for film B (kit after your first cut, your three parts are in)
Merge `claude/clean-slice` again: your film renders on it.
- A text in a gap is now there only while it *fits* (no half letters over the edges). `wipe: true` brings the old way back.
- After a `click` with `recoil` the hair stays closed (it used to open again for 8 frames).
- `start: { y: -400 }` for a body that begins elsewhere, `lands: "thud"` for the sound at the end of a move, `cuts: [{ y: 948 }]` or `{ x: 700 }` in world px. That answers 4 and 6 of your issues.
- `slice_check` on your first cut: "warm" stands unread for 31 frames (647 to 678), one frame too many: `len: 10` or `tease`.
- What critics said about 284: nothing may stand broken for over a second unless it is the joke; a caption comes *with* the click, not before it.

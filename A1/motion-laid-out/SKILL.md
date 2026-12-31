---
name: motion-laid-out
description: Make a calm, exact brand film (1080x1920, 30 fps, 18 to 28 s) in Remotion in which small flat things are laid in perfect order on a plain ground, seen straight from above, and the order tells the story. Things slide in and stop, others make room, a knock breaks the order, a straight edge sweeps it clean, things gather into a word, a sticker is pulled off.
---

# motion-laid-out (first version, grows until the end)

## Commands
```bash
cd A1/motion-laid-out
(cd studio && bun install)
python3 -m venv .venv && .venv/bin/pip install -q numpy scipy pillow opencv-python-headless fonttools brotli uharfbuzz
export REMOTION_BROWSER=$(ls -d /opt/pw-browsers/chromium-*/chrome-linux*/chrome 2>/dev/null | head -1)
(cd studio && SCALE=0.8 node stills.mjs src/v4/kits/laid-out/gallery.ts LaidOutGallery /tmp/g 0,1,2)     # every thing
.venv/bin/python tools/new_reel.py --from laid-out --id <NN>-english-<slug> --comp <Comp>
cd studio && bun ../tools/lay_check.ts src/v4/reel<NN>/film.ts                                          # spacing, words, landings; writes reels/<id>/film.json
SCALE=0.5 node stills.mjs src/v4/reel<NN>/entry.ts <Comp> /tmp/s 0,30,60; cd ..
.venv/bin/python tools/flow_check.py reels/<id>/film.json [film.mp4]
.venv/bin/python tools/flow_sound.py reels/<id>/film.json --out out/v4/<NN>_mix.wav [--voice studio/public/vo/<id>/vo.wav]
tools/flow_render.sh src/v4/reel<NN>/entry.ts <Comp> <frames> <NN> <file name> [draft]
```

## film.ts, what is there now
`studio/src/v4/starter-laid-out/film.ts` uses every part once. Types with comments: `kits/laid-out/film.ts`; lays: `lay.ts`; things: `things.ts`.

- **things**: `{ kind, body, mark, say, back, over, z }` or `{ word }`. A word fills its cells to the pixel; when it cannot, `lay_check` says which numbers of cells fit. `align: "l"` lets it be shorter.
- **lays**: `map` `pack` `insert` `without` `shifted` `both` `row` `heap` `stack` `jolt` `spell`.
- **acts**: `{ at, lay, how, step, len, order, origin, from, out, room, but }`. `how`: `slide place drop push stand fall cut`. A thing that is not in the next lay leaves.
- **moves**: `{ at, id, x, y, rot, s, lift, flat, turn, peel, len, curve, back }`, added to the place in the lay until the next act.
- **sweeps**: `{ at, len, dir, tool, to }`. **lens**: `{ at, v: [x, y, zoom], len, follow }`; the point stands at x 540, y 820 of the picture.
- Sounds of landings are made by the check from the acts; add only what is special.
- Own drawings: `<Table film f under layers={[{ over: "cup", node }]}>`.

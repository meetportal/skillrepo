# Engine ready

Works as in ENGINE-PLAN.md. A film is one data file, `film.ts`. Read the starter's `film.ts` first: six posters, every part once.

```bash
cd motion-graphics
(cd studio && bun install)
python3 -m venv .venv && .venv/bin/pip install numpy scipy pillow opencv-python-headless fonttools brotli uharfbuzz
export REMOTION_BROWSER=<real path of chrome under /opt/pw-browsers/chromium-*/chrome-linux64/chrome>
python3 tools/new_reel.py --from shape-posters --id 247-english-shape-posters --comp ShapePostersB   # copies the starter to studio/src/v4/reel247

# look: 1 to 3 seconds, no Remotion bundle, use it all the time
bun tools/poster_sheet.tsx studio/src/v4/reel247/film.ts /tmp/s.jpg rest 300        # every poster at rest
bun tools/poster_sheet.tsx studio/src/v4/reel247/film.ts /tmp/s.jpg 90-116:2 200    # one change
bun tools/poster_sheet.tsx studio/src/v4/reel247/film.ts /tmp/p.png 89 1080         # one frame, full size
# check the posters, write film.json (keeps your bed and sounds)
bun tools/poster_check.ts studio/src/v4/reel247/film.ts --write reels/247-english-shape-posters/film.json
# sound and picture as in motion-gradient-flow
.venv/bin/python tools/flow_sound.py reels/<id>/film.json --out out/v4/<id>_mix.wav [--voice ...]
tools/flow_render.sh src/v4/reel247/entry.ts ShapePostersB <frames> <id> <file name> [draft]
```

- `film.ts` imports from `../kits/shape-posters/data` (no React). `index.tsx` imports `Posters` from `../kits/shape-posters`. Own drawing: export `Film: FC<{ f: number }>` from `index.tsx`, pass `under`, `children` or `over` to `<Posters>`; the sheet tool picks it up.
- Name `from` for every shape that matters. The solver guesses the rest by colour, distance and size.
- Splits are cut exactly when the parent's corners allow it (disc to 2 halves or 4 quarters, block to any cells). Otherwise the pieces start as copies lying on each other.
- `spin: 1` or `-1` forces a quarter turn. `len: 0` is a hard cut. `events(film)` in the kit gives contact frames for the sound.
- `exchange`: shapes should stand clear of the edge at the start and the end of that poster.
- Missing something? Write it in the kit folder in general form and name it in `reels/<id>/ENGINE-ISSUES.md`.

## Changes since, please merge `claude/shape-posters` before your final render

- Lead's film 246 is delivered; C's parts (`zoomed`, `gate`, `unbitten`, `tempo`) are in this branch.
- **An act that starts while its shape is still on the way no longer jumps.** Film C: disc `m0` jumped from the block to the middle at frame 131 to 132, with this version it travels.
- `tools/flow_render.sh` bundles once and restarts a piece that hangs (one of mine hung for seven minutes). A final now takes about two minutes.
- `poster_check.ts` ignores shapes that are still moving in the last frame, and finds acts without a shape.
- `flow_check.py --flat` allows a last picture that stands still.
- Shapes leaving or entering by the same side at the same time move as one block; they stay in their layer (put a floor last and things sink behind it). Text with its own `out` may stay over several posters. `delay`, `melt` on shapes. `tools/voice_onsets.py`.
- `SKILL.md` is complete: read "The look", "Traps", "Devices". Taken by 246: two fields with marbles, hail, the stair of discs, the stop that falls out of a large disc.

# motion-shape-posters: done

**Holds.** `SKILL.md`; the kit `studio/src/v4/kits/shape-posters/` (one form with four corners for every shape, posters and films as data, a solver from poster to poster, acts, exchange, overlaps, wall of sheets, three typefaces as outlines); the starter; `tools/poster_check.ts` (poster test), `tools/poster_sheet.tsx` (sheets in about two seconds), `tools/voice_onsets.py`; the style in `tools/new_reel.py`; rows in `README.md` and `CREDITS.txt`. `tools/flow_render.sh` now bundles once and restarts a piece that hangs.

**Films.** 246, 247 and 248 are delivered and their sources are in this branch. On the merged kit all three were rendered again as drafts. Against the versions that were delivered, 247 is the same in every fourth frame; 246 and 248 differ in a few frames of a flood, by less than 3 percent of the picture.

**Tests.** Every path and every kit name in `SKILL.md` was checked by script, `new_reel.py --from shape-posters` was run, and four blind tests were made (see `reels/246-english-shape-posters/DELIVERED.md`).

**Weak.**
- No film reached the mark 8.5 from a fresh critic within four rounds: 246 got 7.9, 247 got 7.9, 248 got 7.8. In all three the last list of points was worked in afterwards and not marked again.
- The sound of all films was measured, never heard.
- `poster_check.ts` measures single pictures. Whether a change between two posters is beautiful still has to be looked at.
- The skills `motion-living-type`, `motion-dot-and-line` and `motion-word-objects` are named in `SKILL.md` but live on other branches until those are merged.

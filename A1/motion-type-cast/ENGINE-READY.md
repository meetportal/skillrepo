# motion-type-cast: the kit is ready

Names as in ENGINE-PLAN.md, plus: `exit: "drain" | "sink"`, size of a single word `[role*1.8:word]` (empty role = the line's own: `[*1.8:word]`), glue inside a word `Mail[answers:infra]`, `gap` between block rows, `shiver: [{ at, len, px }]`, `drift: 1.03`, `over: true` (may lie on another line), role `caps scale track`. Shared helpers: `boxOf(film, "id")`, `apart("dela", "newsreader")`.

**Added since the plan:** `enter: "push"` (from below, lands hard), `climb: 1285` (a growing stack, newest row stands there), `recast` `how: "spread"` (letter by letter, clean cuts, the best one for different letters), `quick: true` (one of a run, not read on its own). The full description is now in `SKILL.md`.

```bash
cd A1/motion-type-cast
(cd studio && bun install)
python3 -m venv .venv && .venv/bin/pip install -q numpy scipy pillow opencv-python-headless
export REMOTION_BROWSER=$(ls -d /opt/pw-browsers/chromium-*/chrome-linux*/chrome 2>/dev/null | head -1)
(cd studio && SCALE=0.5 node stills.mjs src/v4/kits/type-cast/gallery.tsx TypeCastGallery /tmp/g 0,1)      # all 23 faces by character
.venv/bin/python tools/new_reel.py --from type-cast --id 297-hinglish-type-cast --comp TypeCast297
cd studio
bun ../tools/cast_check.ts src/v4/reel297/film.ts       # names, values, two faces at rest, contrast, overlap; writes reels/<id>/film.json
SCALE=0.5 node stills.mjs src/v4/reel297/entry.ts TypeCast297 /tmp/s 0,30,60
cd ..
.venv/bin/python tools/flow_check.py reels/297-hinglish-type-cast/film.json [film.mp4]
.venv/bin/python tools/flow_sound.py reels/297-hinglish-type-cast/film.json --out out/v4/297_mix.wav --voice studio/public/vo/297-hinglish-type-cast/vo.wav
tools/flow_render.sh src/v4/reel297/entry.ts TypeCast297 <frames> 297 type-cast-v2-hinglish [draft]
```

**Taken by film A (296), do not use:** faces dela, antonio, newsreader, courier; butter yellow ground; letters of a question that stay and say "Oh no"; the confident one who has the last small word; a thin word turning letter by letter into a fat one; one word in three faces under each other; the name in two rows, two faces. The film is finished: `reels/296-english-type-cast/sheet.jpg`.
A new face: `tools/add_face.py` (its head says how). Faults and wishes: `reels/297-hinglish-type-cast/ENGINE-ISSUES.md` on your branch, read every 20 minutes.

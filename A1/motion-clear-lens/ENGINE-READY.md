# The kit is ready

```bash
cd A1/motion-clear-lens
(cd studio && bun install)
python3 -m venv .venv && .venv/bin/pip install -q numpy scipy pillow opencv-python-headless fonttools brotli uharfbuzz
export REMOTION_BROWSER=$(ls -d /opt/pw-browsers/chromium-*/chrome-linux*/chrome 2>/dev/null | head -1)
.venv/bin/python tools/new_reel.py --from clear-lens --id <NN>-hinglish-clear-lens --comp <Comp>
cd studio
bun ../tools/lens_check.ts src/v4/reel<NN>/film.ts                                         # what can be read when; writes reels/<id>/film.json
SCALE=0.5 node stills.mjs src/v4/reel<NN>/entry.ts <Comp> ../out/s 0,30,60
cd ..
.venv/bin/python tools/flow_check.py reels/<id>/film.json [film.mp4]
.venv/bin/python tools/flow_sound.py reels/<id>/film.json --out out/v4/<NN>_mix.wav --voice studio/public/vo/<id>/vo.wav
tools/flow_render.sh src/v4/reel<NN>/entry.ts <Comp> <frames> <NN> <file name> draft       # without draft: final, two copies
# a face of your own (a sans, please; the lead film has the serif):
.venv/bin/python tools/type_outlines.py studio/public/fonts/lens-<Name>.woff2 --wght 400 700 --out studio/src/v4/kits/clear-lens/<name>.json
#   then in film.ts: import face from "../kits/clear-lens/<name>.json"; addFace("<name>", face);  look.face "<name>"
```

Everything in ENGINE-PLAN.md works as written there. Read `studio/src/v4/starter-clear-lens/film.ts` (every part once) and the types at the top of `kits/clear-lens/film.ts`. New since the plan:

- `on: "blue pot@540,800"`: the "blue pot" nearest to that point of the page. `on: "?"`: a single sign.
- a `camera` with `through: "a"` takes over page, paper and size of what lens a showed, without a visible join, when the lens has grown to `size: "frame"`.
- `slide` on a block lines its rows up under one word; `dim` with `but` pales all except one word, `only: "page"` leaves the lens alone.
- a lens with `from: "a"` begins as a copy of a: one lens parts into two.
- a page may hold blocks of any size: 300 px words and 22 px lines side by side.
- `words: [{ on, only: "lens" }]`: a colour or line that is seen only through the glass.
- `spoken: ["domain"]` in the film: these texts are said by the voice, 9 frames are enough.
- sounds `set` (glass laid down) and `find` (it stops on a word); the glass sliding on paper is made by itself (`slide: -30`).

Missing something: write it into the kit in general form and name it in `reels/<id>/ENGINE-ISSUES.md` on your branch.

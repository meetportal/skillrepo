---
name: motion-marked-word
description: Make a brand film in Remotion in which one marked word stands still while the texts around it are cut.
---

# motion-marked-word (first version, the full one follows)

```bash
cd A1/motion-marked-word        # from the root of the repository
(cd studio && bun install)
python3 -m venv .venv && .venv/bin/pip install -q numpy scipy pillow opencv-python-headless
export REMOTION_BROWSER=$(ls -d /opt/pw-browsers/chromium-*/chrome-linux*/chrome 2>/dev/null | head -1)   # again in every new shell
(cd studio && SCALE=0.6 node stills.mjs src/v4/kits/marked-word/gallery.tsx MarkedWordFaces /tmp/g 0,1)     # every face
.venv/bin/python tools/new_reel.py --from marked-word --id <NN>-english-<slug> --comp <Comp>
cd studio
bun ../tools/marked_check.ts src/v4/reel<NN>/film.ts          # names, values, register, flicker, reading time; writes reels/<id>/film.json and PAGES.md
SCALE=0.5 node stills.mjs src/v4/reel<NN>/entry.ts <Comp> /tmp/s 0,30,60,90
cd ..
.venv/bin/python tools/flow_check.py reels/<id>/film.json [film.mp4] [--scene]
.venv/bin/python tools/flow_sound.py reels/<id>/film.json --out out/v4/<NN>_mix.wav [--voice studio/public/vo/<id>/vo.wav]
tools/flow_render.sh src/v4/reel<NN>/entry.ts <Comp> <frames> <NN> <file name> draft       # then without draft
.venv/bin/python tools/flashes.py out/v4/<NN>_draft.mp4
.venv/bin/python tools/dropouts.py out/v4/<NN>_draft.mp4 out/v4/<NN>_final.mp4
```
A new face: `tools/make_face.py <name> <font.ttf> --axes wght=450 --licence OFL.txt` (needs `pip install fonttools uharfbuzz brotli`).

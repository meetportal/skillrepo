# The kit can be used

```bash
cd A1/motion-soft-orb
(cd studio && bun install)
python3 -m venv .venv && .venv/bin/pip install -q numpy scipy pillow opencv-python-headless
export REMOTION_BROWSER=$(ls -d /opt/pw-browsers/chromium-*/chrome-linux*/chrome 2>/dev/null | head -1)
(cd studio && SCALE=0.35 node stills.mjs src/v4/kits/soft-orb/gallery.tsx SoftOrbGallery /tmp/g $(seq -s, 0 23))      # all parts
.venv/bin/python tools/new_reel.py --from soft-orb --id 325-hinglish-soft-orb --comp SoftOrbHinglish
cd studio && bun ../tools/orb_check.ts src/v4/reel325/film.ts && SCALE=0.5 node stills.mjs src/v4/reel325/entry.ts SoftOrbHinglish /tmp/s 0,30,60,90 && cd ..
.venv/bin/python tools/voice_lines.py reels/<id>/voice-cut.json --out studio/public/vo/<id>          # tracks first into studio/public/vo/<track>/
.venv/bin/python tools/voice_onsets.py studio/public/vo/<id>
.venv/bin/python tools/flow_sound.py reels/<id>/film.json --out out/v4/325_mix.wav --voice studio/public/vo/<id>/vo.wav
tools/flow_render.sh src/v4/reel325/entry.ts SoftOrbHinglish <frames> 325 soft-orb-v2-hinglish draft      # 65 s for 20 s of film; without "draft": final and both copies
.venv/bin/python tools/flow_check.py reels/<id>/film.json out/v4/325_draft.mp4
.venv/bin/python tools/band_check.py out/v4/final/soft-orb-v2-hinglish-drive.mp4
.venv/bin/python tools/color_check.py out/v4/325_final.mp4 out/v4/final/soft-orb-v2-hinglish-drive.mp4
```
Faces: `redhat` (starter), `gabarito`, `mona`. The lead's film takes `gabarito`. Another: `tools/type_outlines.py`, then `addFace`. Sounds made for this skill: `heart felt bloom droop drop`; `...beatSounds(orb)` gives the sounds of a pulse.
On a pale ground: the light tints instead of brightening; `dull` with your own `ash` reads better than low `power`. Names will not change. Wishes and faults: `reels/325-hinglish-soft-orb/ENGINE-ISSUES.md`.

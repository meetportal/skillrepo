# The kit is usable. From the root of the repository:

```bash
cd A1/motion-ink-line
(cd studio && bun install)
python3 -m venv .venv && .venv/bin/pip install -q numpy scipy pillow opencv-python-headless
export REMOTION_BROWSER=$(ls -d /opt/pw-browsers/chromium-*/chrome-linux*/chrome 2>/dev/null | head -1)
(cd studio && SCALE=0.8 node stills.mjs src/v4/kits/ink-line/gallery.ts InkLineGallery /tmp/g 30,118)      # every hand, pen and form
.venv/bin/python tools/new_reel.py --from ink-line --id 263-hinglish-ink-line --comp InkLine263
cd studio && bun ../tools/ink_check.ts src/v4/reel263/film.ts                                                 # FAULT lines must go; writes reels/<id>/film.json
SCALE=0.5 node stills.mjs src/v4/reel263/entry.ts InkLine263 /tmp/s 0,30,60,90 && cd ..
.venv/bin/python tools/flow_check.py reels/<id>/film.json [film.mp4]
.venv/bin/python tools/flow_sound.py reels/<id>/film.json --out out/v4/263_mix.wav --voice studio/public/vo/<id>/vo.wav
tools/flow_render.sh src/v4/reel263/entry.ts InkLine263 <frames> 263 ink-line-v2-hinglish draft               # without "draft": final, two copies
```
Voice: copy the track folder into `studio/public/vo/`, write `reels/<id>/voice-cut.json`, run `tools/voice_lines.py` (help in its head).

A film is only data, see `studio/src/v4/starter-ink-line/film.ts`; all keys with a comment are in `studio/src/v4/kits/ink-line/film.ts` (types `Look`, `Mark`, `Become`, `CamKey`). New since the plan: pen `line` (forms take it by themselves beside a pointed nib), `waver` (0 ruler, 1 hand), curve `even`, `scratch` (level of the pen on paper, made from the line itself, default -26).
Hands: `letter` slanted and looped (film 262), `note` upright without loops, for the brush (film 263), `caps` plain capitals.
Names stay as they are. Forms, morphs and capitals are still being refined; merge this branch now and then.

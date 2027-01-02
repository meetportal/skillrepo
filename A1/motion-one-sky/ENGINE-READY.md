# ENGINE READY: motion-one-sky

Kit `studio/src/v4/kits/one-sky/`, starter `studio/src/v4/starter-one-sky/` (18 s, nearly every part once), check `tools/sky_check.ts`. Names as in `ENGINE-PLAN.md`; the types in `kits/one-sky/film.ts` carry a line of explanation each. `SKILL.md` has the props.

```bash
cd A1/motion-one-sky
(cd studio && bun install)
python3 -m venv .venv && .venv/bin/pip install -q numpy scipy pillow opencv-python-headless
export REMOTION_BROWSER=$(ls -d /opt/pw-browsers/chromium-*/chrome-linux*/chrome 2>/dev/null | head -1)
.venv/bin/python tools/new_reel.py --from one-sky --id 333-hinglish-one-sky --comp OneSkyTwo
cd studio
bun ../tools/sky_check.ts src/v4/reel333/film.ts           # add --hours for the sun's place and the tips of the shadows
SCALE=0.4 node stills.mjs src/v4/reel333/entry.ts OneSkyTwo /tmp/s 0,30,60
cd ..
.venv/bin/python tools/flow_sound.py reels/333-hinglish-one-sky/film.json --out out/v4/333_mix.wav --voice studio/public/vo/333-hinglish-one-sky/vo.wav
tools/flow_render.sh src/v4/reel333/entry.ts OneSkyTwo <frames> 333 one-sky-v2-hinglish draft      # without `draft`: both copies with sound
```

Good to know
- `time` with `curve: "calm"` shares frames out by how much the sky changes: use it for quick days and for a night that passes.
- `keep: [{ at, len, v }]` on a wall is the light that stays on it after dark (your film). Quick days: `night: [{ at: 0, v: 0.5 }]`.
- The sun ahead of the viewer throws shadows towards the lower third. `sun.from` and `sun.to` beyond about 20 degrees lie outside the frame.
- Typefaces in the kit: `redhat` (lead's film), `host` (starter), `brygada` (serif, yours if you like).
- Lead's film: a tall block whose shadow reaches a small one; the day runs back in strips; the name stands on the ground at nine. Please keep away from these.

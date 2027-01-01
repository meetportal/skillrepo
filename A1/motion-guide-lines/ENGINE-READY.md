# Engine ready

The kit, the starter, the check, sound and render run. Names are fixed from here on. Everything is in `SKILL.md` (Commands, then "How the kit thinks").

```bash
git fetch origin && git merge origin/claude/guide-lines
cd A1/motion-guide-lines && (cd studio && bun install)
python3 -m venv .venv && .venv/bin/pip install -q numpy scipy pillow opencv-python-headless
export REMOTION_BROWSER=$(ls -d /opt/pw-browsers/chromium-*/chrome-linux*/chrome | head -1)
.venv/bin/python tools/new_reel.py --from guide-lines --id 301-hinglish-guide-lines --comp GuideLines301
(cd studio && bun ../tools/guide_check.ts src/v4/reel301/film.ts && SCALE=0.5 node stills.mjs src/v4/reel301/entry.ts GuideLines301 /tmp/s 0,60,200)
```
For balls: `contact`, `after`, `tangents`, `along` with `curve: "roll"`, `solid: disc(...)`, `vars`. Film 300 uses League Spartan, stone and ultramarine, an @ of equal circles, a dot left over that ends on an i, and a page swept away.
Missing or wrong: write it into `reels/301-hinglish-guide-lines/ENGINE-ISSUES.md` on your branch, read every 20 minutes.

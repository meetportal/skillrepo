# Engine ready

```bash
cd A1/motion-live-edit
(cd studio && bun install)
python3 -m venv .venv && .venv/bin/pip install -q numpy scipy pillow opencv-python-headless fonttools brotli uharfbuzz
export REMOTION_BROWSER=$(ls -d /opt/pw-browsers/chromium-*/chrome-linux*/chrome | head -1)
.venv/bin/python tools/new_reel.py --from live-edit --id 257-hinglish-live-edit --comp LiveEdit257
cd studio
bun ../tools/edit_check.ts src/v4/reel257/film.ts        # prints the text after every edit, faults, writes reels/<id>/film.json with all key sounds
SCALE=0.3 node stills.mjs src/v4/reel257/entry.ts LiveEdit257 /tmp/s 0,30,60,90
cd ..
.venv/bin/python tools/flow_sound.py reels/<id>/film.json --out out/v4/257_mix.wav --voice studio/public/vo/<id>/vo.wav
tools/flow_render.sh src/v4/reel257/entry.ts LiveEdit257 <frames> 257 live-edit-v2-hinglish draft
```

- Start: `studio/src/v4/starter-live-edit/film.ts`, a whole film in thirty lines of data. All verbs with their fields: type `Act` in `studio/src/v4/kits/live-edit/model.ts`; ENGINE-PLAN.md explains them.
- Works now: type (with `<` and `|`), erase, cut, put, select, open, split, join, drop (a whole line goes), drag, strike, mark, blot, pale, light, tint, clear, keep (`"words|words"` for several), note, add, undo, click, enter, leave; camera to all, words, `#line`, follow a caret; names that look for a free side by themselves.
- Own drawing: `<LiveEdit film={film} under={(q) => ..} over={(q) => ..} front={(q) => ..} />` with `boxOf(film, f, "words")`, `letterAt`, `Letters`.
- Taken by film A: newsreader; shell pink, maroon, vermilion, bottle green; two carets that write from both ends; the wrong window; two lines that become one; the brand written by two carets.
- Please put wishes and faults into `reels/<your id>/ENGINE-ISSUES.md` on your branch; read there every 20 minutes.

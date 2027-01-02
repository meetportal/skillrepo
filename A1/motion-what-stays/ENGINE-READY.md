# The kit is ready

```bash
cd A1/motion-what-stays && (cd studio && bun install)
python3 -m venv .venv && .venv/bin/pip install -q numpy scipy pillow opencv-python-headless
export REMOTION_BROWSER=$(ls -d /opt/pw-browsers/chromium-*/chrome-linux*/chrome 2>/dev/null | head -1)
.venv/bin/python tools/new_reel.py --from what-stays --id 307-hinglish-what-stays --comp SachYehHai
cd studio
bun ../tools/find_hidden.ts text.txt "a hidden sentence" --letters "mailinfra.co"     # first of all: does the text hold it?
bun ../tools/stays_check.ts src/v4/reel307/film.ts                                      # what can be read when; writes reels/<id>/film.json
SCALE=0.35 node stills.mjs src/v4/reel307/entry.ts SachYehHai /tmp/s 0,30,60
cd ..
.venv/bin/python tools/flow_sound.py reels/<id>/film.json --out out/v4/307_mix.wav --voice studio/public/vo/<id>/vo.wav
tools/flow_render.sh src/v4/reel307/entry.ts SachYehHai <frames> 307 what-stays-v2-hinglish draft
.venv/bin/python tools/flow_check.py reels/<id>/film.json out/v4/307_draft.mp4
```
All acts of `ENGINE-PLAN.md` work. More than planned:
- timing props for cover, open, swap: `over` (all bars start within so many frames), `beats: [frame, ...]` one a bar (for the voice), `hand: "hand"`.
- `ground`: after a finished `join` the field is the new ground: `{ do: "ground", at, paper: "<bar colour>", ink, bar, on, keep: ["read whose gathered words stay"] }`.
- `move`: a text slides `dx, dy`. Texts: `hidden: true` comes by `pass` or under `cover`; `covered: true` starts under its bars.
- A read of another text: `"offer: words of it"`.
- In `gather`, `lines` are the open words in order; `"mail+in+fra"` joins without a space; `size: "fit", width: 920` makes every line as wide as the column; `shut: true` closes the bar where a word left.
- A stop that is not written stays covered. If the word after it is open, write it (`wine,`), or a thin bar looks like a caret.
- Faces: archivo besley caslon gantari martian onest piazzolla robotoserif sofia (`caslon` is taken by film A). One more: `tools/make_face.py <name> <font.ttf> --axes wght=500 --licence OFL.txt` (needs `pip install fonttools uharfbuzz brotli`).
- Every bar makes its own sound (`bars: -27`, notes from `scale`). Add only the big events in `sounds`.

What is missing: write it into the kit as a general act and name it in `reels/<id>/ENGINE-ISSUES.md`.

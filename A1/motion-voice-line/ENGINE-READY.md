# Engine ready

First kit, everything named in ENGINE-PLAN.md works. Names will stay. Read the comments in `studio/src/v4/kits/voice-line/film.ts` (all values, one line each) and `forms.ts`; copy from `studio/src/v4/starter-voice-line/film.ts`.

```bash
cd A1/motion-voice-line
(cd studio && bun install)
python3 -m venv .venv && .venv/bin/pip install -q numpy scipy pillow opencv-python-headless fonttools brotli uharfbuzz
export REMOTION_BROWSER=$(ls -d /opt/pw-browsers/chromium-*/chrome-linux*/chrome 2>/dev/null | head -1)
(cd studio && SCALE=1.2 node stills.mjs src/v4/kits/voice-line/gallery.ts VoiceLineGallery /tmp/g 26,45,64,100)     # every part
.venv/bin/python tools/new_reel.py --from voice-line --id 277-hinglish-voice-line --comp BolaTha
.venv/bin/python tools/voice_lines.py reels/<id>/voice-cut.json --out studio/public/vo/<id>       # source tracks go to studio/public/vo/<track>/
.venv/bin/python tools/voice_data.py studio/public/vo/<id> --who 0,1=a 2,3,4=b                    # line numbers of the cut; writes voice.json and prints word starts in frames
cd studio && bun ../tools/line_check.ts src/v4/reel277/film.ts                                    # faults, reading table, writes reels/<id>/film.json
SCALE=0.5 node stills.mjs src/v4/reel277/entry.ts BolaTha /tmp/s 0,30,60 ; cd ..
.venv/bin/python tools/flow_check.py reels/<id>/film.json [film.mp4]
.venv/bin/python tools/flow_sound.py reels/<id>/film.json --out out/v4/277_mix.wav --voice studio/public/vo/<id>/vo.wav
tools/flow_render.sh src/v4/reel277/entry.ts BolaTha <frames> 277 voice-line-v2-hinglish [draft|encode]
```

- In `film.ts` import `../../../public/vo/<id>/voice.json` in place of `./voice.json` (delete that file), and take frames with `heard(voice, "word")`.
- Two voices: two entries in `lines`, `who: "a"` and `who: "b"`, one colour each. `gives: [{ to: "a", px: 200 }]` bends one away while the other speaks, `phase: 0.5` braids two lines on the same form, equal last keys make them one.
- Sounds for the line: `wire`, `settle` (bars close), `swell`, `tick`, `cricket`, `hum`.
- **Taken by film 276:** flat silence with a cricket ripple that is answered at the end, a line that swells and floods the frame at dawn, night blue and apricot, Familjen Grotesk. Use `bricolage` or `schibsted`, or bring your own face, and a light or strong ground.
- Problems and wishes: `reels/277-hinglish-voice-line/ENGINE-ISSUES.md` on your branch; it is read every 20 minutes.

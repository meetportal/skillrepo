# voice-notes: engine ready

Film A is being made with exactly these parts. Merge `claude/voice-notes`.

```bash
tools/vnote.sh setup                     # once: python env in /opt/vnote-env, scans, fonts
tools/vnote.sh new <id>                  # starter: film.json, takes.json, voice cut
tools/vnote.sh check <id>                # until "no problems"
tools/vnote.sh look <id> [views]         # 10 to 15 s a view, then out/vnote/<id>/look.jpg with three moments of every shot
tools/vnote.sh plates <id> "" good       # all views; goes on where it stopped; "a,b" for some
tools/vnote.sh stills <id> 0,45,90       # full size
tools/vnote.sh film <id>                 # all cores, resumable
tools/vnote.sh fresh <id> 120-200        # forget frames
tools/vnote.sh finish <id> <name>        # sound, two copies, reports
```

**Measured** (4 cores): good plate 1188x2112, 20 light layers, 40 samples about 160 s; developer 1.5 to 3 s a frame and core. 27 plates and 869 frames: about 90 minutes.

**Film file**: see `reels/200-hinglish-voice-notes/film.json`, it uses nearly everything. New against the plan:
- `says`: `enter` wave, grow, set; `leave` off, cut, wave, drop (tubes fall and lie), sleep (sink and dim gently, `leave_secs` spreads it, `leave_order` left, right, centre, random); `turn` {at, color}; `bites` [{at, x, y, r}] eats round pieces, the crumbs fall; `scatter` + `eye` the word that only stands from one place; `lie: 90` flat on the table; `picture` envelope, tick, cross, up, heart or your own png in `reels/<id>/pictures`; `only: [views]`. Give a word 7 to 10 columns per letter: every letter gets whole tubes and a dark gap. Two lines are two says.
- `lanes` waveform along a path; `rods` a drawn line of light.
- views: `path` (one or more places), `keys` = number of plates (1 for a small move, 2 to 3 for a push, one per 20 cm for a flight), `ap` aperture in mm, `hide`, `phones`, `props` for that view only.
- `light` by group, `how` fade, snap, fail. Unknown groups are ignored; every group starts at 1.
- `reels/<id>/place.py` `build(T, spec)`: set `T.sky = {"hdri", "strength", "tint", "rot"}`, `T.table`; material of a table that mirrors: `T.mirrors(material)`; shining image: `T.picture(name, path, power, group)`.
- `reels/<id>/layer.py` `draw(im, t, cam, buf)` returns the linear picture before lens blur, glow and grain; `buf`: `Z` (depth along the axis), `coat`, `tubes`, `spec`, `shot`, `view`, `size`. `cam.project(P)` gives pixels and depth, `cam.pos`, `cam.R` (right, down, forward), `cam.f`.
- `sound`: `{"place": "street" | "rain" | "quiet"}`.

**Limits**: tubes light the set through at most ten cells per view, without moving shadows; mirror only on z = 0; phones are drawn on their glass, the light of the screen is one lamp. A changed `vnote_places.py` or `place.py` makes all plates old: add `--loose` to `vnote_plates.py` to keep them.

# gps-reroute: engine ready (first version, works from end to end)

```
tools/drive.sh setup                    # system and python parts, scans, vehicle models (dashboard plates come later; `setup nodash` skips them)
tools/drive.sh new 221-english-gps-reroute   # starter film.json and place.py: a city ride and an own country road
tools/drive.sh check <id> --words       # plan against the rules, and where every announced word stands in px
tools/drive.sh still <id> 0,45,90 --passes 8  # look; 8 passes are enough to judge
tools/drive.sh film <id> [shot names]   # frames one by one, goes on after a stop; `--redo` renders again
tools/drive.sh finish <id> <name>       # sound, loudness, two copies, qa, flashes
tools/drive_voice.py reels/<id>/voice.json   # cut a voice from recorded lines, with words.json and takes.json
```

Measured on four cores with 16 passes and a quiet machine: about 5 to 8 s per frame in the city, 4 to 6 in the hills. Start: 5 to 10 s per place.

- Read `reels/220-english-gps-reroute/film.json` and `place.py`: they use nearly everything (rain, spray, mail that bursts, doors, curl, map, light that changes inside a shot, boards that turn over, home, hall).
- Own place: `build(W)` in `reels/<id>/place.py`, shots with `"place": "own"`; `build_city` or `build_hills` change a built-in place; any `build_<name>` makes a place of that name. `W.height` is the land; make it calm near roads.
- Looks: `night-rain`, `night-red`, `blue-hour`, `dawn-hills`, `day-clear`, `dusk`; change them in `looks` with `base`. `"look": [[0, "a"], [1.5, "b"]]` turns one into the other. `sun_az` counts from +y to the right.
- Models: van (with load, doors), mini, car, house (garage), lamp, signal, gantry, fir, tree, bush, post, rail, bin, hydrant, bench, barrier, parcel, sack.
- Dashboard view: `"dash": {...}` in a shot, see SKILL.md when it is there. Plan it as optional.
- Limits: `tools/drive_places.py` has straight city streets only, own roads bend freely; wet reflections only on flat ground at height 0; vehicles do not collide.

Changes in the engine keep film files working. Faults and wishes: `reels/221-english-gps-reroute/ENGINE-ISSUES.md` on your branch.

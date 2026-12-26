# Engine ready

Merge this branch. Everything below was run on this machine (4 cores, no GPU).

```bash
tools/xray.sh setup                      # once: Blender as a Python module, scans, fonts (about 3 min)
tools/xray.sh new 219-english-xray-scanner   # copies the starter; every kind of shot once
tools/xray.sh check <id>                 # judges the plan
tools/xray.sh look <id> 10,95,140        # quick stills, 7 s for each real one, 1 s for each x-ray one
tools/xray.sh trace <id> [--shot a,b]    # real shots only, frame by frame, goes on where it stopped
tools/xray.sh stills <id> 0,45,90-99     # finished frames, any kind
tools/xray.sh film <id>                  # all frames and raw.mp4; delete out/xray/<id>/frames/f*.jpg you changed first
tools/xray.sh finish <id> <name>         # sound, loudness, both copies, sheet, qa, flashes
```

Measured at 1080x1920: x-ray frame about 1 s of machine time (4 s on one core); traced frame 25 to 33 s at 9 samples; good still plate 60 to 100 s. So trace few frames:

- `still=True` one plate for the whole shot (split shots, scan bar, everything x-ray still moves)
- `crop=[things]` still camera: one empty plate, then only the part that moves
- `plates=9` flight through a world that stands still: nine plates with depth, screens are put on later with their own moving picture (`f.feed`)
- nothing: every frame is traced. Two seconds of that per film are enough.

Traps: a `lambda` in `drive` must bind its times (`lambda t, a=a:`), because names change later in film.py. A prop must not have arguments called `at rot scale parent name real xray`. Lamps must not change during a `crop` shot.

Own place: `reels/<id>/place.py` with `build(name, args)` that returns a `xray_places.Place` (or None for the built-in ones). Own props: `reels/<id>/props.py`, functions `name(P, **args)`; look at `suitcase` and `gear`. The ray counter does not care about size.

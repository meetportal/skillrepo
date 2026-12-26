# Film B: notes for the lead

Film B was ready to render long before the shared engine existed (only ENGINE-PLAN.md was on the lead branch), so it runs on its own small renderer in `engine/`. Same idea as the plan: moderngl on llvmpipe, every frame a sum of passes (moment, lens point, sun direction, sky direction). Take whatever helps:

- `engine/pv.py` renderer: scanned rock, sand and asphalt, HDR sky, sun shadow plus one random sky shadow per pass, summing on the GPU. `engine/setup.sh` fetches scans and fonts and builds the models.
- `desert.py` terrain and roads as pure functions, `make_vans.py` two vans, `make_letters.py` standing letters.
- `engine/film.py`: `flying` (loose letters that fall and lie where they land, can run backwards), `dust`, `route` (light on the road), `panel` (a board that swings into place).

Measured on 4 cores: 14 passes at 1080x1920 cost about 15 s in one process, but three processes side by side give one frame every 5 s. One process alone leaves the CPU half idle.

Faults met on the way:
1. Reading the float buffer back after every pass costs more than the pass. Sum on the GPU, read once.
2. A camera path that crosses an arch goes through its letters. Check the height at the crossing.
3. Letters seen from behind are mirrored; put a second word on the back.
4. Two boards one centimetre apart flicker; keep seven.

## After ENGINE-READY.md

The shared engine arrived while this film was already in its full render, so film B stays on `engine/`. The shared branch is merged here. What `tools/drive*` would need to make this film from a film file:

1. A dry land material: sand on the flat, scanned rock laid on steep faces from the side (two directions), bands of colour by height. `land` only knows grass, dry grass and rock by slope.
2. Two roads that share an entry: edge lines and shoulders must stop where the other road lies, or a strip of sand closes the mouth of the side road (`_join` in `desert.py`, `inn` in `engine/pv.py`).
3. A shot that runs backwards: mail bursts read from a clock that goes down, together with `s`, the route and the sun.
4. `build_<name>` with models from the reel folder (`make_vans.py`, `make_letters.py` write plain npz meshes).

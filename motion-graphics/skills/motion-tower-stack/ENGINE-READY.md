# Engine ready

Start signal for the final renders of reels 180, 181 and 182. Merge this branch (`claude/tower-stack`) into yours, then `tools/tower.sh setup`. `SKILL.md` has every key; this file has state, times and limits. It wins over `ENGINE-PLAN.md`.

**The solver changed after the first version** (stiff contacts, found by reel 180; sleeping towers stay asleep; blocks a little less tidy; a rolling ball counts as movement). Solve your takes again and look at them before rendering. From this commit on the solver stays as it is: same plan, same seed, same fall on every machine.

## Works (rendered and looked at)

| Feature | State |
|---|---|
| Solver, `drop` `knock` `pull` `set` `lower` `bump`, takes from takes, seeds, `wish` | works; `check` reports overlaps over 0.05 u |
| Letters after the fall | works: SPAM from a straight hit, from a rolling ball, on three sets; INBOX from the same blocks |
| Blocks `natural`, `painted`, `lacquer`, all shapes, own shapes (`mesh`), prints | works; own shapes only tested by their film |
| Places `nursery-morning`, `veranda-tiles`, `table-night` | work, front, sides and from above |
| Camera paths, `push`, `hand`, `shake`, `follow`, focus | works; `follow` and focus pulls tested least |
| Light steps on cuts, slow changes, `dawn` | works |
| Frames steadied along their motion, grade, grain | works |
| Sound from contacts, hush, voice priority, two copies | works, **measured only, never heard** |

## Commands

```bash
tools/tower.sh sim <id> [take]
tools/tower.sh check <id>
tools/tower.sh look <id> 0,3.5,7.2
tools/tower.sh draft <id>
tools/tower.sh stills <id> 0,3.5
tools/tower.sh film <id>            # detached: setsid nohup tools/tower.sh film <id> > film.log 2>&1 &
tools/tower.sh finish <id> <name>
```

## Minutes on four cores, nothing else running

| Step | Time |
|---|---|
| `sim`, 100 seeds of 30 blocks | about 1 minute |
| `look`, one still | 5 to 7 s |
| `draft`, moving with sound | 20 to 25 s per second of film: about 10 minutes for 26 s |
| final frame, 6 samples (default) | 18 to 20 s with the built-in places; measure your own `place.py` with `stills` |
| film of 780 frames | about 4 to 4.5 hours |
| `finish` | about 13 minutes for 26 s of film |

Six samples and 64 differ by less than one step in 255 on average; `"samples": 8` in film.json costs a third more and is hardly seen.

## Limits

- Letters painted automatically stand on cubes, one per letter: about 135 px high for four letters, 110 px for five.
- A sound tower does not fall from a block on its middle. Weak foot, hit off centre, `density` 1.5 to 3.
- Dust, motes, strings, hands: not there.
- `film` keeps frames that exist. After a change of plan delete `out/tower/<id>/frames` (or the frames it touches).
- Never switch `use_persistent_data` on: with motion blur single blocks flash black in some frames. `film` prints a line for every frame with a dead black patch; render those again.

## Before you press `film`

1. `sim`, `check` until no problems you cannot defend, `look` at every shot, `draft` watched once.
2. Two or three `stills` at final quality: hook, verdict, offer. Letters lit evenly, no shadow across a key word.
3. `git pull` this branch once more and read the notes below.

## Notes after this file

- **23:45 UTC. Pull this before you press `film`, do not pull while a render is running** (the camera would jump at the join). The proof shot is done: 150 frames, no flash, no dead patch, nothing clipped, every flat area steady from frame to frame. A critic who saw only the clip found: the camera shake rattled at full speed inside slow motion. Fixed: one tremble per strong hit, slowed with the clock, default 0.4. The solver, the falls and the letters are untouched.
- Exposure time is now 0.4 of a frame (was 0.5), `"shutter"` in film.json; collapses are crisper.
- Clock: slow down about 0.4 s **before** the hit and keep that speed through it; if the speed drops on the hit itself, the heavy block seems to stop like foam. Look at your own `clock` for this.
- `finish` measured: about 13 minutes for a film of 26 s. `tools/tower.sh clip <id> 45-194` gives any finished stretch with its sound.
- Sound against a real voice (the one of reel 180): the least favourable word stays 8 dB over the knocks. A hush in which somebody speaks is reported.
- **00:45 UTC (26 December).** Second proof shot with the slow tremble, the shorter exposure and the clock that slows before the hit: 150 frames, no flash, no dead patch. No open issue in your `ENGINE-ISSUES.md` files. The watch ends here; the engine stays as it is.

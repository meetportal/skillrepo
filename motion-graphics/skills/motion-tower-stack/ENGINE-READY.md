# Engine ready

Start signal for the final renders of reels 180, 181 and 182. Merge this branch (`claude/tower-stack`) into yours, then `tools/tower.sh setup`. `SKILL.md` has every key; this file has state, times and limits. It wins over `ENGINE-PLAN.md`.

**The solver changed after the first version** (stiff contacts, found by reel 180; a rolling ball counts as movement). Solve your takes again and look at them before rendering. From this commit on the solver stays as it is: same plan, same seed, same fall on every machine.

## Works (rendered and looked at)

| Feature | State |
|---|---|
| Solver, `drop` `knock` `pull` `set` `lower` `bump`, takes from takes, seeds, `wish` | works; deepest overlap of two blocks in the proof shot under 0.05 u |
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
| final frame, 6 samples (default) | @@ s |
| film of 780 frames | @@ hours |
| `finish` | @@ |

Six samples and 64 differ by less than one step in 255 on average; `"samples": 8` in film.json costs a third more and is hardly seen.

## Limits

- Letters painted automatically stand on cubes, one per letter: about 135 px high for four letters, 110 px for five.
- A sound tower does not fall from a block on its middle. Weak foot, hit off centre, `density` 1.5 to 3.
- Dust, motes, strings, hands: not there.
- `film` keeps frames that exist. After a change of plan delete `out/tower/<id>/frames` (or the frames it touches).

# Slot machine engine: ready

Read `SKILL.md` for everything; `reels/212-hinglish-slot-machine/film.json` is a full example that runs.

```bash
tools/slot.sh setup
tools/slot.sh voice <id>; tools/slot.sh check <id>
tools/slot.sh look <id> 0,3 10,180      # half size, about 20 s a picture
tools/slot.sh plates <id> "" good       # resumable, all shots or 3,4
tools/slot.sh stills <id> 0,180
tools/slot.sh film <id>; tools/slot.sh finish <id> <name>
```

Changed since the plan: cabinet 0.92 wide, 1.98 high; marquee z 1.74, drums 1.42, pay glass 1.13, deck 0.98, coin plate 0.84, tray 0.58, door art 0.29. Valves (z 1.03) and gauge (z 0.30) stand inside. Two machines in one film: `machines`, `variant`. Your own room: `reels/<id>/place.py`, example at the top of `tools/slot_places.py`.

Limits: see the end of `SKILL.md`. Camera and moving parts together cost a fully traced frame each, plan them last and short. Choose other colours (`machine.colors`, `trim`), another room and another signature than film A (there: the red machine bursts around its glowing shaft and a green one locks together).

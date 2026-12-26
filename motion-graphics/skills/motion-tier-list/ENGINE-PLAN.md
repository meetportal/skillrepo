# Engine plan: the judging machine

State of the design, for film B. `ENGINE-READY.md` replaces it when the tools work.

## The look

A real machine, about four metres tall: six bays one above the other, S on top, F at the bottom. Each bay has a big lit letter on the left and a steel trapdoor as its floor on the right. A thing to be judged is put on the top door. The doors open one after the other and it falls until a door holds: that tier is the verdict, no word needed. F is a pit with a ram that crushes. What deserves S rises through the same shaft and the doors bolt shut under it. The offer comes down as heavy enamel plates in front of the bays.

Trap list of the old versions (r40, r86): flat cards on a dark board; every item is the same card with another drawing; a cartoon hand; caption pills that repeat the voice; bad and good cards look alike; the board is the same view for 40 s; no world behind it; the ending is a text list on black.

## How it is built (about 7 s of machine time per final frame)

| Kind of frame | How | Cost on 4 cores |
|---|---|---|
| nothing moves but light and camera breath | one plate per view: every lamp its own layer, depth | free |
| something moves, camera on a tripod | only the rectangle around it is path traced with its true shadow, laid over the plate | 2 to 7 s |
| real camera move (`"trace": true`) | full traced frames | about 20 s, so at most 150 frames a film |

A developer step mixes lamps, moves the plate by its depth (small push-ins with true parallax), then bloom, film curve, grain. Lamps, exposure and grade can change without a new plate **except** while something moves.

## Units and names

Metres. Shaft centre x 0, front looks to minus y, floor of F at z 0. Tier pitch 0.6: F 0, D 0.6, C 1.2, B 1.8, A 2.4, S 3.0. Inside width of a bay 1.5: letter column x -0.75 to -0.25, trapdoor x -0.2 to 0.72. Things at most 0.6 wide and 0.42 high.

## Film file `reels/<id>/film.json`

```json
{"duration": 28.9, "vo_at": 0.0,
 "place": {"base": "brick-hall"}, "machine": {"paint": [0.02,0.09,0.09], "letters": {"S": [1,0.62,0.12]}},
 "items": {"subject": {"kind": "envelope", "text": "QUICK QUESTION"}, "domain": {"kind": "mailbox", "text": "MAIN DOMAIN", "colour": "blue", "stuffed": true}},
 "play": [{"do": "put", "item": "subject", "tier": "S", "at": 0},
          {"do": "drop", "item": "subject", "to": "C", "land": {"word": 8}},
          {"do": "crush", "item": "domain", "at": 11.2},
          {"do": "rise", "items": ["a","b","c"], "to": "S", "land": {"word": 40}},
          {"do": "plate", "tier": "S", "text": "START FREE", "land": {"word": 50}}],
 "light": [{"at": 0, "set": {"key": 1, "red": 0}}],
 "views": {"wide": {"at": [0, 1.7], "across": 2.4, "az": -12, "el": 4, "lens": 35, "f": 4}},
 "shots": [{"from": 0, "view": "wide", "push": 0.05}, {"from": 9.8, "view": "fall", "trace": true}]}
```

Times are seconds or `{"word": i}`, `{"word": i, "end": true}`, `{"line": n}`, each with `"plus"`.

## Film B may rely on

- the machine, its proportions, the names of the tiers, `put drop crush rise plate`, light groups, views with `at across az el lens f`, `path` with `trace`
- other paint, letter colours, other place: `reels/<id>/place.py` with `build(scene_tools)`; plain `bpy` is allowed
- own things: `reels/<id>/items.py`, `def <kind>(name, spec)` returns one Blender object with its foot at the origin, metres
- `tools/tier_voice.py <id>`: cuts a voice from `reels/<id>/voice.json` (works now; see `reels/210-english-tier-list/voice.json`)
- commands `tools/tier.sh setup | check | look | draft | stills | film | finish`

## May not come

People, cloth, liquid, a hand; doors that break; light layers while things move; more than about 40 loose letters in the pit.

## Film A uses

Brick hall at dusk, petrol green machine with brass, blue main mailbox crushed in a red pit, three small mailboxes rising to a golden S. Film B should take another place, another light and another signature moment (for example a thing that holds on a door, then drops one more; two things in one shaft; the ram that stops a finger above it).

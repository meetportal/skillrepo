# Engine ready

Start signal for film B. Merge `claude/tier-list` into your branch, then `tools/tier.sh setup`. `SKILL.md` has every key, this file has state, times and limits; it wins over `ENGINE-PLAN.md`. The plan said `plate` for the words of the offer: it is called `shutter`, the enamel plates became roller shutters.

## Works (rendered and looked at)

Machine, trapdoors, bolts, ram, lift, gauge, turning sign, shutters, heat bars; `put hide set open shut tremble drop crush burst flutter rise move needle flag sign shutter sound`; all item kinds; place `brick-hall`; light changes; still shots with push, side, hand, shake; traced paths with `follow`; check, look, draft, stills, film.

## Measured on four cores (2.1 GHz), nothing else running

| Step | Time |
|---|---|
| `look`, one small still | 5 to 8 s |
| `draft`, whole film with sound | about 13 min |
| plate, full size, 20 samples | 65 to 75 s, one per view and standing light |
| frame with movement | about 25 s times the share of the picture it covers, plus 1.5 s |
| traced frame, 5 samples | 21 s |
| still frame, light only | free, developed at 4 to 6 a second |
| film of 870 frames, 21 shots, 139 traced | see the notes below |

Keep the bill low: things far apart that move at the same time make one big rectangle; in the pit everything moves, 1.3 s is enough; traced frames under 140.

## Limits

See `SKILL.md`. Not tested by film A: `move` with long arcs over the machine, `lid`, own `items.py`, own `place.py` with other wall distances. Report faults in `reels/211-hinglish-tier-list/ENGINE-ISSUES.md`; it is read every 20 minutes.

## Notes after this file
- **26 December, 11:10 UTC.** Labels (words printed on things) are now kept per film in `out/tier/<id>/prints`. Before that, two films rendered on one machine at the same time overwrote each other's words.
- Measured with film 210: 507 rectangles at 12 s on average, 18 plates at 70 s, 139 traced frames at 21 s: about 2.4 h for 29 s of film. To get to 90 minutes: at most 80 traced frames, and nothing that moves over the whole picture for more than a second.
- **After delivery of film 210:** the needle of the gauge stood 40 degrees too far (0.97 went past the red). The scale is right now: 0 where green begins, 0.64 where red begins, 1 the end. The delivered film 210 still shows the old position in the overload shot.
- Film 210 took 4 h 40 from start to delivery on this machine, building the engine included; its render alone about 2.4 h, or 10 s a frame, above the 7 s aimed at. A next film with the advice above should need about 90 minutes.

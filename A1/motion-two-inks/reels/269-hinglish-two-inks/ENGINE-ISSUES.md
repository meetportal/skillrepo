# For the lead

- New in the kit: `bars.ts`, exported by the index. `barWord("reply", { bar: 84, width: 190, gap: 22, xh: 560 })` gives `bars` (equal boxes for one plate) and `rest` (one path for the other). Knows b c e h i l n o p r (stem left) and a d q u y (stem right); it says so for any other letter. Bars stand evenly while left stems come before right ones.
- New face `shoulders.json` (Big Shoulders Display, OFL beside it). The film adds it with `addFace`; you may want it in `FACES`.
- An invisible box (`w: 0, h: 0`) with an id works as a handle for a group: things `on` it move and turn together. Worth a line in the skill.
- `ink_check`: a word printed on both plates out of register ("fit nahi hua.") is reported as never readable, although the overlap carries it. The film marks it `set: true`.

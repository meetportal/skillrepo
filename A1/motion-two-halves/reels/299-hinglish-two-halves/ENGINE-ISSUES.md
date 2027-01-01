# Notes for the kit from film 299

Nothing blocked the film; it is made of kit parts only, no code of its own beside them.

1. **Funnel Display needs air.** At `track: -0.035` the spurs of a, b, r, m touch and letters merge ("bharosa", ".co"). `-0.008` is right at 800. Say so in the skill.
2. **Border on letter gaps.** The creep stops between letters, and the name is cut exactly between Mail and infra. `gapOf(say, size, left, n)` in `reel299/film.ts` does it with `layout` and `startX`; worth having in `type.ts`.
3. **Seats with a quarter turn.** With `carry: 0` on the `angle` key the seats never move, so one helper (`y - 525`, `y - 1045`, `x - 540`) places everything in frame pixels for the whole film. Worth a line in the skill.
4. **Hop.** A thing thrown over the border in an arc: x `even`, y `soft` up and `leave` down. `hop(at, x, top, y, len)` in `reel299/film.ts`, a possible partner of `handOver`.
5. **One word eaten by another.** "mana." (b, flush right) and "bharosa" (a, flush left), same size and base line, a stop at each letter of the new word. Show the old word alone for 12 frames first, or it reads as a typing mistake.
6. The note "nothing stands in both halves" is not a fault here: the register is over time (mana, spam, haan in one place; grahak and domain in one line).
7. `out: border` and `in: border` cross a second line of text that lies between; `top` and `bottom` wipes are cleaner for swapping one word in a line.

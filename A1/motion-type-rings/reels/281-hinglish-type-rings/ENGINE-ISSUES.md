# Engine notes from film 281 (kit works, nothing blocks)

New in the kit, general form, ready to harvest:
- **Item `keep`**: `{ say: "reply", color: "accent", keep: 648 }`: from this frame on a word has its own colour everywhere on the ring, not only at the reading place; before it the word looks like all the others, so nothing is given away.
- **Smear**: up to 56 copies instead of 26; large words that run fast showed steps.

Worth a helper or a line in SKILL.md:
- **A wheel as a body.** A disc, a ring and a small disc that carries a word get the same `pos` and turn by `distance / radius * 180 / pi` with the same curve: it rolls on a floor. One wheel shoves another.
- **Words that grow and shrink**: lay them on a disc of the ground's own colour (`with: "core"`, `grow`) and change its `r`.
- **Several short rings on one radius** (three domains, seven days, each with its own size): `ring_check` reports each pair as "lie over each other" although their angles differ. It should compare angles too.
- `ring_check` measures the contrast of screen words against `grounds` only; a floor drawn with `under` is not known to it. A field `on: "<hex>"` for the ground of a word would help (as in motion-one-sheet).
- A brake with a short `len` and a long way speeds up first: the NOTE is right, start angle chosen with a `cut` turn at frame 0 solves it.

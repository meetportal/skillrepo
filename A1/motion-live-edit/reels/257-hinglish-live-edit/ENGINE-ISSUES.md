# From film B, for the kit

New parts, general, already in the kit on this branch:
- `film.hours: [{ at, len, from, ground, ink, pale, mark, sel, cast }]`: another set of flat colours comes in behind one straight edge; letters change where it crosses them. `edit_check` tests the contrast of every hour.
- `cast.x.ghost: true`: writes and puts without caret or name (a machine, a result).
- `look.sel`: own colour of the selection. A tint of a dark orange on a pale blue is mud.
- typeface `bricolage`.

Faults and wishes:
- `open` while the same person still types elsewhere takes the caret away: the last letters land in the new line. Should be a clear error.
- A caret that stood in an empty line stays in front of what somebody else `put`s there; one needs `enter` with `line` after it. Perhaps a caret at the end of a line should stay at its end.
- `cut` of all words of a line of several rows leaves its line breaks; use `drop`.
- The person has a colour in the `dry` letters even when `ghost`; wanted, please keep.
- `lettersAt`: a deleted letter stood one whole frame under the first letter typed over it. Changed on this branch: it is half gone on the frame of the key.

Second round, changed in the kit on this branch, please take over:
- `cast.x.dry`: own drying time per person, `Infinity` keeps the colour (results stay coral, the plan is ink).
- A caret at the end of a line stands 0.045 of the size after the last sign; before it touched every full stop.
- Letters behind a writing caret step aside 1.5 frames before the new letter and in 3.5 frames. Before, "alag" typed in front of "domain" ran into it.

Third round, changed in the kit on this branch:
- `crisp: true` on `drop` and `cut`: gone on the frame instead of fading. For text a person removes; what leaves by itself should fade.
- A selection grows letter by letter; its edge no longer cuts through a letter.

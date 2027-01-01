# For the kit, from film 287

Changed inside the kit on this branch, in general form:
- `press`: `{ at, press: ["O", "K"], until, deep }`. Tiles go down into the ground and come up again. Sound `key` on its frame. A pressed tile takes its shadow with it (`down` in `index.tsx`); without that a pale ring shows round it.
- A tile that is `out` is now hidden when it has left. Before, it lay just outside the edge and came back into the picture when the camera went back later (out at zoom 2, then zoom 0.8).
- `tools/flow_render.sh`: the small copy came out at 6.79 MB on plain grounds, over the limit of 6.6; the target is 5.75e6 now and gives 6.27 MB.

Good to know, not changed:
- `spell: "_"` in several events, one tile each, takes the same blank again. Name them with `use`.
- The way finder plans against what it knows at that frame: an event that clears the row must lie before the event that fills it, or the tiles wait 20 frames.
- `turn` on a tile outside the picture is a clean way to put its first letter back; it has to lie before the `spell` that uses it.
- A plain line cannot change its size. When the camera goes back from zoom 2 to 1 it becomes the smallest text of the film.

Lessons: one tile that belongs to two words (the O of ERROR and OK) is stronger than any new word. Read upwards as well: MAIL over ALAG, ORDER over MAIL over OTP over EK. Blank tiles said nothing to three critics; letters did.

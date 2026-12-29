# Added to the kit while making 241

- `spread` on `Word` and `Block`: ink runs out of the letters evenly by so many px, past the end of the weight axis, until counters and gaps close. Used with a zoom it turns a block into the next ground.
- `counterOf(row, i, x, y, align)`: the hole of a letter as a loose shape, to live on when its letter is gone (here it shrinks to a full stop). Cover the hole with ink first: a very wide stroke leaves slivers in tight curves.
- `morphPath`: rings drawn in opposite directions turned inside out half way (hole into dot). Fixed.
- `Block touch`: also skips the outer edge check, for blocks that burst their box.
- `PUBLIC_DIR` for `stills.mjs`, `living_probe.mjs` and `flow_render.sh`: a folder holding only `fonts` saves about a minute per call, because the whole of `public` (650 MB of voices) is copied otherwise.
- Wish: `Stop` between two seats as a kit part (`Thread` in `reel241/index.tsx`): one stop leaves a sentence last and is first at the next.
- Wish: a row that keeps the final seat of every letter while the weight comes up (`seat` in `reel241/index.tsx`).
- Never render a film and stills at once: the browser of one of them dies.

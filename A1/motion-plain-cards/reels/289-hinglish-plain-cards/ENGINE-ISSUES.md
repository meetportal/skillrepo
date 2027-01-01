# Notes for the kit from film 289

Added here, in general form:
- `look.line`: colour of the fine line round dark cards. Without it a pile of dark cards melts into one blot.
- Typeface `bricolage` (Bricolage Grotesque 800), licence beside it.

Good patterns to harvest:
- **Out white, back brown.** One card, two sides: it leaves with its front and comes back turned over (`to: { ...place, turn: 180 }` in the same move that brings it in). Says "it came back" without a word.
- **A round card** (`w: 430, hh: 430, r: 215`, no word) is a sun, a point, a coin. With `s` it lands exactly on the full stop of a text: find the loop in `typed(...)`.
- **The pile that leans**: places with a drift of 11 px a card, and 14 frames of `curve: "fall"` with tiny `by: { rot }` before `slump`.
- **A circle that is a card on its other side**: `flip`, and a move of `len: 0` with `w, hh, r` on the frame in which the card stands on its edge. Nobody sees the change; the same card can go back.
- Kit change: a card that shrinks below half size loses its line and its shadow with it, so that it can end as a full stop.
- **Brown pushes badly on brown, white on white**: give the card that is refused the other colour.

Small things:
- `slump` moves the lowest card not at all; if the pile lies on a card that stays, that is right; say so in the skill.
- `wy` is shared by front and back. A card whose two sides need different places needs a move of `len: 0` while it is out of the picture or on its edge.
- `flow_check` wants the last movement inside the last twenty frames; that is worth a line.
- Rendering and stills hung once for two minutes with no work done; a time limit with a second try (as in `flow_render.sh`) would suit `stills.mjs` too.

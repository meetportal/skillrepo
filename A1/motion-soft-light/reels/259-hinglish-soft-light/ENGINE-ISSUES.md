# From film 259

Changed in the kit on this branch, please take over:
1. `light.ts`, window: the light thrown back by the room now follows the size of the patch (`w * h`). Before, a window closed to a hairline lit the wall as much as an open one, so words outside the patch stayed readable.
2. `light_check.ts`, `cast`: contrast was measured against a wall that still had the full patch on it, so every word of light failed. Now it is measured against the wall without that light.

Good to know: several `window` lights with one `dir` read as one sun through several windows. Key `h` from 14 to full to open them; `eye` up to 14 with `curve: "fall"` bleaches ink words away. Dark `ink` on a pale wall gives 8 to 9 to 1 in the patch; pale raised letters on a lit patch only 2.5 to 1. `moves` carries a `shade` word along with its window.
`flow_check` flags a word that leaves the frame with its light; `loose: true` is the way round.

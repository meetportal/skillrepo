# From film 259

Changed in the kit on this branch, please take over:
1. `light.ts`, window: the light thrown back by the room now follows the size of the patch (`w * h`). Before, a window closed to a hairline lit the wall as much as an open one, so words outside the patch stayed readable.
2. `light_check.ts`, `cast`: contrast was measured against a wall that still had the full patch on it, so every word of light failed. Now it is measured against the wall without that light.
3. New: `within: "<window>"` on an `ink` word (`film.ts` `withinOf`, `render.ts`, `light_check.ts`). The paint is only there where that window light falls: an opening window writes the word, a closing one takes it. Once the window is about 0.87 of the type size high the ends outside are there too. Key `h` 9 to 246 in 13 frames is a good exchange of words.
4. `light_check.ts` counted the box of letters in `hide`; two halves of one word (`Mailinfra` + `.co`) no longer count as lying on each other.

Open: keys that are not in order of time are read wrongly without a warning (`keyed` stops at the first later one). This film sorts its own; the check should say so.
Drive copy: `GRAIN=4` was needed on this pale wall; 2 and 3 left steps in resting pictures.

Good to know: several `window` lights with one `dir` read as one sun through several windows. Key `h` from 14 to full to open them; `eye` up to 14 with `curve: "fall"` bleaches ink words away. Dark `ink` on a pale wall gives 8 to 9 to 1 in the patch; pale raised letters on a lit patch only 2.5 to 1. `moves` carries a `shade` word along with its window.
`flow_check` flags a word that leaves the frame with its light; `loose: true` is the way round.

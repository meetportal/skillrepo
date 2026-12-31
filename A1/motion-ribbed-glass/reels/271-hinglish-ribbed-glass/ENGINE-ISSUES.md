# Issues and additions from film 271

Kit works as described. Changed on this branch, in general form, please take:
1. `render.ts`: `stain` was added up where two panes overlap (a dark band while one pane comes out from behind another). Now only the pane on top colours, as its ribs do.
2. `glass_check.ts`: the safe area was measured on the last readable frame, so a word that leaves together with its sheet was a fault. Now on the last readable frame on which it stands still.

Worth writing into the skill:
- Facets a little wider than half (`a: -1, b: 0.01` and `a: -0.01, b: 1`) keep a word whole outside the pane and give it half of every rib inside: two words that share one pane.
- Four panes of four ribs (288 wide, `still: true`) close up without a seam; then swap them for one full pane.
- A tinted pane (`stain` 0.35) is needed as soon as the pane is an object with edges.
- `breakOf` and lenses: a word larger than the lens is never called whole although the lens reads along it. Judge by eye.

New parts in the kit (`film.ts`, `render.ts`, names known to `glass_check.ts`):
3. Word `through: "<lens>"`: the word exists only inside that lens. The lens finds it, carries it into view and takes it away; no cross-fade between two findings. Example: `{ say: "healthy.", in: 52, out: 110, x: 600, y: 850, size: 140, through: "eye", how: "cut", go: "cut" }`. Put the next finding at least one lens radius away.
4. Word `side: { lens: "<lens>", keep: "left" | "right" }`: only left or right of the middle of that lens. Two words with opposite sides on one place change into each other along the lens; one word alone is uncovered by it. Example: old `side: { lens: "print", keep: "right" }`, new `side: { lens: "print", keep: "left" }`, lens from left to right.
5. `glass_check.ts` does not call two such words overlapping.

Good ending for the skill: pane key `power: 0, light: 0` over a slanted form: the stepped edge becomes one straight line.

6. `side` also takes `by` (px): moves the border away from the middle of the lens. With `by: 112` on the new line and `by: 185` on the old one the lens (r 150) holds only new letters and the two lines never touch.
7. Pane key `stain`: the tint can melt together with the ribs, so that the colours behind come back clean (`power: 0, light: 0, stain: 0`).
Closing panes: four rows (864 by 210) that grow to 1152 by 502.5 on y 206, 708.5, 1211, 1713.5 are one full pane without a seam.
8. `render.ts`: a frame with fast ribs was the mean of at most 6 moments; large edges that move at the same time (a sheet that leaves while the pane turns) then stood as 5 ghosts. Now up to 16 in the final, still 3 in a draft.
9. Findings under a lens: leave at least a lens radius between two `through` words, or a slice of the next one hangs in the rim. Set `in` to the frame the lens starts to move.

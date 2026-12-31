# Issues and additions from film 271

Kit works as described. Changed on this branch, in general form, please take:
1. `render.ts`: `stain` was added up where two panes overlap (a dark band while one pane comes out from behind another). Now only the pane on top colours, as its ribs do.
2. `glass_check.ts`: the safe area was measured on the last readable frame, so a word that leaves together with its sheet was a fault. Now on the last readable frame on which it stands still.

Worth writing into the skill:
- Facets a little wider than half (`a: -1, b: 0.01` and `a: -0.01, b: 1`) keep a word whole outside the pane and give it half of every rib inside: two words that share one pane.
- Four panes of four ribs (288 wide, `still: true`) close up without a seam; then swap them for one full pane.
- A tinted pane (`stain` 0.35) is needed as soon as the pane is an object with edges.
- `breakOf` and lenses: a word larger than the lens is never called whole although the lens reads along it. Judge by eye.

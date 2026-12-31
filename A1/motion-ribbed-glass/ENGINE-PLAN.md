# Engine plan: motion-ribbed-glass

A film is one data file: things at a distance behind glass, panes, a lens, words. The kit computes the optics; nobody draws strips by hand.
Rendered in software on a canvas (no WebGL), linear light, dithered. Fixed names; new ones may be added, these stay.

## Look
Ribs of equal width, 44 to 96 px. Behind them two or three large soft forms and one big word. Every rib is a small lens: it shows a slice that is wider than itself, so neighbours repeat each other. A thing that touches the glass is whole; the further away, the more it is broken. Fine light on each rib edge. Outside the pane everything is perfectly crisp. One round clear lens as second instrument.

## The one number: `far`
`far` (px) = how far the slice of a rib reaches past the rib. 0 touches the glass and is whole. With ribs of 60: 6 trembles, 20 broken but readable, 45 teases, 90 only shapes, 200 only colour.

## Film file (`film.ts`, data only)
```ts
export const film: Film = {
  id, frames, rest_from, face: "familjen",          // three faces will be in the kit; the lead's film uses familjen
  room: [{ at: 0, ground: "#..", ink: "#.." }],      // keys
  forms: [{ name, kind: "disc" | "slab" | "ring" | "bar", keys: [{ at: 0, x, y, r | w, h, rot, soft, far, color, a }], in, out }],
  words: [{ say, in, out, x, y, size, wght, color, align, far: 40, keys: [{ at, far: 0, len: 20 }, { at, x, y, s }], how: "condense" | "cut" | "rise", go, on: "pane name" }],
  panes: [{ name, profile: "flute" | "reed" | "prism", keys: [{ at: 0, x, y, w, h, rib, angle, open, power, light, slip }] , slips: [...] }],
  lenses: [{ name, keys: [{ at, x, y, r, mag }], clears: true }],
  grounds, bed, sounds,                              // as in A1/motion-soft-light
};
```
Keys name only what changes: `{ at, len, curve, ...values }`, curves `hand` (default) `glide` `soft` `sag` `fall` `even` `cut`.

- **Pane**: `x y` middle, `w h` size, `rib` width of a rib, `angle` 0 upright ribs, 90 lying ribs, `open` 0 to 90 degrees like a door about `hinge: "left" | "right"`, `power` 0 clear sheet to 1 ribbed (the ribs melt flat), several panes allowed. Ribs travel with the pane.
- **slip**: the picture in each rib slides down (or up) on its own, one after the other: a word falls apart in strips and can come back.
- **Lens**: true magnification in the middle, bends at the rim; `clears: true` looks through the ribbed pane, so the word is whole inside the lens only.
- **facet** on a word: it is seen only from one side of every rib; two words with opposite facets change into each other when the view moves (lenticular picture).
- **on**: a word printed on the glass itself: crisp, travels with the pane.
- **stemsOf(word)**: the upright strokes of a word as rectangles, so ribs can become letters.

```tsx
export const Film = () => <Glass f={useCurrentFrame()} film={film} />;      // children: an svg layer on top
```

## Tools
`tools/glass_check.ts` (when each word is whole, broken, readable; contrast; safe area; ribs that move too fast or are too thin; sounds), `flow_check.py`, `flow_sound.py`, `flow_render.sh`, `shimmer.py` (flicker at 270 px width), `new_reel.py`, `voice_lines.py`, `voice_onsets.py`: same use as in `A1/motion-soft-light`.

## The lead's film (270), stay away from it
"Let us see": somebody reads the future in a pane. Pale ground, dark green ink, apricot discs as domains; strips that fall for "it all came down"; a reply that stands whole behind an opening pane; ribs that become the stems of the brand name. Face Familjen Grotesk. B: take the darker ground, another face, the examination, the lens as main instrument if you like.

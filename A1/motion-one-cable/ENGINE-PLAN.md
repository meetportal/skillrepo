# motion-one-cable: plan of the kit (film B designs against this)

## Look
Flat ground, large type, one or a few even round cords (36 to 64 px) in strong flat colours. A cord has one short flat shadow and, where it lies over something, a darker edge: no gradients, no gloss. Seen from above ("flat", friction, stays where it is laid) or from the front ("hang", gravity, comes to rest).
**Plug:** a plain barrel with a short sleeve and one pin. **Socket:** a disc with one hole, so a letter with a round counter (o b d p q a e) IS a socket. When the plug goes in, the barrel shortens along its axis and is a round cap that covers the hole, the cord leads away from it. Never two holes in a disc (that is a face).

## Film file (`studio/src/v4/reel<NN>/film.ts`)
```ts
export const film: Film = {
  id, frames, look: { ground, ink, cord, plug, shade, face },
  texts:   [{ id, say, x, y, size, align?: "l"|"c"|"r", ink?, at, out?, in?: "cut"|"slide"|"rise"|"drop", with?: {cord, share}, move?: [...] }],   // y = base line
  sockets: [{ id, x, y, r, kind?: "round"|"square", at? } | { id, text: "spam", letter: 1 }],     // free, or the counter of that letter
  cords:   [{ id, color, width, mode: "flat"|"hang", lay: [[x,y],...], z?, length?, tail: "fixed"|"free"|"feed", plug?: {...}|false, stiff?, grip?,
              head: [ move ], tailMoves?: [ move ] }],
  pulses:  [{ cord, at, len, how: "swell"|"light", color?, from?, to? }],
  camera:  [{ at, len?, v: [x, y, zoom, turn?], curve? }],
  grounds: [{ at, color, len?, from?: socket id }],       // the hole of a socket grows and is the next ground
  rest_from, bed, sounds,
}
```
Frames at 30 a second, world pixels, y down, first picture 0..1080 by 0..1920, every curve by name (`even glide soft hand fall cut`).

## Moves of a plug (`head`), one list in order
| move | what |
|---|---|
| `{ at, len, to: [x,y], via?: [[x,y],...], face?: deg }` | led along a smooth path, the cord follows by itself |
| `{ at, len, into: "socketId" }` | goes there and clicks at `at + len`, small give |
| `{ at, len, knock: "socketId", times? }` | does not fit, bumps and springs back |
| `{ at, len, out: [x,y] }` | pulled out, cord whips |
| `{ at, free: true }` | let go: lies or falls |
| `{ at, len, pull: px }` | cord hauled in from its far end until it is taut |
| `{ at, len, pose: path }` | the cord is laid as a path: `word("go")`, `underline(w)`, `ring(r)`, `knot(size)`, `bundle(...)`, `coil(...)`; length is kept on the way |

## Physics
Position based, fixed small steps, run once when the film is loaded and kept as points for every frame; only + - * / and square root after rounded inputs, so every engine gives the same bits and any frame order is right. Length is kept, friction stops small movement for good. Each point has a height: the higher one lies on top; what is laid later lies higher; `knot` gives true over and under.

## Parts
`<CableFilm film f>` draws all. `<Cords>`, `<Plug>`, `<Socket>`, `<Words>` alone. Helpers `socketOf`, `widthOf`, `fit`, `cordAt(film, cord, f, share)`, `plugAt(film, cord, f)`.
Several cords: list them; one `bundle` lays them side by side, one thick cord can `split` into thinner ones that lie in it.

## Tools
Same chain as `motion-ink-line`; check tool `tools/cable_check.ts` (names, fit, stretched cord, not at rest, cord over text, safe area, reading time, sounds on contacts).

## Taken by film 336, stay clear
Pale grey, orange, black; a plug that arrives in a letter and the camera shows afterwards which word it is; the cord going round as a waiting circle; a thick cord that opens into thinner ones. Face: League Spartan.
Free for 337: the knot, several cords in one socket, the tidy bundle, one line for each, word pulled up by a taut cord, hanging cords.

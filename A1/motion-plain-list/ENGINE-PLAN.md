# motion-plain-list: engine plan (names below will not change)

**Look.** One flat ground, one face, large rows (size 84 to 150, four to six on screen), marks hang left of the text on one exact edge. One ink, one dimmed tone, one accent. No app, no paper, no cursor, no digits. Posters: one row grows to 190 to 360 and pushes the list out of the frame, then returns.

**A film is a list and what happens to it.** All text is real outlines; the atom is the word, so a row can break into lines, be renamed in flight, or give one word away to a sentence.

```ts
import type { Film } from "../kits/plain-list/film";
export const film: Film = {
  id: "300-english-my-film", frames: 600, rest_from: 500,
  look: { ground: "#F8D8BA", ink: "#171310", dim: "#C29C7C", accent: "#1D2F9C", font: "hanken", wght: 700, mark: "ring" },
  lists: [{ id: "plan", x: 230, y: 520, size: 120, lead: 1.34, rows: ["head", "one", "two"] }],   // x: left edge of the text, y: base line of the first row
  rows: [
    { id: "head", say: "Plan A", mark: "none", size: 150 },
    { id: "one", say: "Everyone" }, { id: "two", say: "At once" }, { id: "late", say: "Alarms" },
  ],
  events: [
    { at: 30, add: "late", last: true },            // also: first: true, before: "two", after: "one"; from: "below" | "right" | "left" | "cut"
    { at: 50, tick: ["one", "two"], every: 0 },     // every: frames from one to the next
    { at: 80, strike: "one" },
    { at: 100, move: "two", first: true },          // the others make way, each when the mover reaches it
  ],
  sounds: [], bed: [{ from: 0, to: 600, chord: ["D3", "A3"], db: -37 }],
};
```
Entry: `<ListFilm film={film} f={useCurrentFrame()} />`.

**Events** (each `at`, optional `len`, a row or a list of rows with `every`):

| Event | Does |
|---|---|
| `add` | row comes in, others make way |
| `tick`, `untick`, `refuse` | tick drawn; taken back; begun and not accepted |
| `strike`, `unstrike` | line through the words; `thru: true` on a tick: its stroke runs on as the strike |
| `move` + `first`/`last`/`before`/`after` | reorder, mover lies in front |
| `gap: "row", by: 1.5` | air above a row, in rows (postponed, left alone) |
| `drop` | row lets go and falls out of the frame; `out`: leaves to a side; `keep: true` leaves the hole |
| `rename: "row", say` | only the words that differ roll over |
| `indent: "row", by: 1` | belongs to the row above |
| `fold: [rows], into: "row"`, `open: [rows]` | rows close into one, and come out again |
| `dim`, `light`, `only` | `only: "row"`: this one lit, the rest dimmed |
| `tint: "row", color` | row takes a colour |
| `grow: "row", x, y, size, lines: ["Plan", "B"]`, `back: "row"` | poster, the list is pushed out of the frame; returns |
| `mark: "row"` | the travelling dot goes to this row's ring |
| `remark: "row", to: "dash"` | changes the kind of mark: ring box dash bar dot none |
| `hole: "row"` | empty row of suspense: only its ring |
| `place: "list", x, y, size` | whole list moves or changes size (also a list longer than the frame) |
| `sentence: ["a:0", "b:0"], x, y, size, lines` | words leave their rows and stand as one sentence |
| `aside: "row", say` | small words after or under a row |
| `flood: color, from: "row"` | the ring of a row opens into the new ground; `ink`, `dim`, `accent` for what stands on it |

Tools: `new_reel.py`, `list_check.ts` (names, reading time, overlap, safe area, order, writes film.json with a sound for every contact), `flow_sound.py`, `flow_render.sh`, `flow_check.py`, `stills.mjs`. Faces: `instrument` (film 304), `hanken` (starter), `madefor` (free for 305).

Film 304 takes: a row that goes from first to last place, all ticks in one frame, the goal row of frame one that is ticked at the end, a header renamed to the brand. Ground apricot.

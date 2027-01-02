# motion-one-slot: engine plan

**Look.** One large sentence, one heavy face, one flat ground. It stands still; one place in it changes. The slot word has the accent colour, its full stop keeps the ink of the sentence and glides to the new width. Nothing else moves. No caret, no drums, no flaps, no lamps, no digits.

**Meaning of the changes** (use them by sense, not by turns)

| `how` | what is seen | says |
|---|---|---|
| `roll` | old word up and out of its line, new one from below (`dir: -1` the other way) | next |
| `lift` | old one leaves first, a beat of nothing, then the new one rises | think |
| `push` | new word comes from the side and pushes the old one out | it is forced |
| `drop` | new word falls in with weight, the old one is knocked down and out | consequence |
| `wheel` | the slot opens, neighbours are seen pale, it turns by steps, closes | a choice |
| `keep` | letters both words share stay and slide, only the others change (chose, choose) | a hair of difference |
| `refuse` | a word tries to get in, goes part of the way, springs back; the old content stays | no |
| `add` | the word goes under the last one in the slot, nothing leaves | it adds up |
| `empty` | the word goes, the line closes up or a gap of `gap` px stays open | suspense |
| `cut` | swapped on one frame | fast run |

**Film file**

```ts
export const film: Film = {
  id, frames,
  look: { ground: "#…", ink: "#…", slot: "#…", pale: "#…", face: "dmsans" },
  sentences: [{
    id: "a", text: "You\n{verb:chose}\n{pick}.",      // {name} or {name:first word}; \n a new line; several slots allowed
    x: 80, y: 560, size: 260, align: "l",              // "l" "c" "r"; y = base line of the first line
    v: "top",                                          // "top" first base line, "mid" the block stays centred on y, "end" last base line, "slot:pick" that slot stays put and the rest moves round it
    in: { at, len, how }, out: { at, len, how },       // the fixed words; slots come by themselves
    place: [{ at, len, x, y, size, curve }],           // the whole sentence glides or changes size
    slots: {
      pick: [
        { at: 40, word: "today", how: "drop", len: 10 },
        { at: 90, word: "spam", how: "drop", fit: 920 },     // fit: as wide as this, or size: 1.6 (times the sentence)
        { at: 150, how: "wheel", list: ["today", "tomorrow", "never"], stops: [[160, 1], [176, 2]], below: 2, above: 0, close: 190 },
        { at: 220, how: "refuse", word: "today", len: 20 },
      ],
      verb: [{ at: 200, word: "choose", how: "keep" }],
    },
  }],
  floods: [{ at, len, from: "a.stop" | "a.pick", ink }],     // the full stop (or the slot) grows until it is the ground
  back: [{ at, len, to }],                                   // the film runs back to frame `to`; what happened after `to` is undone, and it goes on from there
  rest_from, bed, sounds,
};
```
Helpers: `run(at, words, steps)` a run of changes that get faster or slower, `fitSize(word, px, face)`, `widthOf(...)`, `slotBox(film, f, "a.pick")`.
Every change makes its own small sound on its contact frame (`sound: false` or your own takes it off).
Two sentences that share a slot: the second has `v: "slot:x"` and begins when the first leaves; `share: "a.pick"` lays its slot exactly on that of the first.

**Faces.** DM Sans (taken by film A), Radio Canada Big, Reddit Sans, Fraunces; `tools/make_face.py` adds another.
**Check.** `tools/slot_check.ts`: names, widths, safe area, overlaps of lines, reading time of every reading of the sentence, jumps, digits; prints the film as it is read.

**Film A** (so B can stay away): "You chose today." Consequences fill the same slot, the film runs back, the stop of the sentence is the dot of the address. "today" tries twice more to get in.

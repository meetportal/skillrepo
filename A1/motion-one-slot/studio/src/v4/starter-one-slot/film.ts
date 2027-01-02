import { Film } from "../kits/one-slot";

/** What the cake needs, twenty seconds. Shows every part of the kit once. */
const T = { flour: 46, wheel: 84, sugar: 116, salt: 138, nuts: 172, add: 204, none: 262, time: 290, flood: 344, so: 364, back: 408, half: 436, rest: 452, end: 520, over: 640 };
export const film: Film = {
  id: "starter-one-slot", frames: T.over,
  look: { ground: "#F3E3C3", ink: "#3B1F2B", slot: "#C2410C", pale: "#DDC6A0", face: "reddit" },
  sentences: [
    {
      id: "cake", text: "The cake\n{verb:needs}\n{it:butter}.", x: 84, y: 620, size: 216,
      in: { at: -6, how: "roll" }, out: { at: T.end - 8 },
      slots: {
        it: [
          { at: T.flour, word: "flour", how: "roll" },
          { at: T.wheel, how: "wheel", list: ["flour", "cream", "sugar", "jam"], stops: [[T.wheel + 10, 1, 8], [T.sugar - 8, 2, 12]], below: 2, close: T.sugar + 8 },
          { at: T.salt, word: "salt", how: "refuse", from: "below" },
          { at: T.nuts, word: "nuts", how: "push", dir: 1 },
          { at: T.add, word: "more nuts", how: "add", fit: 900 },
          { at: T.none, how: "empty", len: 10 },
          { at: T.time, word: "time", how: "drop", fit: 840 },
          { at: T.half, word: "half an hour", how: "lift", fit: 880 },
        ],
        verb: [{ at: T.rest, word: "needed", how: "keep" }],
      },
      accent: [{ at: -100, slot: "it" }],
      place: [{ at: T.add, y: 520, len: 14 }, { at: T.none, y: 620, len: 16 }],
    },
    { id: "you", text: "So do\n{who:you}.", x: 540, y: 860, size: 300, align: "c", ink: "#F3E3C3", slot: "#F3E3C3", in: { at: T.so }, out: { at: T.back + 2 } },
    { id: "end", text: "Out at {when}.", x: 540, y: 820, size: 130, align: "c", plate: "#C2410C", slot: "#F3E3C3", in: { at: T.end }, slots: { when: [{ at: -1, how: "empty", gap: 300, len: 1 }, { at: T.end + 40, word: "noon", how: "roll" }, { at: T.end + 80, word: "ten", how: "refuse", from: "right", size: 0.6 }] } },
  ],
  floods: [{ at: T.flood, len: 20, from: "cake.stop", ink: "#C2410C" }],
  back: [{ at: T.back, len: 24, to: T.time + 20 }],
  rest_from: T.end + 5,
  bed: [{ from: 0, to: 360, chord: ["F2", "C3", "A3"], db: -42, fade: 30 }, { from: 400, to: 640, chord: ["F2", "C3", "G3"], db: -42, fade: 30 }],
};

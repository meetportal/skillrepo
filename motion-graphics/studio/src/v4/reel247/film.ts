import { bar, diamond, disc, Film, quarter, Shape, Words } from "../kits/shape-posters/data";

/** A series of posters, one word each. Hung side by side they are one sentence, and one of them has to go.
 *  dark = home, lilac = the cold side, lime = the light that is on, white = paper. */
const X = 0.6, LINE = 3.95;
/** every poster of the series carries its word at the same place and size, so that the wall reads like two lines of type */
const word = (text: string, fill: string, at: number, more: Partial<Words> = {}): Words => ({ text, x: X, y: LINE, size: 270, wght: 700, track: -0.022, pairs: { co: 0.01, ev: 0.008, ve: 0.008, xt: 0.02, ro: 0.012, ai: 0.01, ra: 0.006 }, fill, at, big: true, ...more });
const small = (text: string, y: number, fill: string, at: number, more: Partial<Words> = {}): Words => ({ text, x: X, y, size: 72, wght: 500, fill, at, ...more });
type Door = { x: number; w: number; h: number; fill: string };
/** a gable, a block, a door. x is the left wall, w the width, eaves the height of the edge of the roof */
const house = (id: string, x: number, w: number, eaves: number, fill: string, d: Door): Shape[] => [
  diamond(`${id}roof`, x + w / 2, eaves, w / 2, fill),
  bar(`${id}body`, x, eaves, w, 16 - eaves, fill),
  { ...bar(`${id}door`, x + d.x, 16 - d.h, d.w, d.h, d.fill), r: [d.w / 2, d.w / 2, 0, 0] },
];
const HOME = { w: 8.6, eaves: 11.4, door: { x: 5.5, w: 1.9, h: 3.3, fill: "lime" } };
/** beat = 18 frames, 100 to the minute */
export const T = { send: 54, cold: 99, mail: 153, from: 198, home: 243, wall: 351, fall: 435, slide: 489, into: 564, off: 658, end: 704 };

export const film: Film = {
  id: "247-english-shape-posters",
  frames: 840,
  face: "host",
  palette: { dark: "#0B3B3C", lilac: "#C3B1F5", lime: "#DDF247", white: "#F4F5EF" },
  posters: [
    {
      name: "never", at: 0, ground: "lime",
      shapes: [disc("no", 6.3, 12.2, 5.4, "dark"), bar("shut", -8.8, 11.2, 8.2, 2, "lime")],
      acts: [{ id: "shut", at: 0, len: 13, to: { x: 6.3 } }],
      type: [word("never", "dark", 0, { in: "cut" })],
    },
    {
      // the bar comes apart lengthwise and flies
      name: "send", at: T.send, len: 18, stagger: 2, ground: "dark", groundFrom: "no",
      shapes: [
        { ...bar("s3", -3, 6.4, 11.3, 3.4, "lime"), r: [0, 1.7, 1.7, 0], from: "shut" },
        { ...bar("s2", -2, 10.2, 8.2, 2.3, "white"), r: [0, 1.15, 1.15, 0], from: "shut" },
        { ...bar("s1", -2, 12.9, 5.6, 1.4, "lilac"), r: [0, 0.7, 0.7, 0], from: "shut" },
      ],
      type: [word("send", "white", T.send + 10)],
    },
    {
      name: "cold", at: T.cold, len: 20, ground: "lilac", leave: { s1: "left" },
      shapes: [
        { ...bar("sea", 0, 8.5, 9, 7.5, "dark"), from: "ground" },
        { ...diamond("peak", 3.05, 10.1, 2.75, "white"), from: "s2" },
        { ...diamond("berg", 5.75, 12.3, 5.4, "white"), from: "s3" },
      ],
      overlaps: [{ a: "sea", b: "berg", fill: "lilac" }, { a: "sea", b: "peak", fill: "lilac" }],
      type: [word("cold", "dark", T.cold + 12)],
    },
    {
      name: "mail", at: T.mail, len: 18, ground: "dark", groundFrom: "sea",
      shapes: [
        { ...bar("letter", 0.6, 6.6, 11.8, 11.4, "white"), from: "berg" },
        { ...diamond("flap", 6.5, 6.6, 5.9, "lilac"), from: "peak" },
        { ...bar("lid", 0, 0, 9, 6.6, "dark"), from: "top" },
        { ...disc("seal", 6.5, 12.1, 1.4, "lime"), from: "point", delay: 9 },
      ],
      type: [word("mail", "white", T.mail + 10)],
    },
    {
      // rings out of the corner; the letter goes under them
      name: "from", at: T.from, len: 18, ground: "lilac", leave: { lid: "top", letter: "bottom", flap: "bottom", seal: "bottom" },
      shapes: [
        ...([[10.7, "dark"], [8.1, "white"], [5.5, "dark"], [2.9, "lime"]] as const).map(([r, c], i) => ({ ...quarter(`f${4 - i}`, 0, 16, r, "tr", c), shift: [-r, r] as [number, number], delay: i * 2 })),
      ],
      type: [word("from", "dark", T.from + 10)],
    },
    {
      // the innermost ring floods the frame; a block slides in, the roof drops on it
      name: "home", at: T.home, len: 14, ground: "lime", groundFrom: "f1", groundOver: true, leave: { "*": "stay" },
      shapes: house("h", -1.6, HOME.w, HOME.eaves, "dark", HOME.door).map((s) => (s.id === "hroof" ? { ...s, shift: [0, -16] as [number, number], delay: 9 } : { ...s, shift: [-9, 0] as [number, number], delay: 4 })),
      type: [word("home.", "dark", T.home + 16), small("Your main domain.", 5.05, "dark", T.home + 32), small("Where the invoices live.", 5.8, "dark", T.home + 58)],
    },
    {
      name: "next door", at: T.into - 63, len: 0, ground: "lime",
      shapes: [...house("h", -5.2, HOME.w, HOME.eaves, "dark", HOME.door), ...house("n", 4.7, 6.8, 12.3, "lilac", { x: 1.45, w: 1.7, h: 2.7, fill: "lime" })],
      acts: [
        { id: "ndoor", at: T.off, len: 2, to: { fill: "dark" } }, { id: "ndoor", at: T.off + 5, len: 2, to: { fill: "lime" } },
        { id: "ndoor", at: T.off + 11, len: 2, to: { fill: "dark" } },
      ],
      type: [word("next", "dark", T.into - 63, { in: "cut" }), word("door.", "dark", T.into - 63, { in: "cut", y: LINE + 1.85 }), small("A separate domain.", 6.95, "dark", T.into + 25), small("Where the trouble stays.", 7.7, "dark", T.into + 52)],
    },
    {
      // in through the dark door: the same street at night
      name: "mailinfra", at: T.end, len: 18, ground: "dark", groundFrom: "ndoor", groundOver: true, leave: { "*": "stay" },
      shapes: [
        ...house("h", -1.1, 4.4, 12.4, "white", { x: 2.45, w: 0.95, h: 1.8, fill: "lime" }),
        ...house("a", 3.7, 1.75, 13.6, "lilac", { x: 0.55, w: 0.65, h: 1.2, fill: "dark" }),
        ...house("b", 5.65, 1.75, 13.0, "lilac", { x: 0.55, w: 0.65, h: 1.2, fill: "dark" }),
        ...house("c", 7.95, 1.75, 13.8, "lilac", { x: 0.55, w: 0.65, h: 1.2, fill: "dark" }),
      ].map((s) => ({ ...s, shift: [0, 6.6] as [number, number], delay: 7 + "habc".indexOf(s.id[0]!) * 3 })),
      acts: [["adoor", 762], ["bdoor", 774], ["cdoor", 820]].map(([id, at]) => ({ id: id as string, at: at as number, len: 3, to: { fill: "lime" } })),
      type: [
        word("Mailinfra", "white", T.end + 10, { size: 256 }), small("builds the house next door.", 5.05, "white", T.end + 20),
        small("Start free at mailinfra.co", 7.35, "lime", T.end + 36, { size: 82 }), small("Pay only when it works.", 8.15, "white", T.end + 46),
      ],
    },
  ],
};

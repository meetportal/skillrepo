import { bar, diamond, disc, Film, quarter, Shape, Words } from "../kits/shape-posters/data";

/** A series of posters, one word each. Hung side by side they are one sentence, and one of them has to go.
 *  dark = home, lilac = the cold side, lime = the light that is on, white = paper. */
const X = 0.6, LINE = 3.75;
/** every poster of the series carries its word at the same place, so that the wall reads like two lines of type */
const word = (text: string, fill: string, at: number, more: Partial<Words> = {}): Words => ({ text, x: X, y: LINE, size: 200, wght: 700, track: -0.034, fill, at, ...more });
const small = (text: string, y: number, fill: string, at: number, more: Partial<Words> = {}): Words => ({ text, x: X + 0.05, y, size: 72, wght: 500, fill, at, ...more });
/** a gable, a block, a door. x is the left wall, w the width, eaves the height of the edge of the roof */
const house = (id: string, x: number, w: number, eaves: number, fill: string, door: string, dx: number, dw: number, dh: number, foot = 16): Shape[] => [
  diamond(`${id}roof`, x + w / 2, eaves, w / 2, fill),
  bar(`${id}body`, x, eaves, w, 16 - eaves, fill),
  { ...bar(`${id}door`, dx, foot - dh, dw, dh, door), r: [dw / 2, dw / 2, 0, 0] },
];
/** beat = 18 frames, 100 to the minute */
export const T = { send: 54, cold: 90, mail: 144, from: 180, home: 216, wall: 342, fall: 432, slide: 486, into: 576, off: 666, end: 702 };

export const film: Film = {
  id: "247-english-shape-posters",
  frames: 840,
  face: "host",
  palette: { dark: "#0B3B3C", lilac: "#C3B1F5", lime: "#DDF247", white: "#F4F5EF" },
  posters: [
    {
      name: "never", at: 0, ground: "lime",
      shapes: [disc("no", 6.2, 10.6, 5, "dark"), bar("shut", -8.8, 9.7, 8.2, 1.8, "lime")],
      acts: [{ id: "shut", at: 0, len: 13, to: { x: 6.2 } }],
      type: [word("never", "dark", 0, { in: "cut" })],
    },
    {
      name: "send", at: T.send, len: 16, stagger: 1, ground: "dark", groundFrom: "no",
      shapes: [
        { ...quarter("s1", 2.5, 13.4, 1.6, "bl", "lilac"), from: "shut" },
        { ...quarter("s2", 5.1, 11.8, 2.6, "bl", "white"), from: "shut" },
        { ...quarter("s3", 10, 9.2, 4.9, "bl", "lime"), from: "shut" },
      ],
      type: [word("send", "white", T.send + 10)],
    },
    {
      name: "cold", at: T.cold, len: 20, ground: "lilac",
      shapes: [
        { ...bar("sea", 0, 8.6, 9, 7.4, "dark"), from: "ground" },
        { ...diamond("berg", 6.2, 10.3, 4.1, "white"), from: ["s2", "s3"] },
        { ...diamond("floe", 1.5, 9.0, 0.95, "white"), from: "s1" },
      ],
      overlaps: [{ a: "sea", b: "berg", fill: "lilac" }, { a: "sea", b: "floe", fill: "lilac" }],
      type: [word("cold", "dark", T.cold + 12)],
    },
    {
      name: "mail", at: T.mail, len: 18, ground: "dark", groundFrom: "sea",
      shapes: [
        { ...bar("letter", 0.6, 6.4, 10.6, 7.4, "white"), from: "berg" },
        { ...diamond("flap", 5.9, 6.4, 5.3, "lilac"), from: "floe" },
        { ...bar("lid", 0, 0, 9, 6.4, "dark"), from: "top" },
        { ...disc("seal", 5.9, 11.1, 1.05, "lime"), from: "point", delay: 8 },
      ],
      type: [word("mail", "white", T.mail + 10)],
    },
    {
      name: "from", at: T.from, len: 18, ground: "lilac",
      shapes: [
        { ...quarter("f4", 0, 16, 10.7, "tr", "dark"), from: ["ground", "lid"] },
        { ...quarter("f3", 0, 16, 8.1, "tr", "white"), from: "letter" },
        { ...quarter("f2", 0, 16, 5.5, "tr", "dark"), from: "flap" },
        { ...quarter("f1", 0, 16, 2.9, "tr", "lime"), from: "seal" },
      ],
      type: [word("from", "dark", T.from + 10)],
    },
    {
      name: "home", at: T.home, len: 20, ground: "lime", groundFrom: "f1", leave: { f3: "left" },
      shapes: house("h", -1.6, 8.6, 11.4, "dark", "lime", 3.9, 1.9, 3.3).map((s) => ({ ...s, from: s.id === "hroof" ? "f2" : s.id === "hbody" ? "f4" : "bottom" })),
      type: [word("home.", "dark", T.home + 10), small("Your main domain.", 4.95, "dark", 252), small("Where the invoices live.", 5.75, "dark", 288)],
    },
    {
      name: "next door", at: T.into - 72, len: 0, ground: "lime",
      shapes: [
        ...house("h", -6.1, 8.6, 11.4, "dark", "lime", -0.6, 1.9, 3.3),
        ...house("n", 4.2, 7.0, 12.0, "lilac", "white", 5.7, 1.7, 2.9),
      ],
      acts: [{ id: "ndoor", at: T.off, len: 5, to: { fill: "dark" } }],
      type: [word("next door.", "dark", T.into - 72, { in: "cut" }), small("A separate domain.", 4.95, "dark", 602), small("Where the trouble stays.", 5.75, "dark", 634)],
    },
    {
      name: "mailinfra", at: T.end, len: 18, ground: "dark", groundFrom: "ndoor", groundOver: true, leave: { "*": "stay" },
      shapes: [
        ...house("h", -1.1, 4.4, 12.4, "white", "lime", 1.35, 0.95, 1.8),
        ...house("a", 3.9, 1.8, 13.5, "lilac", "dark", 4.47, 0.66, 1.25),
        ...house("b", 6.0, 1.8, 12.9, "lilac", "dark", 6.57, 0.66, 1.25),
        ...house("c", 8.1, 1.8, 13.7, "lilac", "dark", 8.55, 0.66, 1.25),
      ].map((s) => ({ ...s, shift: [0, 6.6] as [number, number], delay: 9 + "habc".indexOf(s.id[0]!) * 3 })),
      acts: [{ id: "adoor", at: 774, len: 5, to: { fill: "lime" } }, { id: "bdoor", at: 792, len: 5, to: { fill: "lime" } }, { id: "cdoor", at: 819, len: 5, to: { fill: "lime" } }],
      type: [word("Mailinfra", "white", T.end + 12), small("builds the house next door.", 4.95, "white", T.end + 24), small("Start free at mailinfra.co", 7.3, "lime", T.end + 38), small("Pay only when it works.", 8.1, "lime", T.end + 46)],
    },
  ],
};

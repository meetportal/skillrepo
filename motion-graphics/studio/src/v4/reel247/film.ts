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
const HOME = { w: 8.6, eaves: 11.2, door: { x: 5.7, w: 2.1, h: 5, fill: "lime" } };
/** the run gets shorter from poster to poster, then "home." breathes */
export const T = { send: 40, cold: 82, mail: 122, from: 160, home: 198, wall: 306, fall: 390, slide: 444, into: 512, off: 596, end: 654 };
export const LIGHTS = [T.end + 60, T.end + 122];

export const film: Film = {
  id: "247-english-shape-posters",
  frames: 800,
  face: "host",
  palette: { dark: "#0B3B3C", lilac: "#C3B1F5", lime: "#DDF247", white: "#F4F5EF", wall: "#D8DCCF" },
  posters: [
    {
      name: "never", at: 0, ground: "lime",
      shapes: [disc("no", 5.6, 12.5, 5, "dark"), bar("shut", -6.8, 11.55, 6, 1.9, "lime")],
      acts: [{ id: "shut", at: 0, len: 13, to: { x: 5.6 } }],
      type: [word("never", "dark", 0, { in: "cut", size: 390 })],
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
      name: "cold", at: T.cold, len: 20, ground: "lilac", leave: { s1: "left", s2: "left" },
      shapes: [
        { ...bar("sea", 0, 8.9, 9, 7.1, "dark"), from: "ground" },
        { ...diamond("berg", 5.9, 12.1, 5.6, "white"), from: "s3" },
      ],
      overlaps: [{ a: "sea", b: "berg", fill: "lilac" }],
      type: [word("cold", "dark", T.cold + 12)],
    },
    {
      name: "mail", at: T.mail, len: 18, ground: "dark", groundFrom: "sea",
      shapes: [
        { ...bar("letter", 0.6, 6.6, 11.8, 11.4, "white"), from: "berg", melt: true },
        { ...diamond("flap", 6.5, 6.6, 5.9, "lilac"), from: "berg", melt: true },
        { ...bar("lid", 0, 0, 9, 6.6, "dark"), from: "top" },
        { ...disc("seal", 6.5, 11.9, 1.8, "lime"), from: "point", delay: 9 },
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
      name: "next door", at: T.into - 60, len: 0, ground: "lime",
      shapes: [...house("h", -6.2, HOME.w, HOME.eaves, "dark", HOME.door), ...house("n", 4.1, 7.2, 12.1, "lilac", { x: 2.6, w: 2, h: 4.9, fill: "lime" })],
      acts: [
        { id: "ndoor", at: T.off, len: 2, to: { fill: "dark" } }, { id: "ndoor", at: T.off + 5, len: 2, to: { fill: "lime" } },
        { id: "ndoor", at: T.off + 11, len: 2, to: { fill: "dark" } },
      ],
      type: [word("next", "dark", T.into - 60, { in: "cut" }), word("door.", "dark", T.into - 60, { in: "cut", y: LINE + 1.8 }), small("A separate domain.", 6.8, "dark", T.into + 25), small("Where the trouble stays.", 7.5, "dark", T.into + 50)],
    },
    {
      // in through the dark door: the same street at night
      name: "mailinfra", at: T.end, len: 18, ground: "dark", groundFrom: "ndoor", groundOver: true, leave: { "*": "stay" },
      shapes: [
        ...house("h", -2, 4, 11.2, "white", { x: 2.35, w: 1, h: 4.1, fill: "lime" }),
        ...house("a", 3, 2.6, 11.6, "lilac", { x: 0.85, w: 0.9, h: 3.7, fill: "dark" }),
        ...house("b", 5.95, 4.4, 10.9, "lilac", { x: 1.55, w: 1.25, h: 4.7, fill: "dark" }),
      ].map((s) => ({ ...s, shift: [0, 8] as [number, number], delay: 7 + "hab".indexOf(s.id[0]!) * 4 })),
      // the small one opens at once, the big one takes its time
      acts: [["adoor", LIGHTS[0]], ["bdoor", LIGHTS[1]]].map(([id, at]) => ({ id: id as string, at: at as number, len: 3, to: { fill: "lime" } })),
      type: [
        word("Mailinfra", "white", T.end + 10, { size: 256 }), small("builds the house next door.", 4.95, "white", T.end + 20),
        small("Start free at mailinfra.co", 6.4, "lime", T.end + 34, { size: 82 }), small("Pay only when it works.", 7.15, "white", T.end + 46),
      ],
    },
  ],
};

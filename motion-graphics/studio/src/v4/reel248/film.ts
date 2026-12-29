import { bar, Corners, disc, Film, gate, Shape, unbitten, zoomed } from "../kits/shape-posters/data";

/** The town and its one post office, seen from above on a map of one-unit streets. Turmeric is an office, green is the town and its own mail,
 *  brick is cold mail. The mouth of an office is a half disc of street. */
const PO = "po", R = (x: number): Corners => [x, x, x, x];
type Plot = [id: string, x0: number, y0: number, x1: number, y1: number, r?: Corners];
/** the map: every edge that is not off the frame lies on a street */
const TOWN: Plot[] = [
  ["n", -3, -3, 7, 1], ["ne", 8, -3, 12, 1],
  ["big", -3, 2, 7, 7, [0, 0, 2, 0]], ["e", 8, 2, 12, 7],
  ["w", -3, 8, 2, 12, [0, 2, 0, 0]], ["e2", 8, 8, 12, 12],
  ["sw", -3, 13, 2, 19], ["s", 3, 13, 7, 19, [0, 2, 0, 0]], ["se", 8, 13, 12, 19, [2, 0, 0, 0]],
];
const block = ([id, x0, y0, x1, y1, r]: Plot, fill = "leaf"): Shape => ({ ...bar(id, x0, y0, x1 - x0, y1 - y0, fill), r: r ?? R(0) });
const town = TOWN.map((p) => block(p));
/** the same block before the streets were opened: 0.4 further out on every side */
const shut = (s: Shape): Shape => ({ ...s, w: s.w + 0.76, h: s.h + 0.76 });
const office = bar(PO, 3, 8, 4, 4, "haldi"), MX = 5.5, mouth = gate("mouth", MX, 8, 0.5, "bottom", "chalk");

/** the map with no air left in it */
const full = town.map((s) => ({ ...s, r: R(0) }));

/** every cell of street, with its way to the mouth */
const street: [number, number][] = [
  ...[1, 7, 12].flatMap((y) => Array.from({ length: 9 }, (_, x) => [x, y] as [number, number])),
  ...[8, 9, 10, 11, 13, 14, 15].map((y) => [2, y] as [number, number]),
  ...[0, 2, 3, 4, 5, 6, 8, 9, 10, 11, 13, 14, 15].map((y) => [7, y] as [number, number]),
];
const way = ([x, y]: [number, number]) => (y === 7 ? Math.abs(x - 5) : Math.min(...[2, 7].map((c) => Math.abs(c - 5) + Math.abs(y - 7) + (x === c ? 0 : Math.abs(x - c)))));
const queue = [...street].sort((a, b) => way(a) - way(b));
const cars = queue.map(([x, y], i) => disc(`c${i}`, x + 0.5, y + 0.5, 0.4, "brick"));
/** every street brings its own column of traffic */
const lane = ([x, y]: [number, number]) => (y === 1 ? { from: "right", delay: 7 } : y === 7 ? { from: "left", delay: 9 } : y === 12 ? { from: "left", delay: 8 } : x === 7 ? { from: "top", delay: 6 } : { from: "bottom", delay: 8 });
const wall = queue.map(([x, y], i) => {
  const x0 = Math.max(0, x - 0.02), y0 = Math.max(0, y - 0.02);
  return bar(`c${i}`, x0, y0, Math.min(9, x + 1.02) - x0, Math.min(16, y + 1.02) - y0, "brick");
});

const near = (shapes: Shape[], dy = 0) => zoomed(shapes, 2.3, [3, 8], [1.2, 4.5 + dy]);
const BIG = near([office, mouth]);

/** small offices: centre, side of the mouth, the office it comes out of, frame on which it leaves it, frame on which its door opens */
const S = 2, SLIDE = 10, HOME = 5;
type Small = [x: number, y: number, side: "top" | "bottom", parent: number, at: number, door: number];
const SMALL: Small[] = [
  [7.5, 4, "bottom", 3, 494, 503], [1.5, 7, "bottom", 4, 473, 483], [4.5, 7, "bottom", 5, 466, 477], [7.5, 7, "bottom", 6, 483, 494],
  [1.5, 10, "top", 5, 462, 482], [4.5, 10, "top", -1, 0, 475], [7.5, 10, "top", 5, 472, 492], [1.5, 13, "bottom", 8, 487, 506], [4.5, 13, "bottom", 5, 477, 508], [7.5, 13, "bottom", 8, 490, 510],
  [1.5, 16, "top", 7, 497, 507], [4.5, 16, "top", 8, 499, 509], [7.5, 16, "top", 9, 501, 511],
];
const back = { top: "bottom", bottom: "top" } as const;
const door = (i: number) => { const [x, y, side] = SMALL[i]!; return gate(`h${i}`, x, y + DIR[side][1], 0.5, back[side], "leaf"); };
const DIR = { top: [0, -1], right: [1, 0], bottom: [0, 1], left: [-1, 0] } as const;
/** all of them lie under the first one, which is what the old office shrinks to */
const small: Shape[] = [
  ...SMALL.map((_, i) => ({ ...bar(`o${i}`, SMALL[HOME]![0] - S / 2, SMALL[HOME]![1] - S / 2, S, S, "haldi"), from: PO, melt: true })),
  ...SMALL.map(([, , side], i) => ({ ...unbitten(door(i), back[side]), w: 0.001, h: 0.001, r: R(0), from: i === HOME ? "mouth" : "point" })),
];
/** each goes with its parents, unseen beneath them, and then one block further on its own */
const line = (i: number): number[] => (i === HOME ? [] : [...line(SMALL[i]![3]), i]);
const spread = SMALL.flatMap((_, i) => [
  ...line(i).map((k) => ({ id: `o${i}`, at: SMALL[k]![4], len: SLIDE, to: { x: SMALL[k]![0], y: SMALL[k]![1] } })),
  { id: `h${i}`, at: SMALL[i]![5] - 1, len: 1, to: { w: door(i).w, h: door(i).h, r: door(i).r } }, { id: `h${i}`, at: SMALL[i]![5], len: 8, to: { x: door(i).x, y: door(i).y } },
]);
/** the few that go out today: from which office, on which frame, which way down the lane */
const TODAY: [number, number, number][] = [[1, 527, 1], [0, 527, -1], [8, 527, -1]];
const few = TODAY.map(([i]) => { const [x, y] = SMALL[i]!; return { ...disc(`v${i}`, x, y + 0.85, 0.001, "brick"), from: "point" }; });
const size = (x: number, y: number, r: number): Partial<Shape> => ({ x, y, w: 2 * r, h: 2 * r, r: R(r) });

/** a fresh sheet of paper: the ground from here to the end */
const ENDS: [string, Shape, "top" | "bottom"][] = [
  ["g1", gate("g1", 4.85, 4.4, 0.5, "top", "chalk"), "top"], ["g3", gate("g3", 7.6, 11.3, 0.5, "bottom", "chalk"), "bottom"], ["g2", gate("g2", 3.75, 13.8, 0.5, "top", "chalk"), "top"],
];
const SHEET = bar("sheet", -0.1, -0.1, 9.2, 16.2, "chalk");

export const film: Film = {
  id: "248-hinglish-shape-posters",
  frames: 840,
  face: "bricolage",
  palette: { leaf: "#0E4A3A", haldi: "#F5B325", brick: "#C43B20", chalk: "#F6EFDF" },
  posters: [
    {
      name: "shehar", at: 0, ground: "chalk",
      shapes: [...town, { ...office, fill: "leaf" }].map(shut),
      acts: [...town, { ...office, fill: "leaf" }].map((s, i) => ({ id: s.id, at: i % 3, len: 24, to: { w: s.w, h: s.h } })),
      type: [{ text: "Yeh hai", x: 0.7, y: 3.75, size: 104, fill: "chalk", at: [2, 12] }, { text: "aapka shehar.", x: 0.7, y: 4.75, size: 104, fill: "chalk", at: [21, 30] }],
    },
    {
      name: "ek hi", at: 54, len: 24, ground: "chalk",
      shapes: [{ ...BIG[0]!, sweep: -90 }, { ...unbitten(BIG[1]!, "bottom"), from: "point" }, ...near(town)],
      acts: [{ id: "mouth", at: 76, len: 12, to: { y: BIG[1]!.y } }],
      type: [
        { rides: PO, text: "Aapka", x: 1.8, y: 7.15, size: 84, fill: "leaf", at: 75 },
        { rides: PO, text: "ek hi", x: 1.798, y: 9.7, in: "cut", size: 380, wght: 700, fill: "leaf", big: true, at: [90, 95] },
        { rides: PO, text: "post office.", x: 1.8, y: 10.65, size: 84, fill: "leaf", at: [100, 105] },
      ],
    },
    {
      name: "invoices", at: 115, len: 17, ground: "chalk", leave: { big: "top", n: "top", ne: "top", e: "top", w: "top", s: "bottom", sw: "bottom", se: "bottom", e2: "bottom" },
      shapes: [...near([office, mouth], 6.4), ...[0, 1, 2].map((i) => ({ ...disc(`m${i}`, 6.95, 12.5 + i * 2.2, 0.95, "leaf"), from: "bottom" }))],
      acts: [
        ...[[0, 120, 2.95, 3.65, 2.25], [1, 144, 6.45, 6.45, 2.25], [2, 173, 2.75, 8.75, 1.85]].flatMap(([i, at, x, y, r]) => [
          { id: `m${i}`, at: at!, len: 6, ease: "in" as const, to: { y: 10.7 } }, { id: `m${i}`, at: at! + 6, len: 15, to: size(x!, y!, r!) },
        ]),
        { id: "m1", at: 126, len: 14, to: { y: 12.5 } }, { id: "m2", at: 128, len: 14, to: { y: 14.7 } }, { id: "m2", at: 149, len: 14, to: { y: 12.5 } },
      ],
      type: [
        { rides: "m0", text: "Invoices", x: 2.95, y: 3.88, size: 84, fill: "chalk", align: "c", at: 130 },
        { rides: "m1", text: "Client ke", x: 6.45, y: 6.3, size: 84, fill: "chalk", align: "c", at: [157, 166] },
        { rides: "m1", text: "mails", x: 6.45, y: 7.1, size: 84, fill: "chalk", align: "c", at: 170 },
        { rides: "m2", text: "Hiring", x: 2.75, y: 8.98, size: 84, fill: "chalk", align: "c", at: 189 },
      ],
    },
    {
      name: "cold email", at: 212, len: 22, ground: "chalk", leave: { m0: "left", m1: "right", m2: "left" },
      shapes: [...near([office, mouth], 6.4), { ...disc("cold", 6.1, 3.6, 5, "brick"), from: "top" }],
      type: [
        { rides: "cold", out: 273, text: "Phir aapne", x: 2.5, y: 2.95, size: 84, fill: "chalk", at: [222, 230] },
        { rides: "cold", out: 273, text: "cold", x: 2.500, y: 4.4, size: 200, wght: 700, fill: "chalk", at: 238 }, { rides: "cold", out: 273, text: "email", x: 2.500, y: 5.75, size: 200, wght: 700, fill: "chalk", at: 247 },
        { rides: "cold", text: "shuru kiya.", x: 2.5, y: 6.75, size: 84, fill: "chalk", at: [256, 263], out: 273 },
      ],
    },
    {
      name: "poori list", at: 277, len: 22, ground: "chalk", 
      shapes: [...town.map((s) => ({ ...s, from: "edge" })), office, mouth, ...cars.map((s, i) => ({ ...s, ...(i ? lane(queue[i]!) : { from: "cold" }) }))],
      type: [
        { text: "Poori list,", x: 0.7, y: 3.75, size: 104, fill: "chalk", at: [287, 296], out: 342 },
        { text: "ek hi din mein.", x: 0.7, y: 4.75, size: 104, fill: "chalk", at: [314, 320, 325, 329], out: 342 },
      ],
      acts: cars.map((s, i) => ({ id: s.id, at: 312 + Math.round(way(queue[i]!) * 2.2), len: 7, ease: "soft" as const, to: size(s.x, s.y, 0.5) })),
    },
    {
      name: "jam", at: 344, len: 5, stagger: 0.17, ground: "chalk",
      shapes: [...full, office, { ...mouth, fill: "brick" }, ...wall],
      type: [{ text: "Jam.", x: 0.62, y: 5.8, size: 380, wght: 800, fill: "chalk", big: true, out: 374, at: 349, in: "cut" }],
    },
    {
      name: "bhi nahi", at: 378, len: 20, ground: "leaf",
      shapes: [...near(full), ...near(wall), ...near([office, { ...mouth, fill: "brick" }]), { ...disc("inv", 6.95, 9.7, 1.3, "leaf"), from: "point", delay: 6 }],
      acts: [
        { id: "inv", at: 404, len: 11, ease: "in", to: { y: 6.905 } }, { id: "inv", at: 418, len: 10, ease: "soft", to: { y: 8.6 } }, { id: "inv", at: 428, len: 9, ease: "in", to: { y: 6.905 } },
        { id: "inv", at: 441, len: 8, ease: "in", to: { y: 3 } },
        { id: "mouth", at: 438, len: 4, to: { fill: "leaf" } }, ...queue.map((q, i) => ({ id: `c${i}`, at: 438 + Math.min(9, way(q)), len: 2, to: { fill: "leaf" } })),
      ],
      type: [
        { text: "Ab bhi nahi", x: 1.8, y: 9.9, size: 84, fill: "leaf", at: [388, 411, 415], out: 442 },
        { text: "nikal rahe.", x: 1.8, y: 10.75, size: 84, fill: "leaf", at: [421, 428], out: 442 },
        { rides: "inv", text: "Invoices", x: 6.95, y: 3.185, size: 66, fill: "chalk", align: "c", at: 396, out: 443 },
      ],
    },
    {
      name: "naye", at: 449, len: 15, ground: "leaf", leave: { "c*": "point", inv: "top", ...Object.fromEntries(TOWN.map(([id]) => [id, "point"])) },
      shapes: [...small, ...few],
      type: [
        { text: "Naye", x: 0.6, y: 3.2, size: 104, fill: "chalk", at: 478, out: 526 },
        { text: "chhote", x: 0.6, y: 4.2, size: 104, fill: "chalk", at: 488, out: 526 },
        { text: "post office.", x: 0.6, y: 5.2, size: 104, fill: "chalk", at: [505, 510], out: 526 },
        { text: "Roz thodi", x: 0.6, y: 3.2, size: 104, fill: "chalk", at: [531, 539], out: 563 },
        { text: "gaadiyan.", x: 0.6, y: 4.2, size: 104, fill: "chalk", at: 543, out: 563 },
      ],
      acts: [...spread, ...TODAY.flatMap(([i, at, way]) => { const [x, y] = SMALL[i]!; return [
        { id: `v${i}`, at, len: 7, to: size(x, y + 0.85, 0.4) }, { id: `v${i}`, at: at + 6, len: 9, ease: "hand" as const, to: { y: y + 1.5 } },
        { id: `v${i}`, at: at + 13, len: 40, ease: "hand" as const, to: { x: x + way * 11 } },
      ]; })],
    },
    {
      name: "purana", at: 567, len: 22, ground: "leaf", leave: { "o*": "bottom", "h*": "bottom", "v*": "bottom" },
      shapes: [SHEET, bar(PO, 1.2, -3, 9.4, 11.3, "haldi"), gate("mouth", 6.75, 8.3, 1.95, "top", "chalk"), disc("one", 6.75, 8.3, 1.72, "leaf")].map((s) => ({ ...s, from: "top" })),
      acts: [{ id: "one", at: 616, len: 40, ease: "glide", to: { y: 10.45 } }],
      type: [
        { text: "Purana", x: 1.800, y: 3.15, size: 104, fill: "leaf", at: 581, out: 611 }, { text: "post office?", x: 1.800, y: 4.15, size: 104, fill: "leaf", at: [592, 596], out: 611 },
        { rides: PO, text: "Sirf", x: 1.800, y: 3.15, size: 104, fill: "leaf", at: 616 }, { rides: PO, text: "zaroori", x: 1.802, y: 4.6, size: 200, wght: 700, fill: "leaf", at: 630 }, { rides: PO, text: "kaam.", x: 1.802, y: 5.95, size: 200, wght: 700, fill: "leaf", at: 641 },
        { rides: "one", out: 654, text: "Invoices", x: 6.75, y: 10.68, size: 84, fill: "chalk", align: "c", at: 590 },
      ],
    },
    {
      name: "mailinfra", at: 658, len: 20, ground: "leaf", leave: { po: "top", mouth: "top" },
      shapes: [
        SHEET, { ...bar("name", -3, 5, 15, 5.7, "leaf"), from: "one" },
        { ...bar("a", -3, -3, 6, 7.4, "leaf"), r: [0, 0, 1.6, 0], from: "left", delay: 4 }, { ...bar("c", 6.7, -3, 5, 7.4, "leaf"), r: [0, 0, 0, 1.6], from: "right", delay: 6 }, { ...bar("b", 3.6, -3, 2.5, 4.3, "leaf"), from: "top", delay: 10 }, { ...bar("o1", 3.6, 1.9, 2.5, 2.5, "haldi"), from: "top", delay: 10 },
        { ...bar("d", -3, 11.3, 4.9, 8, "leaf"), r: [0, 1.6, 0, 0], from: "left", delay: 12 }, { ...bar("old", 5.6, 11.3, 6, 8, "haldi"), from: "right", delay: 15 }, { ...bar("o2", 2.5, 11.3, 2.5, 2.5, "haldi"), from: "bottom", delay: 19 }, { ...bar("e", 2.5, 14.4, 2.5, 5, "leaf"), from: "bottom", delay: 19 },
        ...ENDS.map(([id, g, side]) => ({ ...unbitten({ ...g, id }, side), from: { bottom: "right", top: "bottom" }[id === "g1" ? "bottom" : side], delay: id === "g1" ? 10 : { top: 19, bottom: 15 }[side] })),
        { ...disc("t1", -0.6, 4.7, 0.22, "brick"), from: "left", delay: 40 },
      ],
      acts: [
        ...ENDS.map(([id, g], i) => ({ id, at: 708 + i * 3, len: 10, to: { x: g.x, y: g.y } })),
        { id: "t1", at: 768, len: 40, ease: "hand", to: { x: 4.85 } }, { id: "t1", at: 808, len: 14, ease: "hand", to: { y: 4.2 } },
      ],
      type: [
        { text: "Yeh shehar", x: 0.6, y: 6.45, size: 84, fill: "chalk", at: [670, 675], out: 732 },
        { text: "Mailinfra", x: 0.6, y: 8.1, size: 176, wght: 700, track: -0.03, fill: "chalk", at: 697 },
        { text: "basata hai.", x: 0.6, y: 9.15, size: 84, fill: "chalk", at: [706, 712], out: 732 },
        { text: ".co", x: 6.3, y: 8.1, size: 176, wght: 700, track: -0.03, fill: "haldi", at: 738 },
        { text: "Free mein start karo.", x: 0.6, y: 9.15, size: 84, fill: "chalk", at: 740 },
        { text: "Paise tab, jab kaam kare.", x: 0.6, y: 10.05, size: 84, fill: "chalk", at: 752 },
      ],
    },
  ],
};
for (const p of film.posters) for (const s of p.shapes) if (s.from === "edge") delete s.from;

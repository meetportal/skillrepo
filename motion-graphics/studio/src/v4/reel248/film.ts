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
const lane = ([x, y]: [number, number]) => (y === 1 ? { from: "right", delay: 2 } : y === 7 ? { from: "left", delay: 0 } : y === 12 ? { from: "left", delay: 5 } : x === 7 ? { from: "top", delay: 1 } : { from: "bottom", delay: 3 });
const wall = queue.map(([x, y], i) => {
  const x0 = Math.max(0, x - 0.02), y0 = Math.max(0, y - 0.02);
  return bar(`c${i}`, x0, y0, Math.min(9, x + 1.02) - x0, Math.min(16, y + 1.02) - y0, "brick");
});

const near = (shapes: Shape[], dy = 0) => zoomed(shapes, 2.3, [3, 8], [1.2, 4.5 + dy]);
const BIG = near([office, mouth]);

/** small offices: centre, side of the mouth, frame of arrival */
const S = 2;
type Small = [x: number, y: number, side: "top" | "right" | "bottom" | "left", late: number];
const FIRST = 5;
const SMALL: Small[] = [
  [7.5, 4, "bottom", 40], [1.5, 7, "right", 27], [4.5, 7, "bottom", 23], [7.5, 7, "right", 36],
  [1.5, 10, "bottom", 19], [4.5, 10, "right", 0], [7.5, 10, "left", 31], [1.5, 13, "right", 46], [4.5, 13, "top", 43], [7.5, 13, "bottom", 49],
  [1.5, 16, "top", 55], [4.5, 16, "right", 52], [7.5, 16, "left", 58],
];
const DIR = { top: [0, -1], right: [1, 0], bottom: [0, 1], left: [-1, 0] } as const;
const small = SMALL.flatMap(([x, y, side, late], i): Shape[] => {
  const [dx, dy] = DIR[side], mx = x + (dx * S) / 2, my = y + (dy * S) / 2, back = ({ top: "bottom", bottom: "top", left: "right", right: "left" } as const)[side];
  return [
    { ...bar(`o${i}`, x - S / 2, y - S / 2, S, S, "haldi"), from: i === FIRST ? PO : "point", delay: late },
    i === FIRST ? { ...gate(`h${i}`, mx, my, 0.5, back, "leaf"), from: "inv" } : { ...unbitten(gate(`h${i}`, mx, my, 0.5, back, "leaf"), back), from: "point", delay: late },
  ];
});
/** the few that go out today: from which office, on which frame */
const TODAY: [number, number][] = [[1, 527], [5, 533], [0, 539], [8, 545], [4, 551]];
const few = TODAY.map(([i]) => { const [x, y, side] = SMALL[i]!; return { ...disc(`v${i}`, x + DIR[side][0] * (S / 2 - 0.5), y + DIR[side][1] * (S / 2 - 0.5), 0.02, "brick"), from: "point" }; });
const bites = small.filter((s) => s.id.startsWith("h") && s.id !== `h${FIRST}`).map((s) => {
  const [x, y, side, late] = SMALL[Number(s.id.slice(1))]!, back = ({ top: "bottom", bottom: "top", left: "right", right: "left" } as const)[side];
  return { id: s.id, at: 446 + late + 10, len: 10, to: { x: gate("", x + DIR[side][0], y + DIR[side][1], 0.5, back, "leaf").x, y: gate("", x + DIR[side][0], y + DIR[side][1], 0.5, back, "leaf").y } };
});
/** the wall of traffic falls away to the side it stands on */
const away = Object.fromEntries(near(wall).map((s) => [s.id, s.x < 1.2 ? "left" : s.y < 4.5 ? "top" : s.y > 13.7 ? "bottom" : "right"] as const));
const size = (x: number, y: number, r: number): Partial<Shape> => ({ x, y, w: 2 * r, h: 2 * r, r: R(r) });

/** a fresh sheet of paper: the ground from here to the end */
const ENDS: [string, Shape, "left" | "top" | "bottom"][] = [
  ["g1", gate("g1", 6.1, 3.15, 0.5, "left", "chalk"), "left"], ["g3", gate("g3", 7.6, 11.3, 0.5, "bottom", "chalk"), "bottom"], ["g2", gate("g2", 3.75, 13.8, 0.5, "top", "chalk"), "top"],
];
const SHEET = bar("sheet", 0, 0, 9, 16, "chalk");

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
      shapes: [...near(town), BIG[0]!, { ...unbitten(BIG[1]!, "bottom"), from: "point" }],
      acts: [{ id: "mouth", at: 76, len: 12, to: { y: BIG[1]!.y } }],
      type: [
        { text: "Aapka", x: 1.8, y: 7.4, size: 84, fill: "leaf", at: 75 },
        { text: "ek hi", x: 1.8, y: 9.5, size: 300, wght: 700, fill: "leaf", big: true, at: [90, 95] },
        { text: "post office.", x: 1.8, y: 10.6, size: 84, fill: "leaf", at: [101, 107] },
      ],
    },
    {
      name: "invoices", at: 115, len: 17, ground: "chalk", leave: { big: "top", n: "top", ne: "top", e: "top", w: "top", s: "bottom", sw: "bottom", se: "bottom", e2: "bottom" },
      shapes: [...near([office, mouth], 6.4), ...[0, 1, 2].map((i) => ({ ...disc(`m${i}`, 6.95, 12.5 + i * 2.2, 0.95, "leaf"), from: "bottom" }))],
      acts: [
        ...[[0, 121, 2.95, 3.65, 2.25], [1, 144, 6.45, 6.45, 2.25], [2, 173, 2.75, 8.75, 1.85]].flatMap(([i, at, x, y, r]) => [
          { id: `m${i}`, at: at!, len: 6, ease: "in" as const, to: { y: 10.7 } }, { id: `m${i}`, at: at! + 6, len: 18, to: size(x!, y!, r!) },
        ]),
        { id: "m1", at: 126, len: 14, to: { y: 12.5 } }, { id: "m2", at: 128, len: 14, to: { y: 14.7 } }, { id: "m2", at: 149, len: 14, to: { y: 12.5 } },
      ],
      type: [
        { text: "Invoices", x: 2.95, y: 3.88, size: 84, fill: "chalk", align: "c", at: 135 },
        { text: "Client ke", x: 6.45, y: 6.3, size: 84, fill: "chalk", align: "c", at: [160, 166] },
        { text: "mails", x: 6.45, y: 7.1, size: 84, fill: "chalk", align: "c", at: 170 },
        { text: "Hiring", x: 2.75, y: 8.98, size: 84, fill: "chalk", align: "c", at: 188 },
      ],
    },
    {
      name: "cold email", at: 212, len: 22, ground: "chalk", leave: { m0: "left", m1: "right", m2: "left" },
      shapes: [...near([office, mouth], 6.4), { ...disc("cold", 6.1, 3.2, 4.7, "brick"), from: "top" }],
      type: [
        { text: "Phir aapne", x: 2.6, y: 3.2, size: 104, fill: "chalk", at: [222, 230] },
        { text: "cold email", x: 2.6, y: 4.2, size: 104, fill: "chalk", at: [238, 247] },
        { text: "shuru kiya.", x: 2.6, y: 5.2, size: 104, fill: "chalk", at: [256, 263] },
      ],
    },
    {
      name: "poori list", at: 277, len: 24, ground: "chalk", 
      shapes: [...town.map((s) => ({ ...s, from: "edge" })), office, mouth, ...cars.map((s, i) => ({ ...s, ...(i ? lane(queue[i]!) : { from: "cold" }) }))],
      type: [
        { text: "Poori list,", x: 0.7, y: 3.75, size: 104, fill: "chalk", at: [287, 296], out: 342 },
        { text: "ek hi din mein.", x: 0.7, y: 4.75, size: 104, fill: "chalk", at: [314, 320, 325, 329], out: 342 },
      ],
      acts: cars.map((s, i) => ({ id: s.id, at: 312 + Math.round(way(queue[i]!) * 2.2), len: 7, ease: "soft" as const, to: size(s.x, s.y, 0.5) })),
    },
    {
      name: "jam", at: 344, len: 5, stagger: 0.3, ground: "chalk",
      shapes: [...full, office, { ...mouth, fill: "brick" }, ...wall],
      type: [{ text: "Jam.", x: 0.68, y: 5.75, size: 360, wght: 800, fill: "chalk", big: true, at: 349, in: "cut" }],
    },
    {
      name: "bhi nahi", at: 378, len: 20, ground: "leaf", leave: { mouth: "point" },
      shapes: [...near(full), ...near(wall), ...near([office]), { ...disc("inv", 6.95, 7.5, 1.0, "leaf"), from: "right" }],
      acts: [
        { id: "inv", at: 402, len: 12, ease: "in", to: { y: 5.5 } }, { id: "inv", at: 414, len: 12, ease: "soft", to: { y: 6.1 } },
        { id: "inv", at: 432, len: 8, ease: "in", to: { y: 5.5 } },
      ],
      type: [
        { text: "Ab invoices", x: 1.8, y: 8.7, size: 96, fill: "leaf", at: [388, 394] },
        { text: "bhi nahi", x: 1.8, y: 9.7, size: 96, fill: "leaf", at: [411, 415] },
        { text: "nikal rahe.", x: 1.8, y: 10.7, size: 96, fill: "leaf", at: [421, 428] },
      ],
    },
    {
      name: "naye", at: 446, len: 16, ground: "leaf", leave: { ...away, ...Object.fromEntries(TOWN.map(([id]) => [id, "point"])) },
      shapes: [...small, ...few],
      type: [
        { text: "Naye", x: 0.6, y: 3.2, size: 104, fill: "chalk", at: 478, out: 526 },
        { text: "chhote", x: 0.6, y: 4.2, size: 104, fill: "chalk", at: 488, out: 526 },
        { text: "post office.", x: 0.6, y: 5.2, size: 104, fill: "chalk", at: [505, 511], out: 526 },
        { text: "Roz thodi", x: 0.6, y: 3.2, size: 104, fill: "chalk", at: [531, 539] },
        { text: "gaadiyan.", x: 0.6, y: 4.2, size: 104, fill: "chalk", at: 545 },
      ],
      acts: [...bites, ...TODAY.map(([i, at]) => { const [x, y, side] = SMALL[i]!; return { id: `v${i}`, at, len: 20, to: size(x + DIR[side][0] * 1.5, y + DIR[side][1] * 1.5, 0.36) }; })],
    },
    {
      name: "purana", at: 562, len: 22, ground: "leaf", leave: { "o*": "bottom", "h*": "bottom", "v*": "bottom" },
      shapes: [SHEET, bar(PO, 2.2, -4, 10, 10.2, "haldi"), gate("mouth", 4.2, 6.2, 1.25, "top", "chalk"), disc("one", 4.2, 5.95, 1.0, "leaf")].map((s) => ({ ...s, from: "top" })),
      acts: [{ id: "one", at: 608, len: 26, ease: "glide", to: size(3.8, 9.65, 3) }],
      type: [
        { text: "Purana", x: 2.85, y: 3.2, size: 104, fill: "leaf", at: 577 }, { text: "post office?", x: 2.85, y: 4.2, size: 104, fill: "leaf", at: [592, 597] },
        { text: "Sirf", x: 2.1, y: 8.9, size: 104, fill: "chalk", at: 620 }, { text: "zaroori", x: 2.1, y: 9.9, size: 104, fill: "chalk", at: 630 }, { text: "kaam.", x: 2.1, y: 10.75, size: 104, fill: "chalk", at: 642 },
      ],
    },
    {
      name: "mailinfra", at: 658, len: 20, ground: "leaf", leave: { po: "top", mouth: "top" },
      shapes: [
        SHEET, { ...bar("name", -3, 5, 15, 5.7, "leaf"), from: "one" },
        { ...bar("a", -3, -3, 6, 7.4, "leaf"), from: "left", delay: 10 }, { ...bar("c", 6.7, -3, 5, 7.4, "leaf"), from: "right", delay: 14 }, { ...bar("b", 3.6, -3, 2.5, 4.3, "leaf"), from: "top", delay: 18 }, { ...bar("o1", 3.6, 1.9, 2.5, 2.5, "haldi"), from: "top", delay: 18 },
        { ...bar("d", -3, 11.3, 4.9, 8, "leaf"), from: "left", delay: 24 }, { ...bar("old", 5.6, 11.3, 6, 8, "haldi"), from: "right", delay: 28 }, { ...bar("o2", 2.5, 11.3, 2.5, 2.5, "haldi"), from: "bottom", delay: 32 }, { ...bar("e", 2.5, 14.4, 2.5, 5, "leaf"), from: "bottom", delay: 32 },
        ...ENDS.map(([id, g, side]) => ({ ...unbitten({ ...g, id }, side), from: { left: "top", bottom: "right", top: "bottom" }[side], delay: { left: 18, bottom: 28, top: 32 }[side] })),
        { ...disc("t1", 5.85, 3.15, 0.2, "brick"), from: "point", delay: 48 }, { ...disc("t2", 3.75, 13.55, 0.2, "brick"), from: "point", delay: 52 }, { ...disc("t3", 7.6, 11.6, 0.3, "leaf"), from: "point", delay: 44 },
      ],
      acts: [
        ...ENDS.map(([id, g], i) => ({ id, at: 712 + i * 3, len: 10, to: { x: g.x, y: g.y } })),
        { id: "t1", at: 758, len: 12, ease: "hand", to: { x: 6.4 } }, { id: "t1", at: 770, len: 20, ease: "hand", to: { y: 4.7 } }, { id: "t1", at: 792, len: 90, ease: "linear", to: { x: 1.6 } },
        { id: "t2", at: 776, len: 14, ease: "hand", to: { y: 14.1 } }, { id: "t2", at: 792, len: 34, ease: "hand", to: { x: 5.3 } },
      ],
      type: [
        { text: "Yeh shehar", x: 0.6, y: 6.5, size: 72, fill: "chalk", at: [666, 674], out: 732 },
        { text: "Mailinfra", x: 0.6, y: 8.1, size: 176, wght: 700, track: -0.03, fill: "chalk", at: 697 },
        { text: "basata hai.", x: 0.6, y: 9.1, size: 72, fill: "chalk", at: [706, 712], out: 732 },
        { text: ".co", x: 6.3, y: 8.1, size: 176, wght: 700, track: -0.03, fill: "haldi", at: 738 },
        { text: "Free mein start karo.", x: 0.6, y: 9.1, size: 72, fill: "chalk", at: 740 },
        { text: "Paise tab, jab kaam kare.", x: 0.6, y: 9.9, size: 72, fill: "chalk", at: 752 },
      ],
    },
  ],
};
for (const p of film.posters) for (const s of p.shapes) if (s.from === "edge") delete s.from;

/** The start set. "name" is a sign, "name:state" the same sign after one clean change. Grid -16 to 16, ink inside -14 to 14, gap 1.5 between blocks.
 *  Blocks are drawn in the order they stand here. Cuts (ink "ground") make lines and holes in a block. */
import { all, bar, block, disc, frame, GAP, LIGHT, mirror, ring, shift, solid, turn, wedge, type Sign } from "./shape";

const cutout = (x0: number, y0: number, x1: number, y1: number, r = 0) => block(x0, y0, x1, y1, r, "ground");
const arrow: Sign = { shaft: block(-14, -3, 1.5, 3), head: wedge(14, 0) };
const to = (s: Sign, deg: number) => all(s, (q) => turn(q, deg));
const post = (i: number, top: number, bottom = 14) => block(-14 + i * (25 / 3 + GAP), top, -14 + i * (25 / 3 + GAP) + 25 / 3, bottom);
const ray = (i: number, cx = 0, cy = 0) => turn(block(cx + 9.5, cy - 1.5, cx + 14, cy + 1.5), i * 45, cx, cy);
const half = (x0: number, x1: number, y: number, up = true) => { const r = (x1 - x0) / 2, e = up ? y - r : y + r; return solid([[x0, y], [x0, e, r], [x1, e, r], [x1, y]]); };
const bell: Sign = { body: solid([[-13, 8], [-8.5, 2], [-8.5, -13, 8.5], [8.5, -13, 8.5], [8.5, 2], [13, 8]]), clapper: half(-4, 4, 9.5, false) };
const clock = (h: number, m: number): Sign => ({ face: disc(0, 0, 14), hour: turn(cutout(-1.5, -7, 1.5, 1.5), h, 0, 0), minute: turn(cutout(-1.5, -11, 1.5, 1.5), m, 0, 0) });
const scales = (deg: number): Sign => {
  const at = (x: number) => { const a = (deg * Math.PI) / 180; return [x * Math.cos(a), -9 + x * Math.sin(a)] as const; }, l = at(-9.5), r = at(9.5);
  const pan = ([x, y]: readonly [number, number]) => shift(solid([[-4.5, 0], [4.5, 0], [4.5, 4.5, 4.5], [-4.5, 4.5, 4.5]]), x, y + 7.5);
  return { beam: turn(block(-14, -10.5, 14, -7.5), deg, 0, -9), post: block(-1.5, -5, 1.5, 9.5), foot: block(-8, 11, 8, 14), left: pan(l), right: pan(r) };
};
const train: Sign = { body: solid([[-14, -9], [6.5, -9, 6], [14, 6.5, 3], [-14, 6.5]]), w1: cutout(-11, -5.5, -7, -1), w2: cutout(-4.8, -5.5, -0.8, -1), w3: cutout(1.4, -5.5, 5.4, -1), rail: block(-14, 8, 14, 11) };
const page: Sign = { sheet: solid([[-10, -14], [3.5, -14], [3.5, -7.5], [10, -7.5], [10, 14], [-10, 14]]), corner: solid([[5, -14], [10, -9], [5, -9]]), l1: cutout(-6, -3.5, 6, -1), l2: cutout(-6, 2, 6, 4.5), l3: cutout(-6, 7.5, 1, 10) };
const bin: Sign = { body: solid([[-10.5, -5], [10.5, -5], [8.5, 14], [-8.5, 14]]), s1: cutout(-5, -1, -2, 10), s2: cutout(2, -1, 5, 10), lid: block(-13, -10.5, 13, -6.5), grip: block(-4, -14, 4, -12) };
const sunrays = (ks: number[], cy: number) => Object.fromEntries(ks.map((k) => [`r${k}`, ray(k, 0, cy)]));
const letter: Sign = { body: solid([[-14, -9.2], [0, 2.1], [14, -9.2], [14, 10], [-14, 10]]), flap: solid([[-12.6, -10], [12.6, -10], [0, 0.17]]) };
const lock: Sign = { body: block(-11.5, -2, 11.5, 14, 1.5), bow: bar([[-6.5, -3.5], [-6.5, -12.5, 6.5], [6.5, -12.5, 6.5], [6.5, -3.5]], LIGHT), hole: disc(0, 6, 2.8, "ground") };
const umbrella: Sign = { cloth: half(-14, 14, 0), stick: bar([[0, GAP], [0, 12.5, 3.5], [7, 12.5, 3.5], [7, 8.5]], LIGHT) };
const cup: Sign = { body: solid([[-12, -6], [6.5, -6], [6.5, 9, 6], [-12, 9, 6]]), ear: bar([[8, -3.5], [12.5, -3.5, 3], [12.5, 4, 3], [8, 4]], LIGHT), plate: block(-12, 10.5, 6.5, 13.5), s1: block(-7.5, -14, -4.5, -8.5), s2: block(-1, -14, 2, -8.5) };
const boat: Sign = { hull: solid([[-14, 3], [14, 3], [9, 12], [-9, 12]]), sail: solid([[0.75, -14], [12, 1.5], [0.75, 1.5]]), jib: solid([[-0.75, -9], [-0.75, 1.5], [-9, 1.5]]) };
const flag = (y: number): Sign => ({ pole: block(-12, -14, -9, 14), cloth: solid([[-7.5, y], [13, y], [8, y + 6.5], [13, y + 13], [-7.5, y + 13]]) });
const signal = (go: boolean): Sign => ({ box: block(-7, -14, 7, 5, 3), top: disc(0, -8.5, 3.2, go ? "ground" : "paper"), low: disc(0, -0.5, 3.2, go ? "paper" : "ground"), post: block(-1.5, 6.5, 1.5, 14) });
const day = (i: number) => { const x = -10 + (i % 3) * 7.75, y = -1.5 + Math.floor(i / 3) * 7.5; return cutout(x, y, x + 4.5, y + 4.5); };
const calendar = (days: number[]): Sign => ({ body: block(-14, -5, 14, 14), strip: block(-14, -10.5, 14, -6.5), p1: block(-9, -14, -6, -12), p2: block(6, -14, 9, -12), ...Object.fromEntries(days.map((d) => [`d${d}`, day(d)])) });
const walls = block(-10, -1.5, 10, 13);

export const SIGNS: Record<string, Sign> = {
  // directions
  "arrow": arrow, "arrow:right": arrow, "arrow:down": to(arrow, 90), "arrow:left": to(arrow, 180), "arrow:up": to(arrow, -90),
  "arrow:back": { shaft: bar([[-14, 9], [11, 9, 6], [11, -5, 6], [-3, -5]]), head: wedge(-14, -5, "left", 8, 9.5) },
  "arrow:corner": { shaft: bar([[-9, 14], [-9, -5, 5], [1.5, -5]]), head: wedge(14, -5, "right", 9, 11) },
  "arrow:in": { shaft: block(-1.5, -3, 14, 3), head: wedge(-14, 0, "left") },
  "lift": { up: wedge(-7.3, -12, "up", 6.5, 12), upfoot: block(-10.05, 1.5, -4.55, 12), down: wedge(7.3, 12, "down", 6.5, 12), downfoot: block(4.55, -12, 10.05, -1.5) },
  "exit": { frame: bar([[0, -12.5], [-12.5, -12.5], [-12.5, 12.5], [0, 12.5]], LIGHT), shaft: block(-8, -3, 1.5, 3), head: wedge(14, 0, "right", 9, 11) },
  "exit:in": { frame: bar([[0, -12.5], [-12.5, -12.5], [-12.5, 12.5], [0, 12.5]], LIGHT), shaft: block(3, -3, 14, 3), head: wedge(-9.5, 0, "left", 9, 11) },
  // mail and papers
  "letter": letter,
  "letter:open": { body: shift(letter.body!, 0, 4), flap: solid([[-12.6, -6.7], [0, -15], [12.6, -6.7]]) },
  "folder": { back: solid([[-14, -6], [-14, -11.5, 1.5], [-5, -11.5, 1], [-2.5, -9], [14, -9, 1.5], [14, -6]]), front: block(-14, -4.5, 14, 11.5, 1.5) },
  "folder:open": { back: solid([[-14, 6], [-14, -11.5, 1.5], [-5, -11.5, 1], [-2.5, -9], [10.5, -9, 1.5], [10.5, -2.5], [-11.2, -2.5]]), front: solid([[-9.8, -1], [14.5, -1, 1.5], [10.5, 11.5, 1.5], [-14, 11.5, 1]]) },
  "page": page,
  "page:bill": { ...page, l1: cutout(-6, -3.5, 0, -1), l2: cutout(-6, 2, 0, 4.5), l3: disc(4, 8.5, 2.8, "ground") },
  "calendar": calendar([0, 1, 2, 3, 4, 5]), "calendar:day": calendar([4]),
  // places
  "door": { frame: bar([[-10.5, 14], [-10.5, -12.5], [10.5, -12.5], [10.5, 14]], LIGHT), leaf: block(-7.5, -9.5, 7.5, 14), knob: disc(4, 2.5, 1.6, "ground") },
  "door:open": { frame: bar([[-10.5, 14], [-10.5, -12.5], [10.5, -12.5], [10.5, 14]], LIGHT), leaf: solid([[-7.5, -9.5], [-1, -6], [-1, 14], [-7.5, 14]]), knob: disc(-3, 3.5, 1.3, "ground") },
  "house": { roof: wedge(0, -14, "up", 14, 11), walls, door: cutout(-2.75, 4, 2.75, 13) },
  "window": { a: block(-14, -14, -0.75, -0.75), b: block(0.75, -14, 14, -0.75), c: block(-14, 0.75, -0.75, 14), d: block(0.75, 0.75, 14, 14) },
  "bridge": { deck: block(-14, -8, 14, -3.5), base: block(-14, -2, 14, 11), arch: { ...half(-8.5, 8.5, 11.2), ink: "ground" } },
  "bridge:out": { deck: block(-14, -8, -5, -3.5), deck2: block(5, -8, 14, -3.5), base: block(-14, -2, -5, 11), base2: block(5, -2, 14, 11) },
  "ladder": { left: block(-9, -14, -6, 14), right: block(6, -14, 9, 14), a: block(-4.5, -11, 4.5, -8), b: block(-4.5, -4.2, 4.5, -1.2), c: block(-4.5, 2.6, 4.5, 5.6), d: block(-4.5, 9.4, 4.5, 12.4) },
  // one block, many blocks
  "block": { a: block(-14, -14, 14, 14) },
  "posts": { a: post(0, -14), b: post(1, -14), c: post(2, -14) }, "posts:low": { a: post(0, 8), b: post(1, 8), c: post(2, 8) },
  "stairs": { a: post(0, 5.5), b: post(1, -4), c: post(2, -14) },
  "limit": { bar: block(-14, -14, 14, -11), a: post(0, 5.5), b: post(1, -2), c: post(2, -9.5) },
  // time
  "clock": clock(90, 0), "clock:late": clock(180, 90), "clock:noon": clock(0, 0),
  "sun": { disc: disc(0, 0, 8), ...sunrays([0, 1, 2, 3, 4, 5, 6, 7], 0) },
  "sun:set": { disc: half(-8, 8, 3), ...sunrays([5, 6, 7], 3), land: block(-14, 4.5, 14, 7.5) },
  "hourglass": { top: block(-10.5, -14, 10.5, -11), upper: wedge(0, -0.75, "down", 9, 8.75), lower: wedge(0, 0.75, "up", 9, 8.75), foot: block(-10.5, 11, 10.5, 14) },
  // things
  "bell": bell, "bell:ring": { body: shift(turn(bell.body!, 12, 0, -13), 1.5, 0), clapper: shift(turn(bell.clapper!, 12, 0, -13), -1, 0.4) },
  "lamp": { shade: solid([[-6, -13], [6, -13], [11.5, -2], [-11.5, -2]]), stem: block(-1.5, -0.5, 1.5, 9.5), foot: block(-8, 11, 8, 14) },
  "lamp:on": { shade: solid([[-6, -13], [6, -13], [11.5, -2], [-11.5, -2]]), l: solid([[-12, -0.5], [-3, -0.5], [-3, 9.5], [-14, 9.5]], "paper"), r: solid([[3, -0.5], [12, -0.5], [14, 9.5], [3, 9.5]], "paper"), stem: block(-1.5, -0.5, 1.5, 9.5), foot: block(-8, 11, 8, 14) },
  "bin": bin, "bin:open": { ...bin, lid: turn(bin.lid!, -12, -13, -6.5), grip: turn(bin.grip!, -12, -13, -6.5) },
  "cup": cup, "cup:cold": { body: cup.body!, ear: cup.ear!, plate: cup.plate! },
  "umbrella": umbrella, "umbrella:shut": { cloth: solid([[0, -14], [5.5, 4], [-5.5, 4]]), stick: bar([[0, 5.5], [0, 12.5, 3], [6, 12.5, 3], [6, 9.5]], LIGHT) },
  "chair": { back: block(-10.5, -14, -5.5, 0.5), seat: block(-10.5, 2, 10.5, 7), l1: block(-10.5, 8.5, -7.5, 14), l2: block(7.5, 8.5, 10.5, 14) },
  "bed": { head: block(-14, -10, -11, 11), pillow: block(-9.5, -5.5, -2, -1, 1.5), mattress: block(-9.5, 0.5, 14, 6.5), leg: block(11, 8, 14, 11) },
  "flag": flag(-13), "flag:down": flag(1),
  "plug": { p1: block(-7, -14, -4, -6), p2: block(4, -14, 7, -6), body: solid([[-10, -4.5], [10, -4.5], [10, 7, 6], [-10, 7, 6]]), cord: block(-1.5, 8.5, 1.5, 14) },
  "socket": { plate: block(-14, -14, 14, 14, 1.5), h1: cutout(-7, -4, -4, 4), h2: cutout(4, -4, 7, 4) },
  "boat": boat, "drop": { drop: solid([[0, -14], [15.3, 13, 9], [-15.3, 13, 9]]) },
  "scales": scales(0), "scales:left": scales(-16), "scales:right": scales(16),
  "lock": lock, "lock:open": { ...lock, bow: turn(lock.bow!, -20, -8, -3.5) },
  "search": { lens: ring(-3.5, -3.5, 10.5, 4), grip: bar([[5.4, 5.4], [13, 13]]) },
  "key": { bow: ring(-7.5, 0, 6.5, 3), shaft: block(0.5, -1.5, 14, 1.5), t1: block(6, 3, 8.5, 7), t2: block(11.5, 3, 14, 7) },
  // travel
  "train": train,
  "platform": { roof: block(-14, -12.5, 14, -8.5), post: block(-1.5, -7, 1.5, 3.5), deck: block(-14, 5, 14, 12) },
  "track": { left: block(-9.5, -14, -5.5, 14), right: block(5.5, -14, 9.5, 14), a: block(-4, -10.5, 4, -7.5), b: block(-4, -1.5, 4, 1.5), c: block(-4, 7.5, 4, 10.5) },
  "case": { left: block(-14, -6, -7.5, 12), middle: block(-6, -6, 6, 12), right: block(7.5, -6, 14, 12), grip: bar([[-4.5, -7.5], [-4.5, -12], [4.5, -12], [4.5, -7.5]], LIGHT) },
  "ticket": { main: block(-14, -8, 5, 8), stub: block(6.5, -8, 14, 8), l1: cutout(-10.5, -4, 1.5, -1), l2: cutout(-10.5, 2, -3, 5) },
  "signal": signal(false), "signal:go": signal(true),
  "speaker": { box: block(-14, -5, -7.5, 5), horn: solid([[-6, -5], [6.5, -13], [6.5, 13], [-6, 5]]), wave: block(8, -4.5, 11, 4.5) },
  "speaker:off": { box: block(-14, -5, -7.5, 5), horn: solid([[-6, -5], [6.5, -13], [6.5, 13], [-6, 5]]) },
  "bench": { back: block(-14, -8, 14, -3), seat: block(-14, 1, 14, 5), l1: block(-11, 6.5, -8, 13), l2: block(8, 6.5, 11, 13) },
  // small words
  "tick": { short: bar([[-11, -2.3], [-5.3, 3.4]]), long: bar([[-4.2, 8.7], [12.3, -7.8]]) },
  "cross": { long: bar([[-11.5, -11.5], [11.5, 11.5]]), a: bar([[11.5, -11.5], [3.2, -3.2]]), b: bar([[-3.2, 3.2], [-11.5, 11.5]]) },
  "plus": { long: block(-14, -3, 14, 3), a: block(-3, -14, 3, -4.5), b: block(-3, 4.5, 3, 14) }, "minus": { long: block(-14, -3, 14, 3) },
  "equals": { a: block(-14, -7.5, 14, -1.5), b: block(-14, 1.5, 14, 7.5) }, "equals:not": { a: turn(block(-14, -7.5, 14, -1.5), 0), b: block(-14, 1.5, -3, 7.5), c: block(3, 1.5, 14, 7.5) },
  "wait": { a: block(-10.5, -14, -3, 14), b: block(3, -14, 10.5, 14) }, "go": { a: wedge(13, 0, "right", 14, 23) },
  "dot": { a: disc(0, 0, 5) }, "disc": { a: disc(0, 0, 14) }, "ring": { a: ring(0, 0, 14) }, "frame": { a: frame(0, 0, 14, 14, LIGHT) },
  "question": { hook: bar([[-7.5, -5], [-7.5, -11, 5.5], [7.5, -11, 5.5], [7.5, 0.5, 5.5], [0, 0.5, 2], [0, 6]], 5.6), dot: block(-2.8, 8, 2.8, 14) },
  "alert": { stroke: solid([[-3.6, -14], [3.6, -14], [2.4, 5.5], [-2.4, 5.5]]), dot: block(-3, 8, 3, 14) },
  "mark": { left: block(-13, -10, -7.5, 10), right: block(7.5, -10, 13, 10), wedge: wedge(0, 3, "down", 6, 13) },
};
/** The names of the start set, without what a film adds. */
export const START_SET = new Set(Object.keys(SIGNS));
/** A sign by name. "folder:open" is a state; */
export const sign = (name: string): Sign => {
  const s = SIGNS[name];
  if (!s) { const base = name.split(":")[0]!, like = Object.keys(SIGNS).filter((k) => k.split(":")[0] === base); throw new Error(`no sign "${name}"; ${like.length ? `"${base}" has ${like.join(", ")}` : `there are ${Object.keys(SIGNS).filter((k) => !k.includes(":")).join(", ")}, or add one with addSign`}`); }
  return s;
};
/** A sign of your own: addSign("kite", { body: solid([...]), tail: bar([...]) }). */
export const addSign = (name: string, s: Sign) => { SIGNS[name] = s; return name; };
/** The same sign the other way round: addSign("train:west", mirrored("train")). */
export const mirrored = (name: string): Sign => all(sign(name), mirror);

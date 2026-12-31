import { AbsoluteFill } from "remotion";
import { Film, Item, Print, barWord, lens, meet, row } from ".";

const look = { paper: "#F7F0E1", a: "#EE4F7E", b: "#1E9A66", both: "#1D3339", font: "gabarito", wght: 800 };
const page = (items: Item[], plates?: Film["plates"]): Film => ({ id: "gallery", frames: 60, look, items, plates, rest_from: 0, bed: [], sounds: [] });
const D = meet(330, 330, 420), L = lens(330, 330, D);
const BW = barWord("open", { bar: 80, width: 180, gap: 24, xh: 420 }), bx = 540 - BW.width / 2;
const bars: Item[] = BW.bars.map((b) => ({ ink: "a", kind: "box", x: bx + b.x, y: 1050 + b.y, w: b.w, h: b.h }));
const cap = (say: string): Item => ({ ink: "both", kind: "word", say, x: 540, y: 1780, size: 74 });
/** One part to a page: frame n shows page n. Every item below can be copied into a film. */
export const PAGES: Film[] = [
  page([cap("forms"), { ink: "a", kind: "disc", x: 280, y: 330, r: 200 }, { ink: "b", kind: "ring", x: 780, y: 330, r: 200, line: 60 }, { ink: "b", kind: "box", x: 280, y: 800, w: 400, h: 300, round: 40 }, { ink: "a", kind: "half", x: 780, y: 860, r: 200, side: "top" }, { ink: "a", kind: "quarter", x: 100, y: 1100, r: 380, side: "br" }, { ink: "b", kind: "arch", x: 780, y: 1290, w: 300, h: 400 }]),
  page([cap("word only in the overlap"), { id: "l", ink: "a", kind: "disc", x: 540 - D / 2, y: 820, r: 330 }, { id: "r", ink: "b", kind: "disc", x: 540 + D / 2, y: 820, r: 330 }, { ink: "both", kind: "word", say: "us", cut: true, x: 540 - D / 2 + L.x, y: 890, size: 300 }]),
  page([cap("one word, three colours"), { id: "disc", ink: "a", kind: "disc", x: 540, y: 820, r: 330 }, { ink: "b", kind: "word", say: "through", x: 540, y: 890, size: 290 }]),
  page([cap("hole in one plate"), { ink: "a", kind: "box", x: 540, y: 820, w: 940, h: 560 }, { ink: "a", kind: "word", say: "maybe", cut: true, x: 540, y: 880, size: 320 }, { ink: "b", kind: "disc", x: 800, y: 820, r: 300 }]),
  page([cap("within, outside"), { id: "sun", ink: "a", kind: "disc", x: 540, y: 820, r: 330 }, { ink: "b", kind: "word", say: "inside", within: "sun", x: 540, y: 800, size: 330 }, { ink: "b", kind: "word", say: "outside", outside: "sun", x: 540, y: 1090, size: 300 }]),
  ...[["letters", 0], ["letters", 260], ["rows", 0], ["rows", 200], ["columns", 0], ["halves", 0], ["halves", 180]].map(([split, off]) => page([cap(`shared, ${split}${off ? ", apart" : ""}`), { kind: "shared", say: "match", split: split as "rows", x: 540, y: 820, r: split === "halves" ? 0 : 460, w: split === "halves" ? 960 : 0, h: 620, size: 300, bands: split === "columns" ? 8 : 4, keysA: [{ at: 0, x: -(off as number), y: -(off as number) / 4, curve: "cut" }], keysB: [{ at: 0, x: off as number, y: (off as number) / 4, curve: "cut" }] }])),
  page([cap("shared, no form, 14 px out"), { kind: "shared", say: "nearly", split: "rows", bands: 2, lap: 6, x: 540, y: 880, size: 300, keysB: [{ at: 0, x: 14, y: 6, curve: "cut" }] }]),
  page([cap("shared, half open"), { kind: "shared", say: "match", x: 540, y: 820, r: 460, size: 300, open: 0.5 }]),
  page([cap("plate b out of register"), { ink: "both", kind: "word", say: "Hold\nstill.", x: 540, y: 760, size: 320 }], { b: [{ at: 0, x: 26, y: -16, curve: "cut" }] }),
  page([cap("the ink runs out"), { ink: "a", kind: "box", x: 540, y: 520, w: 940, h: 480, dry: { from: "left", reach: 0.95, rough: 0.5 } }, { ink: "b", kind: "word", say: "dry", x: 540, y: 1360, size: 520, dry: { from: "top", reach: 0.9, rough: 0.5 } }]),
  page([cap("bar word, one plate"), ...bars]),
  page([cap("bar word, both plates"), ...bars, { ink: "b", kind: "path", d: BW.rest, x: bx, y: 1050 }]),
  page([{ id: "p", ink: "a", kind: "disc", x: 160, y: 820, r: 900 }, { id: "q", ink: "b", kind: "disc", x: 920, y: 820, r: 900 }, { ink: "both", kind: "word", say: "agreed", cut: true, within: ["p", "q"], x: 540, y: 880, size: 250 }]),
  page([cap("row: they share one width"), ...[1, 3, 2, 5].map((_, i): Item => ({ ink: i % 2 ? "b" : "a", kind: "disc", y: 820, r: 1, live: () => row({ x0: 70, x1: 1010, gap: -24 }, [1, 3, 2, 5], i) }))]),
];
export const Gallery: React.FC = () => (
  <AbsoluteFill style={{ background: "#fff" }}>{PAGES.map((p, i) => <div key={i} style={{ position: "absolute", left: 6 + (i % 5) * 214, top: 10 + Math.floor(i / 5) * 384, width: 1080, height: 1920, transform: "scale(0.195)", transformOrigin: "0 0" }}><Print film={p} f={20} /></div>)}</AbsoluteFill>
);

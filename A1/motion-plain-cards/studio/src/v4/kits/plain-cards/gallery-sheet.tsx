import { FC } from "react";
import { useCurrentFrame } from "remotion";
import { at, become, Card, CardFilm, carousel, column, cut, deal, fan, Film, flip, gather, grid, grow, heap, leaning, Look, Move, overhand, peek, pull, push, riffle, riffled, row, shrink, signAt, slap, slump, square, stack, standing, swipe, tip, toss, tuck, unfan, useLook, walk, wear } from ".";

const look: Look = useLook({ ground: "#3F5B66", card: "#F7F0DF", ink: "#1F2A33", back: "#E8C15A", font: "hanken", w: 380, h: 520, r: 32, track: -0.02 });
/** Every action once, 90 frames each, the name of it on the table. `NAMES[n]` starts at frame n * 90. */
export const NAMES = ["deal, square", "fan, unfan", "flip", "cut", "riffle", "overhand", "pull, tuck", "swipe", "carousel", "push", "slump", "slap, peek", "wear", "toss, heap", "row, grid", "column", "lean", "grow, shrink", "become, signAt", "walk"] as const;
const L = 90, cards: Card[] = [], moves: Move[] = [], X = 540, Y = 900;
const cast = (n: number, words: string[], extra: Partial<Card> = {}) => words.map((word, i) => { const id = `${n}${word.toLowerCase()}`; cards.push({ id, word, read: false, from: n * L, until: (n + 1) * L, ...extra }); return id; });
const set = (ids: string[], to: ReturnType<typeof stack>) => ids.forEach((card, i) => moves.push({ card, at: 0, first: true, to: to(i, ids.length, look) }));
const five = ["One", "Two", "Three", "Four", "Five"], eight = [...five, "Six", "Seven", "Eight"];
NAMES.forEach((name, n) => {
  const t = n * L, go = (...m: Move[][]) => moves.push(...m.flat());
  if (n === 0) { const c = cast(n, five); go(deal(c, { at: t, each: 7, from: [X, 2400], to: stack(X, Y, { mess: 1 }) }), square(c, { at: t + 60, x: X, y: Y })); }
  if (n === 1) { const c = cast(n, five, { wy: -170, size: 100 }); set(c, stack(X, Y)); go(fan(c, { at: t + 8, x: X, y: Y, spread: 52, radius: 640 }), unfan(c, { at: t + 70 })); }
  if (n === 2) { const c = cast(n, ["Yes"], { back: { word: "No" } }); set(c, stack(X, Y)); go(flip(c, { at: t + 10, len: 20 }), flip(c, { at: t + 50, axis: 90, len: 20 })); }
  if (n === 3) { const c = cast(n, eight); set(c, stack(X, Y)); go(cut(c, { at: t + 10, x: X, y: Y })); }
  if (n === 4) { const c = cast(n, eight); set(c, stack(X, Y)); go(riffle(c, { at: t + 4, x: X, y: Y })); void riffled(c); }
  if (n === 5) { const c = cast(n, eight); set(c, stack(X, Y)); go(overhand(c, { at: t + 6, x: X, y: Y })); }
  if (n === 6) { const c = cast(n, five); set(c, stack(X, Y)); go(pull(c[2]!, { at: t + 6, to: { x: X, y: Y, lv: 5 }, deck: c.slice(3) }), tuck(c[2]!, { at: t + 50, x: X, y: Y, over: c[0]!, lv: 1, above: [c[1]!] })); }
  if (n === 7) { const c = cast(n, ["Three", "Two", "One"]), to = (i: number) => ({ x: X, y: Y - 34 * (2 - i), s: 1 - 0.07 * (2 - i), lv: i }); set(c, to as never); go(swipe(c, { at: t + 20, to: to as never }), swipe([c[2]!, c[0]!, c[1]!], { at: t + 52, to: to as never, side: -1 })); }
  if (n === 8) { const c = cast(n, five); go(carousel(c, { at: 0, show: 0, y: Y, cut: true }), carousel(c, { at: t + 15, show: 1, y: Y }), carousel(c, { at: t + 42, show: 4, y: Y, len: 22 })); }
  if (n === 9) { const c = cast(n, ["Here", "Now"]); set(c, at([[620, Y], [-260, Y]])); moves.push({ card: c[1]!, at: t + 10, len: 30, to: { x: 400 }, curve: "slide" }); go(push(c[0]!, { by: c[1]!, at: t + 10, len: 30, dir: "right" })); }
  if (n === 10) { const c = cast(n, eight); set(c, stack(380, 760, { mess: 0.4 })); go(tip(c, { at: t + 6 }), slump(c, { at: t + 20, far: 360, down: 420 })); }
  if (n === 11) { const c = cast(n, ["Calm", "Bang"]); set([c[0]!], stack(X, Y)); go(slap(c[1]!, { at: t + 14, to: { x: X + 20, y: Y + 16, rot: 7, lv: 1 }, knock: [c[0]!] }), peek(c[1]!, { at: t + 40, side: 90 })); }
  if (n === 12) { const c = cast(n, ["Again"], { s: 1.5 }); set(c, () => ({ x: X, y: Y, s: 1.5 })); [0.25, 0.5, 0.75, 1].forEach((to, i) => go(wear(c[0]!, { at: t + 10 + i * 18, to }))); }
  if (n === 13) { const c = cast(n, five); go(deal(c, { at: t, each: 5, from: [X, 2400], to: heap(X, Y) }), toss(c[4]!, { at: t + 55, x: 1500, y: 500 })); }
  if (n === 14) { const c = cast(n, ["Salt", "Oil", "Egg", "Rye"]); set(c, stack(X, Y)); go(gather(c, { at: t + 8, to: row(X, Y, { s: 0.6, gap: 16, step: 250 }) }), gather(c, { at: t + 50, to: grid(X, Y, { cols: 2, s: 0.9 }) })); }
  if (n === 15) { const c = cast(n, ["Mon", "Tue", "Wed", "Thu"], { wy: -195, size: 88 }); set(c, stack(X, Y)); go(gather(c, { at: t + 10, each: 3, to: column(X, Y, { step: 150 }) })); }
  if (n === 16) { const c = cast(n, ["You", "Me"]); set(c, (i) => standing(i ? 760 : 320, 1160)(i, 2, look)); moves.push({ card: c[1]!, at: t + 20, len: 16, to: leaning(510, 1160, -14)(0, 1, look), curve: "fall", hit: "card" }); }
  if (n === 17) { const c = cast(n, ["Open"], { color: "#E8C15A" }); set(c, () => ({ x: X, y: Y, s: 0.8 })); go(grow(c[0]!, { at: t + 12, word: { fs: 300, wy: -240 } }), shrink(c[0]!, { at: t + 54, to: { x: X, y: Y, s: 1 }, word: { fs: 130 } })); }
  if (n === 18) { const c = cast(n, ["Sun"], { back: { color: "#E8553A" }, turn: 180, w: 380, hh: 380, r: 190 }), p = signAt("become.", ".", "hanken", 200, { track: look.track }); set(c, () => ({ x: X, y: 700 })); go(become(c[0]!, { at: t + 8, w: 380, hh: 520, r: 32 }), become(c[0]!, { at: t + 40, w: 380, hh: 380, r: 190 })); moves.push({ card: c[0]!, at: t + 60, len: 16, to: { x: X + p.x, y: 1200 + p.y, s: (p.w * 1.1) / 380 }, hit: "pluck" }); }
  if (n === 19) { const c = cast(n, ["Here", "There", "Home"]); set(c, (i) => ({ x: X + i * 560, y: Y })); go(walk([[c[0]!], [c[1]!], [c[2]!]], { at: t + 12, show: 1, step: 560 }), walk([[c[0]!], [c[1]!], [c[2]!]], { at: t + 34, show: 2, step: 560 }), walk([[c[0]!], [c[1]!], [c[2]!]], { at: t + 56, show: 0, step: 560, len: 18 })); }
});
export const gallery: Film = { id: "gallery", frames: NAMES.length * L, look, cards, moves, rest_from: 1, texts: [{ say: "become", x: X - 30, y: 1200, size: 200, at: 18 * L, out: 19 * L, color: "#F7F0DF", read: false } as never, ...NAMES.map((say, n) => ({ say, x: 540, y: 1660, size: 70, at: n * L, out: (n + 1) * L, color: "#F7F0DF", read: false }))] };
export const Gallery: FC = () => <CardFilm film={gallery} f={useCurrentFrame()} />;

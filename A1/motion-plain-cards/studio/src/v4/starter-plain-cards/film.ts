import { deal, fan, Film, flip, grow, Look, pull, square, stack, unfan, useLook } from "../kits/plain-cards";

/** Bread, eighteen seconds: three cards are dealt and fanned, the one nobody mentioned is pulled out of the middle and becomes the ground. */
const look: Look = useLook({ ground: "#D9A62E", card: "#FFF9EC", ink: "#33200F", font: "hanken", w: 460, h: 640, r: 40, track: -0.02 });
const T = { deal: -4, square: 84, fan: 104, unfan: 170, pull: 182, flip: 218, grow: 268, last: 340, turn: 374, tidy: 522, end: 540 };
const pack = ["flour", "water", "time", "salt"], [X, Y] = [540, 840];
export const film: Film = {
  id: "starter-plain-cards", frames: T.end, look,
  cards: [
    { id: "flour", word: "Flour", wy: -205, size: 128 },
    { id: "water", word: "Water", wy: -205, size: 128 },
    { id: "time", word: "Time", color: "#33200F", ink: "#FFF9EC", back: { color: "#FFF9EC" }, turn: 180 },
    { id: "salt", word: "Salt", wy: -205, size: 128 },
    { id: "bread", word: "Bread.", back: { color: "#D9A62E" } },
  ],
  moves: [
    ...deal(["flour", "water"], { at: T.deal, each: 25, from: [200, 2500], to: stack(X, Y, { mess: 0.9 }) }),
    ...deal("time", { at: T.deal + 53, from: [200, 2500], faceDown: true, to: () => ({ x: X + 9, y: Y - 8, rot: 4, lv: 2 }) }),
    ...deal("salt", { at: T.deal + 58, from: [200, 2500], to: () => ({ x: X - 6, y: Y + 4, rot: -3, lv: 3 }) }),
    ...square(pack, { at: T.square, x: X, y: Y }),
    ...fan(pack, { at: T.fan, x: X, y: Y, spread: 42, radius: 760 }),
    ...unfan(pack, { at: T.unfan }),
    ...pull("time", { at: T.pull, to: { x: X, y: Y, lv: 4 }, deck: ["salt"] }),
    ...flip("time", { at: T.flip, len: 14 }),
    ...grow("time", { at: T.grow, word: { fs: 400, wy: -420 } }),
    ...deal("bread", { at: T.last, from: [900, 2500], faceDown: true, to: () => ({ x: 540, y: 1070, rot: -4, lv: 0 }) }),
    ...flip("bread", { at: T.turn, dir: -1 }),
    { card: "bread", at: T.tidy, len: 5, to: { rot: 0 }, curve: "soft", hit: "tap" },
  ],
  texts: [],
  rest_from: T.turn + 12,
  bed: [{ from: 0, to: 275, chord: ["D3", "A3", "F#4"], db: -42, fade: 30 }, { from: 260, to: 540, chord: ["G2", "D3", "B3"], db: -42, fade: 30 }],
  notes: ["D4", "F#4", "A4", "B4"],
};

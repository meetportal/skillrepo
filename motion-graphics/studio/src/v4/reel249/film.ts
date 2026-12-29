import { Film, hug, letterOf, place } from "../kits/one-control/film";
import { keysOf, Edit } from "../kits/one-control/film";

/* Closer. One control seen from far, near, nearest, and from far again. Frames are taken from the waveform of the voice. */
export const T = { up: 2, tick: 46, closer: 82, spam: 133, dive: 183, there: 230, past: 254, cut: 292, real: 312, press: 374, caret: 396, type: 434, only: 462, warm: 502, back: 538, inbox: 560, far: 612, open: 668, dotco: 738, pay: 764, last: 815, end: 840 };
const face = "onest", M = { face };
export const Y = 820;
export const S = { state: 124, address: 100, label: 46, name: 132, offer: 88, fine: 53 };
export const ADDRESS = { say: "you@yourbrand.co", in: T.dive + 8, out: T.cut + 4, size: S.address, wght: 560, own: true, loose: true, last: T.dive + 8 };
const far = 0.42, base = { x: 540, y: Y, w: 1100, h: 300, r: 150, fill: "body", o: 1 };
const film0 = { face } as Film;
export const LINE = place(film0, ADDRESS, base)[0]!;
export const AT = letterOf(LINE, 3), D0 = letterOf(LINE, 4), D1 = letterOf(LINE, 15);
/** the domain never moves in the world: the control closes round it */
export const DX = D0.x0;
const dw = D1.x1 - D0.x0, dx = (D0.x0 + D1.x1) / 2;
export const NEW = "yourbrand-mail.co";
const nw = hug(M, { say: NEW, size: S.address, wght: 560 }, 0), nx = DX + nw / 2;
const AIR = 92, NEAR = 1.24;
/** a view in which the point x, y stands at the optical centre of the frame, 820 from the top */
const on = (x: number, y: number, s: number): [number, number, number] => [x, y + 140 / s, s];
export const EDITS: Edit[] = [{ at: T.caret, to: 9 }, { at: T.type, type: "-mail", pace: 3.4 }];
const keys = keysOf(EDITS, 4);
const sent = hug(M, { say: "Sent", size: S.state }, 0), spam = hug(M, { say: "Sent to spam.", size: S.state }, AIR), inbox = hug(M, { say: "Sent to the inbox.", size: S.state }, AIR);
export const CARD = { top: 440, w: 900, h: 560, tall: 688, pad: 76 };

export const film: Film = {
  id: "249-english-one-control", frames: T.end, rest_from: T.pay, face,
  look: { ground: "#C6D2C3", body: "#FBFAF4", ink: "#17201B", live: "#FF6426", on: "#17201B", quiet: "#5E6A61" },
  forms: [
    { at: 0, x: 540, y: Y, w: sent + 2 * AIR, h: 232, r: "full" },
    { at: T.tick - 6, w: sent + 2 * AIR + 130, len: 16 },
    { at: T.spam, w: spam, len: 18 },
    { at: T.dive, w: base.w, h: base.h, len: 24 },
    { at: T.cut, x: dx, w: dw + 2 * AIR - 20, h: 232, len: 18 },
    { at: T.real, y: Y - 38, h: 322, r: 96, len: 18 },
    { at: T.type, x: nx, w: nw + 2 * AIR - 20, len: 26 },
    { at: T.back, x: nx, y: Y, w: sent + 2 * AIR, h: 232, r: "full", fill: "live", len: 20 },
    { at: T.inbox, w: inbox, len: 18 },
    { at: T.far, w: 268, len: 18 },
    { at: T.open, y: CARD.top + 396, w: CARD.w - 2 * CARD.pad, h: 176, len: 20 },
  ],
  more: {
    card: [
      { at: 0, x: nx, y: Y, w: 268, h: 232, r: "full", fill: "live", o: 0 },
      { at: T.open - 1, o: 1, curve: "cut" },
      { at: T.open, y: CARD.top + CARD.h / 2, w: CARD.w, h: CARD.h, r: 108, fill: "body", len: 22 },
      { at: T.pay - 6, y: CARD.top + CARD.tall / 2, h: CARD.tall, len: 18 },
    ],
  },
  says: [
    { say: "Sent", in: 0, out: T.spam + 3, size: S.state, side: "l", dx: AIR, how: "cut", go: "cut" },
    { say: "Sent to spam.", in: [T.spam + 3, T.spam + 3, T.spam + 8], out: T.dive + 4, size: S.state, side: "l", dx: AIR, own: true },
    ADDRESS,
    { say: "Your real domain", in: [T.real + 14, T.real + 21, T.real + 29], out: T.press + 2, size: S.label, wght: 520, side: "l", dx: AIR - 8, dy: -88, color: "quiet" },
    { say: "yourbrand.co", in: T.cut + 6, out: T.type, size: S.address, wght: 560, side: "l", dx: AIR - 10, dy: 38, own: true },
    { say: NEW, in: T.type + 24, out: T.back + 2, size: S.address, wght: 560, side: "l", dx: AIR - 10, dy: 38, own: true },
    { say: "Only for sending", in: [T.only, T.only + 9, T.only + 17], out: T.warm + 2, size: S.label, wght: 520, side: "l", dx: AIR - 8, dy: -88, color: "quiet" },
    { say: "Warmed up", in: [T.warm + 4, T.warm + 14], out: T.back + 2, size: S.label, wght: 520, side: "l", dx: AIR - 8, dy: -88, color: "ink" },
    { say: "Sent", in: T.back + 6, out: T.inbox + 2, size: S.state, side: "l", dx: AIR, go: "cut", own: true },
    { say: "Sent to the inbox.", in: [T.inbox + 2, T.inbox + 4, T.inbox + 11, T.inbox + 18], out: T.far + 2, size: S.state, side: "l", dx: AIR, own: true },
    { say: "Set up by", in: T.open + 7, out: T.end, size: 50, wght: 520, side: "l", dx: CARD.pad, dy: 112, edge: "t", color: "quiet", within: "card" },
    { say: "Mailinfra.co", in: T.open + 9, out: T.end, last: T.dotco + 8, size: S.name, wght: 640, side: "l", dx: CARD.pad, dy: 222, edge: "t", within: "card", own: true },
    { say: "Start free", in: T.open + 11, out: T.end, size: S.offer, wght: 620, color: "on" },
    { say: "Only pay when it works.", in: [T.pay, T.pay + 11, T.pay + 21, T.pay + 26, T.pay + 30], out: T.end, size: S.fine, wght: 540, side: "l", dx: CARD.pad, dy: 580, edge: "t", within: "card" },
  ],
  presses: [{ at: T.press, depth: 0.03 }, { at: T.last, depth: 0.045 }],
  lens: [
    { at: 0, v: on(540, Y, 1.5) },
    { at: T.up, v: on(540, Y, far), len: 26 },
    { at: T.closer, v: on(540, Y, 1), len: 26 },
    { at: T.dive, v: [AT.x, AT.y + 8, 7.4], len: 44, curve: "hand" },
    { at: T.past, v: on(dx, Y - 20, NEAR), len: 40, curve: "hand" },
    { at: T.type, v: on(nx, Y - 30, 1), len: 26 },
    { at: T.back, v: on(nx, Y, 0.74), len: 24 },
    { at: T.far, v: on(nx, Y, far), len: 24 },
    { at: T.open, v: on(nx, CARD.top + CARD.tall / 2 + 30, 1), len: 24 },
  ],
  grounds: [["celadon", 0]],
  bed: [
    { from: 0, to: T.dive, chord: ["D2", "A2", "E3"], db: -37, bright: 0.22, fade: 24 },
    { from: T.dive - 10, to: T.type, chord: ["B1", "F#2", "D3"], db: -35, bright: 0.26, fade: 30 },
    { from: T.type - 14, to: T.far, chord: ["G2", "D3", "B3"], db: -37, bright: 0.24, fade: 30 },
    { from: T.far - 10, to: T.end, chord: ["D2", "A2", "F#3"], db: -36, bright: 0.28, fade: 30, fall: 40 },
  ],
  sounds: [
    { f: T.up + 9, s: "air", len: 22, db: -33 },
    { f: T.tick + 2, s: "tick", note: "A4", db: -27 },
    { f: T.closer + 9, s: "air", len: 20, db: -33 },
    { f: T.spam + 3, s: "tap", note: "D4", db: -28 },
    { f: T.spam + 15, s: "tap", note: "A3", db: -22 },
    { f: T.dive + 26, s: "air", len: 34, db: -28 },
    { f: T.there - 2, s: "deep", note: "D2", db: -20 },
    { f: T.past + 20, s: "air", len: 30, db: -33 },
    { f: T.cut + 9, s: "tap", note: "B3", db: -25 },
    { f: T.press, s: "click", db: -21 },
    { f: T.caret, s: "tick", note: "D4", db: -28 },
    ...keys.filter((k) => k.do === "type").map((k, i) => ({ f: k.f, s: "key", db: -23 - (i % 2) * 2 })),
    { f: T.warm + 3, s: "stretch", note: "G3", to: "D4", len: 28, db: -29 },
    { f: T.warm + 28, s: "pluck", note: "D4", db: -25 },
    { f: T.back + 10, s: "air", len: 22, db: -34 },
    { f: T.inbox + 18, s: "pluck", note: "A4", db: -24 },
    { f: T.far + 9, s: "tap", note: "D4", db: -27 },
    { f: T.open + 9, s: "tap", note: "D3", db: -24 },
    { f: T.dotco, s: "key", db: -24 }, { f: T.dotco + 4, s: "key", db: -26 }, { f: T.dotco + 8, s: "key", db: -24 },
    { f: T.last, s: "click", db: -23 }, { f: T.last + 2, s: "glass", note: "D5", db: -27 },
  ],
};

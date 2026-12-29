import { Film, hug, letterOf, place } from "../kits/one-control/film";
import { keysOf, Edit } from "../kits/one-control/film";

/* Closer. One control seen from far, near, nearest, and from far again. Frames are taken from the waveform of the voice. */
export const T = { up: 2, tick: 46, closer: 82, spam: 133, dive: 183, read: 200, there: 230, past: 252, cut: 268, real: 312, press: 374, caret: 396, type: 434, only: 462, warm: 502, back: 536, inbox: 564, far: 612, open: 668, start: 700, pay: 764, end: 840 };
const face = "onest", M = { face };
export const Y = 820;
export const S = { state: 124, address: 95, label: 46, name: 146, offer: 98, fine: 56 };
export const ADDRESS = { say: "you@yourbrand.co", in: T.dive + 4, out: T.cut, size: S.address, wght: 560, own: true, loose: true, last: T.dive + 4 };
const far = 0.42, base = { x: 540, y: Y, w: 980, h: 344, r: 150, fill: "body", o: 1 };
const film0 = { face } as Film;
export const LINE = place(film0, ADDRESS, base)[0]!;
export const AT = letterOf(LINE, 3), D0 = letterOf(LINE, 4), D1 = letterOf(LINE, 15);
/** the domain never moves in the world: the control closes round it */
export const DX = D0.x0;
const dw = D1.x1 - D0.x0, dx = (D0.x0 + D1.x1) / 2;
export const NEW = "yourbrand-mail.co";
const nw = hug(M, { say: NEW, size: S.address, wght: 560 }, 0), nx = DX + nw / 2;
/** the middle of the new letters, where the warmth starts */
export const HEAT = { x: DX + hug(M, { say: "yourbrand-m", size: S.address, wght: 560 }, 0) + 10, y: Y };
const DULL = "#DCDDD2";
const AIR = 92, NEAR = 1.3;
/** a view in which the point x, y stands at the optical centre of the frame, 820 from the top */
const on = (x: number, y: number, s: number): [number, number, number] => [x, y + 140 / s, s];
export const EDITS: Edit[] = [{ at: T.press + 4, to: 9 }, { at: T.type, type: "-mail", pace: 3.4 }];
const keys = keysOf(EDITS, 4);
const sent = hug(M, { say: "Sent", size: S.state }, 0), spam = hug(M, { say: "Sent to spam.", size: S.state }, AIR), inbox = hug(M, { say: "Sent to inbox.", size: S.state }, AIR);
/** the two blocks of the last picture: same width, same height, one gap */
export const END = { w: 940, h: 316, gap: 26, top: 474, pad: 78, r: 100 };

export const film: Film = {
  id: "249-english-one-control", frames: T.end, rest_from: T.pay, face,
  look: { ground: "#C6D2C3", body: "#FBFAF4", ink: "#17201B", live: "#FF6426", on: "#17201B", quiet: "#5E6A61" },
  forms: [
    { at: 0, x: 540, y: Y, w: sent + 2 * AIR, h: 232, r: "full" },
    { at: T.tick - 6, w: sent + 2 * AIR + 130, len: 16 },
    { at: T.spam, w: spam, len: 18 },
    // the news lands: the control sinks and goes dull until the fix
    { at: T.spam + 8, y: Y + 26, fill: DULL, lift: 0.12, len: 14 },
    { at: T.dive, y: Y, w: base.w, h: 232, len: 16 },
    { at: T.read, h: base.h, len: 24 },
    // the control closes round the domain while its edges are out of sight
    { at: T.cut, x: dx, w: dw + 2 * AIR - 20, h: 232, curve: "cut" },
    { at: T.real, y: Y - 52, h: 322, r: 96, len: 18 },
    { at: T.press + 5, y: Y, h: 232, len: 16 },
    { at: T.type, x: nx, w: nw + 2 * AIR - 20, fill: "body", lift: 1, len: 26 },
    { at: T.only - 5, y: Y - 52, h: 322, len: 16 },
    { at: T.warm + 30, fill: "live", curve: "cut" },
    { at: T.back, x: nx, y: Y + 22, w: sent + 2 * AIR + 130, h: 232, r: "full", lift: 0.6, len: 18 },
    { at: T.inbox + 7, y: Y, w: inbox, lift: 1.5, len: 18 },
    { at: T.far, x: nx + 562 - inbox / 2, y: Y - 128, lift: 1, len: 20 },
    { at: T.open, x: nx, y: END.top + 116, w: END.w, h: 232, r: END.r, len: 20 },
    { at: T.pay - 6, y: END.top + END.h / 2, h: END.h, len: 18 },
  ],
  more: {
    field: [
      // the reply: another voice, so another colour and the other side
      { at: 0, x: nx - 60, y: Y - 104, w: 250, h: 232, r: "full", fill: "body", o: 0 },
      { at: T.far + 7, o: 1, curve: "cut" },
      { at: T.far + 8, x: nx - 562 + 160, y: Y + 128, w: 320, len: 20 },
      { at: T.open, x: nx, y: END.top + 232 + END.gap + END.h / 2, w: END.w, h: END.h, r: END.r, len: 20 },
      { at: T.pay - 6, y: END.top + END.h * 1.5 + END.gap, len: 18 },
    ],
  },
  says: [
    { say: "Sent", in: 0, out: T.spam + 3, size: S.state, side: "l", dx: AIR, how: "cut", go: "cut" },
    { say: "Sent to spam.", in: [T.spam + 3, T.spam + 5, T.spam + 8], out: T.dive + 1, size: S.state, side: "l", dx: AIR, own: true },
    ADDRESS,
    { say: "Your real domain", in: [T.real + 8, T.real + 16, T.real + 24], out: T.press + 2, size: S.label, wght: 520, side: "l", dx: AIR - 10, dy: -74 },
    { say: "At risk", in: T.real + 40, out: T.press + 2, size: S.label, wght: 620, side: "r", dx: 10 - AIR, dy: -74, row: "Your real domain" },
    { say: "yourbrand.co", in: T.cut + 22, out: T.real + 2, size: S.address, wght: 560, side: "l", dx: AIR - 10, own: true },
    { say: "yourbrand.co", in: T.real + 12, out: T.press + 5, size: S.address, wght: 560, side: "l", dx: AIR - 10, dy: 52, own: true },
    { say: NEW, in: T.only + 5, out: T.back + 2, size: S.address, wght: 560, side: "l", dx: AIR - 10, dy: 52, own: true },
    { say: "Only for sending", in: [T.only, T.only + 9, T.only + 17], out: T.back + 2, size: S.label, wght: 520, side: "l", dx: AIR - 10, dy: -74, color: "ink" },
    { say: "Warmed up", in: [T.warm + 4, T.warm + 14], out: T.back + 2, size: S.label, wght: 620, side: "r", dx: 10 - AIR, dy: -74, color: "ink", row: "Only for sending" },
    { say: "Sent", in: T.back + 4, out: T.inbox + 2, size: S.state, side: "l", dx: AIR, go: "cut", own: true },
    { say: "Sent to inbox.", in: [T.inbox + 2, T.inbox + 12, T.inbox + 16], out: T.open + 1, size: S.state, side: "l", dx: AIR, own: true },
    { say: "Set up by", in: T.open + 4, out: T.end, size: 52, wght: 520, side: "l", dx: END.pad, dy: 88, edge: "t", color: "quiet", within: "field" },
    { say: "Mailinfra.co", in: T.open + 5, out: T.end, size: S.name, wght: 640, side: "l", dx: END.pad, dy: 202, edge: "t", within: "field" },
    { say: "Start free", in: [T.open + 2, T.open + 26], out: T.end, size: S.offer, wght: 620, side: "l", dx: END.pad, dy: 116, edge: "t", color: "on" },
    { say: "Only pay when it works.", in: [T.pay, T.pay + 11, T.pay + 21, T.pay + 26, T.pay + 30], out: T.end, size: S.fine, wght: 540, side: "l", dx: END.pad, dy: 232, edge: "t", color: "on" },
  ],
  presses: [{ at: T.press, depth: 0.03 }, { at: T.start + 2, depth: 0.03 }],
  lens: [
    { at: 0, v: on(540, Y, 1.95) },
    { at: T.up, v: on(540, Y, far), len: 28 },
    { at: T.closer, v: on(540, Y, 0.88), len: 26 },
    { at: T.spam + 4, v: on(540, Y, 1.02), len: 14 },
    { at: T.dive - 2, v: on(540, Y, 1), len: 16 },
    { at: T.read, v: [AT.x, AT.y + 18, 7.4], len: 32, curve: "hand" },
    // past the at sign along the letters, and only then out again
    { at: T.past, v: [D0.x0 + 250, Y + 20, 4.6], len: 24, curve: "hand" },
    { at: T.cut + 2, v: on(dx, Y - 10, NEAR), len: 30, curve: "hand" },
    // nearer again, to the one place where it will be changed
    { at: T.press + 6, v: on(D0.x0 + dw * 0.74, Y, 2.3), len: 44, curve: "hand" },
    { at: T.type + 8, v: on(nx, Y - 20, 1), len: 32, curve: "hand" },
    { at: T.back, v: on(nx, Y, far), len: 24 },
    { at: T.inbox, v: on(nx, Y, 1), len: 24 },
    { at: T.far, v: on(nx, Y, 0.8), len: 24 },
    { at: T.open, v: on(nx, END.top + END.h + END.gap / 2, 0.96), len: 24 },
    { at: T.start + 6, v: on(nx, END.top + END.h + END.gap / 2, 1.03), len: 134, curve: "hand" },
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
    { f: T.dive + 5, s: "tick", note: "A4", db: -29 },
    { f: T.read + 18, s: "air", len: 30, db: -28 },
    { f: T.there - 2, s: "deep", note: "D2", db: -20 },
    { f: T.past + 14, s: "air", len: 26, db: -31 },
    { f: T.cut + 27, s: "tap", note: "B3", db: -25 },
    { f: T.real + 40, s: "tap", note: "A3", db: -26 },
    { f: T.press, s: "click", db: -21 },
    { f: T.caret + 8, s: "air", len: 30, db: -34 },
    ...keys.filter((k) => k.do === "type").map((k, i) => ({ f: k.f, s: "key", db: -23 - (i % 2) * 2 })),
    { f: T.warm + 3, s: "stretch", note: "G3", to: "D4", len: 28, db: -29 },
    { f: T.warm + 28, s: "pluck", note: "D4", db: -25 },
    { f: T.back + 8, s: "air", len: 20, db: -33 },
    { f: T.back + 14, s: "tick", note: "A4", db: -27 },
    { f: T.inbox + 9, s: "air", len: 20, db: -33 },
    { f: T.inbox + 19, s: "pluck", note: "A4", db: -24 },
    { f: T.far + 13, s: "tap", note: "D4", db: -25 },
    { f: T.open + 9, s: "tap", note: "D3", db: -24 },
    { f: T.start + 2, s: "click", db: -21 }, { f: T.pay - 1, s: "tap", note: "A3", db: -27 }, { f: T.pay + 36, s: "glass", note: "D5", db: -26 },
  ],
};

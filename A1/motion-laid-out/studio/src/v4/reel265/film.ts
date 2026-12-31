import { Film, addThing, both, disc, heap, jolt, map, row, rr, seg, shifted, without } from "../kits/laid-out";

/** Ek desk ki planning. One desk from above; the tea leaves a ring, and the ring keeps the place. All frames follow the voice. */
const T = { laptop: 20, plan: 46, list: 88, press: 163, sent: 169, storm: 214, phone: 266, ruko: 341, wipe: 371, alag: 430, roz: 487, main: 534, invoice: 574, back: 640, brand: 664, free: 706, paise: 751, jab: 779, end: 840 };

// a glass of tea, seen into: fluted wall, rim, tea, a skin of light
const flute = (c: number, r: number) => { let d = ""; const k = 24, a = (i: number) => (Math.PI * 2 * i) / k; for (let i = 0; i <= k; i++) { const x = c + r * 0.965 * Math.cos(a(i)), y = c + r * 0.965 * Math.sin(a(i)); d += i ? `A${r * 0.15} ${r * 0.15} 0 0 1 ${x.toFixed(1)} ${y.toFixed(1)}` : `M${x.toFixed(1)} ${y.toFixed(1)}`; } return d + "Z"; };
addThing("chai", { span: [3, 3], mat: "china", draw: (w) => { const c = w / 2; return { sil: flute(c, c), parts: [{ d: disc(c, c, c * 0.86), f: "lo" }, { d: disc(c, c, c * 0.8), f: "paper" }, { d: disc(c, c, c * 0.72), f: "mark" }, { d: `M${c - c * 0.56} ${c - c * 0.06}A${c * 0.57} ${c * 0.57} 0 0 1 ${c - c * 0.1} ${c - c * 0.56}`, s: "marklo", sw: 12, cap: "round" }] }; } });
// what the glass leaves: a ring that is not quite closed, and one drop
const arc = (c: number, r: number, a: number, b: number) => { const p = (t: number) => `${(c + r * Math.cos((t * Math.PI) / 180)).toFixed(1)} ${(c + r * Math.sin((t * Math.PI) / 180)).toFixed(1)}`; return `M${p(a)}A${r} ${r} 0 ${b - a > 180 ? 1 : 0} 1 ${p(b)}`; };
addThing("ring", { span: [3, 3], mat: "soft", draw: (w) => { const c = w / 2, r = c * 0.84; return { sil: "", parts: [{ d: arc(c, r, -52, 232), s: "body", sw: 17, cap: "round" }, { d: arc(c, r + 3, 40, 150), s: "body", sw: 25, cap: "round" }, { d: arc(c, r, 247, 262), s: "body", sw: 11, cap: "round" }, { d: disc(c + r * 0.84, c - r * 0.86, 9), f: "body" }] }; } });
// an open laptop: screen, hinge, keys, pad
addThing("laptop", { span: [4, 3], mat: "metal", draw: (w, h) => { const s = h * 0.6, m = 16, k = h - s, rows = h > 300 ? 3 : 2, kh = (k * 0.56) / rows, n = 11, kw = (w - 2 * m - 10) / n; let keys = ""; for (let j = 0; j < rows; j++) for (let i = 0; i < n; i++) keys += rr(m + 5 + i * kw + 2.5, s + k * 0.1 + j * kh + 2.5, kw - 5, kh - 5, 4); return { sil: rr(0, 0, w, h, 16), print: [m + 22, m + 8, w - 2 * m - 44, s - m - 22], parts: [{ d: rr(m, m, w - 2 * m, s - m - 10, 8), f: "mark" }, { d: rr(0, s - 2, w, 5, 0), f: "lo" }, { d: keys, f: "mark" }, { d: rr(w * 0.38, h - k * 0.25, w * 0.24, k * 0.18, 5), f: "lo" }] }; } });
addThing("bill", { span: [3, 2], mat: "paper", draw: (w, h) => { const n = 13, z = w / n; let d = `M0 0H${w}V${h - 12}`; for (let i = n; i > 0; i--) d += `L${((i - 0.5) * z).toFixed(1)} ${h}L${((i - 1) * z).toFixed(1)} ${h - 12}`; return { sil: d + "Z", print: [30, 26, w - 60, h * 0.4], parts: [{ d: seg([30, h * 0.6], [w * 0.62, h * 0.6]) + seg([30, h * 0.73], [w * 0.5, h * 0.73]) + seg([w * 0.8, h * 0.6], [w - 30, h * 0.6]) + seg([w * 0.8, h * 0.73], [w - 30, h * 0.73]), s: "marklo", sw: 7, cap: "round" }] }; } });
addThing("wapas", { span: [3, 2], mat: "paper", draw: (w, h) => ({ sil: rr(0, 0, w, h), print: [w * 0.08, h * 0.38, w * 0.84, h * 0.42], parts: [{ d: rr(w - 74, 20, 52, 60, 3), f: "mark" }, { d: seg([26, 32], [w * 0.4, 32]) + seg([26, 54], [w * 0.3, 54]), s: "paperlo", sw: 7, cap: "round" }] }) });
addThing("phone", { span: [4, 6], mat: "stone", draw: (w, h) => ({ sil: rr(0, 0, w, h, 54), print: [58, 150, w - 116, h * 0.56], parts: [{ d: rr(16, 16, w - 32, h - 32, 40), f: "lo" }, { d: rr(w * 0.4, 38, w * 0.2, 14, 7), f: "body" }, { d: disc(w * 0.27, h - 116, 56), f: "mark" }, { d: disc(w * 0.73, h - 116, 56), f: "paper" }] }) });

const env = Array.from({ length: 24 }, (_, i) => `e${i}`), st = Array.from({ length: 8 }, (_, i) => `s${i}`), back = ["w0", "w1", "w2", "w3"];
const each = (ids: string[], t: (i: number) => object) => Object.fromEntries(ids.map((k, i) => [k, t(i)]));
const RING = { x: 812, y: 1426 };
// rows of three envelopes and a stamp, the stamp changes sides
const rows = (n: number, from: number): [string[], Record<string, string>] => { const key: Record<string, string> = {}, pic: string[] = []; for (let j = 0; j < n; j++) { const a = String.fromCharCode(65 + j * 3), b = String.fromCharCode(66 + j * 3), c = String.fromCharCode(67 + j * 3), s = String.fromCharCode(97 + j); key[a] = env[from + j * 3]!; key[b] = env[from + j * 3 + 1]!; key[c] = env[from + j * 3 + 2]!; key[s] = st[(from + j * 3) / 3]!; pic.push(j % 2 ? s + a + a + b + b + c + c : a + a + b + b + c + c + s); } return [pic, key]; };
const [r1, k1] = rows(2, 0), [r2, k2] = rows(1, 6), [r3, k3] = rows(2, 9);
const top = (r: number) => ({ top: 6 + 136 * r });

export const film: Film = {
  id: "265-hinglish-laid-out",
  frames: T.end,
  rest_from: T.jab + 12,
  look: { ground: "#63B593", ink: "#0F2F2B", paper: "#FFF9EC", a: "#1C6A59", b: "#CFEBD9", c: "#E58B38", font: "archivo", wght: 780, shadow: 0.24 },
  grid: { cell: 120, gap: 16, x: 540 },
  things: {
    ring: { kind: "ring", body: "#8E4A1C", noShadow: true, set: true, quiet: true },
    // the plan
    badi: { word: "Badi" }, planning: { word: "planning" },
    bill: { kind: "bill", say: "Invoice", mark: "a" },
    laptop: { kind: "laptop", body: "ink", mark: "a", color: "paper", say: "aapkabrand.com" },
    book: { kind: "notebook", span: [3, 3], body: "a", mark: "paper" }, glasses: { kind: "glasses", span: [3, 1], body: "ink", mark: "b" },
    pencil: { kind: "pencil", span: [4, 1], body: "b", mark: "a" }, clip: { kind: "clip", span: [1, 2], body: "paper" }, eraser: { kind: "eraser", body: "paper", mark: "a" }, coin: { kind: "coin", body: "paper", mark: "a" },
    tape: { kind: "tape", body: "b", mark: "a" }, ruler: { kind: "ruler", span: [5, 1], body: "paper" }, key: { kind: "key", span: [2, 1], body: "ink" }, pen: { kind: "pen", span: [3, 1], body: "ink", mark: "b" },
    bis1: { kind: "biscuit", body: "paper" }, bis2: { kind: "biscuit", body: "paper" }, bis3: { kind: "biscuit", body: "paper" }, button: { kind: "button", body: "a" }, box: { kind: "matchbox", body: "paper", mark: "a" }, leaf: { kind: "leaf", span: [2, 1], body: "a" }, lock: { kind: "lock", body: "ink", mark: "b" },
    // the list
    poori: { word: "Poori" }, list: { word: "list", wght: 700 }, send: { kind: "sign", say: "Send", body: "ink", color: "paper" },
    ...each(env, () => ({ kind: "envelope", mark: "a", over: true })), ...each(st, (i) => ({ kind: "stamp", body: "b", mark: "a", over: true, set: true, ...(i ? {} : {}) })),
    ...each(back, (i) => ({ kind: "wapas", say: "Wapas", set: i !== 3, mark: "a", body: i % 2 ? "b" : "paper", over: true })),
    // the glass and what lies on everything
    chai: { kind: "chai", body: "b", mark: "c", over: true },
    phone: { kind: "phone", size: [528, 900], body: "ink", mark: "a", color: "paper", over: true, say: [{ t: "Client", size: 62, wght: 560 }, { t: "Invoice", size: 114 }, { t: "kahan", size: 114 }, { t: "hai?", size: 114 }] },
    ruko: { kind: "sign", say: "Ruko.", size: [936, 392], over: true },
    edge: { kind: "ruler", size: [130, 2200], body: "paper", over: true, set: true },
    // the new plan
    alag: { word: "Alag domains" }, cold: { word: "Cold" }, email: { word: "email" }, ke: { word: "ke liye" },
    d1: { kind: "laptop", span: [4, 2], body: "b", mark: "paper", say: "aapkabrand.in" }, d2: { kind: "laptop", span: [4, 2], body: "b", mark: "paper", say: "aapkabrand.co" }, d3: { kind: "laptop", span: [4, 2], body: "b", mark: "paper", say: "aapkabrand.net" },
    rozw: { word: "Roz" }, th1: { word: "thoda" }, th2: { word: "thoda" },
    ...each(["m0", "m1", "m2"], () => ({ kind: "envelope", mark: "a" })), ...each(["n0", "n1", "n2"], () => ({ kind: "stamp", body: "b", mark: "a" })),
    sirf: { word: "Sirf" }, inv: { word: "invoices" },
    brand: { word: "Mailinfra", track: 0.012 }, free: { kind: "sign", say: "Free mein start karo." }, url: { kind: "sign", say: "mailinfra.co", body: "ink", color: "paper" },
    paise: { word: "Paise tab," }, jab: { word: "jab", track: 0.01 }, kaam: { word: "kaam" }, kare: { word: "kare." },
  },
  lays: {
    only: row(["chai"], RING), ring: row(["ring"], RING),
    two: map(["LLLLCCC", "LLLLCCC", "LLLLCCC"], { L: "laptop", C: "chai" }, top(9)),
    plan: map(["ttgggxx", "ttccccq", "BBBBiii", "BBBBiii", "PPPPPPP", "PPPPPPP", "nnnlleo", "nnnll1o", "nnnkkbu", "LLLLCCC", "LLLLCCC", "LLLLCCC", "ppp23vv", "rrrrrzz"].map((r) => r), { t: "tape", g: "glasses", x: "box", c: "pencil", q: "coin", B: "badi", i: "bill", P: "planning", n: "book", l: "lock", e: "eraser", o: "clip", "1": "button", k: "key", b: "bis1", u: "bis2", L: "laptop", C: "chai", p: "pen", "2": "bis3", "3": "s7", v: "leaf", r: "ruler", z: "e23" }, top(0)),
    l1: map(r1, k1, top(0)), l2: map(r2, k2, top(6)), l3: map(r3, k3, top(12)),
    head: map(["PPPPPaa", "PPPPPbb", "ccddlll", "eefflll"], { P: "poori", l: "list", a: "e15", b: "e16", c: "e17", d: "e18", e: "e19", f: "e20" }, top(2)), kept: without("head", ["e15", "e16", "e17", "e18", "e19", "e20"]), go: map(["iiiSSSS", "iiiSSSS"], { i: "bill", S: "send" }, top(7)),
    full: both("head", "l1", "l2", "go", "two", "l3"), sent: both("kept", "go", "two"),
    knocked: jolt("sent", [560, 1000], { power: 150, turn: 30, reach: 1100, seed: 3 }),
    pile: heap([...env.slice(0, 21), "w0", "w1", ...st.slice(0, 5), "w2", "w3"], { w: 1080, h: 1880, y: 940, seed: 5, turn: 40 }),
    storm: both("ring", "knocked", "pile"), call: row(["phone"], { x: 540, y: 800 }), called: both("storm", "call"), stop: row(["ruko"], { x: 540, y: 760 }), stopped: both("called", "stop"),
    // again, in the same places
    a0: map(["TTTTTTT", "1111...", "1111...", "2222...", "2222...", "3333...", "3333..."], { T: "alag", "1": "d1", "2": "d2", "3": "d3" }, top(2)),
    a1: map(["CCC", "EEE", "KKK"], { C: "cold", E: "email", K: "ke" }, { x: 812, top: 414 }), cold: both("ring", "a1"),
    alag: both("ring", "a0", "a1"), bare: both("ring", "a0"),
    r0: map(["TTTTTTT", "1111RRR", "1111mmn", "2222AAA", "2222kko", "3333BBB", "3333jjp"], { T: "alag", "1": "d1", "2": "d2", "3": "d3", R: "rozw", A: "th1", B: "th2", m: "m0", k: "m1", j: "m2", n: "n0", o: "n1", p: "n2" }, top(2)),
    roz: both("ring", "r0"),
    lap: map(["LLLL"], { L: "laptop" }, { cell: [120, 392], x: 336, top: 1230 }), main: both("roz", "lap"),
    low0: map(["iiiSS..", "iiiVVVV"], { i: "bill", S: "sirf", V: "inv" }, top(12)), sirf0: both("main", "low0"), low: map(["iiiSSkk", "iiiVVVV"], { i: "bill", S: "sirf", V: "inv", k: "key" }, top(12)), sirf: both("main", "low"),
    name1: map(["TTTTTTT"], { T: "brand" }, top(2)), rest: without("sirf", ["alag"]), named: both("rest", "name1"), clear: both("ring", "name1"),
    e1: map(["BBBBBBB", "FFFFFFF", "UUUUUUU"], { B: "brand", F: "free", U: "url" }, top(5)), free: both("ring", "e1"),
e2: map(["PPPP..."], { P: "paise" }, top(8)), paise: both("free", "e2"),
    e3: map([".....jj", "KKKK...", "RRRR...", "RRRR..."], { j: "jab", K: "kaam", R: "kare" }, top(8)), jab: both("paise", "e3"), done: both("jab", "only"), pay: map(["....c.."], { c: "coin" }, top(8)), last: both("done", "pay"),
  },
  acts: [
    { at: 0, lay: "only", how: "cut" },
    { at: T.laptop, lay: "two", from: "left", len: 15, tilt: 6 },
    { at: T.plan, lay: "plan", step: 1.4, len: 13, order: ["badi", "planning", "bill", "book", "pen", "lock", "ruler", "glasses", "tape", "pencil"], but: { badi: "slide", planning: "slide" } },
    { at: T.list, lay: "full", step: 1.3, len: 12, order: "up", out: "right", room: 3, but: { bill: "place" } },
    { at: T.sent, lay: "sent", out: "up", len: 15, step: 0.6, order: [...env, ...st] },
    { at: T.storm, lay: "storm", how: "drop", step: 1.2, len: 9, room: 0, but: { ring: "cut", poori: "slide", list: "slide", send: "slide", bill: "slide", laptop: "slide", chai: "slide" } },
    { at: T.phone, lay: "called", from: "down", len: 16, tilt: 0 },
    { at: T.ruko, lay: "stopped", how: "drop", len: 8 },
    { at: T.alag - 24, lay: "ring", how: "cut" },
    { at: T.alag - 14, lay: "cold", from: "right", step: 6, len: 13, tilt: 5 },
    { at: T.alag + 12, lay: "alag", step: 6, len: 14, room: 0, from: "left", tilt: 7, order: ["d1", "alag", "d2", "d3"] },
    { at: T.roz - 9, lay: "bare", out: "right" },
    { at: T.roz, lay: "roz", from: "right", len: 12, order: ["rozw", "m0", "n0", "th1", "m1", "n1", "th2", "m2", "n2"], step: 4.6, tilt: 5 },
    { at: T.main, lay: "main", how: "place", from: "left", len: 17 },
    { at: T.main + 28, lay: "sirf0", from: "down", len: 13, step: 6, order: ["bill", "sirf", "inv"], tilt: 6 },
    { at: 608, lay: "sirf", from: "right", len: 12, tilt: 0 },
    { at: T.brand - 8, lay: "rest", out: "up" },
    { at: T.brand, lay: "named", from: "right", len: 14 },
    { at: T.free - 12, lay: "clear", out: "near", len: 13 },
    { at: T.free, lay: "free", out: "near", from: "right", len: 15, order: ["brand", "free", "url"], step: 7, room: 2, tilt: 0 },
    { at: T.paise, lay: "paise", from: "left", len: 12 },
    { at: T.jab, lay: "jab", from: { jab: "right", kaam: "left", kare: "left" }, len: 10, step: 4 },
    { at: T.jab + 8, lay: "done", how: "place", from: "right", len: 18 },
    { at: T.jab + 38, lay: "last", how: "place", from: "right", len: 14 },
  ],
  moves: [
    { at: 0, id: "chai", lift: 420, rot: -16, len: 1, curve: "cut" }, { at: 1, id: "chai", lift: 0, rot: 0, len: 9, curve: "fall" },
    { at: T.storm + 7, id: "chai", x: -190, y: 250, rot: 24, len: 13 },
    { at: T.press, id: "send", s: 0.94, len: 9, back: true },
    ...[283, 303, 318].flatMap((at) => [0, 1, 2].map((i) => ({ at: at + i * 3, id: "phone", rot: i % 2 ? -1.6 : 1.6, x: i % 2 ? -7 : 7, len: 3, back: true }))),
  ],
  sweeps: [{ at: T.wipe, len: 27, dir: "right", tool: "edge", chain: false, ids: ["edge", "poori", "list", "send", "bill", "laptop", "chai", ...env, ...st, ...back, "phone", "ruko"] }],
  lens: [
    { at: 0, v: [812, 1426, 1.95], len: 0 }, { at: T.laptop - 2, v: [540, 1400, 1.08], len: 24 }, { at: T.plan, v: [540, 820, 1], len: 28 },
    { at: T.main - 2, v: [540, 1440, 1.06], len: 26 }, { at: T.back, v: [540, 820, 1], len: 28 }, { at: T.free, v: [540, 1190, 1], len: 28 },
  ],
  tune: ["E3", "B3", "G3", "D4", "E4", "A3"],
  bed: [
    { from: 0, to: 160, chord: ["E2", "B2", "G3"], db: -38, fade: 14, fall: 8 },
    { from: 418, to: 640, chord: ["C2", "G2", "E3"], db: -39, fade: 30, fall: 20 },
    { from: 640, to: T.end, chord: ["G2", "D3", "B3"], db: -37, fade: 26, fall: 26 },
  ],
  sounds: [
    { f: 9, s: "set_china", note: "E3", db: -16 },
    { f: T.press + 4, s: "click", db: -14 }, { f: T.sent + 4, s: "air", len: 20, db: -20 },
    { f: T.storm + 8, s: "thud", note: "E2", db: -13 }, { f: T.storm + 6, s: "slide", len: 12, db: -22 },
    ...[283, 303, 318].map((f) => ({ f, s: "rim", note: "E3", db: -17 })), { f: T.ruko + 8, s: "thud", note: "B2", db: -11 },
  ],
};
void shifted;

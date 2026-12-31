import { Film, addThing, both, disc, heap, jolt, layout, map, nudge, row, rr, seg, without } from "../kits/laid-out";

/** Ek desk ki planning. One desk from above; the tea leaves a ring, and the ring keeps the place. All frames follow the voice. */
const T = { laptop: 20, plan: 46, list: 88, press: 160, sent: 169, storm: 209, phone: 266, ruko: 341, wipe: 371, alag: 430, roz: 487, main: 534, invoice: 574, back: 640, brand: 652, free: 706, paise: 751, jab: 779, end: 840 };

// a glass of tea, seen into: fluted wall, rim, tea, a skin of light
const flute = (c: number, r: number) => { let d = ""; const k = 24, a = (i: number) => (Math.PI * 2 * i) / k; for (let i = 0; i <= k; i++) { const x = c + r * 0.965 * Math.cos(a(i)), y = c + r * 0.965 * Math.sin(a(i)); d += i ? `A${r * 0.15} ${r * 0.15} 0 0 1 ${x.toFixed(1)} ${y.toFixed(1)}` : `M${x.toFixed(1)} ${y.toFixed(1)}`; } return d + "Z"; };
addThing("chai", { span: [3, 3], mat: "china", draw: (w) => { const c = w / 2; return { sil: flute(c, c), parts: [{ d: disc(c, c, c * 0.86), f: "lo" }, { d: disc(c, c, c * 0.8), f: "paper" }, { d: disc(c, c, c * 0.72), f: "mark" }, { d: `M${c - c * 0.56} ${c - c * 0.06}A${c * 0.57} ${c * 0.57} 0 0 1 ${c - c * 0.1} ${c - c * 0.56}`, s: "marklo", sw: 12, cap: "round" }] }; } });
// what the glass leaves: one stroke that swells where the tea ran together, a gap, and one drop
const stain = (c: number, r: number, a: number, b: number, thin: number, fat: number, at: number) => {
  const n = 90, p = Array.from({ length: n + 1 }, (_, i) => { const t = a + ((b - a) * i) / n, near = Math.min(i, n - i) / 2.2, w = ((thin + (fat - thin) * Math.pow(Math.max(0, Math.cos(((t - at) * Math.PI) / 260)), 3)) / 2) * Math.sqrt(1 - Math.pow(1 - Math.min(1, near), 2)), q = (t * Math.PI) / 180; return [[c + (r + w) * Math.cos(q), c + (r + w) * Math.sin(q)], [c + (r - w) * Math.cos(q), c + (r - w) * Math.sin(q)]]; });
  return "M" + [...p.map((v) => v[0]!), ...p.reverse().map((v) => v[1]!)].map((v) => v.map((k) => k.toFixed(1)).join(" ")).join("L") + "Z";
};
addThing("ring", { span: [3, 3], mat: "soft", draw: (w) => { const c = w / 2, r = c * 0.84; return { sil: "", parts: [{ d: stain(c, r, -40, 232, 13, 27, 98) + stain(c, r, 246, 263, 10, 11, 254) + disc(c + r * 0.47, c - r * 0.9, 9), f: "body" }] }; } });
// an open laptop: screen, hinge, keys, pad
addThing("laptop", { span: [4, 3], mat: "metal", draw: (w, h) => { const s = h * 0.6, m = 16, k = h - s, rows = h > 300 ? 3 : 2, kh = (k * 0.56) / rows, n = 11, kw = (w - 2 * m - 10) / n; let keys = ""; for (let j = 0; j < rows; j++) for (let i = 0; i < n; i++) keys += rr(m + 5 + i * kw + 2.5, s + k * 0.1 + j * kh + 2.5, kw - 5, kh - 5, 4); return { sil: rr(0, 0, w, h, 16), print: [m + 22, m + 8, w - 2 * m - 44, s - m - 22], parts: [{ d: rr(m, m, w - 2 * m, s - m - 10, 8), f: "mark" }, { d: rr(0, s - 2, w, 5, 0), f: "lo" }, { d: keys, f: "mark" }, { d: rr(w * 0.38, h - k * 0.25, w * 0.24, k * 0.18, 5), f: "lo" }] }; } });
addThing("bill", { span: [3, 2], mat: "paper", draw: (w, h) => { const n = 13, z = w / n; let d = `M0 0H${w}V${h - 12}`; for (let i = n; i > 0; i--) d += `L${((i - 0.5) * z).toFixed(1)} ${h}L${((i - 1) * z).toFixed(1)} ${h - 12}`; return { sil: d + "Z", print: [30, 26, w - 60, h * 0.4], parts: [{ d: seg([30, h * 0.6], [w * 0.62, h * 0.6]) + seg([30, h * 0.73], [w * 0.5, h * 0.73]) + seg([w * 0.8, h * 0.6], [w - 30, h * 0.6]) + seg([w * 0.8, h * 0.73], [w - 30, h * 0.73]), s: "marklo", sw: 7, cap: "round" }] }; } });
addThing("wapas", { span: [3, 2], mat: "paper", draw: (w, h) => ({ sil: rr(0, 0, w, h), print: [w * 0.08, h * 0.38, w * 0.84, h * 0.42], parts: [{ d: rr(w - 74, 20, 52, 60, 3), f: "mark" }, { d: seg([26, 32], [w * 0.4, 32]) + seg([26, 54], [w * 0.3, 54]), s: "paperlo", sw: 7, cap: "round" }] }) });
addThing("phone", { span: [4, 6], mat: "stone", draw: (w, h) => ({ sil: rr(0, 0, w, h, 54), print: [58, 110, w - 116, h - 300], parts: [{ d: rr(16, 16, w - 32, h - 32, 40), f: "lo" }, { d: rr(w * 0.4, 38, w * 0.2, 14, 7), f: "body" }, { d: disc(w * 0.27, h - 104, 54), f: "mark" }, { d: disc(w * 0.73, h - 104, 54), f: "paper" }] }) });

const env = Array.from({ length: 24 }, (_, i) => `e${i}`), st = Array.from({ length: 8 }, (_, i) => `s${i}`), back = ["w0", "w1", "w2", "w3"];
const each = (ids: string[], t: (i: number) => object) => Object.fromEntries(ids.map((k, i) => [k, t(i)]));
const same = (lines: string[], w: number) => lines.map((t) => { const l = layout(t, { font: "archivo", wght: 780, track: -0.02, wdth: 100, size: 100 }); return { t, size: (100 * w) / (l.x1 - l.x0), align: "l" as const }; });
const RING = { x: 812, y: 1426 };
// rows of three envelopes and a stamp, the stamp changes sides
const rows = (n: number, from: number): [string[], Record<string, string>] => { const key: Record<string, string> = {}, pic: string[] = []; for (let j = 0; j < n; j++) { const a = String.fromCharCode(65 + j * 3), b = String.fromCharCode(66 + j * 3), c = String.fromCharCode(67 + j * 3), s = String.fromCharCode(97 + j); key[a] = env[from + j * 3]!; key[b] = env[from + j * 3 + 1]!; key[c] = env[from + j * 3 + 2]!; key[s] = st[(from + j * 3) / 3]!; pic.push(j % 2 ? s + a + a + b + b + c + c : a + a + b + b + c + c + s); } return [pic, key]; };
const [r1, k1] = rows(2, 0), [r2, k2] = rows(1, 6), [r3, k3] = rows(2, 9);
const top = (r: number) => ({ top: 6 + 136 * r });

export const film: Film = {
  id: "265-hinglish-laid-out",
  frames: T.end,
  rest_from: 764,
  look: { ground: "#63B593", ink: "#0F2F2B", paper: "#FFF9EC", a: "#1C6A59", b: "#CFEBD9", c: "#E58B38", font: "archivo", wght: 780, shadow: 0.24 },
  grid: { cell: 120, gap: 16, x: 540 },
  things: {
    ring: { kind: "ring", body: "#8E4A1C", noShadow: true, set: true, quiet: true },
    // the plan
    badi: { word: "Badi" }, planning: { word: "planning" },
    bill: { kind: "bill", say: "Invoice", mark: "a", z: 44, over: true },
    laptop: { kind: "laptop", body: "ink", mark: "a", color: "paper", say: "aapkabrand.com" },
    book: { kind: "notebook", span: [3, 3], body: "a", mark: "paper" }, glasses: { kind: "glasses", span: [3, 1], body: "ink", mark: "b" },
    pencil: { kind: "pencil", span: [4, 1], body: "b", mark: "a" }, clip: { kind: "clip", span: [1, 2], body: "paper" }, eraser: { kind: "eraser", body: "paper", mark: "a" }, coin: { kind: "coin", body: "paper", mark: "a" },
    tape: { kind: "tape", body: "b", mark: "a" }, ruler: { kind: "ruler", span: [5, 1], body: "paper" }, key: { kind: "key", span: [2, 1], body: "ink" }, pen: { kind: "pen", span: [3, 1], body: "ink", mark: "b" },
    bis1: { kind: "biscuit", body: "paper" }, bis2: { kind: "biscuit", body: "paper" }, bis3: { kind: "biscuit", body: "paper" }, button: { kind: "button", body: "a" }, box: { kind: "matchbox", body: "paper", mark: "a" }, leaf: { kind: "leaf", span: [2, 1], body: "a" }, lock: { kind: "lock", body: "ink", mark: "b" },
    // the list
    poori: { word: "Poori" }, list: { word: "list", wght: 700 }, send: { kind: "sign", say: "Send", body: "ink", color: "paper" },
    ...each(env, () => ({ kind: "envelope", mark: "a", over: true })), ...each(st, (i) => ({ kind: "stamp", body: "b", mark: "a", over: true, set: true, ...(i ? {} : {}) })),
    ...each(back, (i) => ({ kind: "wapas", say: "Wapas", set: true, mark: "a", body: i % 2 ? "b" : "paper", over: true })),
    // the glass and what lies on everything
    wapas: { kind: "wapas", size: [620, 380], say: same(["Wapas."], 520), mark: "a", over: true, z: 95 },
    chai: { kind: "chai", body: "b", mark: "c", over: true, z: 96 },
    phone: { kind: "phone", size: [528, 860], body: "ink", mark: "a", color: "paper", over: true, z: 97, say: [{ t: "Client", size: 62, wght: 560 }, { t: "Invoice", size: 114 }, { t: "kahan", size: 114 }, { t: "hai?", size: 114 }] },
    ruko: { kind: "card", say: same(["Ruko."], 804), size: [936, 640], over: true, z: 98 },
    edge: { kind: "ruler", size: [130, 2200], body: "paper", over: true, set: true, z: 99 },
    // the new plan
    alag: { word: "Alag domains" }, cold: { word: "Cold email" }, roz: { word: "Roz thoda thoda" },
    d1: { kind: "laptop", span: [4, 2], body: "b", mark: "paper", say: "aapkabrand.in" }, d2: { kind: "laptop", span: [4, 2], body: "b", mark: "paper", say: "aapkabrand.co" }, d3: { kind: "laptop", span: [4, 2], body: "b", mark: "paper", say: "aapkabrand.net" },
    ...each(["m0", "m1", "m2", "m3", "m4", "m5"], () => ({ kind: "envelope", mark: "a" })), ...each(["n0", "n1", "n2", "o0", "o1", "o2"], () => ({ kind: "stamp", body: "b", mark: "a" })),
    sirf: { word: "Sirf" }, inv: { word: "invoices" },
    line: { kind: "ruler", span: [7, 1], body: "paper" }, work: { kind: "sign", say: "Aur kaam ki baat.", body: "paper" },
    brand: { kind: "sign", say: "Mailinfra", body: "ink", color: "paper", span: [7, 2] }, url: { kind: "sign", say: "mailinfra.co", body: "a", color: "paper" },
    free: { kind: "card", say: same(["Free mein", "start karo."], 804), span: [7, 3], back: { kind: "card", say: same(["Paise tab,", "jab kaam kare."], 804) } },
  },
  lays: {
    only: row(["chai"], RING), ring: row(["ring"], RING),
    two: map(["LLLLCCC", "LLLLCCC", "LLLLCCC"], { L: "laptop", C: "chai" }, top(9)),
    plan: map(["ttgggxx", "ttccccq", "BBBBiii", "BBBBiii", "PPPPPPP", "PPPPPPP", "nnnlleo", "nnnll1o", "nnnkkbu", "LLLLCCC", "LLLLCCC", "LLLLCCC", "ppp23vv", "rrrrrzz"].map((r) => r), { t: "tape", g: "glasses", x: "box", c: "pencil", q: "coin", B: "badi", i: "bill", P: "planning", n: "book", l: "lock", e: "eraser", o: "clip", "1": "button", k: "key", b: "bis1", u: "bis2", L: "laptop", C: "chai", p: "pen", "2": "bis3", "3": "s7", v: "leaf", r: "ruler", z: "e23" }, top(0)),
    l1: map(r1, k1, top(0)), l2: map(r2, k2, top(6)), l3: map(r3, k3, top(12)),
    head: map(["PPPPPaa", "PPPPPbb", "ccddlll", "eefflll"], { P: "poori", l: "list", a: "e15", b: "e16", c: "e17", d: "e18", e: "e19", f: "e20" }, top(2)), kept: without("head", ["e15", "e16", "e17", "e18", "e19", "e20"]), go: map(["iiiSSSS", "iiiSSSS"], { i: "bill", S: "send" }, top(7)),
    full: both("head", "l1", "l2", "go", "two", "l3"), sent: both("kept", "go", "two"),
    hit: jolt("sent", [560, 1000], { power: 150, turn: 30, reach: 1100, seed: 3 }), knocked: nudge("hit", { chai: { x: -190, y: 250, rot: 24 }, bill: { x: 220, y: 335, rot: -9 } }),
    pile: heap([...env.slice(0, 21), "w0", "w1", ...st.slice(0, 5), "w2", "w3"], { w: 1080, h: 1880, y: 940, seed: 5, turn: 40 }),
    storm: both("ring", "knocked", "pile"), one: row(["wapas"], { x: 560, y: 720 }), told: both("storm", "one"), call: row(["phone"], { x: 540, y: 770 }), called: both("told", "call"), stop: row(["ruko"], { x: 540, y: 770 }), stopped: both("called", "stop"),
    // again, in the same places
    c1: map(["TTTTTTT"], { T: "cold" }, top(1)), cold: both("ring", "c1"),
    pcs: map(["1111", "1111", "2222", "2222", "3333", "3333"], { "1": "d1", "2": "d2", "3": "d3" }, { x: 336, top: 278 }), pale: both("cold", "pcs"),
    // the ruler that swept the desk is now the line between them
    ruled: map(["rrrrrrr"], { r: "line" }, top(8)),
    t1: map(["TTTTTTT"], { T: "alag" }, top(1)), bare: both("ring", "pcs"), alag: both("bare", "t1", "ruled"), held: both("bare", "ruled"),
    t2: map(["TTTTTTT"], { T: "roz" }, top(1)), roz: both("held", "t2"),
    // little by little: one envelope for each laptop, then one more, then the stamps; one cell stays free
    ...Object.fromEntries([[["mm.", "...", "nn.", "...", "oo.", "..."], { m: "m0", n: "m1", o: "m2" }], [["mm.", ".aa", "nn.", ".bb", "oo.", ".cc"], { m: "m0", n: "m1", o: "m2", a: "m3", b: "m4", c: "m5" }], [["mmx", ".aa", "nny", ".bb", "ooz", ".cc"], { m: "m0", n: "m1", o: "m2", a: "m3", b: "m4", c: "m5", x: "n0", y: "n1", z: "n2" }], [["mmx", "paa", "nny", "qbb", "ooz", "rcc"], { m: "m0", n: "m1", o: "m2", a: "m3", b: "m4", c: "m5", x: "n0", y: "n1", z: "n2", p: "o0", q: "o1", r: "o2" }]].map(([m, k], i) => ["g" + i, map(m as string[], k as Record<string, string>, { x: 812, top: 278 })])),
    day0: both("alag", "g0"), held0: both("held", "g0"), day1: both("roz", "g0"), day2: both("roz", "g1"), day3: both("roz", "g2"),
    lap: map(["LLLL"], { L: "laptop" }, { cell: [120, 392], x: 336, top: 1230 }), main: both("held", "g2", "lap"),
    low: map(["iiiSSSS", "iiiSSSS", "VVVVVVV", "VVVVVVV"], { i: "bill", S: "sirf", V: "inv" }, top(12)), sirf: both("main", "low"),
    w1: map(["WWWWWWW"], { W: "work" }, top(16)), kaam: both("sirf", "w1"),
    things: map(["iiipppp", "iiillbb"], { i: "bill", p: "pencil", l: "leaf", b: "e23" }, top(12)), i0: map(["iii....", "iii...."], { i: "bill" }, top(12)),
    quiet: both("held", "g2", "lap", "i0"), n1: map(["BBBBBBB", "BBBBBBB"], { B: "brand" }, top(0)),
    named: both("n1", "held", "g3", "lap", "things"),
    base: both("ring", "lap", "things"), clear: both("n1", "base"),
    e1: map(["BBBBBBB", "BBBBBBB", "FFFFFFF", "FFFFFFF", "FFFFFFF", "UUUUUUU"], { B: "brand", F: "free", U: "url" }, top(3)), offer: both("e1", "base"), done: both("offer", "only"),
  },
  acts: [
    { at: 0, lay: "only", how: "cut" },
    { at: T.laptop, lay: "two", from: "left", len: 15, tilt: 6 },
    { at: T.plan, lay: "plan", step: 1.4, len: 13, order: ["badi", "planning", "bill", "book", "pen", "lock", "ruler", "glasses", "tape", "pencil"], but: { badi: "slide", planning: "slide" } },
    { at: T.list, lay: "full", step: 1.3, len: 12, order: "up", out: "right", room: 3, but: { bill: "place" } },
    { at: T.sent, lay: "sent", out: "up", len: 15, step: 0.6, order: [...env, ...st] },
    { at: T.storm, lay: "storm", how: "drop", step: 0.75, len: 9, room: 0, but: { ring: "cut", poori: "slide", list: "slide", send: "slide", bill: "slide", laptop: "slide", chai: "slide" } },
    { at: 235, lay: "told", how: "drop", len: 8 },
    { at: T.phone, lay: "called", from: "down", len: 16, tilt: 0 },
    { at: T.ruko, lay: "stopped", how: "drop", len: 8 },
    { at: 404, lay: "ring", how: "cut" },
    { at: 412, lay: "cold", from: "right", len: 13, tilt: 0 },
    { at: 428, lay: "pale", from: "left", step: 7, len: 14, room: 0, tilt: 7 },
    { at: 445, lay: "bare", out: "up", len: 10 }, { at: 449, lay: "alag", from: { alag: "right", line: "left" }, len: 12, tilt: 0, step: 7 },
    { at: 475, lay: "day0", how: "place", from: "right", len: 14, step: 2 }, { at: 485, lay: "held0", out: "up", len: 9 }, { at: 488, lay: "day1", from: "right", len: 12, tilt: 0 },
    { at: 502, lay: "day2", how: "place", from: "right", len: 14, step: 2, room: 0 }, { at: 515, lay: "day3", how: "place", from: "right", len: 14, step: 2, room: 0 },
    { at: T.main, lay: "main", how: "place", from: "left", out: "up", len: 17 },
    { at: T.main + 24, lay: "sirf", from: { bill: "left", sirf: "right", inv: "right" }, len: 13, step: 8, order: ["bill", "sirf", "inv"], tilt: 6 },
    { at: 590, lay: "kaam", from: "left", len: 13, tilt: 3 },
    { at: 638, lay: "quiet", out: "near", len: 12 },
    { at: T.brand, lay: "named", from: { brand: "up", pencil: "right", leaf: "right", e23: "right", o0: "right", o1: "right", o2: "right" }, order: ["brand"], len: 12, step: 0.5, room: 0 },
    { at: T.free - 9, lay: "clear", out: "near", len: 12 },
    { at: T.free, lay: "offer", from: { free: "right", url: "left" }, len: 14, order: ["free", "url"], step: 9, room: 0, tilt: 3 },
    { at: 783, lay: "done", how: "place", from: "right", len: 20 },
  ],
  moves: [
    ...[283, 303, 318].flatMap((at) => [{ at: at + 1, id: "w0", x: -9, rot: -2, len: 7, back: true }, { at: at + 3, id: "w3", x: 10, rot: 2.5, len: 7, back: true }, { at: at + 2, id: "send", x: 12, rot: 1.5, len: 7, back: true }]),
    // the words are pulled out and leave everything a little loose, until the name comes down
    ...["d1", "m0", "n0", "d2", "m4", "d3", "m2", "m5", "n1", "laptop", "bill", "line"].map((id, i) => ({ at: 640 + (i % 4), id, rot: [3.5, -5, 9, -3.2, 6, 3, -7, 5, -11, -2.6, 4, 1.4][i]!, x: [-10, 9, 12, 8, 14, -12, 8, 13, 10, -9, 10, -8][i]!, len: 10 })),
    { at: 806, id: "chai", rot: -22, len: 24, curve: "hand" as const },
    { at: 751, id: "free", turn: 1, len: 14, curve: "glide" as const },
    { at: 0, id: "chai", lift: 420, rot: -16, len: 1, curve: "cut" }, { at: 1, id: "chai", lift: 0, rot: 0, len: 9, curve: "fall" },
    { at: T.press, id: "send", s: 0.88, len: 13, back: true },
    ...[283, 303, 318].flatMap((at) => [0, 1, 2].map((i) => ({ at: at + i * 3, id: "phone", rot: i % 2 ? -1.6 : 1.6, x: i % 2 ? -7 : 7, len: 3, back: true }))),
  ],
  sweeps: [{ at: T.wipe, len: 27, dir: "right", tool: "edge", chain: false, ids: ["edge", "poori", "list", "send", "bill", "laptop", "chai", ...env, ...st, ...back, "wapas", "phone", "ruko"] }],
  lens: [
    { at: 0, v: [812, 1426, 1.95], len: 0 }, { at: T.laptop - 2, v: [540, 1400, 1.08], len: 24 }, { at: T.plan, v: [540, 820, 1], len: 28 },
    { at: 408, v: [540, 684, 1], len: 26 }, { at: T.main - 4, v: [540, 1822, 1], len: 30 }, { at: 638, v: [540, 634, 0.86], len: 22 }, { at: T.free - 6, v: [540, 954, 1], len: 26 },
  ],
  tune: ["E3", "B3", "G3", "D4", "E4", "A3"],
  bed: [
    { from: 0, to: 160, chord: ["E2", "B2", "G3"], db: -38, fade: 14, fall: 8 },
    { from: 418, to: 636, chord: ["C2", "G2", "E3"], db: -39, fade: 30, fall: 20 },
    { from: 640, to: T.end, chord: ["G2", "D3", "B3"], db: -37, fade: 26, fall: 26 },
  ],
  sounds: [
    { f: T.brand + 9, s: "thud", note: "G2", db: -12 }, { f: 756, s: "air", len: 12, db: -27 }, { f: 764, s: "set_stone", note: "D3", db: -15 },
    { f: 9, s: "set_china", note: "E3", db: -16 },
    { f: T.press + 4, s: "click", db: -14 }, { f: T.sent + 4, s: "air", len: 20, db: -20 },
    { f: 243, s: "thud", note: "E2", db: -13 }, { f: T.storm + 6, s: "slide", len: 12, db: -22 },
    ...[283, 303, 318].map((f) => ({ f, s: "rim", note: "E3", db: -17 })), { f: T.ruko + 8, s: "thud", note: "B2", db: -11 },
  ],
};

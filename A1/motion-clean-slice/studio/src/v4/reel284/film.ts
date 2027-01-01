import { Body, Film, Move, fit, frame } from "../kits/clean-slice";

/** 284, "So we split it up." One cut angle. What is clean closes again; the one that holds everything has to be parted.
 *  Word starts from the waveform. */
const V = { replies: 31, stopped: 72, first: 97, copy: 136, alibi: 157, list: 209, clean: 232, traced: 278, sent: 299, one: 322, domain: 338, cold: 358, invoices: 398, hiring: 413, all: 436, split: 491, cold2: 519, own: 551, slowly: 601, morning: 631, reply: 675, name: 704, pay: 766, works: 798 };
const A = -9, rad = (A * Math.PI) / 180, D = [Math.cos(rad), Math.sin(rad)] as const;
const big = fit("copy", 930), huge = fit("list", 860), LB = 1140, rep = fit("replies", 940), rly = fit("reply", 900), dom = fit("domain", 920), nam = fit("Mailinfra.co", 876);
const CX = 540, CY = 960, BASE = 1010;
// the second place on the sheet lies on the line of the cut through "list"
const at = 0.62, cutY = LB - huge * (1 - at), FAR = 2150, OX = CX + FAR * D[0], lineY = cutY + FAR * D[1], OY = lineY + 60;
const DB = lineY + dom * (1 - at);                                       // base line of "domain": the line cuts it at 0.62
const share = (y: number, oy = OY) => (y - (oy - 960)) / 1920;      // a height as share of the picture round oy
// three domains, each with its own cut
const sm = Math.round(dom * 0.6), rows = [-248, -51, 146, 343], GAP = 148;
/** A line in the gap. It comes in with the lower edge, in step with the gap. ys: [frame, place, width of the gap from then on] */
const row = (id: string, word: string, size: number, ys: [number, number, number][], before: number, o: { moves?: Move[] } = {}): Body => ({ id, word, size, gap: ["slab", 0], in: ys[0]![0], out: 515,
  y: before / 2 - (ys[0]![2] / 2 - ys[0]![1]), moves: [...ys.map(([f, y]): Move => ({ at: f, len: 11, y })), ...(o.moves ?? [])] });
const G1 = V.cold - 4, G2 = V.invoices - 4, G3 = V.hiring - 3, G4 = V.all - 4, OPEN = V.split + 3;

export const film: Film = {
  id: "284-english-clean-slice", frames: 840,
  look: { ground: "#E3E4E1", ink: "#1E2022", signal: "#EA450C", face: "franklin", kerf: 6, angle: A },
  bodies: [
    // 1  replies: out of line, together, and then one half is gone
    { id: "replies", word: "replies", y: BASE, size: rep, out: 103, cuts: [{}], start: { along: [150, -150] },
      moves: [{ at: -4, len: 44, curve: "glide", along: 0 }, { at: V.stopped - 9, len: 7, do: "cut" }, { at: V.stopped - 1, len: 11, curve: "fall", part: 1, along: -1400, sound: "slide" }, { at: 95, len: 8, curve: "fall", part: 0, along: 1400, sound: false }] },
    { id: "stopped", word: "stopped.", align: "r", x: 1006, y: BASE, size: 84, in: V.stopped + 8, out: 98 },
    // 2  the copy
    { id: "suspect", word: "First suspect", align: "l", x: 78, y: BASE - big - 130, size: 62, in: V.first, out: 199 },
    { id: "copy", word: "copy", y: BASE, size: big, in: 107, out: 209, cuts: [{ at: 0.58 }], start: { along: [-1300, 1300] },
      moves: [{ at: 107, len: 13, part: 1, along: 0 }, { at: V.copy - 11, len: 12, curve: "click", part: 0, along: 0, recoil: 5 }, { at: V.alibi - 9, len: 7, do: "cut" }, { at: V.alibi - 1, len: 11, apart: 190 }, { at: 189, len: 7, curve: "click", apart: 0 }, { at: 199, len: 9, curve: "fall", along: [1400, -1400], sound: "slide" }] },
    { id: "alibi", word: "Alibi checks out.", size: 72, gap: ["copy", 0] },
    // 3  the list: open everywhere, clean everywhere
    { id: "list", word: "list", y: LB, size: huge, in: 200, out: 300, cuts: [{ at }], start: { along: [-1300, 1300] },
      moves: [{ at: 200, len: 13, along: 0, step: 2 }, { at: V.clean - 8, len: 5, do: "cut" }, { at: V.clean - 3, len: 9, apart: 230, along: [-28, 28] }, { at: 253, len: 6, curve: "click", apart: 0, along: 0, recoil: 5 }] },
    { id: "clean", word: "Clean.", size: 120, gap: ["list", 0] },
    // 4  the line of the cut runs on, to where it came from
    { id: "trace", form: { ...frame(), solids: [[[[-3600, -4], [0, -4], [0, 4], [-3600, 4]]]] }, ink: "signal", rot: A, x: CX - 800 * D[0], y: cutY - 800 * D[1], in: 262, out: 352, set: true, moves: [{ at: 262, len: 88, curve: "glide", x: OX + 900 * D[0], y: lineY + 900 * D[1] }] },
    { id: "sent", word: "sent from", size: 130, rot: A, x: CX + 1080 * D[0], y: cutY + 1080 * D[1] - 44, in: 262, out: 335 },
    { id: "one", word: "domain", x: OX, y: DB, size: dom, in: 262, out: 352 },
    // 5  the whole picture is cut, and what is inside will not end
    { id: "sheet", form: frame(), x: OX, y: OY, ink: "signal", in: 352, out: 515, set: true, cuts: [{ at: share(lineY - 250) }], moves: [{ at: V.split - 4, len: 7, do: "cut" }, { at: OPEN, len: 13, curve: "fall", part: 0, along: 1700, sound: "slide" }] },
    row("r1", "cold email", 118, [[G1, 0, 230], [G2, -92, 420], [G3, -190, 612], [G4, -345, 960]], 8, { moves: [{ at: OPEN, len: 13, curve: "fall", x: 1700 }] }),
    row("r2", "invoices", 118, [[G2, 92, 420], [G3, 0, 612], [G4, -160, 960]], 230),
    row("r3", "hiring", 118, [[G3, 190, 612], [G4, 25, 960]], 420),
    row("r4", "all of it.", 170, [[G4, 268, 960]], 612),
    { id: "slab", form: frame(), x: OX, y: OY, ink: "ground", in: 352, out: 515, set: true, cuts: [{ at: share(lineY) }],
      moves: [{ at: 352, len: 1, along: [0, 0], apart: 8, sound: false }, { at: G1, len: 11, apart: 230 }, { at: G2, len: 11, apart: 420 }, { at: G3, len: 11, apart: 612 }, { at: G4, len: 11, apart: 960 }, { at: 452, len: 34, do: "strain", by: 3 }, { at: OPEN + 6, len: 11, curve: "click", apart: 0 }] },
    { id: "dom", word: "domain", x: OX, y: DB, size: dom, in: 352, out: 515, follow: "slab", set: true },
    // 6  three, each with one thing in it, opening slowly
    { id: "sheet2", form: frame(), x: OX, y: OY, ink: "signal", in: 541, out: 628, set: true },
    ...rows.map((y, k): Body => ({ id: `c${k}`, word: "cold email", size: 64, gap: ["slab2", k], in: 541, out: 628, ...(k === 3 ? { set: true as const } : {}) })),
    { id: "slab2", form: frame(), x: OX, y: OY, ink: "ground", in: 541, out: 642, set: true, cuts: rows.map((y) => ({ at: share(OY + y) })),
      moves: [{ at: 541, len: 74, curve: "glide", apart: GAP }, { at: 616, len: 9, curve: "click", apart: 0 }, { at: 627, len: 11, curve: "fall", along: [1500, -1500, 1500, -1500, 1500] }] },
    { id: "d0a", word: "domain", x: OX, y: DB, size: dom, in: 515, out: 541, set: true, moves: [{ at: 517, len: 20, curve: "glide", s: sm / dom, y: OY + rows[0]! + sm * (1 - at) }] },
    ...rows.slice(1).map((y, k): Body => ({ id: `d${k + 1}a`, word: "domain", x: OX, y: OY + y + sm * (1 - at), size: sm, in: 522 + 2 * k, out: 541, set: true, cuts: [{ at }], start: { along: k % 2 ? [-1300, -1300] : [1300, 1300] }, moves: [{ at: 522 + 2 * k, len: 13, along: 0 }] })),
    ...rows.map((y, k): Body => ({ id: `d${k}`, word: "domain", x: OX, y: OY + y + sm * (1 - at), size: sm, in: 541, out: 642, follow: "slab2", ...(k === 3 ? { set: true as const } : {}) })),
    // 8  the name: two halves that do not meet, until it works
    { id: "sheet3", form: frame(), x: OX, y: OY, ink: "signal", in: 703, set: true },
    { id: "slab3", form: frame(), x: OX, y: OY, inks: ["ground", "signal"], in: 703, set: true, cuts: [{ at: share(OY - 110) }], start: { along: [-1300, 1300] },
      moves: [{ at: 703, len: 15, along: [-24, 24], apart: 70 }, { at: V.works, len: 7, curve: "click", along: 0, apart: 0, recoil: 6 }] },
    { id: "name", word: "Mailinfra.co", x: OX, y: OY - 110 + nam * (1 - at), size: nam, tints: { ".": "ground" }, in: 703, follow: "slab3" },
    { id: "free", word: "Start free.", align: "l", x: OX - 436, y: OY + 140, size: 60, in: 738 },
    { id: "pay", word: "Pay only when it works.", align: "l", x: OX - 436, y: OY + 242, size: 60, in: 764 },
    // 7  the half that was missing
    { id: "morning", word: "This morning", align: "l", x: OX - 462, y: OY - 330, size: 62, in: 638, out: 700 },
    { id: "reply", word: "reply", x: OX, y: OY + 50, size: rly, inks: ["ink", "signal"], in: 633, out: 716, cuts: [{ at: 0.58 }], start: { along: [-1300, -1500] },
      moves: [{ at: 633, len: 13, part: 0, along: 0 }, { at: V.reply - 12, len: 13, curve: "click", part: 1, along: 0, recoil: 6 }, { at: 702, len: 12, curve: "fall", along: [1500, -1500] }] },
  ],
  camera: [{ at: 0, v: [CX, CY, 1] }, { at: 260, len: 28, curve: "hand", v: [CX + 1080 * D[0], cutY + 1080 * D[1] - 20, 1] }, { at: 305, len: 30, curve: "hand", v: [OX, OY, 1] }, { at: 716, len: 124, curve: "even", v: [OX, OY - 4, 1.018] }],
  rest_from: 764,
  bed: [{ from: 0, to: 440, chord: ["D2", "A2", "D3", "F3"], db: -37, fade: 40, fall: 20 }, { from: 440, to: 500, chord: ["D2", "G#2", "D3", "F3"], db: -33, fade: 14, fall: 5 }, { from: 516, to: 840, chord: ["D2", "A2", "D3", "F#3"], db: -37, fade: 40 }],
};

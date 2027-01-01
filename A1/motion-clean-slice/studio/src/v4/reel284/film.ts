import { Body, Film, Move, fit, frame } from "../kits/clean-slice";

/** 284, "So we split it up." One cut angle. What is clean closes again; the one that holds everything has to be parted.
 *  Word starts from the waveform. */
const V = { stopped: 72, first: 97, copy: 136, alibi: 157, clean: 232, one: 322, cold: 358, invoices: 398, hiring: 413, all: 436, split: 484, own: 545, morning: 620, reply: 666, name: 692, pay: 751, works: 783 };
const A = -9, rad = (A * Math.PI) / 180, D = [Math.cos(rad), Math.sin(rad)] as const, at = 0.62;
const big = fit("copy", 930), huge = fit("list", 860), rep = fit("replies", 930), rly = fit("reply", 900), dom = fit("domain", 920), nam = fit("Mailinfra.co", 866);
const CX = 540, CY = 960, BASE = 1060, LB = 1140;
// the second place on the sheet lies on the line of the cut through "list", the third further on along the same line
const cutY = LB - huge * (1 - at), FAR = 2150, OX = CX + FAR * D[0], lineY = cutY + FAR * D[1], OY = lineY + 60;
const DB = lineY + dom * (1 - at), NX = OX + 1500 * D[0], NY = lineY + 1500 * D[1] + 60, ND = NY - 60 + dom * (1 - at);
const share = (y: number, oy = OY) => (y - (oy - 960)) / 1920;      // a height as share of the picture round oy
const RB = NY + 30, RL = RB - rly * 0.42, DROP = 692;            // base line of "reply" and the line of its cut: the last picture opens along it
const G1 = V.cold - 4, G2 = V.invoices - 4, G3 = V.hiring - 3, G4 = V.all - 4, CUT = V.split - 4, OPEN = V.split + 3, BACK = OPEN + 10, AWAY = 496, SLOW = 543, GONE = 536, END = 634;
const rs = fit("cold email", 640), ra = fit("all of it", 800);
/** A line in the gap. It comes up from behind the lower half while the gap opens. */
const row = (id: string, word: string, size: number, ys: [number, number][], before: number, more: Move[] = [], o: Partial<Body> = {}): Body => ({ id, word, size, align: "l", x: -404, gap: ["slab", 0], in: ys[0]![0], out: GONE,
  y: before / 2 + 0.62 * size, moves: [...ys.map(([f, y]): Move => ({ at: f, len: 11, y })), ...more], ...o });
export const film: Film = {
  id: "284-english-clean-slice", frames: 840,
  look: { ground: "#E3E4E1", ink: "#1E2022", signal: "#EA450C", face: "franklin", kerf: 6, angle: A },
  bodies: [
    // 1  replies: out of line, together, and then one half is gone
    { id: "replies", word: "replies", blade: { ink: "signal", over: 60 }, y: BASE, size: rep, out: 104, cuts: [{}], start: { along: [150, -150] },
      moves: [{ at: -4, len: 30, curve: "glide", along: 0 }, { at: V.stopped - 9, len: 7, do: "cut" }, { at: V.stopped - 1, len: 11, curve: "fall", part: 1, along: -1400, sound: "slide" }, { at: 96, len: 8, curve: "fall", part: 0, along: 1400, sound: false }] },
    { id: "stopped", word: "stopped.", align: "r", x: 1003, y: BASE + 12, size: 84, in: V.stopped + 8, out: 98 },
    // 2  the copy: cut open, a word inside, click
    { id: "suspect", word: "First suspect", align: "l", x: 78, y: BASE - big - 136, size: 62, in: 101, out: 199 },
    { id: "copy", word: "copy", blade: { ink: "signal", over: 60 }, y: BASE, size: big, in: 107, out: 209, cuts: [{ at: 0.58 }], start: { along: [-1300, 1300] },
      moves: [{ at: 107, len: 13, part: 1, along: 0 }, { at: V.copy - 11, len: 12, curve: "click", part: 0, along: 0, recoil: 5 }, { at: V.alibi - 9, len: 7, do: "cut" }, { at: V.alibi - 1, len: 11, apart: 190 }, { at: 189, len: 7, curve: "click", apart: 0 }, { at: 199, len: 9, curve: "fall", along: [1400, -1400], sound: "slide" }] },
    { id: "alibi", word: "Alibi checks out.", size: 72, gap: ["copy", 0] },
    // 3  the list: one shove along the cut, nothing falls out
    { id: "clean", word: "Clean.", align: "r", x: 974, y: LB + 134, size: 84, in: V.clean + 5, out: 276, with: ["list", 1] },
    { id: "list", word: "list", blade: { ink: "signal", over: 60 }, y: LB, size: huge, in: 200, out: 300, cuts: [{ at }], start: { along: [-1300, 1300] },
      moves: [{ at: 200, len: 13, along: 0, step: 2 }, { at: V.clean - 15, len: 5, do: "cut" }, { at: V.clean - 10, len: 7, along: [-38, 38] }, { at: V.clean - 1, len: 6, curve: "click", along: 0, recoil: 5 }] },
    // 4  the line of the cut runs on, to where it came from
    { id: "trace", form: { ...frame(), solids: [[[[-3600, -4], [0, -4], [0, 4], [-3600, 4]]]] }, ink: "signal", rot: A, x: CX - 560 * D[0], y: cutY - 560 * D[1], in: 258, out: 352, set: true, moves: [{ at: 258, len: 30, curve: "glide", x: CX + 1500 * D[0], y: cutY + 1500 * D[1] }, { at: 298, len: 26, curve: "hand", x: OX + 900 * D[0], y: lineY + 900 * D[1] }] },
    { id: "sent", word: "sent from", size: 150, rot: A, x: CX + 1080 * D[0], y: cutY + 1080 * D[1] - 44, in: 262, out: 335 },
    { id: "one", word: "domain", x: OX, y: DB, size: dom, in: 262, out: 352 },
    { id: "just1", word: "One", align: "l", x: OX - 460, y: DB - dom - 70, size: 62, in: 262, out: 352 },
    // 5  the whole picture is cut, and what is inside will not end
    { id: "sheet", form: frame(), x: OX, y: OY, ink: "signal", in: 352, out: 622, set: true, cuts: [{ at: share(lineY - 206) }], moves: [{ at: CUT, len: 7, do: "cut" }, { at: OPEN, len: 14, curve: "fall", part: 0, along: 1700, sound: "slide" }] },
    row("r1", "cold email", rs, [[G1, 0], [G2, -75], [G3, -150], [G4, -281]], 8, [{ at: OPEN + 1, len: 39, curve: "hand", x: 1500 - 404 }, { at: BACK, len: 11, curve: "click", y: 0 }, { at: 513, len: 20, curve: "hand", s: 0.56 }, { at: SLOW, len: 62, curve: "hand", s: 1 }], { out: 622 }),
    row("r2", "invoices", rs, [[G2, 75], [G3, 0], [G4, -131]], 200, [{ at: BACK, len: 11, curve: "click", y: -75 }]),
    row("r3", "hiring", rs, [[G3, 150], [G4, 19]], 350, [{ at: BACK, len: 11, curve: "click", y: 75 }]),
    row("r4", "all of it.", ra, [[G4, 233]], 500, [], { out: BACK + 11 }),
    { id: "slab", form: frame(), x: OX, y: OY, ink: "ground", in: 352, out: END, set: true, cuts: [{ at: share(lineY) }],
      moves: [{ at: 352, len: 1, along: [0, 0], apart: 8, sound: false }, { at: G1, len: 11, apart: 200 }, { at: G2, len: 11, apart: 350 }, { at: G3, len: 11, apart: 500 }, { at: G4, len: 11, apart: 862 }, { at: 448, len: 32, do: "strain", by: 3 }, { at: BACK, len: 11, curve: "click", apart: 350 }, { at: 513, len: 20, curve: "hand", apart: 130, sound: false }, { at: SLOW, len: 62, curve: "hand", apart: 224 }, { at: 611, len: 8, curve: "click", apart: 0 }, { at: 620, len: 11, curve: "fall", along: [1500, -1500] }] },
    { id: "dom", word: "domain", x: OX, y: DB, size: dom, in: 352, out: GONE, follow: "slab", set: true },
    { id: "just2", word: "One", align: "l", x: OX - 460, y: DB - dom - 70, size: 62, in: 352, out: GONE, with: ["slab", 0], set: true },
    // 6  further along the same cut: its own, with one thing in it, small first, growing more slowly than anything else
    { id: "new", word: "domain", x: NX, y: ND, size: dom, in: AWAY, out: END, follow: "slab" },
    { id: "own", word: "Its own", align: "l", x: NX - 460, y: ND - dom - 70, size: 62, in: AWAY, out: 622, with: ["slab", 0] },
    { id: "slowly", word: "warmed up slowly.", align: "r", x: NX + 460, y: ND + 116, size: 74, in: 578, out: 622, with: ["slab", 1] },
    // 8  the name: knocked out of line on "only pay when", true again on "works"
    { id: "sheet3", form: frame(), x: NX, y: NY, ink: "signal", in: DROP, set: true },
    { id: "lid", form: frame(), x: NX, y: NY, ink: "ground", in: DROP, out: DROP + 14, set: true, cuts: [{ at: share(RL, NY) }], moves: [{ at: DROP, len: 14, curve: "glide", part: 1, dy: 1700, sound: "air" }] },
    { id: "slab3", form: frame(), x: NX, y: NY, inks: ["ground", "signal"], in: DROP + 14, set: true, cuts: [{ at: share(RL, NY) }], start: { along: [-1300, 1300] },
      moves: [{ at: DROP + 14, len: 13, along: 0 }, { at: V.pay + 5, len: 7, along: [-92, 92], apart: 24 }, { at: V.works - 2, len: 5, curve: "click", along: 0, apart: 0, recoil: 6 }] },
    { id: "name", word: "Mailinfra.co", x: NX, y: RL + nam * (1 - at), size: nam, tints: { ".": "ground" }, in: DROP + 14, follow: "slab3" },
    { id: "free", word: "Start free.", align: "l", x: NX - 433, y: NY + 140, size: fit("Only pay when it works", 858), in: 726 },
    { id: "pay", word: "Only pay when it works.", align: "l", x: NX - 433, y: NY + 238, size: fit("Only pay when it works", 858), in: V.pay - 2 },
    // 7  the half that was missing
    { id: "morning", word: "This morning", align: "l", x: NX - 462, y: RB - rly - 146, size: 62, in: 632, out: DROP },
    { id: "reply", word: "reply", x: NX, y: RB, size: rly, inks: ["ink", "signal"], in: 626, out: 702, cuts: [{ at: 0.58 }], start: { along: [-1300, -1500] },
      moves: [{ at: 626, len: 13, part: 0, along: 0 }, { at: V.reply - 12, len: 13, curve: "click", part: 1, along: 0, recoil: 6 }, { at: DROP + 7, len: 10, curve: "fall", part: 0, along: 1500 }] },
  ],
  camera: [{ at: 0, v: [CX, CY, 1] }, { at: 260, len: 28, curve: "hand", v: [CX + 1080 * D[0], cutY + 1080 * D[1] - 20, 1] }, { at: 303, len: 28, curve: "hand", v: [OX, OY, 1] }, { at: G4, len: 11, curve: "soft", v: [OX, OY + 45, 1] }, { at: AWAY, len: 35, curve: "hand", v: [NX, NY, 1] }, { at: 706, len: 134, curve: "even", v: [NX, NY - 4, 1.018] }],
  rest_from: 750,
  bed: [{ from: 0, to: 440, chord: ["D2", "A2", "D3", "F3"], db: -37, fade: 40, fall: 20 }, { from: 438, to: 490, chord: ["D2", "G#2", "D3", "F3"], db: -33, fade: 14, fall: 4 }, { from: 504, to: 840, chord: ["D2", "A2", "D3", "F#3"], db: -37, fade: 40 }],
};

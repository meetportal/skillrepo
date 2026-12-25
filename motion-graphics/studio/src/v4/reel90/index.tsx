import { AbsoluteFill, random, useCurrentFrame } from "remotion";
import {
  type Agent,
  Agents,
  ArrivalsCard,
  BOARD,
  Board,
  type BoardRow,
  boardCardY,
  boardRowY,
  type Cam,
  type Card,
  cardAt,
  DB,
  type DrumStep,
  Floor,
  GATES,
  GateHeader,
  GateSign,
  gateY,
  type Glow,
  laneRect,
  Layer,
  Preload,
  QueuePost,
  rowText,
  Sky,
  SkyReflection,
  type Step,
  Wall,
} from "../kits/departure-board-pro";
import { Captions, EASE, Grain, keys, tween, Vignette, Wordmark } from "../kits/premium";
import { BRAND, CTA, FAIL, FIX, GATE, HOOK, MAIN, NOW, OFFSCREEN, ROWS, VO_AT, WORDS } from "./timing";

const CARDS: Record<string, Card> = {
  "": { text: "", bg: "#202227", fg: DB.glyph },
  "ON TIME": { text: "ON TIME", bg: "#202227", fg: DB.greenText },
  BOARDING: { text: "BOARDING", bg: "#202227", fg: DB.greenText },
  "NOW BOARDING": { text: "NOW BOARDING", bg: DB.green, fg: "#FFFFFF" },
  "NOW LANDED": { text: "NOW LANDED", bg: DB.green, fg: "#FFFFFF" },
  "NOW REPLYING": { text: "NOW REPLYING", bg: DB.green, fg: "#FFFFFF" },
  CLEAR: { text: "CLEAR", bg: DB.green, fg: "#FFFFFF" },
  INVOICES: { text: "INVOICES", bg: DB.green, fg: "#FFFFFF" },
  PAY: { text: "Pay once it works.", bg: DB.blue, fg: "#FFFFFF", sentence: true, size: 1.32 },
  "FINAL CALL": { text: "FINAL CALL", bg: "#202227", fg: DB.amber },
  "GATE CLOSED": { text: "GATE CLOSED", bg: "#202227", fg: DB.glyph },
  DELAYED: { text: "DELAYED", bg: DB.amber, fg: DB.ink },
  DIVERTED: { text: "DIVERTED", bg: DB.red, fg: "#FFFFFF" },
  "DIVERTED: SPAM": { text: "DIVERTED: SPAM", bg: DB.red, fg: "#FFFFFF" },
  CANCELLED: { text: "CANCELLED", bg: DB.red, fg: "#FFFFFF" },
  OVERBOOKED: { text: "OVERBOOKED", bg: DB.red, fg: "#FFFFFF" },
};
const GATE_DRUM = ["", "ON TIME", "BOARDING", "NOW BOARDING", "NOW LANDED", "NOW REPLYING", "CLEAR"];
const DRUM = ["", "ON TIME", "BOARDING", "NOW BOARDING", "NOW LANDED", "NOW REPLYING", "CLEAR", "INVOICES", "PAY", "FINAL CALL", "GATE CLOSED", "DELAYED", "DIVERTED", "DIVERTED: SPAM", "CANCELLED", "OVERBOOKED"];

const gateTone = (i: number) => (i === BOARD.cols - 1 ? DB.amber : DB.glyph);
const plain = () => DB.glyph;

const TITLE: Step[] = [
  { text: "DEPARTURES", at: 0 },
  { text: "ONE GATE", at: HOOK.oneGate - 6, color: DB.amber },
  { text: "START FREE", at: CTA.start + 4, color: DB.amber },
];

const ROW_DATA: BoardRow[] = [
  {
    seed: "r0",
    chars: [
      { text: rowText("INVOICES", "A"), at: 0, color: gateTone },
      { text: rowText("COLD EMAIL", "A"), at: ROWS.push2, color: gateTone },
      { text: "", at: OFFSCREEN },
      { text: "MAILINFRA.CO", at: CTA.url - 8, color: plain },
    ],
    card: [
      { key: "", at: 0 },
      { key: "BOARDING", at: -8 },
      { key: "DELAYED", at: FAIL.delay1 - 8 },
      { key: "DIVERTED", at: FAIL.divert - 6 },
      { key: "DIVERTED: SPAM", at: FAIL.spam - 4 },
      { key: "", at: OFFSCREEN },
      { key: "PAY", at: CTA.pay - 8 },
    ],
  },
  {
    seed: "r1",
    chars: [
      { text: rowText("SUPPORT", "A"), at: 0, color: gateTone },
      { text: rowText("COLD EMAIL", "A"), at: ROWS.push1, color: gateTone },
      { text: rowText("INVOICES", "A"), at: ROWS.push2 + 2, color: gateTone },
    ],
    card: [
      { key: "", at: 0 },
      { key: "BOARDING", at: 2 },
      { key: "DELAYED", at: FAIL.delay2 - 8 },
      { key: "DIVERTED", at: FAIL.divert - 2 },
      { key: "DIVERTED: SPAM", at: FAIL.spam },
      { key: "ON TIME", at: OFFSCREEN },
    ],
  },
  {
    seed: "r2",
    chars: [
      { text: rowText("COLD EMAIL", "A"), at: 0, color: gateTone },
      { text: rowText("SUPPORT", "A"), at: ROWS.push1 + 2, color: gateTone },
      { text: rowText("COLD EMAIL", "B"), at: OFFSCREEN, color: gateTone },
    ],
    card: [
      { key: "", at: 0 },
      { key: "BOARDING", at: 8 },
      { key: "DELAYED", at: FAIL.delay2 - 3 },
      { key: "DIVERTED", at: FAIL.divert + 2 },
      { key: "DIVERTED: SPAM", at: FAIL.spam + 4 },
      { key: "NOW REPLYING", at: OFFSCREEN },
    ],
  },
];

const decay = (f: number, at: number, amp: number, len = 16, freq = 1.25) => (f < at || f > at + len ? 0 : amp * Math.exp(-(f - at) / (len / 3.2)) * Math.sin((f - at) * freq));

const CAM_S: [number, number][] = [[0, 1], [GATE.pan - 4, 1.035], [GATE.pan, 1.035], [GATE.pan + 30, 0.95], [GATE.pan + 60, 1.04], [FIX.so, 1.04], [FIX.so + 50, 1], [MAIN.keep, 1], [MAIN.keep + 46, 1.03], [MAIN.arrive + 12, 1.03], [NOW.boarding - 4, 1], [1170, 1], [1196, 0.95], [1226, 1], [1410, 1.012]];
const CAM_X: [number, number][] = [[0, 540], [GATE.pan, 540], [GATE.pan + 60, 1940], [1170, 1940], [1226, 540], [1410, 540]];
const CAM_Y: [number, number][] = [[0, 960], [GATE.pan, 960], [GATE.pan + 60, 900], [FIX.so, 900], [FIX.so + 50, 950], [MAIN.keep, 950], [MAIN.keep + 46, 930], [MAIN.arrive + 12, 930], [NOW.boarding - 4, 950], [1170, 950], [1226, 930], [1410, 922]];

const LIGHT = [FIX.b, FIX.c, FIX.d] as const;
const lit = (f: number, at: number) => (f < at ? 0 : f < at + 2 ? 0.85 : f < at + 4 ? 0.12 : f < at + 5 ? 1 : f < at + 7 ? 0.35 : 1);
const DOOR = [MAIN.clear - 2, FIX.open[0], FIX.open[1], FIX.open[2]] as const;
const STREAM_AT = [FIX.open[0] + 14, FIX.open[1] + 14, FIX.open[2] + 14] as const;

type Env = { k: number; kind: Agent["kind"]; rx: number; ry: number; rot: number; pile: boolean; px: number; py: number; size: number };
const CROWD: Env[] = Array.from({ length: 30 }, (_, k) => {
  const kind: Agent["kind"] = k % 5 < 3 ? "cold" : k % 5 === 3 ? "invoice" : "support";
  return { k, kind, rx: 1 - Math.pow(random(`cx${k}`), 1.7), ry: random(`cy${k}`) - 0.5, rot: (random(`cr${k}`) - 0.5) * 40, pile: false, px: 0, py: 0, size: 48 };
});
const PILE: Env[] = Array.from({ length: 38 }, (_, n) => {
  const k = 100 + n;
  const kind: Agent["kind"] = n % 3 !== 2 ? "cold" : n % 2 ? "invoice" : "support";
  const rx = random(`px${k}`);
  const height = 470 - 300 * Math.abs(rx - 0.5) * 2;
  return { k, kind, rx: 1 - Math.pow(random(`cx${k}`), 1.7), ry: random(`cy${k}`) - 0.5, rot: (random(`cr${k}`) - 0.5) * 70, pile: true, px: GATES.x + 40 + rx * (GATES.w - 80), py: 1130 - height * Math.pow(random(`py${k}`), 0.85), size: 64 + random(`ps${k}`) * 22 };
}).sort((a, b) => b.py - a.py);
const COLD_LANE = CROWD.filter((c) => c.kind === "cold").sort((a, b) => b.rx - a.rx);
const COLD_PILE = PILE.filter((c) => c.kind === "cold");
const HOPPERS: Env[][] = [0, 1, 2].map((g) => [...COLD_LANE.slice(g * 6, g * 6 + 6), ...COLD_PILE.filter((_, n) => n % 3 === g)]);
const REST = [...CROWD.filter((c) => c.kind !== "cold"), ...PILE.filter((c) => c.kind !== "cold")].sort((a, b) => b.rx - a.rx);
const HOP_AT = [FIX.hopB - 4, FIX.c + 4, FIX.d + 2] as const;
const UP_AT = FIX.hopB + 8;

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

const crowdPos = (f: number, c: Env) => {
  const squeeze = tween(f, GATE.gate - 4, GATE.gate + 6) * (1 - tween(f, GATE.gateWord + 10, GATE.gateWord + 30));
  const amp = 1.6 + squeeze * 4;
  if (c.pile) {
    return { x: c.px + Math.sin(f * 0.7 + c.k * 1.3) * amp * 1.4 + squeeze * (GATES.x + 160 - c.px) * 0.06, y: c.py - squeeze * 16 + Math.cos(f * 0.6 + c.k * 2.1) * amp * 1.4 };
  }
  const lane = laneRect(0);
  return {
    x: lane.x + 44 + (lane.w - 120) * c.rx + squeeze * 14 * c.rx + Math.sin(f * 0.9 + c.k * 1.7) * amp,
    y: lane.y + lane.h / 2 + c.ry * 74 * (1 - squeeze * 0.25) + Math.cos(f * 0.8 + c.k * 2.3) * amp,
  };
};

const lanePos = (f: number, c: Env) => {
  const lane = laneRect(0);
  return { x: lane.x + 44 + (lane.w - 120) * c.rx + Math.sin(f * 0.9 + c.k * 1.7) * 1.6, y: lane.y + lane.h / 2 + c.ry * 74 + Math.cos(f * 0.8 + c.k * 2.3) * 1.6 };
};

const agentsAt = (f: number): Agent[] => {
  const out: Agent[] = [];
  const doorX = (i: number) => laneRect(i).x + laneRect(i).w - 34;
  REST.forEach((c, j) => {
    const up = UP_AT + (c.pile ? j * 3 : 0);
    const leave = MAIN.clear + 2 + j * 4;
    let pos = c.pile ? lanePos(Math.min(f, leave), c) : crowdPos(Math.min(f, leave), c);
    let rot = c.pile ? c.rot * 0.4 : c.rot;
    let size = 48;
    if (c.pile && f < up + 18) {
      const from = crowdPos(Math.min(f, up), c);
      const to = lanePos(up + 18, c);
      const u = EASE.inOut(Math.max(0, Math.min(1, (f - up) / 18)));
      pos = { x: lerp(from.x, to.x, u), y: lerp(from.y, to.y, u) - Math.sin(Math.PI * u) * 90 };
      rot = lerp(c.rot, c.rot * 0.4, u);
      size = lerp(c.size, 48, u);
    }
    const x = f < leave ? pos.x : pos.x + (f - leave) * 11;
    const y = f < leave ? pos.y : lerp(pos.y, laneRect(0).y + laneRect(0).h / 2, Math.min(1, (f - leave) / 10));
    const fade = 1 - Math.max(0, Math.min(1, (x - (doorX(0) - 30)) / 30));
    out.push({ x, y, rot: f < leave ? rot : rot * Math.max(0, 1 - (f - leave) / 10), kind: c.kind, o: fade, size });
  });
  HOPPERS.forEach((list, g) => {
    const lane = laneRect(g + 1);
    list.forEach((c, slot) => {
      const start = HOP_AT[g]! + slot * 2;
      const from = crowdPos(Math.min(f, start), c);
      const to = { x: lane.x + 24 + (slot % 5) * 24, y: lane.y + lane.h / 2 + (Math.floor(slot / 5) - 1) * 17 };
      const u = EASE.inOut(Math.max(0, Math.min(1, (f - start) / 20)));
      const hero = g === 0 && slot === 0;
      const lift = hero ? tween(f, GATE.passenger - 10, GATE.passenger + 4) * (1 - tween(f, GATE.gate - 6, GATE.gate + 2, EASE.inOut)) : 0;
      const settled = u >= 1 ? Math.sin(f * 0.35 + slot) * 1.2 : 0;
      out.push({
        x: lerp(from.x, to.x, u),
        y: lerp(from.y, to.y, u) - Math.sin(Math.PI * u) * 150 - lift * 74 + settled,
        rot: lerp(c.rot, (random(`qr${g}-${slot}`) - 0.5) * 16, u),
        kind: "cold",
        o: 1,
        size: lerp(c.size, 42, u) + lift * 22,
      });
    });
  });
  const lane0 = laneRect(0);
  for (let g = 0; g < 8; g++) {
    const spawn = MAIN.clear + 60 + g * 34;
    if (f < spawn) break;
    const x = lane0.x + 40 + (f - spawn) * 5;
    const o = Math.min(1, (f - spawn) / 6) * (1 - Math.max(0, Math.min(1, (x - (doorX(0) - 30)) / 30)));
    out.push({ x, y: lane0.y + lane0.h / 2 + Math.sin(f * 0.5 + g) * 2, rot: 0, kind: g % 3 === 2 ? "support" : "invoice", o, size: 44 });
  }
  [1, 2, 3].forEach((i) => {
    const lane = laneRect(i);
    const start = STREAM_AT[i - 1]!;
    for (let g = 0; g < 8; g++) {
      const spawn = start + g * 70;
      for (let m = 0; m < 3; m++) {
        const x = lane.x + 150 + (f - spawn) * 3.4 - m * 50;
        if (x < lane.x + 134) continue;
        const o = Math.min(1, (x - lane.x - 134) / 18) * (1 - Math.max(0, Math.min(1, (x - (doorX(i) - 28)) / 28)));
        out.push({ x, y: lane.y + lane.h / 2 + Math.sin((f + m * 6) * 0.45) * 2.2, rot: Math.sin((f + m * 4) * 0.3) * 3, kind: "cold", o, size: 42 });
      }
    }
  });
  return out;
};

type Row = { y: number; size: number; x0: number; post: number };
const BOARD_ROWS: Row[] = [
  { y: 1440, size: 66, x0: 70, post: 985 },
  { y: 1590, size: 86, x0: 70, post: 985 },
  { y: 1775, size: 110, x0: 70, post: 985 },
];
const GATE_ROWS: Row[] = [
  { y: 1400, size: 60, x0: 1480, post: 2380 },
  { y: 1515, size: 74, x0: 1480, post: 2380 },
  { y: 1645, size: 90, x0: 1480, post: 2380 },
  { y: 1805, size: 110, x0: 1480, post: 2380 },
];
const KINDS: Agent["kind"][] = ["cold", "cold", "invoice", "cold", "support", "cold", "cold", "invoice", "cold", "support", "cold", "cold", "invoice"];

const jam = (f: number, row: Row, n: number, seed: string, o: { push?: number[]; topple?: number; leaveCold?: number; drain?: number }) => {
  const out: Agent[] = [];
  for (let k = 0; k < n; k++) {
    const kind = KINDS[(k * 5 + seed.length) % KINDS.length]!;
    const sz = row.size * (0.92 + random(`${seed}s${k}`) * 0.16);
    let x = row.post - row.size * 0.8 - k * row.size * 0.66 + Math.sin(f * 0.8 + k * 1.9) * row.size * 0.03;
    let y = row.y - sz * 0.35 - (k % 2) * row.size * 0.1 + Math.cos(f * 0.7 + k * 2.3) * row.size * 0.02;
    let rot = (random(`${seed}r${k}`) - 0.5) * 18;
    let op = 1;
    for (const p of o.push ?? []) {
      const shove = tween(f, p, p + 6) * (1 - tween(f, p + 12, p + 28));
      x += kind === "cold" ? shove * row.size * 0.34 : -shove * row.size * 0.12;
      rot += kind === "cold" ? shove * 8 : 0;
    }
    if (o.topple !== undefined) {
      const t = EASE.out(Math.max(0, Math.min(1, (f - o.topple - k * 0.8) / 8)));
      const dir = random(`${seed}t${k}`) > 0.5 ? 1 : -1;
      rot = lerp(rot, dir * (76 + random(`${seed}a${k}`) * 18), t);
      y += t * sz * 0.18;
    }
    if (o.leaveCold !== undefined && kind === "cold" && f > o.leaveCold + k * 2) {
      const d = f - o.leaveCold - k * 2;
      x -= d * d * 0.5;
      op = Math.max(0, 1 - d / 22);
    }
    if (o.drain !== undefined && kind !== "cold" && f > o.drain + k * 3) {
      x += (f - o.drain - k * 3) * 12;
      op = Math.min(op, Math.max(0, 1 - (x - (row.post - row.size * 0.6)) / (row.size * 0.5)));
    }
    if (op > 0.01) out.push({ x, y, rot, kind, o: op, size: sz, stand: true });
  }
  return out;
};

const stream = (f: number, row: Row, start: number, gapSizes: number, group: number, speed: number, kind: Agent["kind"], seed: string) => {
  const out: Agent[] = [];
  const every = (group * 1.12 * row.size + gapSizes * row.size) / speed;
  for (let g = 0; g < 20; g++) {
    const spawn = start + g * every;
    if (f < spawn) break;
    for (let m = 0; m < group; m++) {
      const x = row.x0 - row.size + (f - spawn) * speed - m * row.size * 1.12;
      if (x < row.x0 - row.size * 0.6) continue;
      const end = row.post - row.size * 0.7;
      if (x > end + row.size * 0.6) continue;
      const step = Math.abs(Math.sin((f + m * 7 + g * 3) * 0.32));
      const o = Math.min(1, (x - row.x0 + row.size * 0.6) / (row.size * 0.6)) * Math.min(1, Math.max(0, (end + row.size * 0.6 - x) / (row.size * 0.6)));
      out.push({ x, y: row.y - row.size * 0.35 - step * row.size * 0.06, rot: Math.sin((f + m * 5 + g) * 0.32) * 4 + (random(`${seed}${g}${m}`) - 0.5) * 4, kind, o, size: row.size, stand: true });
    }
  }
  return out;
};

const boardFloor = (f: number) => {
  if (f < GATE.pan + 70) {
    return BOARD_ROWS.map((row, r) => ({ row, letter: "A", lit: 1, agents: jam(f, row, Math.floor((row.post - row.x0 - row.size * 0.6) / (row.size * 0.66)), `bj${r}`, { push: [ROWS.push1, ROWS.push2], topple: FAIL.spam + r * 2 }) }));
  }
  return BOARD_ROWS.map((row, r) => ({
    row,
    letter: ["B", "C", "A"][r]!,
    lit: 1,
    agents: r < 2 ? stream(f, row, 820 + r * 30, 2.4, 3, 3, "cold", `bs${r}`) : stream(f, row, 860, 1.6, 1, 3, "invoice", "bs2"),
  }));
};

const gateFloor = (f: number) =>
  GATE_ROWS.map((row, r) => {
    if (r < 3) {
      const L = LIGHT[r]!;
      return { row, letter: "BCD"[r]!, lit: lit(f, L), agents: stream(f, row, L + 20, 2.4, 3, 3, "cold", `gs${r}`) };
    }
    const agents = [...jam(f, row, Math.floor((row.post - row.x0 - row.size * 0.6) / (row.size * 0.66)), "gjA", { leaveCold: FIX.hopB + 6, drain: MAIN.clear + 2 }), ...stream(f, row, MAIN.clear + 56, 1.6, 1, 3, "invoice", "gsA")];
    return { row, letter: "A", lit: 1, agents };
  });

const HIDE: [number, number][] = [[FAIL.delay1 - 4, GATE.pan - 3], [NOW.boarding - 14, BRAND.name - 3], [CTA.start - 4, 99999]];

export const NowBoarding: React.FC = () => {
  const f = useCurrentFrame();
  const shakeX = decay(f, FAIL.spam, 9, 18, 1.9) + decay(f, GATE.gate, 4, 14, 2.2);
  const shakeY = decay(f, FAIL.spam, 7, 18, 2.4);
  const cam: Cam = { s: keys(f, CAM_S), x: keys(f, CAM_X) + shakeX, y: keys(f, CAM_Y) + shakeY };
  const visL = cam.x - 540 / cam.s;
  const visR = cam.x + 540 / cam.s;
  const showBoard = visL < BOARD.x + BOARD.w + 40;
  const showGates = visR > GATES.x - 40;

  const jy = decay(f, ROWS.push1, 9) + decay(f, ROWS.push2, 11) + decay(f, FAIL.spam, 12, 20, 1.6);
  const jr = decay(f, ROWS.push1, 0.22) - decay(f, ROWS.push2, 0.26) + decay(f, FAIL.spam, 0.3, 20, 1.4);

  const lampRow = keys(f, [[0, 2], [ROWS.push1 + 2, 2], [ROWS.push1 + 8, 1], [ROWS.push2 + 2, 1], [ROWS.push2 + 8, 0]]);
  const lampOn = tween(f, ROWS.cold - 6, ROWS.cold + 4) * (1 - tween(f, GATE.pan, GATE.pan + 20));
  const lampColor = f >= FAIL.divert ? DB.red : DB.amber;
  const redGlow = tween(f, FAIL.divert - 4, FAIL.divert + 20) * (1 - tween(f, GATE.pan + 30, GATE.pan + 60));

  const glows: Glow[] = [];
  if (showBoard) {
    ROW_DATA.forEach((row, r) => {
      const card = CARDS[cardAt(f, row.card)];
      if (card && card.bg !== "#202227") glows.push({ x: BOARD.x + BOARD.pad, y: boardCardY(r), w: 930, h: BOARD.cardH, color: card.bg, o: 0.75 });
      else glows.push({ x: BOARD.x + BOARD.pad, y: boardCardY(r), w: 930, h: BOARD.cardH, color: "rgba(67,221,138,0.5)", o: 0.25 });
    });
  }
  const signGlow = (i: number) => {
    if (i === 0) return f < MAIN.clear ? "rgba(217,55,46,0.55)" : "rgba(34,168,99,0.5)";
    return f >= NOW.boarding ? "rgba(34,168,99,0.5)" : "rgba(246,181,42,0.35)";
  };
  if (showGates) {
    [0, 1, 2, 3].forEach((i) => {
      const l = i === 0 ? 1 : lit(f, LIGHT[i - 1]!);
      if (l > 0.05) glows.push({ x: GATES.x, y: gateY(i), w: GATES.w, h: GATES.signH, color: signGlow(i), o: 0.8 * l });
    });
  }

  const halo = (r: number, at: number, color: string) => {
    const o = tween(f, at - 3, at + 4) * (1 - tween(f, at + 26, at + 40));
    if (o <= 0.01) return null;
    return <div key={`h${r}-${at}`} style={{ position: "absolute", left: BOARD.x + BOARD.pad - 14, top: boardRowY(r) - 14, width: 930 + 28, height: BOARD.ch + 28, borderRadius: 16, border: `4px solid ${color}`, boxShadow: `0 0 30px ${color}, inset 0 0 24px ${color}`, opacity: o }} />;
  };
  const gatePulse = (r: number, at: number) => {
    const o = tween(f, at - 2, at + 3) * (1 - tween(f, at + 30, at + 50));
    if (o <= 0.01) return null;
    const gx = BOARD.x + BOARD.pad + 11 * (BOARD.cw + BOARD.gap);
    return <div key={`g${r}`} style={{ position: "absolute", left: gx - 10, top: boardRowY(r) - 10, width: BOARD.cw + 20, height: BOARD.ch + 20, borderRadius: 12, border: `4px solid ${DB.amber}`, boxShadow: `0 0 34px ${DB.amber}`, opacity: o }} />;
  };

  const arrIn = tween(f, NOW.replying - 2, NOW.replying + 18);
  const arrOut = tween(f, BRAND.name + 16, BRAND.name + 32, EASE.in);
  const doorOpen = (i: number) => tween(f, DOOR[i]!, DOOR[i]! + (i === 0 ? 22 : 70), EASE.inOut);
  const progress = (i: number) => {
    if (i === 0) return f < MAIN.clear ? 1 : keys(f, [[MAIN.clear, 0.12], [MAIN.clear + 60, 0.5], [1100, 0.9]]);
    const s = STREAM_AT[i - 1]!;
    return keys(f, [[s - 10, 0], [960, 0.46 - (i - 1) * 0.05], [NOW.replying + 4, 1]]);
  };
  const barColor = (i: number) => (i === 0 ? (f < MAIN.clear ? DB.red : DB.green) : f >= NOW.boarding ? DB.green : DB.amber);

  const gateCards: DrumStep[][] = [
    [{ key: "OVERBOOKED", at: 0 }, { key: "INVOICES", at: MAIN.clear - 6, cap: [1, 1] }],
    ...[0, 1, 2].map((k): DrumStep[] => [
      { key: "", at: 0 },
      { key: "BOARDING", at: LIGHT[k]! + 10 },
      { key: "NOW BOARDING", at: NOW.boarding - 8 + k * 4 },
      { key: "NOW LANDED", at: NOW.landed - 8 + k * 4 },
      { key: "NOW REPLYING", at: NOW.now - 2 + k * 2, land: NOW.replying + k * 4 },
    ]),
  ];
  const LABELS = ["willowrig.co", "trywillowrig.com", "getwillowrig.io", "willowrig.email"];

  const captionHidden = HIDE.some(([a, b]) => f >= a && f < b);

  return (
    <AbsoluteFill style={{ background: "#0C0D11", overflow: "hidden" }}>
      <Preload srcs={[0, 1, 2, 3, 4, 5].map((k) => `r6/grain-${k}.png`)} />
        <Layer cam={cam} k={0.35}>
          <Sky f={f} />
          <SkyReflection />
        </Layer>
        <Layer cam={cam}>
          <Wall />
          <Floor f={f} glows={glows} />
          {showBoard &&
            boardFloor(f).map(({ row, letter, lit: l, agents }, r) => (
              <div key={`bf${r}`}>
                <QueuePost x={row.post} x0={row.x0} y={row.y} size={row.size} letter={letter} lit={l} />
                <Agents agents={agents} />
              </div>
            ))}
          {showGates &&
            gateFloor(f).map(({ row, letter, lit: l, agents }, r) => (
              <div key={`gf${r}`}>
                <QueuePost x={row.post} x0={row.x0} y={row.y} size={row.size} letter={letter} lit={l} />
                <Agents agents={agents} />
              </div>
            ))}
          {showBoard && <div style={{ position: "absolute", left: BOARD.x, top: DB.floorLine + (DB.floorLine - BOARD.y - BOARD.h) * 0.4, width: BOARD.w, height: BOARD.h * 0.4, background: "linear-gradient(180deg, rgba(8,8,11,0.7), rgba(8,8,11,0.2) 75%, rgba(8,8,11,0))", maskImage: "linear-gradient(90deg, transparent, #000 8%, #000 92%, transparent)", WebkitMaskImage: "linear-gradient(90deg, transparent, #000 8%, #000 92%, transparent)" }} />}
          {showGates && <div style={{ position: "absolute", left: GATES.x, top: DB.floorLine + 8, width: GATES.w, height: 300, background: "linear-gradient(180deg, rgba(5,5,8,0.6), rgba(5,5,8,0))" }} />}
          {showBoard && (
            <>
              <Board
                f={f}
                title={TITLE}
                rows={ROW_DATA}
                cards={CARDS}
                drum={DRUM}
                lamp={{ y: boardRowY(0) + lampRow * BOARD.pitch, color: lampColor, on: lampOn }}
                glow={redGlow > 0.01 ? `rgba(217,55,46,${0.55 * redGlow})` : undefined}
                jolt={[0, jy, jr]}
              />
              {HOOK.all.map((at, r) => gatePulse(r, at))}
              {halo(0, ROWS.invoices, "rgba(243,239,230,0.85)")}
              {halo(1, ROWS.support, "rgba(243,239,230,0.85)")}
              {halo(2, ROWS.cold, "rgba(246,181,42,0.95)")}
            </>
          )}
          {showGates && (
            <>
              <GateHeader f={f} steps={[{ key: "GATES", at: 0 }, { key: "LOGO", at: BRAND.name - 6 }]} />
              {[0, 1, 2, 3].map((i) => (
                <GateSign
                  key={i}
                  f={f}
                  i={i}
                  letter={i === 0 ? [{ key: "A", at: 0, tone: DB.amber }] : [{ key: " ", at: 0, tone: DB.amber }, { key: "BCD"[i - 1]!, at: LIGHT[i - 1]! + 5, tone: DB.amber }]}
                  label={LABELS[i]!}
                  labelOn={i === 0 ? 1 : tween(f, LIGHT[i - 1]! + 7, LIGHT[i - 1]! + 16)}
                  card={gateCards[i]!}
                  drum={i === 0 ? DRUM : GATE_DRUM}
                  cards={CARDS}
                  lit={i === 0 ? 1 : lit(f, LIGHT[i - 1]!)}
                  glow={signGlow(i)}
                  door={doorOpen(i)}
                  progress={progress(i)}
                  barColor={barColor(i)}
                  seed={`gate${i}`}
                />
              ))}
              <Agents agents={agentsAt(f)} />
              {arrIn > 0 && arrOut < 1 && (
                <div style={{ position: "absolute", left: 0, top: 0, transform: `translate(${arrOut * 1150}px, ${(1 - arrIn) * 1100}px) rotate(${(1 - arrIn) * 4 - 1 + arrOut * 6}deg)`, transformOrigin: `${GATES.x + 470}px 1000px` }}>
                  <ArrivalsCard x={GATES.x + 50} y={780} w={900} name="Omar Haddad" subject="Re: quick question about onboarding" body="Good timing, actually. Free for a call next week?" tag="GATE B" />
                </div>
              )}
            </>
          )}
        </Layer>
      {!captionHidden && <Captions f={f} words={WORDS} voAt={VO_AT} y={1205} size={54} color="#FFFFFF" dim="rgba(255,255,255,0.42)" panel="rgba(10,11,14,0.84)" />}
      {f >= BRAND.name && <Wordmark f={f} at={BRAND.name} x={70} y={150} width={230} variant="white" />}
      <Vignette strength={0.34} />
      <Grain f={f} opacity={0.14} />
    </AbsoluteFill>
  );
};

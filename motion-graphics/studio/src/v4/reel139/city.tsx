import { random } from "remotion";
import { EASE, tween } from "../kits/premium";
import {
  Bench,
  Fence,
  House,
  type HouseSpec,
  houseH,
  item,
  type Item,
  Lamp,
  Pillar,
  PostBox,
  type Road,
  runStream,
  type Spawn,
  SO,
  Stall,
  type StreamDef,
  Tree,
  Van,
  type VKind,
} from "../kits/isometric-city-pro";
import { COLD, FLOOD, JAM, OLD, ROZ, SAB, SIGN } from "./timing";

export const PO_AT = { x: 6, y: 4 };
export const GATE_X = 9.6;
export const FACADE = 9;

export const ROADS: Road[] = [
  { axis: "x", at: 12.6, from: -30, to: 25 },
  { axis: "x", at: -2, from: -30, to: 25 },
  { axis: "x", at: 22, from: -30, to: 25 },
  { axis: "y", at: 15.4, from: -30, to: 60 },
  { axis: "y", at: 2, from: -30, to: 60 },
  ...[4.4, 9.8, 15.2, 20.6, 26, 31.4, 36.8].map((at): Road => ({ axis: "x", at, from: 25, to: 70, w: 2 })),
  ...[25, 30.4, 35.8, 41.2, 46.6, 52].map((at): Road => ({ axis: "y", at, from: -30, to: 60, w: 2 })),
];

export const DX = [27, 32.4, 37.8, 43.2, 48.6];
export const DY = [6.4, 11.8, 17.2, 22.6, 28];
export const BLOCK = 3.4;

export const OFFICES = [
  { dom: "try" as const, x: DX[1]! + 0.1, y: DY[1]! + 0.1 },
  { dom: "get" as const, x: DX[2]! + 0.1, y: DY[2]! + 0.1 },
  { dom: "email" as const, x: DX[3]! + 0.1, y: DY[3]! + 0.1 },
];
export const officeGate = (k: number) => ({ x: OFFICES[k]!.x + SO.w / 2, y: OFFICES[k]!.y + SO.d });

export const BB_HOUSE: HouseSpec = { x: DX[0]! + 0.1, y: DY[0]! + 0.1, w: 3.2, d: 3.2, floors: 3, c: "#A3C8EA", seed: "bbh", tank: false, stair: false };
export const BB_AT = { x: BB_HOUSE.x + 1.6, y: BB_HOUSE.y + 1.6, z: houseH(BB_HOUSE) };

const PALETTE = ["#E9B3A0", "#F2D49B", "#A9D6C3", "#A3C8EA", "#F4ECDF", "#E79B6C", "#CDB8E6", "#F1B866", "#DDE6A8", "#F0C4C9"];
const AWNING = ["#E8543A", "#2E86C1", "#27AE60", "#F39C12", "#8E44AD"];

export type Shadow = { x: number; y: number; w: number; d: number; h: number };
export const STATIC: Item[] = [];
export const SHADOWS: Shadow[] = [];
export const PATCHES: { x0: number; y0: number; x1: number; y1: number; c: string; edge?: string }[] = [];

const addHouse = (s: HouseSpec) => {
  const h = houseH(s);
  STATIC.push(item(s.seed, s.x, s.y, s.x + s.w, s.y + s.d, h + (s.tank ? 0.6 : 0.2), <House {...s} />));
  SHADOWS.push({ x: s.x, y: s.y, w: s.w, d: s.d, h });
};
const addTree = (x: number, y: number, s = 1, c?: string) => STATIC.push(item(`t${x},${y}`, x - 0.3 * s, y - 0.3 * s, x + 0.3 * s, y + 0.3 * s, 2.0 * s, <Tree x={x} y={y} s={s} c={c} />));
const addLamp = (x: number, y: number) => STATIC.push(item(`l${x},${y}`, x - 0.1, y - 0.1, x + 0.1, y + 0.1, 2.1, <Lamp x={x} y={y} seed={`${x},${y}`} />));

const fillBlock = (x0: number, y0: number, x1: number, y1: number, seed: string, fmin: number, fmax: number, treeP = 0.12) => {
  const depth = y1 - y0;
  const rows = depth > 3.1 ? 2 : 1;
  const rd = depth / rows;
  for (let r = 0; r < rows; r++) {
    const y = y0 + r * rd;
    let cx = x0;
    let k = 0;
    while (cx < x1 - 0.7) {
      const rr = (n: number) => random(`${seed}-${r}-${k}-${n}`);
      let w = Math.min(x1 - cx, 1.4 + rr(0) * 0.9);
      if (x1 - (cx + w) < 1.0) w = x1 - cx;
      if (rr(1) < treeP) addTree(cx + w / 2, y + rd / 2, 0.9 + rr(2) * 0.3, rr(3) < 0.5 ? "#4F8C3A" : "#5E9A3E");
      else
        addHouse({
          x: cx + 0.07,
          y: y + 0.07,
          w: w - 0.14,
          d: rd - 0.14,
          floors: fmin + Math.floor(rr(4) * (fmax - fmin + 1)),
          c: PALETTE[Math.floor(rr(5) * PALETTE.length)]!,
          seed: `${seed}${r}${k}`,
          tank: rr(6) < 0.65,
          stair: rr(7) < 0.45,
          shop: r === rows - 1 && rr(8) < 0.5 ? AWNING[Math.floor(rr(9) * AWNING.length)]! : undefined,
          laundry: rr(10) < 0.3,
        });
      cx += w;
      k++;
    }
  }
};

fillBlock(4.4, 0.4, 15.2, 3.6, "behind", 2, 4, 0.05);
fillBlock(-6, 0.4, 1.8, 12.4, "west", 2, 4);
fillBlock(17.8, 0.4, 24.8, 12.4, "east", 2, 3);
fillBlock(17.8, 15, 24.8, 21.8, "se", 1, 3);
fillBlock(-6, 15, 1.8, 21.8, "sw", 1, 2);
fillBlock(-8, -9, 24.8, -2.2, "north", 3, 5, 0.05);
fillBlock(-8, 24.4, 24.8, 31, "south", 2, 3);

PATCHES.push({ x0: 4.6, y0: 15.1, x1: 15.0, y1: 21.6, c: "#8DAE52", edge: "#6E9440" });
PATCHES.push({ x0: 5.2, y0: 9.15, x1: 15.0, y1: 12.5, c: "#E7D8BB", edge: "#CDB894" });
PATCHES.push({ x0: 9.0, y0: 15.1, x1: 10.2, y1: 21.6, c: "#E4D2AE" });
PATCHES.push({ x0: 4.6, y0: 18.0, x1: 15.0, y1: 18.9, c: "#E4D2AE" });
[[5.6, 16.2, 1.25], [7.4, 15.9, 1.1], [12.6, 16.0, 1.2], [14.3, 16.6, 1.0], [5.8, 20.3, 1.2], [8.0, 20.6, 1.0], [12.0, 20.2, 1.3], [14.2, 20.8, 1.1], [11.2, 19.9, 0.9]].forEach(([x, y, s]) => addTree(x!, y!, s));
STATIC.push(item("stall", 10.6, 15.3, 11.6, 16.1, 1.4, <Stall x={10.6} y={15.3} />));
STATIC.push(item("stall2", 6.4, 17.0, 7.4, 17.8, 1.4, <Stall x={6.4} y={17.0} c="#2E86C1" />));
STATIC.push(item("bench1", 12.4, 17.4, 13.4, 17.74, 0.6, <Bench x={12.4} y={17.4} />));
STATIC.push(item("bench2", 7.6, 19.2, 8.6, 19.54, 0.6, <Bench x={7.6} y={19.2} />));
[[4.9, 6], [4.9, 10.5], [14.4, 4.8], [14.6, 11.2]].forEach(([x, y]) => addTree(x!, y!, 1.05));
STATIC.push(item("postbox", 7.8, 10.2, 8.2, 10.6, 1.0, <PostBox x={8.0} y={10.4} />));
STATIC.push(item("pillarL", 7.8, 12.3, 8.2, 12.7, 1.3, <Pillar x={8.0} y={12.5} />));
STATIC.push(item("pillarR", 11.4, 12.3, 11.8, 12.7, 1.3, <Pillar x={11.6} y={12.5} />));
STATIC.push(item("fenceL", 5.2, 12.4, 7.75, 12.6, 0.7, <Fence x0={5.2} x1={7.75} y={12.5} />));
STATIC.push(item("fenceR", 11.85, 12.4, 15.0, 12.6, 0.7, <Fence x0={11.85} x1={15.0} y={12.5} />));
STATIC.push(item("park1", 13.6, 6.0, 15.4, 6.8, 1.0, <Van x={14.3} y={6.0} dir="y-" kind="mail" id="pk1" />));
STATIC.push(item("park2", 13.9, 8.2, 14.7, 10.0, 1.0, <Van x={14.3} y={8.2} dir="y-" kind="mail" id="pk2" />));
[[4.8, 12.3], [13.2, 12.3], [15.1, 9], [15.1, 3], [18, 15], [18, 20], [3, 15.0], [15.1, 18.5]].forEach(([x, y]) => addLamp(x!, y!));

const DIST: Record<string, [number, number, number] | "skip" | "park" | "market"> = {
  "1,1": "skip",
  "2,2": "skip",
  "3,3": "skip",
  "0,0": "skip",
  "1,2": "park",
  "2,3": "market",
  "3,4": "park",
  "0,1": [2, 3, 0.1],
  "2,1": [1, 2, 0.15],
  "1,0": [3, 4, 0.05],
  "2,0": [3, 4, 0.05],
  "3,1": [2, 3, 0.1],
  "3,2": [1, 2, 0.15],
  "4,3": [1, 2, 0.15],
};
for (let i = -1; i <= 4; i++) {
  for (let j = -1; j <= 5; j++) {
    const x0 = 27 + i * 5.4;
    const y0 = 6.4 + j * 5.4;
    if (x0 < 26) continue;
    const spec = DIST[`${i},${j}`] ?? [2, 3, 0.1];
    if (spec === "skip") continue;
    if (spec === "park") {
      PATCHES.push({ x0: x0 + 0.1, y0: y0 + 0.1, x1: x0 + BLOCK - 0.1, y1: y0 + BLOCK - 0.1, c: "#8DAE52", edge: "#6E9440" });
      [[0.7, 0.8, 1.1], [2.6, 0.7, 1.0], [0.8, 2.6, 1.2], [2.5, 2.6, 1.15], [1.7, 1.7, 0.9]].forEach(([a, b, s]) => addTree(x0 + a!, y0 + b!, s));
      continue;
    }
    if (spec === "market") {
      PATCHES.push({ x0: x0 + 0.1, y0: y0 + 0.1, x1: x0 + BLOCK - 0.1, y1: y0 + BLOCK - 0.1, c: "#E7D8BB", edge: "#CDB894" });
      [[0.3, 0.4], [1.8, 0.4], [0.3, 1.6], [1.8, 1.6]].forEach(([a, b], k) => STATIC.push(item(`mk${i}${j}${k}`, x0 + a!, y0 + b!, x0 + a! + 1, y0 + b! + 0.8, 1.4, <Stall x={x0 + a!} y={y0 + b!} c={AWNING[k % AWNING.length]!} />)));
      addTree(x0 + 1.2, y0 + 2.8, 1.0);
      addTree(x0 + 2.9, y0 + 2.9, 0.9);
      continue;
    }
    fillBlock(x0 + 0.05, y0 + 0.05, x0 + BLOCK - 0.05, y0 + BLOCK - 0.05, `d${i}${j}`, spec[0], spec[1], spec[2]);
  }
}
OFFICES.forEach((o) => {
  addTree(o.x + SO.w + 0.05, o.y + SO.d + 0.6, 0.75);
  addLamp(o.x - 0.05, o.y + SO.d + 0.75);
  addLamp(o.x + SO.w + 0.15, o.y + 0.2);
});
[[30.2, 15.0], [35.6, 20.4], [41, 25.8], [36, 15], [41.4, 20.4], [30.4, 20.4], [46.4, 25.8]].forEach(([x, y]) => addLamp(x!, y!));

const ramp = (f: number, a: number, b: number, v0: number, v1: number) => v0 + (v1 - v0) * tween(f, a, b, EASE.inOut);

const coldSpawns: Spawn[] = [];
for (let t = COLD.first - 18; t <= 486; t += 15) coldSpawns.push({ t, kind: "cold" });
const poSpawns: Spawn[] = [{ t: SAB.vans[0] - 14, kind: "invoice" }, { t: SAB.vans[1] - 14, kind: "client" }, { t: SAB.vans[2] - 14, kind: "hiring" }, ...coldSpawns];

export const PO_PATH: [number, number][] = [
  [GATE_X, 8.4],
  [GATE_X, 14.25],
  [15.95, 14.25],
  [15.95, 60],
];
export const PO_STREAM: StreamDef = {
  id: "po",
  path: PO_PATH,
  spawns: poSpawns,
  speed: (f) => ramp(f, COLD.ease, FLOOD.pull, 0.1, 0.27),
  gap: 2.3,
  wall: { s: 3.55 + 2.3 * 10, first: 3 },
  freeze: JAM.stop,
  cut: FACADE,
};

const atJam = runStream(PO_STREAM, JAM.stop);
let invIdx = 3;
let bestD = 99;
atJam.forEach((v) => {
  if (v.i < 3) return;
  const d = Math.abs(v.s - 3.55);
  if (d < bestD) {
    bestD = d;
    invIdx = v.i;
  }
});
PO_STREAM.spawns[invIdx]!.kind = "invoice";
PO_STREAM.spawns.length = invIdx + 1;
export const INV_S = atJam[invIdx]!.s;
export const BARRIER_Y = Math.min(12.45, PO_PATH[0]![1] + INV_S + 0.25);
export const INV_POS = { x: GATE_X, y: PO_PATH[0]![1] + INV_S };

const cityKinds: VKind[] = ["auto", "autoG", "auto", "autoG", "auto"];
const citySpawns = (from: number, to: number, step: number, seed: string, denseFrom?: number, denseStep = 7): Spawn[] => {
  const out: Spawn[] = [];
  let k = 0;
  for (let t = from; t <= to; t += denseFrom !== undefined && t >= denseFrom ? denseStep : step) {
    out.push({ t: t + Math.floor(random(`${seed}${k}`) * 10), kind: cityKinds[Math.floor(random(`${seed}k${k}`) * cityKinds.length)]! });
    k++;
  }
  return out;
};

const firstAfter = (st: StreamDef, at: number, s: number) => {
  const run = runStream({ ...st, wall: undefined, freeze: undefined }, at);
  const k = run.findIndex((v) => v.s < s);
  return k < 0 ? run.length : k;
};

const westBase: StreamDef = { id: "west", path: [[27, 13.15], [-30, 13.15]], spawns: citySpawns(-900, 486, 64, "w", 330, 13), speed: (f) => ramp(f, 300, 360, 0.08, 0.22), gap: 2.1, freeze: JAM.stop };
export const WEST_STREAM: StreamDef = { ...westBase, wall: { s: 27 - 11.0, first: firstAfter(westBase, 360, 27 - 11.0) } };
const northBase: StreamDef = { id: "north", path: [[17.05, 44], [17.05, -30]], spawns: citySpawns(-900, 486, 70, "n", 320, 13), speed: (f) => ramp(f, 280, 340, 0.08, 0.22), gap: 2.1, freeze: JAM.stop };
export const NORTH_STREAM: StreamDef = { ...northBase, wall: { s: 44 - 15.2, first: firstAfter(northBase, 340, 44 - 15.2) } };

export const PO_AFTER: StreamDef = { id: "poAfter", path: PO_PATH, spawns: [{ t: OLD.cut - 40, kind: "client" }, { t: OLD.inv - 16, kind: "invoice" }], speed: 0.1, gap: 2.3, cut: FACADE };
export const WEST_AFTER: StreamDef = { id: "westA", path: [[27, 13.15], [-30, 13.15]], spawns: citySpawns(300, 1300, 74, "wa"), speed: 0.08, gap: 2.1 };
export const NORTH_AFTER: StreamDef = { id: "northA", path: [[17.05, 44], [17.05, -30]], spawns: citySpawns(300, 1300, 80, "na"), speed: 0.08, gap: 2.1 };

export const OFFICE_STREAMS: StreamDef[] = OFFICES.map((o, k) => {
  const g = officeGate(k);
  const t0 = [SIGN.on[0] - 6, ROZ.vans[0], ROZ.vans[2]][k]! + 12;
  return {
    id: `off${k}`,
    path: [[g.x, g.y - 0.3], [g.x, g.y + 1.4], [10, g.y + 1.4]],
    spawns: [{ t: t0 - 12, kind: o.dom }, { t: t0 + 34, kind: o.dom }, { t: t0 + 520, kind: o.dom }],
    speed: 0.07,
    gap: 2.3,
    cut: g.y,
  };
});
export const DIST_AUTOS: StreamDef[] = [
  { id: "da1", path: [[60, 22.1], [10, 22.1]], spawns: citySpawns(300, 1400, 120, "da1"), speed: 0.06, gap: 2.1 },
  { id: "da2", path: [[36.3, -10], [36.3, 50]], spawns: citySpawns(300, 1400, 140, "da2"), speed: 0.06, gap: 2.1 },
  { id: "da3", path: [[42.7, 50], [42.7, -10]], spawns: citySpawns(300, 1400, 130, "da3"), speed: 0.06, gap: 2.1 },
];

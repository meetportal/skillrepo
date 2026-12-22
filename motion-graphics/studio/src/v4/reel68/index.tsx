import { getLength, getPointAtLength } from "@remotion/paths";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import {
  arrowPaths,
  BH,
  Board,
  boardCam,
  type Bucket,
  bucketParts,
  type CamKey,
  type CamState,
  camTransform,
  camView,
  dripPath,
  envelopePath,
  Eraser,
  type Ghost,
  hatchPath,
  INK,
  InkDefs,
  InkMark,
  type LineMark,
  type Mark,
  Marker,
  markerAt,
  measure,
  progress,
  type Pt,
  roughEllipse,
  roughLine,
  smooth,
  tickPath,
  tipOf,
  Tray,
  BW,
} from "../kits/live-board";
import { Captions, EASE, Grain, Vignette } from "../kits/premium";
import { Printout } from "./printout";
import { WORDS } from "./timing";

export const MAIN: Bucket = { cx: 573, rimY: 1700, rx: 291, ry: 66, botY: 2100, rx2: 218, ry2: 46, seed: "main" };
export const TRIO: Bucket[] = [1145, 1445, 1745].map((cx, i) => ({ cx, rimY: 1691, rx: 136, ry: 32, botY: 1891, rx2: 102, ry2: 24, seed: `trio${i}` }));
const TRIO_LABELS: { text: string; x: number; y: number; anchor: "start" | "middle" | "end" }[] = [
  { text: "trywillowrig.com", x: 1085, y: 1990, anchor: "start" },
  { text: "getwillowrig.io", x: 1445, y: 2072, anchor: "middle" },
  { text: "willowrig.email", x: 1927, y: 2154, anchor: "end" },
];
const SAFE_Y = 1745;
const WATER_TOP = 1772;
const LABEL_SIZE = 78;
const LABEL_Y = 1990;
const HOOK_X = 274;
const HOOK_SIZE = 134;
const HOOK_Y = [3090, 3265, 3440];
const BOX = { x0: 220, y0: 2350, x1: 930, y1: 2960 };
const PRINT = { x: 1112, y: 2468, rot: 1.1 };

export const T = {
  hookCopyEnd: 17,
  strike1: 117,
  strike2: 127,
  nope: 137,
  camBucket: 150,
  rim: 177,
  label: 205,
  envs: [240, 258, 276],
  hatch: 300,
  hatchEnd: 340,
  brim: 343,
  camOver: 346,
  box: 368,
  spam: 384,
  drips: [404, 418, 426, 432],
  camNormals: 455,
  normals: [480, 498, 516],
  cut: 555,
  trio: [562, 578, 594],
  labels: [611, 628, 644],
  safe: 674,
  fills: [708, 733, 758],
  ticks: [792, 798, 804],
  camWide: 810,
  erase: 812,
  eraseEnd: 842,
  umbrella: 844,
  shaft: 856,
  pour: [862, 870, 878],
  redirect: [888, 895, 902],
  brace: 922,
  mailInfra: 933,
  printout: 924,
  tapes: [939, 945] as [number, number],
  camFinal: 930,
  cta1: 964,
  cta2: 988,
  ul: [1030, 1038],
  cta3: 1044,
  cta4: 1060,
  rest: 1088,
  capsOff: 954,
};

const GHOSTS: Ghost[] = [
  { kind: "text", text: "ideas", x: 1500, y: 330, size: 160, rot: -4, o: 0.06 },
  { kind: "line", d: roughLine([[260, 210], [700, 170], [1100, 230]], "g0", 8), w: 140, o: 0.035 },
  { kind: "text", text: "standup", x: 1110, y: 3250, size: 150, rot: -3, o: 0.075 },
  { kind: "line", d: roughEllipse(1580, 3090, 150, 90, "g1"), w: 12, o: 0.08 },
  { kind: "line", d: roughLine([[1100, 3330], [1400, 3300], [1650, 3345]], "g2", 5), w: 11, o: 0.09 },
  { kind: "text", text: "todo", x: 1250, y: 3620, size: 130, rot: 4, o: 0.07 },
  { kind: "line", d: roughLine([[120, 3020], [600, 2980], [1000, 3060]], "g3", 10), w: 170, o: 0.035 },
  { kind: "line", d: roughLine([[1700, 2330], [1950, 2290], [2060, 2420]], "g4", 4), w: 11, o: 0.09 },
  { kind: "line", d: roughLine([[1250, 2300], [1900, 2260]], "g5", 6), w: 140, o: 0.03 },
  { kind: "line", d: roughLine([[1850, 560], [2050, 760], [1880, 900]], "g6", 4), w: 11, o: 0.08 },
  { kind: "line", d: roughLine([[150, 1250], [900, 1220]], "g7", 6), w: 130, o: 0.03 },
  { kind: "text", text: "retro", x: 1560, y: 2900, size: 140, rot: -2, o: 0.06 },
  { kind: "line", d: roughLine([[900, 3480], [1500, 3450], [2000, 3500]], "g8", 8), w: 150, o: 0.03 },
  { kind: "line", d: roughLine([[1300, 3640], [1560, 3600], [1700, 3700]], "g9", 4), w: 11, o: 0.08 },
];

export const CAM: CamKey[] = [
  { at: 0, s: 1.45, x: 566, y: 3300 },
  { at: T.camBucket, dur: 50, s: 1.4, x: 573, y: 1760 },
  { at: T.camOver, dur: 45, s: 1.0, x: 560, y: 1996 },
  { at: T.camNormals, dur: 40, s: 1.15, x: 573, y: 2780 },
  { at: T.cut, cut: true, s: 1.0, x: 1506, y: 2091 },
  { at: T.camWide, cut: true, s: 0.58, x: 1095, y: 2050 },
  { at: T.camFinal, dur: 60, s: 0.515, x: 1100, y: 2101, drift: [0.00005, 0, 0] },
];

const CAP_ANCHORS: [number, number][] = [
  [0, 2862],
  [153, 1320],
  [415, 2190],
  [T.cut, 2316],
  [797, 1000],
];

const captionY = (f: number, cam: CamState) => {
  const anchor = CAP_ANCHORS.filter(([at]) => at <= f).pop()![1];
  return Math.max(270, Math.min(1250, 960 + (anchor - cam.y) * cam.s));
};

const ERASE_PATH = (() => {
  const pts: Pt[] = [[-700, 1500], [250, 1420]];
  const xs = [250, 420, 590, 760, 930];
  xs.forEach((x, i) => {
    const yEnd = i % 2 ? 1420 : 3520;
    pts.push([x + (i % 2 ? -10 : 10), yEnd]);
    const nx = xs[i + 1];
    if (nx !== undefined) pts.push([nx, yEnd]);
  });
  pts.push([760, 3600], [520, 3570]);
  return roughLine(pts, "erase", 14, 120);
})();
const ERASE_LEN = getLength(ERASE_PATH);

const canopyY = (x: number) => 1612 - 168 * Math.sqrt(Math.max(0, 1 - ((x - MAIN.cx) / 250) ** 2));

export const buildMarks = (): Mark[] => {
  const marks: Mark[] = [];
  const line = (id: string, d: string, at: number, dur: number, ink: Mark["ink"], extra: Partial<LineMark> = {}) => marks.push({ kind: "line", id, d, at, dur, ink, ...extra });
  const text = (id: string, t: string, x: number, y: number, size: number, at: number, dur: number, ink: Mark["ink"], extra: Partial<Extract<Mark, { kind: "text" }>> = {}) =>
    marks.push({ kind: "text", id, text: t, x, y, size, at, dur, ink, ...extra });

  text("spam", "spam =", HOOK_X, HOOK_Y[0]!, HOOK_SIZE, -44, 26, "black", { group: "hook" });
  text("bad", "bad", HOOK_X, HOOK_Y[1]!, HOOK_SIZE, -14, 12, "black", { group: "hook" });
  text("copy", "copy?", HOOK_X, HOOK_Y[2]!, HOOK_SIZE, -1, T.hookCopyEnd + 1, "black", { group: "hook" });
  const bad = measure("bad", HOOK_SIZE);
  const copy = measure("copy?", HOOK_SIZE);
  line("strike1", roughLine([[HOOK_X - 20, HOOK_Y[1]! - 38], [HOOK_X + bad + 24, HOOK_Y[1]! - 58]], "s1", 2, 60), T.strike1, 6, "red", { w: 15, group: "hook" });
  line("strike2", roughLine([[HOOK_X - 20, HOOK_Y[2]! - 36], [HOOK_X + copy + 24, HOOK_Y[2]! - 60]], "s2", 2, 60), T.strike2, 7, "red", { w: 15, group: "hook" });
  text("nope", "nope", HOOK_X + bad + 56, HOOK_Y[1]! - 4, 106, T.nope, 16, "red", { group: "hook" });

  const mp = bucketParts(MAIN);
  line("mRim", mp.rim, T.rim, 7, "black", { w: 13 });
  line("mBody", mp.body, T.rim + 8, 9, "black", { w: 13 });
  line("mBand", mp.band, T.rim + 18, 4, "black", { w: 8 });
  text("mLabel", "willowrig.co", MAIN.cx, LABEL_Y, LABEL_SIZE, T.label, 16, "black", { anchor: "middle" });

  const envs: [number, number, Pt, Pt, number][] = [
    [320, 1462, [395, 1556], [430, 1626], 0.1],
    [508, 1430, [573, 1526], [573, 1622], 0],
    [696, 1462, [751, 1556], [716, 1626], -0.1],
  ];
  envs.forEach(([x, y, a, b, bend], i) => {
    const at = T.envs[i]!;
    line(`env${i}`, envelopePath(x, y, 130, 86, `e${i}`), at, 8, "black", { w: 10, group: "mess" });
    const ar = arrowPaths(a, b, `ea${i}`, bend, 26);
    line(`envA${i}`, ar.shaft, at + 9, 4, "black", { w: 9, group: "mess" });
    line(`envH${i}`, ar.head, at + 14, 3, "black", { w: 9, group: "mess" });
  });

  line("mHatch", hatchPath(MAIN, MAIN.rimY - MAIN.ry + 10, 42, "mh"), T.hatch, T.hatchEnd - T.hatch, "blue", { w: 11, layer: "under", clip: "lb-main-in", mask: "lb-main-knock", group: "mess" });

  const { cx, rimY, rx, ry, botY } = MAIN;
  const brim = smooth([
    [cx - rx - 22, rimY + 54],
    [cx - rx - 20, rimY + 4],
    ...Array.from({ length: 13 }, (_, i): Pt => {
      const a = Math.PI * 1.04 + (Math.PI * 0.92 * i) / 12;
      return [cx + Math.cos(a) * rx * 1.01, rimY + Math.sin(a) * ry - (i % 2 ? 26 : 7)];
    }),
    [cx + rx + 20, rimY + 4],
    [cx + rx + 24, rimY + 58],
  ]);
  line("brim", brim, T.brim, 5, "blue", { w: 11, group: "mess" });

  const { x0, y0, x1, y1 } = BOX;
  line("spamBox", roughLine([[x0 + 4, y0 + 3], [x1, y0 - 3], [x1 + 5, y1], [x0 - 4, y1 + 4], [x0 + 2, y0 - 18]], "sb", 3, 80), T.box, 14, "red", { w: 15, group: "mess" });
  text("spamT", "SPAM", x0 + 84, y0 + 176, 140, T.spam, 14, "red", { group: "mess" });

  const fall = (side: number): Pt[] => [
    [cx + side * (rx - 12), rimY - 8],
    [cx + side * (rx + 12), rimY + 4],
    [cx + side * (rx + 20), rimY + 70],
    [cx + side * (rx + 21), rimY + 220],
    [cx + side * (rx + 20), botY],
    [cx + side * (rx + 21), BOX.y0 + 46],
  ];
  const drips: { pts: Pt[]; at: number; dur: number }[] = [
    { pts: fall(-1), at: T.drips[0]!, dur: 11 },
    { pts: [[cx - rx + 52, rimY + ry - 6], [cx - rx + 50, rimY + ry + 50], [cx - rx + 56, rimY + ry + 96]], at: T.drips[1]!, dur: 5 },
    { pts: [[cx + rx - 52, rimY + ry - 6], [cx + rx - 55, rimY + ry + 40], [cx + rx - 50, rimY + ry + 76]], at: T.drips[2]!, dur: 4 },
    { pts: fall(1), at: T.drips[3]!, dur: 11 },
  ];
  drips.forEach(({ pts, at, dur }, i) => {
    const end = pts[pts.length - 1]!;
    line(`drip${i}`, dripPath(pts, `dp${i}`), at, dur, "red", { w: 13, group: "mess" });
    line(`drop${i}`, roughLine([[end[0], end[1] - 4], [end[0] + 1, end[1] + 11]], `dq${i}`, 0), at + dur, 2, "red", { w: 28, group: "mess" });
  });

  ["invoice", "hiring", "support"].forEach((label, i) => {
    const ex = x0 + 42 + i * 205;
    const ey = y0 + 352 + (i === 1 ? 24 : 0);
    const at = T.normals[i]!;
    line(`nEnv${i}`, envelopePath(ex, ey, 190, 125, `ne${i}`), at, 8, "black", { w: 9, group: "mess" });
    text(`nLab${i}`, label, ex + 95, ey + 114, 46, at + 9, 6, "black", { anchor: "middle", group: "mess" });
  });

  TRIO.forEach((b, i) => {
    const p = bucketParts(b);
    line(`tRim${i}`, p.rim, T.trio[i]!, 6, "black", { w: 11 });
    line(`tBody${i}`, p.body, T.trio[i]! + 7, 8, "black", { w: 11 });
  });
  TRIO_LABELS.forEach((l, i) => {
    const wdt = measure(l.text, LABEL_SIZE);
    const x = l.anchor === "end" ? l.x - wdt : l.anchor === "middle" ? l.x - wdt / 2 : l.x;
    text(`tLab${i}`, l.text, x, l.y, LABEL_SIZE, T.labels[i]!, 15, "black");
  });
  line("safe", roughLine([[1004, SAFE_Y + 4], [1445, SAFE_Y - 2], [1905, SAFE_Y + 3]], "safe", 2, 80), T.safe, 18, "green", { w: 10, dash: "28 22" });
  TRIO.forEach((b, i) => {
    line(`tFill${i}`, hatchPath(b, WATER_TOP, 30, `tf${i}`, 10), T.fills[i]!, 22, "blue", { w: 9, layer: "under", clip: `lb-trio-in-${i}` });
  });
  TRIO.forEach((b, i) => line(`tTick${i}`, tickPath(b.cx + 96, 1652, 50), T.ticks[i]!, 4, "green", { w: 11 }));

  const canopy = smooth([
    ...Array.from({ length: 19 }, (_, i): Pt => {
      const a = Math.PI + (Math.PI * i) / 18;
      return [cx + Math.cos(a) * 250, 1612 + Math.sin(a) * 168];
    }),
    ...Array.from({ length: 4 }, (_, k): Pt[] => {
      const xs = cx + 250 - k * 125;
      return [
        [xs - 31, 1588],
        [xs - 62, 1581],
        [xs - 94, 1588],
        [xs - 125, 1612],
      ];
    }).flat(),
  ]);
  line("umbrella", canopy, T.umbrella, 11, "black", { w: 12 });
  line("shaft", roughLine([[cx, 1418], [cx + 2, 1600], [cx + 2, 1640], [cx - 16, 1656], [cx - 32, 1642]], "sh", 1, 40), T.shaft, 4, "black", { w: 10 });

  [430, 573, 716].forEach((px, i) => {
    const at = T.pour[i]!;
    line(`pEnv${i}`, envelopePath(px - 50, 1236, 100, 66, `pe${i}`), at, 3, "black", { w: 8 });
    const hit = px === cx ? 1404 : canopyY(px) - 12;
    const ar = arrowPaths([px, 1316], [px + 2, hit], `pa${i}`, 0, 22);
    line(`pArr${i}`, ar.shaft, at + 4, 2, "black", { w: 8 });
    line(`pHead${i}`, ar.head, at + 6, 1, "black", { w: 8 });
  });

  const redirect: [Pt, Pt, number][] = [
    [[842, 1598], [1096, 1646], -0.16],
    [[842, 1588], [1392, 1646], -0.13],
    [[842, 1578], [1692, 1646], -0.1],
  ];
  redirect.forEach(([a, b, bend], i) => {
    const at = T.redirect[i]!;
    const ar = arrowPaths(a, b, `rd${i}`, bend, 26);
    line(`rArr${i}`, ar.shaft, at, 5, "black", { w: 9 });
    line(`rHead${i}`, ar.head, at + 5, 2, "black", { w: 9 });
  });

  line("brace", smooth([[1009, 1515], [1022, 1487], [1405, 1483], [1445, 1453], [1485, 1483], [1868, 1487], [1881, 1515]]), T.brace, 9, "green", { w: 12 });
  text("mi", "Mailinfra", 1445, 1424, 110, T.mailInfra, 16, "green", { anchor: "middle" });

  text("cta1", "start free", 255, 900, 190, T.cta1, 20, "black");
  text("cta2", "mailinfra.co", 255, 1110, 190, T.cta2, 28, "black");
  const cw = measure("mailinfra.co", 190);
  line("ul1", roughLine([[240, 1152], [255 + cw + 18, 1145]], "u1", 2, 90), T.ul[0]!, 6, "green", { w: 14 });
  line("ul2", roughLine([[262, 1184], [255 + cw - 30, 1179]], "u2", 2, 90), T.ul[1]!, 6, "green", { w: 14 });
  const noteX = 255 + cw + 80;
  text("cta3", "only pay", noteX, 1012, 108, T.cta3, 13, "green");
  text("cta4", "when it works", noteX, 1128, 108, T.cta4, 13, "green");
  return marks;
};

const Wash: React.FC<{ m: Mark; f: number; top: number; bottom: number; x0: number; x1: number; clip: string; mask?: string }> = ({ m, f, top, bottom, x0, x1, clip, mask }) => {
  const k = progress(f, m);
  if (k <= 0) return null;
  const level = k >= 1 ? top : Math.max(top, tipOf(m, k)[1] + 14);
  const body = (
    <g clipPath={`url(#${clip})`}>
      <rect x={x0} y={level} width={x1 - x0} height={bottom - level} fill={INK.blue} opacity={0.17} />
    </g>
  );
  return mask ? <g mask={`url(#${mask})`}>{body}</g> : body;
};

export const BucketBoard: React.FC = () => {
  const f = useCurrentFrame();
  const marks = buildMarks();
  const cam = boardCam(f, CAM);
  const view = camView(cam);
  const camAt = (t: number) => boardCam(t, CAM);
  const marker = markerAt(f, marks, camAt, [[T.cut - 23, T.cut + 3], [T.erase - 6, T.eraseEnd + 2]], [{ at: T.rest, x: 1770, y: 3330, dur: 30 }]);
  const erasable = (m: Mark) => m.group === "mess" || m.group === "hook";
  const under = marks.filter((m) => m.kind === "line" && m.layer === "under");
  const over = marks.filter((m) => !(m.kind === "line" && m.layer === "under"));
  const mp = bucketParts(MAIN);
  const labelW = measure("willowrig.co", LABEL_SIZE);
  const ek = EASE.inOut(Math.max(0, Math.min(1, (f - T.erase) / (T.eraseEnd - T.erase))));
  const erasing = f >= T.erase - 1 && f <= T.eraseEnd + 1;
  const ep = getPointAtLength(ERASE_PATH, ERASE_LEN * ek);
  const eraseStroke = (color: string) =>
    ek > 0 ? <path d={ERASE_PATH} fill="none" stroke={color} strokeWidth={300} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={ek >= 1 ? undefined : "1 1"} strokeDashoffset={ek >= 1 ? undefined : 1 - ek} /> : null;
  const hatch = marks.find((m) => m.id === "mHatch")!;
  const fills = TRIO.map((_, i) => marks.find((m) => m.id === `tFill${i}`)!);

  return (
    <AbsoluteFill style={{ background: "#D8D3CA", overflow: "hidden" }}>
      <div style={{ position: "absolute", left: 0, top: 0, width: 1, height: 1, transform: camTransform(cam), transformOrigin: "0 0" }}>
        <Board ghosts={GHOSTS} view={view}>
          <svg width={BW} height={BH} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
            <InkDefs />
            <defs>
              <clipPath id="lb-main-in">
                <path d={mp.clip} />
              </clipPath>
              <clipPath id="lb-residue">
                <rect x={180} y={1600} width={800} height={600} />
              </clipPath>
              <mask id="lb-main-knock" maskUnits="userSpaceOnUse" x={-400} y={-400} width={BW + 800} height={BH + 800}>
                <rect x={-400} y={-400} width={BW + 800} height={BH + 800} fill="#fff" />
                <rect x={MAIN.cx - labelW / 2 - 24} y={LABEL_Y - 70} width={labelW + 48} height={LABEL_SIZE * 1.22} rx={16} fill="#000" />
              </mask>
              {TRIO.map((b, i) => (
                <clipPath id={`lb-trio-in-${i}`} key={i}>
                  <path d={bucketParts(b).clip} />
                </clipPath>
              ))}
              <mask id="lb-erase" maskUnits="userSpaceOnUse" x={-1000} y={-400} width={BW + 2000} height={BH + 1200}>
                <rect x={-1000} y={-400} width={BW + 2000} height={BH + 1200} fill="#fff" />
                {eraseStroke("#000")}
              </mask>
              <mask id="lb-erased" maskUnits="userSpaceOnUse" x={-1000} y={-400} width={BW + 2000} height={BH + 1200}>
                {eraseStroke("#fff")}
              </mask>
            </defs>
            {ek > 0 ? (
              <g mask="url(#lb-erased)" clipPath="url(#lb-residue)">
                <g filter="url(#lb-ghost)" opacity={0.08}>
                  <Wash m={hatch} f={f} top={MAIN.rimY - MAIN.ry} bottom={MAIN.botY + MAIN.ry2} x0={MAIN.cx - MAIN.rx} x1={MAIN.cx + MAIN.rx} clip="lb-main-in" mask="lb-main-knock" />
                  {marks
                    .filter((m) => m.group === "mess")
                    .map((m) => (
                      <InkMark key={m.id} m={m} f={f} />
                    ))}
                </g>
              </g>
            ) : null}
            <g filter="url(#lb-ink)">
              <g mask="url(#lb-erase)">
                <Wash m={hatch} f={f} top={MAIN.rimY - MAIN.ry} bottom={MAIN.botY + MAIN.ry2} x0={MAIN.cx - MAIN.rx} x1={MAIN.cx + MAIN.rx} clip="lb-main-in" mask="lb-main-knock" />
                {under.filter(erasable).map((m) => (
                  <InkMark key={m.id} m={m} f={f} />
                ))}
              </g>
              {TRIO.map((b, i) => (
                <Wash key={i} m={fills[i]!} f={f} top={WATER_TOP} bottom={b.botY + b.ry2} x0={b.cx - b.rx} x1={b.cx + b.rx} clip={`lb-trio-in-${i}`} />
              ))}
              {under
                .filter((m) => !erasable(m))
                .map((m) => (
                  <InkMark key={m.id} m={m} f={f} />
                ))}
              <g mask="url(#lb-erase)">
                {over.filter(erasable).map((m) => (
                  <InkMark key={m.id} m={m} f={f} />
                ))}
              </g>
              {over
                .filter((m) => !erasable(m))
                .map((m) => (
                  <InkMark key={m.id} m={m} f={f} />
                ))}
            </g>
          </svg>
        </Board>
        <Printout f={f} at={T.printout} tapes={T.tapes} x={PRINT.x} y={PRINT.y} rot={PRINT.rot} />
        <Tray
          markers={[
            { ink: "black", x: 690, rot: -0.8 },
            { ink: "red", x: 1060, rot: -1 },
            { ink: "blue", x: 1420, rot: 1.2 },
            { ink: "green", x: 1790, rot: -0.5 },
          ]}
          eraserX={320}
          hideEraser={f >= T.erase - 30}
        />
        {f >= T.erase - 1 && ep ? <Eraser x={ep.x} y={ep.y} lift={erasing ? 6 : 0} tilt={erasing ? Math.sin(f * 0.9) * 3 : -5} /> : null}
        <div style={{ position: "absolute", left: 0, top: 0 }}>
          <Marker s={marker} />
        </div>
      </div>
      <AbsoluteFill style={{ filter: "drop-shadow(0 6px 14px rgba(30,30,40,0.16))" }}>
        <Captions f={f} words={WORDS} voAt={0.2} y={captionY(f, cam)} size={50} panel="#FFFFFF" hideFrom={T.capsOff} hideUntil={100000} />
      </AbsoluteFill>
      <Vignette strength={0.2} />
      <Grain f={f} opacity={0.14} />
    </AbsoluteFill>
  );
};

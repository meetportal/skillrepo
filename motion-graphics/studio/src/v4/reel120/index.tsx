import React from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from "remotion";
import words from "../../../public/vo/120-english-blueprint/words.json";
import {
  arrowHead,
  BP,
  breakerMarks,
  BreakerHandle,
  bulbMarks,
  BulbGlow,
  camAt,
  camCss,
  type CamKey,
  clamp01,
  circlePts,
  cloudPts,
  Desk,
  dim,
  fill,
  GlowDefs,
  Grid,
  hatch,
  Ink,
  LampLight,
  line,
  type Mark,
  pencil,
  Pin,
  poseAt,
  type Pt,
  Preload,
  rect,
  RedPencil,
  SetSquare,
  SheetCaption,
  SheetPaper,
  Spark,
  Stamp,
  StickyNote,
  Straightedge,
  Tag,
  TechPen,
  text,
  type Tone,
  Border,
} from "../kits/drafting-sheet-pro";
import { EASE, FONT, Grain, settle, snap, tween, Vignette } from "../kits/premium";
import { BRAND, CAPTION_SKIP, CIRC, COLD, CTA, DURATION, EMAIL, HOLD, LIT, OUT, REV, ROOMS, TRIP, VO_AT } from "./timing";

const PRE = -400;

const A = { l: 150, r: 930, wall: 20, roof: 290, slab: 24 };
const FLOORS = [
  { key: "hiring", label: "HIRING", c: 314, at: ROOMS.hiring },
  { key: "support", label: "SUPPORT", c: 566, at: ROOMS.support },
  { key: "billing", label: "BILLING", c: 818, at: ROOMS.billing },
];
const ROOM_H = 230;
const BASE = { c: 1072, fl: 1400 };
const RISER_X = 270;
const BULB_X = 400;
const BREAKER_A = { x: 200, y: 1200, w: 140, h: 170 };
const JUNCTION: Pt = [RISER_X, 1140];
export const OUT_ORDER = [OUT.lights, OUT.lights + 8, OUT.lights + 16];

const B = { l: 560, r: 1000, roof: 300 };
const FLOORS_B = [
  { label: "HIRING", c: 318 },
  { label: "SUPPORT", c: 474 },
  { label: "BILLING", c: 630 },
];
const ROOM_HB = 140;
const RISER_B = 600;
const BREAKER_B = { x: 130, y: 470, w: 140, h: 170 };
const ROWS = [1010, 1340, 1670];
const DOMAINS = ["trywillowrig.com", "getwillowrig.io", "willowrig.email"];
const MOD = { x: 104, w: 252, h: 250, dy: 40 };
const BULBS_X = [880, 982];
export const BULB_ON = [
  [LIT.lights + 2, LIT.lights + 26],
  [LIT.lights + 10, LIT.lights + 34],
  [LIT.lights + 18, LIT.lights + 42],
];
const TB = { x: 60, y: 2080, w: 960, rowA: 2190, rowB: 2420, bottom: 2870, split: 540 };
const SHEET_B_BOTTOM = 2960;
const RAMP_X = 560;
const PANEL_AT = REV.heres + 26;

const RISER_TOP = 330;
const RISER_AT = -72;
const RISER_DUR = 130;
const reachAt = (y: number) => RISER_AT + RISER_DUR * ((BREAKER_A.y - y) / (BREAKER_A.y - RISER_TOP));

const riserTone = (f: number): Tone => {
  if (f >= OUT.lights) {
    const k = clamp01((f - OUT.lights) / 24);
    return { color: k > 0.5 ? BP.dead : BP.hot, glow: (1 - k) * 0.8, glowColor: BP.hot };
  }
  if (f >= COLD.same) {
    const heat = clamp01((f - COLD.same) / 30);
    const pulse = 0.65 + 0.35 * Math.sin(f / (f > HOLD.until ? 2.2 : 4));
    return { color: heat > 0.5 ? BP.hot : BP.ink, glow: 0.6 + heat * 0.9 * pulse, glowColor: BP.hot };
  }
  return { color: BP.ink, glow: 0.7, glowColor: BP.live };
};

const bulbStateA = (f: number, i: number, litAt: number) => {
  const on = clamp01((f - litAt) / 6);
  const off = clamp01((f - OUT_ORDER[i]!) / 5);
  const flick = f >= HOLD.until && f < OUT_ORDER[i]! ? clamp01((f - HOLD.until) / 40) : f >= COLD.same && f < HOLD.until ? 0.18 : 0;
  return { on: on * (1 - off), flicker: flick };
};

const envelope = (id: string, at: number, x: number, y: number, w: number, h: number, color: string): Mark[] => [
  rect(`${id}-r`, at, 5, x, y, w, h, { w: 2.6, color, tool: "none" }),
  line(`${id}-v`, at + 3, 4, [[x, y], [x + w / 2, y + h * 0.58], [x + w, y]], { w: 2.4, color, tool: "none" }),
];

const buildA = (): Mark[] => {
  const m: Mark[] = [];
  const ink = (id: string, pts: Pt[], w = 3.2) => m.push(line(id, PRE, 2, pts, { w, tool: "none" }));
  ink("a-roof-t", [[A.l - 10, A.roof], [A.r + 10, A.roof]], 3.6);
  ink("a-roof-b", [[A.l, A.roof + A.slab], [A.r, A.roof + A.slab]]);
  ink("a-par-l", [[A.l, A.roof], [A.l, A.roof - 30], [A.l + A.wall, A.roof - 30], [A.l + A.wall, A.roof]]);
  ink("a-par-r", [[A.r - A.wall, A.roof], [A.r - A.wall, A.roof - 30], [A.r, A.roof - 30], [A.r, A.roof]]);
  m.push(...hatch("a-roof-h", PRE, 2, A.l, A.roof, A.r - A.l, A.slab, 14));
  ink("a-wall-lo", [[A.l, A.roof], [A.l, BASE.fl + A.slab]], 3.6);
  ink("a-wall-li", [[A.l + A.wall, A.roof + A.slab], [A.l + A.wall, BASE.fl]]);
  ink("a-wall-ro", [[A.r, A.roof], [A.r, BASE.fl + A.slab]], 3.6);
  ink("a-wall-ri", [[A.r - A.wall, A.roof + A.slab], [A.r - A.wall, BASE.fl]]);
  m.push(...hatch("a-wall-lh", PRE, 2, A.l, A.roof + A.slab, A.wall, BASE.fl - A.roof - A.slab, 18));
  FLOORS.forEach((fl, i) => {
    const floor = fl.c + ROOM_H;
    ink(`a-slab${i}-t`, [[A.l + A.wall, floor], [A.r - A.wall, floor]]);
    ink(`a-slab${i}-b`, [[A.l + A.wall, floor + A.slab], [A.r - A.wall, floor + A.slab]]);
    m.push(...hatch(`a-slab${i}-h`, PRE, 2, A.l + A.wall, floor, A.r - A.l - 2 * A.wall, A.slab, 14));
    const desk = i === 2 ? { x0: 700, x1: 880, mx: 745 } : { x0: 580, x1: 870, mx: 690 };
    ink(`a-desk${i}`, [[desk.x0, floor - 62], [desk.x1, floor - 62]], 3.4);
    ink(`a-leg${i}a`, [[desk.x0 + 16, floor - 62], [desk.x0 + 16, floor]], 2.4);
    ink(`a-leg${i}b`, [[desk.x1 - 16, floor - 62], [desk.x1 - 16, floor]], 2.4);
    m.push(rect(`a-mon${i}`, PRE, 2, desk.mx, floor - 116, 100, 46, { w: 2.6, tool: "none" }));
    ink(`a-stand${i}`, [[desk.mx + 50, floor - 70], [desk.mx + 50, floor - 62]], 2.4);
    if (i !== 2) {
      ink(`a-seat${i}`, [[480, floor - 50], [536, floor - 50]], 2.6);
      ink(`a-back${i}`, [[480, floor - 50], [472, floor - 112]], 2.6);
      ink(`a-cleg${i}`, [[508, floor - 50], [508, floor - 10], [486, floor - 4]], 2.2);
    }
    ink(`a-win${i}a`, [[A.r - A.wall + 4, fl.c + 70], [A.r - A.wall + 4, fl.c + 170]], 1.8);
    ink(`a-win${i}b`, [[A.r - A.wall / 2, fl.c + 70], [A.r - A.wall / 2, fl.c + 170]], 1.8);
    ink(`a-win${i}c`, [[A.r - 4, fl.c + 70], [A.r - 4, fl.c + 170]], 1.8);
    ink(`a-sill${i}`, [[A.r - A.wall - 8, fl.c + 172], [A.r + 10, fl.c + 172]], 2.4);
    m.push(...bulbMarks(`a-bulb${i}`, PRE, BULB_X, fl.c + 86, 24, { tool: "none" }));
  });
  ink("a-ground", [[40, 1048], [A.l, 1048]], 3.6);
  ink("a-ground-r", [[A.r, 1048], [1060, 1048]], 3.6);
  m.push(...hatch("a-earth-l", PRE, 2, 40, 1048, A.l - 40, BASE.fl + A.slab - 1048, 22, { opacity: 0.35 }));
  m.push(...hatch("a-earth-r", PRE, 2, A.r, 1048, 1060 - A.r, BASE.fl + A.slab - 1048, 22, { opacity: 0.35 }));
  ink("a-base-t", [[A.l + A.wall, BASE.fl], [A.r - A.wall, BASE.fl]]);
  ink("a-base-b", [[A.l, BASE.fl + A.slab], [A.r, BASE.fl + A.slab]], 3.6);
  m.push(...hatch("a-base-h", PRE, 2, A.l + A.wall, BASE.fl, A.r - A.l - 2 * A.wall, A.slab, 14));
  m.push(...breakerMarks("a-brk", PRE, BREAKER_A.x, BREAKER_A.y, BREAKER_A.w, BREAKER_A.h, { tool: "none" }));
  ink("a-service", [[RISER_X, BREAKER_A.y + BREAKER_A.h], [RISER_X, BASE.fl]], 5);
  m.push(text("a-main", PRE, 2, "MAIN DOMAIN", 372, 1290, { size: 54, weight: 680, tool: "none" }));
  m.push(text("a-main-d", PRE, 2, "willowrig.co", 372, 1346, { size: 40, weight: 520, color: BP.inkSoft, tracking: 0.02, tool: "none" }));

  m.push(line("a-riser", RISER_AT, RISER_DUR, [[RISER_X, BREAKER_A.y], [RISER_X, RISER_TOP]], { w: 12, tone: riserTone }));
  FLOORS.forEach((fl, i) => {
    const y = fl.c + 16;
    const reach = reachAt(y) - 4;
    m.push(line(`a-branch${i}`, reach, 10, [[RISER_X, y], [BULB_X, y], [BULB_X, fl.c + 86 - 32]], { w: 6, tool: "none", tone: riserTone }));
  });
  m.push(text("a-onewire", 58, 20, "ONE WIRE", 326, 690, { size: 40, weight: 660, rot: -90, anchor: "middle", tracking: 0.12 }));
  m.push(...dim("a-dim", 40, [A.r, A.roof], [A.r, BASE.c - 24], -54, "THREE FLOORS", { size: 34 }));

  m.push(line("a-sign-l", EMAIL.but, 8, [[400, A.roof], [400, 250]], { w: 3.4 }));
  m.push(line("a-sign-r", EMAIL.but + 6, 6, [[710, 250], [710, A.roof]], { w: 3.4, tool: "none" }));
  m.push(rect("a-sign", EMAIL.but + 8, 14, 290, 150, 530, 100, { w: 3.6 }));
  m.push(text("a-email", EMAIL.email - 4, 22, "YOUR EMAIL", 555, 224, { size: 66, weight: 720, anchor: "middle", tracking: 0.06 }));

  FLOORS.forEach((fl) => m.push(text(`a-lab-${fl.key}`, fl.at, 15, fl.label, 520, fl.c + 92, { size: 64, weight: 660, tracking: 0.05 })));

  const redLineY = JUNCTION[1];
  m.push(line("a-red", COLD.cold - 2, 16, [JUNCTION, [880, redLineY], [880, 1190]], { w: 7, color: BP.red, tool: "pencil", wobble: 1.1 }));
  m.push(text("a-red-t", COLD.outreach + 2, 24, "COLD OUTREACH", 352, 1204, { size: 52, family: FONT.hand, weight: 700, color: BP.red, tracking: 0.02, hand: true, tool: "pencil" }));
  [0, 1, 2, 3].forEach((k) => m.push(...envelope(`a-env${k}`, COLD.on - 4 + k * 3, 784 + k * 8, 1196 + k * 30, 96, 62, BP.red)));
  m.push(line("a-cloud", COLD.same, 16, cloudPts(JUNCTION[0], JUNCTION[1], 74, 50, 11, "ov"), { w: 4.4, color: BP.red, tool: "pencil", wobble: 0.8 }));
  m.push(line("a-ov-l", COLD.same + 16, 7, [[318, 1100], [372, 1004], [410, 1004]], { w: 4.2, color: BP.red, tool: "pencil", wobble: 0.8 }));
  m.push(text("a-ov", COLD.line + 6, 20, "OVERLOAD", 420, 1024, { size: 66, family: FONT.hand, weight: 700, color: BP.red, tracking: 0.03, hand: true, tool: "pencil" }));
  m.push(line("a-heat1", HOLD.hold, 10, [[236, 960], [222, 930], [240, 900], [224, 870], [238, 842]], { w: 3.6, color: BP.red, tool: "none", smooth: true }));
  m.push(line("a-heat2", HOLD.hold + 8, 10, [[306, 980], [320, 950], [302, 920], [318, 890], [304, 862]], { w: 3.6, color: BP.red, tool: "none", smooth: true }));
  m.push(line("a-heat3", HOLD.until, 10, [[236, 700], [222, 670], [240, 640], [224, 610]], { w: 3.6, color: BP.red, tool: "none", smooth: true }));
  return m;
};

const titleBlockA = (): Mark[] => {
  const y = 1540;
  const m: Mark[] = [];
  m.push(rect("ta-box", PRE, 2, 60, y, 960, 330, { w: 4, tool: "none" }));
  m.push(line("ta-r1", PRE, 2, [[60, y + 118], [1020, y + 118]], { w: 2.4, tool: "none" }));
  m.push(line("ta-v", PRE, 2, [[620, y + 118], [620, y + 330]], { w: 2.4, tool: "none" }));
  m.push(text("ta-name", PRE, 2, "WILLOWRIG.CO", 90, y + 84, { size: 64, weight: 720, tracking: 0.03, tool: "none" }));
  m.push(text("ta-el", PRE, 2, "ELECTRICAL", 990, y + 60, { size: 38, weight: 640, anchor: "end", tracking: 0.14, tool: "none" }));
  m.push(text("ta-rev", PRE, 2, "REV A", 990, y + 104, { size: 38, weight: 640, anchor: "end", tracking: 0.14, color: BP.inkSoft, tool: "none" }));
  m.push(text("ta-sec", PRE, 2, "OFFICE SECTION", 90, y + 180, { size: 38, weight: 600, tracking: 0.08, color: BP.inkSoft, tool: "none" }));
  m.push(text("ta-drawn", PRE, 2, "DRAWN", 650, y + 180, { size: 36, weight: 600, tracking: 0.1, color: BP.inkSoft, tool: "none" }));
  m.push(text("ta-sam", PRE, 2, "Sam", 650, y + 262, { size: 64, family: FONT.hand, weight: 700, tool: "none" }));
  return m;
};

const buildB = (): Mark[] => {
  const m: Mark[] = [];
  const t0 = REV.heres + 26;
  const inkB = (id: string, _at: number, pts: Pt[], w = 3.2) => {
    m.push(line(id, PRE, 2, pts, { w, tool: "none" }));
  };
  const guide = (id: string, pts: Pt[], fadeAt: number) => m.push({ ...pencil(id, PRE, 2, pts, fadeAt), w: 2.8, color: "rgba(214,238,255,0.6)" });
  guide("g-div", [[70, 892], [1010, 892]], CIRC.cold + 10);
  guide("g-panel", [[86, 990], [374, 990], [374, 1990], [86, 1990], [86, 990]], PANEL_AT + 20);
  ROWS.forEach((y0, i) => {
    guide(`g-mod${i}`, [[MOD.x, y0 + MOD.dy], [MOD.x + MOD.w, y0 + MOD.dy], [MOD.x + MOD.w, y0 + MOD.dy + MOD.h], [MOD.x, y0 + MOD.dy + MOD.h], [MOD.x, y0 + MOD.dy]], PANEL_AT + 26 + i * 5);
    guide(`g-w${i}`, [[MOD.x + MOD.w, y0 + 210], [1012, y0 + 210]], CIRC.circuits + 10 + i * 9);
    guide(`g-ax${i}`, [[RAMP_X, y0 + 210], [RAMP_X, y0 + 92]], CIRC.each + 10);
    guide(`g-lab${i}`, [[400, y0 + 72], [980, y0 + 72]], CIRC.circuits + 16 + i * 9);
    guide(`g-lim${i}`, [[RAMP_X, y0 + 108], [RAMP_X + 270, y0 + 108]], CIRC.limit + 10);
  });
  m.push(text("b-rev", REV.heres + 14, 16, "REV B", 110, 226, { size: 80, weight: 740, tracking: 0.04 }));
  m.push(line("b-rev-c", REV.heres + 30, 10, cloudPts(208, 198, 130, 64, 12, "rb"), { w: 3, tool: "none" }));
  m.push(text("b-proper", REV.properly - 4, 24, "drawn properly", 400, 226, { size: 66, family: FONT.hand, weight: 700, tracking: 0.01, hand: true }));
  inkB("b-roof", t0, [[B.l - 10, B.roof], [B.r + 10, B.roof]], 3.6);
  inkB("b-roof2", t0 + 1, [[B.l, B.roof + 18], [B.r, B.roof + 18]]);
  inkB("b-wl", t0 + 2, [[B.l, B.roof], [B.l, 790]], 3.6);
  inkB("b-wr", t0 + 3, [[B.r, B.roof], [B.r, 790]], 3.6);
  inkB("b-wli", t0 + 4, [[B.l + 16, B.roof + 18], [B.l + 16, 770]]);
  inkB("b-wri", t0 + 5, [[B.r - 16, B.roof + 18], [B.r - 16, 770]]);
  FLOORS_B.forEach((fl, i) => {
    const floor = fl.c + ROOM_HB;
    inkB(`b-s${i}`, t0 + 6 + i, [[B.l + 16, floor], [B.r - 16, floor]]);
    m.push(...bulbMarks(`b-bulb${i}`, t0 + 8 + i * 2, 930, fl.c + 70, 20, { tool: "none" }));
    m.push(line(`b-br${i}`, t0 + 30 + i * 3, 6, [[RISER_B, fl.c + 14], [930, fl.c + 14], [930, fl.c + 70 - 27]], { w: 5, tool: "none", tone: () => ({ color: BP.ink, glow: 0.6, glowColor: BP.live }) }));
    m.push(text(`b-lab${i}`, PRE, 2, fl.label, 630, fl.c + 88, { size: 46, weight: 660, tracking: 0.05, tool: "none" }));
  });
  inkB("b-g1", t0 + 10, [[B.l, 770], [B.r, 770]]);
  inkB("b-g2", t0 + 11, [[B.l - 30, 790], [B.r + 30, 790]], 3.6);
  m.push(...hatch("b-gh", PRE, 2, B.l, 770, B.r - B.l, 20, 12));
  m.push(...hatch("b-rh", PRE, 2, B.l, B.roof, B.r - B.l, 18, 12));
  m.push(...breakerMarks("b-brk", PRE, BREAKER_B.x, BREAKER_B.y, BREAKER_B.w, BREAKER_B.h, { tool: "none" }));
  m.push(text("b-main", PRE, 2, "MAIN DOMAIN", 100, 724, { size: 52, weight: 680, tool: "none" }));
  m.push(text("b-main-d", PRE, 2, "office mail only", 100, 782, { size: 44, family: FONT.hand, weight: 700, color: BP.inkSoft, hand: true, tool: "none" }));
  m.push(line("b-feed", REV.properly + 22, 10, [[BREAKER_B.x + BREAKER_B.w, 520], [RISER_B, 520]], { w: 10, tone: () => ({ color: BP.ink, glow: 0.7, glowColor: BP.live }) }));
  m.push(line("b-riser", REV.properly + 30, 10, [[RISER_B, 760], [RISER_B, 330]], { w: 10, tool: "none", tone: () => ({ color: BP.ink, glow: 0.7, glowColor: BP.live }) }));

  m.push(line("b-div", PANEL_AT - 4, 14, [[70, 892], [1010, 892]], { w: 2.4, dash: "34 10 6 10", tool: "none" }));
  m.push(text("b-sec", CIRC.cold + 2, 22, "COLD EMAIL CIRCUITS", 100, 966, { size: 58, weight: 700, tracking: 0.03 }));
  m.push(rect("b-panel", PANEL_AT, 18, 86, 990, 288, 1000, { w: 4, tool: "none" }));
  ROWS.forEach((y0, i) => {
    const mx = MOD.x;
    const my = y0 + MOD.dy;
    m.push(...breakerMarks(`b-m${i}`, PANEL_AT + 10 + i * 6, mx, my, MOD.w, MOD.h, { tool: "none" }));
    const wireTone = (f: number): Tone => {
      const live = clamp01((f - (CIRC.slowly + 20 + i * 6)) / 20);
      if (i === 1 && f >= TRIP.trips + 3 && f < LIT.and + 8) return { color: BP.dead, glow: 0, opacity: 0.8 };
      return { color: BP.ink, glow: live * 0.75, glowColor: BP.live };
    };
    m.push(line(`b-w${i}`, CIRC.circuits - 6 + i * 9, 9, [[mx + MOD.w, y0 + 210], [1012, y0 + 210]], { w: 7, tone: wireTone }));
    m.push(text(`b-d${i}`, CIRC.circuits + i * 9, 16, DOMAINS[i]!, 396, y0 + 72, { size: 62, weight: 640, tracking: 0, tool: "none" }));
    BULBS_X.forEach((bx, j) => {
      m.push(line(`b-dr${i}${j}`, CIRC.circuits + 10 + i * 9 + j * 3, 4, [[bx, y0 + 210], [bx, y0 + 233]], { w: 3, tool: "none" }));
      m.push(...bulbMarks(`b-bl${i}${j}`, CIRC.circuits + 12 + i * 9 + j * 3, bx, y0 + 262, 22, { tool: "none" }));
    });
    m.push(line(`b-ax${i}`, CIRC.each + i * 3, 8, [[RAMP_X, y0 + 210], [RAMP_X, y0 + 96]], { w: 2.2, color: BP.inkSoft, tool: "none" }));
    m.push(arrowHead(`b-axh${i}`, CIRC.each + 6 + i * 3, [RAMP_X, y0 + 90], [RAMP_X, y0 + 124], 18, BP.inkSoft));
    const curve: Pt[] = Array.from({ length: 24 }, (_, k): Pt => {
      const u = k / 23;
      const e = 1 - Math.pow(1 - u, 2.6);
      const s = u * u * (3 - 2 * u);
      return [RAMP_X + u * 250, y0 + 206 - (e * 0.55 + s * 0.45) * 88];
    });
    m.push(line(`b-ramp${i}`, CIRC.brought + 2 + i * 7, 46, curve, { w: 5.5, tool: i === 0 ? "pen" : "none", color: BP.ink }));
    m.push(line(`b-lim${i}`, CIRC.limit - 4 + i * 5, 14, [[RAMP_X, y0 + 108], [RAMP_X + 270, y0 + 108]], { w: 3.4, color: BP.warm, dash: "16 10", tool: "none" }));
  });
  m.push(text("b-still", TRIP.building, 18, "STILL LIT", 110, 406, { size: 66, family: FONT.hand, weight: 700, color: BP.green, hand: true }));
  m.push(line("b-tick", TRIP.building + 19, 7, [[408, 380], [424, 398], [462, 352]], { w: 6, color: BP.green }));
  m.push(line("b-arr", TRIP.building + 26, 10, [[470, 400], [512, 420], [548, 412]], { w: 3.6, color: BP.green, tool: "none", smooth: true }));
  m.push(arrowHead("b-arrh", TRIP.building + 34, [556, 410], [530, 418], 22, BP.green));

  const ty = TB.y;
  m.push(rect("tb-box", PRE, 2, TB.x, ty, TB.w, TB.bottom - ty, { w: 4, tool: "none" }));
  m.push(line("tb-r1", PRE, 2, [[TB.x, TB.rowA], [TB.x + TB.w, TB.rowA]], { w: 2.4, tool: "none" }));
  m.push(line("tb-r2", PRE, 2, [[TB.x, TB.rowB], [TB.x + TB.w, TB.rowB]], { w: 2.4, tool: "none" }));
  m.push(line("tb-v", PRE, 2, [[TB.split, TB.rowA], [TB.split, TB.rowB]], { w: 2.4, tool: "none" }));
  m.push(text("tb-name", PRE, 2, "WILLOWRIG.CO", 90, ty + 82, { size: 64, weight: 740, tracking: 0.03, tool: "none" }));
  m.push(text("tb-el", PRE, 2, "ELECTRICAL", 990, ty + 52, { size: 38, weight: 640, anchor: "end", tracking: 0.14, tool: "none" }));
  m.push(text("tb-rev", PRE, 2, "REV B", 990, ty + 96, { size: 38, weight: 640, anchor: "end", tracking: 0.14, color: BP.inkSoft, tool: "none" }));
    m.push(text("tb-drawn", PRE, 2, "DRAWN", TB.split + 30, TB.rowA + 48, { size: 36, weight: 620, tracking: 0.12, color: BP.inkSoft, tool: "none" }));
  m.push(text("tb-sam", PRE, 2, "Sam", TB.split + 22, TB.rowA + 150, { size: 56, family: FONT.hand, weight: 700, tool: "none" }));
  m.push(text("tb-chk", PRE, 2, "CHECKED", TB.split + 236, TB.rowA + 48, { size: 36, weight: 620, tracking: 0.12, color: BP.inkSoft, tool: "none" }));
  m.push(text("tb-notes", PRE, 2, "APPROVAL", 90, TB.rowB + 50, { size: 36, weight: 620, tracking: 0.12, color: BP.inkSoft, tool: "none" }));
  m.push(text("cta-1", CTA.start + 2, 30, "Start free", 96, TB.rowB + 176, { size: 150, family: FONT.hand, weight: 700, tracking: 0, hand: true }));
  m.push(line("cta-u", CTA.start + 34, 9, [[104, TB.rowB + 198], [400, TB.rowB + 206], [700, TB.rowB + 194]], { w: 6, smooth: true, color: BP.warm }));
  m.push(text("cta-2", CTA.url, 34, "mailinfra.co", 96, TB.rowB + 300, { size: 112, family: FONT.hand, weight: 700, tracking: 0, hand: true, color: BP.warm }));
  m.push(text("cta-3", CTA.pay, 32, "Pay once it works.", 96, TB.rowB + 404, { size: 84, family: FONT.hand, weight: 700, tracking: 0, hand: true }));
  return m;
};

export const MARKS_A = [...titleBlockA(), ...buildA()];
export const MARKS_B = buildB();

const CAMS: CamKey[] = [
  { at: -60, dur: 0, s: 0.9, x: 560, y: 1080, drift: 0.0003 },
  { at: EMAIL.but - 8, dur: 42, s: 1.0, x: 560, y: 880 },
  { at: COLD.and - 2, dur: 40, s: 1.05, x: 560, y: 1130 },
  { at: HOLD.itll - 2, dur: 50, s: 0.86, x: 560, y: 1000, drift: 0.00035 },
  { at: REV.heres - 10, dur: 40, s: 1.0, x: 560, y: 820 },
  { at: CIRC.cold - 4, dur: 52, s: 1.08, x: 560, y: 1652 },
  { at: TRIP.one - 4, dur: 24, s: 1.14, x: 560, y: 1505 },
  { at: TRIP.rest - 4, dur: 42, s: 1.08, x: 560, y: 560 },
  { at: LIT.and - 6, dur: 38, s: 1.08, x: 560, y: 1652 },
  { at: BRAND.mailinfra - 4, dur: 30, s: 1.1, x: 540, y: 2250 },
  { at: CTA.start - 6, dur: 50, s: 1.1, x: 540, y: 2680, drift: 0.00012 },
];

const STICKY = { at: LIT.those - 6, cx: 560, cy: 1560, settle: LIT.replies + 20 };

export const SLIDE = { from: REV.heres - 6, to: REV.heres + 30 };

const MailinfraSticker: React.FC<{ f: number }> = ({ f }) => {
  const at = BRAND.mailinfra + 26;
  if (f < at) return null;
  const k = settle(f, at);
  const s = 1.18 - 0.18 * k;
  return (
    <div style={{ position: "absolute", left: 84, top: TB.rowA + 14, width: 432, height: 202, transform: `rotate(${-1.6 + (1 - k) * 4}deg) scale(${s})`, transformOrigin: "50% 50%", opacity: clamp01((f - at) / 4) }}>
      <div style={{ position: "absolute", inset: 0, background: "rgba(0,8,14,0.45)", transform: `translate(${6 + (1 - k) * 18}px, ${9 + (1 - k) * 24}px)`, filter: "blur(7px)", borderRadius: 10 }} />
      <div style={{ position: "absolute", inset: 0, borderRadius: 10, background: "linear-gradient(170deg, #FFFFFF 0%, #EEF2F5 100%)", boxShadow: "inset 0 0 0 2px rgba(255,255,255,0.8)" }} />
      <Img src={staticFile("logos/mailinfra-logo-color.svg")} style={{ position: "absolute", left: 24, top: 18, height: 62 }} />
      {["Warm-up on", "Limits set"].map((label, i) => {
        const on = clamp01((f - at - 10 - i * 5) / 5);
        return (
          <div key={label} style={{ position: "absolute", left: 26, top: 96 + i * 50, display: "flex", alignItems: "center", gap: 14, fontFamily: FONT.display, fontWeight: 650, fontSize: 38, letterSpacing: "-0.01em", color: "#16222B" }}>
            <div style={{ width: 24, height: 24, borderRadius: 12, background: BP.greenDeep, transform: `scale(${0.4 + 0.6 * on})` }} />
            {label}
          </div>
        );
      })}
    </div>
  );
};

export const Circuits: React.FC = () => {
  const f = useCurrentFrame();
  const cam = camAt(f, CAMS);
  const slideK = EASE.inOut(clamp01((f - SLIDE.from) / (SLIDE.to - SLIDE.from)));
  const slideX = (1 - slideK) * 1750;
  const slideR = (1 - slideK) * 2.4 - 0.35;
  const showA = f < SLIDE.to + 2;
  const showB = f >= SLIDE.from;
  const cool = clamp01((f - OUT.lights) / 50) * (1 - clamp01((f - SLIDE.from) / (SLIDE.to - SLIDE.from + 10)));

  const brkA = f >= OUT.lights ? snap(f, OUT.lights) : 0;
  const tripB = f >= TRIP.trips ? (f >= LIT.and + 4 ? 1 - snap(f, LIT.and + 4) : snap(f, TRIP.trips)) : 0;

  const pen = poseAt(f, showB && f > SLIDE.to - 10 ? MARKS_B : MARKS_A, "pen", f > SLIDE.to ? (f > CTA.start ? [1180, 2620] : [1060, 2000]) : [960, 1300], [
    [-100, COLD.and + 2],
    [REV.heres + 8, DURATION + 40],
  ]);
  const red = poseAt(f, MARKS_A, "pencil", [1000, 1300], [[COLD.and - 6, HOLD.itll + 16]]);

  const noteSettle = tween(f, STICKY.settle, STICKY.settle + 14, EASE.inOut);
  const edgeOut = tween(f, SLIDE.from - 16, SLIDE.from + 10, EASE.inOut);

  return (
    <AbsoluteFill style={{ backgroundColor: BP.desk, overflow: "hidden" }}>
      <Preload />
      <div style={{ position: "absolute", left: 0, top: 0, width: 0, height: 0, transform: camCss(cam), transformOrigin: "0 0" }}>
        <Desk />
        {showA ? (
          <div style={{ position: "absolute", left: 0, top: 0 }}>
            <SheetPaper x={-300} y={-200} w={1680} h={2500} />
            <svg width={1} height={1} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
              <GlowDefs />
              <Grid x={-300} y={-200} w={1680} h={2500} id="ga" />
              <Border x={20} y={60} w={1040} h={1870} />
              {FLOORS.map((fl, i) => (
                <BulbGlow key={fl.key} cx={BULB_X} cy={fl.c + 86} r={24} f={f} seed={`ba${i}`} s={bulbStateA(f, i, reachAt(fl.c) + 8)} pool={{ w: 640, h: 210 }} />
              ))}
              <Ink f={f} marks={MARKS_A} />
              <BreakerHandle x={BREAKER_A.x} y={BREAKER_A.y} w={BREAKER_A.w} h={BREAKER_A.h} tripped={brkA} appear={1} />
              {f >= OUT.lights ? <text x={BREAKER_A.x + BREAKER_A.w / 2} y={BREAKER_A.y + BREAKER_A.h - 18} textAnchor="middle" fontFamily={FONT.display} fontWeight={720} fontSize={34} fill={BP.red} opacity={clamp01((f - OUT.lights - 4) / 6)} style={{ letterSpacing: "0.1em" }}>OFF</text> : null}
              <Spark x={JUNCTION[0]} y={JUNCTION[1]} f={f} at={HOLD.doesnt + 4} size={90} />
              <Spark x={RISER_X} y={760} f={f} at={HOLD.doesnt + 16} size={60} />
              <Spark x={RISER_X} y={480} f={f} at={OUT.lights - 6} size={70} />
            </svg>
            <div style={{ position: "absolute", left: -40, top: 1436 + edgeOut * 900, opacity: 1 - edgeOut }}>
              <Straightedge x={0} y={0} w={1200} rot={-0.5} />
            </div>
          </div>
        ) : null}
        {showB ? (
          <div style={{ position: "absolute", left: 0, top: 0, transform: `translate(${slideX}px, ${slideX * 0.04}px) rotate(${slideR}deg)`, transformOrigin: "540px 1400px" }}>
            <SheetPaper x={-300} y={-200} w={1680} h={SHEET_B_BOTTOM + 200} tint={BP.paperB} edgeShadow={1.4} />
            <svg width={1} height={1} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
              <GlowDefs />
              <Grid x={-300} y={-200} w={1680} h={SHEET_B_BOTTOM + 200} id="gb" />
              <Border x={20} y={60} w={1040} h={SHEET_B_BOTTOM - 100} />
              {FLOORS_B.map((fl, i) => (
                <BulbGlow key={fl.label} cx={930} cy={fl.c + 70} r={20} f={f} seed={`bb${i}`} s={{ on: clamp01((f - (REV.heres + 62 + i * 3)) / 6) }} pool={{ w: 420, h: 130 }} />
              ))}
              {ROWS.map((y0, i) =>
                BULBS_X.map((bx, j) => <BulbGlow key={`${i}${j}`} cx={bx} cy={y0 + 262} r={22} f={f} seed={`bc${i}${j}`} s={{ on: clamp01((f - BULB_ON[i]![j]!) / 5) }} />),
              )}
              <Ink f={f} marks={MARKS_B} />
              <BreakerHandle x={BREAKER_B.x} y={BREAKER_B.y} w={BREAKER_B.w} h={BREAKER_B.h} tripped={0} appear={clamp01((f - (REV.heres + 50)) / 6)} />
              {ROWS.map((y0, i) => {
                const appear = clamp01((f - (PANEL_AT + 26 + i * 6)) / 6);
                const tr = i === 1 ? tripB : 0;
                const label = tr > 0.5 ? "TRIPPED" : "ON";
                return (
                  <g key={y0}>
                    <BreakerHandle x={MOD.x} y={y0 + MOD.dy} w={MOD.w} h={MOD.h} tripped={tr} appear={appear} />
                    <text x={MOD.x + MOD.w / 2} y={y0 + MOD.dy + MOD.h - 22} textAnchor="middle" fontFamily={FONT.display} fontWeight={740} fontSize={42} fill={tr > 0.5 ? BP.red : BP.ink} opacity={appear} style={{ letterSpacing: "0.06em" }}>
                      {label}
                    </text>
                  </g>
                );
              })}
              {ROWS.map((y0, i) => {
                const at = CIRC.limit + 2 + i * 6;
                const appear = clamp01((f - at) / 8);
                const swing = Math.sin((f - at) / 5) * 9 * Math.exp(-(f - at) / 18) * (f >= at ? 1 : 0);
                return <Tag key={`lt${y0}`} x={MOD.x + MOD.w + 14} y={y0 + 112} w={176} h={64} label="LIMIT" appear={appear} swing={swing} size={44} rot={-6} />;
              })}
              {f >= TRIP.trips ? <Spark x={MOD.x + MOD.w / 2} y={ROWS[1]! + MOD.dy + 70} f={f} at={TRIP.trips} size={60} /> : null}
            </svg>
            <div style={{ position: "absolute", left: 0, top: 0, transform: `translate(${STICKY.cx}px, ${STICKY.cy}px) rotate(${(1 - noteSettle) * 3}deg) scale(${1.04 - noteSettle * 0.04}) translate(${-STICKY.cx}px, ${-STICKY.cy}px)` }}>
              <StickyNote x={STICKY.cx - 330} y={STICKY.cy - 290} w={660} h={580} rot={-3} drop={clamp01((f - STICKY.at) / 12)} from="Olivia Brooks replied" body={["Funny timing,", "we were just talking", "about this.", "Free Tuesday?"]} size={58} />
            </div>
            <MailinfraSticker f={f} />
            <Stamp f={f} at={CTA.start - 4} cx={842} cy={TB.rowA + 132} rot={-7} label="APPROVED" w={330} h={100} size={44} />
            <Pin x={70} y={SHEET_B_BOTTOM - 40} />
            <Pin x={960} y={SHEET_B_BOTTOM - 44} />
          </div>
        ) : null}
        {f > CTA.start - 120 ? (
          <>
            <Straightedge x={-40} y={SHEET_B_BOTTOM + 90} w={1200} rot={0.8} />
            <SetSquare x={700} y={SHEET_B_BOTTOM + 250} size={420} rot={-14} />
          </>
        ) : null}
        <div style={{ position: "absolute", left: 0, top: 0, transform: showB && f > SLIDE.to - 10 ? `translate(${slideX}px, ${slideX * 0.04}px)` : undefined }}>
          <RedPencil s={red} />
          <TechPen s={pen} />
        </div>
      </div>
      <LampLight f={f} cool={cool} />
      <Vignette strength={0.3} color="0,10,18" />
      <Grain f={f} opacity={0.13} />
      <SheetCaption f={f} words={words} voAt={VO_AT} skip={CAPTION_SKIP} y={1262} hide={[[BRAND.mailinfra - 4, BRAND.mailinfra + 24]]} />
    </AbsoluteFill>
  );
};

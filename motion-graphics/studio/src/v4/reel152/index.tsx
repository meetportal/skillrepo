import { useEffect, useLayoutEffect, useState, type ReactNode } from "react";
import { AbsoluteFill, continueRender, delayRender, Img, random, staticFile, useCurrentFrame } from "remotion";
import { fontsReady } from "../../lib/fonts";
import { EASE, Grain, settle, snap, tween, Vignette } from "../kits/premium";
import {
  BoxLid,
  BoxTray,
  type Cam,
  Crease,
  CtaLabel,
  DomainFace,
  Envelope,
  Hand,
  InboxPicture,
  InvoiceFace,
  J,
  MailinfraCard,
  makeGrid,
  PicFace,
  type PicRow,
  type PicTile,
  Piece,
  piecePath,
  type PieceState,
  type Pt,
  PuzzleCaptions,
  PuzzleDefs,
  ReplyCard,
  rig,
  SafeTag,
  shakeAt,
  SpamTray,
  Table,
  tabPath,
  World,
} from "../kits/jigsaw-puzzle-pro";
import { BRAND, BURST, CAPTIONS, DURATION, FIX, FORCE, HIDDEN, HOOK, INV, LAST, OFFER, SAFE } from "./timing";

const S = 300;
const LIN = (t: number) => t;
const G = makeGrid(4, 5, S, "pz152", (kind, c, r, sign) => {
  if (kind === "v" && c === 2 && r >= 1) return -1;
  if (kind === "h" && c === 3) return r === 0 ? -1 : 1;
  return sign;
});
const PATHS = new Map<string, string>();
const pathOf = (c: number, r: number) => {
  const k = `${c}-${r}`;
  if (!PATHS.has(k)) PATHS.set(k, piecePath(G, c, r));
  return PATHS.get(k)!;
};
const DOMAIN_D = tabPath(S, "dom152");
const INVOICE_D = tabPath(S, "inv152");
const SPARE_D = [piecePath(G, 1, 1), piecePath(G, 2, 3), piecePath(G, 0, 2), piecePath(G, 2, 2)];

const ROWS: PicRow[] = [
  { name: "Priya Nair", initials: "PN", color: J.try, subject: "Re: quick question" },
  { name: "Daniel Okafor", initials: "DO", color: J.get, subject: "Re: onboarding call" },
  { name: "Maya Chen", initials: "MC", color: J.email, subject: "Re: quick question" },
  { name: "Arjun Mehta", initials: "AM", color: J.rose, subject: "Re: onboarding" },
];
const TILES: PicTile[] = [
  { lines: ["Reply"], color: J.green, ink: "#FFFFFF", icon: "reply" },
  { lines: ["Sending", "domains"], color: J.teal, ink: "#FFFFFF", icon: "dots" },
  { lines: ["Roz thoda", "warm-up"], color: J.amber, ink: J.night },
  { lines: ["Daily", "limit"], color: J.blue, ink: "#FFFFFF", icon: "gauge" },
];

const home = (c: number, r: number): PieceState => ({ x: c * S + S / 2, y: r * S + S / 2, rot: 0, lift: 0 });
const lerpSt = (a: PieceState, b: PieceState, t: number): PieceState => ({
  x: a.x + (b.x - a.x) * t,
  y: a.y + (b.y - a.y) * t,
  rot: a.rot + (b.rot - a.rot) * t,
  lift: a.lift + (b.lift - a.lift) * t,
  s: (a.s ?? 1) + ((b.s ?? 1) - (a.s ?? 1)) * t,
});

const LID = { x: 500, y: -760, rot: -4 };
const TRAY = { x: 720, y: 1850, rot: 3 };
const BOX = { x: 700, y: 2150, rot: -2 };
const C0: Pt = { x: 1050, y: 750 };
const GRAB: Pt = { x: 140, y: 118 };
const GRAB_A: Pt = { x: 80, y: 168 };
const OFF: Pt = { x: 1800, y: 0 };

const PicPiece: React.FC<{ c: number; r: number; st: PieceState; id?: string }> = ({ c, r, st, id }) => (
  <Piece id={id ?? `p${c}-${r}`} d={pathOf(c, r)} S={S} st={st} face={<PicFace c={c} r={r} S={S} />} />
);

const SIDE_SPARES: { st: PieceState; d: number; back?: boolean; cell?: [number, number] }[] = [
  { st: { x: 1345, y: 230, rot: 22, lift: 0 }, d: 0, back: true },
  { st: { x: 1380, y: 760, rot: -14, lift: 0 }, d: 1, back: true },
  { st: { x: 1335, y: 1180, rot: 35, lift: 0 }, d: 2, back: true },
  { st: { x: 1400, y: 1480, rot: -28, lift: 0 }, d: 3, back: true },
  { st: { x: -170, y: 420, rot: -18, lift: 0 }, d: 2, back: true },
  { st: { x: -150, y: 1020, rot: 26, lift: 0 }, d: 0, back: true },
  { st: { x: -190, y: 1500, rot: -8, lift: 0 }, d: 1, back: true },
];

const Spares: React.FC = () => (
  <g>
    {SIDE_SPARES.map((s, i) => (
      <Piece key={i} id={`sp${i}`} d={SPARE_D[s.d]!} S={S} st={{ ...s.st, flip: 0.5 }} face={null} />
    ))}
  </g>
);

const PLACED_A: [number, number][] = [
  [0, 0], [1, 0], [2, 0], [3, 0], [0, 1], [1, 1], [2, 1], [0, 2], [1, 2], [2, 2], [0, 3], [1, 3], [0, 4],
];
const LOOSE_A: Record<string, PieceState> = {
  "2-3": { x: 770, y: 1050, rot: 14, lift: 0 },
  "2-4": { x: 1095, y: 1300, rot: -20, lift: 0 },
  "1-4": { x: 455, y: 1395, rot: 32, lift: 0 },
};
const BURST_TO: Record<string, PieceState> = {
  "1-3": { x: 520, y: 1770, rot: 128, lift: 0 },
  "0-4": { x: 930, y: 1960, rot: -150, lift: 0 },
  "2-4": { x: 1010, y: 1720, rot: 64, lift: 0 },
  "1-4": { x: 470, y: 2020, rot: 200, lift: 0 },
  "2-3": { x: 1250, y: 1300, rot: -96, lift: 0 },
  "0-3": { x: 160, y: 1460, rot: -70, lift: 0 },
  "0-2": { x: 40, y: 900, rot: 84, lift: 0 },
  "1-2": { x: 420, y: 1120, rot: -140, lift: 0 },
  "2-2": { x: 700, y: 1160, rot: 110, lift: 0 },
  "0-1": { x: 60, y: 420, rot: -40, lift: 0 },
  "1-1": { x: 470, y: 560, rot: 150, lift: 0 },
  "2-1": { x: 820, y: 380, rot: -120, lift: 0 },
  "0-0": { x: 120, y: -120, rot: 60, lift: 0 },
  "1-0": { x: 520, y: 40, rot: -80, lift: 0 },
  "2-0": { x: 900, y: -60, rot: 170, lift: 0 },
  "3-0": { x: 1260, y: 160, rot: -60, lift: 0 },
};

const burstMix = (f: number, key: string, base: PieceState) => {
  const to = BURST_TO[key];
  if (!to || f < BURST.at) return base;
  const dist = Math.hypot(base.x - C0.x, base.y - C0.y);
  const t = Math.max(0, Math.min(1, (f - BURST.at - dist / 220) / 24));
  const e = EASE.out(t);
  const st = lerpSt(base, to, e);
  return { ...st, lift: Math.sin(Math.PI * Math.min(1, t * 1.05)) * 1.1 };
};

const tremble = (f: number, st: PieceState, i: number, k = 1): PieceState => {
  if (f < BURST.tremble || f >= BURST.at) return st;
  const a = ((f - BURST.tremble) / (BURST.at - BURST.tremble)) * k;
  return { ...st, x: st.x + Math.sin(f * 1.9 + i) * a * 5, y: st.y + Math.cos(f * 2.2 + i * 2) * a * 4, rot: st.rot + Math.sin(f * 2.4 + i) * a * 2.2, lift: st.lift + a * 0.18 };
};

const pushed = (f: number, key: string, st: PieceState): PieceState => {
  if (f < FORCE.buckle) return st;
  const b = Math.min(1.2, snap(f, FORCE.buckle));
  if (key === "2-2") return { ...st, x: st.x - 20 * b, rot: st.rot - 5 * b, lift: st.lift + 0.3 * b };
  if (key === "2-1") return { ...st, x: st.x - 8 * b, y: st.y - 6 * b, rot: st.rot + 3 * b, lift: st.lift + 0.18 * b };
  if (key === "3-0") return { ...st, y: st.y - 10 * b, rot: st.rot - 2 * b, lift: st.lift + 0.12 * b };
  return st;
};

const domainA = (f: number): PieceState => {
  const a = { x: 930, y: 540, rot: -8, lift: 1, s: 1.25 };
  const b = { x: 1056, y: 748, rot: 3, lift: 1, s: 1.25 };
  const st = lerpSt(a, b, tween(f, FORCE.move, FORCE.move + 56, EASE.inOut));
  const press = tween(f, FORCE.press, FORCE.buckle, EASE.in);
  const bk = f >= FORCE.buckle ? snap(f, FORCE.buckle) : 0;
  const pop = f >= FORCE.buckle ? Math.exp(-(f - FORCE.buckle) / 10) * Math.sin(((f - FORCE.buckle) / 10) * Math.PI) : 0;
  let cur: PieceState = {
    ...st,
    x: st.x + Math.sin(f / 18) * 5 * (1 - press),
    y: st.y + Math.cos(f / 21) * 4 * (1 - press),
    lift: 1 - 0.94 * press + 0.35 * Math.max(0, pop) + 0.12 * Math.min(1, bk),
    rot: st.rot - 6 * Math.min(1, bk),
    squash: 1 - 0.13 * Math.min(1.1, bk),
  };
  cur = tremble(f, cur, 7, 1.6);
  if (f >= BURST.at) {
    const t = Math.min(1, (f - BURST.at) / 22);
    const e = EASE.out(t);
    cur = { ...cur, x: cur.x + (1500 - cur.x) * e, y: cur.y + (360 - cur.y) * e, rot: cur.rot + 150 * e, lift: Math.sin(Math.PI * t) * 1.2 + 0.1, squash: 0.87 };
  }
  return cur;
};

const ENV_OFF = Array.from({ length: 8 }, (_, i) => ({ dx: -90 + i * 22, dy: -150 - i * 12, rot: -26 + i * 7 + (random(`e${i}`) - 0.5) * 8 }));
const ENV_TO = Array.from({ length: 8 }, (_, i) => ({ x: 200 + random(`ex${i}`) * 1100, y: 100 + random(`ey${i}`) * 1700, rot: (random(`er${i}`) - 0.5) * 300 }));

const envelopesA = (f: number, dom: PieceState) =>
  ENV_OFF.map((o, i) => {
    const at = FORCE.list + i * 2;
    if (f < at) return null;
    const p = settle(f, at);
    let x = dom.x + o.dx;
    let y = dom.y + o.dy - (1 - p) * 220;
    let rot = o.rot + dom.rot;
    let lift = (1 - p) * 1.2 + dom.lift * 0.6 + 0.1;
    let s = 1.3 - 0.3 * p;
    if (f >= BURST.at) {
      const t = Math.min(1, (f - BURST.at - i * 0.6) / 22);
      const e = EASE.out(Math.max(0, t));
      const to = ENV_TO[i]!;
      x += (to.x - x) * e;
      y += (to.y - y) * e;
      rot += (to.rot - rot) * e;
      lift = Math.sin(Math.PI * Math.max(0, t)) * 1.2;
      s = 1;
    }
    return { x, y, rot, lift, s, key: i };
  }).filter((e): e is NonNullable<typeof e> => e !== null);

const invoiceA = (f: number): PieceState => {
  const rest: PieceState = { x: 720, y: 1370, rot: -9, lift: 0 };
  const mid: PieceState = { x: 520, y: 1580, rot: 38, lift: 0 };
  const end: PieceState = { x: 690, y: 1820, rot: -6, lift: 0 };
  if (f < BURST.at) return tremble(f, rest, 3, 0.5);
  if (f < INV.lift) {
    const t = Math.max(0, Math.min(1, (f - BURST.at - 3) / 22));
    return { ...lerpSt(rest, mid, EASE.out(t)), lift: Math.sin(Math.PI * t) * 0.9 };
  }
  const t = tween(f, INV.lift, INV.land, EASE.inOut);
  const st = lerpSt(mid, end, t);
  const land = f >= INV.land ? snap(f, INV.land) : 0;
  return { ...st, lift: Math.sin(Math.PI * t) * 1.6, flip: t, s: 1 + 0.04 * Math.sin(Math.min(1, land) * Math.PI) };
};

const TRAY_PILE: PieceState[] = Array.from({ length: 9 }, (_, i) => ({
  x: -300 + (i % 3) * 300 + (random(`tp${i}`) - 0.5) * 90,
  y: -150 + Math.floor(i / 3) * 150 + (random(`tq${i}`) - 0.5) * 70,
  rot: (random(`tr${i}`) - 0.5) * 120,
  lift: 0,
  s: 0.92,
  flip: 0.5,
}));

const handOn = (st: PieceState): Pt => ({ x: st.x + GRAB.x * (st.s ?? 1), y: st.y + GRAB.y * (st.s ?? 1) });

const cameraA = (f: number): Cam =>
  rig(f, { x: 560, y: 330, z: 0.92 }, [
    { at: 0, dur: HOOK.glide, ease: LIN, cam: { z: 0.95 } },
    { at: HOOK.glide, dur: 56, cam: { x: 860, y: 790, z: 1.22 } },
    { at: HOOK.glide + 56, dur: FORCE.buckle - HOOK.glide - 56, ease: LIN, cam: { x: 900, y: 770, z: 1.32 } },
    { at: FORCE.buckle, dur: BURST.at - FORCE.buckle, ease: LIN, cam: { z: 1.36 } },
    { at: BURST.at - 2, dur: 26, ease: EASE.out, cam: { x: 700, y: 880, z: 0.9 } },
    { at: BURST.at + 24, dur: INV.cam - BURST.at - 24, ease: LIN, cam: { z: 0.92 } },
    { at: INV.cam, dur: 42, cam: { x: 720, y: 1660, z: 1.2 } },
    { at: INV.cam + 42, dur: FIX.cut - INV.cam - 42, ease: LIN, cam: { z: 1.24 } },
  ]);

const SceneForce: React.FC<{ f: number }> = ({ f }) => {
  const dom = domainA(f);
  const inv = invoiceA(f);
  const envs = envelopesA(f, dom);
  const sh = shakeAt(f, FORCE.buckle, 10, 16);
  const sh2 = shakeAt(f, BURST.at, 22, 20);
  const sh3 = shakeAt(f, INV.land, 8, 12);
  const shake = { x: sh.x + sh2.x + sh3.x, y: sh.y + sh2.y + sh3.y };
  const retreat = tween(f, BURST.at, BURST.at + 14, EASE.out);
  const recoil = f >= FORCE.buckle ? Math.min(1, snap(f, FORCE.buckle)) : 0;
  const hp = { x: dom.x + GRAB_A.x * 1.25, y: dom.y + GRAB_A.y * 1.25 };
  const crease = f >= FORCE.buckle ? Math.min(1, snap(f, FORCE.buckle)) : 0;
  const pieces = [
    ...PLACED_A.map(([c, r], i) => {
      const key = `${c}-${r}`;
      const base = tremble(f, pushed(f, key, home(c, r)), i, Math.max(0.2, 1 - Math.hypot(c * S + 150 - C0.x, r * S + 150 - C0.y) / 1100));
      return { c, r, st: burstMix(f, key, base) };
    }),
    ...Object.entries(LOOSE_A).map(([key, st], i) => {
      const [c, r] = key.split("-").map(Number) as [number, number];
      return { c, r, st: burstMix(f, key, tremble(f, st, i + 20, 0.4)) };
    }),
  ];
  const flying = pieces.filter((p) => p.st.lift > 0.05);
  const resting = pieces.filter((p) => p.st.lift <= 0.05);
  return (
    <World cam={cameraA(f)} shake={shake}>
      <Table x0={-2000} y0={-2200} x1={3200} y1={3400} />
      <BoxLid x={LID.x} y={LID.y} rot={LID.rot} title="Inbox" tag="Jigsaw" />
      <Spares />
      <SpamTray x={TRAY.x} y={TRAY.y} rot={TRAY.rot} label="SPAM">
        {TRAY_PILE.map((st, i) => (
          <Piece key={i} id={`tp${i}`} d={SPARE_D[i % 4]!} S={S} st={st} face={null} />
        ))}
      </SpamTray>
      {resting.map((p) => (
        <PicPiece key={`${p.c}-${p.r}`} c={p.c} r={p.r} st={p.st} />
      ))}
      <Piece id="inv" d={INVOICE_D} S={S} st={inv} face={<InvoiceFace S={S} from="from Willowrig" to="to Maya Chen" />} />
      {flying.map((p) => (
        <PicPiece key={`${p.c}-${p.r}`} c={p.c} r={p.r} st={p.st} />
      ))}
      <Piece id="dom" d={DOMAIN_D} S={S} st={dom} face={<DomainFace S={S} domain="willowrig.co" sub="main domain" />} overlay={<Crease S={S} p={crease} />} />
      {envs.map((e) => (
        <Envelope key={e.key} x={e.x} y={e.y} rot={e.rot} s={e.s} lift={e.lift} />
      ))}
      {retreat < 1 ? <Hand x={hp.x + recoil * 18 + retreat * 700} y={hp.y + recoil * 14 + retreat * 560} angle={58} lift={dom.lift * (1 - retreat)} /> : null}
    </World>
  );
};

type Carry = { st: PieceState; hand: Pt | null; handLift: number };

const carry = (f: number, enter: number, click: number, target: PieceState): Carry => {
  const off: PieceState = { x: OFF.x, y: target.y + 380, rot: 26, lift: 1 };
  const hover: PieceState = { x: target.x + 40, y: target.y - 50, rot: -6, lift: 1 };
  const t1 = tween(f, enter, enter + 26, EASE.inOut);
  const drift = 1 - tween(f, click - 9, click - 4);
  let st = lerpSt(off, hover, t1);
  st = { ...st, x: st.x + Math.sin(f / 14) * 4 * drift, y: st.y + Math.cos(f / 17) * 4 * drift };
  const d = tween(f, click - 8, click, EASE.in);
  st = lerpSt(st, target, d);
  const bump = f >= click ? 0.05 * Math.exp(-(f - click) / 4) * Math.cos((f - click) * 0.9) : 0;
  st = { ...st, s: 1 + bump };
  const grip = handOn(st);
  if (f < click + 1) return { st, hand: grip, handLift: st.lift };
  const r = tween(f, click + 1, click + 26, EASE.inOut);
  if (r >= 1) return { st, hand: null, handLift: 0 };
  const at = handOn(target);
  return { st, hand: { x: at.x + (OFF.x + 200 - at.x) * r, y: at.y + 420 * r }, handLift: r * 0.8 };
};

const DOMAIN_LYING: PieceState = { x: 1110, y: 1730, rot: 14, lift: 0, s: 1.25 };
const DOMAIN_IN_BOX: PieceState = { x: 660, y: 2080, rot: -5, lift: 0, s: 1.25 };

const domainC = (f: number): Carry => {
  const off = { x: OFF.x, y: 2200 };
  const grip = handOn(DOMAIN_LYING);
  if (f < SAFE.grab) {
    const t = tween(f, SAFE.cam, SAFE.grab, EASE.inOut);
    if (t <= 0) return { st: DOMAIN_LYING, hand: null, handLift: 0 };
    return { st: DOMAIN_LYING, hand: { x: off.x + (grip.x - off.x) * t, y: off.y + (grip.y - off.y) * t }, handLift: 0.8 * (1 - t) };
  }
  const up = tween(f, SAFE.grab, SAFE.grab + 6);
  const move = tween(f, SAFE.grab + 2, SAFE.drop - 3, EASE.inOut);
  const down = tween(f, SAFE.drop - 3, SAFE.drop, EASE.in);
  const st0 = lerpSt(DOMAIN_LYING, DOMAIN_IN_BOX, move);
  const st: PieceState = { ...st0, lift: up * (1 - down), s: 1.25 };
  if (f < SAFE.drop + 1) return { st, hand: handOn(st), handLift: st.lift };
  const r = tween(f, SAFE.drop + 1, SAFE.drop + 26, EASE.inOut);
  if (r >= 1) return { st, hand: null, handLift: 0 };
  const at = handOn(DOMAIN_IN_BOX);
  return { st, hand: { x: at.x + (OFF.x + 200 - at.x) * r, y: at.y + 300 * r }, handLift: r * 0.8 };
};

const BOX_SPARES: PieceState[] = [
  { x: -360, y: -280, rot: 18, lift: 0, s: 0.95, flip: 0.5 },
  { x: 330, y: -300, rot: -24, lift: 0, s: 0.95, flip: 0.5 },
  { x: 340, y: 250, rot: 40, lift: 0, s: 0.95, flip: 0.5 },
  { x: -380, y: 260, rot: -12, lift: 0, s: 0.95, flip: 0.5 },
  { x: -400, y: -10, rot: 64, lift: 0, s: 0.95, flip: 0.5 },
  { x: 410, y: -20, rot: -50, lift: 0, s: 0.95, flip: 0.5 },
  { x: -20, y: 330, rot: 22, lift: 0, s: 0.95, flip: 0.5 },
  { x: 40, y: -330, rot: -76, lift: 0, s: 0.95, flip: 0.5 },
];

const cameraC = (f: number): Cam => {
  if (f >= OFFER.cut)
    return rig(f, { x: 500, y: -740, z: 1.14 }, [{ at: OFFER.cut, dur: DURATION - OFFER.cut, ease: LIN, cam: { z: 1.2, y: -730 } }]);
  return rig(f, { x: 800, y: 930, z: 1.28 }, [
    { at: FIX.cut, dur: FIX.p[0] - 8 - FIX.cut, ease: LIN, cam: { z: 1.31 } },
    { at: FIX.p[0] - 8, dur: 40, cam: { x: 905, y: 770, z: 1.55 } },
    { at: FIX.p[0] + 32, dur: FIX.p[1] - 12 - FIX.p[0] - 32, ease: LIN, cam: { z: 1.58 } },
    { at: FIX.p[1] - 12, dur: 42, cam: { x: 905, y: 1060, z: 1.55 } },
    { at: FIX.p[1] + 30, dur: FIX.p[2] - 10 - FIX.p[1] - 30, ease: LIN, cam: { z: 1.58 } },
    { at: FIX.p[2] - 10, dur: 40, cam: { x: 905, y: 1260, z: 1.55 } },
    { at: FIX.p[2] + 30, dur: SAFE.cam - FIX.p[2] - 30, ease: LIN, cam: { z: 1.58 } },
    { at: SAFE.cam, dur: 42, cam: { x: 720, y: 1960, z: 1.2 } },
    { at: SAFE.cam + 42, dur: LAST.cam - SAFE.cam - 42, ease: LIN, cam: { z: 1.23 } },
    { at: LAST.cam, dur: 44, cam: { x: 905, y: 470, z: 1.5 } },
    { at: LAST.cam + 44, dur: LAST.click + 6 - LAST.cam - 44, ease: LIN, cam: { z: 1.53 } },
    { at: LAST.click + 6, dur: 40, cam: { x: 630, y: 560, z: 1.2 } },
    { at: BRAND.pull + 14, dur: 45, cam: { x: 600, y: 830, z: 1.0 } },
    { at: BRAND.pull + 59, dur: OFFER.cut - BRAND.pull - 59, ease: LIN, cam: { z: 1.03 } },
  ]);
};

const FIX_ROWS = [2, 3, 4] as const;

const SceneFix: React.FC<{ f: number }> = ({ f }) => {
  const carries = FIX_ROWS.map((r, i) => carry(f, FIX.p[i]!, FIX.click[i]!, home(3, r)));
  const last = carry(f, LAST.enter, LAST.click, home(3, 1));
  const dom = domainC(f);
  const hands = [...carries, last, dom].filter((c) => c.hand);
  const shake = [...FIX.click, LAST.click].reduce((a, t) => { const s = shakeAt(f, t, 3, 8); return { x: a.x + s.x, y: a.y + s.y }; }, { x: 0, y: 0 });
  const reply = f >= LAST.click + 4 ? settle(f, LAST.click + 4) : 0;
  const card = f >= BRAND.card ? settle(f, BRAND.card) : 0;
  const rows = [
    { dom: "trywillowrig.com", color: J.try },
    { dom: "getwillowrig.io", color: J.get },
    { dom: "willowrig.email", color: J.email },
  ].map((d, i) => ({ ...d, p: f >= BRAND.rows[i]! ? snap(f, BRAND.rows[i]!) : 0 }));
  const warm = tween(f, BRAND.warm, BRAND.warm + 8);
  const cta = f >= OFFER.cut + 2 ? settle(f, OFFER.cut + 2) : 0;
  const placed: [number, number][] = [];
  for (let r = 0; r < 5; r++) for (let c = 0; c < 4; c++) if (!(c === 3 && r >= 1)) placed.push([c, r]);
  const moving = [...carries.map((c, i) => ({ c: 3, r: FIX_ROWS[i]!, st: c.st, enter: FIX.p[i]! })), { c: 3, r: 1, st: last.st, enter: LAST.enter }];
  return (
    <World cam={cameraC(f)} shake={shake}>
      <Table x0={-2000} y0={-2200} x1={3200} y1={3400} />
      <BoxLid x={LID.x} y={LID.y} rot={LID.rot} title="Inbox" tag="Jigsaw">
        <CtaLabel
          x={500}
          y={600}
          w={880}
          h={680}
          rot={-2}
          p={cta}
          lines={[
            { text: "Free mein start karo.", size: 78, color: J.ink, reveal: tween(f, OFFER.free, OFFER.free + 12) },
            { text: "mailinfra.co", size: 150, color: J.brand, underline: true, reveal: tween(f, OFFER.url, OFFER.url + 12) },
            { text: "Paise tab, jab kaam kare.", size: 66, color: J.ink, reveal: tween(f, OFFER.pay, OFFER.pay + 14) },
          ]}
        />
      </BoxLid>
      <Spares />
      <BoxTray x={BOX.x} y={BOX.y} rot={BOX.rot}>
        {BOX_SPARES.map((st, i) => (
          <Piece key={i} id={`bx${i}`} d={SPARE_D[i % 4]!} S={S} st={st} face={null} />
        ))}
      </BoxTray>
      {placed.map(([c, r]) => (
        <PicPiece key={`${c}-${r}`} c={c} r={r} st={home(c, r)} />
      ))}
      {moving.filter((m) => f >= m.enter && m.st.lift <= 0.02).map((m) => <PicPiece key={`m${m.r}`} c={m.c} r={m.r} st={m.st} id={`m${m.r}`} />)}
      <Piece id="domc" d={DOMAIN_D} S={S} st={dom.st} face={<DomainFace S={S} domain="willowrig.co" sub="main domain" />} />
      <SafeTag x={690} y={1880} rot={-8} p={f >= SAFE.tag ? snap(f, SAFE.tag) : 0} text="Safe" />
      {moving.filter((m) => f >= m.enter && m.st.lift > 0.02).map((m) => <PicPiece key={`m${m.r}`} c={m.c} r={m.r} st={m.st} id={`m${m.r}`} />)}
      <ReplyCard x={620} y={520} p={reply} name="Priya Nair" initials="PN" color={J.try} subject="Re: quick question" text="Haan, kal baat karein?" />
      <MailinfraCard x={600} y={1190} p={card} rows={rows} warm={warm} />
      {hands.map((h, i) => (
        <Hand key={i} x={h.hand!.x} y={h.hand!.y} angle={38} lift={h.handLift} />
      ))}
    </World>
  );
};

export const LastPiece: React.FC = () => {
  const f = useCurrentFrame();
  const [ready, setReady] = useState(false);
  const [handle] = useState(() => delayRender("fonts"));
  useEffect(() => {
    fontsReady.then(() => setReady(true));
  }, []);
  useLayoutEffect(() => {
    if (ready) continueRender(handle);
  }, [ready, handle]);
  if (!ready) return <AbsoluteFill style={{ background: J.wood }} />;

  const scene: ReactNode = f < FIX.cut ? <SceneForce f={f} /> : <SceneFix f={f} />;
  const mark = tween(f, BRAND.card + 8, BRAND.card + 22);
  return (
    <AbsoluteFill style={{ background: J.wood }}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
        <PuzzleDefs picture={<InboxPicture title="Inbox" owner="Sam, Willowrig" rows={ROWS} tiles={TILES} />} />
        {scene}
      </svg>
      <AbsoluteFill style={{ pointerEvents: "none", background: "radial-gradient(ellipse 90% 60% at 8% 0%, rgba(255,218,160,1) 0%, rgba(255,218,160,0) 62%)", opacity: 0.18, mixBlendMode: "screen" }} />
      <Vignette strength={0.34} color="30,14,4" />
      {f >= BRAND.card + 8 ? (
        <div style={{ position: "absolute", left: 848, top: 132, padding: "12px 16px", borderRadius: 16, background: "rgba(255,252,244,0.95)", opacity: mark, transform: `translateY(${(1 - mark) * 8}px)`, boxShadow: "6px 10px 20px rgba(20,10,2,0.35)" }}>
          <Img src={staticFile("logos/mailinfra-logo-color.svg")} style={{ width: 170, display: "block" }} />
        </div>
      ) : null}
      <PuzzleCaptions f={f} lines={CAPTIONS} y={1300} hidden={HIDDEN} />
      <Grain f={f} opacity={0.14} />
    </AbsoluteFill>
  );
};

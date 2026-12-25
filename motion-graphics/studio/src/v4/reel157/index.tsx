import { useEffect, useLayoutEffect, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, random, useCurrentFrame } from "remotion";
import { fontsReady } from "../../lib/fonts";
import { EASE, Grain, settle, snap, tween, Vignette, Wordmark } from "../kits/premium";
import {
  abs,
  BELT,
  BinBack,
  BinFront,
  BlueprintWipe,
  type Cam,
  Chute,
  clamp01,
  Conveyor,
  Dock,
  DOMAINS,
  FactorySign,
  FgRail,
  FloorCaptions,
  HallFloor,
  HallWall,
  HangingSign,
  Hopper,
  InboxHouse,
  type Kind,
  Layer,
  lerp,
  LimitGate,
  MailinfraPlate,
  makeTravel,
  MiniCard,
  mix,
  ParcelAt,
  PendantLamp,
  Place,
  Preload,
  ReplyCard,
  rig,
  S,
  ScannerBack,
  ScannerFront,
  shakeAt,
  SpeedDial,
  Tag,
  WarmLight,
  WarmOven,
} from "../kits/sorting-floor-pro";
import { BRAND, CAPTIONS, DURATION, FLOOD, GATE, HOOK, INTRO, INV, LINES, MAIN, NAMES, OFFER, OVEN, REDO, REPLY, SAME, SCAN } from "./timing";

const LIN = (t: number) => t;
const FLOOR = 1420;
const PW = 360;
const PWN = 340;
const PB = 1000 + BELT.top - 10;
const BY = 1000;
const SCAN_X = 3150;
const SCAN_H = 560;
const TRAP = { x0: 3480, x1: 3980 };
const XT = TRAP.x0 + 110;
const BIN = { x: 3300, y: 1500, w: 860, h: 400, depth: 160 };
const BIN_CX = BIN.x + BIN.w / 2;
const NEW_AT = REDO.wipe + 18;

const OLD = makeTravel(
  [
    [0, 6],
    [SAME.speed, 6],
    [SAME.fast, 13],
    [SCAN.stop - 20, 13],
    [SCAN.stop, 0],
    [SCAN.open, 0],
    [SCAN.open + 15, 7],
  ],
  DURATION,
);

const NAMES_X = -1400;
const GAP_N = 620;
const namesCamX = (f: number) => NAMES_X + OLD.at(f) - OLD.at(NAMES.invoice) + GAP_N * (tween(f, NAMES.offer - 16, NAMES.offer - 2, EASE.inOut) + tween(f, NAMES.support - 16, NAMES.support - 2, EASE.inOut));
const STREAM_KINDS: Kind[] = ["support", "offer", "invoice", "support", "invoice", "offer"];
const STREAM = [
  ...[4, 3, 2, 1].map((k, i) => ({ id: `su${k}`, kind: STREAM_KINDS[i % 6]!, x147: NAMES_X - k * GAP_N, hero: -1 })),
  { id: "hi", kind: "invoice" as Kind, x147: NAMES_X, hero: NAMES.invoice },
  { id: "ho", kind: "offer" as Kind, x147: NAMES_X + GAP_N, hero: NAMES.offer },
  { id: "hs", kind: "support" as Kind, x147: NAMES_X + 2 * GAP_N, hero: NAMES.support },
  ...[1, 2].map((k, i) => ({ id: `sd${k}`, kind: STREAM_KINDS[(i + 2) % 6]!, x147: NAMES_X + 2 * GAP_N + k * GAP_N, hero: -1 })),
];

const INV_X0 = XT - (OLD.at(INV.tip) - OLD.at(FLOOD.cut));
const U_INV = INV_X0 - OLD.at(FLOOD.cut);
const HX = INV_X0 + (OLD.at(320) - OLD.at(FLOOD.cut));

type Cold = { id: number; land: number; u: number; layer: number; rot: number; lift: number };
const COLDS: Cold[] = (() => {
  const list: Cold[] = [];
  let t = FLOOD.pour;
  let id = 0;
  while (t < FLOOD.stop) {
    const j = (random(`cj${id}`) - 0.5) * 380;
    const layer = random(`cl${id}`) < 0.34 ? 0 : random(`cl2${id}`) < 0.5 ? 1 : random(`cl3${id}`) < 0.6 ? 2 : 3;
    const u = HX + j - OLD.at(t);
    const near = Math.abs(u - U_INV);
    if (!(layer === 0 && near < 300) && !(layer > 0 && near < 250)) list.push({ id, land: Math.round(t), u, layer, rot: (random(`cr${id}`) - 0.5) * (layer ? 16 : 6), lift: random(`ch${id}`) * 22 });
    id++;
    t += t < FLOOD.big ? 3.4 : 1.9;
  }
  return list;
})();

const DIAL_X = INV_X0 + OLD.at(SAME.speed) - OLD.at(FLOOD.cut) + 40;

const FALL_DUR = 20;
const fallStart = (u: number) => OLD.reach(u, XT, SCAN.open);
const COLD_FALL = COLDS.map((c) => ({ ...c, ts: fallStart(c.u) })).sort((a, b) => a.ts - b.ts);
const SPOTS = COLD_FALL.map((c, k) => {
  const level = Math.floor(k / 6);
  const edge = Math.abs((k % 6) - 2.5) / 2.5;
  return { x: BIN_CX + ((k % 6) - 2.5) * 128 + (random(`sx${c.id}`) - 0.5) * 60, y: BIN.y + BIN.depth + 70 - level * 22 + edge * 40, rot: (random(`sr${c.id}`) - 0.5) * 64 };
});
const TOP_Y = BIN.y + BIN.depth + 70 - Math.floor((COLD_FALL.length - 1) / 6) * 22;
const INV_SPOT = { x: BIN_CX - 70, y: TOP_Y - 95, rot: -6 };

const N0 = 12000;
const LANE_KEYS = ["try", "get", "email"] as const;
const LANE_Y = [600, 880, 1160];
const LANE_COLOR = [S.try, S.get, S.email];
const PWL = 330;
const LT = LINES.lights.map((t) =>
  makeTravel(
    [
      [0, 0],
      [t, 0],
      [t + 24, 4.5],
    ],
    DURATION,
  ),
);
const OV = { x: N0 + 1500, y: -200, w: 800, h: 1650 };
const GT = { x: N0 + 2950, y: 260, h: FLOOR - 260 };
const HOLD = GT.x - 22 - PWL / 2;
const IB = { x: N0 + 3650, y: 300, w: 460, h: 1150 };
const RB = { x: N0 + 4250, y: 1000, w: 800, h: 420, depth: 110 };
const RB_CX = RB.x + RB.w / 2;
const LANE_U0 = [N0 + 2600, N0 + 2100, N0 + 1400, N0 + 700, N0, N0 - 700, N0 - 1400, N0 - 2100];
const LANE_SHIFT = [0, -150, 90];
const RELEASES = [0, 1, 2].map((i) => [GATE.gate + 6 + i * 16, GATE.utne + 4 + i * 12, GATE.sahi + i * 10, 1240 + i * 20, 1330 + i * 24, 1420 + i * 18]);

const MAIN_Y = -1500;
const MAIN_T = makeTravel([[0, 5]], DURATION);
const MAIN_KINDS: Kind[] = ["support", "invoice", "offer", "support", "invoice", "offer", "support", "invoice", "offer", "support", "invoice"];

const showRail = (f: number) => (f >= HOOK.cut && f < SCAN.open + 20) || (f >= NEW_AT && f < REPLY.move);
const railFade = (f: number) => (f < NEW_AT ? 1 - tween(f, SCAN.open, SCAN.open + 18, EASE.inOut) : 1);

const heatAt = (f: number) => tween(f, OVEN.slow - 12, OVEN.warm + 6, EASE.inOut);

const camera = (f: number): Cam => {
  if (f < HOOK.cut) return rig(f, { x: INV_SPOT.x + 150, y: 1430, zoom: 1.18 }, [{ at: 0, dur: HOOK.cut, ease: LIN, cam: { zoom: 1.22 } }]);
  if (f < FLOOD.cut) {
    const introX = -1560 + 0.6 * (f - HOOK.cut);
    const k = tween(f, INTRO.push - 14, NAMES.invoice - 6, EASE.inOut);
    return { x: lerp(introX, namesCamX(f), k), y: lerp(840, 900, k), zoom: lerp(0.98 + 0.0008 * (f - HOOK.cut), 1.25, k) };
  }
  if (f < SAME.cut) return rig(f, { x: HX + 60, y: 820, zoom: 1.0 }, [{ at: FLOOD.cut, dur: SAME.cut - FLOOD.cut, ease: LIN, cam: { x: HX + 300, zoom: 0.93 } }]);
  if (f < SCAN.cut) return rig(f, { x: DIAL_X, y: 820, zoom: 1.04 }, [{ at: SAME.cut, dur: SCAN.cut - SAME.cut, ease: LIN, cam: { zoom: 1.09 } }]);
  if (f < NEW_AT)
    return rig(f, { x: SCAN_X + 170, y: 790, zoom: 0.92 }, [
      { at: SCAN.cut, dur: SCAN.open - SCAN.cut, ease: LIN, cam: { zoom: 0.95 } },
      { at: SCAN.open + 2, dur: 34, cam: { x: BIN_CX - 60, y: 1480, zoom: 0.95 } },
      { at: INV.tip - 14, dur: 40, cam: { x: INV_SPOT.x + 100, y: 1480, zoom: 1.08 } },
      { at: INV.tag - 16, dur: 40, cam: { x: INV_SPOT.x + 150, y: 1440, zoom: 1.22 } },
      { at: INV.tag + 24, dur: 60, ease: LIN, cam: { zoom: 1.26 } },
    ]);
  if (f < MAIN.cut)
    return rig(f, { x: N0 + 320, y: 950, zoom: 0.86 }, [
      { at: NEW_AT, dur: LINES.domains[0]! - 16 - NEW_AT, ease: LIN, cam: { x: N0 + 350 } },
      { at: LINES.domains[0]! - 16, dur: 20, cam: { x: N0 + 230, zoom: 1.0 } },
      { at: LINES.domains[0]! + 4, dur: OVEN.move - LINES.domains[0]! - 4, ease: LIN, cam: { x: N0 + 255, zoom: 1.02 } },
      { at: OVEN.move, dur: 40, cam: { x: OV.x + 400, y: 560, zoom: 0.92 } },
      { at: OVEN.move + 40, dur: GATE.move - OVEN.move - 40, ease: LIN, cam: { x: OV.x + 340, y: 500, zoom: 0.98 } },
      { at: GATE.move, dur: 40, cam: { x: GT.x - 120, y: 820, zoom: 0.9 } },
      { at: GATE.move + 40, dur: MAIN.cut - GATE.move - 40, ease: LIN, cam: { x: GT.x - 60 } },
    ]);
  if (f < REPLY.move) return rig(f, { x: N0 + 1600, y: -1640, zoom: 1.15 }, [{ at: MAIN.cut, dur: REPLY.move - MAIN.cut, ease: LIN, cam: { x: N0 + 1740, zoom: 1.18 } }]);
  if (f < OFFER.cut)
    return rig(f, { x: IB.x + IB.w / 2 + 40, y: 760, zoom: 0.9 }, [
      { at: REPLY.move, dur: 48, cam: { x: RB_CX - 10, y: 1000 } },
      { at: REPLY.move + 48, dur: OFFER.cut - REPLY.move - 48, ease: LIN, cam: { x: RB_CX } },
    ]);
  return rig(f, { x: RB_CX, y: 1000, zoom: 0.9 }, [
    { at: OFFER.cut, dur: 40, cam: { x: RB_CX, y: -130, zoom: 1.0 } },
    { at: OFFER.cut + 40, dur: DURATION - OFFER.cut - 40, ease: LIN, cam: { y: -150, zoom: 1.02 } },
  ]);
};


const hop = (f: number, at: number) => (f >= at - 2 && f < at + 14 ? Math.sin(((f - at + 2) / 16) * Math.PI) * 26 : 0);

const oldWorld = (f: number, sf: number) => {
  const nodes: React.ReactNode[] = [];
  const ride: React.ReactNode[] = [];
  const binLayer: { z: number; node: React.ReactNode }[] = [];
  const travel = OLD.at(sf);
  const open = sf >= SCAN.open ? tween(sf, SCAN.open, SCAN.open + 7, EASE.out) : 0;
  const redP = tween(sf, SCAN.red, SCAN.red + 12, EASE.inOut);
  const breathe = 0.88 + 0.12 * Math.sin(sf * 0.12);
  const scanColor = mix("#A8DBFF", S.red, redP);
  const scanGlow = sf < SCAN.cut ? 0.5 : (0.7 + 0.3 * redP) * (redP > 0 ? breathe : 1);
  const scanLine = sf >= SCAN.cut - 20 && sf < SCAN.red + 20 ? ((sf - SCAN.cut + 20) % 34) / 34 : -1;
  const lamp = redP > 0.5 ? S.red : sf >= SCAN.cut ? S.amber : S.green;
  const lampOn = redP > 0 ? redP * breathe : 0.55;

  if (sf < FLOOD.cut) {
    STREAM.forEach((p) => {
      const x = p.x147 + travel - OLD.at(NAMES.invoice);
      const up = p.hero > 0 ? hop(sf, p.hero) : 0;
      ride.push(<ParcelAt key={p.id} x={x} y={PB - up} w={PWN} kind={p.kind} seed={p.id.length * 7 + p.x147} shadow={1 - up / 40} />);
    });
  } else {
    const invTs = INV.tip;
    COLDS.forEach((c) => {
      const appear = c.land - 12;
      if (sf < appear) return;
      const fall = COLD_FALL.findIndex((x) => x.id === c.id);
      const cf = COLD_FALL[fall]!;
      const restY = PB - c.layer * 64 - (c.layer ? c.lift : 0);
      if (sf < c.land) {
        const t = (sf - appear) / 12;
        const x = c.u + OLD.at(c.land);
        ride.push(<ParcelAt key={`c${c.id}`} x={x} y={lerp(640, restY, t * t)} kind="cold" w={PW} rot={c.rot * t + (1 - t) * 18 * (c.id % 2 ? 1 : -1)} seed={c.id} shadow={t} />);
        return;
      }
      if (sf < cf.ts) {
        ride.push(<ParcelAt key={`c${c.id}`} x={c.u + travel} y={restY} kind="cold" w={PW} rot={c.rot} seed={c.id} />);
        return;
      }
      const spot = SPOTS[fall]!;
      const t = clamp01((sf - cf.ts) / FALL_DUR);
      const x0 = c.u + OLD.at(cf.ts);
      binLayer.push({ z: cf.ts, node: <ParcelAt key={`c${c.id}`} x={lerp(x0, spot.x, t)} y={lerp(restY, spot.y, t * t)} kind="cold" w={PW} rot={lerp(c.rot, spot.rot, t)} seed={c.id} shadow={t >= 1 ? 0.6 : 0} /> });
    });
    if (sf < invTs) {
      ride.push(<ParcelAt key="inv" x={U_INV + travel} y={PB} kind="invoice" w={PW} seed={3} rot={sf > invTs - 8 ? (sf - invTs + 8) * 1.2 : 0} />);
    } else {
      const t = clamp01((sf - invTs) / (FALL_DUR + 6));
      const x0 = U_INV + OLD.at(invTs);
      const land = t >= 1 ? Math.max(0, 1 - (sf - invTs - FALL_DUR - 6) / 10) : 0;
      binLayer.push({ z: 99999, node: <ParcelAt key="inv" x={lerp(x0, INV_SPOT.x, t)} y={lerp(PB, INV_SPOT.y, t * t) + land * 6} kind="invoice" w={PW} rot={lerp(10, INV_SPOT.rot, t)} seed={3} shadow={t >= 1 ? 0.7 : 0} /> });
      if (sf >= INV.tag - 10) {
        const p = settle(sf, INV.tag);
        const swing = Math.sin((sf - INV.tag) * 0.22) * 14 * Math.exp(-(sf - INV.tag) / 22) + Math.sin(sf * 0.05) * 1.2;
        const tx = INV_SPOT.x + 215;
        const ty = INV_SPOT.y - 238;
        binLayer.push({
          z: 100000,
          node: (
            <div key="tag" style={abs(tx, lerp(ty - 420, ty, p), 0, 0, { opacity: clamp01(p * 3) })}>
              <div style={abs(-30, -12, 0, 0)}>
                <Tag text="bekasoor" w={360} swing={swing - 4} />
              </div>
            </div>
          ),
        });
      }
    }
  }

  nodes.push(<HallFloor key="floor" x0={-3000} x1={6200} y={FLOOR} lines={[1760]} />);
  nodes.push(
    ...[-2250, -1300, -350, 600, 1550, 2500, 3450, 4400, 5350].map((lx, i) => <PendantLamp key={`lamp${lx}`} x={lx} y={170} cord={1000} f={f} seed={`o${i}`} cone={1650} />),
  );
  nodes.push(
    <div key="pole" style={abs(DIAL_X - 22, 520, 44, 600, { background: "linear-gradient(90deg, #4A5059, #8D949E, #4A5059)" })} />,
    <SpeedDial key="dial" x={DIAL_X} y={440} d={300} value={sf < SAME.speed ? 0.3 : sf < SCAN.stop - 20 ? lerp(0.3, 0.96, tween(sf, SAME.speed, SAME.fast, EASE.inOut)) : lerp(0.96, 0.05, tween(sf, SCAN.stop - 20, SCAN.stop, EASE.inOut))} f={sf} />,
  );
  nodes.push(
    <div key="sign1" style={abs(-1880, 380, 0, 0)}>
      <HangingSign w={700} h={180} drop={700} sway={Math.sin(f * 0.04) * 0.4}>
        <div style={{ display: "flex", alignItems: "center", gap: 22 }}>
          <div style={{ fontFamily: "Geist", fontWeight: 800, fontSize: 92, letterSpacing: "-0.04em", color: S.cream }}>{DOMAINS.main}</div>
        </div>
      </HangingSign>
    </div>,
  );
  nodes.push(<ScannerBack key="sb" x={SCAN_X} y={BY} h={SCAN_H} color={scanColor} glow={scanGlow} />);
  nodes.push(<BinBack key="bb" x={BIN.x} y={BIN.y} w={BIN.w} depth={BIN.depth} />);
  nodes.push(...binLayer.sort((a, b) => a.z - b.z).map((b) => b.node));
  const binGlow = redP * (sf >= SCAN.spam ? 0.5 + 0.5 * tween(sf, SCAN.spam, SCAN.spam + 8) : 0.5) * breathe;
  nodes.push(<BinFront key="bf" x={BIN.x} y={BIN.y} w={BIN.w} h={BIN.h} depth={BIN.depth} label="SPAM" color={S.red} glow={binGlow} glowColor={S.red} labelSize={210} />);
  nodes.push(<Conveyor key="belt" x={-3000} y={BY} w={9000} travel={travel} plate={DOMAINS.main} plateEvery={1150} plateOffset={420} legsTo={1640} gap={{ ...TRAP, open }} />);
  nodes.push(...ride);
  const pour = sf >= FLOOD.pour - 10 && sf < FLOOD.stop + 6 ? 1 : 0;
  nodes.push(<Hopper key="hop" x={HX} y={600} label="COLD EMAIL" f={sf} shake={sf >= FLOOD.big && sf < FLOOD.stop ? 5 : sf >= FLOOD.pour && sf < FLOOD.stop ? 2 : 0} pour={pour} />);
  nodes.push(<ScannerFront key="sf" x={SCAN_X} y={BY} h={SCAN_H} color={scanColor} glow={scanGlow} scan={scanLine} lamp={lamp} lampOn={lampOn} />);
  return nodes;
};

const lanePos = (i: number, k: number, f: number) => {
  const u = LANE_U0[k]! + LANE_SHIFT[i]!;
  const T = LT[i]!;
  const free = u + T.at(f);
  const rel = RELEASES[i]!;
  const order = LANE_U0.map((v, idx) => ({ v: v + LANE_SHIFT[i]!, idx })).sort((a, b) => b.v - a.v);
  const j = order.findIndex((o) => o.idx === k);
  const beyond = u >= HOLD;
  if (beyond) return free;
  const ahead = order.filter((o) => o.v >= HOLD).length;
  const qj = j - ahead;
  const r = qj < rel.length ? rel[qj]! : Infinity;
  const released = rel.reduce((s, t) => s + tween(f, t, t + 20, EASE.inOut), 0);
  const hold = HOLD - 360 * Math.max(0, qj - released);
  if (f < r) return Math.min(free, hold);
  return Math.min(free, HOLD + T.at(f) - T.at(r));
};

const newWorld = (f: number) => {
  const nodes: React.ReactNode[] = [];
  const heat = heatAt(f);
  nodes.push(<HallFloor key="floor" x0={N0 - 3000} x1={N0 + 7500} y={FLOOR} lines={[1700]} />);
  nodes.push(
    <div key="deck" style={abs(N0 - 2500, -1100, 8000, 70, { background: "linear-gradient(180deg, #8D949E 0%, #4C525A 100%)", boxShadow: "0 18px 30px rgba(0,0,0,0.5)" })}>
      <div style={abs(0, 46, 8000, 24, { background: `repeating-linear-gradient(-45deg, ${S.stripe} 0 22px, #1B1B1E 22px 44px)` })} />
    </div>,
    <div key="deckshade" style={abs(N0 - 2500, -1030, 8000, 260, { background: "linear-gradient(180deg, rgba(0,0,0,0.55), rgba(0,0,0,0))" })} />,
  );
  nodes.push(...[N0 - 300, N0 + 950, N0 + 2600, N0 + 3450, N0 + 5300].map((lx, i) => <PendantLamp key={`ln${lx}`} x={lx} y={70} cord={900} f={f} seed={`n${i}`} cone={1500} />));
  nodes.push(...[N0 + 500, N0 + 2100, N0 + 3300].map((lx, i) => <PendantLamp key={`lm${lx}`} x={lx} y={-2330} cord={500} f={f} seed={`m${i}`} cone={1100} />));

  nodes.push(
    <div key="mainsign" style={abs(N0 + 1600 - 380, -2150, 0, 0)}>
      <HangingSign w={760} h={200} drop={420} bg={S.greenDeep} ink="#FFFFFF" glow={tween(f, MAIN.sign - 4, MAIN.sign + 8)} glowColor={S.green} sway={Math.sin(f * 0.045) * 0.4}>
        <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
          <div style={{ width: 40, height: 40, borderRadius: "50%", background: "#C8FFD9", boxShadow: "0 0 18px #7CFFB0" }} />
          <div style={{ fontFamily: "Geist", fontWeight: 820, fontSize: 104, letterSpacing: "-0.03em", color: "#FFFFFF" }}>MAIN LINE</div>
        </div>
      </HangingSign>
    </div>,
  );
  const mainTravel = MAIN_T.at(f);
  nodes.push(<Conveyor key="mainbelt" x={N0 - 1600} y={MAIN_Y} w={6400} travel={mainTravel} plate={DOMAINS.main} plateEvery={1000} plateOffset={500} legsTo={-1100} lamp={S.green} />);
  MAIN_KINDS.forEach((kind, k) => {
    const xx = N0 - 1725 + k * 450 + mainTravel - MAIN_T.at(MAIN.cut);
    const badge =
      kind === "invoice" ? (
        <div style={abs(PW - 70, -18, 92, 92, { borderRadius: "50%", background: S.green, boxShadow: "0 6px 14px rgba(0,0,0,0.4)", display: "flex", alignItems: "center", justifyContent: "center" })}>
          <svg width={52} height={52} viewBox="0 0 52 52">
            <path d="M11 27 L22 38 L42 15" fill="none" stroke="#FFFFFF" strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
      ) : undefined;
    nodes.push(<ParcelAt key={`mp${k}`} x={xx} y={MAIN_Y + BELT.top - 10 - (kind === "invoice" ? hop(f, MAIN.invoices) : 0)} w={PW} kind={kind} seed={40 + k} warm={0.25} badge={badge} />);
  });

  LANE_KEYS.forEach((key, i) => {
    const y = LANE_Y[i]!;
    const lit = tween(f, LINES.lights[i]! - 2, LINES.lights[i]! + 8);
    const T = LT[i]!;
    nodes.push(<Conveyor key={`lane${i}`} x={N0 - 100} y={y} w={4100} travel={T.at(f)} legsTo={FLOOR + 40 + i * 70} lamp={lit > 0.5 ? LANE_COLOR[i] : "#3A3F46"} />);
    LANE_U0.forEach((_, k) => {
      const x = lanePos(i, k, f);
      if (x < N0 + 300 - PWL / 2 + 10 || x > IB.x + IB.w) return;
      const warm = heat * clamp01((x - (OV.x + OV.w - 160)) / 200);
      const chill = x < OV.x + 100 ? 0.55 * (1 - heat) : 0;
      nodes.push(<ParcelAt key={`lp${i}-${k}`} x={x} y={y + BELT.top - 10} w={PWL} kind={key} seed={i * 10 + k} warm={warm} chill={chill} />);
    });
  });

  LANE_KEYS.forEach((key, i) => {
    const lit = tween(f, LINES.lights[i]! - 2, LINES.lights[i]! + 8);
    const dlit = tween(f, LINES.domains[i]! - 2, LINES.domains[i]! + 8);
    nodes.push(
      <div key={`dock${i}`} style={abs(N0 - 280, LANE_Y[i]! + BELT.top + BELT.plate - 250, 0, 0)}>
        <Dock w={600} domain={DOMAINS[key]} letter={["A", "B", "C"][i]!} color={LANE_COLOR[i]!} lit={Math.max(dlit, lit * 0.35)} />
      </div>,
    );
  });

  nodes.push(
    <div key="oven" style={abs(OV.x, OV.y, 0, 0)}>
      <WarmOven w={OV.w} h={OV.h} heat={heat} f={f} mouths={LANE_Y.map((y) => ({ y: y - 230 - OV.y, h: 288 }))} />
    </div>,
  );
  const armLift = (i: number) => RELEASES[i]!.reduce((m, t) => Math.max(m, f >= t - 6 && f < t + 30 ? Math.sin(clamp01((f - t + 6) / 36) * Math.PI) : 0), 0);
  nodes.push(
    <div key="gate" style={abs(GT.x, GT.y, 0, 0)}>
      <LimitGate
        h={GT.h}
        f={f}
        sub="roz bas utne"
        subOn={tween(f, GATE.roz - 4, GATE.roz + 6)}
        arms={LANE_Y.map((y, i) => {
          const lift = armLift(i);
          const quota = RELEASES[i]!.filter((t) => t >= GATE.gate - 10 && f >= t + 4).length;
          return { y: y - 290 - GT.y, lift, lamp: lift > 0.2 ? S.green : S.amber, quota: Math.min(3, quota) };
        })}
      />
    </div>,
  );
  const ibGlow = 0.5 + 0.5 * tween(f, REPLY.end - 10, REPLY.end + 10);
  nodes.push(
    <div key="ib" style={abs(IB.x, IB.y, 0, 0)}>
      <InboxHouse w={IB.w} h={IB.h} glow={ibGlow} mouths={LANE_Y.map((y) => ({ y: y - 230 - IB.y, h: 288 }))} />
    </div>,
  );
  nodes.push(
    <div key="chute" style={abs(IB.x + IB.w - 40, 430, 0, 0, { transformOrigin: "0 0", transform: "rotate(26deg)" })}>
      <Chute w={220} len={600} />
    </div>,
  );
  nodes.push(<BinBack key="rbb" x={RB.x} y={RB.y} w={RB.w} depth={RB.depth} color={S.greenDeep} />);
  const cards: React.ReactNode[] = [];
  const N_CARDS = 16;
  for (let k = 0; k < N_CARDS; k++) {
    const t0 = REPLY.drop + k * 4;
    if (f < t0) continue;
    const t = clamp01((f - t0) / 14);
    const level = Math.floor(k / 4);
    const sx = RB_CX + ((k % 4) - 1.5) * 160 + (random(`rx${k}`) - 0.5) * 60;
    const sy = RB.y + RB.depth + 150 - level * 34;
    const rot = (random(`rr${k}`) - 0.5) * 50;
    const x = lerp(IB.x + IB.w + 500, sx, t);
    const y = lerp(720, sy, t * t);
    cards.push(
      <Place key={`card${k}`} x={x} y={y} rot={lerp(-20, rot, t)}>
        <MiniCard w={280} initials={["PN", "DO", "MC", "AM", "NL", "VR"][k % 6]!} tone={["#1D3557", "#7A3E1D", "#3B6E4F", "#5B3A8C", "#8C3A3A", "#7A3E1D"][k % 6]!} />
      </Place>,
    );
  }
  nodes.push(...cards);
  nodes.push(<BinFront key="rbf" x={RB.x} y={RB.y} w={RB.w} h={RB.h} depth={RB.depth} label="REPLY" color="#1E7A4C" glow={0.35 + 0.4 * tween(f, REPLY.fill, REPLY.fill + 12)} glowColor={S.green} labelSize={190} />);

  nodes.push(
    <div key="cta" style={abs(RB_CX - 520, -760, 0, 0)}>
      <FactorySign w={1040} free={settle(f, OFFER.free)} url={settle(f, OFFER.url)} under={tween(f, OFFER.under, OFFER.under + 16, EASE.inOut)} pay={settle(f, OFFER.pay)} f={f} />
    </div>,
  );

  if (f >= REPLY.card - 2 && f < BRAND.pull + 24) {
    const p = settle(f, REPLY.card);
    const down = tween(f, BRAND.pull, BRAND.pull + 18, EASE.in);
    const s = lerp(0.28, 1 / 0.9, Math.min(1, p)) * lerp(1, 0.3, down);
    nodes.push(
      <Place key="hero" x={RB_CX} y={lerp(lerp(1150, 740, Math.min(1, p)), 1200, down)} s={s} rot={lerp(-8, -1.2, Math.min(1, p))} o={1 - tween(f, BRAND.pull + 12, BRAND.pull + 20)}>
        <ReplyCard name="Vikram Rao" initials="VR" role="Ops Head" subject="Re: quick question about onboarding" text="Sahi time pe mail aaya. Kal call karein?" w={900} tick={f >= REPLY.card + 14 ? Math.min(1.1, snap(f, REPLY.card + 14)) : 0} />
      </Place>,
    );
  }
  if (f >= BRAND.pull) {
    const p = settle(f, BRAND.pull + 8);
    const sway = Math.sin((f - BRAND.pull) * 0.16) * 3 * Math.exp(-(f - BRAND.pull) / 30);
    nodes.push(
      <div key="plate" style={abs(RB_CX, lerp(-300, 380, p), 0, 0, { opacity: clamp01(p * 4) })}>
        <div style={abs(-440, 0, 0, 0, { transformOrigin: "440px -280px", transform: `rotate(${sway}deg)` })}>
          {[110, 770].map((cx) => (
            <div key={cx} style={abs(cx - 5, -280, 10, 290, { background: "repeating-linear-gradient(180deg, #8A919B 0 14px, #3E434A 14px 18px)" })} />
          ))}
          <MailinfraPlate rows={BRAND.rows.map((t) => tween(f, t, t + 8))} warm={tween(f, BRAND.rows[2] + 8, BRAND.rows[2] + 18)} limit={tween(f, BRAND.rows[2] + 14, BRAND.rows[2] + 24)} w={880} />
        </div>
      </div>,
    );
  }
  return nodes;
};

export const MailFactory: React.FC = () => {
  const f = useCurrentFrame();
  const [ready, setReady] = useState(false);
  const [handle] = useState(() => delayRender("fonts"));
  useEffect(() => {
    fontsReady.then(() => setReady(true));
  }, []);
  useLayoutEffect(() => {
    if (ready) continueRender(handle);
  }, [ready, handle]);
  if (!ready) return <AbsoluteFill style={{ background: S.room }} />;

  const isNew = f >= NEW_AT;
  const sf = f < HOOK.cut ? INV.sad + 14 + f * 0.25 : f;
  const cam = camera(f);
  const shakes = [shakeAt(f, SCAN.open + 18, 7, 16), shakeAt(f, INV.tip + FALL_DUR + 6, 9, 16), shakeAt(f, FLOOD.big, 4, 30)];
  const shake = isNew ? { x: 0, y: 0 } : shakes.reduce((a, b) => ({ x: a.x + b.x, y: a.y + b.y }), { x: 0, y: 0 });
  const world = isNew ? newWorld(f) : oldWorld(f, sf);

  const capTop = f < HOOK.cut || (f >= LINES.cut && f < OVEN.move) || (f >= SCAN.open - 4 && f < REDO.wipe) || (f >= REPLY.move && f < OFFER.cut);
  const sad = !isNew && f >= INV.sad - 30 ? tween(f, INV.tag - 20, INV.tag + 10, EASE.inOut) * (1 - tween(f, REDO.wipe, REDO.wipe + 10)) : f < HOOK.cut ? 0.7 : 0;
  const redWash = !isNew && f >= SCAN.red ? 0.22 * tween(f, SCAN.red, SCAN.red + 14, EASE.inOut) * (0.85 + 0.15 * Math.sin(f * 0.12)) : f < HOOK.cut ? 0.16 : 0;
  const greenWash = f >= REPLY.fill ? 0.1 * tween(f, REPLY.fill, REPLY.fill + 20) * (1 - tween(f, OFFER.cut, OFFER.cut + 30)) : 0;

  return (
    <AbsoluteFill style={{ background: S.room, overflow: "hidden" }}>
      <Preload />
      <Layer cam={cam} px={0.7} shake={shake}>
        {isNew ? (
          <HallWall x0={N0 * 0.7 - 1800} x1={(N0 + 5600) * 0.7 + 1800} top={-3000} base={FLOOR} windows={[N0 * 0.7 + 300, N0 * 0.7 + 1700, N0 * 0.7 + 3100]} lampXs={[N0 * 0.7 + 200, N0 * 0.7 + 1300, N0 * 0.7 + 2600]} lampY={200} f={f} />
        ) : (
          <HallWall x0={-2700} x1={4200} top={-1300} base={FLOOR} windows={[-1700, -300, 1200, 2700]} lampXs={[-1300, -200, 900, 2000, 3100]} lampY={200} f={f} />
        )}
      </Layer>
      <Layer cam={cam} px={1} shake={shake}>
        {world}
      </Layer>
      {redWash > 0 ? <AbsoluteFill style={{ pointerEvents: "none", background: "radial-gradient(ellipse 80% 65% at 55% 40%, rgba(255,40,30,0) 40%, rgba(255,40,30,0.7) 100%)", opacity: redWash }} /> : null}
      {sad > 0 ? <AbsoluteFill style={{ pointerEvents: "none", background: "radial-gradient(ellipse 48% 34% at 46% 42%, rgba(10,6,4,0) 0%, rgba(10,6,4,0.62) 100%)", opacity: sad }} /> : null}
      {greenWash > 0 ? <AbsoluteFill style={{ pointerEvents: "none", background: "radial-gradient(ellipse at 50% 45%, rgba(150,255,190,1) 0%, rgba(150,255,190,0) 60%)", opacity: greenWash }} /> : null}
      {showRail(f) ? <FgRail cam={cam} o={railFade(f)} /> : null}
      <WarmLight />
      <Vignette strength={0.42} />
      <BlueprintWipe f={f} inP={tween(f, REDO.wipe, REDO.wipe + 18, LIN)} outP={tween(f, LINES.cut, LINES.cut + 18, LIN)} draw={tween(f, REDO.wipe + 8, LINES.cut - 4, LIN)} />
      {f >= BRAND.logo && f < OFFER.cut + 30 ? <div style={{ opacity: 1 - tween(f, OFFER.cut + 10, OFFER.cut + 30) }}><Wordmark f={f} at={BRAND.logo} x={770} y={150} width={240} variant="white" /></div> : null}
      {f < OFFER.cut ? <FloorCaptions f={f} lines={CAPTIONS} y={capTop ? 285 : 1214} /> : null}
      <Grain f={f} opacity={0.14} />
    </AbsoluteFill>
  );
};

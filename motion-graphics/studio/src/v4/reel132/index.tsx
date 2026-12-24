import { useEffect, useLayoutEffect, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, random, useCurrentFrame } from "remotion";
import { fontsReady } from "../../lib/fonts";
import {
  AlarmLamp,
  Blueprint,
  type Cam,
  Chip,
  CoffeeMug,
  DOMAIN,
  Dossier,
  FloorPlan,
  GetawayCar,
  H,
  HeistCaptions,
  IndexCard,
  Ink,
  InvoiceSlip,
  type Kind,
  Lamp,
  Lasers,
  LightPool,
  Place,
  PLAN,
  PickRoll,
  PlanCard,
  Polaroid,
  ReplyCard,
  rig,
  Sticky,
  Table,
  Tally,
  VaultDoor,
  Walkie,
  World,
  Written,
} from "../kits/heist-plan-pro";
import { EASE, Grain, settle, snap, tween, Vignette, Wordmark } from "../kits/premium";
import { ALARM, BRAND, CAPTIONS, CAR, HOOK, IN, INVOICE, KNOWN, OFFER, PLAN_A, PLAN_B, REPLY, ROUTE, USED } from "./timing";

const LIN = (t: number) => t;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
type Pt = { x: number; y: number };
const lerpPt = (a: Pt, b: Pt, t: number): Pt => ({ x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t) });

const BASE = { tilt: 12, yaw: 0, sy: 800 };
const at = (x: number, y: number, zoom: number, yaw = 0): Cam => ({ ...BASE, x, y, zoom, yaw });

const camera = (f: number): Cam => {
  if (f < PLAN_A.cut)
    return rig(f, at(800, 640, 1.25, -1), [
      { at: 0, dur: HOOK.wide, ease: LIN, cam: { zoom: 1.31 } },
      { at: HOOK.wide, dur: 50, cam: { x: 920, y: 930, zoom: 0.95, yaw: 1 } },
      { at: HOOK.wide + 50, dur: PLAN_A.cut - HOOK.wide - 50, ease: LIN, cam: { zoom: 0.98 } },
    ]);
  if (f < KNOWN.cut)
    return rig(f, at(380, 1010, 1.55, -1), [
      { at: PLAN_A.cut, dur: PLAN_A.wide - PLAN_A.cut, ease: LIN, cam: { zoom: 1.6 } },
      { at: PLAN_A.wide, dur: 45, cam: { x: 800, y: 1560, zoom: 0.72, yaw: 0 } },
      { at: PLAN_A.push, dur: 40, cam: { x: 660, y: 1500, zoom: 0.95, yaw: 1 } },
      { at: ALARM.at, dur: 16, ease: EASE.out, cam: { x: 780, y: 1180, zoom: 0.7, yaw: -1 } },
      { at: ALARM.at + 16, dur: KNOWN.cut - ALARM.at - 16, ease: LIN, cam: { zoom: 0.73 } },
    ]);
  if (f < PLAN_B.cut)
    return rig(f, at(1330, 1100, 1.15, 1), [
      { at: KNOWN.cut, dur: INVOICE.cut - KNOWN.cut, ease: LIN, cam: { zoom: 1.2 } },
      { at: INVOICE.cut, dur: 30, cam: { x: 690, y: 1540, zoom: 0.85, yaw: 0 } },
      { at: INVOICE.cut + 30, dur: PLAN_B.cut - INVOICE.cut - 30, ease: LIN, cam: { zoom: 0.88 } },
    ]);
  if (f < ROUTE.cut)
    return rig(f, at(-480, 530, 1.48, 1), [
      { at: PLAN_B.cut, dur: PLAN_B.move - PLAN_B.cut, ease: LIN, cam: { zoom: 1.53 } },
      { at: PLAN_B.move, dur: 40, cam: { x: -480, y: 1550, zoom: 1.14, yaw: -1 } },
      { at: PLAN_B.move + 40, dur: ROUTE.cut - PLAN_B.move - 40, ease: LIN, cam: { zoom: 1.16 } },
    ]);
  if (f < USED.cut) return rig(f, at(730, 1330, 0.78), [{ at: ROUTE.cut, dur: USED.cut - ROUTE.cut, ease: LIN, cam: { zoom: 0.8 } }]);
  if (f < CAR.cut) return rig(f, at(960, 1090, 0.95, 1), [{ at: USED.cut, dur: CAR.cut - USED.cut, ease: LIN, cam: { zoom: 0.98 } }]);
  if (f < IN.cut) return rig(f, at(1170, 2030, 1.15, -1), [{ at: CAR.cut, dur: IN.cut - CAR.cut, ease: LIN, cam: { zoom: 1.19 } }]);
  return rig(f, at(800, 700, 1.12), [
    { at: IN.cut, dur: OFFER.cut - IN.cut, ease: LIN, cam: { zoom: 1.16 } },
    { at: OFFER.cut, dur: 30, cam: { x: 800, y: 760, zoom: 1.02 } },
    { at: OFFER.cut + 30, dur: 240, ease: LIN, cam: { zoom: 1.045 } },
  ]);
};

const shakeAt = (f: number, t: number, amp: number, len = 18) => {
  if (f < t || f > t + len) return { x: 0, y: 0, r: 0 };
  const k = Math.exp(-(f - t) / (len / 3));
  return { x: Math.sin((f - t) * 2.3) * amp * k, y: Math.cos((f - t) * 2.9) * amp * 0.7 * k, r: Math.sin((f - t) * 1.7) * amp * 0.04 * k };
};

const shake = (f: number) => {
  const list = [shakeAt(f, ALARM.at, 26, 22), shakeAt(f, INVOICE.zap, 12, 14), shakeAt(f, OFFER.cut + 9, 6, 10), shakeAt(f, PLAN_A.cut + 2, 5, 8), shakeAt(f, PLAN_B.cut + 2, 5, 8)];
  return list.reduce((a, b) => ({ x: a.x + b.x, y: a.y + b.y, r: a.r + b.r }), { x: 0, y: 0, r: 0 });
};

const CROWD = Array.from({ length: 14 }, (_, i) => ({
  start: { x: 380 + (i % 7) * 140 + (random(`cx${i}`) - 0.5) * 40, y: 2075 + Math.floor(i / 7) * 150 + (random(`cy${i}`) - 0.5) * 40 },
  door: { x: 800 + ((i % 3) - 1) * 55, y: 1840 },
  target: { x: 680 + (i % 3) * 120, y: 1330 + Math.floor(i / 3) * 125 },
  delay: Math.floor(random(`cd${i}`) * 12),
  knock: { x: (random(`kx${i}`) - 0.5) * 120, y: 60 + random(`ky${i}`) * 80 },
  spin: (random(`cs${i}`) - 0.5) * 50,
}));

const crowdChip = (f: number, i: number) => {
  const c = CROWD[i]!;
  const walk = 50 * tween(f, PLAN_A.walk, PLAN_A.rush, EASE.inOut);
  const s = { x: c.start.x, y: c.start.y - walk };
  const u = tween(f, PLAN_A.rush + c.delay, PLAN_A.rush + c.delay + 40, EASE.inOut);
  let p = u < 0.5 ? lerpPt(s, c.door, u / 0.5) : lerpPt(c.door, c.target, (u - 0.5) / 0.5);
  let rot = 0;
  if (f >= ALARM.at) {
    const k = tween(f, ALARM.at, ALARM.at + 10, EASE.out);
    const hit = { x: c.target.x + c.knock.x * k, y: c.target.y + c.knock.y * k };
    rot = c.spin * k;
    const r = tween(f, ALARM.retreat + c.delay * 0.5, ALARM.retreat + 30 + c.delay * 0.5, EASE.inOut);
    p = r < 0.5 ? lerpPt(hit, c.door, r / 0.5) : lerpPt(c.door, c.start, (r - 0.5) / 0.5);
  }
  const moving = u > 0 && u < 1;
  const bob = moving ? Math.sin(f * 1.3 + i) * 4 : 0;
  return { ...p, rot: rot + bob };
};

const FAN = [
  { x: -775, y: 1315, rot: -7 },
  { x: -480, y: 1290, rot: 1 },
  { x: -185, y: 1315, rot: 7 },
];
const TAPE_Y = [1590, 1702, 1814];
const KINDS: Kind[] = ["try", "get", "email"];
const SLOTS: Pt[] = [
  { x: 800, y: 935 },
  { x: 668, y: 1000 },
  { x: 932, y: 1000 },
];
const INSIDE: Pt[] = [
  { x: 800, y: 560 },
  { x: 575, y: 610 },
  { x: 1025, y: 610 },
];
const PATH: Pt[] = [
  { x: -170, y: 2140 },
  { x: 700, y: 2140 },
  { x: 780, y: 2110 },
  { x: 800, y: 2040 },
  { x: 800, y: 1800 },
  { x: 800, y: 1000 },
];
const PATH_LEN = PATH.slice(1).map((p, i) => Math.hypot(p.x - PATH[i]!.x, p.y - PATH[i]!.y));
const TOTAL = PATH_LEN.reduce((a, b) => a + b, 0);
const alongPath = (u: number): Pt => {
  let d = Math.max(0, Math.min(1, u)) * TOTAL;
  for (let i = 0; i < PATH_LEN.length; i++) {
    const l = PATH_LEN[i]!;
    if (d <= l) return lerpPt(PATH[i]!, PATH[i + 1]!, d / l);
    d -= l;
  }
  return PATH[PATH.length - 1]!;
};

const crewChip = (f: number, i: number) => {
  if (f < PLAN_B.names[i]! + 6) return null;
  if (f < ROUTE.cut) return null;
  const go = ROUTE.go[i]!;
  const u = tween(f, go, go + ROUTE.travel, EASE.inOut);
  let p = alongPath(u);
  const settleIn = tween(f, go + ROUTE.travel, go + ROUTE.travel + 12, EASE.inOut);
  p = lerpPt(p, SLOTS[i]!, settleIn);
  const enter = tween(f, IN.enter + i * 4, IN.enter + i * 4 + 22, EASE.inOut);
  p = lerpPt(p, INSIDE[i]!, enter);
  const inLasers = p.y > 860 && p.y < 1300 && u < 1 ? 1 : 0;
  const calm = tween(f, USED.calm, USED.calm + 18);
  const glow = Math.max(inLasers * 0.8, calm * (1 - enter) * 0.5, f >= IN.enter ? 0.6 + 0.3 * Math.sin(f * 0.2 + i) : 0);
  return { x: p.x, y: p.y, s: 1, glow, o: 1 };
};

const ARROWS = [430, 615, 800, 985, 1170].map((x0, k) => {
  const ex = 800 + (x0 - 800) * 0.14;
  const cx = (x0 + ex) / 2;
  const d = `M ${x0} 2000 Q ${cx} 1900 ${ex} 1872`;
  const ang = (Math.atan2(1872 - 1900, ex - cx) * 180) / Math.PI;
  return { d, end: [ex, 1872, ang] as [number, number, number], k };
});

export const HeistPlan: React.FC = () => {
  const f = useCurrentFrame();
  const [ready, setReady] = useState(false);
  const [handle] = useState(() => delayRender("fonts"));
  useEffect(() => {
    fontsReady.then(() => setReady(true));
  }, []);
  useLayoutEffect(() => {
    if (ready) continueRender(handle);
  }, [ready, handle]);
  if (!ready) return <AbsoluteFill style={{ background: H.room }} />;

  const cam = camera(f);
  const planA = f < PLAN_B.cut;

  const alarmOn = (i: number) => (planA ? tween(f, ALARM.at + i, ALARM.at + i + 3, LIN) : 0);
  const flareA = f >= ALARM.at ? Math.max(0.35, 1 - (f - ALARM.at) / 30) : 0;
  const flareI = f >= INVOICE.zap ? Math.max(0.35, 1 - (f - INVOICE.zap) / 20) : 0;
  const flare = planA ? Math.max(flareA, flareI, 0.1 + 0.1 * Math.sin(f * 0.2)) : 0.08;
  const calm = planA ? 0 : tween(f, USED.calm, USED.calm + 20, EASE.inOut);

  const plan = (
    <>
      <FloorPlan />
      <Ink id="job-circle" d="M 1120 300 C 1180 430 1000 560 790 560 C 560 560 420 470 440 360 C 460 250 640 205 820 210 C 980 215 1100 250 1140 330" p={tween(f, HOOK.circle - 12, HOOK.circle + 22, EASE.inOut)} color={H.red} width={14} />
      <Ink id="inbox-under" d="M 545 445 C 680 432 900 440 1060 430" p={tween(f, HOOK.inbox, HOOK.inbox + 12, LIN)} color={H.red} width={12} />
      <div style={{ position: "absolute", left: 640, top: 170 }}>
        <Written text="the job" p={tween(f, HOOK.job, HOOK.job + 16, LIN)} size={96} color={H.red} />
      </div>
      <VaultDoor open={tween(f, IN.open, IN.open + 30, EASE.inOut)} glow={tween(f, IN.open + 4, IN.open + 32)} />
      <Lasers f={f} flare={flare} calm={calm} />
      {PLAN.alarms.map(([x, y], i) => (
        <AlarmLamp key={i} x={x} y={y} on={alarmOn(i)} f={f} phase={i * 0.9} />
      ))}
    </>
  );

  const items: React.ReactNode[] = [];

  items.push(
    <Place key="mug" x={-655} y={2250}>
      <CoffeeMug d={330} f={f} />
    </Place>,
    <Place key="walkie" x={-290} y={2330} rot={12}>
      <Walkie w={200} f={f} />
    </Place>,
    <Place key="picks" x={40} y={2180} rot={-9}>
      <PickRoll w={400} />
    </Place>,
  );

  if (planA) {
    ARROWS.forEach((a) => {
      const t = PLAN_A.arrows + a.k * 7;
      items.push(<Ink key={`arr${a.k}`} id={`arr${a.k}`} d={a.d} p={tween(f, t, t + 14, LIN)} color={H.red} width={14} arrow={a.end} />);
    });
  }

  items.push(
    <Place key="car" x={1250} y={2140}>
      <GetawayCar f={f} passenger={!planA} tick={f >= CAR.tick ? 0.6 + 0.4 * Math.sin((f - CAR.tick) * 0.18) : 0} />
    </Place>,
  );

  if (planA && f < INVOICE.cut) {
    CROWD.forEach((_, i) => {
      const p = crowdChip(f, i);
      items.push(
        <Place key={`crowd${i}`} x={p.x} y={p.y} rot={p.rot}>
          <Chip kind="main" d={150} glow={f >= ALARM.at && f < ALARM.retreat + 10 ? 0.8 : 0} glowColor="rgba(255,50,30,0.9)" />
        </Place>,
      );
    });
  }

  if (!planA && f >= ROUTE.cut) {
    items.push(<Ink key="route" id="route" d="M -170 2140 L 700 2140 Q 800 2140 800 2040 L 800 1010" p={tween(f, ROUTE.draw, ROUTE.draw + 30, LIN)} color={H.green} width={16} dash="44 30" arrow={[800, 1010, -90]} />);
    items.push(
      <div key="tally" style={{ position: "absolute", left: 172, top: 760, opacity: f < USED.cut ? 1 : 0 }}>
        <Tally
          title="a few a day"
          titleP={tween(f, ROUTE.tally - 4, ROUTE.tally + 12, LIN)}
          days={["Mon", "Tue", "Wed", "Thu"]}
          pips={ROUTE.days.map((d) => [0, 1, 2].map((k) => tween(f, d + k * 4, d + k * 4 + 6, LIN)))}
        />
      </div>,
    );
  }

  if (!planA) {
    KINDS.forEach((k, i) => {
      const c = crewChip(f, i);
      if (!c) return;
      items.push(
        <Place key={`crew${k}`} x={c.x} y={c.y} s={c.s}>
          <div style={{ opacity: c.o }}>
            <Chip kind={k} d={150} glow={c.glow} />
          </div>
        </Place>,
      );
    });
  }

  if (f >= HOOK.guard && f < IN.cut) {
    const p = settle(f, HOOK.guard - 6);
    items.push(
      <Place key="guard" x={1150} y={1080 - 60 * (1 - p)} rot={5 + 10 * (1 - p)} s={1 + 0.4 * (1 - p)}>
        <div style={{ opacity: Math.min(1, p * 3) }}>
          <Polaroid who="guard" f={f} caption="spam filter" write={tween(f, HOOK.filter, HOOK.filter + 16, LIN)} captionColor={H.redInk} visor={tween(f, USED.visor, USED.visor + 10)} tick={tween(f, USED.tick, USED.tick + 10)} />
        </div>
      </Place>,
    );
  }

  if (f >= KNOWN.cut && f < INVOICE.cut + 16) {
    const p = settle(f, KNOWN.cut - 9);
    const out = tween(f, INVOICE.cut, INVOICE.cut + 14, EASE.in);
    items.push(
      <Place key="mainpol" x={1510 + 500 * (1 - p) + 700 * out} y={1110} rot={-4 + 8 * (1 - p)}>
        <Polaroid who="main" f={f} caption="willowrig.co" captionColor={H.ink} circle={tween(f, KNOWN.circle, KNOWN.circle + 16, EASE.inOut)} stamp={{ text: "BLOCKED", color: H.redInk, p: snap(f, KNOWN.stamp) * (f >= KNOWN.stamp ? 1 : 0) }} />
      </Place>,
    );
  }

  if (f >= INVOICE.cut && planA) {
    const slide = tween(f, INVOICE.slide, INVOICE.zap - 2, EASE.inOut);
    const knock = tween(f, INVOICE.zap, INVOICE.zap + 12, EASE.out);
    const y = lerp(lerp(2250, 1340, slide), 1610, knock);
    items.push(
      <Place key="invoice" x={800 + 30 * knock} y={y} rot={-14 * knock} s={1.2}>
        <InvoiceSlip stamp={f >= INVOICE.stamp ? snap(f, INVOICE.stamp) : 0} cross={tween(f, INVOICE.stamp + 6, INVOICE.stamp + 22, LIN)} />
      </Place>,
    );
  }

  if (planA && f >= PLAN_A.cut) {
    const p = snap(f, PLAN_A.cut - 2);
    items.push(
      <Place key="cardA" x={380} y={1010} rot={-3 - 5 * (1 - Math.min(1, p))} s={1 + 0.15 * (1 - Math.min(1, p))}>
        <IndexCard
          w={540}
          h={610}
          title="Plan A"
          titleColor={H.redInk}
          titleP={1}
          size={140}
          lines={[
            { text: "everyone", p: 1 },
            { text: "front door", p: tween(f, PLAN_A.lines[0], PLAN_A.lines[0] + 8, LIN) },
            { text: "all at once", p: tween(f, PLAN_A.lines[1], PLAN_A.lines[1] + 8, LIN) },
            { text: "main domain", p: tween(f, PLAN_A.lines[2], PLAN_A.lines[2] + 8, LIN), color: H.redInk },
          ]}
        />
      </Place>,
    );
  }

  if (planA && f >= PLAN_A.main) {
    const p = snap(f, PLAN_A.main);
    items.push(
      <Place key="tag" x={420} y={1650} rot={-4} s={0.8 + 0.2 * Math.min(1, p)}>
        <div style={{ background: H.card, padding: "14px 26px 18px", borderRadius: 6, boxShadow: "10px 14px 18px rgba(0,0,0,0.45)", opacity: Math.min(1, p * 2) }}>
          <Written text="all willowrig.co" p={tween(f, PLAN_A.main + 2, PLAN_A.main + 18, LIN)} size={62} color={H.redInk} />
        </div>
      </Place>,
    );
  }

  if (!planA) {
    const chips: React.ReactNode[] = [];
    const p = snap(f, PLAN_B.cut - 2);
    items.push(
      <Place key="cardB" x={-480} y={560 - 1500 * tween(f, PLAN_B.move, PLAN_B.move + 26, EASE.in)} rot={2 + 5 * (1 - Math.min(1, p))} s={1 + 0.15 * (1 - Math.min(1, p))}>
        <IndexCard
          w={640}
          h={800}
          title="Plan B"
          titleColor={H.greenInk}
          titleP={1}
          size={160}
          lines={["new faces", "one at a time", "a few a day", "every day", "main in the car"].map((text, k) => ({ text, p: tween(f, PLAN_B.lines[k]!, PLAN_B.lines[k]! + 7, LIN) }))}
        />
      </Place>,
    );
    KINDS.forEach((k, i) => {
      const t = PLAN_B.deal[i]!;
      if (f < t - 10) return;
      const d = settle(f, t - 10);
      const fan = FAN[i]!;
      const px = fan.x - 1100 * (1 - d);
      items.push(
        <Place key={`pol${k}`} x={px} y={fan.y} rot={fan.rot - 24 * (1 - d)}>
          <Polaroid who={k} f={f} w={340} />
        </Place>,
      );
      const drop = PLAN_B.names[i]! + 6;
      if (f >= drop && f < ROUTE.cut) {
        const c = snap(f, drop);
        chips.push(
          <Place key={`pchip${k}`} x={px + 125} y={fan.y + 150} s={0.6 + 0.4 * Math.min(1.1, c)}>
            <div style={{ opacity: Math.min(1, c * 2) }}>
              <Chip kind={k} d={124} />
            </div>
          </Place>,
        );
      }
      const n = PLAN_B.names[i]!;
      if (f >= n - 6) {
        const s = settle(f, n - 6);
        items.push(
          <Place key={`name${k}`} x={-480 + 300 * (1 - s)} y={TAPE_Y[i]!} rot={[-1.2, 0.8, -0.8][i]!}>
            <div style={{ width: 860, height: 102, background: H.tape, borderRadius: 4, boxShadow: "8px 12px 14px rgba(0,0,0,0.4)", display: "flex", alignItems: "center", gap: 28, paddingLeft: 26, opacity: Math.min(1, s * 2) }}>
              <Chip kind={k} d={72} />
              <Written text={DOMAIN[k]} p={tween(f, n, n + 16, LIN)} size={80} color={H.ink} />
            </div>
          </Place>,
        );
      }
    });
    items.push(...chips);
  }

  if (!planA && f >= CAR.cut) {
    items.push(
      <Place key="sticky" x={985} y={1900} s={1 + 0.2 * (1 - Math.min(1, snap(f, CAR.cut + 2)))}>
        <Sticky lines={["main domain", "stays in", "the car"]} p={CAR.note.map((t) => tween(f, t - 4, t + 10, LIN))} w={350} rot={-5} />
      </Place>,
    );
  }

  if (f >= REPLY.at) {
    const p = Math.min(1.04, snap(f, REPLY.at));
    const down = tween(f, BRAND.cut, BRAND.cut + 16, EASE.inOut);
    const away = tween(f, OFFER.cut, OFFER.cut + 16, EASE.inOut);
    items.push(
      <Place key="reply" x={800} y={lerp(600 + 160 * p, 1390, down) + 150 * away} s={(0.35 + 0.65 * p) * (1 - 0.08 * down)} rot={-1.5 * down}>
        <div style={{ opacity: Math.min(1, p * 3) }}>
          <ReplyCard name="Priya Nair" initials="PN" text="Count me in. Call tomorrow?" stamp={f >= REPLY.stamp ? snap(f, REPLY.stamp) : 0} />
        </div>
      </Place>,
    );
  }

  if (f >= BRAND.cut - 2 && f < OFFER.cut + 16) {
    const p = settle(f, BRAND.cut - 2);
    const out = tween(f, OFFER.cut, OFFER.cut + 14, EASE.in);
    items.push(
      <Place key="dossier" x={800 + 1300 * (1 - p) - 1700 * out} y={690} rot={1.5 + 4 * (1 - p)}>
        <Dossier rows={BRAND.rows.map((r) => tween(f, r, r + 6))} warm={tween(f, BRAND.warm, BRAND.warm + 6, EASE.inOut)} limit={tween(f, BRAND.limit, BRAND.limit + 10)} />
      </Place>,
    );
  }

  if (f >= OFFER.cut) {
    const drop = tween(f, OFFER.cut, OFFER.cut + 10, EASE.out);
    items.push(
      <Place key="plan" x={800} y={lerp(560, 770, drop)} rot={lerp(-8, -1.5, drop)} s={lerp(1.25, 1, drop)}>
        <div style={{ opacity: Math.min(1, drop * 3) }}>
          <PlanCard
            title={tween(f, OFFER.cut + 4, OFFER.cut + 18, LIN)}
            free={settle(f, OFFER.free)}
            url={settle(f, OFFER.url)}
            under={tween(f, OFFER.under, OFFER.under + 16, EASE.inOut)}
            pay={tween(f, OFFER.pay, OFFER.payEnd, LIN)}
          />
        </div>
      </Place>,
    );
  }

  const flash = f >= ALARM.at && f < ALARM.at + 10 ? 0.42 * (1 - (f - ALARM.at) / 10) : f >= INVOICE.zap && f < INVOICE.zap + 6 ? 0.22 * (1 - (f - INVOICE.zap) / 6) : 0;
  const siren = planA && f >= ALARM.at ? (0.55 + 0.45 * Math.sin((f - ALARM.at) * 0.55)) * (f < ALARM.at + 40 ? 1 : 0.55) : 0;
  const warm = f >= IN.open ? 0.1 * tween(f, IN.open, IN.open + 30) : 0;

  return (
    <AbsoluteFill style={{ background: H.room }}>
      <World cam={cam} shake={shake(f)}>
        <Table />
        <Blueprint>{plan}</Blueprint>
        {items}
        <LightPool x={560 + Math.sin(f * 0.045) * 30} y={1100} r={2100} />
      </World>
      {flash > 0 ? <AbsoluteFill style={{ background: "#FF2A1E", opacity: flash, mixBlendMode: "screen" }} /> : null}
      {siren > 0 ? <AbsoluteFill style={{ background: "radial-gradient(ellipse 70% 60% at 50% 45%, rgba(255,30,20,0) 45%, rgba(255,30,20,0.55) 100%)", opacity: siren }} /> : null}
      {warm > 0 ? <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 40%, rgba(255,200,110,1) 0%, rgba(255,200,110,0) 60%)", opacity: warm }} /> : null}
      <Lamp f={f} dx={-(cam.x - 800) * 0.08} />
      <Vignette strength={0.42} />
      {f >= BRAND.logo ? <Wordmark f={f} at={BRAND.logo} x={760} y={150} width={250} variant="white" /> : null}
      {f < OFFER.cut ? <HeistCaptions f={f} lines={CAPTIONS} /> : null}
      <Grain f={f} opacity={0.15} />
    </AbsoluteFill>
  );
};

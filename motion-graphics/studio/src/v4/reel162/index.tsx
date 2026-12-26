import { Img, staticFile, useCurrentFrame } from "remotion";
import words from "../../../public/vo/162-english-shadow-puppets/words.json";
import {
  Branch,
  Castle,
  Cottage,
  CREAM,
  CutCard,
  drop,
  ease,
  Envelope,
  FarHills,
  FLOOR,
  FlyingLetter,
  Gatekeeper,
  Ground,
  Hammer,
  InboxGate,
  lampAt,
  Moon,
  PAINT_INK,
  PAINT_RED,
  PaintedBoard,
  PaperScreen,
  pop,
  Preload,
  Puff,
  ReplyCard,
  ShadowLayer,
  shake,
  STAGE,
  Sun,
  Surtitle,
  swing,
  TheatreStage,
} from "../kits/puppet-theatre-pro";
import { EASE, FONT, Grain, keys, tween, Vignette } from "../kits/premium";
import { ACT, BRAND, CAPTION_HIDE, CLEAR, COTTAGE, CTA, CURTAIN_OPEN, CURTAIN_SHUT, CUT_CASTLE, CUT_FINAL, FINAL, HERO, HOOK, LEAVE, LOCK, MARCH, NOD, PAN_TO_GATE, PAN_TO_NOD, SLAM, VO_AT } from "./timing";

const ACT_SWITCH = CURTAIN_SHUT + 20;
const CASTLE_X = 700;
const GATE_X = -500;
const KEEPER_X = -900;
const GATE_V = -1100;
const CASTLE2_V = 1000;
const CASTLE2_X = 1700;
const SLAM_HIT = SLAM.gate;
const DOMAINS = [
  { name: "willowrig.email", x: 300, y: 800, s: 0.7, side: "right" as const, size: 66, at: COTTAGE.separate },
  { name: "getwillowrig.io", x: 790, y: 1050, s: 0.9, side: "left" as const, size: 60, at: COTTAGE.separate + 12 },
  { name: "trywillowrig.com", x: 200, y: 1250, s: 1.15, side: "right" as const, size: 56, at: COTTAGE.separate + 24 },
];

const viewAt = (f: number) => {
  if (f < ACT_SWITCH) return keys(f, [[PAN_TO_GATE, 0], [PAN_TO_GATE + 36, GATE_V]]);
  if (f < CUT_CASTLE) return keys(f, [[PAN_TO_NOD, 0], [PAN_TO_NOD + 30, GATE_V]]);
  if (f < CUT_FINAL) return CASTLE2_V;
  return 0;
};

type Cam = { at: number; dur: number; s: number; x: number; y: number };
const CAMS: Cam[] = [
  { at: 0, dur: 1, s: 1.0, x: 540, y: 960 },
  { at: HERO.our, dur: 60, s: 1.03, x: 560, y: 945 },
  { at: HERO.main - 10, dur: 40, s: 1.06, x: 640, y: 905 },
  { at: MARCH.behind, dur: 40, s: 1.0, x: 540, y: 960 },
  { at: MARCH.all - 4, dur: 30, s: 1.03, x: 520, y: 945 },
  { at: PAN_TO_GATE, dur: 36, s: 1.0, x: 540, y: 960 },
  { at: SLAM.sees - 6, dur: 40, s: 1.045, x: 560, y: 935 },
  { at: SLAM_HIT + 10, dur: 30, s: 1.0, x: 540, y: 960 },
  { at: LOCK.locked - 8, dur: 36, s: 1.05, x: 640, y: 935 },
  { at: CURTAIN_SHUT, dur: 20, s: 1.0, x: 540, y: 960 },
  { at: COTTAGE.separate, dur: 70, s: 1.02, x: 545, y: 950 },
  { at: LEAVE.each, dur: 60, s: 1.0, x: 540, y: 960 },
  { at: NOD.the, dur: 40, s: 1.03, x: 470, y: 945 },
  { at: CUT_CASTLE, dur: 1, s: 1.0, x: 540, y: 960 },
  { at: CLEAR.invoices - 12, dur: 40, s: 1.05, x: 660, y: 920 },
  { at: CUT_FINAL, dur: 1, s: 1.0, x: 540, y: 960 },
  { at: FINAL.reply, dur: 40, s: 1.02, x: 540, y: 950 },
  { at: BRAND.mailinfra + 10, dur: 30, s: 1.0, x: 540, y: 960 },
  { at: CTA.start + 20, dur: 200, s: 1.02, x: 540, y: 950 },
];

const camAt = (f: number) => {
  let cur = { s: CAMS[0]!.s, x: CAMS[0]!.x, y: CAMS[0]!.y };
  for (const k of CAMS) {
    if (f < k.at) break;
    const p = EASE.inOut(Math.min(1, (f - k.at) / Math.max(1, k.dur)));
    cur = { s: cur.s + (k.s - cur.s) * p, x: cur.x + (k.x - cur.x) * p, y: cur.y + (k.y - cur.y) * p };
  }
  return cur;
};

const curtainAt = (f: number) => {
  if (f < CURTAIN_SHUT) return 0.55 + 0.45 * ease(f, 0, 30);
  if (f < CURTAIN_OPEN) return 1 - ease(f, CURTAIN_SHUT, CURTAIN_SHUT + 20);
  return ease(f, CURTAIN_OPEN, CURTAIN_OPEN + 30);
};

const heroX = (f: number) => {
  if (f < HERO.our + 6) return CASTLE_X;
  if (f < MARCH.behind + 2) return CASTLE_X + (380 - CASTLE_X) * ease(f, HERO.our + 6, HERO.our + 80);
  return Math.max(-440, 380 - 6.5 * (f - MARCH.behind - 2));
};

const ROWS = [
  { s: 0.46, y: FLOOR - 120, gap: 44, n: 13, base: -300, speed: 4.3, every: 8 },
  { s: 0.6, y: FLOOR - 60, gap: 56, n: 10, base: -330, speed: 4.6, every: 10 },
  { s: 0.78, y: FLOOR, gap: 72, n: 7, base: -360, speed: 5, every: 14 },
];

const brother = (f: number, r: number, i: number) => {
  const row = ROWS[r]!;
  const t0 = MARCH.behind + 4 + i * row.every + r * 3;
  const surge = f > MARCH.all ? (f - MARCH.all) * 1.6 : 0;
  const walked = row.speed * (f - t0) + surge + 820 * ease(f, PAN_TO_GATE - 4, PAN_TO_GATE + 40);
  const target = -400 + i * row.gap + r * 24;
  const x = Math.max(target, CASTLE_X - walked);
  const moving = x > target + 1;
  return { x, moving, t0 };
};

const Crowd: React.FC<{ f: number; v: number; rows: number[] }> = ({ f, v, rows }) => {
  if (f < MARCH.behind + 4 || f > SLAM_HIT + 60) return null;
  const hit = f - SLAM_HIT;
  return (
    <>
      {rows.map((r) =>
        Array.from({ length: ROWS[r]!.n }, (_, i) => {
          const row = ROWS[r]!;
          const b = brother(f, r, i);
          if (f < b.t0) return null;
          let x = b.x - v;
          let y = row.y + (((i * 37) % 5) - 2) * 15 * row.s;
          let tilt = 0;
          if (hit > 0) {
            const k = Math.min(1, hit / 10);
            x += (90 + i * 9) * k;
            tilt = -(30 + ((i * 37) % 50)) * Math.min(1, hit / 16);
            y += Math.max(0, hit - 8) ** 2 * (0.7 + (i % 3) * 0.2) - Math.min(hit, 8) * 4;
          }
          const jostle = !b.moving && hit < 0 ? Math.sin(f * 0.5 + i * 1.7) * 4 : 0;
          if (x < STAGE.x0 - 120 || x > STAGE.x1 + 120) return null;
          return <Envelope key={`${r}-${i}`} x={x + jostle} y={y} s={row.s * (1 + (((i * 13) % 3) - 1) * 0.13)} flip f={f} seed={i + r * 13} phase={(f - b.t0) * 0.62 + i} walking={b.moving ? 1 : 0.15} tilt={tilt} face={hit > -36 ? "shock" : "happy"} arm={b.moving ? 30 + Math.sin(f * 0.6 + i) * 25 : 60} rods={r === 2} />;
        }),
      )}
    </>
  );
};

const counter = (f: number) => {
  const p = tween(f, MARCH.five - 4, MARCH.brothers + 4, EASE.out);
  return String(Math.round((p * 500) / 10) * 10);
};

const ActOne: React.FC<{ f: number; v: number }> = ({ f, v }) => {
  const hx = heroX(f) - v;
  const heroWalking = (f >= HERO.our + 6 && f < HERO.our + 80) || (f >= MARCH.behind + 2 && heroX(f) > -399);
  const pointBack = f >= HERO.main - 6 && f < MARCH.behind;
  const hit = f - SLAM_HIT;
  const keyTurn = keys(f, [[SLAM.slams, 0], [SLAM.slams + 12, 90]], EASE.inOut);
  const dropP = f < SLAM.slams + 12 ? 0 : Math.min(1, ((f - SLAM.slams - 12) / (SLAM_HIT - SLAM.slams - 12)) ** 2);
  const raise = ease(f, SLAM.sees - 4, SLAM.sees + 10);
  const lockP = f >= LOCK.castle;
  const inv = [
    { at: LOCK.castle + 10, target: GATE_X + 440, s: 0.72 },
    { at: LOCK.castle + 5, target: GATE_X + 310, s: 0.8 },
    { at: LOCK.castle - 8, target: GATE_X + 140, s: 1.12, label: "Invoice" },
  ];
  return (
    <>
      {v > -700 ? <Castle id="a" x={CASTLE_X - v} s={0.95} f={f} banner="willowrig.co" bannerSize={66} /> : null}
      {v < -300 ? (
        <>
          <InboxGate id="g1" x={GATE_X - v} s={1} f={f} drop={dropP} light={0} />
          <Gatekeeper x={KEEPER_X - v} s={0.86} f={f} raise={raise * (1 - ease(f, LOCK.now, LOCK.now + 20))} keyTurn={keyTurn} keyArm={40} nod={hit > 0 && hit < 20 ? -4 : 0} />
          <Puff x={GATE_X - v - 70} y={FLOOR - 6} t={hit / 26} s={1.2} />
          <Puff x={GATE_X - v + 80} y={FLOOR - 6} t={(hit - 2) / 26} s={1.1} />
        </>
      ) : null}
      <g filter="url(#soft2)" opacity={0.62}>
        <Crowd f={f} v={v} rows={[0]} />
      </g>
      <g opacity={0.85}>
        <Crowd f={f} v={v} rows={[1]} />
      </g>
      {f < SLAM_HIT + 50 ? (
        <Envelope
          x={hx + (hit > 0 ? Math.min(1, hit / 10) * 120 : 0)}
          y={FLOOR + (hit > 8 ? (hit - 8) ** 2 * 0.8 : 0)}
          s={1.2}
          flip={!pointBack}
          f={f}
          cape
          cap
          seed={3}
          phase={f * 0.5}
          walking={heroWalking ? 1 : 0}
          arm={pointBack ? 150 : heroWalking ? 40 + Math.sin(f * 0.5) * 20 : 70}
          tilt={hit > 0 ? -40 * Math.min(1, hit / 14) : 0}
          face={hit > -30 ? "shock" : "happy"}
        />
      ) : null}
      <Crowd f={f} v={v} rows={[2]} />
      {lockP
        ? inv.map((e, i) => {
            const x = Math.max(e.target, GATE_X + 640 - 9 * (f - e.at));
            const moving = x > e.target + 1;
            const bump = f >= LOCK.locked && f < LOCK.locked + 14 ? Math.sin(((f - LOCK.locked) / 14) * Math.PI) * 18 : 0;
            const slump = f > LOCK.invoices ? ease(f, LOCK.invoices, LOCK.invoices + 14) : 0;
            return <Envelope key={i} x={x - v + bump} s={e.s} flip f={f} seed={i + 7} phase={(f - e.at) * 0.55} walking={moving ? 1 : 0} label={e.label} face={f > LOCK.locked ? "sad" : "happy"} arm={moving ? 40 : 60 + slump * 40} tilt={slump * (i === 0 ? 6 : -5)} />;
          })
        : null}
      <CutCard x={300} y={640} w={420} h={230} lines={[counter(f)]} size={150} rise={f < PAN_TO_GATE ? pop(f, MARCH.five - 8) : 1 - ease(f, PAN_TO_GATE, PAN_TO_GATE + 14)} rot={swing(f, MARCH.five, 3, 0.3, 0.06)} />
      <CutCard x={GATE_X - v - 60} y={486} w={470} h={160} lines={["locked out"]} size={74} rise={f < ACT.act - 6 ? pop(f, LOCK.locked + 2) : 1 - ease(f, ACT.act - 6, ACT.act)} rot={-4 + swing(f, LOCK.locked + 2, 4, 0.3, 0.06)} />
    </>
  );
};

const messengers = (c: number) => {
  const list = [LEAVE.each + c * 10, LEAVE.few + c * 8, LEAVE.few + 12 + c * 8, LEAVE.few2 + c * 7, LEAVE.few2 + 10 + c * 7, LEAVE.few2 + 20 + c * 7];
  return list;
};

const SetCottages: React.FC<{ f: number; v: number }> = ({ f, v }) => (
  <>
    {DOMAINS.map((d, c) => {
      const rise = pop(f, CURTAIN_OPEN - 10 + c * 6);
      return <Cottage key={`s${d.name}`} id={`cs${c}`} part="sign" x={d.x - v} y={d.y + (1 - rise) * 500} s={d.s} f={f} sign={d.name} signSize={d.size} signSide={d.side} signIn={ease(f, d.at - 10, d.at)} signAt={d.at} />;
    })}
  </>
);

const SetCottageBodies: React.FC<{ f: number; v: number }> = ({ f, v }) => (
  <>
    {DOMAINS.map((d, c) => {
      const rise = pop(f, CURTAIN_OPEN - 10 + c * 6);
      const doors = messengers(c).reduce((m, t) => Math.max(m, f >= t - 4 && f < t + 18 ? Math.sin(((f - t + 4) / 22) * Math.PI) : 0), 0);
      return (
        <g key={d.name}>
          <Cottage id={`c${c}`} part="body" x={d.x - v} y={d.y + (1 - rise) * 500} s={d.s} f={f} sign={d.name} signSize={d.size} signSide={d.side} signIn={ease(f, d.at - 10, d.at)} signAt={d.at} door={doors} />
          {messengers(c).map((t, k) => {
            if (f < t) return null;
            const x = d.x - 40 * d.s - (f - t) * 3 - v;
            if (x < STAGE.x0 - 80) return null;
            return <Envelope key={k} x={x} y={d.y} s={d.s * 0.5} flip f={f} seed={k + c * 5} phase={(f - t) * 0.42} walking={0.75} arm={50} face="happy" />;
          })}
        </g>
      );
    })}
  </>
);

const sunArc = (f: number, a: number, b: number) => {
  const t = tween(f, a, b, (x) => x);
  return { x: 150 + 780 * t, y: 640 - Math.sin(t * Math.PI) * 210, on: f >= a - 2 && f <= b + 2 };
};

const SkyDays: React.FC<{ f: number }> = ({ f }) => {
  const s1 = sunArc(f, LEAVE.few - 8, LEAVE.few2 - 6);
  const m = sunArc(f, LEAVE.few2 - 10, LEAVE.few2 + 22);
  const s2 = sunArc(f, LEAVE.few2 + 18, PAN_TO_NOD + 10);
  return (
    <>
      {s1.on ? <Sun x={s1.x} y={s1.y} f={f} r={44} /> : null}
      {m.on ? <Moon x={m.x} y={m.y} r={44} /> : null}
      {s2.on ? <Sun x={s2.x} y={s2.y} f={f} r={44} /> : null}
    </>
  );
};

const NodScene: React.FC<{ f: number; v: number }> = ({ f, v }) => {
  const xs = [0, 1, 2, 3].map((k) => GATE_X + 110 + k * 120 - 4.2 * (f - (NOD.the - 26)));
  const nod = xs.reduce((m, x) => {
    const d = Math.abs(x - (GATE_X + 20));
    return Math.max(m, d < 50 ? (1 - d / 50) * 16 : 0);
  }, 0);
  return (
    <>
      <InboxGate id="g2" x={GATE_X - v} s={1} f={f} drop={0} light={0.9} />
      <Gatekeeper x={KEEPER_X - v} s={0.86} f={f} nod={nod} keyArm={30} keyTurn={0} raise={0} mood="calm" />
      {xs.map((x, k) => {
        const fade = Math.max(0, Math.min(1, (x - (GATE_X - 60)) / 80));
        if (fade <= 0) return null;
        return <Envelope key={k} x={x - v} s={0.52} flip f={f} seed={k + 30} phase={f * 0.45 + k} walking={0.8} arm={50} opacity={Math.min(1, fade)} />;
      })}
    </>
  );
};

const CastleClear: React.FC<{ f: number; v: number }> = ({ f, v }) => {
  const t0 = CLEAR.clear - 20;
  const x = CASTLE2_X - v - Math.max(0, f - t0) * 3.2;
  return (
    <>
      <Castle id="b" x={CASTLE2_X - v} s={0.95} f={f} banner="willowrig.co" bannerSize={66} sign={ease(f, CLEAR.invoices - 8, CLEAR.invoices + 2)} signAt={CLEAR.invoices + 2} />
      {f >= t0 ? <Envelope x={x} s={0.8} flip f={f} seed={41} phase={(f - t0) * 0.45} walking={1} label="Invoice" arm={50} /> : null}
    </>
  );
};

const FinalScene: React.FC<{ f: number }> = ({ f }) => {
  const built = [BRAND.builds, BRAND.cottages, BRAND.you - 8];
  const xs = [470, 700, 930];
  const letterT = tween(f, FINAL.letter - 16, FINAL.back, EASE.inOut);
  const hand = { x: 486, y: 846 };
  const p0 = { x: 210, y: 880 };
  const p1 = { x: 240, y: 300 };
  const u = 1 - letterT;
  const lx = u * u * p0.x + 2 * u * letterT * p1.x + letterT * letterT * hand.x;
  const ly = u * u * p0.y + 2 * u * letterT * p1.y + letterT * letterT * hand.y;
  const opened = tween(f, FINAL.reply - 6, FINAL.reply, EASE.inOut);
  const cardIn = f >= FINAL.reply - 2 ? drop(f, FINAL.reply - 2) : 0;
  const cardOut = ease(f, BRAND.mailinfra - 2, BRAND.mailinfra + 14);
  const cardS = (0.15 + 0.85 * Math.min(1, cardIn)) * (1 - cardOut * 0.85);
  const cx = hand.x + (540 - hand.x) * Math.min(1, cardIn) * (1 - cardOut);
  const cy = hand.y + (850 - hand.y) * Math.min(1, cardIn) * (1 - cardOut);
  const hammerAt = built.find((t) => f >= t - 10 && f < t + 10);
  return (
    <>
      <InboxGate id="g3" x={210} y={1010} s={0.6} f={f} drop={0} light={1} bannerSize={100} />
      {xs.map((x, i) => {
        const rise = f >= built[i]! - 4 ? pop(f, built[i]! - 4) : 0;
        if (rise <= 0) return null;
        const sq = Math.max(0, swing(f, built[i]! + 2, 1, 0.5, 0.15));
        return <Cottage key={i} id={`d${i}`} x={x} y={1010 + (1 - Math.min(1, rise)) * 460} s={0.62} f={f} squash={sq} />;
      })}
      {hammerAt !== undefined ? <Hammer x={xs[built.indexOf(hammerAt)]! + 70} y={760} rot={keys(f, [[hammerAt - 10, -40], [hammerAt, 20], [hammerAt + 10, -30]], EASE.inOut)} /> : null}
      {built.map((t, i) => (
        <Puff key={i} x={xs[i]!} y={1006} t={(f - t) / 24} s={0.9} />
      ))}
      {f >= BRAND.you
        ? [0, 1, 2].map((k) => {
            const t = BRAND.you + k * 44;
            if (f < t) return null;
            const x = 1060 - (f - t) * 2.6;
            if (x < STAGE.x0 - 80) return null;
            return <Envelope key={`w${k}`} x={x} y={FLOOR} s={0.5} flip f={f} seed={50 + k} phase={(f - t) * 0.45} walking={0.8} arm={60} />;
          })
        : null}
      <Envelope x={640} s={1.12} flip f={f} cape cap seed={3} phase={0} walking={0} arm={f >= FINAL.letter - 20 ? 140 : 70} face="happy" hold={null} />
      {f >= FINAL.letter - 14 && cardIn < 0.3 ? <FlyingLetter x={lx} y={ly} s={0.4 + 0.7 * Math.min(1, letterT * 1.6)} rot={-8 + letterT * 10} flap={f < FINAL.back ? (Math.sin(f * 0.9) + 1) / 2 : 0} open={opened} /> : null}
      {cardIn > 0 && cardS > 0.2 ? <ReplyCard x={cx} y={cy} s={cardS} name="Clara Bennett" subject="Re: quick question about onboarding" lines={["Good timing.", "Free for a call", "Thursday?"]} /> : null}
    </>
  );
};

const TitleBoard: React.FC<{ f: number }> = ({ f }) => {
  const down = 1 - ease(f, HERO.our - 10, HERO.our + 10);
  return (
    <PaintedBoard f={f} x={120} y={416} w={840} h={476} down={down} swayAt={-10}>
      <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", textAlign: "center" }}>
        <div style={{ fontFamily: FONT.display, fontWeight: 650, fontSize: 46, letterSpacing: "0.14em", textTransform: "uppercase", color: PAINT_RED }}>Tonight's play</div>
        <div style={{ fontFamily: FONT.serif, fontStyle: "italic", fontSize: 84, lineHeight: 1, color: PAINT_INK, marginTop: 14 }}>The tale of the</div>
        <div style={{ fontFamily: FONT.serif, fontSize: 138, lineHeight: 0.95, letterSpacing: "-0.01em", color: PAINT_INK }}>Cold Email</div>
      </div>
    </PaintedBoard>
  );
};

const wipe = (f: number, at: number, dur = 12) => {
  const p = tween(f, at, at + dur, EASE.out);
  return { clipPath: `inset(-10% ${100 - p * 100}% -10% -2%)` };
};

const ActBoard: React.FC<{ f: number }> = ({ f }) => {
  const down = f < CURTAIN_OPEN - 6 ? (f >= CURTAIN_SHUT + 10 ? drop(f, CURTAIN_SHUT + 10) : 0) : 1 - ease(f, CURTAIN_OPEN - 6, CURTAIN_OPEN + 14);
  return (
    <PaintedBoard f={f} x={150} y={560} w={780} h={520} down={down} swayAt={CURTAIN_SHUT + 22}>
      <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
        <div style={{ fontFamily: FONT.serif, fontSize: 236, lineHeight: 0.9, color: PAINT_INK, letterSpacing: "-0.01em" }}>Act II</div>
        <svg width={420} height={30} style={{ marginTop: 6 }}>
          <path d="M10 15 Q105 0 210 15 Q315 30 410 15" stroke={PAINT_RED} strokeWidth={5} fill="none" />
          <circle cx={210} cy={15} r={7} fill={PAINT_RED} />
        </svg>
        <div style={{ fontFamily: FONT.serif, fontStyle: "italic", fontSize: 100, lineHeight: 1.1, color: PAINT_RED, ...wipe(f, ACT.wiser - 4, 16) }}>A wiser path</div>
      </div>
    </PaintedBoard>
  );
};

const BrandPlank: React.FC<{ f: number }> = ({ f }) => {
  const down = f < CTA.start - 14 ? (f >= BRAND.mailinfra + 6 ? drop(f, BRAND.mailinfra + 6) : 0) : 1 - ease(f, CTA.start - 14, CTA.start - 2);
  return (
    <PaintedBoard f={f} x={290} y={420} w={500} h={150} down={down} swayAt={BRAND.mailinfra + 14}>
      <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <Img src={staticFile("logos/mailinfra-logo-color.svg")} style={{ width: 300 }} />
      </div>
    </PaintedBoard>
  );
};

const CtaSign: React.FC<{ f: number }> = ({ f }) => {
  const down = f >= CTA.start - 8 ? drop(f, CTA.start - 8) : 0;
  return (
    <PaintedBoard f={f} x={80} y={380} w={920} h={620} down={down} swayAt={CTA.start + 4}>
      <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 6 }}>
        <Img src={staticFile("logos/mailinfra-logo-color.svg")} style={{ width: 340, marginBottom: 8 }} />
        <div style={{ fontFamily: FONT.display, fontWeight: 720, fontSize: 168, lineHeight: 1, letterSpacing: "-0.05em", color: PAINT_INK, ...wipe(f, CTA.start - 2, 10) }}>Start free</div>
        <div style={{ marginTop: 14, padding: "8px 40px 14px", background: PAINT_RED, borderRadius: 10, boxShadow: "inset 0 -5px 0 rgba(0,0,0,0.2)", fontFamily: FONT.display, fontWeight: 700, fontSize: 86, letterSpacing: "-0.035em", color: CREAM, ...wipe(f, CTA.url - 4, 12) }}>mailinfra.co</div>
        <div style={{ marginTop: 10, fontFamily: FONT.serif, fontStyle: "italic", fontSize: 98, lineHeight: 1.05, color: PAINT_INK, ...wipe(f, CTA.pay - 3, 18) }}>Pay once it works</div>
      </div>
    </PaintedBoard>
  );
};

export const TaleOfTheColdEmail: React.FC = () => {
  const f = useCurrentFrame();
  const v = viewAt(f);
  const act = f < ACT_SWITCH ? 1 : 2;
  const cam = camAt(f);
  const jolt = shake(f, SLAM_HIT, 9, 18);
  const night = act === 2 ? Math.max(0, Math.sin(Math.max(0, Math.min(1, (f - (LEAVE.few2 - 12)) / 36)) * Math.PI)) * 0.34 : 0;
  const lamp = lampAt(f);
  const inFinal = f >= CUT_FINAL;
  const castleScene = act === 2 && f >= CUT_CASTLE && f < CUT_FINAL;
  const gateFar = act === 1 ? v > -300 : !castleScene && !inFinal && v > -300;

  const screen = (
    <PaperScreen f={f} lamp={lamp} dim={night}>
      <ShadowLayer>
        <defs>
          <filter id="soft3" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="3" />
          </filter>
          <filter id="soft2" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="1.6" />
          </filter>
          <filter id="soft6" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="6" />
          </filter>
        </defs>
        <g filter="url(#soft3)" opacity={0.3}>
          <FarHills v={v} y={castleScene ? 1000 : 960} castle={act === 2 && !castleScene && !inFinal ? 880 - v * 0.35 : gateFar ? undefined : 1200 - v * 0.35} />
        </g>
        {act === 1 ? <ActOne f={f} v={v} /> : null}
        {act === 2 && !castleScene && !inFinal ? (
          <>
            <SkyDays f={f} />
            {v > -900 ? (
              <>
                <SetCottageBodies f={f} v={v} />
                <SetCottages f={f} v={v} />
              </>
            ) : null}
            {v < -300 ? <NodScene f={f} v={v} /> : null}
          </>
        ) : null}
        {castleScene ? <CastleClear f={f} v={v} /> : null}
        {inFinal ? <FinalScene f={f} /> : null}
        <Ground v={v} />
        <g filter="url(#soft6)" opacity={0.9}>
          <Branch x={STAGE.x1 + 30} y={STAGE.y0 + 40} s={1.1} flip f={f} />
        </g>
      </ShadowLayer>
    </PaperScreen>
  );

  const front = (
    <>
      <TitleBoard f={f} />
      <ActBoard f={f} />
      <BrandPlank f={f} />
      <CtaSign f={f} />
    </>
  );

  return (
    <>
      <Preload />
      <TheatreStage f={f} curtain={curtainAt(f)} cam={cam} jolt={jolt} screen={screen} front={front} caption={<Surtitle f={f} words={words} voAt={VO_AT} hide={CAPTION_HIDE} />} />
      <Vignette strength={0.3} color="20,6,0" />
      <Grain f={f} opacity={0.12} />
    </>
  );
};

export const SHOTS = [
  { id: "curtain", from: 0, to: HERO.our - 1, what: "A carved wooden puppet theatre seen from the audience: red velvet curtains part on a warm amber paper screen with a lamp hot spot; a painted board on ropes reads Tonight's play, The tale of the Cold Email, in front of the castle silhouette and the caped envelope hero." },
  { id: "hero", from: HERO.our, to: MARCH.behind - 1, what: "The board lifts away; the caped envelope hero walks out of the castle gate under the cut-out banner willowrig.co, then turns and points back at the banner on main domain while the camera pushes in." },
  { id: "march", from: MARCH.behind, to: PAN_TO_GATE - 1, what: "Envelope brothers pour out of the castle gate in three depth rows (far ones soft and small, near ones crisp) and march left; a rod-held cut-out card counts up to five hundred and the crowd surges on All at once." },
  { id: "gatekeeper", from: PAN_TO_GATE, to: SLAM.slams - 1, what: "The scenery slides left to the Inbox gatehouse with its cut-out Inbox banner; the tall gatekeeper puppet with a big key raises his hand at the crowd jostling at the arch." },
  { id: "slam", from: SLAM.slams, to: LOCK.now - 1, what: "He turns the key in the tower and the portcullis drops on gate; a gentle screen shake, dust puffs, and the crowd and hero tumble back and fall away." },
  { id: "locked-out", from: LOCK.now, to: ACT.act - 1, what: "The castle's own messengers walk in, led by an envelope with Invoice cut into it, bump the closed portcullis and slump; a rod-held card locked out pops up beside them." },
  { id: "act-two", from: ACT.act, to: CURTAIN_OPEN - 1, what: "The curtains swing shut and a painted board drops on ropes: Act II, then A wiser path paints in." },
  { id: "cottages", from: CURTAIN_OPEN, to: LEAVE.each - 1, what: "The curtains open on three small cottages at three depths with smoking chimneys; on Separate domains their hanging signs swing in: willowrig.email, getwillowrig.io, trywillowrig.com." },
  { id: "days", from: LEAVE.each, to: PAN_TO_NOD - 1, what: "Small messengers tiptoe out of each cottage door one at a time and walk off left; a rod-held sun arcs over for today, a crescent moon for the night with the lamp dimmed, and the sun again for tomorrow as a few more leave." },
  { id: "nod", from: PAN_TO_NOD, to: CUT_CASTLE - 1, what: "The scenery slides to the Inbox gate, now open with warm light pouring through the arch; the messengers walk in single file and the gatekeeper nods each one through." },
  { id: "invoices-only", from: CUT_CASTLE, to: CUT_FINAL - 1, what: "Back at the castle the gate is clear; an Invoice envelope walks out calmly and a small sign invoices only drops on chains under the willowrig.co banner and swings as the camera pushes in." },
  { id: "reply", from: CUT_FINAL, to: BRAND.mailinfra - 1, what: "The final scene: the caped hero waits front stage with the open, glowing Inbox gatehouse in the distance; a winged letter flies out of its arch in a high arc and lands in his raised hand, its flap opens and a large silhouette reply card unfolds: Clara Bennett, Re: quick question about onboarding, Good timing. Free for a call Thursday?" },
  { id: "brand", from: BRAND.mailinfra, to: CTA.start - 1, what: "The card folds back into the letter, a small painted Mailinfra plank drops on ropes, and three cottages rise into the back row one by one as a rod-held hammer taps each, with dust puffs." },
  { id: "cta", from: CTA.start, to: 1739, what: "A large painted sign lowers on ropes and paints in at hero size: the Mailinfra logo, Start free, mailinfra.co on a red band, Pay once it works; the hero stays below as small messengers keep walking past while the curtains frame the stage." },
];

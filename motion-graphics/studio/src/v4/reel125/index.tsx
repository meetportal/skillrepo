import { useEffect, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, random, staticFile, useCurrentFrame } from "remotion";
import { fontsReady } from "../../lib/fonts";
import { type Body, breathe, type Cam, type Clip, frameOn, type Marble, type MarbleStyle, playClip, turn, type V3 } from "../kits/marble-pro";
import { EASE, FONT, Grain, keys, tween, Vignette } from "../kits/premium";
import { CAPTIONS, type Caption } from "./captions";
import { EDGE_Z, JAR_X } from "./shape";
import { ENVELOPE, jarTag, loadLogo, NOTE, OFFER_ROWS, OFFER_SHEET, screenAt, SPAM_SIGN } from "./sheets";
import sim from "./sim.json";
import { type Beam, type Lab, LabStage, MACHINE, type Side } from "./stage";
import { ALL, ARRIVE, BACK, BORING, DAWN, DAYS, DOUBT, DURATION, FAST, FEW, FILTER, GATE, NIGHT, OFFER, PATIENT, REDDEN, SLAM, SPAM, SWEEP, TRUSTED, WARM } from "./timing";

const loud = playClip(sim.all as Clip);
const calm = playClip(sim.calm as Clip);
const dawn = playClip(sim.dawn as Clip);

const YELLOW: MarbleStyle[] = [
  { kind: "swirl", glass: [1, 0.80, 0.22], core: [0.96, 0.47, 0.006], accent: [1, 0.90, 0.66], body: 1 },
  { kind: "swirl", glass: [1, 0.80, 0.22], core: [0.98, 0.56, 0.012], accent: [0.90, 0.24, 0.004], body: 1 },
  { kind: "swirl", glass: [1, 0.94, 0.80], core: [0.90, 0.86, 0.76], accent: [0.98, 0.50, 0.01], body: 1 },
  { kind: "swirl", glass: [1, 0.72, 0.16], core: [0.86, 0.33, 0.003], accent: [1, 0.72, 0.18], body: 1 },
];
const CLEAR: MarbleStyle = { kind: "slip", glass: [0.95, 0.97, 0.98], core: [1, 0.72, 0.2], accent: [1, 1, 1], body: 1 };
const STAMP = { arc: 1.3, sheet: ENVELOPE };
const PICK = [0, 0, 0, 1, 1, 2, 3];

const dress = (bodies: Body[], seed: string): Marble[] =>
  bodies.flatMap((b, i) => (b.on && b.at[1] > -3 && b.at[1] < 7.2 ? [{ at: b.at, q: b.q, r: b.r, style: YELLOW[PICK[Math.floor(random(`${seed}p${i}`) * PICK.length)]!]!, seed: random(`${seed}s${i}`), label: STAMP }] : []));

const GATE_Y = 3.2;
const crossings = (() => {
  const from = GATE - 40;
  const out: number[] = [];
  let before = loud(from / 30);
  for (let f = from + 0.5; f <= DOUBT + 4; f += 0.5) {
    const now = loud(f / 30);
    now.forEach((b, i) => {
      if (b.on && before[i]!.on && before[i]!.at[1] > GATE_Y && b.at[1] <= GATE_Y) out.push(f);
    });
    before = now;
  }
  return out;
})();
const TRACE = {
  left: (f: number) => {
    const rate = crossings.reduce((m, c) => (c <= f ? m + Math.exp(-(f - c) / 5) * Math.min(1, (f - c) / 2 + 0.3) : m), 0);
    const u = Math.max(0, Math.min(1, (f - GATE + 14) / (DOUBT - GATE + 14)));
    return 0.04 + 0.84 * u ** 2.6 + rate * 0.03 * (1 - u * 0.4);
  },
  right: (f: number) => 0.05 + 0.20 * tween(f, GATE - 10, DOUBT + 10, EASE.inOut) + Math.sin(f * 0.21) * 0.006,
};

const TAGS: Lab["labels"] = [jarTag("All", "today"), jarTag("A few", "a day")];

const hand = (c: Cam, f: number, amp = 1): Cam => {
  const x = breathe(f, "lx", 0.02 * amp, 0.019);
  const y = breathe(f, "ly", 0.012 * amp, 0.016);
  return { ...c, eye: [c.eye[0] + x, c.eye[1] + y, c.eye[2]], cx: c.cx + (x * c.f) / c.focus, cy: c.cy - (y * c.f) / c.focus };
};
const shake = (f: number, at: number, amp: number, c: Cam): Cam => {
  const k = f - at;
  if (k <= 0 || k > 26) return c;
  const a = amp * Math.exp(-k / 5);
  return { ...c, cx: c.cx + Math.sin(k * 1.9) * a * 0.6, cy: c.cy + Math.sin(k * 2.3) * a };
};

const camAt = (f: number): Cam => {
  if (f < ALL) return hand(frameOn({ x: 0, eye: 2.7, ppu: 252 + f * 0.09, dist: 10, y: 0, at: 1176 }), f);
  if (f < FEW) return hand(frameOn({ x: -0.13, eye: 2.7, ppu: 272 + (f - ALL) * 0.10, dist: 10, y: 0, at: 1176 }), f);
  if (f < FILTER) return hand(frameOn({ x: 0.03, eye: 2.7, ppu: 268 + (f - FEW) * 0.10, dist: 10, y: 0, at: 1176 }), f);
  if (f < GATE) return hand(frameOn({ x: 0, eye: 2.6, ppu: 246 + (f - FILTER) * 0.05, dist: 10, y: 0, at: 1190 }), f);
  if (f < DOUBT) return hand(frameOn({ x: 0, eye: 2.9, ppu: 272 + (f - GATE) * 0.05, dist: 10.6, y: GATE_Y, at: 918 }), f, 0.6);
  if (f < BORING) return shake(f, SLAM, 20, hand(frameOn({ x: 0, eye: 1.2, ppu: 224 + tween(f, SLAM + 10, BORING, EASE.inOut) * 6, dist: 10, y: 0, at: 954 }), f, 0.6));
  if (f < WARM) return hand(frameOn({ x: 0.02, eye: 2.0, ppu: 258 + (f - BORING) * 0.05, dist: 10, y: 0, at: 1084 }), f, 0.4);
  if (f < DAWN) return hand(frameOn({ x: 0, eye: 2.9, ppu: 274 + (f - WARM) * 0.06, dist: 10.6, y: GATE_Y, at: 918 }), f, 0.6);
  if (f < ARRIVE) return hand(frameOn({ x: 0.03, eye: 2.4, ppu: 256 + (f - DAWN) * 0.12, dist: 10, y: 0, at: 1160 }), f);
  if (f < PATIENT) return hand(frameOn({ x: 0.96, eye: 0.62, z: 1.05, ppu: 806 + (f - ARRIVE) * 0.4, dist: 5.4, y: 0.43, at: 770, blur: 0.036 }), f, 0.3);
  if (f < OFFER.cut) return hand(frameOn({ x: 0, eye: 2.9, ppu: 274 + (f - PATIENT) * 0.06, dist: 10.6, y: GATE_Y, at: 918 }), f, 0.6);
  return hand(frameOn({ x: 1.72, eye: 1.0, z: EDGE_Z, ppu: 298 + tween(f, OFFER.cut, DURATION, EASE.out) * 6, dist: 9, y: 0, at: 610 }), f, 0.5);
};

const dark = (f: number) => {
  const off = (at: number, len: number) => (f >= at && f < at + len ? 1 : 0);
  return Math.max(off(NIGHT, 6), ...DAYS.map((d) => off(d - 2, 4)));
};

const OPEN = 1.74;
const sunrise = (f: number) => tween(f, DAWN + 1, DAWN + 30, EASE.inOut);
const lidAt = (f: number) => keys(f, [[SLAM - 11, OPEN], [SLAM - 6, OPEN + 0.12], [SLAM, 0]], EASE.in) + (f > SLAM ? 0.16 * Math.abs(Math.sin((f - SLAM) * 0.62)) * Math.exp(-(f - SLAM) / 3.2) : 0);

const grey = (k: number): V3 => [k, k, k];
const sidesAt = (f: number): [Side, Side] => {
  const night = dark(f);
  if (f >= DAWN) {
    const up = 0.10 + 0.90 * sunrise(f);
    const lit = (v: V3) => v.map((c) => c * up) as V3;
    return [{ key: lit([0.16, 0.05, 0.03]), mood: lit([0.55, 0.26, 0.2]), lid: 0 }, { key: lit([1.12, 0.74, 0.44]), mood: lit([1.15, 0.92, 0.76]), lid: OPEN }];
  }
  const left = f >= ALL && f < FEW ? 1.1 : f >= FEW && f < FILTER ? 0.42 : 1;
  const right = f >= ALL && f < FEW ? 0.5 : f >= DOUBT && f < BORING ? 0.6 : 1;
  const red = tween(f, REDDEN, REDDEN + 8, EASE.inOut);
  const ember = f >= BORING ? 0.3 : 1;
  const wild = f >= REDDEN && f < REDDEN + 10 && Math.floor(f) % 4 < 2 ? 0.45 : 1;
  const on = 1 - 0.95 * night;
  const calmMood = 1 - 0.75 * night;
  return [
    { key: [left * on * (1 + 0.35 * red) * ember * wild, left * on * (1 - 0.91 * red) * ember * wild, left * on * (1 - 0.97 * red) * ember * wild], mood: [(0.5 + 0.5 * left) * calmMood * (1 + 0.3 * red) * (0.3 + 0.7 * ember), (0.5 + 0.5 * left) * calmMood * (1 - 0.78 * red) * (0.3 + 0.7 * ember), (0.5 + 0.5 * left) * calmMood * (1 - 0.82 * red) * (0.3 + 0.7 * ember)], lid: lidAt(f) },
    { key: grey(right * on), mood: grey((0.5 + 0.5 * right) * calmMood), lid: OPEN },
  ];
};

const beamAt = (f: number): Beam | undefined => {
  if (f < SWEEP.start || f >= DOUBT + 8) return undefined;
  if (f < GATE) {
    const l = Math.hypot(1, 0.55);
    const x = keys(f, [[SWEEP.start, -2.5], [SWEEP.turn, 2.3], [SWEEP.end, -2.4]]);
    return { n: [1 / l, 0, 0.55 / l], d: x / l, width: 0.02, power: 1, half: 0, at: [x, 1.75, 0], u: [-0.55 * 1.5, 0, 1.5], v: [0, 1.75, 0] };
  }
  const lock = tween(f, FAST - 14, FAST, EASE.inOut);
  return { n: [0, 1, 0], d: GATE_Y, width: 0.026, power: f < DOUBT ? 1 + 0.5 * lock : 0, half: lock * 0.85, at: [0, GATE_Y, 0], u: [1.95, 0, 0], v: [0, 0, 0.85] };
};

const REPLY_R = 0.43;
const reply = (f: number): Marble => {
  const stop = BACK + 6;
  const u = Math.max(0, Math.min(1, (f - DAWN - 8) / (stop - DAWN - 8)));
  const far = 2.6 * (1 - u) ** 2;
  const rock = f > stop - 12 ? Math.sin((f - stop + 12) * 0.24) * 0.05 * Math.exp(-(f - stop + 12) / 16) : 0;
  const offer = f >= OFFER.cut;
  return { at: offer ? [2.66, REPLY_R, 0.86] : [0.96 + far + rock * REPLY_R, REPLY_R, 1.05], r: REPLY_R, q: offer ? turn([0, 1, 0], -0.08) : turn([0, 0, 1], -far / REPLY_R - rock), style: CLEAR, label: NOTE, seed: 0.3 };
};

const marblesAt = (f: number): Marble[] => {
  const left = f < ARRIVE || (f >= PATIENT && f < OFFER.cut) ? dress(loud(f / 30), "l") : [];
  const fed = (list: Marble[]) => (f >= WARM && f < DAWN) || (f >= PATIENT && f < OFFER.cut) ? list.filter((m) => m.at[1] < MACHINE.y[0] - 0.02) : list;
  if (f < DAWN) return [...fed(dress(calm(f / 30), "r")), ...left];
  return [reply(f), ...fed(dress(dawn(Math.max(0, f - sim.dawn.from) / 30), "d")), ...left];
};

const LANDED = SLAM + 14;
export const sceneAt = (f: number): Lab => {
  const pulse = f >= SPAM ? Math.exp(-(f - SPAM) / 9) : 0;
  const day = f >= DAWN;
  const heads: V3 = [tween(f, OFFER.start, OFFER.start + 24, EASE.inOut) * 1.12, tween(f, OFFER.url, OFFER.url + 34, EASE.inOut) * 1.12, tween(f, OFFER.pay, OFFER.pay + 34, EASE.inOut) * 1.12];
  const white = f >= WARM;
  return {
    cam: { ...camAt(f), blur: f >= ARRIVE && f < PATIENT ? 0.036 : 0.012 },
    sides: sidesAt(f),
    fill: day ? 0.2 + 0.55 * sunrise(f) : 1 - 0.6 * dark(f),
    dawn: day ? sunrise(f) : 0,
    marbles: marblesAt(f),
    labels: TAGS,
    beam: beamAt(f),
    slit: f >= FILTER && f < WARM ? (f < BORING ? 1 : 0.25) : 0,
    screen: { sheet: screenAt(f, TRACE), power: white ? 0.95 : 1.25, glow: day && f < PATIENT ? [0, 0, 0] : white ? [0.9, 0.93, 0.98] : f >= FAST && f < WARM ? [0.35, 0.02, 0.015] : f >= FILTER ? [0.12, 0.012, 0.01] : [0, 0, 0] },
    tray: { sheet: SPAM_SIGN, power: f < LANDED || day ? 0 : f < BORING ? 0.85 * tween(f, LANDED, LANDED + 4) + 0.9 * pulse : 0 },
    pilot: f >= ARRIVE && f < PATIENT ? -1 : f >= TRUSTED ? tween(f, TRUSTED, TRUSTED + 3) : 0,
    engrave: f >= OFFER.cut ? { sheet: OFFER_SHEET, at: [0.13, -2.14, 3.2, 1.8], heads, rows: OFFER_ROWS } : undefined,
  };
};

const CUTS = [ALL, FEW, FILTER, GATE, DOUBT, BORING, WARM, DAWN, ARRIVE, PATIENT, OFFER.cut];
const steady = (frame: number) => {
  const from = CUTS.findLast((c) => frame >= c) ?? 0;
  const to = CUTS.find((c) => frame < c) ?? DURATION;
  return (f: number) => sceneAt(Math.max(from, Math.min(to - 0.01, f)));
};

const Line: React.FC<{ f: number; c: Caption }> = ({ f, c }) => (
  <div style={{ position: "absolute", left: c.left ?? 0, right: c.left === undefined ? 0 : undefined, top: c.y, textAlign: c.left === undefined ? "center" : "left", fontFamily: FONT.display, fontWeight: 660, fontSize: c.size, lineHeight: 1.06, letterSpacing: "-0.04em", whiteSpace: "nowrap", color: "#FFFFFF", textShadow: "0 2px 4px rgba(0,0,0,0.95), 0 0 10px rgba(0,0,0,0.7), 0 0 26px rgba(0,0,0,0.8), 0 0 60px rgba(0,0,0,0.6)" }}>
    {c.rows.map((row, r) => (
      <div key={r}>
        {row.map((x, i) => {
          const p = tween(f, x.at - 2, x.at + 3, EASE.out);
          return (
            <span key={i} style={{ display: "inline-block", opacity: p, transform: `translateY(${(1 - p) * 10}px)`, marginRight: i < row.length - 1 ? "0.23em" : 0 }}>
              {x.text}
            </span>
          );
        })}
      </div>
    ))}
  </div>
);

export const TwoJars: React.FC = () => {
  const f = useCurrentFrame();
  const [ready, setReady] = useState(false);
  const [handle] = useState(() => delayRender("lab assets"));
  useEffect(() => {
    Promise.all([fontsReady, loadLogo(staticFile("logos/mailinfra-logo-color.svg"))]).then(() => {
      setReady(true);
      continueRender(handle);
    });
  }, [handle]);
  if (!ready) return <AbsoluteFill style={{ background: "#050607" }} />;
  const caption = CAPTIONS.find((c) => f >= c.from && f < c.to);
  return (
    <AbsoluteFill style={{ background: "#050607", overflow: "hidden" }}>
      <LabStage f={f} scene={steady(f)} />
      <Vignette strength={0.3} />
      {caption ? <Line f={f} c={caption} /> : null}
      <Grain f={f} opacity={0.12} />
    </AbsoluteFill>
  );
};

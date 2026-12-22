import { useEffect, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, useCurrentFrame } from "remotion";
import { fontsReady } from "../../lib/fonts";
import { breathe, DawnCaptions, type Face, frameOn, GlassStage, type GlassWord, type Lens, mixLens, type Plate, type Scene, type Slab, type V3 } from "../kits/glass-words-pro";
import { EASE, FONT, Grain, keys, settle, snap, tween, Vignette, Wordmark } from "../kits/premium";
import { ADDRESS, BACK, CAPTIONS, CASTS, CLEAR, DIFFERENT, DROP, DURATION, GLIDE, LAND, LIFT, MAIN, NOTHING, OFFER, PLATE, REPLY, REST, REWRITE, ROWS, SAME, SEND, SIDE, STILL, THEN, TICKS } from "./timing";

const HELLO: GlassWord = { lines: ["Hello."], width: 2.28 };
const HI: GlassWord = { lines: ["Hi."], width: 1.72 };
const HEY: GlassWord = { lines: ["Hey", "there."], width: 2.1, leading: 0.84 };
const QUICK: GlassWord = { lines: ["Quick", "question."], width: 2.3, leading: 0.86, grow: 0.008 };
const TIMING: GlassWord = { lines: ["Hey, this", "is great", "timing."], width: 2.08, leading: 0.9, grow: 0.004, weight: 700 };
const START: GlassWord = { lines: ["Start", "free"], width: 2.1, leading: 0.78 };

const OLD: Face = { lines: [{ text: "willowrig.co", y: -0.96, size: 0.33 }] };
const NEW: Face = {
  lines: [
    { text: "trywillowrig.com", y: -0.35, size: 0.238 },
    { text: "getwillowrig.io", y: -0.71, size: 0.238 },
    { text: "willowrig.email", y: -1.07, size: 0.238 },
  ],
};
const CALL: Face = {
  lines: [
    { text: "mailinfra.co", y: -0.33, size: 0.318, weight: 700 },
    { text: "You only pay once it's working.", y: -0.545, size: 0.126, weight: 640 },
  ],
};
const NONE: Face = { lines: [] };

const NEW_X = 6.4;
const RED: V3 = [2.2, 0.085, 0.045];
const GOLD: V3 = [1.75, 1.18, 0.62];

const oldSlab: Slab = { x: 0, top: 0, front: 1.0, half: 1.95, depth: 2.3, pale: 0.1, face: OLD };
const newSlab: Slab = { x: NEW_X, top: 0, front: 1.0, half: 1.95, depth: 2.3, pale: 0.22, face: NEW };

const label = (key: string, parts: { text: string; color: string }[], dot: string): Plate => ({
  key,
  w: 1200,
  h: 208,
  draw: (ctx, w, h) => {
    ctx.fillStyle = "#EFEAE0";
    ctx.fillRect(0, 0, w, h);
    ctx.font = `680 118px "${FONT.display}"`;
    ctx.letterSpacing = "-5px";
    ctx.textBaseline = "middle";
    const gap = 34;
    const total = parts.reduce((m, p) => m + ctx.measureText(p.text).width, 0) + gap * (parts.length - 1) + 74;
    let x = (w - total) / 2;
    ctx.fillStyle = dot;
    ctx.beginPath();
    ctx.arc(x + 24, h / 2, 23, 0, Math.PI * 2);
    ctx.fill();
    x += 74;
    parts.forEach((p) => {
      ctx.fillStyle = p.color;
      ctx.fillText(p.text, x, h / 2 + 8);
      x += ctx.measureText(p.text).width + gap;
    });
  },
});

const SENT = label("sent", [{ text: "Sent.", color: "#17171B" }, { text: "No reply.", color: "#C9201C" }], "#C9201C");
const REPLIED = label("replied", [{ text: "Priya Nair replied", color: "#17171B" }], "#12854B");

const ENVELOPE = "M22 7l-8.991 5.727a2 2 0 0 1-2.009 0L2 7M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z";

const product = (ticks: number[]): Plate => ({
  key: `product-${ticks.map((t) => Math.round(t * 8)).join("-")}`,
  w: 1410,
  h: 1080,
  draw: (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, "#2A3A44");
    g.addColorStop(1, "#141E25");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    ctx.globalCompositeOperation = "copy";
    ctx.fillRect(0, 0, w, h);
    ctx.globalCompositeOperation = "source-over";
    ctx.save();
    ctx.translate(76, 72);
    ctx.scale(7.8, 7.8);
    ctx.strokeStyle = "#FFFFFF";
    ctx.lineWidth = 2;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.stroke(new Path2D(ENVELOPE));
    ctx.restore();
    ctx.fillStyle = "#FFFFFF";
    ctx.textBaseline = "alphabetic";
    ctx.font = `680 172px "${FONT.ui}"`;
    ctx.letterSpacing = "-7px";
    ctx.fillText("Mailinfra", 308, 224);
    ["Sending domains", "Warm-up", "Safe pace"].forEach((text, i) => {
      const y = 330 + i * 236;
      ctx.fillStyle = "rgba(255,255,255,0.22)";
      ctx.fillRect(84, y, w - 168, 4);
      ctx.fillStyle = "#FFFFFF";
      ctx.font = `640 128px "${FONT.display}"`;
      ctx.letterSpacing = "-5px";
      ctx.fillText(text, 84, y + 166);
      const p = Math.round(ticks[i]! * 8) / 8;
      const cx = w - 162;
      const cy = y + 122;
      ctx.lineWidth = 7;
      ctx.strokeStyle = "rgba(255,255,255,0.5)";
      ctx.beginPath();
      ctx.arc(cx, cy, 72, 0, Math.PI * 2);
      ctx.stroke();
      if (p <= 0) return;
      ctx.fillStyle = "#1FA45F";
      ctx.beginPath();
      ctx.arc(cx, cy, 76 * Math.min(1, 0.6 + p * 0.4), 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#FFFFFF";
      ctx.lineWidth = 17;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.beginPath();
      ctx.moveTo(cx - 33, cy + 2);
      ctx.lineTo(cx - 9, cy + 27);
      if (p > 0.5) ctx.lineTo(cx - 9 + 45 * (p * 2 - 1), cy + 27 - 53 * (p * 2 - 1));
      ctx.stroke();
    });
  },
});

const SWAPS: { at: number; from: GlassWord; to: GlassWord; heat: number; lead: number }[] = [
  { at: CASTS[0], from: HELLO, to: HI, heat: 1, lead: CASTS[0] - REWRITE },
  { at: CASTS[1], from: HI, to: HEY, heat: 1, lead: 9 },
  { at: CASTS[2], from: HEY, to: QUICK, heat: 1, lead: 9 },
  { at: BACK, from: QUICK, to: HELLO, heat: 0.75, lead: 14 },
];

const cast = (f: number) => {
  let word = HELLO;
  let to: GlassWord | undefined;
  let mix = 0;
  let heat = 0;
  SWAPS.forEach((s) => {
    if (f >= s.at) word = s.to;
    const near = (f - s.at + 5) / 10;
    if (near > 0 && near < 1) {
      to = word;
      mix = near;
    }
    const k = f < s.at ? tween(f, s.at - s.lead, s.at, EASE.in) : Math.exp(-(f - s.at) / 6.5);
    heat = Math.max(heat, k * s.heat);
  });
  return { word, to, mix, heat: heat < 0.02 ? 0 : heat };
};

const fogAt = (f: number) =>
  keys(f, [
    [0, 0.9], [SEND - 6, 0.86], [SEND + 14, 0.5], [NOTHING - 4, 0.62], [NOTHING + 14, 1.0], [REWRITE, 0.95], [CASTS[0], 0.55], [CASTS[0] + 14, 0.9], [CASTS[1], 0.6],
    [CASTS[1] + 14, 0.92], [CASTS[2], 0.6], [CASTS[2] + 20, 0.86], [STILL, 0.9], [STILL + 26, 1.0], [BACK - 6, 0.95], [CLEAR, 0.7], [CLEAR + 16, 0.2], [DROP, 0.24], [ADDRESS + 20, 0.92], [REST, 1.0], [LAND, 0.92], [SAME - 4, 0.12],
  ]);

const PUNCH = (f: number) => (f < CASTS[0] ? tween(f, REWRITE, CASTS[0], EASE.inOut) : 0);
const aside = (o: { x: number; eye: number; ppu: number; dist: number; at: number }): Lens => frameOn({ ...o, z: 0, y: 0, cx: 540 + o.x * o.ppu });
const CLOSE = (f: number): Lens => aside({ x: 0.1, eye: 0.1, ppu: 452 + (f - CASTS[0]) * 0.5, dist: 4.2, at: 905 });
const FROM_LEFT = (f: number): Lens => {
  const k = tween(f, CASTS[1], CASTS[2], EASE.out);
  return aside({ x: -0.92 + k * 0.4, eye: 0.52, ppu: 372 + k * 36, dist: 4.4, at: 890 });
};
const HIGH = (f: number): Lens => aside({ x: 0.5 - (f - CASTS[2]) * 0.002, eye: 1.2, ppu: 380, dist: 5.2, at: 860 });
const FAR = (f: number): Lens => mixLens(HIGH(STILL - 4), aside({ x: 0.1, eye: 0.95, ppu: 288, dist: 6.9, at: 815 }), tween(f, STILL - 4, STILL + 41, EASE.inOut));
const RECAST = (f: number): Lens => (f < CASTS[1] ? CLOSE(f) : f < CASTS[2] ? FROM_LEFT(f) : f < STILL - 4 ? HIGH(f) : FAR(f));
const UNDER = (f: number): Lens => frameOn({ x: -0.05 + (f - SIDE) * 0.0012, eye: 0.17, z: 0, ppu: 362 + (f - SIDE) * 0.1, dist: 3.3, y: 0, at: 905, cx: 540 });
const HOOK = (f: number, push = 0): Lens => frameOn({ x: breathe(f, "hx", 0.018, 0.018), eye: 0.84 - push * 0.06, z: 0, ppu: 390 + push * 5 + PUNCH(f) * 4, dist: 5.2, y: 0, at: 872 + PUNCH(f) * 10 });
const LOW = (f: number, k: number): Lens => frameOn({ x: 0.02 + k * 0.05, eye: 0.34, z: 1.0, ppu: 505 - k * 12, dist: 4.2, y: -0.86, at: 842 });
const ARRIVE = (x: number): Lens => frameOn({ x, eye: 0.84, z: 0, ppu: 384, dist: 5.2, y: 0, at: 600 });

const plaque = { spec: SENT, at: [0, -0.235, 1.02] as V3, size: [0.74, 0.128, 0.035] as V3, power: 1 };

const scene = (f: number): Scene => {
  const t = f / 30;
  if (f < SAME) {
    const c = cast(f);
    const under = f >= SIDE && f < BACK;
    const silent = tween(f, NOTHING - 4, NOTHING + 20, EASE.inOut) * (1 - tween(f, REWRITE, CASTS[0], EASE.inOut));
    const still = tween(f, STILL - 4, STILL + 26, EASE.inOut) * (1 - tween(f, BACK - 10, CLEAR + 10, EASE.inOut));
    const drop = tween(f, DROP, DROP + 40, EASE.inOut);
    const seep = tween(f, DROP + 6, ADDRESS + 16, EASE.inOut) * (1 - tween(f, REST, GLIDE, EASE.inOut));
    const lit = tween(f, ADDRESS - 14, ADDRESS + 8, EASE.out) * (1 - tween(f, REST - 2, REST + 30, EASE.inOut));
    const go = tween(f, GLIDE - 4, LAND - 6, EASE.inOut);
    const lift = tween(f, LIFT + 6, GLIDE + 12, EASE.inOut) * (1 - tween(f, LAND - 20, LAND, EASE.inOut));
    const fallen = Math.max(0, f - LIFT) ** 2 * 0.0068;
    const x = go * NEW_X;
    const warm = tween(f, GLIDE + 10, SAME + 6, EASE.inOut) * 0.86;
    const low = LOW(f, tween(f, MAIN, REST + 20, EASE.inOut));
    let lens = mixLens(HOOK(f, tween(f, 0, DROP, EASE.inOut)), low, drop);
    if (f >= CASTS[0] && f < SIDE) lens = RECAST(f);
    if (under) lens = UNDER(f);
    if (f >= REST) {
      const rise = mixLens(low, ARRIVE(0), tween(f, REST, GLIDE + 14, EASE.inOut));
      lens = { ...rise, eye: [x + rise.eye[0], rise.eye[1], rise.eye[2]] };
    }
    return {
      t,
      lens,
      warm: warm - (f < SIDE ? still * 0.035 : 0),
      etch: [tween(f, ADDRESS - 18, ADDRESS, EASE.out) * (1 - tween(f, REST + 14, GLIDE, EASE.inOut)), tween(f, LAND - 8, LAND + 8, EASE.out)],
      dim: 1 - silent * 0.24 - still * (f < SIDE ? 0.32 : 0.26) + warm * 0.1,
      sea: -1.62,
      hero: { ...c, at: [x, lift * 0.44, 0.12], yaw: (under ? 0.2 - (f - SIDE) * 0.0042 : 0) + breathe(f, "yaw", 0.05, 0.03) + lift * -0.28 * Math.sin(go * Math.PI), fog: fogAt(f), sweep: keys(f, [[SEND - 2, -1.7], [SEND + 20, 1.9], [SEND + 21, 9]], (v) => v) },
      slabs: [x < 5.2 ? oldSlab : null, f > REST ? newSlab : null],
      glow0: { amount: lit * (0.92 + 0.08 * Math.sin(f * 0.21)), color: RED },
      glow1: { rows: ROWS.map((r) => tween(f, r - 3, r + 10, EASE.out)) as V3, split: [-0.46, -0.82], color: GOLD },
      plate: fallen < 1.9 ? { ...plaque, power: 1 - 0.75 * Math.min(1, fallen * 2.5), at: [0, -0.235 - fallen, 1.02] } : undefined,
      mist: [0.55 - warm * 0.4, 0.42 + seep * 0.7 - tween(f, REST + 10, GLIDE + 10) * 0.9, (0.45 + drop * 0.5) * (1 - warm)],
      red: lit,
      redY: -0.86,
      expo: 1.2,
    };
  }
  if (f < THEN - 2) {
    const address = f >= DIFFERENT - 1;
    const near = frameOn({ x: NEW_X - 0.05 + (f - SAME) * 0.0024, eye: 0.72, z: 0, ppu: 408, dist: 4.6, y: 0, at: 1010 });
    const rows = frameOn({ x: NEW_X, eye: 0.42, z: 1.0, ppu: 498 + (f - DIFFERENT) * 0.25, dist: 4.0, y: -0.35, at: 726 });
    return {
      t,
      lens: address ? rows : near,
      warm: 0.9,
      dim: 1.06,
      sea: -1.62,
      hero: { word: HELLO, at: [NEW_X, 0, 0.12], yaw: -0.16 + (f - SAME) * 0.0034, fog: 0.05, sweep: keys(f, [[SAME + 4, -1.7], [SAME + 34, 1.9], [SAME + 35, 9]], (v) => v) },
      slabs: [null, address ? newSlab : { ...newSlab, face: NONE }],
      glow0: { amount: 0, color: RED },
      glow1: { rows: [1, 0.5, 0.5], split: [-0.46, -0.82], color: GOLD },
      mist: [0.12, 0, 0],
      red: 0,
      redY: 0,
      expo: 1.12,
    };
  }
  if (f < PLATE) {
    const back = tween(f, THEN + 10, REPLY + 10, EASE.inOut);
    const close = frameOn({ x: NEW_X, eye: 0.7, z: 0, ppu: 400, dist: 5.2, y: 0, at: 800 });
    const wide = frameOn({ x: NEW_X + breathe(f, "wide", 0.04, 0.03), eye: 0.27, z: 2.5, ppu: 408, dist: 5.2, y: -1.42, at: 1040 });
    const land = tween(f, REPLY - 10, REPLY + 16, EASE.out);
    return {
      t,
      lens: mixLens(close, wide, back),
      warm: 0.9 + 0.1 * land,
      dim: 1.05 + 0.1 * land,
      sea: -2.6,
      hero: { word: HELLO, at: [NEW_X, 0, 0.12], yaw: 0.1 - (f - THEN) * 0.0012, fog: 0.04 },
      second: f >= REPLY - 10 ? { word: TIMING, at: [NEW_X, -1.42 - (1 - land) * 2.0, 2.5], body: [0.085, 0.04], yaw: -0.04, fog: 0.62 - 0.3 * tween(f, REPLY - 2, REPLY + 24, EASE.inOut), sweep: keys(f, [[REPLY + 6, -1.8], [REPLY + 44, 2.2], [REPLY + 45, 9]], (v) => v) } : undefined,
      slabs: [{ x: NEW_X, top: -1.42, front: 2.95, half: 1.9, depth: 1.0, pale: 0.22, face: NONE }, { ...newSlab, face: NONE }],
      glow0: { amount: 0, color: RED },
      glow1: { rows: [0, 0, 0], split: [-0.46, -0.82], color: GOLD },
      plate: f >= REPLY + 12 ? { spec: REPLIED, at: [NEW_X, -1.62, 2.97], size: [0.86, 0.149, 0.035], power: 1 } : undefined,
      mist: [0.1, 0, 0],
      red: 0,
      redY: 0,
      expo: 1.12,
    };
  }
  if (f < OFFER.cut) {
    const k = (f - PLATE) / (OFFER.cut - PLATE);
    return {
      t,
      lens: frameOn({ x: NEW_X - 0.04 + k * 0.08, eye: 0.98, z: 0.72, ppu: 404 + k * 8, dist: 5.2, y: 0, at: 1130 }),
      warm: 0.96,
      dim: 1.05,
      sea: -1.62,
      hero: { word: HELLO, at: [NEW_X, 1.77, 0.52], yaw: 0.06 - k * 0.08, fog: 0.03 },
      slabs: [null, { ...newSlab, face: NONE }],
      glow0: { amount: 0, color: RED },
      glow1: { rows: [0, 0, 0], split: [-0.46, -0.82], color: GOLD },
      plate: { spec: product(TICKS.map((at) => Math.max(0, Math.min(1, snap(f, at))))), at: [NEW_X, 0.88, 0.52], size: [1.15, 0.88, 0.2], power: 1 },
      mist: [0.1, 0, 0],
      red: 0,
      redY: 0,
      expo: 1.12,
    };
  }
  const k = tween(f, OFFER.cut, DURATION, EASE.out);
  const fall = settle(f, OFFER.cut - 3);
  return {
    t,
    lens: frameOn({ x: NEW_X - 0.03 + k * 0.05, eye: 0.78, z: 0, ppu: 418 + k * 10, dist: 4.9, y: 0, at: 902 }),
    warm: 1,
    dim: 0.9,
    sea: -1.62,
    hero: { word: START, at: [NEW_X, (1 - fall) * 0.4, 0.12], yaw: 0.12 - k * 0.14 + breathe(f, "end", 0.02, 0.04), fog: 0.35 * (1 - tween(f, OFFER.cut, OFFER.cut + 18)), sweep: keys(f, [[OFFER.once + 34, -1.7], [OFFER.once + 66, 1.9], [OFFER.once + 67, 9]], (v) => v) },
    slabs: [null, { ...newSlab, face: CALL }],
    glow0: { amount: 0, color: RED },
    glow1: { rows: [tween(f, OFFER.url - 2, OFFER.url + 8), tween(f, OFFER.pay - 2, OFFER.pay + 8), 0], split: [-0.41, -0.8], color: GOLD },
    mist: [0.1, 0, 0],
    red: 0,
    redY: 0,
    sun: -0.206,
    gold: 0.85,
    expo: 1.12,
  };
};

export const SameWords: React.FC = () => {
  const f = useCurrentFrame();
  const [ready, setReady] = useState(false);
  const [handle] = useState(() => delayRender("glass fonts"));
  useEffect(() => {
    fontsReady.then(() => {
      setReady(true);
      continueRender(handle);
    });
  }, [handle]);
  if (!ready) return <AbsoluteFill style={{ background: "#0A1218" }} />;
  return (
    <AbsoluteFill style={{ background: "#0A1218", overflow: "hidden" }}>
      <GlassStage scene={scene(f)} />
      <Vignette strength={0.3} />
      <DawnCaptions f={f} lines={CAPTIONS} y={f >= GLIDE && f < SAME ? 1236 : 1196} />
      {f >= OFFER.cut ? <Wordmark f={f} at={OFFER.pay} x={425} y={1352} width={230} variant="white" /> : null}
      <Grain f={f} opacity={0.12} />
    </AbsoluteFill>
  );
};

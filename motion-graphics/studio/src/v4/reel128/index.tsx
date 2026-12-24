import { useEffect, useLayoutEffect, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, Img, random, staticFile, useCurrentFrame } from "remotion";
import { fontsReady } from "../../lib/fonts";
import {
  Ball,
  C,
  Commentary,
  Cricketer,
  Crowd,
  Defs,
  Field,
  InvoiceSheet,
  KITS,
  LedScreen,
  LowerThird,
  MailinfraPanel,
  Panel,
  POSE,
  poseKeys,
  ReplayStinger,
  ReplyCard,
  runPose,
  ScoreStrip,
  SheetRow,
  Stumps,
  Tick,
  Tracer,
  Verdict,
  walkPose,
  Yard,
  type Dot,
  type V,
} from "../kits/cricket-pro";
import { camera, EASE, FONT, Grain, settle, snap, tween, Vignette, Wordmark } from "../kits/premium";
import { BRAND, CAPTIONS, CATCH, DURATION, HOOK, LIST, NAME, OFFER, ORDER, OUT, REST, REVIEW, RUNS, SHOT, SIX } from "./timing";

const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", left: 0, top: 0 }}>
    <Defs />
    {children}
  </svg>
);

const Cam: React.FC<{ t: string; children: React.ReactNode }> = ({ t, children }) => <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, transformOrigin: "0 0", transform: t }}>{children}</div>;

const shakeAt = (f: number, hits: { at: number; amp: number }[]) => {
  let x = 0;
  let y = 0;
  hits.forEach(({ at, amp }) => {
    const k = f - at;
    if (k < 0 || k > 20) return;
    const a = amp * Math.exp(-k / 4);
    x += a * Math.sin(k * 2.3 + 0.6);
    y += a * Math.cos(k * 2.9);
  });
  return `translate(${x}px, ${y}px)`;
};

const Flash: React.FC<{ f: number; at: number; color?: string; len?: number; max?: number }> = ({ f, at, color = "#FFFFFF", len = 6, max = 0.7 }) => {
  if (f < at || f >= at + len) return null;
  return <AbsoluteFill style={{ background: color, opacity: max * (1 - (f - at) / len), pointerEvents: "none" }} />;
};

const Burst: React.FC<{ f: number; at: number; x: number; y: number; color?: string; r?: number }> = ({ f, at, x, y, color = "#FFF6D0", r = 120 }) => {
  const k = f - at;
  if (k < 0 || k > 12) return null;
  const p = k / 12;
  return (
    <g transform={`translate(${x} ${y})`} opacity={1 - p}>
      {Array.from({ length: 10 }, (_, i) => {
        const a = (i / 10) * Math.PI * 2 + 0.3;
        return <line key={i} x1={Math.cos(a) * r * 0.3 * (1 + p)} y1={Math.sin(a) * r * 0.3 * (1 + p)} x2={Math.cos(a) * r * (0.6 + p)} y2={Math.sin(a) * r * (0.6 + p)} stroke={color} strokeWidth={10 * (1 - p) + 2} strokeLinecap="round" />;
      })}
    </g>
  );
};

const HOOK_BATTER = { x: 380, y: 1230, s: 2.3 };
const contactOf = (b: { x: number; y: number; s: number }) => ({ x: b.x + b.s * 105, y: b.y + b.s * (113 - 190) });

const swingKeys = (lift: number, hit: number, start = 0) =>
  [
    [start, POSE.backlift],
    [lift, POSE.backlift],
    [hit, POSE.impact],
    [hit + 10, POSE.follow],
  ] as [number, typeof POSE.stance][];

const incoming = (f: number, from: V, bounce: V, to: V, t0: number, tb: number, t1: number) => {
  if (f < tb) {
    const u = tween(f, t0, tb, (t) => t);
    return { x: from.x + (bounce.x - from.x) * u, y: from.y + (bounce.y - from.y) * u };
  }
  const u = tween(f, tb, t1, (t) => t);
  return { x: bounce.x + (to.x - bounce.x) * u, y: bounce.y + (to.y - bounce.y) * u - Math.sin(u * Math.PI) * 40 };
};

const Hook: React.FC<{ f: number }> = ({ f }) => {
  const pose = poseKeys(f, swingKeys(HOOK.hit - 9, HOOK.hit, 0));
  const c = contactOf(HOOK_BATTER);
  const pre = f <= HOOK.hit;
  const ball = pre ? incoming(f, { x: 1180, y: 760 }, { x: 860, y: 1110 }, c, -20, HOOK.bounce, HOOK.hit) : null;
  const u = tween(f, HOOK.hit, HOOK.gone, EASE.out);
  const cam = camera(f, [{ at: 0, s: 1.04, x: 560, y: 900 }, { at: 2, s: 1.1, x: 560, y: 880 }], HOOK.hit);
  return (
    <>
      <Cam t={`${shakeAt(f, [{ at: HOOK.hit, amp: 10 }])} ${cam}`}>
        <Svg>
          <Yard f={f} />
          <Stumps x={HOOK_BATTER.x - 170} y={HOOK_BATTER.y + 6} s={1.6} />
          <Cricketer pose={pose} kit={KITS.main!} x={HOOK_BATTER.x} y={HOOK_BATTER.y} s={HOOK_BATTER.s} batLabel="willowrig.co" shirtText="WILLOWRIG" />
          {ball ? <Ball x={ball.x} y={ball.y} r={18} spin={f * 30} /> : null}
          {!pre && f < HOOK.gone + 6 ? <Tracer a={c} b={{ x: 120, y: -260 }} h={0} u={u} ball={18} color="rgba(255,250,230,0.9)" width={10} shadow={false} /> : null}
          <Burst f={f} at={HOOK.hit} x={c.x} y={c.y} r={150} />
        </Svg>
      </Cam>
      <Flash f={f} at={HOOK.hit} max={0.45} len={5} />
      <ScoreStrip f={f} at={-1} label="willowrig.co" color={KITS.main!.shirt} dots={[{ at: HOOK.hit + 2, kind: "hot" }]} />
      <LowerThird f={f} at={-14} outAt={LIST.cut - 8} title="willowrig.co" sub="Opener, pehli ball" color={C.gold} y={1010} />
    </>
  );
};

const NEAR = { x: 540, y: 1270 };
const FIELDER_FAR = { x: 870, y: 640 };

const List: React.FC<{ f: number }> = ({ f }) => {
  const k = f - LIST.first;
  const idx = Math.max(0, Math.min(LIST.count - 1, Math.floor(k / LIST.every)));
  const local = k - idx * LIST.every;
  const t0 = LIST.first + idx * LIST.every;
  const pose = k < 0 ? POSE.follow : poseKeys(f, [
    [t0, POSE.backlift],
    [t0 + 3, POSE.impact],
    [t0 + 6, POSE.follow],
  ]);
  const dots: Dot[] = Array.from({ length: LIST.count }, (_, i) => ({ at: LIST.first + i * LIST.every + 3, kind: i < 5 ? "hot" : "out" }));
  const tracers = Array.from({ length: LIST.count }, (_, i) => i).filter((i) => {
    const s = LIST.first + i * LIST.every + 3;
    return f >= s && f < s + 18;
  });
  const cam = camera(f, [{ at: LIST.cut, s: 1.0, x: 540, y: 1000 }, { at: LIST.cut + 1, s: 1.08, x: 600, y: 960 }], 70);
  return (
    <>
      <Cam t={cam}>
        <Svg>
          <Field f={f} spam={tween(f, LIST.cut + 30, LIST.cut + 60)} />
          <Cricketer pose={POSE.ready} kit={KITS.filter!} x={FIELDER_FAR.x} y={FIELDER_FAR.y} s={0.5} flip />
          <Cricketer pose={pose} kit={KITS.main!} x={NEAR.x - 40} y={NEAR.y} s={0.95} />
          {tracers.map((i) => {
            const s = LIST.first + i * LIST.every + 3;
            const target = { x: 800 + (random(`tx${i}`) - 0.5) * 220, y: 600 + (random(`ty${i}`) - 0.5) * 120 };
            return <Tracer key={i} a={{ x: NEAR.x + 70, y: NEAR.y - 150 }} b={target} h={420 + random(`th${i}`) * 200} u={tween(f, s, s + 16, EASE.out)} ball={12} width={6} />;
          })}
          {local >= 0 && local < 3 && k >= 0 ? <Burst f={f} at={t0 + 3} x={NEAR.x + 70} y={NEAR.y - 150} r={90} /> : null}
        </Svg>
      </Cam>
      <ScoreStrip f={f} at={-1} label="willowrig.co" color={KITS.main!.shirt} dots={[{ at: 0, kind: "hot" }, ...dots]} tag="IS OVER" />
    </>
  );
};

const Catch: React.FC<{ f: number }> = ({ f }) => {
  const fx = 600;
  const fy = 1150;
  const FS = 1.6;
  const pose = poseKeys(f, [
    [CATCH.cut, POSE.ready],
    [CATCH.leap, POSE.ready],
    [CATCH.take - 2, POSE.catchUp],
    [CATCH.land + 6, POSE.hold],
  ]);
  const jump = Math.max(0, Math.sin(tween(f, CATCH.leap, CATCH.land, (t) => t) * Math.PI)) * 90;
  const handOf = (p: typeof pose) => {
    const h2 = p.hand2 ?? p.hand;
    return { x: fx - FS * (p.hand.x + h2.x) * 0.5, y: fy - jump + FS * ((p.hand.y + h2.y) * 0.5 - 190) };
  };
  const target = handOf(POSE.catchUp);
  const from = { x: -80, y: 120 };
  const u = tween(f, CATCH.cut, CATCH.take, (t) => t);
  const held = f >= CATCH.take;
  const ballPos = held ? handOf(pose) : { x: from.x + (target.x - from.x) * u, y: from.y + (target.y - from.y) * u };
  const freeze = f >= CATCH.take && f < CATCH.take + 5;
  const cam = camera(f, [{ at: CATCH.cut, s: 1.0, x: 560, y: 900 }, { at: CATCH.cut + 1, s: 1.06, x: 560, y: 880 }], 60);
  return (
    <>
      <Cam t={`${shakeAt(f, [{ at: CATCH.take, amp: 8 }, { at: CATCH.land, amp: 6 }])} ${cam}`}>
        <Svg>
          <Yard f={f} boards={["SPAM", "SPAM FILTER", "SPAM"]} tint="#C23A35" cheer={held ? 0.7 : 0} />
          <Cricketer pose={pose} kit={KITS.filter!} x={fx} y={fy - jump} s={FS} flip shirtText="SPAM FILTER" />
          {!held ? <Tracer a={from} b={target} h={0} u={u} ball={20} width={8} shadow={false} /> : <Ball x={ballPos.x} y={ballPos.y} r={20} />}
          <Burst f={f} at={CATCH.take} x={target.x} y={target.y} color="#FFD7D0" r={130} />
        </Svg>
      </Cam>
      {freeze ? <AbsoluteFill style={{ background: "rgba(255,255,255,0.18)" }} /> : null}
      <Verdict f={f} at={CATCH.take} text="CATCH!" color={C.red} y={960} size={190} />
      <ScoreStrip f={f} at={-1} label="willowrig.co" color={KITS.main!.shirt} dots={[{ at: 0, kind: "hot" }, { at: CATCH.take + 2, kind: "out" }]} outAt={CATCH.take - 6} />
    </>
  );
};

const PILE = Array.from({ length: 26 }, (_, i) => ({ x: 280 + random(`px${i}`) * 560, y: 1150 + random(`py${i}`) * 90 - Math.max(0, 40 - Math.abs(random(`px${i}`) - 0.5) * 120) * random(`pz${i}`) }));

const Name: React.FC<{ f: number }> = ({ f }) => {
  const cam = camera(f, [{ at: NAME.cut, s: 1.0, x: 540, y: 900 }, { at: NAME.cut + 1, s: 1.05, x: 560, y: 880 }], REVIEW.cut - NAME.cut);
  return (
    <>
      <Cam t={cam}>
        <Svg>
          <Yard f={f} boards={["SPAM", "SPAM FILTER", "SPAM"]} tint="#C23A35" cheer={0.2} />
          {PILE.map((p, i) => (
            <Ball key={i} x={p.x} y={p.y} r={22} spin={i * 40} />
          ))}
          <Cricketer pose={POSE.hold} kit={KITS.filter!} x={560} y={1160} s={2.05} flip shirtText="SPAM FILTER" holding={<Ball x={0} y={0} r={20} />} />
          <g transform="translate(700 1080)">
            <InvoiceSheet s={1.2} rot={14} />
          </g>
        </Svg>
      </Cam>
      <LowerThird f={f} at={NAME.plate} title="SPAM FILTER" sub="Fielder, sab pakad leta hai" color={C.red} y={960} />
    </>
  );
};

const Replay: React.FC<{ f: number; walk: number; h: number }> = ({ f, walk, h }) => {
  if (walk > 0) {
    const pose = walkPose(f * 0.32, true);
    const x = 640 - (f - OUT.at) * 2.6;
    return (
      <svg width={980} height={h} viewBox="0 330 1080 900" preserveAspectRatio="xMidYMid slice" style={{ position: "absolute", left: 0, top: 0 }}>
        <Defs />
        <Yard f={f} boards={["OUT", "PAVILION", "COLD EMAIL CUP"]} />
        <Cricketer pose={pose} kit={KITS.main!} x={x} y={1210} s={1.25} flip batLabel="willowrig.co" holding={<InvoiceSheet s={1.3} rot={-6} />} />
      </svg>
    );
  }
  const slow = ((f - REVIEW.cut) % 90) * 0.12;
  const k = Math.min(1, slow / 10);
  const pose = poseKeys(k, [
    [0, POSE.ready],
    [0.6, POSE.catchUp],
    [1, POSE.catchUp],
  ]);
  const FS = 1.0;
  const h2 = pose.hand2 ?? pose.hand;
  const ball = { x: 820 - FS * (pose.hand.x + h2.x) * 0.5, y: 1080 + FS * ((pose.hand.y + h2.y) * 0.5 - 190) };
  const inv = tween(f, REVIEW.invoice, REVIEW.invoice + 14, EASE.out);
  return (
    <svg width={980} height={h} viewBox="180 600 900 480" preserveAspectRatio="xMidYMid slice" style={{ position: "absolute", left: 0, top: 0 }}>
      <Defs />
      <Yard f={f} boards={["SPAM", "SPAM FILTER", "SPAM"]} tint="#C23A35" />
      <Cricketer pose={pose} kit={KITS.filter!} x={820} y={1080} s={FS} flip shirtText="SPAM FILTER" />
      <Ball x={ball.x} y={ball.y} r={16} />
      {inv > 0 ? (
        <g transform={`translate(${900 + 40 * inv} ${680 + 200 * inv})`}>
          <InvoiceSheet s={1.2} rot={-16 + 10 * inv} stamp={tween(f, REVIEW.invoiceRow + 6, REVIEW.invoiceRow + 12, EASE.in)} />
        </g>
      ) : null}
    </svg>
  );
};

const Row: React.FC<{ f: number; at: number; label: string; value: string }> = ({ f, at, label, value }) => {
  if (f < at) return <div style={{ height: 124 }} />;
  const p = settle(f, at);
  return (
    <div style={{ height: 124, display: "flex", alignItems: "center", gap: 24, padding: "0 34px", borderTop: `2px solid ${C.panelLine}`, opacity: Math.min(1, p * 1.6), transform: `translateX(${(1 - p) * 80}px)` }}>
      <div style={{ width: 230, fontFamily: FONT.ui, fontWeight: 700, fontSize: 50, color: C.dim }}>{label}</div>
      <div style={{ flex: 1, fontFamily: FONT.ui, fontWeight: 800, fontSize: 62, color: C.white, letterSpacing: "-0.03em" }}>{value}</div>
      <div style={{ background: C.red, color: C.white, borderRadius: 14, padding: "8px 18px", fontFamily: FONT.ui, fontWeight: 800, fontSize: 32 }}>WAHI EK</div>
    </div>
  );
};

const Loupe: React.FC<{ f: number; at: number }> = ({ f, at }) => {
  if (f < at) return null;
  const p = snap(f, at);
  return (
    <div style={{ position: "absolute", left: 90, top: 160, width: 520, height: 300, transform: `scale(${0.5 + 0.5 * Math.min(1.06, p)})`, transformOrigin: "20% 50%", opacity: Math.min(1, p * 2) }}>
      <div style={{ position: "absolute", inset: 0, borderRadius: 26, background: C.willow, border: `8px solid ${C.red}`, boxShadow: "14px 20px 40px rgba(0,0,0,0.45)", overflow: "hidden" }}>
        <div style={{ position: "absolute", right: 0, top: 0, bottom: 0, width: 120, background: C.willowDark, opacity: 0.6 }} />
        {Array.from({ length: 7 }, (_, i) => (
          <div key={i} style={{ position: "absolute", left: 0, right: 0, top: 30 + i * 40, height: 2, background: "rgba(120,80,30,0.18)" }} />
        ))}
        <div style={{ position: "absolute", left: 0, right: 0, top: 74, textAlign: "center", fontFamily: FONT.ui, fontWeight: 850, fontSize: 84, color: "#8A3A1E", letterSpacing: "-0.04em" }}>willowrig.co</div>
        <div style={{ position: "absolute", left: 28, top: 22, fontFamily: FONT.ui, fontWeight: 800, fontSize: 30, color: "#7A5A2A", letterSpacing: "0.06em" }}>BAT</div>
      </div>
    </div>
  );
};

const Desk: React.FC<{ f: number; out: number }> = ({ f, out }) => {
  const lit = out > 0;
  const press = lit ? Math.max(0, 1 - Math.abs(f - OUT.at - 2) / 4) : 0;
  return (
    <Svg>
      <path d="M -20 1300 L 1100 1300 L 1100 1920 L -20 1920 Z" fill="#161B28" />
      <path d="M -20 1300 L 1100 1300 L 1100 1330 L -20 1330 Z" fill="#2A3144" />
      <rect x={-20} y={1330} width={1120} height={8} fill="rgba(255,255,255,0.08)" />
      {[0, 1].map((i) => {
        const x = i === 0 ? 50 : 760;
        return (
          <g key={i}>
            <rect x={x} y={1400} width={270} height={190} rx={14} fill="#0B0E16" stroke="#3A4258" strokeWidth={6} />
            <rect x={x + 14} y={1414} width={242} height={162} rx={6} fill={i === 0 ? "#2F6E36" : "#1E2740"} />
            {i === 0 ? (
              <g>
                <rect x={x + 14} y={1414} width={242} height={60} fill="#1C2335" />
                <rect x={x + 112} y={1480} width={30} height={70} rx={10} fill="#1B1B1F" />
                <circle cx={x + 127} cy={1468} r={16} fill={C.skin} />
                <path d={`M ${x + 111} ${1462} C ${x + 111} ${1446} ${x + 143} ${1446} ${x + 143} ${1462} Z`} fill="#C42F2F" />
              </g>
            ) : (
              <g>
                {[0, 1, 2, 3].map((k) => (
                  <rect key={k} x={x + 34} y={1436 + k * 34} width={k === 3 ? 110 : 190} height={14} rx={7} fill={k < 2 ? C.red : "#3A4258"} opacity={0.9} />
                ))}
              </g>
            )}
            <rect x={x + 100} y={1590} width={70} height={40} fill="#0B0E16" />
          </g>
        );
      })}
      <ellipse cx={560} cy={1640} rx={190} ry={50} fill="#0B0E16" />
      <ellipse cx={540} cy={1600 + press * 14} rx={170} ry={46} fill="#7A1414" />
      <ellipse cx={540} cy={1580 + press * 14} rx={170} ry={46} fill={lit ? "#FF4A3D" : "#B52A22"} />
      <ellipse cx={500} cy={1566 + press * 14} rx={80} ry={16} fill="#FFFFFF" opacity={lit ? 0.45 : 0.22} />
      {lit ? <ellipse cx={540} cy={1580} rx={260 + 40 * Math.sin(f * 0.3)} ry={90} fill="#FF4A3D" opacity={0.18} /> : null}
      <text x={540} y={1760} fontFamily={FONT.ui} fontWeight={800} fontSize={44} fill={lit ? C.white : "rgba(247,246,242,0.7)"} textAnchor="middle" letterSpacing="0.08em">
        DECISION
      </text>
      {Array.from({ length: 12 }, (_, i) => (
        <circle key={i} cx={90 + i * 82} cy={1850} r={12} fill={i % 4 === 0 ? C.gold : i % 3 === 0 ? C.green : "#3A4258"} opacity={0.6 + 0.4 * Math.abs(Math.sin(f * 0.1 + i))} />
      ))}
    </Svg>
  );
};

const Review: React.FC<{ f: number }> = ({ f }) => {
  const isOut = f >= OUT.at;
  const walk = isOut ? 1 : 0;
  const grow = tween(f, OUT.at, OUT.at + 10, EASE.inOut);
  const picH = 620 + grow * (980 - 104 - 620);
  const pending = f >= REVIEW.pending && !isOut;
  const blink = Math.floor(f / 6) % 2 === 0;
  return (
    <>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 90% 70% at 30% 20%, #1D2740 0%, #0A0D16 75%)" }} />
      <Desk f={f} out={isOut ? snap(f, OUT.at) : 0} />
      <Panel f={f} x={50} y={250} w={980} h={980} title="THIRD UMPIRE" pill={isOut ? "DECISION" : "REVIEW"} pillColor={isOut ? C.red : "#3A4258"}>
        <div style={{ position: "relative", height: picH, overflow: "hidden" }}>
          <Replay f={f} walk={walk} h={picH} />
          {!isOut ? (
            <div style={{ position: "absolute", left: 24, top: 20, display: "flex", alignItems: "center", gap: 10, background: "rgba(13,16,24,0.85)", borderRadius: 12, padding: "6px 16px", fontFamily: FONT.ui, fontWeight: 800, fontSize: 30, color: C.white, letterSpacing: "0.05em" }}>
              <div style={{ width: 0, height: 0, borderTop: "11px solid transparent", borderBottom: "11px solid transparent", borderLeft: `18px solid ${C.gold}` }} />
              SLOW MO
            </div>
          ) : null}
          {!isOut ? <Loupe f={f} at={REVIEW.domain} /> : null}
          {pending ? (
            <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 86, background: blink ? C.gold : C.ink, color: blink ? C.ink : C.gold, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT.display, fontWeight: 800, fontSize: 52, letterSpacing: "-0.02em" }}>DECISION PENDING</div>
          ) : null}
        </div>
        {!isOut ? (
          <>
            <Row f={f} at={REVIEW.same} label="Domain" value="willowrig.co" />
            <Row f={f} at={REVIEW.invoiceRow} label="Invoice" value="willowrig.co" />
          </>
        ) : null}
      </Panel>
      {isOut ? <ScoreStrip f={f} at={OUT.at + 6} label="willowrig.co" color={KITS.main!.shirt} dots={[{ at: 0, kind: "hot" }, { at: 0, kind: "hot" }, { at: 0, kind: "hot" }, { at: OUT.at + 10, kind: "out" }]} tag="IS OVER" y={1262} /> : null}
      <Flash f={f} at={OUT.at} color={C.red} max={0.5} len={8} />
      <Verdict f={f} at={OUT.at} text="OUT" y={420} size={330} />
    </>
  );
};

const OPENERS = [
  { kit: "try", name: "trywillowrig.com", x: 260 },
  { kit: "get", name: "getwillowrig.io", x: 540 },
  { kit: "email", name: "willowrig.email", x: 820 },
];

const Order: React.FC<{ f: number }> = ({ f }) => {
  const rows = [
    { kit: KITS.try!, name: "trywillowrig.com" },
    { kit: KITS.get!, name: "getwillowrig.io" },
    { kit: KITS.email!, name: "willowrig.email" },
  ];
  const cam = camera(f, [{ at: ORDER.cut, s: 1.0, x: 540, y: 960 }, { at: ORDER.cut + 1, s: 1.03, x: 540, y: 940 }], RUNS.cut - ORDER.cut);
  return (
    <>
      <Cam t={cam}>
        <Svg>
          <Yard f={f} />
          <rect x={0} y={0} width={1080} height={1920} fill="url(#orderShade)" />
          <defs>
            <linearGradient id="orderShade" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#080B14" stopOpacity="0.82" />
              <stop offset="0.5" stopColor="#080B14" stopOpacity="0.6" />
              <stop offset="0.6" stopColor="#080B14" stopOpacity="0" />
            </linearGradient>
          </defs>
          <g>
            <rect x={-20} y={1080} width={70} height={620} rx={10} fill="#F2EDE2" />
            <rect x={30} y={1080} width={20} height={620} fill="#D9D2C2" />
            <path d="M -20 1090 Q 120 980 260 1090 L 260 1120 Q 120 1010 -20 1120 Z" fill="#F2EDE2" />
            <rect x={200} y={1080} width={70} height={620} rx={10} fill="#F2EDE2" />
            <rect x={250} y={1080} width={20} height={620} fill="#D9D2C2" />
            <ellipse cx={170} cy={1705} rx={180} ry={22} fill="#0A1A08" opacity={0.25} />
          </g>
          {OPENERS.map((o, i) => {
            const at = ORDER.rows[i]!;
            if (f < at) return null;
            const fast = -160 + (f - at) * 16;
            const slow = o.x - 40 + (f - at) * 0.5;
            const x = Math.min(fast, slow);
            return <Cricketer key={o.kit} pose={walkPose(f * 0.3 + i * 1.7)} kit={KITS[o.kit]!} x={x} y={1650 + i * 18} s={1.5 + i * 0.06} batLabel={o.name} shirtText={o.name} />;
          })}
        </Svg>
      </Cam>
      <Panel f={f} x={50} y={300} w={980} h={104 + 4 * 150} title="NAYA BATTING ORDER" pill="LIVE" pillColor={C.green}>
        {rows.map((r, i) => (
          <SheetRow key={r.name} f={f} at={ORDER.rows[i]!} kit={r.kit} name={r.name} tag={f >= ORDER.own[i]! ? "APNA DOMAIN" : "OPENER"} tagColor={f >= ORDER.own[i]! ? C.green : "#3A4258"} />
        ))}
        <SheetRow f={f} at={ORDER.bench} kit={KITS.main!} name="willowrig.co" tag="PAVILION" tagColor="#6B6F7C" />
      </Panel>
    </>
  );
};

const FAR = { x: 540, y: 850 };
const scaleAt = (y: number) => 0.45 + ((y - 640) / (1270 - 640)) * 0.45;

const Runs: React.FC<{ f: number }> = ({ f }) => {
  const runU = (i: number) => {
    let total = 0;
    RUNS.runs.forEach((r) => {
      total += tween(f, r, r + RUNS.len, EASE.inOut);
    });
    return i === 0 ? total : total;
  };
  const u = runU(0);
  const phase = u % 2;
  const leg = phase <= 1 ? phase : 2 - phase;
  const running = RUNS.runs.some((r) => f >= r && f < r + RUNS.len);
  const yA = NEAR.y - 80 + (FAR.y + 40 - (NEAR.y - 80)) * leg;
  const yB = FAR.y + 40 + (NEAR.y - 80 - (FAR.y + 40)) * leg;
  const dirA = Math.floor(u) % 2 === 0;
  const pA = running ? runPose(f * 0.55) : POSE.stand;
  const pB = running ? runPose(f * 0.55 + 1.5) : POSE.stand;
  const dots: Dot[] = RUNS.runs.map((r) => ({ at: r + RUNS.len - 2, kind: "run" as const }));
  const cam = camera(f, [{ at: RUNS.cut, s: 1.0, x: 540, y: 1020 }, { at: RUNS.cut + 1, s: 1.04, x: 540, y: 1000 }], REST.cut - RUNS.cut);
  const days = ["Somvar", "Mangal", "Budh"];
  return (
    <>
      <Cam t={cam}>
        <Svg>
          <Field f={f} />
          <Cricketer pose={POSE.stand} kit={KITS.filter!} x={FIELDER_FAR.x} y={FIELDER_FAR.y} s={0.5} flip />
          <Cricketer pose={pA} kit={KITS.try!} x={575} y={yA} s={scaleAt(yA)} flip={!dirA ? false : true} />
          <Cricketer pose={pB} kit={KITS.get!} x={505} y={yB} s={scaleAt(yB)} flip={dirA ? false : true} />
          <Cricketer pose={POSE.stand} kit={KITS.email!} x={250} y={1160} s={0.8} />
        </Svg>
      </Cam>
      <ScoreStrip f={f} at={RUNS.cut - 1} label="trywillowrig.com" color={KITS.try!.shirt} dots={dots} slots={6} tag="AAJ" tagColor={C.white} />
      <div style={{ position: "absolute", left: 60, top: 560, display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 14 }}>
        {days.map((d, i) => {
          const at = RUNS.days[i]!;
          if (f < at) return null;
          const p = settle(f, at);
          return (
            <div key={d} style={{ background: C.panel, borderRadius: 18, padding: "12px 20px", display: "flex", alignItems: "center", gap: 14, transform: `translateY(${(1 - p) * -30}px)`, opacity: Math.min(1, p * 1.6), boxShadow: "6px 10px 24px rgba(0,0,0,0.3)" }}>
              <span style={{ fontFamily: FONT.ui, fontWeight: 750, fontSize: 40, color: C.white }}>{d}</span>
              {Array.from({ length: i + 2 }, (_, k) => (
                <div key={k} style={{ width: 22, height: 22, borderRadius: 11, background: C.green }} />
              ))}
            </div>
          );
        })}
      </div>
      {f >= RUNS.safe ? (
        <div style={{ position: "absolute", left: 60, top: 830, display: "flex", alignItems: "center", gap: 16, background: C.green, borderRadius: 18, padding: "12px 24px", transform: `scale(${Math.min(1, 0.6 + 0.4 * snap(f, RUNS.safe))})`, transformOrigin: "0 50%", boxShadow: "6px 10px 24px rgba(0,0,0,0.3)" }}>
          <Tick p={snap(f, RUNS.safe + 4)} size={46} color="#137a43" />
          <span style={{ fontFamily: FONT.ui, fontWeight: 800, fontSize: 42, color: C.white }}>Safe pace</span>
        </div>
      ) : null}
    </>
  );
};

const Steam: React.FC<{ f: number; x: number; y: number }> = ({ f, x, y }) => (
  <g transform={`translate(${x} ${y})`}>
    {[0, 1, 2].map((i) => {
      const k = ((f * 0.8 + i * 20) % 60) / 60;
      return <path key={i} d={`M ${i * 12 - 12} 0 C ${i * 12 - 30} -20 ${i * 12 + 6} -40 ${i * 12 - 12} -${60 + k * 40}`} stroke="#FFFFFF" strokeWidth={5} fill="none" opacity={0.5 * (1 - k)} strokeLinecap="round" transform={`translate(0 ${-k * 30})`} />;
    })}
  </g>
);

const Rest: React.FC<{ f: number }> = ({ f }) => {
  const restKit = { ...KITS.main!, helmet: undefined, cap: "#1A2447" };
  const sign = settle(f, REST.sign - 6);
  const safe = snap(f, REST.safe);
  const cam = camera(f, [{ at: REST.cut, s: 1.0, x: 540, y: 960 }, { at: REST.cut + 1, s: 1.05, x: 560, y: 940 }], SHOT.cut - REST.cut);
  return (
    <>
      <Cam t={cam}>
        <Svg>
          <rect x={0} y={0} width={1080} height={1920} fill="#E9DDC4" />
          <rect x={0} y={0} width={1080} height={1920} fill="url(#sun)" />
          {[0, 1, 2].map((i) => (
            <g key={i}>
              <path d={`M ${70 + i * 340} 1000 L ${70 + i * 340} 640 Q ${200 + i * 340} 520 ${330 + i * 340} 640 L ${330 + i * 340} 1000 Z`} fill="#2B3247" />
              <path d={`M ${84 + i * 340} 1000 L ${84 + i * 340} 648 Q ${200 + i * 340} 540 ${316 + i * 340} 648 L ${316 + i * 340} 1000 Z`} fill="#3A4560" />
              <path d={`M ${84 + i * 340} 700 L ${200 + i * 340} 600 L ${230 + i * 340} 620 L ${110 + i * 340} 740 Z`} fill="rgba(255,255,255,0.1)" />
            </g>
          ))}
          <rect x={60} y={300 + (1 - sign) * -60} width={960} height={190} rx={16} fill="#3B2414" opacity={sign} />
          <rect x={72} y={312 + (1 - sign) * -60} width={936} height={166} rx={12} fill="none" stroke={C.gold} strokeWidth={5} opacity={sign} />
          <text x={540} y={440 + (1 - sign) * -60} fontFamily={FONT.display} fontWeight={780} fontSize={128} fill={C.gold} textAnchor="middle" letterSpacing="-0.04em" opacity={sign}>
            PAVILION
          </text>
          <rect x={300} y={968} width={300} height={26} rx={8} fill="#6B3E22" />
          <rect x={290} y={700} width={26} height={290} rx={8} fill="#6B3E22" />
          <Cricketer pose={POSE.sit} kit={restKit} x={430} y={1390} s={2.2} shadow={0} noBat holding={<g><rect x={-14} y={-34} width={30} height={34} rx={6} fill="#F4F0E6" /><rect x={-14} y={-34} width={30} height={10} fill="#B5651D" /><Steam f={f} x={0} y={-40} /></g>} />
          <g transform="translate(760 1000) rotate(-8)">
            <rect x={-16} y={-330} width={32} height={260} rx={10} fill={C.willow} />
            <rect x={2} y={-328} width={14} height={256} rx={6} fill={C.willowDark} opacity={0.7} />
            <rect x={-6} y={-400} width={12} height={74} rx={6} fill="#2A2A30" />
            <text x={0} y={-200} fontFamily={FONT.ui} fontWeight={800} fontSize={15} fill="#8A3A1E" textAnchor="middle" transform="rotate(90 0 -200)">
              willowrig.co
            </text>
          </g>
          <rect x={0} y={1000} width={1080} height={22} fill="#F6F1E6" />
          {Array.from({ length: 19 }, (_, i) => (
            <rect key={i} x={10 + i * 58} y={1010} width={14} height={200} fill="#F6F1E6" />
          ))}
          <rect x={0} y={1200} width={1080} height={26} fill="#F6F1E6" />
          <rect x={0} y={1226} width={1080} height={700} fill="#2C3446" />
          <Crowd f={f} x={-20} y={1300} w={1120} h={600} rows={6} seed="pav" size={30} />
        </Svg>
      </Cam>
      {f >= REST.safe - 2 ? (
        <div style={{ position: "absolute", left: 590, top: 620, transform: `scale(${0.6 + 0.4 * Math.min(1.05, safe)})`, transformOrigin: "0 50%", opacity: Math.min(1, safe * 2), display: "flex", flexDirection: "column", gap: 12 }}>
          <div style={{ background: C.white, borderRadius: 18, padding: "10px 22px", fontFamily: FONT.ui, fontWeight: 800, fontSize: 46, color: C.ink, boxShadow: "8px 14px 30px rgba(0,0,0,0.3)" }}>willowrig.co</div>
          <div style={{ display: "flex", alignItems: "center", gap: 14, background: C.green, borderRadius: 18, padding: "10px 22px", alignSelf: "flex-start", boxShadow: "8px 14px 30px rgba(0,0,0,0.3)" }}>
            <Tick p={snap(f, REST.safe + 5)} size={44} color="#137a43" />
            <span style={{ fontFamily: FONT.ui, fontWeight: 800, fontSize: 46, color: C.white }}>SAFE</span>
          </div>
        </div>
      ) : null}
    </>
  );
};

const SHOT_BATTER = { x: 380, y: 1230, s: 2.3 };

const Shot: React.FC<{ f: number }> = ({ f }) => {
  const pose = poseKeys(f, [
    [SHOT.cut, POSE.stance],
    [SHOT.lift - 10, POSE.stance],
    [SHOT.lift + 8, POSE.backlift],
    [SHOT.hit, POSE.impact],
    [SHOT.hit + 10, POSE.follow],
  ]);
  const c = contactOf(SHOT_BATTER);
  const pre = f <= SHOT.hit;
  const ball = pre && f > SHOT.hit - 30 ? incoming(f, { x: 1180, y: 760 }, { x: 860, y: 1110 }, c, SHOT.hit - 30, SHOT.hit - 12, SHOT.hit) : null;
  const u = tween(f, SHOT.hit, SHOT.hit + 10, EASE.out);
  const cam = camera(f, [{ at: SHOT.cut, s: 1.0, x: 540, y: 960 }, { at: SHOT.cut + 1, s: 1.12, x: 560, y: 900 }], SHOT.hit - SHOT.cut);
  return (
    <>
      <Cam t={`${shakeAt(f, [{ at: SHOT.hit, amp: 12 }])} ${cam}`}>
        <Svg>
          <Yard f={f} boards={["COLD EMAIL CUP", "INBOX", "LIVE"]} />
          <Stumps x={SHOT_BATTER.x - 170} y={SHOT_BATTER.y + 6} s={1.6} />
          <Cricketer pose={pose} kit={KITS.try!} x={SHOT_BATTER.x} y={SHOT_BATTER.y} s={SHOT_BATTER.s} batLabel="trywillowrig.com" shirtText="TRYWILLOWRIG" />
          {ball ? <Ball x={ball.x} y={ball.y} r={18} spin={f * 30} /> : null}
          {!pre ? <Tracer a={c} b={{ x: 60, y: -300 }} h={0} u={u} ball={18} color="rgba(255,250,230,0.9)" width={10} shadow={false} /> : null}
          <Burst f={f} at={SHOT.hit} x={c.x} y={c.y} r={170} />
        </Svg>
      </Cam>
      <Flash f={f} at={SHOT.hit} max={0.5} len={5} />
      <ScoreStrip f={f} at={SHOT.cut} label="trywillowrig.com" color={KITS.try!.shirt} dots={[{ at: 0, kind: "run" }, { at: 0, kind: "run" }, { at: 0, kind: "run" }]} tag="AAJ" tagColor={C.white} />
    </>
  );
};

const STAND = { x: 250, y: 390 };

const Six: React.FC<{ f: number }> = ({ f }) => {
  const u = tween(f, SIX.cut - 6, SIX.land, (t) => EASE.out(t) * 0.35 + t * 0.65);
  const landed = f >= SIX.land;
  const cheer = landed ? 1 : 0;
  const cam = camera(f, [{ at: SIX.cut, s: 1.0, x: 540, y: 1000 }, { at: SIX.cut + 1, s: 1.12, x: 420, y: 760 }], SIX.land - SIX.cut + 10);
  const conf = landed ? f - SIX.land : -1;
  return (
    <>
      <Cam t={`${shakeAt(f, [{ at: SIX.land, amp: 9 }])} ${cam}`}>
        <Svg>
          <Field f={f} inbox={landed ? 1 : 0} cheer={cheer} />
          <Cricketer pose={POSE.stand} kit={KITS.filter!} x={FIELDER_FAR.x} y={FIELDER_FAR.y} s={0.5} flip />
          <Cricketer pose={POSE.follow} kit={KITS.try!} x={NEAR.x - 40} y={NEAR.y} s={0.95} />
          {!landed ? <Tracer a={{ x: NEAR.x + 50, y: NEAR.y - 170 }} b={STAND} h={520} u={u} ball={16} width={8} color="rgba(255,236,160,0.95)" /> : null}
          <Burst f={f} at={SIX.land} x={STAND.x} y={STAND.y} color="#C9FFE0" r={200} />
          {conf >= 0
            ? Array.from({ length: 40 }, (_, i) => {
                const a = random(`ca${i}`) * Math.PI * 2;
                const v = 6 + random(`cv${i}`) * 14;
                const t = Math.min(conf, 50);
                const x = STAND.x + Math.cos(a) * v * t;
                const y = STAND.y + Math.sin(a) * v * t * 0.6 + 0.25 * t * t;
                return <rect key={i} x={x} y={y} width={14} height={8} fill={[C.gold, "#3CCB7F", C.white, "#4FA3FF"][i % 4]} transform={`rotate(${t * 12 + i * 30} ${x} ${y})`} />;
              })
            : null}
        </Svg>
      </Cam>
      <ScoreStrip f={f} at={-1} label="trywillowrig.com" color={KITS.try!.shirt} dots={[{ at: 0, kind: "run" }, { at: 0, kind: "run" }, { at: 0, kind: "run" }, { at: SIX.land + 2, kind: "six" }]} tag="AAJ" tagColor={C.white} />
      <ReplyCard f={f} at={SIX.reply} name="Priya Nair" text="Haan, Friday ko call karein?" y={700} />
    </>
  );
};

const Brand: React.FC<{ f: number }> = ({ f }) => {
  const cam = camera(f, [{ at: BRAND.cut, s: 1.0, x: 540, y: 960 }, { at: BRAND.cut + 1, s: 1.04, x: 540, y: 940 }], OFFER.cut - BRAND.cut);
  const p = settle(f, BRAND.cut);
  return (
    <>
      <Cam t={cam}>
        <Svg>
          <Field f={f} inbox={1} cheer={0.5} />
        </Svg>
      </Cam>
      <AbsoluteFill style={{ background: "rgba(8,11,20,0.62)" }} />
      <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, transform: `translateY(${(1 - p) * 1500}px)` }}>
        <MailinfraPanel f={f} rows={BRAND.rows.map((r) => tween(f, r, r + 8))} warm={tween(f, BRAND.warm, BRAND.warm + 6, EASE.inOut)} limit={snap(f, BRAND.limit)} logo={1} />
      </div>
    </>
  );
};

const Floodlight: React.FC<{ x: number; flip?: boolean; f: number }> = ({ x, flip = false, f }) => (
  <g transform={`translate(${x} 0) scale(${flip ? -1 : 1} 1)`}>
    <rect x={-8} y={120} width={16} height={1200} fill="#2A2F3C" />
    <rect x={-80} y={60} width={160} height={110} rx={8} fill="#3A4052" />
    {Array.from({ length: 8 }, (_, i) => (
      <circle key={i} cx={-60 + (i % 4) * 40} cy={90 + Math.floor(i / 4) * 50} r={15} fill="#FFF7DA" opacity={0.85 + 0.15 * Math.sin(f * 0.2 + i)} />
    ))}
    <path d="M -80 120 L 500 1100 L 200 1100 Z" fill="rgba(255,246,214,0.06)" />
  </g>
);

const Offer: React.FC<{ f: number }> = ({ f }) => {
  const free = settle(f, OFFER.free - 2);
  const start = settle(f, OFFER.start - 2);
  const url = snap(f, OFFER.url);
  const pay = settle(f, OFFER.pay);
  const kare = tween(f, OFFER.kare, OFFER.kare + 10, EASE.out);
  const cam = camera(f, [{ at: OFFER.cut, s: 1.0, x: 540, y: 960 }, { at: OFFER.cut + 1, s: 1.03, x: 540, y: 930 }], DURATION - OFFER.cut);
  const word = (p: number): React.CSSProperties => ({ display: "inline-block", transform: `translateY(${(1 - Math.min(1, p)) * 60}px)`, opacity: Math.min(1, p * 1.6) });
  return (
    <Cam t={cam}>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, #23304F 0%, #121A2E 45%, #0C1120 100%)" }} />
      <Svg>
        <Floodlight x={60} f={f} />
        <Floodlight x={1020} flip f={f} />
        <rect x={0} y={1180} width={1080} height={740} fill={C.stand} />
        <Crowd f={f} x={-20} y={1200} w={1120} h={720} rows={7} seed="offer" size={32} cheer={0.5} />
        <rect x={0} y={1180} width={1080} height={50} fill={C.ink} />
      </Svg>
      <LedScreen f={f} x={60} y={300} w={960} h={840}>
        <div style={{ position: "absolute", left: 56, top: 46, display: "flex", alignItems: "center", gap: 14 }}>
          {Array.from({ length: 6 }, (_, i) => (
            <div key={i} style={{ width: 34, height: 34, borderRadius: 17, background: i === 5 ? C.gold : C.green, boxShadow: i === 5 ? `0 0 18px ${C.gold}` : "none", transform: `scale(${Math.min(1, snap(f, OFFER.cut + i * 3))})` }} />
          ))}
        </div>
        <svg width={260} height={260} viewBox="-130 -130 260 260" style={{ position: "absolute", right: 20, top: 440, transform: `rotate(${f * 1.5}deg) scale(${Math.min(1, snap(f, OFFER.url + 4))})` }}>
          <Defs />
          <circle r={120} fill="#FFE7A0" opacity={0.12 + 0.06 * Math.sin(f * 0.15)} />
          <Ball x={0} y={0} r={78} />
        </svg>
        <Img src={staticFile("logos/mailinfra-logo-white.svg")} style={{ position: "absolute", right: 56, top: 40, width: 260 }} />
        <div style={{ position: "absolute", left: 56, top: 130, fontFamily: FONT.display, fontWeight: 760, fontSize: 154, color: C.white, letterSpacing: "-0.05em", lineHeight: 0.98 }}>
          <div style={word(free)}>Free mein</div>
          <div style={{ ...word(start), color: C.gold }}>start karo</div>
        </div>
        <div style={{ position: "absolute", left: 56, top: 470, ...word(url) }}>
          <div style={{ display: "inline-block", background: C.white, color: C.ink, borderRadius: 22, padding: "10px 30px 16px", fontFamily: FONT.ui, fontWeight: 800, fontSize: 86, letterSpacing: "-0.035em" }}>mailinfra.co</div>
        </div>
        <div style={{ position: "absolute", left: 56, top: 620, fontFamily: FONT.display, fontWeight: 720, fontSize: 92, lineHeight: 1.04, color: C.white, letterSpacing: "-0.045em", ...word(pay) }}>
          Paise tab,
          <br />
          jab <span style={{ color: kare > 0 ? C.green : C.white, position: "relative" }}>kaam kare<span style={{ position: "absolute", left: 0, bottom: -6, height: 8, width: `${kare * 100}%`, background: C.green, borderRadius: 4 }} /></span>
        </div>
      </LedScreen>
    </Cam>
  );
};

export const PehliBall: React.FC = () => {
  const f = useCurrentFrame();
  const [ready, setReady] = useState(false);
  const [handle] = useState(() => delayRender("fonts"));
  useEffect(() => {
    fontsReady.then(() => setReady(true));
  }, []);
  useLayoutEffect(() => {
    if (ready) continueRender(handle);
  }, [ready, handle]);
  if (!ready) return <AbsoluteFill style={{ background: C.ink }} />;

  let scene: React.ReactNode;
  if (f < LIST.cut) scene = <Hook f={f} />;
  else if (f < CATCH.cut) scene = <List f={f} />;
  else if (f < NAME.cut) scene = <Catch f={f} />;
  else if (f < REVIEW.cut) scene = <Name f={f} />;
  else if (f < ORDER.cut) scene = <Review f={f} />;
  else if (f < RUNS.cut) scene = <Order f={f} />;
  else if (f < REST.cut) scene = <Runs f={f} />;
  else if (f < SHOT.cut) scene = <Rest f={f} />;
  else if (f < SIX.cut) scene = <Shot f={f} />;
  else if (f < BRAND.cut) scene = <Six f={f} />;
  else if (f < OFFER.cut) scene = <Brand f={f} />;
  else scene = <Offer f={f} />;

  const hideCaptions = (f >= CATCH.take && f < NAME.cut) || (f >= OUT.at && f < ORDER.cut) || f >= OFFER.cut;

  return (
    <AbsoluteFill style={{ background: C.ink, overflow: "hidden" }}>
      {scene}
      <ReplayStinger f={f} at={REVIEW.cut} label="REPLAY" />
      <ReplayStinger f={f} at={ORDER.cut} label="NAYI PARI" />
      <Vignette strength={0.3} />
      {f >= BRAND.logo && f < OFFER.cut ? <Wordmark f={f} at={BRAND.logo} x={70} y={150} width={240} variant="white" /> : null}
      {hideCaptions ? null : <Commentary f={f} lines={CAPTIONS} y={f >= REVIEW.cut && f < ORDER.cut ? 1250 : 1196} />}
      <Grain f={f} opacity={0.14} />
    </AbsoluteFill>
  );
};

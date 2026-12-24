import { useEffect, useLayoutEffect, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, useCurrentFrame } from "remotion";
import { fontsReady } from "../../lib/fonts";
import { EASE, FONT, Grain, keys, settle, snap, tween, Vignette } from "../kits/premium";
import {
  alpha,
  BigWord,
  buzz,
  CoachLine,
  CoachPanel,
  DOMAIN,
  EnvelopeStack,
  Header,
  IconMoon,
  IconReply,
  IconRings,
  IconShield,
  IconWhistle,
  InjuryBadge,
  Invoice,
  Legend,
  Logo,
  Medal,
  mix,
  PaceDial,
  Pill,
  ReplyCard,
  Ring,
  Ripples,
  SoftPulse,
  Sparks,
  SW,
  Sweep,
  type Wd,
  WatchCase,
  Wrist,
} from "../kits/smartwatch-rings-pro";
import { ACH, ALERT, ALLIN, CLOSED, COACH, CTA, DURATION, FILTER, INJURED, PLAN, range, REST, RIPPLES } from "./timing";

const RC = { x: 470, y: 500, r: 300, w: 112 };
const R3 = { x: 470, y: 462, w: 84, r: [296, 200, 104] as const };
const DOMAIN_COLORS = [SW.mint, SW.sky, SW.violet] as const;
const DOMAIN_NAMES = [DOMAIN.try, DOMAIN.get, DOMAIN.email] as const;
const REPLY_TEXT = "Love this. Call Friday?";

const chunk = (f: number, parts: Wd[][]) => {
  let cur = parts[0]!;
  for (const p of parts) if (f >= p[0]!.at - 6) cur = p;
  return cur;
};

const mainFill = (f: number) => {
  if (f < FILTER.snap) return keys(f, [[0, 0.22], [ALLIN.go, 0.24], [ALLIN.lap + 2, 1.04], [ALLIN.list, 1.12], [ALLIN.day - 6, 1.86], [ALLIN.day + 10, 2.16], [ALERT.cut, 2.62], [FILTER.snap - 2, 2.82]], (t) => EASE.inOut(t));
  return 2.82 * (1 - tween(f, FILTER.snap, FILTER.snap + 8, EASE.in));
};

const RingFace: React.FC<{ f: number }> = ({ f }) => {
  const p = mainFill(f);
  const filter = f >= FILTER.cut;
  const heat = Math.min(1, Math.max(0, p - 0.9) / 1.6);
  const n = 1 + ALLIN.adds.filter((t) => f >= t).length;
  const stackOut = filter ? tween(f, FILTER.shield - 6, FILTER.shield + 6, EASE.in) : 0;
  const shield = filter ? snap(f, FILTER.shield) : 0;
  const stamp = f < FILTER.snap ? 0 : settle(f, FILTER.snap);
  const words = filter ? range(23, 28, (i) => (i === 25 || i === 26 ? { color: SW.red } : {})) : f < ALLIN.cut ? range(0, 6, (i) => (i === 4 ? { color: SW.ember } : {})) : chunk(f, [range(7, 11, (i) => (i >= 10 ? { color: SW.hot } : {})), range(12, 16, (i) => (i >= 15 ? { color: SW.hot } : {}))]);
  const empty = f >= FILTER.snap;
  return (
    <>
      <Header
        f={f}
        icon={<IconRings colors={[mix(SW.ember, SW.red, heat)]} />}
        label={filter ? DOMAIN.main : "Today"}
        right={f >= ALLIN.day ? <Pill text="Day one" color={SW.hot} /> : f >= ALLIN.cut ? <Pill text="All in" color={SW.hot} /> : <Pill text="Goal: a few" color={SW.ember} solid={false} />}
      />
      <Ring cx={RC.x} cy={RC.y} r={RC.r} w={RC.w} p={p} colors={[SW.ember, SW.hot, SW.red]} track={empty ? alpha(SW.red, 0.16 + 0.1 * (1 - tween(f, FILTER.snap, FILTER.snap + 20))) : alpha(SW.ember, 0.2)} glow={heat * (empty ? 0 : 1)} glowColor={SW.red} />
      {stackOut < 1 ? (
        <div style={{ position: "absolute", left: RC.x - 75 * 0.9, top: RC.y - 150, transform: `translateY(${stackOut * 260}px)`, opacity: 1 - stackOut }}>
          <EnvelopeStack f={f} n={n} at={[-100, ...ALLIN.adds]} s={0.9} color={n > 4 ? mix(SW.white, "#FFD9C9", heat) : SW.white} />
        </div>
      ) : null}
      {stackOut < 1 ? (
        <div style={{ position: "absolute", left: RC.x - 200, width: 400, top: RC.y + 40, textAlign: "center", fontFamily: FONT.ui, fontWeight: 650, fontSize: 42, color: SW.dim, opacity: 1 - stackOut }}>{DOMAIN.main}</div>
      ) : null}
      {filter && f >= FILTER.shield - 2 ? (
        <div style={{ position: "absolute", left: RC.x - 130, top: RC.y - 160, transform: `translateY(${(1 - shield) * -420}px)` }}>
          <IconShield stamp={stamp} />
        </div>
      ) : null}
      <Sparks f={f} at={ALLIN.lap} cx={RC.x} cy={RC.y - RC.r} color={SW.ember} />
      <CoachLine f={f} words={words} y={884} size={66} />
      <div style={{ position: "absolute", left: 96, top: 1078 }}>
        <Pill text={`From ${DOMAIN.main}`} color={filter ? SW.red : SW.ember} solid={false} size={40} />
      </div>
    </>
  );
};

const AlertFace: React.FC<{ f: number }> = ({ f }) => {
  const needle = keys(f, [[ALERT.cut, 0.7], [ALERT.slow + 4, 0.9], [ALERT.fast, 0.93], [ALERT.fast + 6, 0.985]], EASE.out);
  const hot = tween(f, ALERT.fast, ALERT.fast + 8);
  return (
    <>
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 90% 70% at 50% 30%, ${mix("#3A0A10", "#5A0E16", hot)}, #120306)` }} />
      <SoftPulse f={f} at={[ALERT.slow, ALERT.fast]} color={SW.red} peak={0.42} />
      <Header f={f} icon={<IconWhistle color={SW.red} />} label="Coach" color={SW.white} right={<Pill text="Pace" color={SW.red} />} />
      {f >= ALERT.fast - 12 ? <BigWord f={f} at={ALERT.fast - 12} lines={["Too", "fast."]} y={150} size={200} color={SW.red} /> : <BigWord f={f} at={ALERT.cut - 14} lines={["Slow", "down,"]} y={150} size={200} />}
      <PaceDial f={f} cx={470} cy={950} r={330} needle={needle} hot={hot} />
      <div style={{ position: "absolute", left: 100, top: 1022, width: 740, display: "flex", justifyContent: "space-between", fontFamily: FONT.ui, fontWeight: 700, fontSize: 42 }}>
        <span style={{ color: SW.green }}>Easy</span>
        <span style={{ color: SW.red }}>Too fast</span>
      </div>
    </>
  );
};

const InjuredFace: React.FC<{ f: number }> = ({ f }) => {
  const inv = settle(f, INJURED.invoice);
  const stamp = f < INJURED.stamp ? 0 : settle(f, INJURED.stamp);
  return (
    <>
      <Header f={f} icon={<IconRings colors={[SW.red]} />} label={DOMAIN.main} right={<Pill text="In spam" color={SW.red} ink={SW.white} />} />
      <Ring cx={RC.x} cy={RC.y} r={RC.r} w={RC.w} p={0} colors={[SW.red]} track={alpha(SW.red, 0.18)} />
      {f < INJURED.badge ? (
        <div style={{ position: "absolute", left: RC.x - 130, top: RC.y - 160, transform: `scale(${1 - 0.15 * tween(f, INJURED.badge - 10, INJURED.badge)})` }}>
          <IconShield stamp={1} />
        </div>
      ) : null}
      {f >= INJURED.invoice - 1 ? (
        <div style={{ position: "absolute", left: 560, top: 470, transform: `translate(${(1 - inv) * -200}px, ${(1 - inv) * -40}px) rotate(${4 + inv * 8}deg)`, opacity: Math.min(1, inv * 3) }}>
          <Invoice s={0.92} stamp={stamp} />
        </div>
      ) : null}
      <div style={{ position: "absolute", left: RC.x - 171 - (f >= INJURED.invoice ? 60 * inv : 0), top: RC.y - 200 }}>
        <InjuryBadge f={f} at={INJURED.badge} s={0.9} />
      </div>
      <CoachLine f={f} words={range(29, 36, (i) => (i === 34 ? { color: SW.red } : i >= 35 ? { color: SW.red } : {}))} y={884} size={66} />
      <div style={{ position: "absolute", left: 96, top: 1078, display: "flex", gap: 16 }}>
        <Pill text={`From ${DOMAIN.main}`} color={SW.red} solid={false} size={40} />
      </div>
    </>
  );
};

const domainFill = (f: number, i: number) => {
  const steps = [...PLAN.todaySteps, ...PLAN.tomorrowSteps];
  const base = steps.reduce((s, t) => s + tween(f, t + i * 3, t + i * 3 + 9) * (0.68 / 6), 0);
  const c = CLOSED.close[i]!;
  return base + (1 - 0.68) * tween(f, CLOSED.ring[i]!, c, EASE.inOut);
};

const PlanFace: React.FC<{ f: number }> = ({ f }) => {
  const closedScene = f >= CLOSED.cut;
  const pill = closedScene ? <Pill text="Every day" color={SW.green} /> : f >= PLAN.tomorrow ? <Pill text="Tomorrow" color={SW.sky} /> : f >= PLAN.today ? <Pill text="Today" color={SW.mint} /> : <Pill text="Week one" color={SW.white} solid={false} />;
  const words = chunk(f, [range(37, 41, (i) => (i >= 40 ? { color: SW.mint } : {})), range(42, 44), range(45, 51, (i) => (i === 50 || i === 51 ? { color: SW.mint } : {})), range(52, 55), range(56, 59, (i) => (i === 58 ? { color: SW.sky } : {}))]);
  return (
    <>
      <Header f={f} icon={<IconRings />} label="Training plan" right={pill} />
      {R3.r.map((r, i) => {
        const lit = tween(f, PLAN.lit[i]!, PLAN.lit[i]! + 10);
        const c = DOMAIN_COLORS[i]!;
        const close = CLOSED.close[i]!;
        const pulse = f >= close ? Math.max(0, 1 - (f - close) / 40) : 0;
        return <Ring key={i} cx={R3.x} cy={R3.y} r={r} w={R3.w} p={domainFill(f, i)} colors={[c]} track={alpha(c, 0.16 + 0.16 * lit)} glow={pulse + lit * (1 - tween(f, PLAN.lit[i]! + 10, PLAN.lit[i]! + 30)) * 0.6 + (f >= CLOSED.close[2] + 20 ? 0.25 : 0)} glowColor={c} />;
      })}
      {CLOSED.close.map((t, i) => (
        <Sparks key={i} f={f} at={t} cx={R3.x} cy={R3.y - R3.r[i]!} color={DOMAIN_COLORS[i]!} n={12} spread={160} />
      ))}
      <Legend
        f={f}
        y={818}
        rows={DOMAIN_NAMES.map((label, i) => ({ color: DOMAIN_COLORS[i]!, label, status: f >= PLAN.today ? "Warming up" : "Small goal", statusAt: PLAN.goal + i * 3, closedAt: CLOSED.close[i], at: PLAN.cut - 12 - i * 2 }))}
      />
      {closedScene ? (
        CLOSED.ring.map((t, k) => (f >= t - 2 && (k === 2 || f < CLOSED.ring[k + 1]! - 2) ? <BigWord key={k} f={f} at={t - 2} lines={["Ring closed."]} y={1016} size={116} color={DOMAIN_COLORS[k]!} /> : null))
      ) : (
        <CoachLine f={f} words={words} y={1022} size={58} />
      )}
    </>
  );
};

const RestFace: React.FC<{ f: number }> = ({ f }) => {
  const m = settle(f, REST.cut - 14);
  return (
    <>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 80% 60% at 50% 35%, #141A3A, #04050B)" }} />
      <Header f={f} icon={<IconRings colors={[SW.rest]} />} label={DOMAIN.main} right={<Pill text="Resting" color={SW.rest} />} />
      <Ring cx={R3.x} cy={R3.y} r={296} w={84} p={0} colors={[SW.rest]} track={alpha(SW.rest, 0.2)} glow={0.2} glowColor={SW.rest} />
      <div style={{ position: "absolute", left: R3.x - 160, top: R3.y - 150, transform: `scale(${0.85 + 0.15 * m}) translateY(${Math.sin(f * 0.05) * 6}px)`, opacity: m }}>
        <IconMoon s={1.1} f={f} />
      </div>
      <BigWord f={f} at={REST.cut - 12} lines={["Rest day."]} y={836} size={130} color={SW.white} />
      <CoachLine f={f} words={range(60, 63, (i) => (i === 63 ? { color: SW.rest } : {}))} y={1000} size={58} />
    </>
  );
};

const AchieveFace: React.FC<{ f: number }> = ({ f }) => {
  const lab = settle(f, ACH.cut - 10);
  return (
    <>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 80% 55% at 50% 30%, #2A200A, #050403)" }} />
      <Header f={f} icon={<IconRings colors={[SW.gold]} />} label="Achievement" color={SW.gold} right={null} />
      <Logo f={f} at={ACH.logo} x={600} y={58} width={250} />
      <div style={{ position: "absolute", left: 470 - 218, top: 150 }}>
        <Medal f={f} at={ACH.cut - 8} s={0.95} icon={<IconReply s={1.1} />} />
      </div>
      <Sparks f={f} at={ACH.cut} cx={470} cy={370} color={SW.gold} n={18} spread={330} />
      <div style={{ position: "absolute", left: 0, width: 940, top: 610, textAlign: "center", fontFamily: FONT.ui, fontWeight: 700, fontSize: 46, color: SW.gold, opacity: lab, letterSpacing: "0.01em" }}>New achievement</div>
      <BigWord f={f} at={ACH.cut - 6} lines={["First reply"]} x={0} w={940} align="center" y={672} size={132} color={SW.white} />
      <ReplyCard f={f} at={ACH.reply} name="Daniel Okafor" body={REPLY_TEXT} y={868} />
    </>
  );
};

const CoachFace: React.FC<{ f: number }> = ({ f }) => (
  <>
    <Header f={f} icon={<IconWhistle color={SW.green} />} label="Your coach" right={<Pill text="On" color={SW.green} />} />
    <Logo f={f} at={COACH.cut - 14} x={96} y={160} width={420} />
    <CoachPanel
      f={f}
      y={290}
      rows={[
        ...DOMAIN_NAMES.map((label, i) => ({ label, state: "Healthy", color: DOMAIN_COLORS[i]!, at: COACH.rows[i]! })),
        { label: DOMAIN.main, state: "Resting", color: SW.rest, at: COACH.rows[3] },
      ]}
    />
    <CoachLine f={f} words={range(74, 77, (i) => (i === 74 ? { color: SW.green } : {}))} y={826} size={76} />
    <div style={{ position: "absolute", left: 96, top: 1064, display: "flex", gap: 16 }}>
      <Pill text="Rings closed" color={SW.mint} solid={false} size={40} icon={<IconRings s={0.8} />} />
    </div>
  </>
);

const CtaFace: React.FC<{ f: number }> = ({ f }) => {
  const url = settle(f, CTA.cut - 10);
  const line = tween(f, CTA.url + 2, CTA.url + 22, EASE.inOut);
  const pay = range(82, 87);
  const breathe = 0.5 + 0.5 * Math.sin((f - CTA.cut) * 0.09);
  return (
    <>
      <Header f={f} icon={<IconRings />} label="Mailinfra" right={<Pill text="Ready" color={SW.green} />} />
      <BigWord f={f} at={CTA.cut - 12} lines={["Start", "free"]} y={140} size={220} />
      <div style={{ position: "absolute", left: 96, top: 608, overflow: "hidden", paddingBottom: 16 }}>
        <div style={{ fontFamily: FONT.display, fontWeight: 740, fontSize: 118, letterSpacing: "-0.05em", color: SW.ember, lineHeight: 1, transform: `translateY(${(1 - url) * 110}%)` }}>mailinfra.co</div>
        <div style={{ height: 10, borderRadius: 5, background: SW.ember, width: `${line * 100}%`, marginTop: 12 }} />
      </div>
      <div style={{ position: "absolute", left: 96, top: 792, width: 760, fontFamily: FONT.serif, fontStyle: "italic", fontSize: 88, lineHeight: 1.02, color: SW.white }}>
        {pay.map((wd, k) => (
          <span key={k} style={{ display: "inline-block", marginRight: "0.22em", color: f >= wd.at - 2 ? SW.white : SW.dim }}>
            {wd.text}
          </span>
        ))}
      </div>
      <div style={{ position: "absolute", left: 96, top: 1032, width: 748, height: 118, borderRadius: 999, background: SW.green, display: "flex", alignItems: "center", justifyContent: "center", gap: 20, boxShadow: `0 0 ${30 + 30 * breathe}px ${alpha(SW.green, 0.25 + 0.2 * breathe)}` }}>
        <IconRings colors={[SW.oled, SW.oled, SW.oled]} s={1} />
        <span style={{ fontFamily: FONT.ui, fontWeight: 750, fontSize: 50, color: SW.oled, letterSpacing: "-0.01em" }}>Tap to start</span>
      </div>
    </>
  );
};

const SCENES = [
  { at: 0, s: 1.08 },
  { at: ALLIN.cut, s: 1.1 },
  { at: ALERT.cut, s: 1.13 },
  { at: FILTER.cut, s: 1.1 },
  { at: INJURED.cut, s: 1.12 },
  { at: PLAN.cut, s: 1.08 },
  { at: REST.cut, s: 1.11 },
  { at: CLOSED.cut, s: 1.09 },
  { at: ACH.cut, s: 1.12 },
  { at: COACH.cut, s: 1.09 },
  { at: CTA.cut, s: 1.08 },
];

const cam = (f: number) => {
  let k = 0;
  for (let i = 0; i < SCENES.length; i++) if (f >= SCENES[i]!.at) k = i;
  const sc = SCENES[k]!;
  const end = SCENES[k + 1]?.at ?? DURATION;
  const u = (f - sc.at) / Math.max(1, end - sc.at);
  return { s: sc.s + 0.014 * EASE.inOut(Math.min(1, u)), x: Math.sin(f * 0.006) * 4 };
};

export const CloseRings: React.FC = () => {
  const f = useCurrentFrame();
  const [ready, setReady] = useState(false);
  const [handle] = useState(() => delayRender("fonts"));
  useEffect(() => {
    fontsReady.then(() => setReady(true));
  }, []);
  useLayoutEffect(() => {
    if (ready) continueRender(handle);
  }, [ready, handle]);
  if (!ready) return <AbsoluteFill style={{ background: SW.oled }} />;

  const c = cam(f);
  const face =
    f < ALERT.cut ? (
      <RingFace f={f} />
    ) : f < FILTER.cut ? (
      <AlertFace f={f} />
    ) : f < INJURED.cut ? (
      <RingFace f={f} />
    ) : f < PLAN.cut ? (
      <InjuredFace f={f} />
    ) : f < REST.cut ? (
      <PlanFace f={f} />
    ) : f < CLOSED.cut ? (
      <RestFace f={f} />
    ) : f < ACH.cut ? (
      <PlanFace f={f} />
    ) : f < COACH.cut ? (
      <AchieveFace f={f} />
    ) : f < CTA.cut ? (
      <CoachFace f={f} />
    ) : (
      <CtaFace f={f} />
    );
  const bezel = f >= ALERT.cut && f < PLAN.cut ? alpha(SW.red, 0.7) : f >= ACH.cut && f < COACH.cut ? alpha(SW.gold, 0.7) : f >= PLAN.cut && f < ACH.cut ? alpha(SW.mint, 0.5) : undefined;
  const cuts = [ALLIN.cut, ALERT.cut, FILTER.cut, INJURED.cut, PLAN.cut, REST.cut, CLOSED.cut, ACH.cut, COACH.cut, CTA.cut];
  const ripColor = (t: number) => (t === ALERT.slow || t === ALERT.fast || t === FILTER.snap || t === INJURED.badge ? "255,120,110" : t === ACH.cut + 2 ? "255,220,140" : "255,244,232");

  return (
    <AbsoluteFill style={{ background: "#6E412C", overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `translateX(${c.x}px) scale(${c.s})`, transformOrigin: "540px 840px" }}>
        <Wrist f={f} />
        {RIPPLES.map((t) => (
          <Ripples key={t} f={f} at={[t]} color={ripColor(t)} />
        ))}
        <WatchCase f={f} dx={buzz(f, RIPPLES)} bezelGlow={bezel}>
          {face}
          {cuts.map((t) => (
            <Sweep key={t} f={f} at={t} />
          ))}
        </WatchCase>
      </AbsoluteFill>
      <Vignette strength={0.26} color="30,12,4" />
      <Grain f={f} opacity={0.13} />
    </AbsoluteFill>
  );
};

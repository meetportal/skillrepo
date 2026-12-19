import type { CSSProperties, ReactNode } from "react";
import { AbsoluteFill, Sequence, useCurrentFrame } from "remotion";
import { Grain } from "../../kinetic/stage";
import { C, SANS, SERIF } from "../../lib/brand";
import { EndCard } from "./endcard";
import { clamp, drift, expoIn, expoOut, inOut, mix, ramp, snap } from "../../v3/motion";
import { CW, FS, K, LH, Line, Out, Tab, Win, spin, type Seg } from "./term";
import { CUT, END_AT, t, tEnd } from "./timing";
import { CHECK_PROMPT, ENTER, PROMPT, RECHECK_ENTER, TYPED, shown } from "./typing";

type Box = { x: number; y: number; w: number; h: number };
const MAIN: Box = { x: 64, y: 300, w: 952, h: 1400 };
const CHECK: Box = { x: 64, y: 380, w: 952, h: 930 };
const OX = MAIN.x + 44;
const OY = MAIN.y + 92 + 34;
const mainRect = (f: number): Box => {
  const g = ramp(f, ENTER - 2, t(28) + 12, inOut);
  return { x: 64, y: mix(380, 300, g), w: 952, h: mix(790, 1400, g) };
};
const clipFor = (r: Box, top = 94) => `inset(${r.y + top}px ${1080 - r.x - r.w}px ${1920 - r.y - r.h + 82}px ${r.x}px)`;

type Cam = { cx: number; cy: number; s: number; r: number; rx: number; blur: number; dim: number; dx: number; dy: number };

const follow = (f: number, keys: [number, number][], dur = 12, ease: (x: number) => number = inOut) => {
  let v = keys[0]?.[1] ?? 0;
  for (const [at, to] of keys) {
    if (f < at) break;
    v = mix(v, to, ease(clamp((f - at) / dur)));
  }
  return v;
};

const camStyle = (c: Cam, perspective = false): CSSProperties => ({
  position: "absolute",
  left: 0,
  top: 0,
  width: 1080,
  height: 1920,
  transformOrigin: "0 0",
  transform: `translate(${540 + c.dx}px, ${960 + c.dy}px)${perspective ? ` rotateX(${c.rx}deg)` : ""} rotate(${c.r}deg) scale(${c.s}) translate(${-c.cx}px, ${-c.cy}px)`,
  filter: c.blur > 0.05 || c.dim < 0.999 ? `blur(${c.blur}px) brightness(${c.dim})` : undefined,
});

const stateOf = (f: number) => (f < ENTER ? "bad" : f < RECHECK_ENTER + 6 ? "run" : "good");

const Status: React.FC<{ f: number }> = ({ f }) => {
  const s = stateOf(f);
  const color = s === "bad" ? K.red : s === "run" ? K.blue : K.green;
  const label = s === "bad" ? "not set up" : s === "run" ? `setting up ${spin(f)}` : "all green";
  return (
    <div style={{ display: "flex", alignItems: "center", width: "100%", height: "100%", fontFamily: "TermMono", fontSize: 36, fontWeight: 700 }}>
      <div style={{ height: "100%", display: "flex", alignItems: "center", padding: "0 28px", background: K.orange, color: C.ink, fontSize: 40 }}>mailinfra</div>
      <div style={{ display: "flex", alignItems: "center", gap: 14, padding: "0 30px", color }}>
        <div style={{ width: 16, height: 16, borderRadius: 8, background: color, boxShadow: `0 0 14px ${color}` }} />
        {label}
      </div>
    </div>
  );
};

const promptSegs = (cmd: string): Seg[] => [
  { text: "~/outbound", color: K.blue, weight: 700 },
  { text: " $ ", color: K.orange, weight: 800 },
  { text: cmd, color: K.text },
];

const Ambient: React.FC<{ f: number }> = ({ f }) => {
  const red = ramp(f, CUT.check, CUT.check + 20) * (1 - ramp(f, CUT.setup, CUT.setup + 20));
  const green = ramp(f, RECHECK_ENTER, RECHECK_ENTER + 20);
  const key = (color: string, a: number) => `radial-gradient(900px 700px at 540px -120px, ${color}${Math.round(clamp(a) * 255)
    .toString(16)
    .padStart(2, "0")} 0%, rgba(0,0,0,0) 75%)`;
  const whip = ramp(f, CUT.dns - 4, CUT.dns + 6, expoIn) * (1 - ramp(f, CUT.dns + 4, CUT.dns + 14, expoOut));
  const px = -f * 0.6 - whip * 300;
  const py = -f * 0.35;
  return (
    <AbsoluteFill style={{ background: "linear-gradient(180deg, #0B1428 0%, #050811 55%, #03050A 100%)" }}>
      <AbsoluteFill style={{ background: [key(K.blue, (1 - red) * (1 - green) * 0.28), key(K.red, red * 0.3), key(K.green, green * 0.26)].join(", ") }} />
      <div style={{ position: "absolute", inset: -200, opacity: 0.07, backgroundImage: "radial-gradient(#FFFFFF 2px, transparent 3px)", backgroundSize: "48px 48px", transform: `translate(${px % 48}px, ${py % 48}px)` }} />
      <div style={{ position: "absolute", inset: -200, opacity: 0.05, backgroundImage: "radial-gradient(#FFFFFF 3px, transparent 4px)", backgroundSize: "120px 120px", transform: `translate(${(px * 1.8) % 120}px, ${(py * 1.8) % 120}px)` }} />
    </AbsoluteFill>
  );
};

const PromptLine: React.FC<{ f: number }> = ({ f }) => {
  const n = shown(TYPED.setup, f);
  const typing = n > 0 && n < TYPED.setup.text.length;
  const flash = f >= ENTER ? 1 - clamp((f - ENTER) / 14) : 0;
  return (
    <div style={{ position: "absolute", left: -18, right: -18, top: P * LH, padding: "0 18px", borderRadius: 10, background: flash > 0 ? `rgba(74,142,219,${0.28 * flash})` : undefined }}>
      <Line f={f} segs={promptSegs(TYPED.setup.text)} count={PROMPT.length + n} cursor={f < ENTER ? (typing ? "solid" : "blink") : "none"} />
    </div>
  );
};

const tick = (f: number, at: number, doneAt: number) => (f >= doneAt ? { text: "✓", color: K.green, glow: true } : { text: spin(f - at), color: K.amber });

const P = 5;

const History: React.FC<{ f: number }> = ({ f }) => (
  <div style={{ opacity: 0.82 }}>
    <Line f={f} segs={[...promptSegs("./send list.csv").slice(0, 2).map((x) => ({ ...x, color: K.dim })), { text: "./send list.csv", color: K.mid }]} />
    <Line f={f} segs={[{ text: "  from      ", color: K.dim }, { text: "yourbrand.co", color: K.mid }]} />
    <Line f={f} segs={[{ text: "  status    ", color: K.dim }, { text: "sent", color: K.mid }]} />
    <Line f={f} segs={[{ text: "  replies   ", color: K.dim }, { text: "none", color: K.red }]} />
  </div>
);

const SetupLog: React.FC<{ f: number; base: number; live: boolean }> = ({ f, base, live }) => {
  const at = (v: number) => (live ? v : -999);
  const g = live ? f : 99999;
  const domain = (i: number, branch: string, name: string, when: number): ReactNode => (
    <Out f={f} at={at(when)} i={base + i}>
      <Line f={f} segs={[{ text: `  ${branch} `, color: K.dim }, { text: name.padEnd(16), color: K.text }, g >= when + 6 ? { text: "✓ new", color: K.green, glow: live } : { text: spin(f), color: K.amber }]} />
    </Out>
  );
  return (
    <>
      <Out f={f} at={at(t(24))} i={base}>
        <Line f={f} segs={[{ text: "◆ ", color: K.blue, glow: true }, { text: "Mail Infra", color: K.text, weight: 800 }, { text: "  setup started", color: K.dim }]} />
      </Out>
      <Out f={f} at={at(t(26))} i={base + 1}>
        <Line f={f} segs={[{ text: "▸ ", color: K.orange }, { text: "provisioning domains  ", color: K.mid }, tick(g, t(26), t(28) + 14)]} />
      </Out>
      <Out f={f} at={at(t(27))} i={base + 2}>
        <Line f={f} segs={[{ text: "  domains/", color: K.blue, weight: 700 }]} />
      </Out>
      {domain(3, "├─", "getyourbrand.co", t(28) - 6)}
      {domain(4, "├─", "tryyourbrand.co", t(28))}
      {domain(5, "└─", "yourbrandhq.co", t(28) + 6)}
      <Out f={f} at={at(CUT.split - 4)} i={base + 6}>
        <Line f={f} segs={[{ text: "▸ ", color: K.orange }, { text: "warming inboxes  ", color: K.mid }, live ? { text: spin(f), color: K.amber } : { text: "✓", color: K.green }]} />
      </Out>
    </>
  );
};

const MainContent: React.FC<{ f: number }> = ({ f }) => {
  const out = ramp(f, CUT.split - 6, CUT.split + 2, expoIn);
  return (
    <div style={{ position: "absolute", left: OX, top: mainRect(f).y + 126, width: 912, height: 1300, transform: `translateY(${-out * 260}px)`, opacity: 1 - out }}>
      <History f={f} />
      <PromptLine f={f} />
      <SetupLog f={f} base={P + 2} live />
    </div>
  );
};

const INBOXES = ["ana@getyourbrand.co", "ravi@tryyourbrand.co", "meera@yourbrandhq.co"];
const SPARK = "▁▂▂▃▃▄▄▅▅▆▆▇▇▇";

const SplitPanes: React.FC<{ f: number }> = ({ f }) => {
  if (f < CUT.split - 2 || f > CUT.dns + 2) return null;
  const leave = 1;
  const top = MAIN.y + 92 + 22;
  const bottom = MAIN.y + MAIN.h - 80 - 22;
  const gap = 18;
  const h = (bottom - top - gap * 2) / 3;
  return (
    <>
      {INBOXES.map((mail, k) => {
        const a = snap(f - (CUT.split + 1 + k * 4));
        const fill = ramp(f, CUT.split + 6 + k * 4, t(31) - 4 + k * 3, inOut);
        const warm = f >= t(31) - 2 + k * 3;
        const cells = Math.round(fill * 14);
        const sparkN = Math.round(fill * SPARK.length);
        const dot = warm ? K.green : K.amber;
        return (
          <div
            key={mail}
            style={{
              position: "absolute",
              left: MAIN.x + 22,
              width: MAIN.w - 44,
              top: top + k * (h + gap),
              height: h,
              borderRadius: 22,
              background: warm ? "rgba(61,220,154,0.07)" : "rgba(255,255,255,0.035)",
              border: `2px solid ${warm ? "rgba(61,220,154,0.35)" : K.edge}`,
              opacity: clamp(a) * leave,
              transform: `translateY(${(1 - a) * 80}px) scale(${0.96 + 0.04 * a})`,
              padding: "26px 34px",
            }}
          >
            <Line f={f} segs={[{ text: "● ", color: dot, glow: true }, { text: mail, color: K.text, weight: 700 }]} />
            <div style={{ height: 14 }} />
            <Line f={f} segs={[{ text: "warming ", color: K.dim }, { text: "[", color: K.dim }, { text: "■".repeat(cells), color: warm ? K.green : K.amber, glow: true }, { text: "□".repeat(14 - cells), color: "#2A3348" }, { text: "]", color: K.dim }]} />
            <div style={{ height: 14 }} />
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <Line f={f} segs={[{ text: "volume  ", color: K.dim }, { text: SPARK.slice(0, sparkN), color: warm ? K.green : K.blue, glow: true }]} />
              {warm ? (
                <div style={{ transform: `scale(${snap(f - (t(31) - 2 + k * 3))})` }}>
                  <Line f={f} segs={[{ text: " warm ✓ ", color: C.ink, weight: 800, bg: K.green }]} />
                </div>
              ) : null}
            </div>
          </div>
        );
      })}
    </>
  );
};

const stream = (text: string, f: number, at: number, cpf = 3) => text.slice(0, Math.max(0, Math.floor((f - at) * cpf)));

const Record: React.FC<{ f: number; i: number; at: number; name: string; value: string[] }> = ({ f, i, at, name, value }) => {
  const total = value.reduce((a, v) => a + v.length, 0);
  const done = at + 2 + Math.ceil(total / 3);
  let offset = 0;
  return (
    <>
      <Out f={f} at={at} i={i}>
        <Line f={f} segs={[{ text: "TXT  ", color: K.orange, weight: 800 }, { text: name.padEnd(17), color: K.blue, weight: 700 }, f >= done ? { text: "✓", color: K.green, glow: true } : { text: spin(f), color: K.amber }]} />
      </Out>
      {value.map((v, k) => {
        const start = at + 2 + offset / 3;
        offset += v.length;
        const shownText = stream(v, f, start);
        const typing = f >= start && f < start + Math.ceil(v.length / 3);
        return (
          <Out key={k} f={f} at={Math.floor(start)} i={i + 1 + k}>
            <Line f={f} segs={[{ text: shownText, color: f >= done ? K.text : K.mid }]} cursor={typing ? "solid" : "none"} cursorColor={K.green} />
          </Out>
        );
      })}
    </>
  );
};

const meter = (f: number, k: number) => {
  const p = ramp(f, t(38) + k * 3, t(40) + 4 + k * 3, inOut);
  const fill = Math.round(mix(12, 7, p) + (p < 0.02 ? Math.round(Math.sin(f * 0.9 + k) * 0.6) : 0));
  const color = fill > 8 ? K.red : fill > 7 ? K.amber : K.green;
  const safe = f >= t(41) + k * 3;
  const segs: Seg[] = [
    { text: "[", color: K.dim },
    { text: "█".repeat(Math.min(fill, 12)), color, glow: true },
    { text: "·".repeat(Math.max(0, 12 - fill)), color: "#3A4560" },
    { text: "] ", color: K.dim },
    safe ? { text: "safe", color: K.green, weight: 800, glow: true } : { text: fill > 8 ? "over" : "    ", color: K.red, weight: 800 },
  ];
  return segs;
};

const D = 1;

const DnsContent: React.FC<{ f: number }> = ({ f }) => {
  const scroll = ramp(f, CUT.green - 2, CUT.green + 16, inOut) * (D + 13) * LH;
  const recheck = shown(TYPED.recheck, f);
  const sum: [string, string][] = [
    ["domains", "separate"],
    ["warm-up", "done"],
    ["spf", "set"],
    ["dkim", "set"],
    ["dmarc", "set"],
    ["limits", "safe"],
  ];
  return (
    <div style={{ position: "absolute", left: OX, top: OY, width: 912, height: 1400, transform: `translateY(${-scroll}px)` }}>
      <div style={{ opacity: 0.5 }}>
        <Line f={f} segs={[...promptSegs("mailinfra setup").slice(0, 2).map((x) => ({ ...x, color: K.dim })), { text: "mailinfra setup", color: K.mid }]} />
      </div>
      <Out f={f} at={CUT.dns - 2} i={D}>
        <Line f={f} segs={[{ text: "▸ ", color: K.orange }, { text: "writing DNS records  ", color: K.mid }, tick(f, t(32), t(36) - 6)]} />
      </Out>
      <Record f={f} i={D + 2} at={t(34) - 6} name="@" value={["v=spf1 include:", "  _spf.yourbrand.co ~all"]} />
      <Record f={f} i={D + 5} at={t(35) - 2} name="mail._domainkey" value={["v=DKIM1; k=rsa; p=MIIB…"]} />
      <Record f={f} i={D + 7} at={t(35) + 10} name="_dmarc" value={["v=DMARC1; p=quarantine"]} />
      <Out f={f} at={t(36)} i={D + 9}>
        <Line f={f} segs={[{ text: "▸ ", color: K.orange }, { text: "limits per inbox", color: K.mid }]} />
      </Out>
      {["ana", "ravi", "meera"].map((n, k) => (
        <Out key={n} f={f} at={t(37) + k * 3} i={D + 10 + k}>
          <Line f={f} segs={[{ text: n.padEnd(7), color: K.text, weight: 700 }, ...meter(f, k)]} />
        </Out>
      ))}
      {f >= CUT.green ? (
        <div style={{ position: "absolute", top: (D + 13) * LH, left: 0, right: 0 }}>
          <Line f={f} segs={promptSegs(TYPED.recheck.text)} count={PROMPT.length + recheck} cursor={f < RECHECK_ENTER ? "solid" : "none"} />
        </div>
      ) : null}
      {sum.map(([k, v], i) => (
        <Out key={k} f={f} at={RECHECK_ENTER + 2 + i * 2} i={D + 14 + i}>
          <Line f={f} segs={[{ text: "✓ ", color: K.green, glow: true, weight: 800 }, { text: k.padEnd(10), color: K.text, weight: 700 }, { text: v, color: K.green, glow: true }]} />
        </Out>
      ))}
      <Out f={f} at={RECHECK_ENTER + 16} i={D + 21}>
        <Line f={f} segs={promptSegs("")} cursor="blink" cursorColor={K.green} />
      </Out>
    </div>
  );
};

const CheckContent: React.FC<{ f: number }> = ({ f }) => {
  const n = shown(TYPED.check, f);
  const enter = (TYPED.check.times[TYPED.check.times.length - 1] ?? 0) + 3;
  const x = (at: number) => ({ text: f >= at ? "✕ " : "  ", color: K.red, weight: 800, glow: true });
  const spamN = shown(TYPED.spam, f);
  const row = (i: number, at: number, name: string, value: string) => {
    const flash = f >= at ? Math.max(0, 1 - (f - at) / 8) : 0;
    return (
      <Out f={f} at={at} i={i}>
        <div style={{ margin: "0 -12px", padding: "0 12px", borderRadius: 8, background: `rgba(240,84,104,${0.32 * flash})` }}>
          <Line f={f} segs={[x(at), { text: name.padEnd(10), color: K.text, weight: 700 }, { text: value, color: K.red }]} />
        </div>
      </Out>
    );
  };
  return (
    <div style={{ position: "absolute", left: 0, top: 0, right: 0, height: 1200 }}>
      <Line f={f} segs={[{ text: CHECK_PROMPT, color: K.orange, weight: 800 }, { text: TYPED.check.text, color: K.text }]} count={CHECK_PROMPT.length + n} cursor={f < enter ? (n > 0 && n < TYPED.check.text.length ? "solid" : "blink") : "none"} />
      <Out f={f} at={enter} i={1}>
        <Line f={f} segs={[{ text: "  scanning setup  ", color: K.dim }, f < t(9) ? { text: spin(f), color: K.amber } : { text: "done", color: K.dim }]} />
      </Out>
      {row(2, t(9), "domains", "one for all")}
      {row(3, t(11), "warm-up", "never started")}
      {row(4, t(14), "spf", "missing")}
      {row(5, t(15), "dkim", "missing")}
      {row(6, t(17), "dmarc", "missing")}
      <Out f={f} at={tEnd(17) + 8} i={7}>
        <Line f={f} segs={[{ text: "→ ", color: K.amber, weight: 800 }, { text: "verdict", color: K.text, weight: 700 }, { text: "  ", color: K.text }, f < t(21) - 2 ? { text: spin(f), color: K.amber } : { text: "", color: K.text }]} />
      </Out>
      <Out f={f} at={t(21) - 2} i={8}>
        <Line
          f={f}
          segs={[{ text: "  ", color: K.amber, weight: 800 }, { text: TYPED.spam.text.slice(0, spamN), color: K.text, weight: 700 }, ...(f >= t(23) ? [{ text: " ", color: K.text }, { text: "SPAM", color: "#FFFFFF", weight: 800, bg: K.red, glow: true }] : [])]}
          cursor={f < t(23) ? "solid" : "none"}
          cursorColor={K.amber}
        />
      </Out>
    </div>
  );
};

const mainCam = (f: number): Cam => {
  const scene = f < CUT.check ? ramp(f, 0, CUT.check, inOut) : f < CUT.split ? ramp(f, CUT.setup, CUT.split, inOut) : ramp(f, CUT.split, CUT.dns, inOut);
  let c: Cam = { cx: 540, cy: 960, s: 1 + 0.03 * scene, r: 0, rx: 0, blur: 0, dim: 1, dx: 0, dy: 0 };
  const away = ramp(f, CUT.check, CUT.check + 16, inOut);
  const back = ramp(f, CUT.setup, CUT.setup + 10, inOut);
  const awayAmt = away * (1 - back);
  c = { ...c, s: mix(c.s, 0.9, awayAmt), blur: awayAmt * 16, dim: 1 - awayAmt * 0.6 };
  const split = ramp(f, CUT.split - 4, CUT.split + 14, inOut);
  c = { ...c, s: mix(c.s, 0.98 + 0.02 * ramp(f, CUT.split, CUT.dns, inOut), split), r: split * -0.6 };
  const whip = ramp(f, CUT.dns - 4, CUT.dns + 6, expoIn);
  c = { ...c, dx: -1250 * whip };
  return c;
};

const checkCam = (f: number): Cam => {
  const enter = ramp(f, CUT.check, CUT.check + 16, expoOut);
  const leave = ramp(f, CUT.setup, CUT.setup + 8, expoIn);
  const shake = f >= t(23) ? Math.sin((f - t(23)) * 2.7) * 14 * (1 - clamp((f - t(23)) / 12)) : 0;
  return {
    cx: 540 + shake,
    cy: 960,
    s: 1 + 0.03 * ramp(f, CUT.check, CUT.setup, inOut),
    r: mix(-3, -0.6, enter) + leave * 9,
    rx: 0,
    blur: leave * 10,
    dim: 1,
    dx: 0,
    dy: (1 - enter) * 1500 + leave * 1700,
  };
};

const dnsCam = (f: number): Cam => {
  const inn = ramp(f, CUT.dns - 2, CUT.dns + 8, expoOut);
  const flat = ramp(f, CUT.dns, CUT.dns + 8, inOut);
  const pullback = ramp(f, CUT.green - 2, CUT.green + 16, inOut);
  return {
    cx: mix(mix(530, 540, flat), 540, pullback),
    cy: 960,
    s: mix(mix(1.02, 1.0, flat) + 0.03 * ramp(f, CUT.dns + 8, CUT.green, inOut), 0.99, pullback),
    r: mix(-6, 0, flat),
    rx: mix(24, 0, flat),
    blur: 0,
    dim: 1,
    dx: (1 - inn) * 1250,
    dy: 0,
  };
};

const Word: React.FC<{ f: number; at: number; out: number; children: ReactNode; style: CSSProperties; slam?: boolean }> = ({ f, at, out, children, style, slam }) => {
  if (f < at || f > out + 10) return null;
  const s = slam ? snap(f - at) : ramp(f, at, at + 12, expoOut);
  const o = ramp(f, out, out + 8, expoIn);
  const scale = slam ? 1.5 - 0.5 * s : 1;
  return (
    <div
      style={{
        display: "inline-block",
        opacity: clamp(slam ? (f - at) / 2 : s) * (1 - o),
        transform: `translateY(${(1 - s) * (slam ? 0 : 70) - o * 60}px) scale(${scale})`,
        filter: `blur(${(slam ? 0 : (1 - s) * 14) + o * 14}px)`,
        ...style,
      }}
    >
      {children}
    </div>
  );
};

const Overlays: React.FC<{ f: number }> = ({ f }) => {
  const big: CSSProperties = { fontFamily: SANS, fontWeight: 900, letterSpacing: "-0.03em", lineHeight: 1, textTransform: "uppercase" };
  const serif: CSSProperties = { fontFamily: SERIF, fontStyle: "italic", fontWeight: 700, lineHeight: 1 };
  const shadow = "0 10px 50px rgba(0,0,0,0.85)";
  const ink = 1 - ramp(f, END_AT - 18, END_AT - 10);
  return (
    <AbsoluteFill style={{ opacity: ink }}>
      <div style={{ position: "absolute", top: 1250, width: "100%", textAlign: "center" }}>
        <Word f={f} at={0} out={t(5) - 10} style={{ ...big, fontSize: 96, color: K.red, textShadow: `0 0 50px ${K.red}55, ${shadow}` }}>
          replies: none
        </Word>
      </div>
      <div style={{ position: "absolute", top: 1210, width: "100%", textAlign: "center" }}>
        <Word f={f} at={CUT.setup + 9} out={ENTER + 12} style={{ ...big, fontSize: 140, color: K.text, textShadow: shadow }}>
          one
        </Word>
        <div />
        <Word f={f} at={CUT.setup + 12} out={ENTER + 14} style={{ ...serif, fontSize: 124, color: K.orange, textShadow: shadow, marginTop: -6 }}>
          command.
        </Word>
      </div>
      <div style={{ position: "absolute", top: 1318, width: "100%", textAlign: "center" }}>
        <Word f={f} at={t(23) + 2} out={CUT.setup - 4} slam style={{ ...big, fontSize: 176, color: K.red, textShadow: `0 0 60px ${K.red}66, ${shadow}` }}>
          spam.
        </Word>
      </div>
      {f >= t(42) ? <div style={{ position: "absolute", left: 120, right: 120, top: 1196, height: 340, borderRadius: 40, background: "rgba(5,8,17,0.88)", opacity: ramp(f, t(42), t(42) + 8) * (1 - ramp(f, END_AT - 14, END_AT - 8)) }} /> : null}
      <div style={{ position: "absolute", top: 1200, width: "100%", textAlign: "center" }}>
        <Word f={f} at={t(42) + 4} out={END_AT + 20} style={{ ...big, fontSize: 150, color: K.text, textShadow: shadow }}>
          all
        </Word>
        <div />
        <Word f={f} at={t(43)} out={END_AT + 20} slam style={{ ...serif, fontSize: 150, color: K.green, textShadow: `0 0 50px ${K.green}66, ${shadow}`, marginTop: -4 }}>
          green.
        </Word>
      </div>
    </AbsoluteFill>
  );
};

const RedFlash: React.FC<{ f: number }> = ({ f }) => {
  const a = f >= t(23) ? 0.32 * (1 - clamp((f - t(23)) / 14)) : 0;
  return a > 0 ? <AbsoluteFill style={{ background: K.red, opacity: a, mixBlendMode: "screen" }} /> : null;
};

const Streak: React.FC<{ f: number; at: number; color: string }> = ({ f, at, color }) => {
  const p = clamp((f - at) / 12);
  if (p <= 0 || p >= 1) return null;
  const a = Math.sin(p * Math.PI);
  return <AbsoluteFill style={{ background: `linear-gradient(90deg, rgba(0,0,0,0) 0%, ${color}55 ${30 + p * 40}%, rgba(0,0,0,0) 100%)`, opacity: a, mixBlendMode: "screen" }} />;
};

const CursorWipe: React.FC<{ f: number }> = ({ f }) => {
  const start = END_AT - 16;
  if (f < start) return null;
  const cam = dnsCam(f);
  const wx = OX + PROMPT.length * CW + 2;
  const wy = OY + (D + 21) * LH - (D + 13) * LH + (LH - FS * 1.18) / 2;
  const sx = 540 + (wx - cam.cx) * cam.s;
  const sy = 960 + (wy - cam.cy) * cam.s;
  const w0 = CW * cam.s;
  const h0 = FS * 1.18 * cam.s;
  const a = ramp(f, start, start + 8, expoIn);
  const b = ramp(f, start + 6, END_AT, expoIn);
  const left = mix(sx, 0, a);
  const right = mix(sx + w0, 1080, a);
  const top = mix(sy, 0, b);
  const bottom = mix(sy + h0, 1920, b);
  const color = b > 0.2 ? C.cream : K.green;
  return <div style={{ position: "absolute", left, top, width: right - left, height: bottom - top, background: color, boxShadow: `0 0 40px ${K.green}88` }} />;
};

export const Terminal: React.FC = () => {
  const f = useCurrentFrame();
  const showCheck = f >= CUT.check - 2 && f < CUT.setup + 14;
  const showDns = f >= CUT.dns - 4;
  const showMain = f < CUT.dns + 8;
  return (
    <AbsoluteFill style={{ background: K.bg }}>
      <Ambient f={f} />
      {showMain ? (
        <div style={camStyle(mainCam(f))}>
          <Win rect={mainRect(f)} title={<Tab label="outbound" color={stateOf(f) === "bad" ? K.red : K.blue} />} status={<Status f={f} />} tint={K.blue} tintAmount={0.6}>
            <div />
          </Win>
          <div style={{ position: "absolute", inset: 0, clipPath: clipFor(mainRect(f)) }}>
            <MainContent f={f} />
            <SplitPanes f={f} />
          </div>
        </div>
      ) : null}
      {showCheck ? (
        <div style={camStyle(checkCam(f))}>
          <Win rect={CHECK} title={<Tab label="check" color={K.red} />} tint={K.red} tintAmount={ramp(f, t(9), t(17))} style={{ boxShadow: "0 60px 160px rgba(0,0,0,0.85), inset 0 1px 0 rgba(255,255,255,0.06)" }}>
            <CheckContent f={f} />
          </Win>
        </div>
      ) : null}
      {showDns ? (
        <AbsoluteFill style={{ perspective: 1700, perspectiveOrigin: "540px 960px" }}>
          <div style={camStyle(dnsCam(f), true)}>
            <Win rect={MAIN} title={<><Tab label="outbound" color={K.blue} active={false} /><Tab label="setup log" color={stateOf(f) === "good" ? K.green : K.blue} /></>} status={<Status f={f} />} tint={stateOf(f) === "good" ? K.green : K.blue} tintAmount={0.7}>
              <div />
            </Win>
            <div style={{ position: "absolute", inset: 0, clipPath: clipFor(MAIN, 126) }}>
              <DnsContent f={f} />
            </div>
          </div>
        </AbsoluteFill>
      ) : null}
      <Streak f={f} at={CUT.dns - 6} color={K.blue} />
      <RedFlash f={f} />
      <Overlays f={f} />
      <CursorWipe f={f} />
      <AbsoluteFill style={{ background: "radial-gradient(120% 90% at 50% 45%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.55) 100%)", pointerEvents: "none" }} />
      <Grain opacity={0.07} />
      <Sequence from={END_AT}>
        <EndCard reveal="dissolve" pulseAt={50} headline={["Stop burning domains.", "Start scaling *safely.*"]} proof={["Separate domains", "SPF, DKIM, DMARC set", "Safe limits per inbox"]} />
      </Sequence>
    </AbsoluteFill>
  );
};

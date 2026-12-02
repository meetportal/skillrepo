import { AbsoluteFill, Sequence, useCurrentFrame } from "remotion";
import { Grain } from "../../kinetic/stage";
import { EndCard } from "./endcard";
import { clamp, expoIn, expoOut, hexMix, pop, ramp } from "../../v3/motion";
import { P } from "./palette";
import { ClayCanvas, IMPACT } from "./scene";
import { END_AT, S, t } from "./timing";

type Part = { text: string; color?: string; at?: number; mode?: "pop" | "rise" | "drop" | "stamp" | "crack" };

const INK = P.ink;
const ORANGE = "#E27526";
const RED = "#E2405A";
const GREEN = "#17A779";
const BLUE = "#2870BC";

const shade = (hex: string, k: number) => hexMix(hex, "#000000", k);

const stack = (color: string, depth: number) => {
  const side = shade(color, 0.38);
  const layers: string[] = [];
  for (let i = 1; i <= depth; i++) layers.push(`0 ${i * 1.5}px 0 ${side}`);
  layers.push(`0 ${depth * 1.5 + 6}px 6px rgba(80,50,30,0.28)`);
  return layers.join(", ");
};

const bounceOut = (x: number) => {
  const n = 7.5625;
  const d = 2.75;
  if (x < 1 / d) return n * x * x;
  if (x < 2 / d) return n * (x -= 1.5 / d) * x + 0.75;
  if (x < 2.5 / d) return n * (x -= 2.25 / d) * x + 0.9375;
  return n * (x -= 2.625 / d) * x + 0.984375;
};

const ClayWord = ({ part, f, at, out, size }: { part: Part; f: number; at: number; out: number; size: number }) => {
  const color = part.color ?? INK;
  const mode = part.mode ?? "pop";
  const local = f - (part.at ?? at);
  if (local < 0) return null;
  const e = expoIn(clamp((f - out) / 7));
  let sx = 1;
  let sy = 1;
  let ty = 0;
  let op = clamp(local / 3);
  let crack = 0;
  if (mode === "pop") {
    const s = pop(local);
    const wob = Math.exp(-local / 8) * Math.sin(local * 0.7) * 0.14;
    sx = s + wob;
    sy = s - wob;
    ty = (1 - Math.min(1, s)) * 50;
  } else if (mode === "rise") {
    ty = (1 - expoOut(clamp(local / 10))) * 46;
    op = clamp(local / 5);
  } else if (mode === "drop") {
    ty = -(1 - bounceOut(clamp(local / 16))) * 300;
    const k = local - 6;
    const wob = k > 0 ? Math.exp(-k / 5) * Math.sin(k * 0.9) * 0.12 : 0;
    sx = 1 + wob;
    sy = 1 - wob;
    op = clamp(local / 2);
  } else if (mode === "stamp") {
    const u = clamp(local / 4);
    const big = 1.3 - 0.3 * u * u;
    const k = local - 4;
    const wob = k > 0 ? Math.exp(-k / 3) * Math.sin(k * 1.3) * 0.08 : 0;
    sx = big + wob;
    sy = big - wob;
    op = clamp(local / 2);
  } else {
    crack = 1 - expoOut(clamp(local / 9));
    op = clamp(local / 2);
  }
  sy = Math.max(0.001, sy * (1 - e));
  sx = sx * (1 + e * 0.25);
  const top = hexMix(color, "#FFFFFF", 0.28);
  const base = { fontFamily: "Poppins", fontWeight: 900, fontSize: size, letterSpacing: "-0.02em", lineHeight: 1, whiteSpace: "pre" as const };
  const body = (
    <>
      <span style={{ ...base, color: shade(color, 0.38), textShadow: stack(color, 7) }}>{part.text}</span>
      <span style={{ ...base, position: "absolute", left: 0, top: 0, background: `linear-gradient(180deg, ${top} 0%, ${color} 62%, ${shade(color, 0.1)} 100%)`, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent" }}>{part.text}</span>
    </>
  );
  const shell = { position: "relative" as const, display: "inline-block", margin: `0 ${size * 0.12}px`, transform: `translateY(${ty + e * 30}px) scale(${sx}, ${sy})`, transformOrigin: "50% 100%", opacity: op };
  if (mode !== "crack" || crack <= 0.001) return <span style={shell}>{body}</span>;
  return (
    <span style={shell}>
      <span style={{ visibility: "hidden" }}>{body}</span>
      <span style={{ position: "absolute", inset: "-20% 0", clipPath: "polygon(0 0, 100% 0, 100% 46%, 62% 56%, 38% 44%, 0 54%)", transform: `translate(${-crack * 34}px, ${-crack * 16}px) rotate(${-crack * 5}deg)`, paddingTop: "0.2em" }}>{body}</span>
      <span style={{ position: "absolute", inset: "-20% 0", clipPath: "polygon(0 54%, 38% 44%, 62% 56%, 100% 46%, 100% 100%, 0 100%)", transform: `translate(${crack * 34}px, ${crack * 16}px) rotate(${crack * 4}deg)`, paddingTop: "0.2em" }}>{body}</span>
    </span>
  );
};

const Headline = ({ f, at, out, lines, y, size = 120, kicker, kickerAt }: { f: number; at: number; out: number; lines: Part[][]; y: number; size?: number | number[]; kicker?: string; kickerAt?: number }) => {
  if (f < at - 1 || f > out + 9) return null;
  const k = ramp(f, kickerAt ?? at, (kickerAt ?? at) + 12);
  const ke = 1 - clamp((f - out) / 6);
  return (
    <AbsoluteFill style={{ top: y, height: "auto", alignItems: "center" }}>
      {kicker ? (
        <div style={{ fontFamily: "Lora", fontStyle: "italic", fontWeight: 700, fontSize: 66, color: INK, opacity: k * ke * 0.88, transform: `translateY(${(1 - k) * 20}px)`, marginBottom: 18, textShadow: "0 2px 0 rgba(255,248,236,0.9)" }}>{kicker}</div>
      ) : null}
      {lines.map((line, li) => (
        <div key={li} style={{ display: "flex", justifyContent: "center", marginBottom: 10 }}>
          {line.map((p, pi) => (
            <ClayWord key={pi} part={p} f={f} at={at + li * 4 + pi * 3} out={out + li * 2} size={Array.isArray(size) ? (size[li] ?? 120) : size} />
          ))}
        </div>
      ))}
    </AbsoluteFill>
  );
};

const TiltShift = () => (
  <AbsoluteFill style={{ pointerEvents: "none" }}>
    <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 640, backdropFilter: "blur(6px)", WebkitMaskImage: "linear-gradient(180deg, black 0%, black 35%, transparent 100%)", maskImage: "linear-gradient(180deg, black 0%, black 35%, transparent 100%)" }} />
    <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 600, backdropFilter: "blur(7px)", WebkitMaskImage: "linear-gradient(0deg, black 0%, black 40%, transparent 100%)", maskImage: "linear-gradient(0deg, black 0%, black 40%, transparent 100%)" }} />
  </AbsoluteFill>
);

const blobPath = (cx: number, cy: number, r: number, seed: number) => {
  const pts: string[] = [];
  const n = 18;
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * Math.PI * 2;
    const rr = r * (1 + 0.09 * Math.sin(a * 3 + seed) + 0.06 * Math.sin(a * 5 + seed * 2.3));
    pts.push(`${(cx + Math.cos(a) * rr).toFixed(1)},${(cy + Math.sin(a) * rr).toFixed(1)}`);
  }
  return `M${pts.join(" L")} Z`;
};

const Splat = ({ f, at }: { f: number; at: number }) => {
  const grow = ramp(f, at - 9, at, (x) => x * x);
  const hole = ramp(f, at, at + 11);
  if (f < at - 9 || f > at + 14) return null;
  const outer = blobPath(540, 980, 40 + grow * 1500, 1.3);
  const inner = hole > 0 ? blobPath(540, 900, hole * 1600, 4.1) : "";
  return (
    <AbsoluteFill>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <radialGradient id="splat" cx="40%" cy="35%" r="80%">
            <stop offset="0%" stopColor="#F7B57A" />
            <stop offset="70%" stopColor={P.roofOrange} />
            <stop offset="100%" stopColor="#D9844A" />
          </radialGradient>
        </defs>
        <path d={`${outer} ${inner}`} fill="url(#splat)" fillRule="evenodd" style={{ filter: "drop-shadow(0 18px 30px rgba(90,50,20,0.35))" }} />
      </svg>
    </AbsoluteFill>
  );
};

const Sky = () => <AbsoluteFill style={{ background: `linear-gradient(180deg, ${P.skyTop}, ${P.horizon})` }} />;

export const ClayDiorama = () => {
  const f = useCurrentFrame();
  const pulse = f >= IMPACT ? Math.exp(-(f - IMPACT) / 4) * 0.75 : f >= t(18) - 1 ? Math.exp(-(f - t(18) + 1) / 3) * 0.3 : 0;
  return (
    <AbsoluteFill style={{ background: P.horizon }}>
      <Sky />
      <ClayCanvas f={f} />
      <TiltShift />
      {pulse > 0.01 ? <AbsoluteFill style={{ background: "radial-gradient(120% 80% at 50% 55%, rgba(0,0,0,0) 45%, rgba(46,24,14,0.7) 100%)", opacity: pulse }} /> : null}
      <Headline f={f} at={0} out={S.room - 6} y={292} size={[150, 120]} kicker="Aapke cold emails ka" kickerAt={-6} lines={[[{ text: "GHAR", color: ORANGE, mode: "rise" }], [{ text: "KAISA HAI?", mode: "rise" }]]} />
      <Headline f={f} at={t(7) - 2} out={S.crack - 9} y={300} size={108} lines={[[{ text: "EK HI KAMRA." }], [{ text: "EK HI DOMAIN.", color: ORANGE, at: t(10) - 2 }]]} />
      <Headline f={f} at={t(17) - 1} out={S.rooms - 3} y={300} size={[170, 104]} lines={[[{ text: "TOOT", color: RED, mode: "crack" }], [{ text: "JAATA HAI.", color: RED, at: t(19) - 2, mode: "crack" }]]} />
      <Headline f={f} at={t(21) - 1} out={S.warm - 4} y={300} size={[130, 140, 120]} lines={[[{ text: "MAIL INFRA", color: BLUE, mode: "drop" }], [{ text: "ALAG", color: ORANGE, at: t(23) - 2 }], [{ text: "DOMAINS.", at: t(24) - 2, mode: "rise" }]]} />
      <Headline f={f} at={t(27) - 2} out={S.auth - 11} y={300} size={[124, 160]} lines={[[{ text: "HAR INBOX", mode: "rise" }], [{ text: "WARM.", color: ORANGE, at: t(29) - 2 }]]} />
      <Headline f={f} at={t(32) - 2} out={S.limit - 5} y={300} size={130} lines={[[{ text: "SPF.", color: GREEN, mode: "stamp" }, { text: "DKIM.", color: GREEN, at: t(33) - 2, mode: "rise" }], [{ text: "DMARC.", color: GREEN, at: t(34) - 2, mode: "rise" }]]} />
      <Headline f={f} at={t(38) - 2} out={t(43) - 13} y={292} size={[150, 150]} kicker="har inbox pe" kickerAt={t(37) - 4} lines={[[{ text: "SAFE", color: GREEN, mode: "stamp" }], [{ text: "LIMIT.", color: GREEN, at: t(39) - 2, mode: "rise" }]]} />
      <Headline f={f} at={t(43) - 4} out={END_AT - 9} y={292} size={[140, 120, 120, 120]} lines={[[{ text: "SAFE", mode: "stamp" }], [{ text: "DOMAINS.", at: t(44) - 2, mode: "rise" }], [{ text: "SCALABLE", color: ORANGE, at: t(45) - 2, mode: "rise" }], [{ text: "SENDING.", color: ORANGE, at: t(46) - 2, mode: "rise" }]]} />
      <Splat f={f} at={S.auth} />
      <Grain opacity={0.06} />
      <Sequence from={END_AT - 10}>
        <EndCard reveal="fade" pulseAt={40} origin={[50, 40]} headline={["Cold email ka ghar,", "set up *right.*"]} proof={["Warmed inboxes", "SPF, DKIM, DMARC set", "Safe limits per inbox"]} secondary="Link bio mein hai" />
      </Sequence>
    </AbsoluteFill>
  );
};

import type { ReactNode } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { clamp } from "../../v3/motion";
import { ZineEnd } from "./end";
import { paperFill, rnd, slap, torn, WHITE } from "./paper";
import { Auth, Burn, Final, Hook, Infra, Limit, Warm } from "./shots";
import { CUT, END_AT } from "./timing";

const LEN = 8;
const LEAD = 6;

type From = "bottom" | "left";

const EDGE: Record<From, [boolean, boolean, boolean, boolean]> = {
  bottom: [true, false, false, false],
  left: [false, true, false, false],
};

const Sheet = ({ p, from, children }: { p: number; from: From; children: ReactNode }) => {
  if (p >= 0.75) return <AbsoluteFill>{children}</AbsoluteFill>;
  const e = 1 - Math.pow(1 - p, 3);
  const off = 1 - e;
  const tx = from === "left" ? -off * 1200 : 0;
  const ty = from === "bottom" ? off * 2040 : 0;
  const rot = (from === "bottom" ? 1 : -1) * off * 4;
  return (
    <AbsoluteFill style={{ transform: `translate(${tx}px, ${ty}px) rotate(${rot}deg)`, filter: "drop-shadow(0 18px 30px rgba(52,34,14,0.45))" }}>
      <AbsoluteFill style={{ clipPath: torn(1080, 1920, 7.7, 22, EDGE[from], 16) }}>{children}</AbsoluteFill>
    </AbsoluteFill>
  );
};

const Fold = ({ p, children }: { p: number; children: ReactNode }) => {
  if (p <= 0) return <AbsoluteFill>{children}</AbsoluteFill>;
  if (p >= 1) return null;
  const e = p * p;
  return (
    <AbsoluteFill style={{ perspective: 2200, perspectiveOrigin: "0% 50%" }}>
      <AbsoluteFill style={{ transform: `rotateY(${-e * 100}deg)`, transformOrigin: "0% 50%", backfaceVisibility: "hidden", filter: `drop-shadow(${24 + e * 40}px 0 30px rgba(20,12,4,0.5))` }}>
        {children}
        <AbsoluteFill style={{ background: `linear-gradient(90deg, rgba(0,0,0,0) 0%, rgba(0,0,0,${e * 0.55}) 100%)` }} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const tearLine = (inset: number, seed: number) => {
  const pts: [number, number][] = [];
  const n = 40;
  for (let i = 0; i <= n; i++) {
    const x = (1080 * i) / n;
    const y = 880 + (x / 1080) * 220 + (rnd(seed + i * 0.43, 9) - 0.5) * 46 + Math.sin(i * 0.7) * 12;
    pts.push([x, y + inset]);
  }
  return pts;
};

const poly = (pts: [number, number][]) => `polygon(${pts.map(([x, y]) => `${x.toFixed(1)}px ${y.toFixed(1)}px`).join(",")})`;

const Tear = ({ p, children }: { p: number; children: ReactNode }) => {
  const e = p * p;
  const halves = [
    { clipRim: poly([[0, -400], [1080, -400], ...tearLine(0, 1).reverse()]), clipFace: poly([[0, -400], [1080, -400], ...tearLine(-7, 3).reverse()]), t: `translate(${-e * 160}px, ${-e * 1600}px) rotate(${-e * 14}deg)` },
    { clipRim: poly([...tearLine(0, 1), [1080, 2400], [0, 2400]]), clipFace: poly([...tearLine(7, 5), [1080, 2400], [0, 2400]]), t: `translate(${e * 120}px, ${e * 1400}px) rotate(${e * 9}deg)` },
  ];
  return (
    <>
      {halves.map((h, i) => (
        <AbsoluteFill key={i} style={{ transform: h.t, transformOrigin: i === 0 ? "0% 50%" : "100% 50%", filter: `drop-shadow(0 ${10 + e * 30}px ${14 + e * 20}px rgba(52,34,14,0.4))` }}>
          <AbsoluteFill style={{ clipPath: h.clipRim, background: paperFill(WHITE, false) }} />
          <AbsoluteFill style={{ clipPath: h.clipFace }}>{children}</AbsoluteFill>
        </AbsoluteFill>
      ))}
    </>
  );
};

const circle = (r: number, seed: number, rough: number) => {
  const pts: [number, number][] = [];
  const n = 90;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const rr = r + (rnd(seed + i * 0.37, 2) - 0.5) * rough;
    pts.push([540 + Math.cos(a) * rr, 900 + Math.sin(a) * rr]);
  }
  return poly(pts);
};

const Punch = ({ p, children }: { p: number; children: ReactNode }) => {
  if (p >= 1) return <AbsoluteFill>{children}</AbsoluteFill>;
  const e = p < 0.25 ? 0.12 : 1 - Math.pow(1 - p, 2.4);
  const r = 40 + e * 1300;
  return (
    <AbsoluteFill style={{ filter: "drop-shadow(0 10px 22px rgba(30,20,8,0.5))" }}>
      <AbsoluteFill style={{ clipPath: circle(r + 10, 3, 18), background: paperFill(WHITE, false) }} />
      <AbsoluteFill style={{ clipPath: circle(r, 5, 26) }}>{children}</AbsoluteFill>
    </AbsoluteFill>
  );
};

const Slapped = ({ f, at, children }: { f: number; at: number; children: ReactNode }) => {
  const pose = slap(f, at, 1);
  if (!pose) return null;
  if (f - at >= 6) return <AbsoluteFill>{children}</AbsoluteFill>;
  return (
    <AbsoluteFill style={{ transform: `rotate(${pose.r * 0.6}deg) scale(${pose.s})`, filter: `drop-shadow(0 ${10 + pose.lift * 40}px ${16 + pose.lift * 30}px rgba(52,34,14,0.45))` }}>
      <AbsoluteFill style={{ clipPath: torn(1080, 1920, 3.3, 24, [true, true, true, true], 18) }}>{children}</AbsoluteFill>
    </AbsoluteFill>
  );
};

const prog = (f: number, cut: number) => clamp((f - (cut - LEAD)) / LEN);

export const PaperZine = () => {
  const frame = useCurrentFrame();
  const f = frame - (frame % 2);
  if (f >= END_AT) return <ZineEnd f={f - END_AT} />;
  const pb = prog(f, CUT.burn);
  const pi = prog(f, CUT.infra);
  const pw = prog(f, CUT.warm);
  const pa = prog(f, CUT.auth);
  const pl = prog(f, CUT.limit);
  const pe = prog(f, END_AT);
  return (
    <AbsoluteFill style={{ background: "#CDB089" }}>
      {pw > 0 && pa < 1 && <Warm f={f} />}
      {pi > 0 && pw < 1 && (pw > 0 ? <Tear p={pw}><Infra f={f} /></Tear> : <Infra f={f} />)}
      {pb > 0 && pi < 1 && (
        <Fold p={pi}>
          <Burn f={f} />
        </Fold>
      )}
      {pb < 1 && (pb > 0 ? <Tear p={pb}><Hook f={f} /></Tear> : <Hook f={f} />)}
      {pa > 0 && pl < 1 && (
        <Punch p={pa}>
          <Auth f={f} />
        </Punch>
      )}
      {pl > 0 && f < CUT.final + 6 && (
        <Sheet p={pl} from="left">
          <Limit f={f} />
        </Sheet>
      )}
      {f >= CUT.final - 2 && pe < 1 && (
        <Slapped f={f} at={CUT.final - 2}>
          <Final f={f} />
        </Slapped>
      )}
      {pe > 0 && (
        <Sheet p={pe} from="bottom">
          <ZineEnd f={f - END_AT} />
        </Sheet>
      )}
    </AbsoluteFill>
  );
};

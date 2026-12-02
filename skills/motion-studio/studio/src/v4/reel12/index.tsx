import type { ReactNode } from "react";
import { AbsoluteFill, Sequence, useCurrentFrame } from "remotion";
import { Grain } from "../../kinetic/stage";
import { SANS, SERIF } from "../../lib/brand";
import { EndCard } from "./endcard";
import { pop } from "../../v3/motion";
import { BLUE, BOTTOM_RULE, Big, Block, CREAM, Circle, COL_W, GREEN, GUT, GridLines, INK, Meta, NAVY, Note, ORANGE, PaperTexture, RED, Rule, Tick, X0, clamp, inOut, markerWipe, ramp, snapIn } from "./grid";
import { END_AT, S, t } from "./timing";

const MUTED_INK = "rgba(20,24,40,0.8)";
const MUTED_CREAM = "rgba(244,240,232,0.82)";

const Shot: React.FC<{ f: number; from: number; to: number; bg: string; clip?: string; push?: number; children: ReactNode }> = ({ f, from, to, bg, clip, push = 0.015, children }) => {
  if (f < from || f >= to) return null;
  const k = ramp(f, from, to, (x) => x);
  return (
    <AbsoluteFill style={{ background: bg, clipPath: clip, overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `scale(${1 + push * k})`, transformOrigin: "30% 45%" }}>{children}</AbsoluteFill>
    </AbsoluteFill>
  );
};

const Module: React.FC<{ kind: "domain" | "inbox" | "limit" | "check" | "dot"; x: number; y: number; s: number; color: string; accent?: string }> = ({ kind, x, y, s, color, accent = GREEN }) => {
  const size = 120;
  const body = (() => {
    if (kind === "domain") return <div style={{ width: size, height: size, borderRadius: "50%", boxShadow: `inset 0 0 0 7px ${color}` }} />;
    if (kind === "inbox") return <div style={{ width: size * 0.9, height: size * 0.9, boxShadow: `inset 0 0 0 7px ${color}` }} />;
    if (kind === "limit")
      return (
        <div style={{ width: size, height: size, display: "flex", alignItems: "flex-end", gap: 12, justifyContent: "center", position: "relative" }}>
          {[0.55, 0.8, 0.7].map((h, i) => (
            <div key={i} style={{ width: 24, height: size * h, background: color }} />
          ))}
          <div style={{ position: "absolute", left: -6, right: -6, top: size * 0.16, height: 4, background: accent }} />
        </div>
      );
    if (kind === "check")
      return (
        <div style={{ width: size * 0.9, height: size * 0.9, background: accent, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <svg width={80} height={80} viewBox="0 0 100 100">
            <path d="M 20 54 L 42 74 L 80 28" fill="none" stroke={CREAM} strokeWidth={12} strokeLinecap="square" />
          </svg>
        </div>
      );
    return <div style={{ width: size * 0.9, height: size * 0.9, borderRadius: "50%", background: ORANGE }} />;
  })();
  return <div style={{ position: "absolute", left: x - size / 2, top: y - size / 2, width: size, height: size, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${s})` }}>{body}</div>;
};

const System: React.FC<{ f: number }> = ({ f }) => {
  const kinds = ["domain", "inbox", "limit", "check", "dot"] as const;
  const at = t(5) + 3;
  const line = ramp(f, at, at + 14, inOut);
  return (
    <>
      <div style={{ position: "absolute", left: 120, top: 1448, width: 720 * line, height: 4, background: INK }} />
      {kinds.map((kind, i) => {
        const s = snapIn(f, at + i * 3, 6);
        return s > 0 ? <Module key={kind} kind={kind} x={120 + i * 180} y={1450} s={s} color={INK} /> : null;
      })}
    </>
  );
};

const Shot1: React.FC<{ f: number }> = ({ f }) => (
  <Shot f={f} from={0} to={S.domains + 11} bg={CREAM}>
    <GridLines f={f} color={INK} at={-10} />
    <Block f={f} at={-4} c={6} span={6} y={400} h={580} color={ORANGE} bleedRight len={7} style={{ transform: `translateX(${-snapIn(f, t(5) + 12, 6) * 2 * (COL_W + GUT)}px)` }} />
    <Meta f={f} label="the system" color={INK} muted={MUTED_INK} at={-6} />
    <Big f={f} at={t(0) - 1} text="GOOD" y={410} size={210} color={INK} />
    <Big f={f} at={t(1) - 1} text="COLD" y={600} size={210} color={INK} />
    <Big f={f} at={t(2) - 1} text="EMAIL" y={790} size={210} color={INK} />
    <Note f={f} at={t(3) - 1} text="is a" y={1012} size={64} color={MUTED_INK} />
    <Big f={f} at={t(5) - 1} text="SYSTEM." x={220} y={1010} size={150} color={INK} />
    <Rule f={f} at={t(5) + 1} y={1236} color={INK} weight={4} />
    <System f={f} />
  </Shot>
);

const DOM_X = [150, 370, 590, 810];

const Shot2: React.FC<{ f: number }> = ({ f }) => {
  const from = S.domains;
  const apart = snapIn(f, t(6) + 1, 10);
  const red = snapIn(f, t(9), 4);
  const box = ramp(f, t(11), t(11) + 8, inOut);
  const safe = (i: number) => snapIn(f, t(14) - 2 + i * 3, 5);
  return (
    <Shot f={f} from={from} to={S.inboxes + 1} bg={NAVY} clip={markerWipe(f, from, "hv")}>
      <GridLines f={f} color={CREAM} at={from} opacity={0.08} />
      <Meta f={f} label="domains" color={CREAM} muted={MUTED_CREAM} at={from + 6} />
      <Big f={f} at={from + 6} text="SEPARATE" y={405} size={150} color={CREAM} />
      <Big f={f} at={t(7) - 1} text="DOMAINS," y={545} size={150} color={ORANGE} />
      {DOM_X.map((x, i) => {
        const cx = 480 + i * 40 + (x - 480 - i * 40) * apart;
        const isRed = i === 1;
        const fill = isRed ? (red > 0 ? RED : "transparent") : safe(i) > 0 ? GREEN : "transparent";
        const s = pop(f - (from + 6 + i * 2)) * (isRed ? 1 + 0.08 * Math.sin(Math.PI * clamp((f - t(9)) / 6)) : 1 + 0.06 * Math.sin(Math.PI * clamp((f - t(14) + 2 - i * 3) / 6)));
        return (
          <Circle key={i} cx={cx} cy={930} d={170} stroke={CREAM} fill={fill} sw={7} s={s}>
            {!isRed && safe(i) > 0 ? <Tick f={f} at={t(14) - 1 + i * 3} size={96} color={NAVY} weight={12} /> : null}
            {isRed && red > 0 ? (
              <svg width={90} height={90} viewBox="0 0 100 100">
                <path d="M 24 24 L 76 76 M 76 24 L 24 76" stroke={NAVY} strokeWidth={12} strokeLinecap="square" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - ramp(f, t(10), t(10) + 7, inOut)} />
              </svg>
            ) : null}
          </Circle>
        );
      })}
      {box > 0 ? <div style={{ position: "absolute", left: DOM_X[1]! - 110, top: 820, width: 220, height: 220, boxShadow: `inset 0 0 0 4px ${CREAM}`, clipPath: `inset(0 ${(1 - box) * 100}% 0 0)` }} /> : null}
      <div style={{ position: "absolute", left: X0, top: 1090, fontFamily: SANS, fontWeight: 700, fontSize: 66, lineHeight: 1.12, color: CREAM, opacity: clamp((f - t(8) + 1) / 3), transform: `translateY(${(1 - snapIn(f, t(8) - 1, 6)) * 16}px)` }}>
        One mistake never
        <br />
        <span style={{ color: RED }}>burns</span> them all.
      </div>
      <Note f={f} at={t(14) + 2} text="each one on its own" y={1284} size={68} color={MUTED_CREAM} />
    </Shot>
  );
};

const SQ = [
  [60, 900],
  [320, 900],
  [580, 900],
  [60, 1170],
  [320, 1170],
  [580, 1170],
] as const;

const Shot3: React.FC<{ f: number }> = ({ f }) => {
  const from = S.inboxes;
  return (
    <Shot f={f} from={from} to={S.auth + 11} bg={CREAM}>
      <GridLines f={f} color={INK} at={from - 12} />
      <Meta f={f} label="inboxes" color={INK} muted={MUTED_INK} at={from - 6} />
      <Big f={f} at={from - 5} text="INBOXES" y={405} size={150} color={INK} />
      <Big f={f} at={t(16) - 1} text="WARMED" y={545} size={176} color={ORANGE} />
      <Note f={f} at={t(17) - 1} text="before they send." y={740} size={70} color={INK} />
      {SQ.map(([x, y], i) => {
        const s = Math.min(1, pop(f - (from - 2 + i * 2)));
        const fill = ramp(f, t(16) + i * 4, t(16) + i * 4 + 34, inOut);
        const send = snapIn(f, t(19) + i * 2, 6);
        return (
          <div key={i} style={{ position: "absolute", left: x, top: y, width: 230, height: 230, transform: `scale(${s})`, transformOrigin: "50% 50%" }}>
            <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: `${fill * 100}%`, background: ORANGE }} />
            <div style={{ position: "absolute", inset: 0, boxShadow: `inset 0 0 0 7px ${INK}` }} />
            {send > 0 ? (
              <svg width={120} height={120} viewBox="0 0 100 100" style={{ position: "absolute", right: 16, top: 16, transform: `translate(${(1 - send) * -24}px, ${(1 - send) * 24}px)`, opacity: send }}>
                <path d="M 22 78 L 78 22 M 40 22 L 78 22 L 78 60" fill="none" stroke={INK} strokeWidth={11} strokeLinecap="square" />
              </svg>
            ) : null}
          </div>
        );
      })}
    </Shot>
  );
};

const AUTH = [
  { text: "SPF,", at: 20, y: 405 },
  { text: "DKIM", at: 21, y: 575 },
  { text: "DMARC", at: 23, y: 745 },
];

const Shot4: React.FC<{ f: number }> = ({ f }) => {
  const from = S.auth;
  return (
    <Shot f={f} from={from} to={S.limits + 11} bg={NAVY} clip={markerWipe(f, from, "hv")}>
      <GridLines f={f} color={CREAM} at={from} opacity={0.08} />
      <Meta f={f} label="authentication" color={CREAM} muted={MUTED_CREAM} at={from + 6} />
      {AUTH.map((a) => {
        const at = t(a.at);
        const box = pop(f - (at + 6));
        return (
          <div key={a.text}>
            <Big f={f} at={a.at === 20 ? from + 6 : at - 1} text={a.text} y={a.y} size={176} color={CREAM} />
            {box > 0 ? (
              <div style={{ position: "absolute", left: 770, top: a.y + 22, width: 120, height: 120, background: GREEN, transform: `scale(${box})`, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <Tick f={f} at={at + 8} size={100} color={NAVY} weight={13} />
              </div>
            ) : null}
          </div>
        );
      })}
      <Note f={f} at={t(24) - 1} text="on every domain." y={950} size={72} color={CREAM} />
      <Rule f={f} at={t(23) + 6} y={1080} color={CREAM} weight={3} />
      {[140, 340, 540, 740].map((x, i) => {
        const s = pop(f - (t(23) + 10 + i * 4));
        const on = snapIn(f, t(26) + i * 4, 5);
        return s > 0 ? (
          <Circle key={i} cx={x} cy={1340} d={170} stroke={CREAM} sw={7} fill={on > 0 ? GREEN : "transparent"} s={s * (1 + 0.07 * Math.sin(Math.PI * clamp((f - t(26) - i * 4) / 6)))}>
            {on > 0 ? <Tick f={f} at={t(26) + i * 4 + 1} size={84} color={NAVY} weight={13} /> : null}
          </Circle>
        ) : null;
      })}
    </Shot>
  );
};

const BARS = [1.32, 1.5, 1.22, 1.44, 1.28, 1.4];
const LIMIT_Y = 1190;
const BASE_Y = 1580;

const Shot5: React.FC<{ f: number }> = ({ f }) => {
  const from = S.limits;
  const unit = BASE_Y - LIMIT_Y;
  return (
    <Shot f={f} from={from} to={S.brand + 11} bg={CREAM} clip={markerWipe(f, from, "hv")}>
      <GridLines f={f} color={INK} at={from} />
      <Meta f={f} label="limits" color={INK} muted={MUTED_INK} at={from + 6} />
      <Block f={f} at={from + 4} c={7} span={5} y={405} h={340} color={GREEN} bleedRight len={6} />
      <Big f={f} at={t(28) - 1} text="SAFE" y={405} size={200} color={INK} />
      <Big f={f} at={t(29) - 1} text="LIMIT." y={585} size={200} color={INK} />
      <Note f={f} at={t(30) - 1} text="on every inbox." y={800} size={72} color={INK} />
      <Rule f={f} at={t(29)} y={LIMIT_Y} x0={40} x1={770} color={INK} weight={8} len={10} />
      <Note f={f} at={t(29) + 6} text="limit" x={786} y={LIMIT_Y - 34} size={50} color={INK} />
      {BARS.map((over, i) => {
        const rise = ramp(f, from + 3 + i * 2, from + 17 + i * 2);
        const settle = ramp(f, t(31) + i * 3, t(31) + i * 3 + 9, inOut);
        const h = unit * (over * rise * (1 - settle) + 0.97 * settle);
        const above = Math.max(0, h - unit);
        const done = settle > 0.95;
        return (
          <div key={i} style={{ position: "absolute", left: 60 + i * 120, top: BASE_Y - h, width: 86, height: h }}>
            <div style={{ position: "absolute", inset: 0, background: done ? GREEN : INK }} />
            {above > 0 ? <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: above, background: RED }} /> : null}
          </div>
        );
      })}
    </Shot>
  );
};

const TILES = [
  { kind: "domain", label: "domains", x: 60, y: 1120 },
  { kind: "inbox", label: "inboxes", x: 490, y: 1120 },
  { kind: "check", label: "SPF, DKIM, DMARC", x: 60, y: 1316 },
  { kind: "limit", label: "limits", x: 490, y: 1316 },
] as const;

const Shot6: React.FC<{ f: number }> = ({ f }) => {
  const from = S.brand;
  return (
    <Shot f={f} from={from} to={S.result + 1} bg={BLUE} clip={markerWipe(f, from, "hv")}>
      <GridLines f={f} color={CREAM} at={-30} opacity={0.12} />
      <Meta f={f} label="Mail Infra" color={CREAM} muted={MUTED_CREAM} at={from + 8} />
      <Big f={f} at={t(33) - 3} text="MAIL" y={390} size={262} color={CREAM} />
      <Big f={f} at={t(34) - 1} text="INFRA" y={622} size={262} color={CREAM} />
      <Note f={f} at={t(35) - 1} text="builds the whole system" y={900} size={66} color={CREAM} />
      <Note f={f} at={t(39) - 1} text="for you." y={978} size={66} color={CREAM} />
      {TILES.map((tile, i) => {
        const s = clamp(pop(f - (t(35) + i * 3)));
        if (s <= 0) return null;
        return (
          <div key={tile.label} style={{ position: "absolute", left: tile.x, top: tile.y, width: 410, height: 180, background: CREAM, clipPath: `inset(0 ${(1 - s) * 100}% 0 0)` }}>
            <Module kind={tile.kind} x={90} y={88} s={0.8} color={INK} />
            <div style={{ position: "absolute", left: 150, top: 0, bottom: 0, right: 6, display: "flex", flexDirection: "column", justifyContent: "center", fontFamily: SANS, fontWeight: 800, fontSize: tile.label.length > 10 ? 46 : 50, lineHeight: 1.04, letterSpacing: "-0.01em", color: INK }}>{tile.label.split(" ").map((w) => <div key={w}>{w}</div>)}</div>
          </div>
        );
      })}
    </Shot>
  );
};

const Shot7: React.FC<{ f: number }> = ({ f }) => {
  const from = S.result;
  const exit = END_AT - 19;
  const band = inOut(clamp((f - exit - 6) / 8));
  return (
    <Shot f={f} from={from} to={END_AT + 4} bg={CREAM}>
      <GridLines f={f} color={INK} at={from - 30} />
      <Meta f={f} label="the result" color={INK} muted={MUTED_INK} at={from} />
      <Big f={f} at={from + 1} text="SAFE" y={405} size={160} color={INK} exitAt={exit} />
      <Big f={f} at={t(42) - 1} text="DOMAINS." y={550} size={160} color={INK} exitAt={exit + 2} />
      {f < exit + 4 ? <Rule f={f} at={t(42) + 4} y={730} color={INK} weight={4} /> : null}
      <Big f={f} at={t(43) - 1} text="SCALABLE" y={770} size={160} color={ORANGE} exitAt={exit + 4} />
      <Big f={f} at={t(44) - 1} text="SENDING." y={915} size={160} color={ORANGE} exitAt={exit + 6} />
      <Block f={f} at={from} c={0} span={12} y={1150} h={BOTTOM_RULE - 1150} color={NAVY} bleedRight bleedLeft len={6} style={{ transform: `translateY(${band * 800}px)` }}>
        {(["domain", "inbox", "check", "limit"] as const).map((kind, i) => {
          const s = pop(f - (from + 3 + i * 3));
          return s > 0 ? <Module key={kind} kind={kind} x={160 + i * 230} y={175} s={s * 0.9} color={CREAM} /> : null;
        })}
      </Block>
    </Shot>
  );
};

export const SwissGrid: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: CREAM }}>
      <Shot1 f={f} />
      <Shot2 f={f} />
      <Shot3 f={f} />
      <Shot4 f={f} />
      <Shot5 f={f} />
      <Shot6 f={f} />
      <Shot7 f={f} />
      <PaperTexture />
      <Grain opacity={0.06} />
      <Sequence from={END_AT - 12}>
        <EndCard reveal="circle" pulseAt={45} origin={[50, 50]} headline={["Cold email,", "set up *right.*"]} proof={["Warmed inboxes", "SPF, DKIM, DMARC set", "Safe limits per inbox"]} secondary="Link in bio" />
      </Sequence>
    </AbsoluteFill>
  );
};

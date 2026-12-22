import { AbsoluteFill, Sequence, useCurrentFrame } from "remotion";
import { Logo } from "../../lib/logo";
import { lin } from "../craft";
import { dolly, flash, GAP, jolt, ORANGE, Paper, Phrase, READ, SpeedLines, Stop, Tunnel, velocity, Vignette } from "../kits/type-tunnel";
import { EndCard } from "../reel09/endcard";
import { END_AT, t } from "./timing";

type Card = { at: number; lines: string[]; width?: number; rush?: number; creep?: number; y?: number; strike?: { word: string; at: number }; pop?: number; logo?: boolean };

const cards = (): Card[] => [
  { at: t(0), lines: ["COLD", "EMAIL", "KA"] },
  { at: t(3), lines: ["SABSE", "BADA", "*SACH:*"] },
  { at: t(6), lines: ["COPY", "NAHI,"], strike: { word: "COPY", at: t(7) } },
  { at: t(8), lines: ["*SETUP.*"] },
  { at: t(9), lines: ["EK", "DOMAIN."], y: -40 },
  { at: t(11), lines: ["KOI", "WARM-UP", "NAHI."], y: 40 },
  { at: t(14), lines: ["KOI", "LIMIT", "NAHI."], y: -40 },
  { at: t(17), lines: ["SEEDHA", "*SPAM.*"], pop: t(18), creep: 70, width: 940 },
  { at: t(19), lines: ["Mail", "Infra:"], rush: 26 },
  { at: t(21), lines: ["ALAG", "DOMAINS,"], y: 40 },
  { at: t(23), lines: ["WARM-UP", "AUR SAFE", "LIMITS."], y: -40 },
  { at: t(27), lines: ["SACH MEIN", "*INBOX.*"], logo: true, creep: 60 },
];

export const TypeTunnel: React.FC = () => {
  const f = useCurrentFrame();
  const list = cards();
  const stops: Stop[] = list.map((c, i) => ({ at: c.at, z: (i + 1) * GAP - READ, rush: c.rush ?? Math.min(14, Math.max(8, (c.at - (list[i - 1]?.at ?? 0)) * 0.4)), creep: c.creep }));
  const camAt = (x: number) => dolly(x, stops);
  const cam = camAt(f);
  const v = velocity(f, camAt);
  const spam = list.findIndex((c) => c.pop !== undefined);
  const spamZ = (spam + 1) * GAP;
  const through = Math.max(0, 1 - Math.abs(spamZ - cam - 110) / 140);
  const [jx, jy] = jolt(f, t(18), 18, 12);
  const breathe = 1 + 0.006 * Math.sin(f / 20);
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: "#F2EADB" }}>
      <Paper f={f} />
      <AbsoluteFill style={{ transform: `translate(${jx}px, ${jy}px) scale(${breathe})` }}>
        <Tunnel cam={cam} f={f} text="COLD EMAIL SETUP" />
        {list.map((c, i) => (
          <Phrase key={i} f={f} cam={cam} z={(i + 1) * GAP} lines={c.lines} width={c.width} y={c.y} strike={c.strike} pop={c.pop}>
            {c.logo ? (
              <div style={{ marginBottom: 70 }}>
                <Logo variant="color" width={620} />
              </div>
            ) : null}
          </Phrase>
        ))}
      </AbsoluteFill>
      <SpeedLines v={v} f={f} />
      <AbsoluteFill style={{ background: ORANGE, opacity: through * 0.85 + flash(f, t(18), 8) * 0.25, zIndex: 20002, pointerEvents: "none" }} />
      <Vignette />
      <Sequence from={END_AT - 8}>
        <AbsoluteFill style={{ zIndex: 30000, opacity: lin(f, END_AT - 8, END_AT - 7) }}>
          <EndCard reveal="dissolve" top={420} pulseAt={46} origin={[50, 50]} headline={["Copy nahi,", "*setup.*"]} proof={["Alag domains", "Warm-up", "Safe limits"]} />
        </AbsoluteFill>
      </Sequence>
    </AbsoluteFill>
  );
};

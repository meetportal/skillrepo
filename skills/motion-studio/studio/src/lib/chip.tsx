import { useCurrentFrame, useVideoConfig } from "remotion";
import { C, SANS } from "./brand";
import { DrawIcon, type IconName } from "./icons";
import { BOUNCY, SMOOTH, spr } from "./motion";

export type Verdict = "bad" | "good" | "none";

export const Badge: React.FC<{ verdict: Exclude<Verdict, "none">; at: number; size?: number }> = ({ verdict, at, size = 64 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spr(frame, fps, at, BOUNCY);
  const bad = verdict === "bad";
  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        background: bad ? C.danger : C.success,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        transform: `scale(${p})`,
        boxShadow: `0 0 ${24 * p}px ${bad ? C.danger : C.success}88`,
        flexShrink: 0,
      }}
    >
      <DrawIcon name={bad ? "x" : "check"} at={at + 2} size={size * 0.62} color="#fff" stroke={3.2} draw={8} pop={false} />
    </div>
  );
};

export const Chip: React.FC<{
  label: string;
  at: number;
  icon?: IconName;
  verdict?: Verdict;
  verdictAt?: number;
  size?: number;
}> = ({ label, at, icon, verdict = "none", verdictAt, size = 56 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spr(frame, fps, at, SMOOTH);
  const v = verdictAt ?? at + 6;
  const tone = verdict === "bad" ? C.danger : verdict === "good" ? C.success : C.border;
  const lit = verdict === "none" ? 0 : spr(frame, fps, v, SMOOTH);
  return (
    <div
      style={{
        opacity: p,
        transform: `translateY(${(1 - p) * 50}px) scale(${0.92 + 0.08 * p})`,
        display: "flex",
        alignItems: "center",
        gap: 22,
        padding: "20px 30px 20px 24px",
        borderRadius: 26,
        background: `linear-gradient(180deg, ${C.navyTile}, ${C.navyPanel})`,
        border: `2px solid ${lit > 0.5 ? tone : C.border}`,
        boxShadow: `0 18px 40px rgba(0,0,0,0.35), 0 0 ${30 * lit}px ${tone}44`,
      }}
    >
      {icon ? <DrawIcon name={icon} at={at + 2} size={size} color={C.muted} stroke={2} /> : null}
      <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: size, color: C.text, whiteSpace: "nowrap" }}>{label}</div>
      {verdict !== "none" ? <Badge verdict={verdict} at={v} size={size * 1.05} /> : null}
    </div>
  );
};

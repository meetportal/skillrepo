import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { C, SANS, SERIF } from "../lib/brand";
import { BOUNCY, EASE_OUT, SNAPPY, ramp, spr } from "../lib/motion";

export type Entrance = "rise" | "slam" | "pop" | "type" | "drop" | "stretch";

export type WordProps = {
  text: string;
  at: number;
  size: number;
  entrance?: Entrance;
  accent?: boolean;
  color?: string;
  weight?: number;
  underline?: boolean;
  caps?: boolean;
  tracking?: string;
};

const Underline: React.FC<{ at: number; color: string }> = ({ at, color }) => {
  const frame = useCurrentFrame();
  const p = ramp(frame, at + 4, at + 14);
  return (
    <div
      style={{
        position: "absolute",
        left: "4%",
        right: "4%",
        bottom: "0.02em",
        height: "0.07em",
        borderRadius: 99,
        background: color,
        transform: `scaleX(${p})`,
        transformOrigin: "left center",
      }}
    />
  );
};

export const KWord: React.FC<WordProps> = ({
  text,
  at,
  size,
  entrance = "rise",
  accent = false,
  color,
  weight = 800,
  underline = accent,
  caps = false,
  tracking = "-0.02em",
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const ink = color ?? (accent ? C.accent : C.text);
  const font: React.CSSProperties = accent
    ? { fontFamily: SERIF, fontStyle: "italic", fontWeight: 700, fontSize: size * 1.08, letterSpacing: "0em", padding: "0 0.08em" }
    : { fontFamily: SANS, fontWeight: weight, fontSize: size, letterSpacing: tracking };
  const shown = caps ? text.toUpperCase() : text;
  const base: React.CSSProperties = {
    ...font,
    color: ink,
    lineHeight: 1.05,
    display: "inline-block",
    position: "relative",
    whiteSpace: "pre",
    textShadow: "0 6px 24px rgba(0,0,0,0.35)",
  };

  if (frame < at - 1) return <span style={{ ...base, opacity: 0 }}>{shown}</span>;

  if (entrance === "type") {
    const count = Math.max(0, Math.floor((frame - at) * 1.6) + 1);
    return (
      <span style={base}>
        <span>{shown.slice(0, count)}</span>
        <span style={{ opacity: 0 }}>{shown.slice(count)}</span>
        {underline ? <Underline at={at + shown.length / 1.6} color={ink} /> : null}
      </span>
    );
  }

  if (entrance === "rise" || entrance === "drop") {
    const p = ramp(frame, at - 1, at + 8, EASE_OUT);
    const dir = entrance === "rise" ? 1 : -1;
    return (
      <span style={{ display: "inline-block", overflow: "hidden", verticalAlign: "bottom", padding: "0.06em 0.04em 0.12em" }}>
        <span style={{ ...base, transform: `translateY(${(1 - p) * 110 * dir}%) rotate(${(1 - p) * 6 * dir}deg)` }}>
          {shown}
          {underline ? <Underline at={at} color={ink} /> : null}
        </span>
      </span>
    );
  }

  if (entrance === "slam") {
    const p = spr(frame, fps, at - 1, SNAPPY);
    const scale = interpolate(p, [0, 1], [1.7, 1]);
    const blur = interpolate(p, [0, 0.7, 1], [14, 2, 0]);
    return (
      <span style={{ ...base, opacity: Math.min(1, p * 2.5), transform: `scale(${scale})`, filter: `blur(${blur}px)` }}>
        {shown}
        {underline ? <Underline at={at} color={ink} /> : null}
      </span>
    );
  }

  if (entrance === "stretch") {
    const p = spr(frame, fps, at - 1, SNAPPY);
    return (
      <span style={{ ...base, opacity: Math.min(1, p * 3), transform: `scaleX(${interpolate(p, [0, 1], [0.2, 1])}) scaleY(${interpolate(p, [0, 1], [1.6, 1])})` }}>
        {shown}
        {underline ? <Underline at={at} color={ink} /> : null}
      </span>
    );
  }

  const p = spr(frame, fps, at - 1, BOUNCY);
  return (
    <span style={{ ...base, opacity: Math.min(1, p * 3), transform: `scale(${p})` }}>
      {shown}
      {underline ? <Underline at={at} color={ink} /> : null}
    </span>
  );
};

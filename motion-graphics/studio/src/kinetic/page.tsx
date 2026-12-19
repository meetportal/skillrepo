import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { EASE_IN, EASE_OUT, ramp } from "../lib/motion";

export type Exit = "up" | "zoom" | "left" | "cut";

export const Page: React.FC<{
  from: number;
  to: number;
  exit?: Exit;
  y?: number;
  gap?: number;
  align?: "center" | "flex-start";
  children: React.ReactNode;
}> = ({ from, to, exit = "up", y = 0, gap = 6, align = "center", children }) => {
  const frame = useCurrentFrame();
  if (frame < from - 2 || frame >= to) return null;
  const out = exit === "cut" ? 0 : ramp(frame, to - 6, to, EASE_IN);
  const settle = ramp(frame, from - 2, from + 16, EASE_OUT);
  const transform =
    exit === "zoom"
      ? `scale(${1 + out * 0.35})`
      : exit === "left"
        ? `translateX(${-out * 900}px)`
        : `translateY(${-out * 140}px)`;
  return (
    <AbsoluteFill
      style={{
        justifyContent: "center",
        alignItems: align,
        paddingLeft: 90,
        paddingRight: 90,
        opacity: 1 - out,
        filter: out > 0 ? `blur(${out * 10}px)` : undefined,
        transform: `${transform} translateY(${y + interpolate(settle, [0, 1], [24, 0])}px)`,
      }}
    >
      <div style={{ display: "flex", flexDirection: "column", alignItems: align, gap }}>{children}</div>
    </AbsoluteFill>
  );
};

export const Line: React.FC<{ children: React.ReactNode; gap?: number }> = ({ children, gap = 22 }) => (
  <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", alignItems: "baseline", columnGap: gap }}>
    {children}
  </div>
);

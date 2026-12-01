import { interpolate, useCurrentFrame } from "remotion";
import { Logo } from "./logo";

export const TopLogo: React.FC<{ hidden: [number, number][] }> = ({ hidden }) => {
  const frame = useCurrentFrame();
  const visibility = hidden.reduce((acc, [a, b]) => {
    const v = interpolate(frame, [a - 6, a, b, b + 6], [1, 0, 0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
    return Math.min(acc, v);
  }, interpolate(frame, [0, 10], [0, 1], { extrapolateRight: "clamp" }));
  return (
    <div
      style={{
        position: "absolute",
        top: 147,
        left: 0,
        right: 0,
        display: "flex",
        justifyContent: "center",
        opacity: visibility * 0.95,
        filter: "drop-shadow(0 4px 14px rgba(0,0,0,0.45))",
      }}
    >
      <Logo variant="white" width={300} />
    </div>
  );
};

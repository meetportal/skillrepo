import { interpolate, staticFile, useCurrentFrame } from "remotion";
import { Logo } from "../lib/logo";
import { EMPH, IN_OUT } from "./track";

const HEADER = { top: 226, width: 280, glow: 0 };
const HERO = { top: 300, width: 620, glow: 1 };

const clamp = (v: number) => Math.min(1, Math.max(0, v));

export const MorphLogo: React.FC<{ hero: [number, number]; hideAt: number }> = ({ hero, hideAt }) => {
  const f = useCurrentFrame();
  const up = EMPH(clamp((f - hero[0]) / 14));
  const down = IN_OUT(clamp((f - hero[1]) / 14));
  const k = up * (1 - down);
  const show = 1 - clamp((f - hideAt) / 8);
  if (show <= 0) return null;
  const top = HEADER.top + (HERO.top - HEADER.top) * k;
  const width = HEADER.width + (HERO.width - HEADER.width) * k;
  const shine = interpolate(f, [hero[0] + 12, hero[0] + 36], [-0.3, 1.3], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <div style={{ position: "absolute", top, left: 84 + ((1080 - width) / 2 - 84) * k, opacity: show * 0.97 }}>
      <div style={{ position: "relative", width, filter: `drop-shadow(0 ${4 + 8 * k}px ${14 + 26 * k}px rgba(${k > 0.2 ? "74,142,219" : "0,0,0"},${0.45 + 0.1 * k}))` }}>
        <Logo variant="white" width={width} />
        {k > 0.5 ? (
          <div
            style={{
              position: "absolute",
              inset: 0,
              WebkitMaskImage: `url(${staticFile("logos/mailinfra-logo-white.svg")})`,
              WebkitMaskSize: "100% 100%",
              background: `linear-gradient(105deg, transparent ${shine * 100 - 15}%, rgba(255,255,255,0.95) ${shine * 100}%, transparent ${shine * 100 + 15}%)`,
            }}
          />
        ) : null}
      </div>
    </div>
  );
};

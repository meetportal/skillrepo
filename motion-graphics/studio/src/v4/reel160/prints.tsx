import { AbsoluteFill, Composition, registerRoot, useCurrentFrame } from "remotion";

const W = 1400;
const H = 2400;

const Wood: React.FC = () => {
  const planks = [0, 820, 1640, H];
  const tones = ["#7A4A2A", "#84522F", "#744527"];
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
      <defs>
        <filter id="grain" x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.0022 0.045" numOctaves={5} seed={11} result="n" />
          <feColorMatrix in="n" type="matrix" values="0 0 0 0 0.16  0 0 0 0 0.08  0 0 0 0 0.03  2.6 0 0 0 -1.05" />
        </filter>
        <filter id="streak" x="0" y="0" width="100%" height="100%">
          <feTurbulence type="turbulence" baseFrequency="0.0016 0.11" numOctaves={3} seed={4} result="n" />
          <feColorMatrix in="n" type="matrix" values="0 0 0 0 0.2  0 0 0 0 0.1  0 0 0 0 0.04  0 0 0 -2.2 1.25" />
        </filter>
        <filter id="pores" x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.035 0.9" numOctaves={2} seed={21} result="n" />
          <feColorMatrix in="n" type="matrix" values="0 0 0 0 0.12  0 0 0 0 0.06  0 0 0 0 0.02  3 0 0 0 -1.7" />
        </filter>
        <filter id="glow" x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.0012 0.012" numOctaves={2} seed={8} result="n" />
          <feColorMatrix in="n" type="matrix" values="0 0 0 0 1  0 0 0 0 0.78  0 0 0 0 0.52  1.4 0 0 0 -0.55" />
        </filter>
        <linearGradient id="sheen" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#FFE2B8" stopOpacity="0.16" />
          <stop offset="0.5" stopColor="#FFE2B8" stopOpacity="0" />
          <stop offset="1" stopColor="#1A0C04" stopOpacity="0.22" />
        </linearGradient>
      </defs>
      {planks.slice(0, -1).map((y, i) => (
        <rect key={y} x={0} y={y} width={W} height={planks[i + 1]! - y} fill={tones[i]} />
      ))}
      <rect width={W} height={H} filter="url(#glow)" opacity={0.35} />
      <rect width={W} height={H} filter="url(#grain)" opacity={0.85} />
      <rect width={W} height={H} filter="url(#streak)" opacity={0.5} />
      <rect width={W} height={H} filter="url(#pores)" opacity={0.55} />
      {planks.slice(1, -1).map((y) => (
        <g key={y}>
          <rect x={0} y={y - 4} width={W} height={6} fill="#2A160A" opacity={0.85} />
          <rect x={0} y={y + 2} width={W} height={3} fill="#C89366" opacity={0.25} />
        </g>
      ))}
      <rect width={W} height={H} fill="url(#sheen)" />
    </svg>
  );
};

const Gobo: React.FC = () => {
  const pane = { w: 330, h: 470, gap: 34 };
  const panes = [0, 1].flatMap((r) => [0, 1].map((c) => ({ x: c * (pane.w + pane.gap), y: r * (pane.h + pane.gap) })));
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
      <defs>
        <filter id="soft" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="22" />
        </filter>
        <filter id="wide" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="120" />
        </filter>
      </defs>
      <rect width={W} height={H} fill="#000" />
      <ellipse cx={700} cy={1200} rx={560} ry={760} fill="#6A5A48" filter="url(#wide)" />
      <g transform="translate(700 1200) rotate(-14) skewX(-22) translate(-347 -487)" filter="url(#soft)">
        {panes.map((p, i) => (
          <rect key={i} x={p.x} y={p.y} width={pane.w} height={pane.h} rx={6} fill="#FFF3DE" />
        ))}
      </g>
    </svg>
  );
};

const Prints: React.FC = () => {
  const f = useCurrentFrame();
  return <AbsoluteFill style={{ background: "#000" }}>{f === 0 ? <Wood /> : <Gobo />}</AbsoluteFill>;
};

registerRoot(() => <Composition id="Prints160" component={Prints} durationInFrames={2} fps={30} width={W} height={H} />);

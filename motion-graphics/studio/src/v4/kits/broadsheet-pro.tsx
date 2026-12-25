import { loadFont } from "@remotion/fonts";
import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import { continueRender, delayRender, Easing, Img, random, staticFile } from "remotion";
import { chunkWords, EASE, tween, type Word } from "./premium";

export const SERIF = "BroadsheetSerif";
export const GOTHIC = "BroadsheetGothic";

const fontsLoaded = Promise.all([
  loadFont({ family: SERIF, url: staticFile("fonts/news-PlayfairDisplay.ttf"), weight: "400 900" }),
  loadFont({ family: GOTHIC, url: staticFile("fonts/news-UnifrakturMaguntia.ttf"), weight: "400" }),
]).then(() => document.fonts.ready);

export const useBroadsheetReady = () => {
  const [handle] = useState(() => delayRender("broadsheet fonts"));
  const [ready, setReady] = useState(false);
  useEffect(() => {
    fontsLoaded.then(() => {
      setReady(true);
      continueRender(handle);
    });
  }, [handle]);
  return ready;
};

export const BS = {
  paper: "#EDE6D4",
  ink: "#1F1C19",
  inkSoft: "#4B453E",
  red: "#B5231B",
  wood: "#B98A5E",
  brand: "#2870BC",
};

export const PAGE = { w: 1200, h: 2600 };

export const TEX = {
  paper: "broadsheet/paper.jpg",
  ink: "broadsheet/ink.png",
  stamp: "broadsheet/stamp.png",
  wood: "broadsheet/wood.jpg",
  light: "broadsheet/light.png",
  shade: "broadsheet/shade.png",
  cup: "broadsheet/cup.png",
  napkin: "broadsheet/napkin.png",
  envelope: "broadsheet/photo-envelope.png",
};

export const BROADSHEET_TEXTURES = [...Object.values(TEX), ...[0, 1, 2, 3, 4, 5].map((t) => `r6/grain-${t}.png`)];

export const TexturePreload: React.FC<{ extra?: string[] }> = ({ extra = [] }) => (
  <>
    {[...BROADSHEET_TEXTURES, ...extra].map((file) => (
      <Img key={file} src={staticFile(file)} style={{ position: "absolute", left: 0, top: 0, width: 1, height: 1, opacity: 0.01 }} />
    ))}
  </>
);

const url = (file: string) => `url(${staticFile(file)})`;
export const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
export const smooth01 = (v: number) => {
  const t = clamp01(v);
  return t * t * (3 - 2 * t);
};
export const abs = (x: number, y: number, w?: number, h?: number, extra: CSSProperties = {}): CSSProperties => ({ position: "absolute", left: x, top: y, width: w, height: h, ...extra });

let measureCtx: CanvasRenderingContext2D | null = null;
export const textWidth = (text: string, family: string, weight: number, size: number) => {
  if (!measureCtx) measureCtx = document.createElement("canvas").getContext("2d");
  if (!measureCtx) return text.length * size * 0.6;
  measureCtx.font = `${weight} ${size}px "${family}"`;
  return measureCtx.measureText(text).width;
};
export const fit = (text: string, family: string, weight: number, width: number, max = 400, tracking = 0) => {
  const w100 = textWidth(text, family, weight, 100) / 100 + tracking * text.length;
  return Math.min(max, width / w100);
};

export const lineCount = (text: string, family: string, weight: number, size: number, width: number) => {
  let lines = 1;
  let cur = "";
  for (const word of text.split(" ")) {
    const next = cur ? `${cur} ${word}` : word;
    if (cur && textWidth(next, family, weight, size) > width) {
      lines++;
      cur = word;
    } else cur = next;
  }
  return lines;
};

export type Cam = { x: number; y: number; s: number; r: number };
export type CamShot = { at: number; dur?: number } & Partial<Cam>;

export const camAt = (f: number, shots: CamShot[]): Cam => {
  const first = shots[0];
  let cur: Cam = { x: first?.x ?? 600, y: first?.y ?? 1100, s: first?.s ?? 1, r: first?.r ?? 0 };
  for (const shot of shots) {
    if (f < shot.at) break;
    const target: Cam = { x: shot.x ?? cur.x, y: shot.y ?? cur.y, s: shot.s ?? cur.s, r: shot.r ?? cur.r };
    const p = EASE.inOut(clamp01((f - shot.at) / Math.max(1, shot.dur ?? 40)));
    cur = { x: cur.x + (target.x - cur.x) * p, y: cur.y + (target.y - cur.y) * p, s: cur.s + (target.s - cur.s) * p, r: cur.r + (target.r - cur.r) * p };
  }
  return cur;
};

export const camTransform = (c: Cam) => `translate(540px, 960px) scale(${c.s}) rotate(${c.r}deg) translate(${-c.x}px, ${-c.y}px)`;

export const viewRect = (c: Cam, margin = 120) => {
  const d = Math.hypot(540, 960) / c.s + margin;
  return { x: Math.floor(c.x - d), y: Math.floor(c.y - d), w: Math.ceil(d * 2), h: Math.ceil(d * 2) };
};

export const Table: React.FC<{ cam: Cam }> = ({ cam }) => {
  const v = viewRect(cam);
  return <div style={abs(v.x, v.y, v.w, v.h, { backgroundColor: BS.wood, backgroundImage: url(TEX.wood), backgroundSize: "1400px 1400px", backgroundPosition: `${-v.x}px ${-v.y}px` })} />;
};

export const WindowLight: React.FC<{ x: number; y: number; w: number; h: number; f: number; cam: Cam }> = ({ x, y, w, h, f, cam }) => {
  const v = viewRect(cam);
  const ox = x + Math.sin(f / 140) * 14;
  const oy = y + Math.cos(f / 170) * 10;
  return (
    <div
      style={abs(v.x, v.y, v.w, v.h, {
        backgroundColor: "#ffffff",
        backgroundImage: url(TEX.light),
        backgroundSize: `${w}px ${h}px`,
        backgroundRepeat: "no-repeat",
        backgroundPosition: `${ox - v.x}px ${oy - v.y}px`,
        mixBlendMode: "multiply",
        pointerEvents: "none",
      })}
    />
  );
};

export const Prop: React.FC<{ src: string; x: number; y: number; size: number; rot?: number }> = ({ src, x, y, size, rot = 0 }) => (
  <Img src={staticFile(src)} style={abs(x - size / 2, y - size / 2, size, size, { transform: `rotate(${rot}deg)` })} />
);

export const Sheet: React.FC<{
  w?: number;
  h?: number;
  children?: ReactNode;
  stamps?: ReactNode;
  gutter?: "left" | "right" | "none";
  lift?: number;
  seed?: number;
  lite?: boolean;
}> = ({ w = PAGE.w, h = PAGE.h, children, stamps, gutter = "none", lift = 1, seed = 0, lite = false }) => (
  <div
    style={abs(0, 0, w, h, {
      isolation: lite ? undefined : "isolate",
      overflow: lite ? undefined : "hidden",
      backgroundColor: BS.paper,
      backgroundImage: url(TEX.paper),
      backgroundSize: "720px 720px",
      backgroundPosition: `${(seed * 137) % 720}px ${(seed * 251) % 720}px`,
      boxShadow: lift > 0 && !lite ? `${6 * lift}px ${10 * lift}px ${22 * lift}px rgba(46,28,12,${0.32 * Math.min(1, lift)}), 1px 2px 3px rgba(46,28,12,0.25)` : undefined,
    })}
  >
    <div
      style={lite ? abs(0, 0, w, h, { color: "#2B2723" }) : abs(0, 0, w, h, {
        mixBlendMode: "multiply",
        WebkitMaskImage: url(TEX.ink),
        maskImage: url(TEX.ink),
        WebkitMaskSize: "520px 520px",
        maskSize: "520px 520px",
        color: BS.ink,
      })}
    >
      {children}
    </div>
    {stamps ? <div style={abs(0, 0, w, h, lite ? {} : { mixBlendMode: "multiply" })}>{stamps}</div> : null}
    {lite ? null : <div style={abs(0, 0, w, h, { backgroundImage: url(TEX.shade), backgroundSize: "100% 100%", mixBlendMode: "soft-light", opacity: 0.9 })} />}
    {gutter !== "none" ? (
      <div
        style={abs(0, 0, w, h, {
          background: `linear-gradient(${gutter === "left" ? 90 : 270}deg, rgba(60,40,20,0.28) 0px, rgba(60,40,20,0.1) 40px, rgba(60,40,20,0) 130px)`,
          mixBlendMode: "multiply",
        })}
      />
    ) : null}
  </div>
);

export const Stack: React.FC<{ w?: number; h?: number; sheets?: number }> = ({ w = PAGE.w, h = PAGE.h, sheets = 3 }) => (
  <>
    {Array.from({ length: sheets }, (_, i) => sheets - i).map((k) => (
      <div
        key={k}
        style={abs(k * 2.2, k * 3, w, h, {
          backgroundColor: k % 2 ? "#E3DAC6" : "#E8E0CD",
          boxShadow: `${4 + k}px ${7 + k}px ${16 + k * 2}px rgba(46,28,12,0.28)`,
        })}
      />
    ))}
  </>
);

const caps = (size: number, extra: CSSProperties = {}): CSSProperties => ({ fontFamily: SERIF, fontWeight: 700, fontSize: size, letterSpacing: "0.14em", textTransform: "uppercase", whiteSpace: "nowrap", ...extra });

export const Rule: React.FC<{ x: number; y: number; w: number; weight?: number; double?: boolean }> = ({ x, y, w, weight = 3, double = false }) => (
  <>
    <div style={abs(x, y, w, weight, { background: BS.ink })} />
    {double ? <div style={abs(x, y + weight + 5, w, Math.max(1.5, weight * 0.4), { background: BS.ink })} /> : null}
  </>
);

export const Masthead: React.FC<{ y: number; name: string; strip: string[]; w?: number }> = ({ y, name, strip, w = PAGE.w }) => {
  const size = fit(name, GOTHIC, 400, w - 160, 170);
  return (
    <>
      <div style={abs(0, y, w, size * 1.15, { fontFamily: GOTHIC, fontSize: size, lineHeight: 1.1, textAlign: "center", whiteSpace: "nowrap", textShadow: `0 0 1px ${BS.ink}` })}>{name}</div>
      <Rule x={50} y={y + size * 1.2} w={w - 100} weight={4} double />
      <div style={abs(50, y + size * 1.2 + 18, w - 100, 44, { display: "flex", justifyContent: "space-between", alignItems: "center", ...caps(22) })}>
        {strip.map((s, i) => (
          <span key={i}>{s}</span>
        ))}
      </div>
      <Rule x={50} y={y + size * 1.2 + 68} w={w - 100} weight={2} />
    </>
  );
};

export const Headline: React.FC<{ x: number; y: number; w: number; lines: string[]; weight?: number; max?: number; gap?: number; tracking?: number; upper?: boolean }> = ({
  x,
  y,
  w,
  lines,
  weight = 900,
  max = 260,
  gap = 0.98,
  tracking = -0.01,
  upper = true,
}) => {
  let top = y;
  return (
    <>
      {lines.map((line, i) => {
        const text = upper ? line.toUpperCase() : line;
        const size = fit(text, SERIF, weight, w, max, tracking);
        const el = (
          <div key={i} style={abs(x, top, w, size * gap, { fontFamily: SERIF, fontWeight: weight, fontSize: size, lineHeight: `${size * gap}px`, letterSpacing: `${tracking}em`, whiteSpace: "nowrap", textShadow: `0 0 1.2px ${BS.ink}` })}>
            {text}
          </div>
        );
        top += size * gap + 6;
        return el;
      })}
    </>
  );
};

export const headlineHeight = (lines: string[], w: number, weight = 900, max = 260, gap = 0.98, tracking = -0.01) =>
  lines.reduce((sum, line) => sum + fit(line.toUpperCase(), SERIF, weight, w, max, tracking) * gap + 6, 0);

export const Text: React.FC<{ x: number; y: number; w: number; size: number; weight?: number; children: ReactNode; align?: "left" | "center" | "right"; italic?: boolean; lh?: number; style?: CSSProperties }> = ({
  x,
  y,
  w,
  size,
  weight = 400,
  children,
  align = "left",
  italic = false,
  lh = 1.15,
  style = {},
}) => (
  <div style={abs(x, y, w, undefined, { fontFamily: SERIF, fontSize: size, fontWeight: weight, lineHeight: lh, textAlign: align, fontStyle: italic ? "italic" : "normal", ...style })}>{children}</div>
);

export const Caps: React.FC<{ x: number; y: number; w?: number; size?: number; children: ReactNode; align?: "left" | "center" | "right"; color?: string }> = ({ x, y, w, size = 24, children, align = "left", color }) => (
  <div style={abs(x, y, w, undefined, { ...caps(size), textAlign: align, color })}>{children}</div>
);

const FILLER = [
  "Residents along the high street woke to bright weather and a familiar silence in their inboxes. Shopkeepers opened early, the bakery sold out of rolls before the post arrived, and the council confirmed the new crossing will be painted by the end of the month.",
  "At the market, traders said the morning had been quiet but pleasant. A spokesperson for the library asked borrowers to return overdue books before the reading festival, which opens this weekend with a talk on letters that changed the town.",
  "Commuters reported a smooth journey into the city, with only light delays near the bridge. The weather is expected to hold through the afternoon, with a gentle breeze from the west and a chance of showers late in the evening.",
  "In sport, the town team held its nerve in the second half and earned a draw away from home. The coach praised the defence and said the squad would rest before the cup tie next week. Supporters travelled in good numbers and sang throughout.",
  "The parish hall will host a breakfast for volunteers on Sunday. Organisers have asked for donations of jam, tea and folding chairs, and promise that every guest will leave with a slice of cake and the latest edition of this paper.",
  "Readers have written in once again about the hedges on Mill Lane. The council said a team would trim them before the school holidays, and thanked residents for their patience and for the many photographs of the hedges sent to its office.",
];

export const filler = (seed: number, paragraphs: number) => Array.from({ length: paragraphs }, (_, i) => FILLER[(seed + i) % FILLER.length]!);

export const Body: React.FC<{ x: number; y: number; w: number; h: number; cols?: number; size?: number; seed?: number; dropCap?: boolean; lead?: string }> = ({
  x,
  y,
  w,
  h,
  cols = 1,
  size = 25,
  seed = 0,
  dropCap = false,
  lead,
}) => (
  <div
    lang="en"
    style={abs(x, y, w, h, {
      overflow: "hidden",
      columnCount: cols,
      columnGap: 34,
      columnRule: cols > 1 ? `1px solid rgba(31,28,25,0.55)` : undefined,
      columnFill: "auto",
      fontFamily: SERIF,
      fontSize: size,
      lineHeight: 1.32,
      textAlign: "justify",
      hyphens: "auto",
      fontWeight: 400,
    })}
  >
    {filler(seed, 12).map((p, i) => (
      <p key={i} style={{ margin: 0, textIndent: i === 0 ? 0 : "1.2em" }}>
        {i === 0 && dropCap ? <span style={{ float: "left", fontSize: size * 3.6, lineHeight: 0.82, fontWeight: 900, marginRight: 8, marginTop: 6 }}>{(lead ?? p)[0]}</span> : null}
        {i === 0 && lead ? (dropCap ? lead.slice(1) : lead) + " " : null}
        {i === 0 && dropCap && !lead ? p.slice(1) : p}
      </p>
    ))}
  </div>
);

export const Halftone: React.FC<{ x: number; y: number; w: number; h: number; src: string; caption?: string }> = ({ x, y, w, h, src, caption }) => (
  <>
    <div style={abs(x, y, w, h, { outline: `2px solid ${BS.ink}`, backgroundImage: url(src), backgroundSize: "cover", backgroundPosition: "center" })} />
    {caption ? <Text x={x} y={y + h + 12} w={w} size={26} italic style={{ fontStyle: "italic" }}>{caption}</Text> : null}
  </>
);

export const PullQuote: React.FC<{ x: number; y: number; w: number; text: string; by: string; size?: number }> = ({ x, y, w, text, by, size = 76 }) => (
  <>
    <Rule x={x} y={y} w={w} weight={5} />
    <div style={abs(x - 6, y + 2, 140, 160, { fontFamily: SERIF, fontWeight: 900, fontSize: 210, lineHeight: 1 })}>{"\u201C"}</div>
    <Text x={x + 120} y={y + 44} w={w - 120} size={size} weight={600} lh={1.08} style={{ letterSpacing: "-0.01em" }}>
      {text}
    </Text>
    <Caps x={x + 120} y={y + 44 + size * 3.4} size={26}>
      {by}
    </Caps>
  </>
);

export const Arrow: React.FC<{ x: number; y: number; w: number; h?: number }> = ({ x, y, w, h = 60 }) => (
  <svg style={abs(x, y, w, h)} viewBox={`0 0 ${w} ${h}`}>
    <path d={`M0 ${h * 0.4} H${w - h * 0.7} V${h * 0.12} L${w} ${h / 2} L${w - h * 0.7} ${h * 0.88} V${h * 0.6} H0 Z`} fill={BS.ink} />
  </svg>
);

export const Teaser: React.FC<{ x: number; y: number; w: number; h: number; title: string; line: string }> = ({ x, y, w, h, title, line }) => {
  const size = fit(title.toUpperCase(), SERIF, 900, w - 60, 90);
  return (
    <div style={abs(x, y, w, h, { border: `5px solid ${BS.ink}`, boxSizing: "border-box" })}>
      <div style={abs(24, 22, w - 48, size, { fontFamily: SERIF, fontWeight: 900, fontSize: size, lineHeight: 1, whiteSpace: "nowrap" })}>{title.toUpperCase()}</div>
      <div style={abs(24, 40 + size, w - 220, 70, { fontFamily: SERIF, fontWeight: 700, fontSize: 56, lineHeight: 1.1, whiteSpace: "nowrap" })}>{line}</div>
      <Arrow x={w - 190} y={48 + size} w={160} h={58} />
    </div>
  );
};

const Hatch: React.FC<{ id: string; gap?: number; angle?: number; width?: number }> = ({ id, gap = 6, angle = 45, width = 1.6 }) => (
  <pattern id={id} width={gap} height={gap} patternUnits="userSpaceOnUse" patternTransform={`rotate(${angle})`}>
    <line x1={0} y1={0} x2={0} y2={gap} stroke={BS.ink} strokeWidth={width} />
  </pattern>
);

export const IconSigns: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 200 200">
    <defs>
      <Hatch id="sg-h" gap={5} angle={0} />
      <Hatch id="sg-d" gap={4} angle={45} width={1.3} />
    </defs>
    <ellipse cx={100} cy={188} rx={56} ry={8} fill="url(#sg-d)" />
    <rect x={92} y={22} width={16} height={166} fill="none" stroke={BS.ink} strokeWidth={3} />
    <rect x={101} y={24} width={6} height={162} fill="url(#sg-h)" />
    {[
      { y: 36, d: 1, w: 96 },
      { y: 84, d: -1, w: 90 },
      { y: 132, d: 1, w: 80 },
    ].map((b, i) => {
      const x0 = b.d > 0 ? 100 : 100 - b.w;
      const tip = b.d > 0 ? x0 + b.w + 20 : x0 - 20;
      const back = b.d > 0 ? x0 - 18 : x0 + b.w + 18;
      const end = b.d > 0 ? x0 + b.w : x0;
      return (
        <g key={i}>
          <path d={`M${back} ${b.y} L${end} ${b.y} L${tip} ${b.y + 17} L${end} ${b.y + 34} L${back} ${b.y + 34} Z`} fill="#fff0" stroke={BS.ink} strokeWidth={3} strokeLinejoin="round" />
          <path d={`M${back} ${b.y + 24} L${end} ${b.y + 24} L${tip - 6 * b.d} ${b.y + 26} L${end} ${b.y + 34} L${back} ${b.y + 34} Z`} fill="url(#sg-d)" />
          <line x1={back + 10 * b.d} y1={b.y + 12} x2={end - 14 * b.d} y2={b.y + 12} stroke={BS.ink} strokeWidth={2.5} />
          <line x1={back + 10 * b.d} y1={b.y + 19} x2={end - 34 * b.d} y2={b.y + 19} stroke={BS.ink} strokeWidth={2} />
        </g>
      );
    })}
  </svg>
);

export const IconHourglass: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 200 200">
    <defs>
      <Hatch id="hg-a" gap={4} angle={45} width={1.4} />
      <Hatch id="hg-b" gap={3.2} angle={-30} width={1.2} />
    </defs>
    <rect x={44} y={14} width={112} height={18} rx={3} fill="url(#hg-a)" stroke={BS.ink} strokeWidth={3} />
    <rect x={44} y={168} width={112} height={18} rx={3} fill="url(#hg-a)" stroke={BS.ink} strokeWidth={3} />
    <line x1={54} y1={32} x2={54} y2={168} stroke={BS.ink} strokeWidth={4} />
    <line x1={146} y1={32} x2={146} y2={168} stroke={BS.ink} strokeWidth={4} />
    <path d="M66 32 C66 74 96 86 96 100 C96 114 66 126 66 168 L134 168 C134 126 104 114 104 100 C104 86 134 74 134 32 Z" fill="none" stroke={BS.ink} strokeWidth={3} />
    <path d="M78 62 C84 80 97 88 98 100 L102 100 C103 88 116 80 122 62 Z" fill="url(#hg-b)" />
    <line x1={100} y1={100} x2={100} y2={150} stroke={BS.ink} strokeWidth={1.6} strokeDasharray="2 3" />
    <path d="M70 166 C76 140 92 134 100 132 C108 134 124 140 130 166 Z" fill="url(#hg-b)" stroke={BS.ink} strokeWidth={1.5} />
    <path d="M122 40 C120 64 112 76 106 84" fill="none" stroke={BS.ink} strokeWidth={1.4} opacity={0.6} />
  </svg>
);

export const IconMetronome: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 200 200">
    <defs>
      <Hatch id="mt-a" gap={4} angle={80} width={1.4} />
      <Hatch id="mt-b" gap={5} angle={0} width={1.3} />
    </defs>
    <path d="M72 20 L128 20 L162 178 L38 178 Z" fill="none" stroke={BS.ink} strokeWidth={3.2} strokeLinejoin="round" />
    <path d="M100 20 L128 20 L162 178 L100 178 Z" fill="url(#mt-a)" />
    <rect x={30} y={176} width={140} height={14} fill="url(#mt-b)" stroke={BS.ink} strokeWidth={3} />
    <path d="M66 118 L134 118 L144 166 L56 166 Z" fill="#fff0" stroke={BS.ink} strokeWidth={2.4} />
    <line x1={100} y1={150} x2={124} y2={34} stroke={BS.ink} strokeWidth={4} strokeLinecap="round" />
    <path d="M112 76 l18 4 l-4 18 l-18 -4 Z" fill={BS.ink} />
    <circle cx={100} cy={150} r={6} fill={BS.ink} />
    {[0, 1, 2, 3, 4].map((i) => (
      <line key={i} x1={82 + i * 9} y1={44 + i * 0.5} x2={82 + i * 9} y2={52} stroke={BS.ink} strokeWidth={1.6} />
    ))}
  </svg>
);

export const IconEnvelope: React.FC<{ w: number; h?: number; label?: string; tilt?: number }> = ({ w, h = w * 0.62, label, tilt = 0 }) => (
  <svg width={w} height={h} viewBox="0 0 100 62" style={{ transform: `rotate(${tilt}deg)`, overflow: "visible" }}>
    <defs>
      <Hatch id="ev-h" gap={2.6} angle={45} width={0.8} />
    </defs>
    <rect x={2} y={2} width={96} height={58} fill="#fff0" stroke={BS.ink} strokeWidth={2.4} />
    <path d="M2 2 L50 36 L98 2" fill="none" stroke={BS.ink} strokeWidth={2} />
    <path d="M2 60 L38 30 M98 60 L62 30" fill="none" stroke={BS.ink} strokeWidth={1.4} />
    <path d="M2 60 L38 30 L50 38 L62 30 L98 60 Z" fill="url(#ev-h)" opacity={0.55} />
    {label ? (
      <text x={50} y={53} textAnchor="middle" fontFamily={SERIF} fontWeight={800} fontSize={11} fill={BS.ink} letterSpacing={0.6}>
        {label}
      </text>
    ) : null}
  </svg>
);

export const IconInvoice: React.FC<{ w: number; tilt?: number }> = ({ w, tilt = -6 }) => (
  <svg width={w} height={w * 1.3} viewBox="0 0 200 260" style={{ transform: `rotate(${tilt}deg)`, overflow: "visible" }}>
    <defs>
      <Hatch id="iv-h" gap={4} angle={45} width={1.3} />
      <Hatch id="iv-v" gap={3.5} angle={0} width={1} />
    </defs>
    <path d="M14 14 L186 14 L194 254 L22 254 Z" fill="url(#iv-h)" transform="translate(10 8)" />
    <path d="M10 10 L160 10 L190 40 L190 250 L10 250 Z" fill={BS.paper} stroke={BS.ink} strokeWidth={3.5} strokeLinejoin="round" />
    <path d="M160 10 L160 40 L190 40" fill="url(#iv-v)" stroke={BS.ink} strokeWidth={2.5} />
    <text x={28} y={62} fontFamily={SERIF} fontWeight={900} fontSize={34} fill={BS.ink} letterSpacing={2}>
      INVOICE
    </text>
    <line x1={28} y1={76} x2={170} y2={76} stroke={BS.ink} strokeWidth={3} />
    {[0, 1, 2, 3, 4].map((i) => (
      <g key={i}>
        <line x1={28} y1={102 + i * 24} x2={120 - (i % 2) * 22} y2={102 + i * 24} stroke={BS.ink} strokeWidth={4} opacity={0.75} />
        <line x1={140} y1={102 + i * 24} x2={170} y2={102 + i * 24} stroke={BS.ink} strokeWidth={4} opacity={0.75} />
      </g>
    ))}
    <line x1={28} y1={222} x2={170} y2={222} stroke={BS.ink} strokeWidth={2} />
    <rect x={112} y={196} width={58} height={20} fill="url(#iv-v)" stroke={BS.ink} strokeWidth={2} />
    <text x={28} y={214} fontFamily={SERIF} fontWeight={800} fontSize={20} fill={BS.ink}>
      DUE
    </text>
  </svg>
);

export const DomainDiagram: React.FC<{ x: number; y: number; w: number; h: number; domain: string }> = ({ x, y, w, h, domain }) => {
  const lane = (yy: number, label: string, n: number, word?: string) => (
    <g>
      {Array.from({ length: n }, (_, i) => (
        <g key={i} transform={`translate(${328 + i * 84 + (yy > 400 ? 30 : 0)} ${yy + Math.sin(i * 1.7) * 6}) rotate(${Math.sin(i * 2.3) * 5})`}>
          <rect x={0} y={0} width={70} height={44} fill={BS.paper} stroke={BS.ink} strokeWidth={2.6} />
          <path d="M0 0 L35 25 L70 0" fill="none" stroke={BS.ink} strokeWidth={2} />
          {word ? (
            <text x={35} y={40} textAnchor="middle" fontFamily={SERIF} fontWeight={800} fontSize={9.5} fill={BS.ink} letterSpacing={0.4}>
              {word}
            </text>
          ) : null}
        </g>
      ))}
      <text x={318} y={yy - 14} fontFamily={SERIF} fontWeight={800} fontSize={30} fill={BS.ink} letterSpacing={3}>
        {label}
      </text>
    </g>
  );
  return (
    <svg style={abs(x, y, w, h)} viewBox="0 0 1100 620">
      <defs>
        <Hatch id="dg-pipe" gap={5} angle={0} width={1.4} />
        <Hatch id="dg-dense" gap={3.4} angle={0} width={1.6} />
        <Hatch id="dg-d" gap={5} angle={45} width={1.5} />
        <Hatch id="dg-x" gap={4} angle={-45} width={1.2} />
      </defs>
      <rect x={2} y={2} width={1096} height={616} fill="none" stroke={BS.ink} strokeWidth={3} />
      <text x={28} y={50} fontFamily={SERIF} fontWeight={800} fontSize={26} letterSpacing={4} fill={BS.ink}>
        FIG. A
      </text>
      <text x={130} y={52} fontFamily={SERIF} fontWeight={700} fontSize={36} fill={BS.ink}>
        One domain carried everything
      </text>
      <line x1={28} y1={72} x2={1072} y2={72} stroke={BS.ink} strokeWidth={1.5} />
      <g>
        <path d="M40 250 L170 170 L300 250 Z" fill="url(#dg-d)" stroke={BS.ink} strokeWidth={3} />
        <rect x={52} y={250} width={236} height={300} fill="none" stroke={BS.ink} strokeWidth={3} />
        <rect x={190} y={250} width={98} height={300} fill="url(#dg-pipe)" />
        {[70, 118, 166, 214].map((cx) => (
          <rect key={cx} x={cx} y={262} width={18} height={198} fill={cx > 180 ? "url(#dg-dense)" : "none"} stroke={BS.ink} strokeWidth={2} />
        ))}
        <rect x={130} y={470} width={80} height={80} fill="url(#dg-x)" stroke={BS.ink} strokeWidth={3} />
        <rect x={40} y={550} width={262} height={18} fill="url(#dg-dense)" stroke={BS.ink} strokeWidth={2.5} />
        <rect x={22} y={110} width={296} height={56} fill={BS.paper} stroke={BS.ink} strokeWidth={3.5} />
        <text x={170} y={150} textAnchor="middle" fontFamily={SERIF} fontWeight={900} fontSize={36} fill={BS.ink}>
          {domain}
        </text>
      </g>
      <g>
        <path d="M300 210 L860 210" stroke={BS.ink} strokeWidth={4} />
        <path d="M300 560 L860 560" stroke={BS.ink} strokeWidth={4} />
        <rect x={300} y={530} width={560} height={30} fill="url(#dg-dense)" />
        <rect x={300} y={212} width={560} height={14} fill="url(#dg-pipe)" />
        <ellipse cx={860} cy={385} rx={34} ry={175} fill="none" stroke={BS.ink} strokeWidth={3} />
      </g>
      {lane(282, "COLD EMAIL", 6)}
      {lane(436, "INVOICES", 5, "INVOICE")}
      <g>
        <path d="M900 330 L1076 330 L1056 590 L920 590 Z" fill="none" stroke={BS.ink} strokeWidth={3.5} strokeLinejoin="round" />
        <path d="M1010 330 L1076 330 L1056 590 L1004 590 Z" fill="url(#dg-d)" />
        <rect x={892} y={312} width={192} height={22} fill="url(#dg-dense)" stroke={BS.ink} strokeWidth={3} />
        <rect x={918} y={420} width={140} height={64} fill={BS.paper} stroke={BS.ink} strokeWidth={3} />
        <text x={988} y={468} textAnchor="middle" fontFamily={SERIF} fontWeight={900} fontSize={42} fill={BS.ink} letterSpacing={2}>
          SPAM
        </text>
        {[
          [930, 220, 20, ""],
          [1000, 250, -24, "INVOICE"],
          [960, 286, 12, ""],
        ].map(([ex, ey, rot, word], i) => (
          <g key={i} transform={`translate(${ex} ${ey}) rotate(${rot})`}>
            <rect x={0} y={0} width={62} height={40} fill={BS.paper} stroke={BS.ink} strokeWidth={2.4} />
            <path d="M0 0 L31 22 L62 0" fill="none" stroke={BS.ink} strokeWidth={2} />
            {word ? (
              <text x={31} y={36} textAnchor="middle" fontFamily={SERIF} fontWeight={800} fontSize={8.5} fill={BS.ink}>
                {word}
              </text>
            ) : null}
          </g>
        ))}
        <path d="M880 200 C930 150 990 160 1010 200" fill="none" stroke={BS.ink} strokeWidth={2.4} strokeDasharray="6 6" />
      </g>
    </svg>
  );
};

export const MissingNotice: React.FC<{ x: number; y: number; w: number; h: number; lines: string[] }> = ({ x, y, w, h, lines }) => {
  const size = fit("MISSING", SERIF, 900, w - 80, 240, 0.06);
  return (
    <div style={abs(x, y, w, h, { border: `8px double ${BS.ink}`, boxSizing: "border-box" })}>
      <div style={abs(0, 18, w - 16, size, { fontFamily: SERIF, fontWeight: 900, fontSize: size, lineHeight: 1, letterSpacing: "0.06em", textAlign: "center" })}>MISSING</div>
      <Rule x={30} y={30 + size} w={w - 76} weight={3} />
      <div style={abs(36, 70 + size, 300, 390)}>
        <IconInvoice w={270} />
      </div>
      <Text x={360} y={64 + size} w={w - 410} size={50} weight={800} lh={1.05}>
        {lines[0]}
      </Text>
      {lines.slice(1).map((l, i) => (
        <Text key={i} x={360} y={194 + size + i * 92} w={w - 410} size={34} weight={500} lh={1.15}>
          {l}
        </Text>
      ))}
    </div>
  );
};

export type Fix = { icon: "signs" | "hourglass" | "metronome"; title: string; sub: string };

export const CorrectionsBox: React.FC<{ x: number; y: number; w: number; kicker: string; intro: string; fixes: Fix[]; footer: ReactNode; rowH?: number }> = ({ x, y, w, kicker, intro, fixes, footer, rowH = 300 }) => {
  const Icon = (k: Fix["icon"]) => (k === "signs" ? <IconSigns size={200} /> : k === "hourglass" ? <IconHourglass size={200} /> : <IconMetronome size={200} />);
  const top = CORRECTIONS_TOP;
  return (
    <div style={abs(x, y, w, correctionsHeight(fixes.length, rowH), { border: `10px double ${BS.ink}`, boxSizing: "border-box" })}>
      <Caps x={0} y={30} w={w - 20} size={26} align="center">
        {kicker}
      </Caps>
      <Rule x={40} y={74} w={w - 100} weight={2} />
      <Rule x={40} y={262} w={w - 100} weight={2} />
      <Text x={40} y={282} w={w - 100} size={38} weight={500} lh={1.15}>
        {intro}
      </Text>
      {fixes.map((fx, i) => (
        <div key={i} style={abs(30, top + i * rowH, w - 80, rowH)}>
          <div style={abs(0, 0, w - 80, i > 0 ? 2 : 4, { background: BS.ink })} />
          <div style={abs(10, 46, 200, 200)}>{Icon(fx.icon)}</div>
          <Text x={250} y={44} w={w - 470} size={56} weight={800} lh={1.04}>
            {fx.title}
          </Text>
          <Text x={250} y={58 + lineCount(fx.title, SERIF, 800, 56, w - 476) * 58} w={w - 470} size={33} weight={500} lh={1.2}>
            {fx.sub}
          </Text>
        </div>
      ))}
      <div style={abs(30, top + fixes.length * rowH, w - 80, 120)}>
        <div style={abs(0, 0, w - 80, 4, { background: BS.ink })} />
        {footer}
      </div>
    </div>
  );
};

export const CORRECTIONS_TOP = 380;
export const correctionsRow = (i: number, rowH = 300) => CORRECTIONS_TOP + i * rowH;
export const correctionsHeight = (fixes: number, rowH = 300) => CORRECTIONS_TOP + fixes * rowH + 130;

const stampFace = (w: number, h: number, children: ReactNode, rot: number, color = BS.red): ReactNode => (
  <div
    style={abs(-w / 2, -h / 2, w, h, {
      transform: `rotate(${rot}deg)`,
      WebkitMaskImage: url(TEX.stamp),
      maskImage: url(TEX.stamp),
      WebkitMaskSize: "380px 380px",
      maskSize: "380px 380px",
      color,
    })}
  >
    {children}
  </div>
);

const StampTool: React.FC<{ w: number; h: number; height: number; rot: number; round?: boolean }> = ({ w, h, height, rot, round = false }) => {
  const k = 1 + height * 0.55;
  const dx = height * 260;
  const dy = -height * 420;
  const sh = 10 + height * 120;
  return (
    <div style={abs(0, 0, 0, 0, { transform: `translate(${dx}px, ${dy}px) scale(${k}) rotate(${rot}deg)` })}>
      <div
        style={abs(-w / 2 - 14, -h / 2 - 14, w + 28, h + 28, {
          borderRadius: round ? "50%" : 10,
          background: "linear-gradient(135deg, #6A4428 0%, #4A2E1A 55%, #2E1C10 100%)",
          boxShadow: `${sh * 0.45}px ${sh * 0.7}px ${sh * 0.9}px rgba(30,16,6,${0.5 - height * 0.25}), inset 3px 3px 2px rgba(255,220,180,0.35), inset -4px -4px 4px rgba(0,0,0,0.4)`,
        })}
      />
      <div
        style={abs(-Math.min(w, h) * 0.28, -Math.min(w, h) * 0.28, Math.min(w, h) * 0.56, Math.min(w, h) * 0.56, {
          borderRadius: "50%",
          background: "radial-gradient(circle at 35% 30%, #E8B98A 0%, #A86B3C 45%, #5C3418 100%)",
          boxShadow: "6px 9px 14px rgba(20,10,4,0.45)",
        })}
      />
    </div>
  );
};

const stampPhase = (f: number, at: number) => {
  const down = 1 - Easing.in(Easing.quad)(clamp01((f - (at - 9)) / 9));
  const up = Easing.out(Easing.cubic)(clamp01((f - (at + 3)) / 12));
  return f < at ? down : f < at + 3 ? 0 : up;
};

export const RedStamp: React.FC<{ f: number; at: number; x: number; y: number; w: number; h: number; rot?: number; text: string; size?: number }> = ({ f, at, x, y, w, h, rot = -6, text, size }) => {
  if (f < at - 10) return null;
  const s = size ?? fit(text, SERIF, 900, w - 90, h * 0.7, 0.08);
  const press = f >= at ? 1 : 0;
  const spread = 1 + 0.02 * (1 - clamp01((f - at) / 3));
  const tool = f < at + 16;
  return (
    <div style={abs(x, y, 0, 0)}>
      {press
        ? stampFace(
            w,
            h,
            <div style={abs(0, 0, w, h, { transform: `scale(${spread})`, border: `9px solid ${BS.red}`, boxSizing: "border-box", borderRadius: 8 })}>
              <div style={abs(9, 9, w - 36, h - 36, { border: `3px solid ${BS.red}`, borderRadius: 4 })} />
              <div style={abs(0, 0, w - 18, h - 18, { display: "flex", alignItems: "center", justifyContent: "center", fontFamily: SERIF, fontWeight: 900, fontSize: s, letterSpacing: "0.08em", color: BS.red, lineHeight: 1 })}>{text}</div>
            </div>,
            rot,
          )
        : null}
      {tool ? <StampTool w={w} h={h} height={stampPhase(f, at)} rot={rot} /> : null}
    </div>
  );
};

export const CheckStamp: React.FC<{ f: number; at: number; x: number; y: number; size?: number; rot?: number }> = ({ f, at, x, y, size = 130, rot = -8 }) => {
  if (f < at - 10) return null;
  const tool = f < at + 16;
  return (
    <div style={abs(x, y, 0, 0)}>
      {f >= at
        ? stampFace(
            size,
            size,
            <svg width={size} height={size} viewBox="0 0 100 100">
              <circle cx={50} cy={50} r={44} fill="none" stroke={BS.red} strokeWidth={7} />
              <path d="M28 52 L44 68 L74 32" fill="none" stroke={BS.red} strokeWidth={11} strokeLinecap="round" strokeLinejoin="round" />
            </svg>,
            rot,
          )
        : null}
      {tool ? <StampTool w={size * 0.9} h={size * 0.9} height={stampPhase(f, at)} rot={rot} round /> : null}
    </div>
  );
};

export const ReplyLetter: React.FC<{ x: number; y: number; w: number; h: number; subject: string; text: string; from: string; role: string; size?: number }> = ({ x, y, w, h, subject, text, from, role, size = 60 }) => (
  <div style={abs(x, y, w, h)}>
    <div style={abs(0, 0, 120, 80)}>
      <IconEnvelope w={110} />
    </div>
    <Caps x={140} y={8} size={22}>
      The reply, in full
    </Caps>
    <Text x={140} y={40} w={w - 140} size={30} weight={600} italic>
      {subject}
    </Text>
    <Rule x={0} y={96} w={w} weight={2} />
    <div style={abs(-4, 104, 100, 120, { fontFamily: SERIF, fontWeight: 900, fontSize: 150, lineHeight: 1 })}>{"\u201C"}</div>
    <Text x={78} y={126} w={w - 78} size={size} weight={600} lh={1.08} style={{ letterSpacing: "-0.01em" }}>
      {text}
    </Text>
    <Caps x={78} y={h - 46} size={26}>
      {from}
    </Caps>
    <Text x={78} y={h - 10} w={w - 78} size={26} italic>
      {role}
    </Text>
  </div>
);

export const SecondReply: React.FC<{ x: number; y: number; w: number; h: number; title: string; from: string; text: string }> = ({ x, y, w, h, title, from, text }) => (
  <div style={abs(x, y, w, h)}>
    <div style={abs(-18, 0, 2, h, { background: BS.ink })} />
    <Text x={0} y={0} w={w} size={fit(title.toUpperCase(), SERIF, 900, w, 64)} weight={900} lh={1}>
      {title.toUpperCase()}
    </Text>
    <Rule x={0} y={78} w={w} weight={2} />
    <div style={abs(0, 100, 90, 56)}>
      <IconEnvelope w={84} tilt={-4} />
    </div>
    <Caps x={100} y={112} size={22}>
      {from}
    </Caps>
    <Text x={0} y={176} w={w} size={46} weight={600} lh={1.12}>
      {text}
    </Text>
  </div>
);

export const SponsorAd: React.FC<{ x: number; y: number; w: number; h: number; kicker: string; start: string; site: string; offer: string }> = ({ x, y, w, h, kicker, start, site, offer }) => {
  const startSize = fit(start, SERIF, 900, w - 140, 230, -0.02);
  const siteSize = fit(site, SERIF, 800, w - 180, 130, -0.01);
  return (
    <div style={abs(x, y, w, h, { border: `12px double ${BS.ink}`, boxSizing: "border-box" })}>
      <Caps x={0} y={30} w={w - 24} size={26} align="center">
        {kicker}
      </Caps>
      <div style={abs((w - 24 - 460) / 2, 78, 460, 104)}>
        <Img src={staticFile("logos/mailinfra-logo-color.svg")} style={{ width: 460, display: "block" }} />
      </div>
      <Rule x={60} y={206} w={w - 144} weight={3} />
      <div style={abs(0, 226, w - 24, startSize, { fontFamily: SERIF, fontWeight: 900, fontSize: startSize, lineHeight: 1, letterSpacing: "-0.02em", textAlign: "center", textShadow: `0 0 1.4px ${BS.ink}` })}>{start}</div>
      <div style={abs(0, 246 + startSize, w - 24, siteSize, { fontFamily: SERIF, fontWeight: 800, fontSize: siteSize, lineHeight: 1, textAlign: "center", color: BS.brand })}>{site}</div>
      <Rule x={(w - 24) / 2 - 160} y={282 + startSize + siteSize} w={320} weight={3} />
      <div style={abs(0, 306 + startSize + siteSize, w - 24, 90, { fontFamily: SERIF, fontWeight: 600, fontSize: 70, lineHeight: 1.1, textAlign: "center", fontStyle: "normal" })}>{offer}</div>
    </div>
  );
};

export type TurnState = { c: number; R: number; arc: number; edgeL: number };

export const turnState = (t: number, w: number, r0: number): TurnState => {
  const c = w * (1 - t);
  const R = r0 * (0.35 + 0.65 * smooth01(t / 0.2)) * Math.pow(clamp01((1 - t) / 0.32), 0.75);
  const arc = Math.PI * R;
  const edgeL = w - c > arc ? 2 * c + arc - w : c;
  return { c, R, arc, edgeL };
};

const curlPoint = (s: number, c: number, R: number) => {
  if (s <= c) return { x: s, z: 0 };
  const arc = Math.PI * R;
  if (s < c + arc && R > 0.01) {
    const a = (s - c) / R;
    return { x: c + R * Math.sin(a), z: R * (1 - Math.cos(a)) };
  }
  return { x: c - (s - c - arc), z: 2 * R };
};

const LIGHT = { x: -0.5, z: 0.86 };

const PagePrint: React.FC<{ file: string; x: number; y: number; w: number; h: number; sx: number; sy: number; pw: number; ph: number; style?: CSSProperties }> = ({ file, x, y, w, h, sx, sy, pw, ph, style }) => (
  <div style={abs(x, y, w, h, { backgroundImage: url(file), backgroundSize: `${pw}px ${ph}px`, backgroundPosition: `${-sx}px ${-sy}px`, backgroundRepeat: "no-repeat", ...style })} />
);

export const PageTurn: React.FC<{ t: number; w?: number; h?: number; r0?: number; front: string; back: string; band?: [number, number] }> = ({ t, band, w = PAGE.w, h = PAGE.h, r0 = 120, front, back }) => {
  const { c, R, arc } = turnState(t, w, r0);
  const y0 = Math.max(0, Math.floor(band?.[0] ?? 0));
  const bh = Math.min(h, Math.ceil(band?.[1] ?? h)) - y0;
  const sEnd = Math.min(w, c + arc);
  const n = Math.max(2, Math.min(24, Math.ceil((sEnd - c) / 10)));
  const fade = clamp01(R / r0) * clamp01(t * 20);
  const fronts: ReactNode[] = [];
  const backs: ReactNode[] = [];
  for (let i = 0; i < n && sEnd > c + 0.5; i++) {
    const s0 = c + ((sEnd - c) * i) / n;
    const s1 = c + ((sEnd - c) * (i + 1)) / n;
    const p0 = curlPoint(s0, c, R);
    const p1 = curlPoint(s1, c, R);
    const len = Math.max(0.01, s1 - s0);
    const a = ((s0 + s1) / 2 - c) / Math.max(R, 0.01);
    const isFront = p1.x >= p0.x;
    const left = Math.min(p0.x, p1.x);
    const k = Math.abs(p1.x - p0.x) / len;
    const dot = isFront ? LIGHT.x * -Math.sin(a) + LIGHT.z * Math.cos(a) - 0.45 * Math.sin(Math.min(a, Math.PI / 2)) ** 2 : LIGHT.x * Math.sin(a) + LIGHT.z * -Math.cos(a);
    const glow = isFront ? 0 : Math.max(0, dot - 0.6) * 1.3;
    const tone = clamp01((0.9 - dot) * 0.95);
    const shadeLayers = [glow > 0 ? `linear-gradient(rgba(255,246,228,${glow}), rgba(255,246,228,${glow}))` : null, `linear-gradient(rgba(30,18,8,${tone}), rgba(30,18,8,${tone}))`].filter(Boolean).join(", ");
    const el = (
      <div key={`${isFront ? "f" : "b"}${i}`} style={abs(left, y0, len + 1.2 / Math.max(k, 0.05), bh, { transformOrigin: "0px 0px", transform: `scaleX(${k})` })}>
        <PagePrint file={isFront ? front : back} x={0} y={0} w={len + 1.2 / Math.max(k, 0.05)} h={bh} sx={isFront ? s0 : w - s1} sy={y0} pw={w} ph={h} />
        <div style={abs(0, 0, len + 1.2 / Math.max(k, 0.05), bh, { backgroundImage: shadeLayers })} />
      </div>
    );
    if (isFront) fronts.push(el);
    else backs.push(el);
  }
  const width = w - c - arc;
  return (
    <>
      {c > 0.5 ? <PagePrint file={front} x={0} y={y0} w={c + 1} h={bh} sx={0} sy={y0} pw={w} ph={h} /> : null}
      <div style={abs(c - 4, y0, R * 2.6 + 40, bh, { background: `linear-gradient(90deg, rgba(30,18,8,${0.55 * fade}) 0%, rgba(30,18,8,${0.3 * fade}) 35%, rgba(30,18,8,0) 100%)` })} />
      {fronts}
      {backs}
      {width > 0.5 ? (
        <PagePrint
          file={back}
          x={2 * c + arc - w}
          y={y0}
          w={width + 1}
          h={bh}
          sx={0}
          sy={y0}
          pw={w}
          ph={h}
          style={{ boxShadow: `${8 + R * 0.2}px ${12 + R * 0.3}px ${20 + R * 0.4}px rgba(30,18,8,${0.3 * clamp01(R / r0)})` }}
        />
      ) : null}
    </>
  );
};

export const Drop: React.FC<{ f: number; at: number; dur?: number; x: number; y: number; rot: number; from: { dx: number; dy: number; z: number; rot: number }; origin: [number, number]; perspective: number; children: ReactNode }> = ({
  f,
  at,
  dur = 22,
  x,
  y,
  rot,
  from,
  origin,
  perspective,
  children,
}) => {
  if (f < at) return null;
  const p = Easing.bezier(0.33, 0.1, 0.35, 1)(clamp01((f - at) / dur));
  const settleBounce = f > at + dur ? Math.sin(((f - at - dur) / 8) * Math.PI) * Math.exp(-(f - at - dur) / 6) * 6 : 0;
  const z = from.z * (1 - p) + Math.max(0, settleBounce);
  const k = perspective / Math.max(1, perspective - z);
  const dx = from.dx * (1 - p);
  const dy = from.dy * (1 - p);
  const r = from.rot + (rot - from.rot) * p;
  const sh = z / from.z;
  const lx = origin[0] - x;
  const ly = origin[1] - y;
  return (
    <div
      style={abs(x, y, PAGE.w, PAGE.h, {
        transformOrigin: "0px 0px",
        transform: `translate(${lx}px, ${ly}px) scale(${k}) translate(${-lx}px, ${-ly}px) translate(${dx}px, ${dy}px) rotate(${r}deg)`,
        boxShadow: `${20 + sh * 160}px ${30 + sh * 240}px ${40 + sh * 160}px rgba(40,22,8,${0.45 - sh * 0.2})`,
      })}
    >
      {children}
    </div>
  );
};

export type CaptionCut = { from: number; to: number };

export const PressCaptions: React.FC<{ f: number; words: Word[]; voAt: number; y?: number; hide: CaptionCut[]; size?: number }> = ({ f, words, voAt, y = 1336, hide, size = 54 }) => {
  if (hide.some((h) => f >= h.from && f < h.to)) return null;
  const t = f / 30 - voAt;
  const chunks = chunkWords(words, 4);
  const cur = chunks.find((c, k) => t >= c.words[0]!.start - 0.08 && (k === chunks.length - 1 ? t <= c.words[c.words.length - 1]!.end + 0.6 : t < chunks[k + 1]!.words[0]!.start - 0.08));
  if (!cur) return null;
  const startF = Math.round((cur.words[0]!.start - 0.08 + voAt) * 30);
  const p = tween(f, startF, startF + 5);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: y, display: "flex", justifyContent: "center", opacity: p, transform: `translateY(${(1 - p) * 10}px)` }}>
      <div style={{ fontFamily: SERIF, fontWeight: 700, fontSize: size, lineHeight: 1.18, padding: "12px 30px 16px", borderRadius: 14, background: "rgba(24,21,18,0.92)", maxWidth: 940, textAlign: "center", boxShadow: "0 10px 30px rgba(0,0,0,0.3)" }}>
        {cur.words.map((wd, k) => (
          <span key={k} style={{ color: t >= wd.start - 0.03 ? "#F3ECDC" : "rgba(243,236,220,0.38)" }}>
            {wd.text}
            {k < cur.words.length - 1 ? " " : ""}
          </span>
        ))}
      </div>
    </div>
  );
};

export const jitter = (seed: string, amp: number) => (random(seed) * 2 - 1) * amp;

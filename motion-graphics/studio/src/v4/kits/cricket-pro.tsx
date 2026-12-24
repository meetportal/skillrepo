import { AbsoluteFill, Img, random, staticFile } from "remotion";
import { EASE, FONT, settle, snap, tween } from "./premium";

export const C = {
  grass: "#3D8B38",
  grassDark: "#337C30",
  grassDeep: "#22571F",
  pitch: "#CDB37C",
  pitchDark: "#B59A62",
  crease: "#F7F4EA",
  rope: "#F6F3EA",
  stand: "#1C2335",
  standDark: "#111726",
  sky: "#9FC2DE",
  ink: "#0D1018",
  panel: "#121725",
  panelLine: "rgba(255,255,255,0.12)",
  gold: "#FFC53D",
  red: "#E23B3B",
  green: "#22A35F",
  white: "#F7F6F2",
  dim: "rgba(247,246,242,0.55)",
  skin: "#B97A52",
  skinDark: "#9A6040",
  willow: "#E9D3A1",
  willowDark: "#C9AE74",
};

export type V = { x: number; y: number };

export type Kit = { shirt: string; shirtDark: string; trim: string; pants: string; helmet?: string; cap?: string; pads?: boolean; gloves?: boolean };

export const KITS: Record<string, Kit> = {
  main: { shirt: "#22356E", shirtDark: "#182754", trim: C.gold, pants: "#22356E", helmet: "#1A2447", pads: true, gloves: true },
  filter: { shirt: "#1B1B1F", shirtDark: "#101013", trim: C.red, pants: "#1B1B1F", cap: "#C42F2F" },
  try: { shirt: "#0F8A7E", shirtDark: "#0B6C63", trim: "#E8FFF9", pants: "#0F8A7E", helmet: "#0C5F57", pads: true, gloves: true },
  get: { shirt: "#3A6FD8", shirtDark: "#2C57AE", trim: "#EAF1FF", pants: "#3A6FD8", helmet: "#244A99", pads: true, gloves: true },
  email: { shirt: "#7A4FCF", shirtDark: "#5F3BA6", trim: "#F3ECFF", pants: "#7A4FCF", helmet: "#4F3290", pads: true, gloves: true },
};

export const DOMAIN: Record<string, string> = { main: "willowrig.co", try: "trywillowrig.com", get: "getwillowrig.io", email: "willowrig.email" };

export type Pose = { lean: number; hand: V; hand2?: V; bat?: number; foot1: V; foot2: V; head?: number; hipY?: number };

const L = { torso: 118, thigh: 98, shin: 98, upper: 66, fore: 64, ground: 190 };

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const lv = (a: V, b: V, t: number) => ({ x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t) });

export const mixPose = (a: Pose, b: Pose, t: number): Pose => ({
  lean: lerp(a.lean, b.lean, t),
  hand: lv(a.hand, b.hand, t),
  hand2: a.hand2 && b.hand2 ? lv(a.hand2, b.hand2, t) : t < 0.5 ? a.hand2 : b.hand2,
  bat: a.bat !== undefined && b.bat !== undefined ? lerp(a.bat, b.bat, t) : t < 0.5 ? a.bat : b.bat,
  foot1: lv(a.foot1, b.foot1, t),
  foot2: lv(a.foot2, b.foot2, t),
  head: lerp(a.head ?? 0, b.head ?? 0, t),
  hipY: lerp(a.hipY ?? 0, b.hipY ?? 0, t),
});

export const poseKeys = (f: number, keys: [number, Pose][], ease = EASE.inOut): Pose => {
  if (f <= keys[0]![0]) return keys[0]![1];
  for (let i = 1; i < keys.length; i++) {
    const [a, pa] = keys[i - 1]!;
    const [b, pb] = keys[i]!;
    if (f <= b) return mixPose(pa, pb, ease((f - a) / Math.max(1, b - a)));
  }
  return keys[keys.length - 1]![1];
};

export const POSE = {
  stance: { lean: 24, hand: { x: 34, y: 34 }, bat: -14, foot1: { x: 44, y: 180 }, foot2: { x: -46, y: 180 }, head: 18, hipY: 8 } as Pose,
  backlift: { lean: 16, hand: { x: -52, y: -112 }, bat: 196, foot1: { x: 70, y: 176 }, foot2: { x: -46, y: 180 }, head: 18, hipY: 6 } as Pose,
  impact: { lean: 10, hand: { x: 64, y: 22 }, bat: 384, foot1: { x: 92, y: 178 }, foot2: { x: -50, y: 182 }, head: 12, hipY: 10 } as Pose,
  follow: { lean: -8, hand: { x: 6, y: -150 }, bat: 566, foot1: { x: 92, y: 184 }, foot2: { x: -34, y: 168 }, head: -6, hipY: 2 } as Pose,
  stand: { lean: 4, hand: { x: 18, y: 64 }, bat: 8, foot1: { x: 18, y: 188 }, foot2: { x: -16, y: 188 }, head: 0 } as Pose,
  catchUp: { lean: -10, hand: { x: 34, y: -246 }, hand2: { x: 8, y: -242 }, foot1: { x: 30, y: 176 }, foot2: { x: -40, y: 182 }, head: -24, hipY: -26 } as Pose,
  ready: { lean: 34, hand: { x: 66, y: 52 }, hand2: { x: 40, y: 58 }, foot1: { x: 62, y: 168 }, foot2: { x: -62, y: 168 }, head: 30, hipY: 16 } as Pose,
  hold: { lean: 2, hand: { x: 58, y: -40 }, hand2: { x: 40, y: -30 }, foot1: { x: 28, y: 188 }, foot2: { x: -26, y: 188 }, head: 6 } as Pose,
  sit: { lean: -4, hand: { x: 46, y: -6 }, hand2: { x: 64, y: -30 }, foot1: { x: 104, y: 118 }, foot2: { x: 86, y: 124 }, head: 4 } as Pose,
};

export const walkPose = (phase: number, invoice = false): Pose => {
  const s = Math.sin(phase);
  return {
    lean: 7,
    hand: { x: 10 - s * 14, y: 66 },
    hand2: invoice ? { x: 52, y: 6 } : { x: 18 + s * 16, y: 60 },
    bat: 6 - s * 8,
    foot1: { x: 36 * s, y: 188 - Math.max(0, Math.cos(phase)) * 16 },
    foot2: { x: -36 * s, y: 188 - Math.max(0, -Math.cos(phase)) * 16 },
    head: invoice ? 34 : 2,
    hipY: -Math.abs(Math.cos(phase)) * 5,
  };
};

export const runPose = (phase: number): Pose => {
  const s = Math.sin(phase);
  return {
    lean: 26,
    hand: { x: 60 + s * 16, y: 6 },
    bat: 86,
    foot1: { x: 66 * s, y: 186 - Math.max(0, Math.cos(phase)) * 34 },
    foot2: { x: -66 * s, y: 186 - Math.max(0, -Math.cos(phase)) * 34 },
    head: 30,
    hipY: -Math.abs(Math.cos(phase)) * 10,
  };
};

const ik = (a: V, t: V, l1: number, l2: number, bend: number) => {
  const dx = t.x - a.x;
  const dy = t.y - a.y;
  const d = Math.max(Math.abs(l1 - l2) + 0.5, Math.min(l1 + l2 - 0.5, Math.hypot(dx, dy)));
  const ang = Math.atan2(dy, dx);
  const off = Math.acos(Math.max(-1, Math.min(1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d))));
  return { j: { x: a.x + l1 * Math.cos(ang + bend * off), y: a.y + l1 * Math.sin(ang + bend * off) }, e: { x: a.x + d * Math.cos(ang), y: a.y + d * Math.sin(ang) } };
};

const dir = (deg: number) => ({ x: Math.sin((deg * Math.PI) / 180), y: Math.cos((deg * Math.PI) / 180) });

const Seg: React.FC<{ a: V; b: V; w: number; c: string }> = ({ a, b, w, c }) => <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={c} strokeWidth={w} strokeLinecap="round" />;

export const Bat: React.FC<{ at: V; angle: number; label?: string; mirror?: boolean }> = ({ at, angle, label, mirror = false }) => {
  const r = 180 - angle;
  return (
    <g transform={`translate(${at.x} ${at.y}) rotate(${r})`}>
      <rect x={-5} y={18} width={10} height={44} rx={5} fill="#2A2A30" transform="scale(1,-1)" />
      <rect x={-4.5} y={-30} width={9} height={34} rx={4} fill="#2A2A30" />
      <rect x={-15} y={-178} width={30} height={152} rx={9} fill={C.willow} />
      <rect x={4} y={-176} width={11} height={148} rx={6} fill={C.willowDark} opacity={0.7} />
      <rect x={-15} y={-178} width={30} height={152} rx={9} fill="none" stroke="rgba(80,50,20,0.35)" strokeWidth={1.5} />
      {label ? (
        <text x={-2} y={-102} fontFamily={FONT.ui} fontWeight={800} fontSize={13} fill="#8A3A1E" textAnchor="middle" dominantBaseline="middle" transform={`rotate(${Math.cos((angle * Math.PI) / 180) > 0 ? -90 : 90} -2 -102)${mirror ? " translate(-4 0) scale(-1 1) translate(4 0)" : ""}`} letterSpacing="-0.02em">
          {label}
        </text>
      ) : null}
    </g>
  );
};

export const Cricketer: React.FC<{
  pose: Pose;
  kit: Kit;
  x: number;
  y: number;
  s?: number;
  flip?: boolean;
  batLabel?: string;
  shirtText?: string;
  holding?: React.ReactNode;
  shadow?: number;
  noBat?: boolean;
}> = ({ pose, kit, x, y, s = 1, flip = false, batLabel, shirtText, holding, shadow = 0.32, noBat = false }) => {
  const hip = { x: 0, y: pose.hipY ?? 0 };
  const sh = { x: hip.x + Math.sin((pose.lean * Math.PI) / 180) * L.torso, y: hip.y - Math.cos((pose.lean * Math.PI) / 180) * L.torso };
  const hd = (pose.lean + (pose.head ?? 0)) * (Math.PI / 180);
  const head = { x: sh.x + Math.sin(hd) * 44, y: sh.y - Math.cos(hd) * 44 };
  const leg2 = ik({ x: hip.x - 6, y: hip.y }, pose.foot2, L.thigh, L.shin, -1);
  const leg1 = ik({ x: hip.x + 6, y: hip.y }, pose.foot1, L.thigh, L.shin, -1);
  const hasBat = pose.bat !== undefined && !noBat;
  const bd = dir(pose.bat ?? 0);
  const h2 = pose.hand2 ?? (hasBat ? { x: pose.hand.x - bd.x * 22, y: pose.hand.y - bd.y * 22 } : pose.hand);
  const arm2 = ik({ x: sh.x - 8, y: sh.y + 6 }, h2, L.upper, L.fore, 1);
  const arm1 = ik({ x: sh.x + 6, y: sh.y + 4 }, pose.hand, L.upper, L.fore, 1);
  const shoe = (p: V, c: string) => <ellipse cx={p.x + 10} cy={p.y + 2} rx={22} ry={10} fill={c} />;
  const leg = (l: { j: V; e: V }, from: V, back: boolean) => (
    <g>
      <Seg a={from} b={l.j} w={32} c={back ? kit.shirtDark : kit.pants} />
      <Seg a={l.j} b={l.e} w={kit.pads ? 36 : 26} c={kit.pads ? (back ? "#D9D6CC" : "#F4F2EA") : back ? kit.shirtDark : kit.pants} />
      {kit.pads ? <Seg a={{ x: l.j.x + 6, y: l.j.y + 6 }} b={{ x: l.e.x + 6, y: l.e.y - 10 }} w={3} c="rgba(0,0,0,0.12)" /> : null}
      {shoe(l.e, back ? "#22252C" : "#2E323B")}
    </g>
  );
  const arm = (a: { j: V; e: V }, from: V, back: boolean) => (
    <g>
      <Seg a={from} b={a.j} w={24} c={back ? kit.shirtDark : kit.shirt} />
      <Seg a={a.j} b={a.e} w={19} c={back ? C.skinDark : C.skin} />
      {kit.gloves ? <circle cx={a.e.x} cy={a.e.y} r={14} fill={back ? "#D8D5CB" : "#F3F1E8"} /> : <circle cx={a.e.x} cy={a.e.y} r={11} fill={back ? C.skinDark : C.skin} />}
    </g>
  );
  const ang = (Math.atan2(sh.x - hip.x, -(sh.y - hip.y)) * 180) / Math.PI;
  const hang = (pose.lean + (pose.head ?? 0)) * 1;
  return (
    <g transform={`translate(${x} ${y}) scale(${s * (flip ? -1 : 1)} ${s}) translate(0 ${-L.ground})`}>
      {shadow > 0 ? <ellipse cx={46} cy={L.ground + 4} rx={120} ry={18} fill="#0A1A08" opacity={shadow} /> : null}
      {leg(leg2, { x: hip.x - 6, y: hip.y }, true)}
      {arm(arm2, { x: sh.x - 8, y: sh.y + 6 }, true)}
      <Seg a={{ x: hip.x, y: hip.y - 4 }} b={sh} w={64} c={kit.shirt} />
      <g transform={`translate(${(hip.x + sh.x) / 2} ${(hip.y + sh.y) / 2}) rotate(${ang})`}>
        <rect x={-34} y={-62} width={10} height={124} rx={5} fill={kit.shirtDark} opacity={0.65} />
        <rect x={-6} y={-64} width={8} height={30} rx={4} fill={kit.trim} />
        {shirtText ? (
          <text x={6} y={4} fontFamily={FONT.ui} fontWeight={800} fontSize={13} fill={kit.trim} textAnchor="middle" transform={`rotate(-90 6 4)${flip ? " translate(12 0) scale(-1 1)" : ""}`}>
            {shirtText}
          </text>
        ) : null}
      </g>
      {leg(leg1, { x: hip.x + 6, y: hip.y }, false)}
      <Seg a={sh} b={head} w={20} c={C.skin} />
      <g transform={`translate(${head.x} ${head.y}) rotate(${hang})`}>
        <circle cx={0} cy={0} r={30} fill={C.skin} />
        <circle cx={14} cy={-2} r={3.4} fill="#1B1210" />
        {kit.helmet ? (
          <g>
            <path d="M -32 4 C -34 -40 30 -44 34 -8 L 40 -4 L 40 2 L -32 6 Z" fill={kit.helmet} />
            <path d="M -20 -30 C -6 -38 14 -36 24 -24" stroke="rgba(255,255,255,0.28)" strokeWidth={4} fill="none" strokeLinecap="round" />
            <path d="M 30 2 L 36 26 M 22 4 L 26 30 M 14 6 L 16 32 M 12 18 L 36 14" stroke="#C8CCD4" strokeWidth={3} strokeLinecap="round" />
          </g>
        ) : kit.cap ? (
          <g>
            <path d="M -30 -4 C -30 -38 28 -40 30 -8 Z" fill={kit.cap} />
            <path d="M 20 -10 L 50 -6 L 48 -1 L 20 -2 Z" fill={kit.cap} />
          </g>
        ) : null}
      </g>
      {hasBat ? <Bat at={pose.hand} angle={pose.bat!} label={batLabel} mirror={flip} /> : null}
      {holding ? <g transform={`translate(${h2.x} ${h2.y}) scale(${flip ? -1 : 1} 1)`}>{holding}</g> : null}
      {arm(arm1, { x: sh.x + 6, y: sh.y + 4 }, false)}
    </g>
  );
};

export const Ball: React.FC<{ x: number; y: number; r?: number; spin?: number; glow?: number }> = ({ x, y, r = 14, spin = 0, glow = 0 }) => (
  <g transform={`translate(${x} ${y})`}>
    {glow > 0 ? <circle r={r * 2.4} fill="#FFF3C4" opacity={0.35 * glow} /> : null}
    <circle r={r} fill="#B32020" />
    <circle r={r} fill="url(#ballShade)" />
    <g transform={`rotate(${spin})`}>
      <path d={`M ${-r * 0.2} ${-r} C ${r * 0.3} ${-r * 0.3} ${r * 0.3} ${r * 0.3} ${-r * 0.2} ${r}`} stroke="#F4E6C8" strokeWidth={r * 0.14} fill="none" strokeDasharray={`${r * 0.18} ${r * 0.12}`} />
    </g>
  </g>
);

export const Defs: React.FC = () => (
  <defs>
    <radialGradient id="ballShade" cx="0.35" cy="0.3" r="0.8">
      <stop offset="0" stopColor="#FF8A7A" stopOpacity="0.55" />
      <stop offset="0.5" stopColor="#B32020" stopOpacity="0" />
      <stop offset="1" stopColor="#3A0505" stopOpacity="0.7" />
    </radialGradient>
    <linearGradient id="sun" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stopColor="#FFE2A8" stopOpacity="0.38" />
      <stop offset="0.45" stopColor="#FFE2A8" stopOpacity="0" />
    </linearGradient>
  </defs>
);

const CROWD_COLORS = ["#E9E4D8", "#D84C3E", "#F2B33D", "#3E7BD6", "#2E9E6A", "#E0E0E0", "#9C5BD1", "#F07C3A", "#C9C2B2"];

export const Crowd: React.FC<{ f: number; x: number; y: number; w: number; h: number; rows: number; seed: string; size?: number; cheer?: number; tint?: string }> = ({ f, x, y, w, h, rows, seed, size = 14, cheer = 0, tint }) => {
  const items: React.ReactNode[] = [];
  const rh = h / rows;
  for (let r = 0; r < rows; r++) {
    const n = Math.floor(w / (size * 1.5));
    for (let i = 0; i < n; i++) {
      const k = `${seed}-${r}-${i}`;
      if (random(k + "e") < 0.08) continue;
      const cx = x + (i + 0.5 + (random(k + "x") - 0.5) * 0.5) * (w / n);
      const bob = Math.max(0, Math.sin(f * 0.5 + random(k + "p") * 20)) * cheer * size * 0.9 + Math.sin(f * 0.07 + random(k + "q") * 9) * size * 0.06;
      const cy = y + (r + 0.62) * rh - bob;
      const c = tint && random(k + "t") < 0.55 ? tint : CROWD_COLORS[Math.floor(random(k + "c") * CROWD_COLORS.length)]!;
      items.push(
        <g key={k}>
          <rect x={cx - size * 0.55} y={cy} width={size * 1.1} height={rh * 0.5} rx={size * 0.3} fill={c} opacity={0.9} />
          <circle cx={cx} cy={cy - size * 0.32} r={size * 0.36} fill={random(k + "s") < 0.5 ? "#8E5B3C" : "#6B4029"} />
          {cheer > 0.3 && random(k + "a") < 0.35 ? <line x1={cx + size * 0.4} y1={cy} x2={cx + size * 0.7} y2={cy - size * 0.9 - bob * 0.3} stroke="#8E5B3C" strokeWidth={size * 0.22} strokeLinecap="round" /> : null}
        </g>,
      );
    }
  }
  return <g>{items}</g>;
};

export const Yard: React.FC<{ f: number; boards?: string[]; tint?: string; cheer?: number; sunset?: number }> = ({ f, boards = ["COLD EMAIL CUP", "LIVE", "PEHLI BALL"], tint, cheer = 0 }) => {
  const off = (f * 1.2) % 380;
  return (
    <g>
      <rect x={0} y={0} width={1080} height={260} fill={C.sky} />
      <rect x={0} y={0} width={1080} height={260} fill="url(#sun)" />
      <path d="M -20 300 L 1100 230 L 1100 760 L -20 760 Z" fill={C.stand} />
      <path d="M -20 300 L 1100 230 L 1100 262 L -20 332 Z" fill="#2A3350" />
      {Array.from({ length: 7 }, (_, i) => (
        <line key={i} x1={-20} y1={360 + i * 64} x2={1100} y2={300 + i * 66} stroke="rgba(0,0,0,0.25)" strokeWidth={4} />
      ))}
      <g opacity={0.9}>
        <Crowd f={f} x={-20} y={300} w={1120} h={440} rows={7} seed="yard" size={22} cheer={cheer} tint={tint} />
      </g>
      <rect x={0} y={300} width={1080} height={460} fill="rgba(16,22,38,0.28)" />
      <rect x={0} y={760} width={1080} height={86} fill={C.ink} />
      <g>
        {Array.from({ length: 6 }, (_, i) => {
          const t = boards[i % boards.length]!;
          return (
            <text key={i} x={i * 380 - off} y={818} fontFamily={FONT.display} fontWeight={760} fontSize={44} fill={i % 3 === 1 ? C.gold : C.white} letterSpacing="-0.02em">
              {t}
            </text>
          );
        })}
      </g>
      <rect x={0} y={760} width={1080} height={6} fill="rgba(255,255,255,0.18)" />
      <rect x={0} y={846} width={1080} height={1074} fill={C.grass} />
      {Array.from({ length: 9 }, (_, i) => {
        const y0 = 846 + Math.pow(i / 9, 1.6) * 1074;
        const y1 = 846 + Math.pow((i + 0.5) / 9, 1.6) * 1074;
        return <rect key={i} x={0} y={y0} width={1080} height={y1 - y0} fill={C.grassDark} />;
      })}
      <rect x={0} y={846} width={1080} height={60} fill="rgba(10,30,8,0.35)" />
      <path d="M 0 900 Q 540 880 1080 900 L 1080 914 Q 540 894 0 914 Z" fill={C.rope} opacity={0.9} />
    </g>
  );
};

export const FIELD = { cx: 540, cy: 1300, rx: 1180, ry: 810 };

export const fieldY = (u: number) => FIELD.cy - FIELD.ry + u * FIELD.ry * 2;

export const Field: React.FC<{ f: number; inbox?: number; spam?: number; cheer?: number; pitchTop?: number }> = ({ f, inbox = 0, spam = 0, cheer = 0 }) => {
  const top = FIELD.cy - FIELD.ry;
  return (
    <g>
      <rect x={0} y={0} width={1080} height={1920} fill={C.standDark} />
      <ellipse cx={FIELD.cx} cy={FIELD.cy} rx={FIELD.rx + 330} ry={FIELD.ry + 330} fill={C.stand} />
      <g>
        <Crowd f={f} x={-40} y={150} w={520} h={300} rows={5} seed="inbox" size={20} cheer={cheer} tint={inbox > 0.5 ? "#3CCB7F" : undefined} />
        <Crowd f={f} x={600} y={150} w={520} h={300} rows={5} seed="spam" size={20} cheer={spam > 0.5 ? 0.6 : 0} />
      </g>
      <rect x={-40} y={150} width={520} height={300} fill={`rgba(16,120,70,${0.25 + 0.3 * inbox})`} />
      <rect x={600} y={150} width={520} height={300} fill={`rgba(150,20,20,${0.22 + 0.3 * spam})`} />
      <text x={250} y={440} fontFamily={FONT.display} fontWeight={800} fontSize={124} letterSpacing="-0.05em" fill={inbox > 0 ? "#E9FFF2" : "rgba(233,255,242,0.92)"} textAnchor="middle" stroke="#0E5C36" strokeWidth={6} paintOrder="stroke">
        INBOX
      </text>
      <text x={850} y={440} fontFamily={FONT.display} fontWeight={800} fontSize={124} letterSpacing="-0.05em" fill="#FFE9E6" textAnchor="middle" stroke="#7A1414" strokeWidth={6} paintOrder="stroke">
        SPAM
      </text>
      <rect x={-40} y={452} width={1160} height={52} fill={C.ink} />
      <text x={30} y={492} fontFamily={FONT.display} fontWeight={760} fontSize={38} fill={C.gold}>
        COLD EMAIL CUP
      </text>
      <text x={640} y={492} fontFamily={FONT.display} fontWeight={760} fontSize={38} fill={C.white}>
        LIVE
      </text>
      <text x={790} y={492} fontFamily={FONT.display} fontWeight={760} fontSize={38} fill={C.gold}>
        PEHLI BALL
      </text>
      <clipPath id="fieldClip">
        <ellipse cx={FIELD.cx} cy={FIELD.cy} rx={FIELD.rx} ry={FIELD.ry} />
      </clipPath>
      <g clipPath="url(#fieldClip)">
        <rect x={0} y={top} width={1080} height={1920} fill={C.grass} />
        {Array.from({ length: 12 }, (_, i) => {
          const y0 = top + Math.pow(i / 12, 1.5) * (1920 - top);
          const y1 = top + Math.pow((i + 0.5) / 12, 1.5) * (1920 - top);
          return <rect key={i} x={0} y={y0} width={1080} height={y1 - y0} fill={C.grassDark} />;
        })}
        <ellipse cx={FIELD.cx} cy={FIELD.cy + 40} rx={560} ry={420} fill="none" stroke="rgba(255,255,255,0.22)" strokeWidth={4} strokeDasharray="18 16" />
        <path d={`M 488 1360 L 592 1360 L 568 760 L 512 760 Z`} fill={C.pitch} />
        <path d={`M 562 1360 L 592 1360 L 568 760 L 556 760 Z`} fill={C.pitchDark} opacity={0.5} />
        <line x1={470} y1={1270} x2={610} y2={1270} stroke={C.crease} strokeWidth={6} />
        <line x1={500} y1={850} x2={580} y2={850} stroke={C.crease} strokeWidth={4} />
        <rect x={0} y={top} width={1080} height={160} fill="rgba(8,24,6,0.22)" />
      </g>
      <ellipse cx={FIELD.cx} cy={FIELD.cy} rx={FIELD.rx - 6} ry={FIELD.ry - 6} fill="none" stroke={C.rope} strokeWidth={8} />
      <Stumps x={540} y={850} s={0.5} />
    </g>
  );
};

export const Stumps: React.FC<{ x: number; y: number; s?: number; fly?: number }> = ({ x, y, s = 1, fly = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={20} cy={4} rx={50} ry={8} fill="#0A1A08" opacity={0.3} />
    {[-22, 0, 22].map((dx, i) => (
      <g key={i} transform={`rotate(${fly * (i - 1) * 30} ${dx} 0)`}>
        <rect x={dx - 5} y={-140} width={10} height={140} rx={4} fill="#F2E7CC" />
        <rect x={dx + 1} y={-140} width={4} height={140} rx={2} fill="#D2C29C" />
      </g>
    ))}
    <rect x={-26} y={-146 - fly * 40} width={24} height={6} rx={3} fill="#E8D9B4" />
    <rect x={2} y={-146 - fly * 30} width={24} height={6} rx={3} fill="#E8D9B4" />
  </g>
);

export const arc = (a: V, b: V, h: number, u: number) => ({ x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u - Math.sin(u * Math.PI) * h, gy: a.y + (b.y - a.y) * u });

export const Tracer: React.FC<{ a: V; b: V; h: number; u: number; color?: string; width?: number; ball?: number; shadow?: boolean }> = ({ a, b, h, u, color = "rgba(255,255,255,0.85)", width = 8, ball = 14, shadow = true }) => {
  const pts: string[] = [];
  const n = 28;
  for (let i = 0; i <= n; i++) {
    const t = (i / n) * u;
    const p = arc(a, b, h, t);
    pts.push(`${p.x.toFixed(1)},${p.y.toFixed(1)}`);
  }
  const p = arc(a, b, h, u);
  return (
    <g>
      {shadow ? <ellipse cx={p.x + 18} cy={p.gy + 6} rx={ball * 1.3} ry={ball * 0.45} fill="#071505" opacity={0.35} /> : null}
      <polyline points={pts.join(" ")} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" />
      {ball > 0 ? <Ball x={p.x} y={p.y} r={ball} spin={u * 900} /> : null}
    </g>
  );
};

export type Dot = { at: number; kind: "dot" | "run" | "six" | "out" | "hot" };

export const ScoreStrip: React.FC<{ f: number; at: number; label: string; color: string; dots: Dot[]; slots?: number; y?: number; tag?: string; tagColor?: string; outAt?: number }> = ({ f, at, label, color, dots, slots = 6, y = 276, tag = "IS OVER", tagColor = C.dim, outAt }) => {
  const p = settle(f, at);
  const out = outAt === undefined ? 0 : tween(f, outAt, outAt + 8, EASE.in);
  if (f < at || out >= 1) return null;
  const shown = dots.filter((d) => f >= d.at);
  const total = Math.max(slots, shown.length);
  const size = total > 9 ? 30 : 40;
  return (
    <div style={{ position: "absolute", left: 60, top: y, transform: `translateY(${(1 - p) * -40 - out * 40}px)`, opacity: Math.min(1, p * 1.5) * (1 - out), display: "flex", alignItems: "stretch", borderRadius: 20, overflow: "hidden", boxShadow: "8px 14px 30px rgba(0,0,0,0.35)" }}>
      <div style={{ background: color, padding: "14px 24px", display: "flex", alignItems: "center", fontFamily: FONT.ui, fontWeight: 800, fontSize: 44, color: C.white, letterSpacing: "-0.02em" }}>{label}</div>
      <div style={{ background: C.panel, padding: "14px 22px", display: "flex", alignItems: "center", gap: 12, maxWidth: 560, flexWrap: "wrap" }}>
        <span style={{ fontFamily: FONT.ui, fontWeight: 700, fontSize: 30, color: tagColor, marginRight: 6, letterSpacing: "0.02em" }}>{tag}</span>
        {Array.from({ length: total }, (_, i) => {
          const d = shown[i];
          const k = d ? snap(f, d.at) : 0;
          const fill = !d ? "transparent" : d.kind === "six" ? C.gold : d.kind === "out" ? C.red : d.kind === "hot" ? "#F08A2C" : d.kind === "run" ? C.green : C.white;
          return (
            <div key={i} style={{ width: size, height: size, borderRadius: size / 2, border: `4px solid ${d ? fill : "rgba(255,255,255,0.35)"}`, background: fill, transform: `scale(${d ? 0.6 + 0.4 * Math.min(1.2, k) : 1})`, boxShadow: d && d.kind === "six" ? `0 0 18px ${C.gold}` : "none", display: "flex", alignItems: "center", justifyContent: "center" }}>
              {d && d.kind === "out" ? <div style={{ width: size * 0.5, height: 5, background: C.white, transform: "rotate(45deg)", boxShadow: `0 0 0 0 ${C.white}` }} /> : null}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export const LiveBug: React.FC<{ f: number; text?: string; color?: string }> = ({ f, text = "LIVE", color = C.red }) => (
  <div style={{ position: "absolute", right: 60, top: 286, display: "flex", alignItems: "center", gap: 12, background: C.panel, borderRadius: 16, padding: "10px 20px", fontFamily: FONT.ui, fontWeight: 800, fontSize: 36, color: C.white, letterSpacing: "0.04em", boxShadow: "6px 10px 24px rgba(0,0,0,0.3)" }}>
    <div style={{ width: 18, height: 18, borderRadius: 9, background: color, opacity: 0.55 + 0.45 * Math.abs(Math.sin(f * 0.12)) }} />
    {text}
  </div>
);

export const LowerThird: React.FC<{ f: number; at: number; outAt?: number; title: string; sub?: string; color?: string; y?: number; x?: number }> = ({ f, at, outAt, title, sub, color = C.gold, y = 1000, x = 60 }) => {
  if (f < at) return null;
  const p = tween(f, at, at + 12, EASE.out);
  const out = outAt === undefined ? 0 : tween(f, outAt, outAt + 8, EASE.in);
  if (out >= 1) return null;
  return (
    <div style={{ position: "absolute", left: x, top: y, clipPath: `inset(0 ${(1 - p + out) * 100}% 0 0)`, display: "flex", boxShadow: "10px 16px 34px rgba(0,0,0,0.38)" }}>
      <div style={{ width: 20, background: color }} />
      <div style={{ background: C.white, padding: "16px 34px 18px 28px" }}>
        <div style={{ fontFamily: FONT.display, fontWeight: 760, fontSize: 84, letterSpacing: "-0.04em", color: C.ink, lineHeight: 1 }}>{title}</div>
        {sub ? <div style={{ fontFamily: FONT.ui, fontWeight: 650, fontSize: 42, color: "#3B3F4A", marginTop: 8 }}>{sub}</div> : null}
      </div>
    </div>
  );
};

export const ReplayStinger: React.FC<{ f: number; at: number; label?: string }> = ({ f, at, label = "REPLAY" }) => {
  const k = f - at;
  if (k < -10 || k > 10) return null;
  const u = (k + 10) / 21;
  const bands = [C.red, C.white, C.panel, C.gold, C.green, C.panel];
  const left = -3100 + u * 5400;
  return (
    <AbsoluteFill style={{ overflow: "hidden", pointerEvents: "none" }}>
      {bands.map((c, i) => (
        <div key={i} style={{ position: "absolute", left: left + i * 380, top: -500, width: 520, height: 2900, background: c, transform: "rotate(18deg)", boxShadow: "-20px 0 40px rgba(0,0,0,0.3)" }} />
      ))}
      {k >= -2 && k <= 2 ? (
        <div style={{ position: "absolute", left: 0, right: 0, top: 820, display: "flex", justifyContent: "center" }}>
          <div style={{ background: C.ink, padding: "10px 50px 26px", borderRadius: 24, transform: "skewX(-8deg)", fontFamily: FONT.display, fontWeight: 800, fontSize: 170, letterSpacing: "-0.05em", color: C.white }}>{label}</div>
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

export type CaptionLine = { from: number; to: number; words: { text: string; at: number }[] };

export const Commentary: React.FC<{ f: number; lines: CaptionLine[]; y?: number }> = ({ f, lines, y = 1196 }) => {
  const cur = lines.find((l) => f >= l.from && f < l.to);
  if (!cur) return null;
  const p = tween(f, cur.from, cur.from + 5, EASE.out);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: y, display: "flex", justifyContent: "center", opacity: p, transform: `translateY(${(1 - p) * 10}px)` }}>
      <div style={{ display: "flex", alignItems: "center", gap: 18, background: "rgba(13,16,24,0.95)", borderRadius: 22, padding: "12px 30px 16px 20px", boxShadow: "8px 14px 30px rgba(0,0,0,0.35)" }}>
        <svg width={34} height={50} viewBox="0 0 34 50">
          <rect x={8} y={2} width={18} height={30} rx={9} fill={C.gold} />
          <path d="M 3 22 C 3 40 31 40 31 22" stroke={C.gold} strokeWidth={4} fill="none" />
          <line x1={17} y1={38} x2={17} y2={48} stroke={C.gold} strokeWidth={4} />
        </svg>
        <div style={{ fontFamily: FONT.ui, fontWeight: 700, fontSize: 58, lineHeight: 1.15, letterSpacing: "-0.025em", whiteSpace: "nowrap" }}>
          {cur.words.map((x, i) => (
            <span key={i} style={{ color: f >= x.at - 1 ? C.white : "rgba(247,246,242,0.4)" }}>
              {x.text}
              {i < cur.words.length - 1 ? " " : ""}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
};

export const Panel: React.FC<{ x: number; y: number; w: number; h: number; children?: React.ReactNode; title?: string; pill?: string; pillColor?: string; f: number }> = ({ x, y, w, h, children, title, pill, pillColor = C.red, f }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w, height: h, background: C.panel, borderRadius: 30, overflow: "hidden", boxShadow: "18px 26px 60px rgba(0,0,0,0.5)", border: `2px solid ${C.panelLine}` }}>
    {title ? (
      <div style={{ height: 104, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 34px", background: "#1A2032", borderBottom: `2px solid ${C.panelLine}` }}>
        <div style={{ fontFamily: FONT.display, fontWeight: 760, fontSize: 54, color: C.white, letterSpacing: "-0.03em" }}>{title}</div>
        {pill ? (
          <div style={{ display: "flex", alignItems: "center", gap: 10, background: pillColor, color: C.white, borderRadius: 14, padding: "8px 18px", fontFamily: FONT.ui, fontWeight: 800, fontSize: 34, letterSpacing: "0.04em" }}>
            <div style={{ width: 14, height: 14, borderRadius: 7, background: C.white, opacity: 0.5 + 0.5 * Math.abs(Math.sin(f * 0.15)) }} />
            {pill}
          </div>
        ) : null}
      </div>
    ) : null}
    {children}
  </div>
);

export const Verdict: React.FC<{ f: number; at: number; text: string; color?: string; y?: number; size?: number }> = ({ f, at, text, color = C.red, y = 560, size = 330 }) => {
  if (f < at - 2) return null;
  const k = snap(f, at - 2);
  const sc = 1.8 - 0.8 * Math.min(1, k);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: y, display: "flex", justifyContent: "center", transform: `scale(${sc}) rotate(-4deg)`, opacity: Math.min(1, k * 2) }}>
      <div style={{ background: color, padding: "6px 60px 24px", borderRadius: 26, boxShadow: "18px 26px 0 rgba(0,0,0,0.35)", fontFamily: FONT.display, fontWeight: 820, fontSize: size, color: C.white, letterSpacing: "-0.06em", lineHeight: 1 }}>{text}</div>
    </div>
  );
};

export const InvoiceSheet: React.FC<{ s?: number; stamp?: number; rot?: number }> = ({ s = 1, stamp = 0, rot = -8 }) => (
  <g transform={`scale(${s}) rotate(${rot})`}>
    <rect x={-6} y={-60} width={96} height={124} rx={6} fill="#0A1A08" opacity={0.2} transform="translate(8 10)" />
    <rect x={-6} y={-60} width={96} height={124} rx={6} fill="#FBF8F0" />
    <text x={4} y={-34} fontFamily={FONT.ui} fontWeight={800} fontSize={17} fill="#1B1F2A">
      INVOICE
    </text>
    {[0, 1, 2, 3].map((i) => (
      <rect key={i} x={4} y={-18 + i * 14} width={i === 3 ? 40 : 70} height={6} rx={3} fill="#C9C4B6" />
    ))}
    <text x={4} y={50} fontFamily={FONT.ui} fontWeight={700} fontSize={10.5} fill="#8A3A1E">
      willowrig.co
    </text>
    {stamp > 0 ? (
      <g transform={`translate(42 4) rotate(-18) scale(${1.6 - 0.6 * stamp})`} opacity={Math.min(1, stamp * 1.5)}>
        <rect x={-46} y={-16} width={92} height={32} rx={6} fill="none" stroke={C.red} strokeWidth={4} />
        <text x={0} y={9} fontFamily={FONT.display} fontWeight={800} fontSize={22} fill={C.red} textAnchor="middle">
          SPAM
        </text>
      </g>
    ) : null}
  </g>
);

export const Tick: React.FC<{ p: number; size?: number; color?: string }> = ({ p, size = 56, color = C.green }) => (
  <div style={{ width: size, height: size, borderRadius: size / 2, background: color, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${Math.min(1.15, p)})`, flexShrink: 0 }}>
    <svg width={size * 0.6} height={size * 0.6} viewBox="0 0 24 24">
      <path d="M4 12.5 L10 18 L20 6" stroke={C.white} strokeWidth={3.6} fill="none" strokeLinecap="round" strokeLinejoin="round" strokeDasharray={30} strokeDashoffset={30 * (1 - Math.min(1, p))} />
    </svg>
  </div>
);

export const SheetRow: React.FC<{ f: number; at: number; kit: Kit; name: string; tag: string; tagColor: string; strike?: number }> = ({ f, at, kit, name, tag, tagColor, strike = 0 }) => {
  const p = settle(f, at);
  if (f < at) return <div style={{ height: 150 }} />;
  return (
    <div style={{ height: 150, display: "flex", alignItems: "center", gap: 28, padding: "0 34px", borderBottom: `2px solid ${C.panelLine}`, transform: `translateX(${(1 - p) * 120}px)`, opacity: Math.min(1, p * 1.6) }}>
      <svg width={96} height={110} viewBox="-60 -150 120 140" style={{ flexShrink: 0 }}>
        <path d="M -54 -10 C -54 -62 54 -62 54 -10 Z" fill={kit.shirt} />
        <rect x={-6} y={-62} width={12} height={20} rx={5} fill={kit.trim} />
        <circle cx={0} cy={-90} r={28} fill={C.skin} />
        <path d="M -30 -86 C -32 -128 30 -132 32 -96 L 38 -92 L 38 -86 Z" fill={kit.helmet ?? kit.shirtDark} />
        <path d="M 26 -84 L 30 -64 M 18 -82 L 20 -60" stroke="#C8CCD4" strokeWidth={3} />
      </svg>
      <div style={{ flex: 1, fontFamily: FONT.ui, fontWeight: 750, fontSize: 54, letterSpacing: "-0.03em", color: C.white, position: "relative", whiteSpace: "nowrap" }}>
        {name}
        {strike > 0 ? <div style={{ position: "absolute", left: 0, top: "52%", height: 6, width: `${strike * 100}%`, background: C.red, borderRadius: 3 }} /> : null}
      </div>
      <div style={{ background: tagColor, color: C.white, borderRadius: 14, padding: "8px 18px", fontFamily: FONT.ui, fontWeight: 800, fontSize: 32, letterSpacing: "0.03em", flexShrink: 0 }}>{tag}</div>
    </div>
  );
};

export const ReplyCard: React.FC<{ f: number; at: number; name: string; text: string; y?: number }> = ({ f, at, name, text, y = 620 }) => {
  if (f < at) return null;
  const p = snap(f, at);
  return (
    <div style={{ position: "absolute", left: 70, top: y, width: 940, transform: `translateY(${(1 - Math.min(1, p)) * 80}px) scale(${0.85 + 0.15 * Math.min(1.05, p)})`, opacity: Math.min(1, p * 2), background: C.white, borderRadius: 34, padding: "30px 36px 34px", boxShadow: "18px 26px 60px rgba(0,0,0,0.45)", borderLeft: `18px solid ${C.green}` }}>
      <div style={{ display: "flex", alignItems: "center", gap: 22 }}>
        <div style={{ width: 92, height: 92, borderRadius: 46, background: "#E07A3F", color: C.white, fontFamily: FONT.ui, fontWeight: 800, fontSize: 40, display: "flex", alignItems: "center", justifyContent: "center" }}>PN</div>
        <div style={{ flex: 1 }}>
          <div style={{ fontFamily: FONT.ui, fontWeight: 800, fontSize: 48, color: C.ink, letterSpacing: "-0.02em" }}>{name}</div>
          <div style={{ fontFamily: FONT.ui, fontWeight: 600, fontSize: 38, color: "#5A5F6B" }}>Re: quick question about onboarding</div>
        </div>
        <Tick p={snap(f, at + 8)} size={70} />
      </div>
      <div style={{ fontFamily: FONT.ui, fontWeight: 700, fontSize: 62, color: C.ink, marginTop: 22, letterSpacing: "-0.03em", lineHeight: 1.1 }}>{text}</div>
    </div>
  );
};

export const MailinfraPanel: React.FC<{ f: number; rows: number[]; warm: number; limit: number; logo: number }> = ({ f, rows, warm, limit, logo }) => {
  const names = ["trywillowrig.com", "getwillowrig.io", "willowrig.email"];
  return (
    <div style={{ position: "absolute", left: 70, top: 330, width: 940, background: C.white, borderRadius: 36, overflow: "hidden", boxShadow: "18px 28px 70px rgba(0,0,0,0.5)" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "30px 40px", borderBottom: "2px solid #E6E3DA" }}>
        <Img src={staticFile("logos/mailinfra-logo-color.svg")} style={{ width: 300, opacity: logo }} />
        <div style={{ fontFamily: FONT.ui, fontWeight: 800, fontSize: 34, color: C.green, letterSpacing: "0.03em" }}>TEAM SHEET</div>
      </div>
      {names.map((n, i) => {
        const p = rows[i] ?? 0;
        return (
          <div key={n} style={{ display: "flex", alignItems: "center", gap: 24, padding: "26px 40px", borderBottom: "2px solid #EEEBE3" }}>
            <div style={{ width: 26, height: 26, borderRadius: 13, background: [KITS.try!, KITS.get!, KITS.email!][i]!.shirt }} />
            <div style={{ flex: 1, fontFamily: FONT.ui, fontWeight: 750, fontSize: 50, color: C.ink, letterSpacing: "-0.03em" }}>{n}</div>
            <div style={{ display: "flex", alignItems: "center", gap: 12, background: p > 0.05 ? C.green : "#C9C5BA", color: C.white, borderRadius: 16, padding: "8px 20px", fontFamily: FONT.ui, fontWeight: 800, fontSize: 34, transform: `scale(${p > 0.05 ? 0.8 + 0.2 * Math.min(1, p) : 1})` }}>{p > 0.05 ? "Healthy" : "Setup"}</div>
          </div>
        );
      })}
      <div style={{ display: "flex", padding: "26px 40px 34px", gap: 26 }}>
        <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "space-between", background: "#F2F0EA", borderRadius: 22, padding: "20px 26px" }}>
          <div style={{ fontFamily: FONT.ui, fontWeight: 750, fontSize: 42, color: C.ink }}>Warm-up</div>
          <div style={{ width: 104, height: 58, borderRadius: 29, background: warm > 0.5 ? C.green : "#C9C5BA", position: "relative" }}>
            <div style={{ position: "absolute", top: 6, left: 6 + warm * 46, width: 46, height: 46, borderRadius: 23, background: C.white }} />
          </div>
        </div>
        <div style={{ flex: 1, display: "flex", alignItems: "center", gap: 18, background: "#F2F0EA", borderRadius: 22, padding: "20px 26px" }}>
          <div style={{ fontFamily: FONT.ui, fontWeight: 750, fontSize: 42, color: C.ink }}>Daily limit</div>
          <Tick p={limit} size={52} />
        </div>
      </div>
    </div>
  );
};

export const LedScreen: React.FC<{ f: number; children?: React.ReactNode; x?: number; y?: number; w?: number; h?: number }> = ({ f, children, x = 50, y = 280, w = 980, h = 860 }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w, height: h }}>
    <div style={{ position: "absolute", inset: -22, background: "#23262E", borderRadius: 24, boxShadow: "20px 30px 60px rgba(0,0,0,0.55)" }} />
    <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse 90% 80% at 30% 20%, #16244A 0%, #0A1024 70%)", borderRadius: 8, overflow: "hidden" }}>
      {children}
      <div style={{ position: "absolute", inset: 0, backgroundImage: "radial-gradient(rgba(0,0,0,0) 55%, rgba(0,0,0,0.45) 60%)", backgroundSize: "7px 7px", pointerEvents: "none" }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: ((f * 9) % (h + 300)) - 300, height: 220, background: "linear-gradient(180deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.05) 50%, rgba(255,255,255,0) 100%)", pointerEvents: "none" }} />
    </div>
  </div>
);

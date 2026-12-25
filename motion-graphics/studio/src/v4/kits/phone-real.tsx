import type { CSSProperties } from "react";
import { AbsoluteFill, Img, interpolate, spring, staticFile } from "remotion";

/** The screen of a phone that is filmed lying on a desk (motion-lock-screen). It is drawn at 1080x2340, plays its data and nothing else:
 *  no camera, no shake, no captions, no red alarm. The room, the glass and the light belong to tools/phone_scene.py and tools/phone_comp.py. */

export type Note = { at: number; app: "mail" | "chat" | "calendar" | "bank" | "mailinfra"; title: string; body: string; time: string; gone?: number };
export type Scene = { shot: string; from: number; to: number; clock: string; battery: number; wake: number | null; sleep?: number; notes: Note[]; back?: [number, number]; hours?: string[] };

const UI = "Inter";
const FACE = "Geist";
const FPS = 30;
const CARD = { x: 30, pad: 36, gap: 14, top: 830, title: 64, line: 62 };

const Glyph: React.FC<{ d: string; size: number; color?: string; width?: number }> = ({ d, size, color = "#fff", width = 2 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);

const AppIcon: React.FC<{ app: Note["app"] }> = ({ app }) => {
  const box = (background: string): CSSProperties => ({ width: 104, height: 104, borderRadius: 27, background, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 });
  if (app === "mail") return <div style={{ ...box("#D9502E"), fontFamily: UI, fontWeight: 600, fontSize: 74, color: "#fff", paddingBottom: 8, boxSizing: "border-box" }}>@</div>;
  if (app === "chat") return <div style={box("#2E9E5B")}><svg width="66" height="66" viewBox="0 0 24 24" fill="#fff"><path d="M12 3C6.5 3 2 6.7 2 11.200c0 2.600 1.500 4.900 3.800 6.400-.1 1.200-.6 2.300-1.500 3.200 1.900-.1 3.600-.8 4.900-1.900.9.200 1.800.3 2.800.3 5.500 0 10-3.600 10-8.100S17.500 3 12 3z" /></svg></div>;
  if (app === "calendar") return <div style={{ ...box("#F7F5F1"), position: "relative", overflow: "hidden" }}><div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 32, background: "#3C4C63" }} /><div style={{ display: "grid", gridTemplateColumns: "repeat(3, 14px)", gap: 9, marginTop: 30 }}>{[0, 1, 2, 3, 4, 5].map((i) => <div key={i} style={{ width: 14, height: 14, borderRadius: 4, background: i === 4 ? "#D9502E" : "#B9B6AE" }} />)}</div></div>;
  if (app === "bank") return <div style={box("#123F3A")}><Glyph size={64} width={2.1} d="M4 10h16M5.500 10v8M10 10v8M14 10v8M18.500 10v8M3.500 20.500h17M12 3.500 4 8v2h16V8z" /></div>;
  return <div style={box("#0000FF")}><Img src={staticFile("logos/mailinfra-icon-white.svg")} style={{ width: 64 }} /></div>;
};

const lines = (body: string) => (body.length > 34 ? 2 : 1);
const heightOf = (n: Note) => CARD.pad * 2 + CARD.title + 4 + lines(n.body) * CARD.line;

const Card: React.FC<{ note: Note }> = ({ note }) => (
  <div style={{ width: 1080 - CARD.x * 2, height: heightOf(note), boxSizing: "border-box", padding: `${CARD.pad}px 34px`, borderRadius: 58, background: "rgba(243,243,245,0.86)", backdropFilter: "blur(46px) saturate(1.5)", display: "flex", gap: 30, fontFamily: UI, color: "#121214" }}>
    <div style={{ marginTop: lines(note.body) > 1 ? 0 : 13 }}><AppIcon app={note.app} /></div>
    <div style={{ flex: 1, minWidth: 0 }}>
      <div style={{ display: "flex", alignItems: "baseline", height: CARD.title, lineHeight: `${CARD.title}px` }}>
        <span style={{ fontWeight: 640, fontSize: 53, letterSpacing: "-0.022em", whiteSpace: "nowrap" }}>{note.title}</span>
        <span style={{ marginLeft: "auto", paddingLeft: 16, fontWeight: 430, fontSize: 38, color: "rgba(18,18,20,0.52)", whiteSpace: "nowrap" }}>{note.time}</span>
      </div>
      <div style={{ marginTop: 4, fontWeight: 430, fontSize: 49, lineHeight: `${CARD.line}px`, letterSpacing: "-0.016em", color: "rgba(18,18,20,0.92)", textWrap: "pretty" }}>{note.body}</div>
    </div>
  </div>
);

const arrive = (f: number, at: number) => spring({ frame: f - at, fps: FPS, config: { damping: 24, stiffness: 210, mass: 0.9 } });

const Notes: React.FC<{ f: number; scene: Scene; past: number }> = ({ f, scene, past }) => {
  const shown = scene.notes.filter((n) => f >= n.at).sort((a, b) => b.at - a.at);
  let y = CARD.top;
  return (
    <>
      {shown.map((n) => {
        const p = n.at < scene.from ? 1 : arrive(f, n.at);
        const left = n.gone === undefined ? 0 : interpolate(past, [n.gone - 0.035, n.gone], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
        const top = y;
        y += (heightOf(n) + CARD.gap) * Math.min(1, p) * (1 - left);
        const low = interpolate(top, [1640, 1800], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
        return (
          <div key={`${n.at}-${n.title}`} style={{ position: "absolute", left: CARD.x, top, zIndex: 100 - Math.round(top / 40), opacity: Math.min(1, p * 1.7) * (1 - left) * low, transform: `translateY(${(1 - p) * -54}px) scale(${0.93 + 0.07 * p - 0.05 * left})`, transformOrigin: "50% 0" }}>
            <Card note={n} />
          </div>
        );
      })}
    </>
  );
};

const Status: React.FC<{ battery: number }> = ({ battery }) => (
  <svg width="1080" height="130" viewBox="0 0 1080 130" style={{ position: "absolute", left: 0, top: 0 }} fill="#fff">
    {[0, 1, 2, 3].map((i) => <rect key={i} x={842 + i * 13} y={70 - i * 7} width="9" height={13 + i * 7} rx="2.500" opacity={i === 3 ? 0.4 : 1} />)}
    <g transform="translate(908 44) scale(1.75)"><path d="M12 4C7.500 4 3.500 5.700.6 8.600l2 2.100A13.300 13.300 0 0 1 12 6.900c3.700 0 7 1.500 9.400 3.800l2-2.100A16.300 16.300 0 0 0 12 4zm0 6.200c-2.800 0-5.300 1.100-7.200 2.900l2 2.100a7.500 7.500 0 0 1 10.400 0l2-2.100A10.400 10.400 0 0 0 12 10.200zm0 6.100c-1.200 0-2.300.5-3.100 1.300L12 20.900l3.100-3.300c-.8-.8-1.900-1.300-3.100-1.300z" /></g>
    <rect x="966" y="50" width="62" height="33" rx="10" fill="none" stroke="#fff" strokeOpacity="0.55" strokeWidth="3" />
    <rect x="971.500" y="55.500" width={51 * battery} height="22" rx="5.500" fill={battery < 0.21 ? "#F2B84B" : "#fff"} />
    <rect x="1031" y="60" width="4.500" height="13" rx="2.200" opacity="0.55" />
  </svg>
);

export const PhoneScreen: React.FC<{ f: number; scenes: Scene[]; wallpaper: string; day?: string }> = ({ f, scenes, wallpaper, day = "Tuesday" }) => {
  const scene = scenes.find((s) => f >= s.from && f < s.to) ?? scenes[scenes.length - 1]!;
  if (scene.wake === null) return <AbsoluteFill style={{ background: "#000" }} />;
  const on = interpolate(f, [scene.wake, scene.wake + 7], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) * (scene.sleep === undefined ? 1 : interpolate(f, [scene.sleep - 26, scene.sleep - 18, scene.sleep, scene.sleep + 5], [1, 0.42, 0.42, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  const x = scene.back ? Math.max(0, Math.min(1, (f - scene.back[0]) / (scene.back[1] - scene.back[0]))) : 0;
  const past = x * x * x * (x * (6 * x - 15) + 10);
  const clock = scene.hours ? scene.hours[Math.min(scene.hours.length - 1, Math.round(past * (scene.hours.length - 1)))]! : scene.clock;
  const battery = scene.back ? scene.battery + (0.96 - scene.battery) * past : scene.battery;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <AbsoluteFill style={{ opacity: on }}>
        <Img src={staticFile(wallpaper)} style={{ position: "absolute", inset: 0, width: 1080, height: 2340, objectFit: "cover" }} />
        <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(8,14,26,0.30), rgba(8,14,26,0.10) 30%, rgba(8,14,26,0) 55%, rgba(8,14,26,0.28))" }} />
        <Status battery={battery} />
        <svg width="44" height="52" viewBox="0 0 44 52" style={{ position: "absolute", left: 518, top: 176 }} fill="none" stroke="#fff" strokeWidth="5"><rect x="4" y="22" width="36" height="27" rx="7" fill="#fff" /><path d="M11 22v-7a11 11 0 0 1 22 0v7" strokeLinecap="round" /></svg>
        <div style={{ position: "absolute", left: 0, right: 0, top: 252, textAlign: "center", color: "#fff", fontFamily: UI, fontWeight: 520, fontSize: 62, letterSpacing: "-0.012em" }}>{day}</div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 316, textAlign: "center", color: "#fff", fontFamily: FACE, fontWeight: 480, fontSize: 372, lineHeight: 1.06, letterSpacing: "-0.045em", fontVariantNumeric: "tabular-nums" }}>{clock}</div>
        <Notes f={f} scene={scene} past={past} />
        {[178, 902].map((cx, i) => (
          <div key={cx} style={{ position: "absolute", left: cx - 74, top: 2070, width: 148, height: 148, borderRadius: 74, background: "rgba(18,20,26,0.42)", backdropFilter: "blur(30px)", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Glyph size={66} width={1.8} d={i ? "M8.500 5.500 9.800 3.500h4.400l1.300 2H20A1.500 1.500 0 0 1 21.500 7v11a1.500 1.500 0 0 1-1.500 1.500H4A1.500 1.500 0 0 1 2.500 18V7A1.500 1.500 0 0 1 4 5.500zM12 8.700a3.700 3.700 0 1 0 0 7.400 3.700 3.700 0 0 0 0-7.400" : "M8 3h8v3l-2 3.200V21h-4V9.200L8 6zM8 6h8M12 12v2.200"} />
          </div>
        ))}
        <div style={{ position: "absolute", left: 356, top: 2292, width: 368, height: 13, borderRadius: 7, background: "rgba(255,255,255,0.92)" }} />
      </AbsoluteFill>
      <div style={{ position: "absolute", left: 512, top: 40, width: 56, height: 56, borderRadius: 28, background: "#000" }} />
    </AbsoluteFill>
  );
};

import { AbsoluteFill, Sequence, useCurrentFrame } from "remotion";
import { SANS } from "../../lib/brand";
import { Logo } from "../../lib/logo";
import { expoOut, inOut, lin } from "../craft";
import { BLADE, BladeState, BLUE, Callout, Caption, EmailPage, Flames, Glyph, GREEN, HUES, MailScreen, Plate, project, RackBody, Readout, RED, Room, SCREEN, Smoke, ZoomStack, zTrack } from "../kits/infinite-zoom";
import { EndCard } from "../reel09/endcard";
import { END_AT, S_BACK, S_DIVE, S_DOMAIN, S_FIX, S_FOLDER, S_OUT, S_SERVER, t } from "./timing";

const RACK_AT = { x: 270, y: 480, s: 0.5 };
const SIDE = [-330, 870];
const FAR = [-195, 1005];
const LEVELS = ["Server room", "Server", "Domain", "Folder", "Email"];
const MI = [-2, 0, 2];
const MI_LABELS = ["Domain A", "Domain B", "Domain C"];

export const InfiniteZoom: React.FC = () => {
  const f = useCurrentFrame();
  const swapAt = t(28);
  const good = f >= swapAt ? 1 : 0;
  const fire = inOut(lin(f, S_OUT + 6, S_OUT + 40)) * (1 - inOut(lin(f, t(27), t(27) + 22)));
  const smoke = lin(f, S_OUT + 10, S_OUT + 30) * (1 - lin(f, t(27) + 10, t(27) + 50));
  const burn = lin(f, S_OUT + 8, S_OUT + 30);

  const blades = (s: number): BladeState => {
    if (f < swapAt + 30) {
      const out = inOut(lin(f, swapAt + (s + 3) * 2, swapAt + 16 + (s + 3) * 2));
      if (s === 0) return { kind: "ours", label: "One domain", burn, slide: out };
      return { kind: "other", hue: HUES[(s + 7) % HUES.length], slide: out };
    }
    const idx = MI.indexOf(s);
    if (idx < 0) return { kind: "empty" };
    const arrive = expoOut(lin(f, t(33) + idx * 5, t(33) + 20 + idx * 5));
    const spread = expoOut(lin(f, S_FIX + 4, S_FIX + 22));
    const warm = inOut(lin(f, t(36) + idx * 6, t(36) + 36 + idx * 6));
    const safe = lin(f, t(37) + idx * 5, t(37) + 12 + idx * 5);
    return { kind: "mi", label: MI_LABELS[idx], warm, safe, slide: -(1 - arrive), dy: (-s / 2) * (1 - spread) };
  };

  const sign = f < t(31) ? (
    <div style={{ display: "flex", alignItems: "center", gap: 24, fontFamily: SANS, fontWeight: 800, fontSize: 84, color: "#FFFFFF", opacity: 1 - lin(f, t(31) - 8, t(31)) }}>
      <Glyph name="users" size={84} color="#FFFFFF" stroke={2.4} />
      Shared server
    </div>
  ) : (
    <div style={{ opacity: lin(f, t(31), t(31) + 10), transform: `scale(${0.85 + 0.15 * expoOut(lin(f, t(31), t(31) + 16))})` }}>
      <Logo variant="white" width={620} />
    </div>
  );

  const sideRacks = SIDE.map((x) => (
    <div key={x} style={{ position: "absolute", left: x, top: RACK_AT.y, width: 1080, height: 1920, transformOrigin: "0 0", transform: `scale(${RACK_AT.s})` }}>
      <RackBody f={f} blades={(s) => ({ kind: "other", hue: HUES[(s + x + 7000) % HUES.length] })} sign={<Glyph name="users" size={84} color="#FFFFFF" />} />
    </div>
  ));

  const rack = (slots?: number[]) => <RackBody f={f} blades={blades} slots={slots} sign={sign} />;

  const plates: Plate[] = [
    {
      render: () => (
        <>
          <Room floorY={1280} />
          {FAR.map((x) => (
            <div key={x} style={{ position: "absolute", left: x, top: 660, width: 1080, height: 1920, transformOrigin: "0 0", transform: "scale(0.25)" }}>
              <RackBody f={f} blades={(s) => ({ kind: "other", hue: HUES[(s + x + 7000) % HUES.length] })} sign={<Glyph name="users" size={84} color="#FFFFFF" />} />
            </div>
          ))}
          <div style={{ position: "absolute", left: 270, top: 420, width: 1080, height: 1920, transformOrigin: "0 0", transform: "scale(0.5)" }}>
            {sideRacks}
          </div>
          {[160, 540, 920].map((x) => (
            <div key={x} style={{ position: "absolute", left: x - 70, top: -200, width: 140, height: 420 }}>
              <div style={{ position: "absolute", left: 66, top: 0, width: 8, height: 330, background: "#B7C1D1" }} />
              <div style={{ position: "absolute", left: 0, top: 320, width: 140, height: 50, borderRadius: "70px 70px 10px 10px", background: "#3A4358" }} />
              <div style={{ position: "absolute", left: -120, top: 360, width: 380, height: 700, background: "linear-gradient(180deg, rgba(255,240,200,0.45), rgba(255,240,200,0))", clipPath: "polygon(38% 0, 62% 0, 100% 100%, 0 100%)" }} />
            </div>
          ))}
        </>
      ),
      win: { x: 270, y: 420, w: 540 },
    },
    {
      render: () => (
        <>
          <Room floorY={1720} />
          {sideRacks}
          <div style={{ position: "absolute", left: RACK_AT.x, top: RACK_AT.y, width: 1080, height: 1920, transformOrigin: "0 0", transform: `scale(${RACK_AT.s})` }}>{rack()}</div>
        </>
      ),
      win: { x: 270, y: 480, w: 540, clip: { x: RACK_AT.x + RACK_AT.s * BLADE.x, y: RACK_AT.y + RACK_AT.s * BLADE.y0, w: RACK_AT.s * BLADE.w, h: RACK_AT.s * BLADE.h, r: 9 } },
    },
    {
      render: () => rack([-2, -1, 0, 1, 2]),
      win: { x: BLADE.x + SCREEN.dx, y: BLADE.y0 + SCREEN.dy, w: SCREEN.w, r: 16, hidden: (blades(0).slide ?? 0) !== 0 || blades(0).kind === "empty" },
    },
    { render: () => <MailScreen good={good} />, win: { x: 405, y: 936, w: 270, r: 26 } },
    { render: () => <EmailPage good={good} /> },
  ];

  const z = zTrack(f, [
    { at: 0, z: 3.55 },
    { at: 4, z: 4, len: 44 },
    { at: S_FOLDER, z: 3, len: 34 },
    { at: S_DOMAIN, z: 2, len: 34 },
    { at: S_SERVER, z: 1, len: 42 },
    { at: S_OUT, z: -0.2, len: 46 },
    { at: S_OUT + 48, z: -0.27, len: 70 },
    { at: S_BACK + 6, z: 1, len: 46 },
    { at: S_BACK + 56, z: 1.04, len: 90 },
    { at: S_DIVE, z: 4, len: 30 },
    { at: S_DIVE + 32, z: 4.04, len: 60 },
  ]);

  const blade0 = project(z, plates, 1, RACK_AT.x + RACK_AT.s * BLADE.x, RACK_AT.y + RACK_AT.s * BLADE.y0);
  const bladeW = blade0.s * RACK_AT.s * BLADE.w;
  const rackBottom = project(z, plates, 1, 540, RACK_AT.y + RACK_AT.s * 2500);

  return (
    <AbsoluteFill style={{ background: "#E4EAF2", overflow: "hidden" }}>
      <ZoomStack z={z} plates={plates} />
      <div style={{ position: "absolute", left: blade0.x + bladeW / 2 - bladeW * 2.6, top: blade0.y - bladeW * 2.2, width: bladeW * 5.2, height: bladeW * 4.4, borderRadius: "50%", background: "radial-gradient(ellipse, rgba(240,84,104,0.55) 0%, rgba(240,156,72,0.25) 35%, rgba(240,84,104,0) 70%)", opacity: fire }} />
      <Smoke f={f} x={blade0.x} y={blade0.y} w={bladeW} p={smoke} />
      <Flames f={f} x={blade0.x - bladeW * 0.3} y={blade0.y + bladeW * 0.1} w={bladeW * 1.6} p={fire} />
      <Callout f={f} at={t(24)} outAt={t(27)} x={540} y={Math.min(1330, rackBottom.y + 30)} text="Your domain" below />
      <Readout z={z} levels={LEVELS.map((l, i) => (i === 3 ? (good ? "Inbox" : "Spam folder") : l))} opacity={1 - lin(f, END_AT - 14, END_AT - 4)} />
      <Caption
        f={f}
        outAt={END_AT - 10}
        items={[
          { at: t(0), text: "Zoom into *one* cold email." },
          { at: t(5), text: "It sits in *spam*,", color: RED },
          { at: t(11), text: "sent from *one domain*,", color: RED },
          { at: t(15), text: "on a server *everyone shares*.", color: RED },
          { at: t(20), text: "Zoom out:" },
          { at: t(22), text: "the whole domain is *burning.*", color: RED },
          { at: t(27), text: "Now zoom *back in*," },
          { at: t(31), text: "with *Mail Infra*:" },
          { at: t(34), text: "*separate* domains,", color: BLUE },
          { at: t(36), text: "*warm-up*,", color: GREEN },
          { at: t(37), text: "*safe limits*.", color: GREEN },
          { at: t(39), text: "*Inbox.*", color: GREEN },
        ]}
      />
      <Sequence from={END_AT - 8}>
        <EndCard reveal="dissolve" top={420} pulseAt={46} origin={[50, 52]} headline={["Zoom in on", "the *inbox.*"]} proof={["Separate domains", "Warm-up", "Safe limits"]} />
      </Sequence>
    </AbsoluteFill>
  );
};

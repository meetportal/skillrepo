import { AbsoluteFill, Sequence, useCurrentFrame } from "remotion";
import { Logo } from "../../lib/logo";
import { expoOut, lin } from "../craft";
import { ACCENT, Blob, Check, COOL, Cursor, Dial, Embers, FACE, Fill, GOOD, Ground, Headline, HOT, Key, Label, morph, MUTED, press, Rect, Ring, shake, stage, Status, WARM } from "../kits/one-shape";
import { EndCard } from "../reel09/endcard";
import { END_AT, S_BACK, S_CHECK, S_LIMIT, S_SPLIT, S_WARM, t } from "./timing";

const CY = 1030;
const BUTTON: Rect = { cx: 540, cy: CY, w: 900, h: 300, fill: ACCENT };
const pill = (dy: number): Rect => ({ cx: 540, cy: CY + dy, w: 900, h: 228, fill: ACCENT });
const seg = (i: number): Rect => ({ cx: 540 + i * 306, cy: CY, w: 290, h: 400, r: 70, fill: FACE });
const DIAL: Rect = { cx: 540, cy: CY, w: 760, h: 760, fill: FACE };
const DOT: Rect = { cx: 540, cy: CY, w: 580, h: 580, fill: FACE };

const keys: Key[] = [
  { at: 0, shapes: [BUTTON] },
  { at: t(10), shapes: [{ ...BUTTON, fill: WARM }], soft: true },
  { at: t(14), shapes: [{ ...BUTTON, w: 920, h: 312, fill: HOT, rot: -1.5 }] },
  { at: t(15), shapes: [{ ...BUTTON, w: 820, h: 270, fill: COOL }], soft: true },
  { at: S_SPLIT + 6, shapes: [pill(0), pill(-268), pill(268)], stagger: 3 },
  { at: S_WARM, shapes: [seg(0), seg(-1), seg(1)], stagger: 3 },
  { at: S_LIMIT, shapes: [DIAL, DIAL, DIAL], stagger: 2 },
  { at: S_CHECK + 6, shapes: [DOT] },
  { at: t(27), shapes: [{ ...DOT, fill: GOOD }] },
  { at: t(29), shapes: [{ ...BUTTON, fill: GOOD }] },
  { at: S_BACK + 6, shapes: [BUTTON] },
];

const DOMAINS = ["Domain B", "Domain A", "Domain C"];
const ORDER = [1, 0, 2];
const CLICKS = [t(5), t(7), t(8), t(9), t(10), t(11), t(13)];

export const OneShape: React.FC = () => {
  const f = useCurrentFrame();
  const shapes = [0, 1, 2].map((i) => morph(f, keys, i));
  const base = shapes[0]!;
  const squash = press(f, CLICKS);
  const [sx, sy] = shake(f, t(14), t(14) + 22, 12);
  const breathe = 1 + 0.008 * Math.sin(f / 14);
  const cam = stage(f, [
    { at: 0, s: 1 },
    { at: t(5) - 4, s: 1.06, y: CY },
    { at: t(14), s: 1.04, y: CY },
    { at: S_SPLIT, s: 0.98, y: CY },
    { at: S_LIMIT, s: 1.03, y: CY },
    { at: S_CHECK + 6, s: 1, y: CY },
  ]);
  const warm = (i: number) => {
    const start = t(19) + (ORDER[i] ?? i) * 15;
    return expoOut(lin(f, start, start + 22)) * 0.6 + 0.4 * lin(f, start, start + 40);
  };
  const needle = f < S_LIMIT ? 0 : 0.62 * expoOut(lin(f, t(22), t(22) + 34)) + 0.018 * Math.sin(f / 6) * lin(f, t(22) + 30, t(22) + 44);
  const scorch = lin(f, t(14), t(14) + 10) * (1 - lin(f, t(15), t(15) + 20));
  const apart = (a: Rect, b: Rect) => Math.abs(a.cx - b.cx) + Math.abs(a.cy - b.cy) + Math.abs(a.w - b.w) + Math.abs(a.h - b.h) > 2;

  const content = (i: number, r: Rect) => {
    if (i === 0 && f < S_SPLIT + 8) {
      return (
        <>
          <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse 60% 70% at 40% 60%, rgba(60,10,10,0.55), rgba(60,10,10,0) 70%)", opacity: scorch }} />
          <Label f={f} from={0} to={t(10)} icon="send" text="Send" size={110} />
          <Label f={f} from={t(10)} to={t(14)} icon="globe" text="One domain" size={96} />
          <Label f={f} from={t(14)} to={S_SPLIT + 8} icon="flame" text="Burned" size={104} />
        </>
      );
    }
    if (f < S_WARM + 4) return <Label f={f} from={S_SPLIT + 10 + i * 3} to={S_WARM + 4} icon="globe" text={DOMAINS[i] ?? ""} size={86} />;
    if (f < S_LIMIT + 4) return f > S_WARM + 6 ? <Fill value={warm(i)} color={WARM} radius={r.r ?? 60} /> : null;
    if (i === 0 && f < t(27) + 6) return <div style={{ position: "absolute", inset: 0, opacity: 1 - lin(f, t(27) - 4, t(27) + 6) }}><Dial f={f} at={S_LIMIT + 8} value={needle} label="SAFE" /></div>;
    if (i === 0 && f < t(29) + 2) return <Check f={f} at={t(28)} />;
    if (i === 0 && f < S_BACK + 8) return <Label f={f} from={t(29) + 4} to={S_BACK + 8} icon="inbox" text="Inbox" size={110} />;
    if (i === 0) return <Label f={f} from={S_BACK + 10} icon="send" text="Send" size={110} />;
    return null;
  };

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Ground f={f} tint={f >= t(27) && f < S_BACK ? "#D3F1E6" : f >= t(14) && f < t(16) ? "#F8DCDC" : "#DCE6F6"} />
      <AbsoluteFill style={{ transformOrigin: "0 0", transform: `translate(${sx}px, ${sy}px) ${cam}` }}>
        <Embers f={f} from={t(14)} to={t(15) + 10} rect={base} />
        {shapes.map((r, i) => {
          if (i > 0 && !apart(r, base)) return null;
          const s = (i === 0 && f < S_SPLIT ? squash : 1) * breathe;
          return (
            <Blob key={i} rect={r} scale={s} lift={f < S_SPLIT ? squash : 1} glow={i === 0 && f >= t(14) && f < t(15) + 10 ? "rgba(240,84,104,0.35)" : undefined}>
              {content(i, r)}
            </Blob>
          );
        })}
        <Ring f={f} at={S_SPLIT + 6} cx={540} cy={CY} w={900} h={300} color={ACCENT} />
        <Ring f={f} at={t(28)} cx={540} cy={CY} w={580} h={580} color={GOOD} />
        <Ring f={f} at={S_BACK + 8} cx={540} cy={CY} w={900} h={300} color={ACCENT} />
        <Cursor f={f} from={t(3) - 8} to={t(14) + 4} clicks={CLICKS} path={[
          { at: t(3) - 8, x: 930, y: 1560 },
          { at: t(4), x: 660, y: 1060 },
          { at: t(14), x: 940, y: 1480 },
        ]} />
      </AbsoluteFill>
      <Headline
        f={f}
        outAt={END_AT - 8}
        items={[
          { at: t(0), text: "This is your *send* button." },
          { at: t(5), text: "Push it *too hard*", accent: WARM },
          { at: t(10), text: "on *one domain*,", accent: WARM },
          { at: t(14), text: "and it *burns.*", accent: HOT },
          { at: t(15), text: "Instead:" },
          { at: t(16), text: "*Separate* domains." },
          { at: t(18), text: "A *slow* warm-up.", accent: WARM },
          { at: t(21), text: "A *safe* daily limit.", accent: GOOD },
          { at: t(25), text: "Then one *green* check:", accent: GOOD },
          { at: t(29), text: "*Inbox.*", accent: GOOD },
          { at: t(30), text: "One *clean* setup," },
          { at: t(33), text: "by Mail Infra." },
        ]}
      />
      <Status
        f={f}
        outAt={t(33) - 4}
        items={[
          { at: 0, text: "Ready to send", color: ACCENT },
          { at: t(5), text: "Sending hard", color: WARM },
          { at: t(10), text: "Overheating", color: WARM },
          { at: t(14), text: "Domain burned", color: HOT },
          { at: t(15), text: "Cooling down", color: MUTED },
          { at: t(16), text: "Domains split", color: ACCENT },
          { at: t(19), text: "Warming up", color: WARM },
          { at: t(22), text: "Under the limit", color: GOOD },
          { at: t(27), text: "All clear", color: GOOD },
          { at: t(29), text: "Delivered", color: GOOD },
          { at: t(30), text: "Ready to send", color: ACCENT },
        ]}
      />
      <div style={{ position: "absolute", left: 0, right: 0, top: 1470, display: "flex", justifyContent: "center", opacity: lin(f, t(34) - 4, t(34) + 8), transform: `translateY(${(1 - expoOut(lin(f, t(34) - 4, t(34) + 14))) * 30}px)` }}>
        <Logo variant="color" width={560} />
      </div>
      <Sequence from={END_AT - 8}>
        <EndCard reveal="dissolve" top={420} pulseAt={46} origin={[50, 52]} headline={["One clean", "*setup.*"]} proof={["Separate domains", "Slow warm-up", "Safe daily limits"]} />
      </Sequence>
    </AbsoluteFill>
  );
};

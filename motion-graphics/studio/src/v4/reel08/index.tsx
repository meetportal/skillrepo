import { AbsoluteFill, Sequence, useCurrentFrame } from "remotion";
import { Grain } from "../../kinetic/stage";
import { Vignette } from "../../v3/stage";
import { clamp, expoOut } from "../../v3/motion";
import { project } from "./camera";
import { EndCard08 } from "./endcard";
import { ll } from "./geo";
import { Chip, HeatBar, Headline, type HeadLine, Leader, Meter, Pill } from "./hud";
import { ARCS, PAL, SENDERS } from "./plan";
import { heatOf, GlobeScene, pinTip, zoomOf } from "./scene";
import { END_AT, S, t } from "./timing";

const BRAND = "#4A8EDB";

const heatTint = (h: number) => (h < 0.35 ? PAL.air : h < 0.75 ? PAL.warm : PAL.danger);

type Block = { at: number; lines: HeadLine[]; size?: number };

const BLOCKS: Block[] = [
  { at: -8, lines: [[{ text: "EVERY COLD", at: -8 }], [{ text: "EMAIL TAKES", at: -4 }], [{ text: "A TRIP.", color: PAL.teal, at: t(3) }]] },
  { at: t(6), lines: [[{ text: "MOST NEVER" }], [{ text: "LAND.", color: PAL.danger, at: t(8) }]] },
  { at: t(9), lines: [[{ text: "ALL FROM" }], [{ text: "ONE DOMAIN.", color: PAL.warm, at: t(13) }]] },
  { at: t(15), lines: [[{ text: "ENDS IN" }], [{ text: "SPAM.", color: PAL.danger, at: t(19) }]] },
  { at: t(20), lines: [[{ text: "MAIL INFRA", color: BRAND }], [{ text: "SPREADS YOUR", at: t(22) }], [{ text: "SENDING", at: t(24) }]] },
  { at: t(25), lines: [[{ text: "ACROSS" }], [{ text: "SEPARATE", at: t(26) }], [{ text: "DOMAINS.", color: PAL.teal, at: t(27) }]] },
  { at: t(28), lines: [[{ text: "WARMS EVERY" }], [{ text: "INBOX.", color: PAL.warm, at: t(30) }]] },
  {
    at: t(31),
    lines: [
      [
        { text: "SETS", at: t(31) },
        { text: "SPF.", at: t(32), color: PAL.safe },
      ],
      [
        { text: "DKIM.", at: t(33), color: PAL.safe },
        { text: "DMARC.", at: t(35), color: PAL.safe },
      ],
    ],
  },
  {
    at: t(37),
    lines: [
      [{ text: "KEEPS EACH" }],
      [{ text: "INBOX UNDER", at: t(39) }],
      [{ text: "A SAFE LIMIT.", color: PAL.safe, at: t(41) }],
    ],
  },
  { at: t(44), lines: [[{ text: "BUILT TO" }], [{ text: "LAND.", color: PAL.safe, at: t(46) }]] },
];

const labelAt = (f: number, v: ReturnType<typeof ll>) => {
  const p = project(f, v);
  return { ...p, vis: clamp((p.facing - 0.08) / 0.15) * (p.behind ? 0 : 1) };
};

const place = (x: number, y: number, dx: number, dy: number, w: number) => {
  let ddx = dx >= 0 ? (x + dx + w > 900 ? -dx : dx) : x + dx - w < 70 ? -dx : dx;
  if (ddx >= 0) ddx = Math.min(ddx, 900 - w - x);
  else ddx = Math.max(ddx, 70 + w - x);
  const ddy = Math.min(Math.max(dy, 790 - y), 1420 - y);
  return { dx: ddx, dy: ddy };
};

const Hud = ({ f }: { f: number }) => {
  const heat = heatOf(f);
  const origin = labelAt(f, pinTip(0, f));
  const authWords = [t(32), t(33), t(35)];
  const meterTicks = ARCS.filter((a) => a.launch >= S.limit && a.launch < S.land - 12).map((a) => Math.round(a.launch));
  const close = zoomOf(f) < 0.5;
  const o = place(origin.x, origin.y, 110, close ? 170 : -110, 400);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ pointerEvents: "none", background: "linear-gradient(180deg, rgba(4,8,20,0.97) 0px, rgba(4,8,20,0.95) 640px, rgba(4,8,20,0.55) 760px, rgba(4,8,20,0) 880px)" }} />
      {BLOCKS.map((b, i) => {
        const next = BLOCKS[i + 1];
        const out = next ? next.at - 4 : END_AT + 2;
        return <Headline key={i} f={f} at={b.at} out={out} lines={b.lines} size={b.size ?? 128} />;
      })}

      <Leader f={f} at={14} out={t(20) - 2} x={origin.x} y={origin.y} dx={o.dx} dy={o.dy} color={heatTint(heat)} visible={origin.vis}>
        <div>
          <Pill color={heatTint(heat)}>yourbrand.com</Pill>
          {heat > 0.02 ? <HeatBar heat={heat} color={heatTint(heat)} /> : null}
        </div>
      </Leader>

      {(() => {
        const items = SENDERS.slice(1).map((s, j) => {
          const p = labelAt(f, pinTip(j + 1, f));
          const pl = place(p.x, p.y, [-100, 100, 100, 100][j] as number, [110, -100, 100, 110][j] as number, 440);
          const ex = p.x + pl.dx;
          return { s, j, p, pl, x0: pl.dx >= 0 ? ex : ex - 440, x1: pl.dx >= 0 ? ex + 440 : ex, y: p.y + pl.dy };
        });
        const order = [...items].sort((a, b) => a.y - b.y);
        order.forEach((it, i) => {
          for (let k = 0; k < i; k++) {
            const o = order[k]!;
            if (it.x0 < o.x1 && o.x0 < it.x1 && Math.abs(it.y - o.y) < 96) it.y = o.y + 96 <= 1440 ? o.y + 96 : Math.max(790, o.y - 96);
          }
          it.pl = { ...it.pl, dy: it.y - it.p.y };
        });
        return items;
      })().map(({ s, p, pl }) => {
        return (
          <Leader key={s.domain} f={f} at={s.arrive - 4} out={t(28) - 8} x={p.x} y={p.y} dx={pl.dx} dy={pl.dy} color={PAL.air} visible={p.vis}>
            <Pill color={PAL.air}>{s.domain}</Pill>
          </Leader>
        );
      })}

      {(() => {
        const p = labelAt(f, ll(52, 2, 1.02));
        const pl = place(p.x, p.y, -130, 230, 320);
        return (
          <Leader f={f} at={t(29)} out={t(31) - 4} x={p.x} y={p.y} dx={pl.dx} dy={pl.dy} color={PAL.warm} visible={p.vis}>
            <Pill color={PAL.warm}>warming up</Pill>
          </Leader>
        );
      })()}

      <AbsoluteFill style={{ pointerEvents: "none" }}>
        <div style={{ position: "absolute", left: 70, width: 830, top: 1360, display: "flex", gap: 18, justifyContent: "flex-start" }}>
          {["SPF", "DKIM", "DMARC"].map((name, i) => {
            const at = authWords[i] as number;
            const k = expoOut(clamp((f - at + 1) / 9));
            const gone = clamp((f - (t(36) - 2)) / 5);
            if (k <= 0 || gone >= 1) return null;
            return (
              <div key={name} style={{ opacity: k * (1 - gone), transform: `translateY(${(1 - k) * 40}px)` }}>
                <Chip text={name} lock={clamp((f - at - 8) / 4)} />
              </div>
            );
          })}
        </div>
      </AbsoluteFill>

      <Meter f={f} at={t(36) + 3} out={t(44) - 6} ticks={meterTicks} />

      <AbsoluteFill style={{ pointerEvents: "none", boxShadow: `inset 0 0 260px ${PAL.danger}`, opacity: Math.exp(-Math.max(0, f - (t(19) - 4)) / 10) * (f >= t(19) - 4 ? 0.65 : 0) }} />
    </AbsoluteFill>
  );
};

const Flash = ({ f, at, color }: { f: number; at: number; color: string }) => {
  const k = f - at;
  if (k < 0 || k > 14) return null;
  const o = k < 2 ? ((k + 1) / 3) * 0.2 : Math.exp(-(k - 2) / 3.5) * 0.2;
  return <AbsoluteFill style={{ pointerEvents: "none", background: color, mixBlendMode: "screen", opacity: o }} />;
};

const Bloom = ({ f }: { f: number }) => {
  const c = project(f, ll(0, 0, 0));
  const k = clamp((f - (END_AT - 14)) / 16);
  if (k <= 0) return null;
  return (
    <AbsoluteFill style={{ pointerEvents: "none", mixBlendMode: "screen" }}>
      <div style={{ position: "absolute", left: c.x, top: c.y, width: 900, height: 900, transform: `translate(-50%, -50%) scale(${0.2 + k * 1.2})`, borderRadius: "50%", background: "radial-gradient(circle, rgba(255,240,214,0.95) 0%, rgba(255,226,186,0.5) 30%, rgba(255,214,170,0) 70%)", opacity: k }} />
    </AbsoluteFill>
  );
};

export const GlobeArcs = () => {
  const f = useCurrentFrame();
  const end = project(END_AT, ll(0, 0, 0));
  return (
    <AbsoluteFill style={{ background: PAL.space }}>
      <GlobeScene f={f} />
      <Vignette strength={0.55} />
      <Flash f={f} at={t(20)} color={BRAND} />
      <Flash f={f} at={t(31)} color={PAL.safe} />
      <Bloom f={f} />
      <Hud f={f} />
      <Grain opacity={0.07} />
      <Sequence from={END_AT} layout="none">
        <EndCard08 origin={[(end.x / 1080) * 100, (end.y / 1920) * 100]} hitAt={t(47) + 40 - END_AT} proof={["Warmed inboxes", "SPF, DKIM and DMARC set", "Safe limits per inbox"]} />
      </Sequence>
    </AbsoluteFill>
  );
};

import { AbsoluteFill, random, Sequence, useCurrentFrame } from "remotion";
import { backOut, clamp, inOut, lin } from "../craft";
import { Caption, Crack, fall, GREEN, JarBack, JarFront, jarCam, jarSlots, levelY, Marble, MARBLE_COLORS, Pantry, RED, SafeTag, Shake, Shards, Sparkles, spill, Sticker } from "../kits/marble";
import { EndCard } from "../reel09/endcard";
import { END_AT, S_BRAND, S_CRACK, S_INBOX, S_LINE, S_OVERFLOW, S_POUR, S_SHARE, t } from "./timing";

const SHELF_Y = 1410;
const BIG = { x: 540, bottom: SHELF_Y, w: 640, h: 960 };
const BIG_D = 60;
const SMALL_D = 48;
const SMALL = [190, 540, 890].map((x) => ({ x, bottom: SHELF_Y, w: 330, h: 960 }));
const SAFE_ROWS_BIG = 9;
const SAFE_ROWS_SMALL = 13;
const BLUE = "#1F57A8";

const color = (seed: string) => MARBLE_COLORS[Math.floor(random(seed) * MARBLE_COLORS.length)] ?? "#3D7FE0";

export const MarbleJar: React.FC = () => {
  const f = useCurrentFrame();
  const crackAt = t(17);
  const cam = jarCam(f, [
    { at: 0, x: 540, y: 1180, s: 1.25 },
    { at: S_POUR, x: 540, y: 960, s: 1.0 },
    { at: S_OVERFLOW, x: 540, y: 930, s: 0.92 },
    { at: S_CRACK + 2, x: 680, y: 1120, s: 1.2 },
    { at: t(18) - 6, x: 540, y: 960, s: 1.0 },
    { at: S_SHARE + 4, x: 540, y: 960, s: 1.0 },
    { at: S_LINE, x: 540, y: 950, s: 1.02 },
    { at: S_INBOX, x: 540, y: 960, s: 1.0 },
    { at: S_BRAND, x: 540, y: 930, s: 0.98 },
  ]);

  const bigSlots = jarSlots(BIG, BIG_D, "big");
  const spawnBig = (k: number) => (k < 3 ? ([t(1), t(4), t(5)][k] ?? 0) - 26 : S_POUR - 14 + (k - 3) * 0.75);
  const rimY = BIG.bottom - BIG.h + 70;
  const extra = 34;
  const crack: [number, number] = [760, 1150];
  const exit = inOut(lin(f, S_SHARE - 4, S_SHARE + 20)) * -1250;

  const actOne = f < S_SHARE + 22 && (
    <div style={{ position: "absolute", inset: 0, transform: `translateX(${exit}px)` }}>
      <JarBack j={BIG} />
      {bigSlots.map((to, k) => {
        const at = spawnBig(k);
        const from: [number, number] = [540 + (random(`bf${k}`) - 0.5) * 70, -200];
        const p = fall(f, at, from, to);
        return p ? <Marble key={k} x={p.x} y={p.y} d={BIG_D} color={color(`bc${k}`)} seed={k} /> : null;
      })}
      <JarFront j={BIG} f={f} safe={levelY(BIG, BIG_D, SAFE_ROWS_BIG)} safeAt={t(0)} label="ONE DOMAIN" />
      <Crack f={f} at={crackAt} x={crack[0]} y={crack[1]} />
      <Shards f={f} at={crackAt} x={crack[0]} y={crack[1]} floorY={SHELF_Y} />
      {Array.from({ length: extra }).map((_, e) => {
        const at = t(16) - 20 + e * 1.4;
        const dir = e % 2 === 0 ? 1 : -1;
        const from: [number, number] = [540 + (random(`ef${e}`) - 0.5) * 70, -200];
        const rim: [number, number] = [BIG.x + dir * (BIG.w / 2 - 30) + (random(`er${e}`) - 0.5) * 30, rimY - 20];
        const p = spill(f, at, from, rim, dir, SHELF_Y - BIG_D / 2);
        return p ? <Marble key={`e${e}`} x={p.x} y={p.y} d={BIG_D} color={color(`ec${e}`)} seed={e + 300} /> : null;
      })}
      {Array.from({ length: 12 }).map((_, e) => {
        const at = crackAt + 4 + e * 3;
        const p = spill(f, at, [crack[0], crack[1] - 2], crack, 1, SHELF_Y - BIG_D / 2);
        return p ? <Marble key={`l${e}`} x={p.x} y={p.y} d={BIG_D} color={color(`lc${e}`)} seed={e + 500} /> : null;
      })}
      <Sticker f={f} at={t(18)} x={540} y={760} text="SPAM" size={140} />
    </div>
  );

  const enter = (m: number) => (1 - inOut(lin(f, S_SHARE + 6 + m * 4, S_SHARE + 30 + m * 4))) * 1250;
  const actTwo = f >= S_SHARE && (
    <>
      {SMALL.map((j, m) => {
        const dx = enter(m);
        const jj = { ...j, x: j.x + dx };
        const slots = jarSlots(j, SMALL_D, `s${m}`).filter((s) => s[1] > levelY(j, SMALL_D, SAFE_ROWS_SMALL) - SMALL_D * 0.3);
        const glow = f >= t(38) ? clamp((f - t(38) - m * 4) / 10) : 0;
        const flipAt = [t(33), t(34), t(35)][m] ?? t(33);
        return (
          <div key={m}>
            <JarBack j={jj} glow={glow} />
            {slots.map((to, k) => {
              const at = t(22) + 8 + k * 2.2 + m * 1.3;
              const from: [number, number] = [j.x + (random(`sf${m}-${k}`) - 0.5) * 30, -200];
              const p = fall(f, at, from, to);
              return p ? <Marble key={k} x={p.x + dx} y={p.y} d={SMALL_D} color={color(`sc${m}-${k}`)} seed={k + m * 50} /> : null;
            })}
            <JarFront j={jj} f={f} safe={levelY(j, SMALL_D, SAFE_ROWS_SMALL)} safeAt={t(28) + m * 3} safeGlowAt={t(31) + m * 3} label="DOMAIN" labelY={0.2} flipAt={flipAt} flipTo="INBOX" />
            <Sparkles f={f} at={flipAt + 6} x={j.x} y={j.bottom - j.h * 0.62} />
          </div>
        );
      })}
      <SafeTag f={f} at={t(29)} x={540 - 160} y={levelY(SMALL[1] ?? BIG, SMALL_D, SAFE_ROWS_SMALL) - 60} side="right" outAt={S_INBOX} />
      <BrandSign f={f} at={S_BRAND + 6} />
    </>
  );

  return (
    <AbsoluteFill style={{ background: "#EFE4D2", overflow: "hidden" }}>
      <Shake f={f} hits={[{ at: crackAt, amount: 14 }, { at: t(18), amount: 6 }]}>
        <AbsoluteFill style={{ transformOrigin: "0 0", transform: cam }}>
          <Pantry shelves={[SHELF_Y]} />
          {actOne}
          {actTwo}
        </AbsoluteFill>
      </Shake>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 85% 70% at 50% 45%, rgba(0,0,0,0) 55%, rgba(70,45,20,0.3) 100%)", pointerEvents: "none" }} />
      <Caption
        f={f}
        outAt={END_AT}
        items={[
          { at: t(0), text: "MARBLE = COLD EMAIL" },
          { at: t(6), text: "ALL INTO ONE JAR" },
          { at: t(12), text: "ONE DOMAIN" },
          { at: t(16), text: "IT OVERFLOWS", color: RED },
          { at: crackAt, text: "CRACKED", color: RED },
          { at: t(18), text: "SPAM", color: RED },
          { at: t(19), text: "SHARE ACROSS JARS", color: BLUE },
          { at: t(24), text: "SEPARATE DOMAINS", color: BLUE },
          { at: t(26), text: "FILLED SLOWLY", color: BLUE },
          { at: t(28), text: "NEVER PAST SAFE LINE", color: GREEN },
          { at: t(33), text: "EVERY JAR: INBOX", color: GREEN },
          { at: t(39), text: "MAIL INFRA", color: BLUE },
        ]}
      />
      <Sequence from={END_AT}>
        <EndCard reveal="dissolve" top={420} pulseAt={46} origin={[50, 42]} headline={["Fill slowly,", "land in the *inbox.*"]} proof={["Separate domains", "Warm-up", "Safe limits"]} />
      </Sequence>
    </AbsoluteFill>
  );
};

const BrandSign: React.FC<{ f: number; at: number }> = ({ f, at }) => {
  if (f < at) return null;
  const p = backOut(lin(f, at, at + 14));
  const swing = Math.sin((f - at) * 0.16) * 4 * Math.exp(-(f - at) / 30);
  return (
    <div style={{ position: "absolute", left: 240, top: 200 - (1 - p) * 300, width: 600, height: 200, transformOrigin: "50% -80px", transform: `rotate(${swing}deg)`, opacity: clamp(p * 2) }}>
      <div style={{ position: "absolute", left: 120, top: -90, width: 4, height: 100, background: "#6A5A50", transform: "rotate(-12deg)", transformOrigin: "50% 100%" }} />
      <div style={{ position: "absolute", right: 120, top: -90, width: 4, height: 100, background: "#6A5A50", transform: "rotate(12deg)", transformOrigin: "50% 100%" }} />
      <div style={{ position: "absolute", inset: 0, borderRadius: 26, background: "linear-gradient(180deg, #2E78C4 0%, #1F57A8 100%)", boxShadow: "0 20px 40px rgba(20,40,80,0.3), inset 0 4px 0 rgba(255,255,255,0.3)", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "Poppins", fontWeight: 900, fontSize: 96, color: "#FFFFFF", letterSpacing: "0.02em" }}>MAIL INFRA</div>
    </div>
  );
};

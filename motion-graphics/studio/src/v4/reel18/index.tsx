import { AbsoluteFill, Sequence, useCurrentFrame } from "remotion";
import { Grain } from "../../kinetic/stage";
import { C } from "../../lib/brand";
import { clamp, expoOut, inOut, jit, lin, step } from "../craft";
import { EndCard } from "../reel09/endcard";
import { CHECK, ENVELOPE, FLAME, PixelIcon, PixelText } from "../kits/pixel";
import { END_AT, S_ARRIVE, S_AUTH, S_BURN, S_DONE, S_FIX, S_ONE, S_SAFE, S_WARM, t } from "./timing";
import { LCD, PIX, PX, Wall, City, Burn, Paint, Abstract, Phone, Typed, StatusBar, Meter } from "../kits/phone";

const Screen: React.FC<{ f: number }> = ({ f }) => {
  if (f < S_ARRIVE) {
    const blink = Math.floor(f / 8) % 2 === 0;
    return (
      <>
        <StatusBar f={f} bars={3} />
        <div style={{ position: "absolute", left: 0, right: 0, top: 70, display: "flex", justifyContent: "center", opacity: blink || f > t(1) ? 1 : 0.2 }}>
          <PixelIcon rows={ENVELOPE} px={14} on={PIX} />
        </div>
        <Typed f={f} top={190} lines={[{ text: "NEW", at: t(0), size: 10 }, { text: "MESSAGE", at: t(1), size: 10 }]} />
      </>
    );
  }
  if (f < S_ONE) return <Typed f={f} lines={[{ text: "YOUR COLD", at: t(2) }, { text: "EMAILS", at: t(4) }, { text: "NEVER", at: t(5) }, { text: "ARRIVE.", at: t(6) }]} />;
  if (f < S_BURN) return <Typed f={f} lines={[{ text: "ONE DOMAIN", at: t(7) }, { text: "SENDS", at: t(9) }, { text: "EVERYTHING", at: t(10) }]} />;
  if (f < S_FIX)
    return (
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", gap: 24, flexDirection: "row" }}>
        <PixelIcon rows={FLAME} px={11} on={PIX} />
        <PixelText text="BURNS." px={9} on={PIX} />
      </AbsoluteFill>
    );
  if (f < S_WARM)
    return (
      <>
        <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 86, background: PIX, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <PixelText text="MAIL INFRA" px={PX} on={LCD} />
        </div>
        <Typed f={f} top={120} lines={[{ text: "SPREADS IT", at: t(16) }, { text: "ACROSS", at: t(19) }, { text: "SEPARATE", at: t(20) }, { text: "DOMAINS", at: t(21) }]} />
      </>
    );
  if (f < S_AUTH)
    return (
      <>
        <StatusBar f={f} bars={clamp(Math.floor((f - S_WARM) / 6), 0, 4)} />
        <Typed f={f} top={70} lines={[{ text: "WARMS", at: t(22) }, { text: "EVERY", at: t(23) }, { text: "INBOX", at: t(24) }]} />
        <div style={{ position: "absolute", right: 30, top: 120, display: "flex", gap: 10, alignItems: "flex-end" }}>
          {[0, 1, 2, 3, 4].map((i) => (
            <div key={i} style={{ width: 26, height: 40 + i * 34, background: f >= t(22) + i * 4 ? PIX : "rgba(31,51,34,0.15)" }} />
          ))}
        </div>
      </>
    );
  if (f < S_SAFE) {
    const rows = [
      { label: "SPF", at: t(26) },
      { label: "DKIM", at: t(27) },
      { label: "DMARC", at: t(29) },
    ];
    return (
      <>
      <Typed f={f} top={24} lines={[{ text: "SETS:", at: t(25) }]} />
      <div style={{ position: "absolute", left: 28, top: 104, display: "flex", flexDirection: "column", gap: 30 }}>
        {rows.map((r) =>
          f >= r.at - 5 ? (
            <div key={r.label} style={{ display: "flex", alignItems: "center", gap: 14 }}>
              <div style={{ width: 290 }}>
                <PixelText text={r.label} px={9} on={PIX} />
              </div>
              {f >= r.at + 6 && <PixelText text="[OK]" px={7} on={PIX} />}
            </div>
          ) : null,
        )}
      </div>
      </>
    );
  }
  if (f < S_DONE)
    return (
      <>
        <Typed f={f} top={40} lines={[{ text: "KEEPS EACH", at: t(30) }, { text: "UNDER SAFE", at: t(34) }, { text: "LIMITS.", at: t(36) }]} />
        <div style={{ position: "absolute", left: 0, right: 0, top: 36 }}>
          <Meter f={f} at={t(35)} />
        </div>
      </>
    );
  return (
    <>
      <div style={{ position: "absolute", left: 0, right: 0, top: 46, display: "flex", justifyContent: "center", gap: 26, alignItems: "center" }}>
        <PixelIcon rows={ENVELOPE} px={12} on={PIX} />
        {f >= t(38) + 4 && <PixelIcon rows={CHECK} px={10} on={PIX} />}
      </div>
      <Typed f={f} top={190} lines={[{ text: "MESSAGE", at: t(37) }, { text: "DELIVERED.", at: t(38) }]} />
    </>
  );
};

const BG_CUTS = [S_ARRIVE, S_ONE, S_BURN, S_FIX, S_WARM, S_AUTH, S_SAFE, S_DONE];

export const BrickPhone: React.FC = () => {
  const f = useCurrentFrame();
  const sf = step(f, 2);
  const pop = expoOut(lin(f, S_ARRIVE - 8, S_ARRIVE + 4));
  const scale = (0.8 + pop * 0.2) * 0.86;
  const tilt = (1 - pop) * -9;
  const burnShake = f >= S_BURN && f < S_BURN + 10 ? jit(f, "bs", 14, 1) : 0;
  const cut = BG_CUTS.find((c) => f >= c - 1 && f < c + 2);
  const flash = cut !== undefined ? 1 - (f - cut + 1) / 3 : 0;
  const zoom = inOut(lin(f, END_AT - 12, END_AT));
  const textOut = 1 - lin(f, END_AT - 12, END_AT - 6);
  const float = Math.sin(f * 0.06) * 10;
  const bg = f < S_ONE ? <Wall f={f} /> : f < S_BURN ? <City f={f} /> : f < S_FIX ? <Burn f={f} /> : f < S_WARM ? <Paint bg="#E9EEF0" paint="#2FCB5E" marks="#1E9C46" /> : f < S_AUTH ? <Paint bg="#F4E6C8" paint="#F09C48" /> : f < S_SAFE ? <Abstract f={f} /> : f < S_DONE ? <Paint bg={C.navyBottom} paint={C.brandBlue} /> : <Paint bg="#FFF3C2" paint="#FFD700" />;
  return (
    <AbsoluteFill style={{ background: "#111" }}>
      <AbsoluteFill style={{ transform: `rotate(${jit(sf, "bgr", 0.4, 3)}deg) scale(1.04)` }}>{bg}</AbsoluteFill>
      {f < S_ARRIVE + 4 && (
        <div style={{ position: "absolute", left: 540 - 330, top: 330, width: 660, height: 1100, background: "#F2EFE8", transform: `translateY(${pop * 1500}px) rotate(${-6 + pop * 12}deg) scale(${0.9 + pop * 0.2})`, boxShadow: "0 18px 30px rgba(0,0,0,0.35)", backgroundImage: "linear-gradient(120deg, rgba(0,0,0,0.06) 0 2px, transparent 2px 60px), linear-gradient(60deg, rgba(0,0,0,0.05) 0 2px, transparent 2px 80px)" }} />
      )}
      <div style={{ position: "absolute", left: 540 - 360, top: 200 + float * (1 - zoom), transform: `translate(${burnShake}px, ${zoom * 330}px) rotate(${tilt + jit(sf, "ph", 0.3)}deg) scale(${scale * (1 + zoom * 1.9)})`, transformOrigin: "50% 28%" }}>
        <Phone f={f} labelOpacity={textOut}>
          <AbsoluteFill style={{ opacity: textOut }}>
            <Screen f={f} />
          </AbsoluteFill>
        </Phone>
      </div>
      <AbsoluteFill style={{ background: "#fff", opacity: clamp(flash) * 0.5, mixBlendMode: "overlay" }} />
      {f >= END_AT - 2 && (
        <Sequence from={END_AT - 2}>
          <EndCard top={420} reveal="circle" wipeFrames={16} pulseAt={46} origin={[50, 51]} headline={["Message", "*delivered.*"]} proof={["Separate domains", "Warmed inboxes", "SPF, DKIM, DMARC set"]} />
        </Sequence>
      )}
      <Grain opacity={0.08} />
    </AbsoluteFill>
  );
};

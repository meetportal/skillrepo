import { AbsoluteFill, Sequence, random, useCurrentFrame } from "remotion";
import { Grain } from "../../kinetic/stage";
import { C, SANS, SERIF } from "../../lib/brand";
import {  clamp, expoOut, inOut, jit, lin } from "../craft";
import { EndCard } from "../reel09/endcard";
import { END_AT, S_DONE, S_FIX, S_FLOOD, S_SETTINGS, t } from "./timing";
import { PURPLE, TEAL, Win, Button, Cursor, Icons, Popup, Bricks, CRT, Glitch, Chrome, Wizard, FloodWord, DESKTOP_ICONS } from "../kits/retro-os";

const DesktopScreen: React.FC<{ f: number }> = ({ f }) => {
  if (f < S_SETTINGS) {
    const c = inOut(lin(f, t(4), t(7)));
    const down = f >= t(7) - 1 && f < t(7) + 4;
    return (
      <AbsoluteFill style={{ background: PURPLE }}>
        <Icons items={BARE_ICONS} />
        <div style={{ position: "absolute", left: 130, top: 100 }}>
          <Win title="setup.exe" w={640}>
            <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 66, color: "#111", lineHeight: 1.1 }}>Aapka setup?</div>
            <div style={{ fontFamily: SERIF, fontStyle: "italic", fontWeight: 700, fontSize: 52, color: "#5A2AA0", marginTop: 6 }}>kuch aisa dikhta hai</div>
            <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 26 }}>
              <Button label="Check" pressed={down} />
            </div>
          </Win>
        </div>
        <Cursor x={700 - c * 140} y={560 - c * 150} down={down} />
      </AbsoluteFill>
    );
  }
  const errs = f >= t(14) - 2 ? clamp(Math.floor((f - t(14) + 2) / 3) + 1, 0, 12) : 0;
  return (
    <AbsoluteFill style={{ background: PURPLE }}>
      <Icons items={BARE_ICONS} />
      <div style={{ position: "absolute", left: 130, top: 60 }}>
        <Win title="Settings" w={640}>
          {[
            { k: "Domain", v: "Just one", at: S_SETTINGS + 2, bad: true },
            { k: "Warm-up", v: "OFF", at: t(11), bad: true },
            { k: "Status", v: "ERRORS", at: t(14), bad: true },
          ].map((r) => (
            <div key={r.k} style={{ display: "flex", justifyContent: "space-between", fontFamily: SANS, fontWeight: 700, fontSize: 60, color: "#111", lineHeight: 1.4, opacity: f >= r.at - 2 ? 1 : 0 }}>
              <span>{r.k}</span>
              <span style={{ color: r.bad ? "#C21E1E" : "#111", background: "#fff", boxShadow: "inset 3px 3px 0 #6E6E6E", padding: "0 16px" }}>{r.v}</span>
            </div>
          ))}
        </Win>
      </div>
      {Array.from({ length: errs }).map((_, i) => (
        <Popup key={i} i={i} x={40 + ((i * 53) % 260)} y={40 + i * 42} />
      ))}
    </AbsoluteFill>
  );
};

const BARE_ICONS = DESKTOP_ICONS.map((icon) => ({ ...icon, l: "" }));

const FLOOD = [
  { at: t(17), w: "Spam.", sub: "Moved to spam folder" },
  { at: t(18), w: "Blocked.", sub: "Sender blocked" },
  { at: t(19), w: "Bounced.", sub: "Message bounced" },
];

const WIZ = [
  { at: t(26), label: "Alag domains" },
  { at: t(28), label: "Warm inboxes" },
  { at: t(30), label: "SPF, DKIM, DMARC" },
  { at: t(33), label: "Safe limits" },
];

export const RetroDesktop: React.FC = () => {
  const f = useCurrentFrame();
  const orbit = lin(f, 0, S_FLOOD);
  const rotY = -14 + orbit * 8;
  const push = inOut(lin(f, 0, S_FLOOD)) * 0.08;
  const shake = f >= t(14) && f < S_FLOOD ? jit(f, "sh", 4 + (f - t(14)) * 0.15, 1) : 0;
  const flood = f >= S_FLOOD - 2 && f < S_FIX;
  const fixScene = f >= S_FIX && f < S_DONE;
  const doneP = expoOut(lin(f, S_DONE, S_DONE + 12));
  const glitchAmt = (f >= S_FIX - 8 && f < S_FIX + 2) || (f >= S_DONE - 4 && f < S_DONE + 5) || (f >= S_FLOOD - 3 && f < S_FLOOD + 3) ? 0.95 : fixScene ? 0.1 : flood ? 0.3 : 0;
  const rgb = f >= S_FIX - 6 && f < S_FIX + 2 ? jit(f, "rgb", 18, 1) : 0;
  return (
    <AbsoluteFill style={{ background: "#120E16" }}>
      {(f < S_FLOOD + 6 || f >= S_DONE) && (
        <AbsoluteFill>
          <Bricks />
          <div style={{ position: "absolute", left: 540 - 480, top: 260, perspective: 2200, perspectiveOrigin: "50% 40%", transform: `translateX(${shake}px) scale(${f >= S_DONE ? 0.92 + doneP * 0.04 : 1.06 + push})`, transformOrigin: "50% 30%" }}>
            <CRT f={f} rotY={f >= S_DONE ? -12 + (f - S_DONE) * 0.08 : rotY} rotX={-6}>
              {f < S_DONE ? (
                <DesktopScreen f={f} />
              ) : (
                <AbsoluteFill style={{ background: TEAL }}>
                  <Icons items={BARE_ICONS} />
                  <div style={{ position: "absolute", left: 130, top: 150 }}>
                    <Win title="Mail Infra" w={640}>
                      <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
                        <div style={{ width: 64, height: 64, borderRadius: "50%", background: C.success, color: "#fff", fontFamily: SANS, fontWeight: 900, fontSize: 44, lineHeight: "64px", textAlign: "center" }}>✓</div>
                        <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 66, color: "#111" }}>Setup sorted.</div>
                      </div>
                      <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 24 }}>
                        <Button label="OK" pressed={f >= t(36) + 2 && f < t(36) + 14} w={170} />
                      </div>
                    </Win>
                  </div>
                  <Cursor x={620 - inOut(lin(f, S_DONE, t(36) + 4)) * 60} y={520 - inOut(lin(f, S_DONE, t(36) + 4)) * 110} down={f >= t(36) + 2 && f < t(36) + 14} />
                </AbsoluteFill>
              )}
            </CRT>
          </div>
        </AbsoluteFill>
      )}
      {flood && (
        <AbsoluteFill>
          <AbsoluteFill style={{ background: PURPLE }} />
          {Array.from({ length: clamp(Math.floor((f - S_FLOOD + 2) * 1.3), 0, 34) }).map((_, i) => (
            <Popup key={i} i={i} x={(60 + random(`px${i}`) * (960 - 460 - ((i * 37) % 120))) | 0} y={(250 + random(`py${i}`) * 1240) | 0} w={460 + ((i * 37) % 120)} />
          ))}
          <FloodWord f={f} words={FLOOD} />
        </AbsoluteFill>
      )}
      {fixScene && (
        <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 30%, #2A2140 0%, #0C0A12 70%)" }}>
          <Chrome f={f} at={S_FIX} subtitle="sab theek karta hai" subtitleAt={t(22)} />
          <Wizard f={f} items={WIZ} at={S_FIX + 6} endAt={t(34) + 10} />
        </AbsoluteFill>
      )}
      <AbsoluteFill style={{ transform: `translateX(${rgb}px)`, mixBlendMode: "screen", opacity: rgb ? 0.6 : 0, background: "rgba(255,0,80,0.25)" }} />
      <Glitch f={f} amount={glitchAmt} band={(fixScene && f >= S_FIX + 2 && f < S_DONE - 4) || (flood && f >= S_FLOOD + 3)} />
      {f >= END_AT - 2 && (
        <Sequence from={END_AT - 2}>
          <EndCard top={380} reveal="dissolve" pulseAt={46} origin={[50, 33]} headline={["Setup *sorted.*"]} proof={["Alag domains", "Warm inboxes", "SPF, DKIM, DMARC", "Safe limits"]} secondary="Link bio mein hai" />
        </Sequence>
      )}
      <Grain opacity={0.08} />
    </AbsoluteFill>
  );
};

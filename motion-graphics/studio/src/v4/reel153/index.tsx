import { useEffect, useLayoutEffect, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, random, useCurrentFrame } from "remotion";
import { fontsReady } from "../../lib/fonts";
import {
  abs,
  BoardScreen,
  BrandLogo,
  breathe,
  ChannelStrip,
  Chip,
  Clipboard,
  DeskTop,
  DOMAIN,
  Headphones,
  LineLamp,
  MailRow,
  Microphone,
  mixTone,
  OnAirSign,
  PhoneKey,
  Push,
  RadioCaptions,
  RainWindow,
  Rod,
  RS,
  ScreenHeader,
  shakeAt,
  SponsorSheet,
  StatusRow,
  StudioWall,
  Tape,
  TONE,
  VUMeter,
} from "../kits/radio-show-pro";
import { EASE, FONT, Grain, settle, snap, tween, Vignette, Wordmark } from "../kits/premium";
import { BRAND, CALL, CAPTIONS, CTA, DESK, DURATION, FIX, TURN, UPDATE } from "./timing";

const LIN = (t: number) => t;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const hum = (f: number, seed: string, amp: number) => (random(`${seed}${Math.floor(f / 2)}`) - 0.5) * amp + Math.sin(f * 0.37 + seed.length) * amp * 0.5;

const MIC = { d: 400, len: 1440 };

const LampUnit: React.FC<{ tone: string; lit: number; note: string; noteInk: string }> = ({ tone, lit, note, noteInk }) => (
  <div style={{ position: "relative", width: 360, height: 400 }}>
    <div style={abs(0, 0, 360, 400, { borderRadius: 26, background: "linear-gradient(160deg, #3B3F47, #1C1E23 55%, #121317)", boxShadow: "18px 26px 36px rgba(0,0,0,0.6), inset 0 2px 0 rgba(255,255,255,0.14)" })} />
    <div style={abs(100, 26, 160, 160)}>
      <LineLamp d={160} tone={tone} lit={lit} />
    </div>
    <div style={abs(0, 200, 360, 64, { textAlign: "center", fontFamily: FONT.display, fontWeight: 700, fontSize: 50, letterSpacing: "-0.02em", color: "#F2F2F4" })}>Line one</div>
    <div style={abs(24, 278, 312, 96)}>
      <Tape w={312} h={96} lines={[note]} size={60} ink={noteInk} rot={-2} />
    </div>
  </div>
);

const MicScene: React.FC<{ f: number; turn: boolean }> = ({ f, turn }) => {
  const t0 = turn ? TURN.cut : 0;
  const t1 = turn ? FIX.cut : CALL.cut;
  const prog = tween(f, t0, t1, LIN);
  const s = turn ? lerp(1.1, 1.13, prog) : lerp(1.0, 1.035, prog);
  const glow = breathe(f);
  const W = MIC.d * 1.7;
  return (
    <AbsoluteFill style={{ background: RS.wall }}>
      <Push s={s} ox={turn ? 40 : 560} oy={turn ? 760 : 820}>
        <StudioWall id="mw" />
        <div style={abs(640, -30, 520, 1180)}>
          <RainWindow w={520} h={1180} f={f} id="mrain" />
        </div>
        <div style={abs(-30, 150, 470, 200)}>
          <OnAirSign w={470} h={200} glow={glow} />
        </div>
        <div style={abs(-40, 1236, 1160, 740)}>
          <DeskTop w={1160} h={740} />
        </div>
        {[0, 1].map((i) => (
          <div key={i} style={abs(560 + i * 280, 1330, 280, 900)}>
            <ChannelStrip w={280} h={900} level={0.5} label={[["Music"], ["Phone"]][i]!} labelSize={54} led={0.35 + Math.abs(hum(f, `ml${i}`, 0.12))} knobs={[-30 + i * 40, 20 - i * 30]} />
          </div>
        ))}
        <div style={abs(-70, 1300, 600, 470)}>
          <Headphones w={600} />
        </div>
        <Rod x1={760} y1={40} x2={1200} y2={-140} t={46} />
        <Rod x1={780} y1={-10} x2={1200} y2={-190} t={20} tone="chrome" />
        <div style={abs(800 - W / 2, -260, W, MIC.len, { transform: "rotate(8deg)", transformOrigin: `${W / 2}px 0px` })}>
          <Microphone d={MIC.d} len={MIC.len} id="mic" flag={["Late Night", "Inbox"]} />
        </div>
        <div style={abs(40, 790, 360, 400)}>
          <LampUnit tone={turn ? TONE.red : TONE.amber} lit={0.9 + 0.1 * breathe(f, 90)} note="no replies" noteInk={RS.red} />
        </div>
      </Push>
    </AbsoluteFill>
  );
};

const LampPanel: React.FC<{ tone: string; lit: number; sub: string }> = ({ tone, lit, sub }) => (
  <div style={{ position: "relative", width: 1020, height: 280 }}>
    <div style={abs(0, 0, 1020, 280, { borderRadius: 30, background: "linear-gradient(170deg, #40444C, #202227 50%, #15161A)", boxShadow: "20px 30px 44px rgba(0,0,0,0.6), inset 0 2px 0 rgba(255,255,255,0.16)" })} />
    <div style={abs(40, 50, 180, 180)}>
      <LineLamp d={180} tone={tone} lit={lit} />
    </div>
    <div style={abs(250, 62, 420, 70, { fontFamily: FONT.display, fontWeight: 720, fontSize: 64, letterSpacing: "-0.03em", color: "#F4F4F6" })}>Line one</div>
    <div style={abs(252, 140, 440, 60, { fontFamily: FONT.ui, fontWeight: 600, fontSize: 42, color: "rgba(244,244,246,0.7)" })}>{sub}</div>
    <div style={abs(700, 0, 3, 280, { background: "rgba(0,0,0,0.5)", boxShadow: "2px 0 0 rgba(255,255,255,0.06)" })} />
    <div style={abs(740, 78, 120, 120)}>
      <LineLamp d={120} tone={TONE.off} lit={0} />
    </div>
    <div style={abs(876, 104, 140, 70, { fontFamily: FONT.display, fontWeight: 700, fontSize: 44, letterSpacing: "-0.02em", color: "rgba(244,244,246,0.4)", lineHeight: 1 })}>Line two</div>
  </div>
);

const CALLER_ROWS = [
  { initials: "PN", avatar: "#7A5AB5", name: "Priya Nair", sub: "quick question about onboarding" },
  { initials: "DO", avatar: "#2F8A7E", name: "Daniel Okafor", sub: "quick question about onboarding" },
  { initials: "MC", avatar: "#B5642F", name: "Maya Chen", sub: "quick question about onboarding" },
];

const SW = 1020 - 44;

const CallerScene: React.FC<{ f: number; update: boolean }> = ({ f, update }) => {
  const t0 = update ? UPDATE.cut : CALL.cut;
  const t1 = update ? BRAND.cut : DESK.cut;
  const s = lerp(1.0, 1.03, tween(f, t0, t1, LIN));
  const green = update ? tween(f, UPDATE.lamp, UPDATE.lamp + 8, EASE.out) : 0;
  const tone = mixTone(TONE.amber, TONE.green, green);
  const lit = 0.9 + 0.1 * breathe(f, 90);
  const inv = update ? 1 : settle(f, CALL.invoices);
  const gone = update ? 0 : tween(f, CALL.gone, CALL.gone + 16, EASE.inOut);
  const reply = update ? settle(f, UPDATE.reply) : 0;
  const noReply = (i: number) => (update ? 1 : f >= CALL.rows[i]! ? snap(f, CALL.rows[i]!) : 0);
  return (
    <AbsoluteFill style={{ background: RS.wall }}>
      <Push s={s} ox={540} oy={760}>
        <StudioWall id="cw" />
        <div style={abs(-40, 1290, 1160, 700)}>
          <DeskTop w={1160} h={700} />
        </div>
        {[
          ["Hold", TONE.white, 0],
          ["Air", tone, lit],
          ["Drop", TONE.red, 0],
        ].map(([text, t, l], i) => (
          <div key={i} style={abs(30 + i * 350, 1330, 320, 250)}>
            <PhoneKey w={320} h={250} text={text as string} tone={t as string} lit={l as number} />
          </div>
        ))}
        <div style={abs(480, 1620, 640, 500)}>
          <Headphones w={640} />
        </div>
        <div style={abs(30, 236, 1020, 280)}>
          <LampPanel tone={tone} lit={lit} sub={update && green > 0.5 ? "Sam is back" : "Sam, Willowrig"} />
        </div>
        <div style={abs(30, 548, 1020, 650)}>
          <BoardScreen w={1020} h={650}>
            <ScreenHeader w={SW} title={update ? "Sam's inbox" : "Sam's sent mail"} dot={update && green > 0.5 ? RS.green : RS.amber} right={<Chip text={update ? "Update" : "Caller"} tone={update && green > 0.5 ? RS.green : "#8A5A12"} />} />
            <div style={abs(0, 104, SW, 520)}>
              {CALLER_ROWS.map((r, i) => (
                <MailRow key={i} w={SW} h={98} initials={r.initials} avatar={r.avatar} name={r.name} sub={r.sub} chip={<Chip text="No reply" tone="#596273" p={noReply(i)} />} />
              ))}
              <div style={{ opacity: inv, transform: `translateX(${(1 - inv) * 120}px)` }}>
                {[
                  ["Invoice for Kestrel", "from willowrig.co"],
                  ["Invoice for Linden", "from willowrig.co"],
                ].map(([n, sub], i) => (
                  <MailRow key={i} w={SW} h={98} invoice name={n!} sub={sub!} ghost={gone} chip={<Chip text={update ? "Delivered" : gone > 0.5 ? "Missing" : "Sent"} tone={update ? RS.green : gone > 0.5 ? RS.red : "#596273"} />} />
                ))}
              </div>
            </div>
            {update ? (
              <div style={abs(24, 120 + (1 - reply) * 520, SW - 48, 470, { opacity: Math.min(1, reply * 2), borderRadius: 22, background: "linear-gradient(180deg, #1C2A22, #13201A)", border: `4px solid ${RS.green}`, boxShadow: "0 -20px 40px rgba(0,0,0,0.5)" })}>
                <div style={abs(36, 34, 96, 96, { borderRadius: 48, background: "#2F8A7E", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT.ui, fontWeight: 700, fontSize: 40, color: "#FFFFFF" })}>DO</div>
                <div style={abs(156, 30, 560, 60, { fontFamily: FONT.ui, fontWeight: 700, fontSize: 48, color: RS.screenText })}>Daniel Okafor</div>
                <div style={abs(158, 88, 700, 50, { fontFamily: FONT.ui, fontWeight: 500, fontSize: 38, color: RS.screenSoft, whiteSpace: "nowrap" })}>Re: quick question about onboarding</div>
                <div style={abs(SW - 48 - 230, 36, 200, 60, { display: "flex", justifyContent: "flex-end" })}>
                  <Chip text="Replied" tone={RS.green} p={f >= UPDATE.reply + 10 ? snap(f, UPDATE.reply + 10) : 0} />
                </div>
                <div style={abs(36, 176, SW - 120, 240, { fontFamily: FONT.display, fontWeight: 680, fontSize: 84, lineHeight: 1.04, letterSpacing: "-0.04em", color: "#FFFFFF" })}>
                  Yes! Can you walk
                  <br />
                  me through it?
                </div>
              </div>
            ) : null}
          </BoardScreen>
        </div>
      </Push>
    </AbsoluteFill>
  );
};

const STRIP_H = 1840;
const TILT = 1190;

const OUTBOX = [
  { name: "Cold email", sub: "to everyone on the list" },
  { name: "Invoices", sub: "to Kestrel and Linden" },
  { name: "Follow-ups", sub: "to everyone, again" },
];

const SPAMBOX = [
  { invoice: true, name: "Invoice for Kestrel", sub: "from willowrig.co" },
  { invoice: true, name: "Invoice for Linden", sub: "from willowrig.co" },
  { invoice: false, name: "Priya Nair", sub: "quick question about onboarding" },
];

const DeskProblem: React.FC<{ f: number }> = ({ f }) => {
  const tilt = tween(f, DESK.tilt, DESK.tilt + DESK.tiltDur, EASE.inOut);
  const slam = f >= DESK.slam ? Math.min(1.02, snap(f, DESK.slam)) : 0;
  const level = 0.7 + 0.3 * slam;
  const hot = f >= DESK.slam + 3;
  const shake = shakeAt(f, DESK.slam + 3, 9);
  const s = lerp(1.0, 1.025, tween(f, DESK.cut, TURN.cut, LIN));
  const needle = (i: number) => (f < DESK.slam ? 0.3 + hum(f, `vu${i}`, 0.1) : lerp(0.3, 1.03 + hum(f, `vp${i}`, 0.03), tween(f, DESK.slam, DESK.slam + 5, EASE.out)));
  const red = tween(f, DESK.red, DESK.red + 8, EASE.out);
  const tone = mixTone(TONE.amber, TONE.red, red);
  const tape = tween(f, DESK.tape, DESK.tapeEnd, EASE.inOut);
  const spam = f >= DESK.spam;
  const sending = f >= DESK.slam;
  const wash = tween(f, DESK.spam, DESK.spam + 6, EASE.out) * (1 - tween(f, DESK.spam + 8, DESK.spam + 40, EASE.inOut)) * 0.3;
  return (
    <AbsoluteFill style={{ background: RS.wall }}>
      <Push s={s} ox={540} oy={900} x={shake.x} y={shake.y}>
        <div style={abs(0, 0, 1080, 1920, { transform: `translateY(${tilt * TILT}px)` })}>
          <div style={abs(0, -1600, 1080, 1700)}>
            <StudioWall id="dw" h={1700} />
          </div>
          <div style={abs(-20, -1070, 1120, 540, { background: "linear-gradient(180deg, #34373F, #1B1D22 70%, #121317)", borderRadius: 24, boxShadow: "0 24px 40px rgba(0,0,0,0.55), inset 0 2px 0 rgba(255,255,255,0.12)" })} />
          {[0, 1].map((i) => (
            <div key={i} style={abs(30 + i * 520, -1030, 500, 420)}>
              <VUMeter w={500} h={420} level={needle(i)} peak={hot ? 1 : 0} />
            </div>
          ))}
          <div style={abs(30, -510, 1020, 530)}>
            <BoardScreen w={1020} h={530}>
              {spam ? (
                <>
                  <ScreenHeader w={SW} title="Spam" tone="#FF8A80" dot={RS.red} right={<Chip text="Spam folder" tone={RS.red} p={snap(f, DESK.spam)} />} />
                  {SPAMBOX.map((r, i) => {
                    const p = f >= DESK.spam + i * 4 ? settle(f, DESK.spam + i * 4) : 0;
                    return (
                      <div key={i} style={abs(0, 104 + i * 124, SW, 124, { opacity: p, transform: `translateY(${(1 - p) * -50}px)` })}>
                        <MailRow w={SW} h={124} invoice={r.invoice} initials="PN" avatar="#7A5AB5" name={r.name} sub={r.sub} chip={<Chip text="Spam" tone={RS.red} p={p} />} />
                      </div>
                    );
                  })}
                </>
              ) : (
                <>
                  <ScreenHeader w={SW} title="Outbox" dot={sending ? RS.red : RS.amber} right={<Chip text={DOMAIN.main} tone="#34497A" />} />
                  {OUTBOX.map((r, i) => (
                    <div key={i} style={abs(0, 104 + i * 124, SW, 124)}>
                      <MailRow w={SW} h={124} invoice={i === 1} initials="SW" avatar="#34497A" name={r.name} sub={r.sub} chip={<Chip text={sending ? "All at once" : "Queued"} tone={sending ? RS.red : "#596273"} p={sending ? snap(f, DESK.slam + i * 2) : 1} />} />
                    </div>
                  ))}
                </>
              )}
              <div style={abs(0, 0, SW, 486, { background: `rgba(229,55,44,${wash})` })} />
            </BoardScreen>
          </div>
          <div style={abs(330, -590, 420, 110, { borderRadius: 22, background: "linear-gradient(170deg, #40444C, #1B1D22)", boxShadow: "12px 20px 26px rgba(0,0,0,0.55), inset 0 2px 0 rgba(255,255,255,0.14)" })}>
            <div style={abs(26, 16, 78, 78)}>
              <LineLamp d={78} tone={tone} lit={0.9 + 0.1 * breathe(f, 90)} />
            </div>
            <div style={abs(126, 22, 290, 66, { fontFamily: FONT.display, fontWeight: 720, fontSize: 54, letterSpacing: "-0.03em", color: "#F4F4F6" })}>Line one</div>
          </div>
          {[["Cold", "email"], ["Invoices"], ["Hiring"], ["Support"]].map((label, i) => (
            <div key={i} style={abs(i * 270, 80, 270, STRIP_H)}>
              <ChannelStrip w={270} h={STRIP_H} level={level + (slam > 0 ? 0 : hum(i, "lv", 0.04))} label={label} labelSize={label.length > 1 ? 50 : 52} led={hot ? 1 : 0.2 + Math.abs(hum(f, `led${i}`, 0.14))} ledTone={hot ? "red" : "auto"} knobs={[-40 + i * 25, 30 - i * 20]} />
            </div>
          ))}
          <div style={abs(16, 80 + 352, 1048, 92, { clipPath: `inset(-20% ${(1 - tape) * 100}% -20% 0)` })}>
            <Tape w={1048} h={92} lines={["All from willowrig.co"]} size={60} tone={RS.red} ink="#FFFFFF" rot={-0.6} font="display" />
          </div>
        </div>
      </Push>
    </AbsoluteFill>
  );
};

const FIX_LABELS = [["trywillowrig", ".com"], ["getwillowrig", ".io"], ["willowrig", ".email"]];

const DeskFix: React.FC<{ f: number }> = ({ f }) => {
  const pan = f >= FIX.pan ? 1 : 0;
  const s = lerp(1.0, 1.025, tween(f, FIX.cut, UPDATE.cut, LIN));
  const mute = tween(f, FIX.mute, FIX.mute + 4, EASE.out);
  const cover = f >= FIX.cover ? Math.min(1, tween(f, FIX.cover, FIX.cover + 12, EASE.in)) : 0;
  const coverP = tween(f, FIX.safe, FIX.safe + 12, EASE.inOut);
  const mainLevel = lerp(0.7, 0, tween(f, FIX.mute - 6, FIX.mute + 10, EASE.inOut));
  return (
    <AbsoluteFill style={{ background: RS.wall }}>
      <Push s={s} ox={540} oy={900}>
        <div style={abs(0, 0, 1440, 1920, { transform: `translateX(${-pan * 360}px)` })}>
          <div style={abs(-40, -40, 1560, 120, { background: "linear-gradient(180deg, #34373F, #17181C)", boxShadow: "0 14px 24px rgba(0,0,0,0.5)" })} />
          {FIX_LABELS.map((label, i) => {
            const level = 0.63 + FIX.steps.reduce((acc, t) => acc + 0.08 * tween(f, t + i * 3, t + i * 3 + 12, EASE.inOut), 0);
            const warm = f >= FIX.steps[0];
            return (
              <div key={i} style={abs(i * 360, 70, 360, 1900)}>
                <ChannelStrip w={360} h={1900} level={level} label={label} labelSize={54} labelP={tween(f, FIX.labels[i]!, FIX.labels[i]! + 14, LIN)} led={warm ? level * 0.9 + Math.abs(hum(f, `fl${i}`, 0.05)) : 0.04} ledTone="green" knobs={[-50 + i * 30, 10 + i * 15]} cap={RS.green} />
              </div>
            );
          })}
          <div style={abs(1080, 70, 360, 1900)}>
            <ChannelStrip w={360} h={1900} level={mainLevel} label={["willowrig", ".co"]} labelSize={54} mute={mute} led={0} knobs={[0, -20]} cap="#7A7F88" cover={cover} coverLabel={["Hands off"]} coverP={coverP} />
          </div>
          {[0, 1, 2].map((i) => (
            <div key={i} style={abs(i * 360 + 16, 70 + 352, 328, 92, { clipPath: `inset(-20% ${(1 - tween(f, FIX.green + i * 4, FIX.green + i * 4 + 10, EASE.inOut)) * 100}% -20% 0)` })}>
              <Tape w={328} h={92} lines={["Cold email"]} size={54} tone={RS.green} ink="#FFFFFF" rot={i % 2 ? 0.8 : -0.6} font="display" />
            </div>
          ))}
          <div style={abs(1096, 70 + 352, 328, 92, { opacity: tween(f, FIX.mute, FIX.mute + 8, EASE.out) })}>
            <Tape w={328} h={92} lines={["Main domain"]} size={50} tone={RS.amber} ink="#2A1A04" rot={-1} font="display" />
          </div>
        </div>
      </Push>
    </AbsoluteFill>
  );
};

const SponsorScene: React.FC<{ f: number }> = ({ f }) => {
  const s = lerp(1.0, 1.03, tween(f, BRAND.cut, DURATION, LIN));
  const rows = BRAND.rows.map((t) => (f >= t ? snap(f, t) : 0));
  const flip = tween(f, CTA.flip, CTA.flip + 16, EASE.inOut);
  const free = f >= CTA.free ? settle(f, CTA.free) : 0;
  const url = f >= CTA.url ? settle(f, CTA.url) : 0;
  const under = tween(f, CTA.under, CTA.under + 16, EASE.inOut);
  const pay = tween(f, CTA.pay, CTA.payEnd, LIN);
  const W = 400 * 1.7;
  const appear = tween(f, BRAND.cut, BRAND.cut + 10, EASE.out);
  return (
    <AbsoluteFill style={{ background: RS.wall }}>
      <Push s={s} ox={540} oy={760}>
        <StudioWall id="sw" />
        <div style={abs(320, 24, 420, 170)}>
          <OnAirSign w={420} h={170} glow={breathe(f)} />
        </div>
        <div style={abs(-40, 1180, 1160, 800)}>
          <DeskTop w={1160} h={800} />
        </div>
        {FIX_LABELS.concat([["willowrig", ".co"]]).map((label, i) => (
          <div key={i} style={abs(i * 270, 1300, 270, 1200)}>
            <ChannelStrip w={270} h={1200} level={i < 3 ? 0.5 : 0} label={label} labelSize={44} led={i < 3 ? 0.4 + Math.abs(hum(f, `sl${i}`, 0.08)) : 0} ledTone="green" mute={i === 3 ? 1 : 0} cap={i < 3 ? RS.green : "#7A7F88"} knobs={[-30 + i * 20, 20 - i * 10]} />
          </div>
        ))}
        <div style={abs(1000 - W / 2, -620, W, 900, { transform: "rotate(6deg)", transformOrigin: `${W / 2}px 0px` })}>
          <Microphone d={400} len={900} id="smic" />
        </div>
        <div style={abs(60, 250 + (1 - appear) * 60, 960, 1040)}>
          <Clipboard w={960} h={1040}>
            <div style={abs(30, 56, 900, 956)}>
              <SponsorSheet w={900} h={956} tab="Sponsor read">
                <div style={abs(0, 104, 900, 400, { textAlign: "center", fontFamily: FONT.display, fontWeight: 760, fontSize: 214, lineHeight: 0.88, letterSpacing: "-0.06em", color: RS.cardInk, opacity: 0.12 + free * 0.88, transform: `scale(${0.94 + free * 0.06})` })}>
                  Start
                  <br />
                  free
                </div>
                <div style={abs(0, 500, 900, 140, { textAlign: "center", fontFamily: FONT.display, fontWeight: 740, fontSize: 124, letterSpacing: "-0.05em", color: RS.onAir, opacity: 0.12 + url * 0.88 })}>mailinfra.co</div>
                <div style={abs(450 - 360 * under, 648, 720 * under, 12, { background: RS.onAir, borderRadius: 6 })} />
                <div style={abs(0, 696, 900, 200, { textAlign: "center", fontFamily: FONT.serif, fontStyle: "italic", fontSize: 86, lineHeight: 1.04, color: RS.cardInk })}>
                  <div style={{ position: "absolute", inset: 0, opacity: 0.12 }}>
                    You only pay once
                    <br />
                    it&apos;s working.
                  </div>
                  <div style={{ position: "absolute", inset: 0, clipPath: `inset(-10% ${(1 - pay) * 100}% -10% 0)` }}>
                    You only pay once
                    <br />
                    it&apos;s working.
                  </div>
                </div>
              </SponsorSheet>
            </div>
            {flip < 1 ? (
              <div style={abs(30, 56, 900, 956, { perspective: 2400 })}>
                <div style={abs(0, 0, 900, 956, { transformOrigin: "50% 0", transform: `rotateX(${flip * 100}deg)`, opacity: flip > 0.82 ? 0 : 1 })}>
                  <SponsorSheet w={900} h={956} tab="Sponsor read">
                    <div style={abs(0, 120, 900, 90, { textAlign: "center", fontFamily: FONT.serif, fontStyle: "italic", fontSize: 72, color: RS.inkSoft })}>This hour comes to you from</div>
                    <div style={abs(0, 236, 900, 180, { display: "flex", justifyContent: "center", alignItems: "center" })}>
                      <BrandLogo width={700} />
                    </div>
                    <div style={abs(60, 448, 780, 3, { background: "rgba(27,26,24,0.18)" })} />
                    <div style={abs(60, 470, 780, 300)}>
                      <StatusRow w={780} label="Sending domains" state="Healthy" p={rows[0] ?? 0} />
                      <StatusRow w={780} label="Warm-up" state="On" p={rows[1] ?? 0} />
                      <StatusRow w={780} label="Main domain" state="Safe" p={rows[2] ?? 0} />
                    </div>
                    <div style={abs(60, 820, 780, 90, { fontFamily: FONT.hand, fontWeight: 700, fontSize: 60, color: RS.onAir, transform: "rotate(-2deg)" })}>read it warm</div>
                  </SponsorSheet>
                </div>
              </div>
            ) : null}
          </Clipboard>
        </div>
      </Push>
    </AbsoluteFill>
  );
};

export const LateNightInbox: React.FC = () => {
  const f = useCurrentFrame();
  const [ready, setReady] = useState(false);
  const [handle] = useState(() => delayRender("fonts"));
  useEffect(() => {
    fontsReady.then(() => setReady(true));
  }, []);
  useLayoutEffect(() => {
    if (ready) continueRender(handle);
  }, [ready, handle]);
  if (!ready) return <AbsoluteFill style={{ background: RS.wall }} />;

  let scene: React.ReactNode;
  if (f < CALL.cut) scene = <MicScene f={f} turn={false} />;
  else if (f < DESK.cut) scene = <CallerScene f={f} update={false} />;
  else if (f < TURN.cut) scene = <DeskProblem f={f} />;
  else if (f < FIX.cut) scene = <MicScene f={f} turn />;
  else if (f < UPDATE.cut) scene = <DeskFix f={f} />;
  else if (f < BRAND.cut) scene = <CallerScene f={f} update />;
  else scene = <SponsorScene f={f} />;

  return (
    <AbsoluteFill style={{ background: RS.wall }}>
      {scene}
      <Vignette strength={0.34} color="6,7,10" />
      {f >= BRAND.logo ? <Wordmark f={f} at={BRAND.logo} x={70} y={150} width={220} variant="white" /> : null}
      {f < BRAND.cut ? <RadioCaptions f={f} lines={CAPTIONS} y={1200} /> : null}
      <Grain f={f} opacity={0.14} />
    </AbsoluteFill>
  );
};

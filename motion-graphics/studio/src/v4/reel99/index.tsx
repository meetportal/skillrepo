import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import {
  AddressLine,
  Avatar,
  type Cam,
  cameraAt,
  City,
  DeepZoom,
  DZ,
  EnvelopeFlock,
  type Family,
  LAPTOP,
  LogoMark,
  Office,
  PaceDial,
  Pill,
  Preload,
  RooftopSign,
  ScreenGlare,
  Thermometer,
  TypingDots,
  type ViewKey,
} from "../kits/deep-zoom-pro";
import { Captions, EASE, FONT, Grain, P, settle, tween, Vignette, Wordmark } from "../kits/premium";
import { AT, BACK, BRAND, DIVE, FIX, VO_AT, w, WORDS } from "./timing";

const LIFT = 130;
const HERO_DRAW = { x: 507, y: 1060, w: 66, h: 117.3333 };
const HERO = { ...HERO_DRAW, y: HERO_DRAW.y - LIFT };
const MW = { x: LAPTOP.screen.x + (LAPTOP.screen.w - 151.875) / 2, y: 927, w: 151.875, h: 270 };
const CARD = { x: 380, y: 1280, w: 320, h: 568.8889 };
const ROW0 = 380;
const ROW_H = 230;
const EXP = 550;
const HERO_ROW = ROW0 + ROW_H;
const ADDR_X = 200;
const ADDR_SIZE = 28;
const OPEN_DY = 170;
const ADDR_TOP = HERO_ROW + 84 + OPEN_DY;
const W_OLD = 236;
const W_NEW = 296;
const FLIP_ONLY = w(40);
const REPLY_AT = BACK.typed + 7;
const PANEL_AT = FIX.thing + 16;
const RELABEL = FIX.change + 40;
const PILE = [0, 1, 2, 3].map((k) => DIVE.three + 14 + k * 3).concat([0, 1, 2, 3].map((k) => AT.every + k * 6));
const SWITCH = 600;
const P_SWITCH = 700;

const TEAM = [
  { x: 165, y: 800, s: 0.92, seed: "p1", pose: "cheer" as const, look: { skin: "#8D5A3B", hair: "#1E1410", shirt: "#E0A93B", style: "curly" as const } },
  { x: 395, y: 772, s: 0.98, seed: "p2", pose: "fists" as const, look: { skin: "#F1C7A5", hair: "#8A3E24", shirt: "#2F8F86", style: "bun" as const } },
  { x: 690, y: 762, s: 1.0, seed: "p3", pose: "cheer" as const, look: { skin: "#C68B5E", hair: "#2A1C14", shirt: "#E06B57", style: "short" as const } },
  { x: 910, y: 812, s: 0.92, seed: "p4", pose: "clap" as const, look: { skin: "#F3D2B5", hair: "#E6C06A", shirt: "#33457A", style: "bob" as const } },
];

type Row = { name: string; subject: string; snippet: string; letter: string; color: string };

const JUNK: Row[] = [
  { name: "Prize Desk", subject: "You have been selected!!", snippet: "Claim your reward before midnight", letter: "P", color: "#B07AC0" },
  { name: "Crypto Alerts", subject: "URGENT: your wallet is locked", snippet: "Verify now to keep your coins", letter: "C", color: "#D98C3A" },
  { name: "Mega Deals", subject: "Last chance: everything must go", snippet: "Prices this low never come back", letter: "M", color: "#5E9AC9" },
  { name: "Lucky Draw", subject: "Congratulations, winner", snippet: "Tap to claim your prize today", letter: "L", color: "#C9605E" },
  { name: "Account Team", subject: "Action required on your account", snippet: "Confirm your password here", letter: "A", color: "#7A8A9A" },
  { name: "Shop Club", subject: "Members only flash sale", snippet: "Ends tonight, do not miss out", letter: "S", color: "#9AAA5E" },
];

const CLEAN: Row[] = [
  { name: "Maya Chen", subject: "Lunch on Friday?", snippet: "There is a new place near the office", letter: "M", color: "#4E9A8A" },
  { name: "Arjun Mehta", subject: "Design review notes", snippet: "Left a few comments on the draft", letter: "A", color: "#C98A4E" },
  { name: "Calendar", subject: "Standup moved to the afternoon", snippet: "Same room, later slot", letter: "C", color: "#5E7AC9" },
  { name: "Payroll", subject: "Your payslip is ready", snippet: "Open it from your account", letter: "P", color: "#8A6AAE" },
  { name: "Nora Lind", subject: "Quick favour", snippet: "Could you look at this when free?", letter: "N", color: "#C9605E" },
  { name: "Team notes", subject: "Weekly roundup", snippet: "Wins, blockers and next steps", letter: "T", color: "#7A9A5E" },
];

const ListRow: React.FC<{ row: Row; y: number }> = ({ row, y }) => (
  <div style={{ position: "absolute", left: 0, top: y, width: 1080, height: ROW_H, borderBottom: "2px solid #ECE8E1" }}>
    <Avatar letter={row.letter} color={row.color} size={100} style={{ position: "absolute", left: 70, top: 30 }} />
    <div style={{ position: "absolute", left: ADDR_X, top: 30, fontFamily: FONT.ui, fontWeight: 700, fontSize: 42, color: P.ink }}>{row.name}</div>
    <div style={{ position: "absolute", left: ADDR_X, top: 92, fontFamily: FONT.ui, fontWeight: 600, fontSize: 36, color: P.ink }}>{row.subject}</div>
    <div style={{ position: "absolute", left: ADDR_X, top: 146, fontFamily: FONT.ui, fontWeight: 450, fontSize: 30, color: P.inkSoft }}>{row.snippet}</div>
  </div>
);

const Folder: React.FC<{ f: number }> = ({ f }) => {
  const out = f >= P_SWITCH;
  const e = settle(f, DIVE.three) * (1 - tween(f, BACK.pull + 6, BACK.pull + 46, EASE.inOut));
  const rows = out ? CLEAN : JUNK;
  const band = out ? DZ.green : DZ.red;
  const swapped = tween(f, FIX.change + 4, FIX.change + 26, EASE.inOut);
  const heroBg = `rgb(${Math.round(252 + (232 - 252) * swapped)}, ${Math.round(232 + (246 - 232) * swapped)}, ${Math.round(230 + (237 - 230) * swapped)})`;
  const addrTop = 84 + OPEN_DY * e;
  const chipFlip = f < FLIP_ONLY ? 1 - tween(f, FLIP_ONLY - 6, FLIP_ONLY, EASE.in) : tween(f, FLIP_ONLY, FLIP_ONLY + 7, EASE.out);
  const chipOnly = f >= FLIP_ONLY;
  const bannerIn = settle(f, AT.there + 6) * (1 - tween(f, FIX.change + 3, FIX.change + 13, EASE.in));
  const panelIn = settle(f, PANEL_AT);
  const pileOut = tween(f, PANEL_AT - 4, PANEL_AT + 16, EASE.in);
  const warm = tween(f, FIX.warmed, FIX.warmed + 34, EASE.inOut);
  const pace = settle(f, FIX.never) * 0.3 + 0.04;
  const warmDone = f >= FIX.warmed + 10;
  const neverOn = settle(f, FIX.never + 5);
  const warmOn = settle(f, FIX.warmed + 10);
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, background: "#FFFFFF", overflow: "visible" }}>
      <div style={{ position: "absolute", left: -40, top: -40, width: 1160, height: 400, background: band }} />
      <svg width={120} height={100} viewBox="0 0 24 20" style={{ position: "absolute", left: 64, top: 150 }}>
        <path d="M2 4 Q2 2 4 2 H9 L11 4 H20 Q22 4 22 6 V16 Q22 18 20 18 H4 Q2 18 2 16 Z" fill="none" stroke="#FFFFFF" strokeWidth={1.8} strokeLinejoin="round" />
      </svg>
      <div style={{ position: "absolute", left: 210, top: 108, fontFamily: FONT.display, fontWeight: 700, fontSize: 150, letterSpacing: "-0.045em", color: "#FFFFFF", lineHeight: 1 }}>{out ? "Inbox" : "Spam"}</div>
      <div style={{ position: "absolute", left: 214, top: 278, fontFamily: FONT.ui, fontWeight: 560, fontSize: 36, color: "rgba(255,255,255,0.86)" }}>Ruth Silva's mail</div>
      <ListRow row={rows[0]!} y={ROW0} />
      {rows.slice(1).map((r, i) => (
        <ListRow key={r.name} row={r} y={ROW0 + (i + 2) * ROW_H + EXP * e} />
      ))}
      <div style={{ position: "absolute", left: 0, top: HERO_ROW, width: 1080, height: ROW_H + EXP * e, background: heroBg, borderBottom: "2px solid #ECE8E1", overflow: "hidden" }}>
        <div style={{ position: "absolute", left: 0, top: 0, width: 10, height: "100%", background: out ? DZ.green : DZ.red }} />
        <Avatar letter="S" color={P.brand} size={100} style={{ position: "absolute", left: 70, top: 30 }} />
        <div style={{ position: "absolute", left: ADDR_X, top: 28, fontFamily: FONT.ui, fontWeight: 700, fontSize: 42, color: P.ink }}>Sam, Willowrig</div>
        <Pill text={out ? "Inbox" : "Spam"} bg={out ? DZ.green : DZ.red} size={28} style={{ position: "absolute", right: 70, top: 30 }} />
        <div style={{ position: "absolute", left: ADDR_X, top: addrTop - 51, opacity: e, transform: `scaleX(${chipFlip})`, transformOrigin: "left center" }}>
          <Pill text={chipOnly ? "Only for sending" : "Spam"} bg={chipOnly ? DZ.green : DZ.red} size={15} />
        </div>
        <div style={{ position: "absolute", left: ADDR_X, top: addrTop - 17, opacity: e, fontFamily: FONT.ui, fontWeight: 650, fontSize: 10, letterSpacing: "0.14em", color: P.inkSoft }}>FROM</div>
        <div style={{ position: "absolute", left: ADDR_X, top: addrTop }}>
          <AddressLine f={f} user="sam" from="willowrig.co" to="trywillowrig.com" size={ADDR_SIZE} markAt={AT.there + 3} swapAt={FIX.change} note={{ text: "your real domain", at: AT.domain + 4 }} color={P.inkSoft} />
        </div>
        {bannerIn > 0.001 ? (
          <div style={{ position: "absolute", left: 0, top: addrTop + 88, width: 1080, height: 64, background: DZ.red, transform: `scaleY(${bannerIn})`, transformOrigin: "top center", display: "flex", alignItems: "center", opacity: e }}>
            <svg width={22} height={22} viewBox="0 0 24 24" style={{ marginLeft: ADDR_X - 34 }}>
              <path d="M12 3 L22 20 H2 Z" fill="none" stroke="#FFFFFF" strokeWidth={2.4} strokeLinejoin="round" />
              <path d="M12 10 V14 M12 17 V17.2" stroke="#FFFFFF" strokeWidth={2.4} strokeLinecap="round" />
            </svg>
            <div style={{ marginLeft: 12, fontFamily: FONT.ui, fontWeight: 700, fontSize: 20, color: "#FFFFFF" }}>Why is this in spam?</div>
          </div>
        ) : null}
        {pileOut < 1
          ? PILE.map((at, idx) => {
              const arrive = settle(f, at);
              if (arrive < 0.001) return null;
              const above = PILE.reduce((sum, o) => sum + (o > at ? settle(f, o) : 0), 0);
              const order = PILE.filter((o) => o > at && f >= o).length;
              const flipAt = RELABEL + order * 2;
              const flip = f < flipAt ? 1 - tween(f, flipAt - 3, flipAt, EASE.in) : tween(f, flipAt, flipAt + 3, EASE.out);
              const fresh = f >= flipAt;
              return (
                <div key={idx} style={{ position: "absolute", left: ADDR_X - 6 + (idx % 3) * 5, top: addrTop + 190 + above * 34, width: 236, height: 46, background: "#FFFFFF", borderRadius: 6, boxShadow: "2px 4px 8px rgba(60,20,20,0.18)", transform: `translate(${(1 - arrive) * 700}px, ${pileOut * 600}px) rotate(${(idx % 2 ? 1 : -1) * 1.4}deg) scaleY(${flip})`, opacity: e * (1 - pileOut), display: "flex", alignItems: "center", gap: 10, paddingLeft: 12 }}>
                  <svg width={26} height={18} viewBox="0 0 26 18">
                    <rect x={1} y={1} width={24} height={16} rx={2} fill="#FFF" stroke="#B8B0A6" strokeWidth={1.4} />
                    <path d="M2 2 L13 10 L24 2" fill="none" stroke="#B8B0A6" strokeWidth={1.4} />
                  </svg>
                  <div style={{ fontFamily: FONT.ui, fontWeight: 600, fontSize: fresh ? 15 : 16, color: P.ink }}>{fresh ? "sam@trywillowrig.com" : "sam@willowrig.co"}</div>
                  {fresh ? (
                    <div style={{ marginLeft: "auto", marginRight: 10, width: 11, height: 11, borderRadius: 11, background: DZ.green, flexShrink: 0 }} />
                  ) : (
                    <div style={{ marginLeft: "auto", marginRight: 10, fontFamily: FONT.ui, fontWeight: 800, fontSize: 11, color: DZ.red, border: `1.6px solid ${DZ.red}`, borderRadius: 4, padding: "2px 5px", transform: "rotate(-6deg)" }}>SPAM</div>
                  )}
                </div>
              );
            })
          : null}
        {panelIn > 0.001 ? (
          <div style={{ position: "absolute", left: ADDR_X + W_NEW / 2 - 147, top: addrTop + 62, width: 294, height: 270, background: "#FFFFFF", borderRadius: 14, boxShadow: "3px 6px 14px rgba(20,60,40,0.16), 0 1px 2px rgba(0,0,0,0.08)", opacity: Math.max(0, Math.min(1, (e - 0.45) / 0.4)) * Math.min(1, panelIn * 1.5), transform: `translateY(${(1 - panelIn) * 40}px)` }}>
            <div style={{ position: "absolute", left: 14, top: 13 }}>
              <LogoMark width={84} />
            </div>
            <div style={{ position: "absolute", right: 14, top: 14, fontFamily: FONT.ui, fontWeight: 600, fontSize: 12, color: P.inkSoft }}>Sending domain</div>
            <div style={{ position: "absolute", left: 0, top: 42, width: 294, height: 1.5, background: "#ECE8E1" }} />
            <div style={{ position: "absolute", left: 147, top: 54, width: 1.5, height: 200, background: "#ECE8E1" }} />
            <div style={{ position: "absolute", left: 14, top: 52, fontFamily: FONT.ui, fontWeight: 700, fontSize: 14, color: P.ink }}>Warm-up</div>
            <div style={{ position: "absolute", left: 14, top: 74, transform: `scale(${0.8 + 0.2 * (warmDone ? warmOn : 1)})`, transformOrigin: "left center" }}>
              <Pill text={warmDone ? "Warmed up" : "Warming"} bg={warmDone ? "#F0702E" : "#F2E6D4"} fg={warmDone ? "#FFFFFF" : "#9A6A2A"} size={12} />
            </div>
            <div style={{ position: "absolute", left: 40, top: 104 }}>
              <Thermometer fill={0.16 + 0.72 * warm} w={66} h={150} />
            </div>
            <div style={{ position: "absolute", left: 160, top: 52, fontFamily: FONT.ui, fontWeight: 700, fontSize: 14, color: P.ink }}>Pace</div>
            <div style={{ position: "absolute", left: 160, top: 74, opacity: Math.min(1, neverOn * 1.4), transform: `scale(${0.8 + 0.2 * neverOn})`, transformOrigin: "left center" }}>
              <Pill text="Never rushed" bg={DZ.green} size={12} />
            </div>
            <div style={{ position: "absolute", left: 166, top: 140 }}>
              <PaceDial value={pace + Math.sin(f / 7) * 0.006} r={56} />
            </div>
            <div style={{ position: "absolute", left: 160, top: 212, width: 124, display: "flex", justifyContent: "space-between", fontFamily: FONT.ui, fontWeight: 600, fontSize: 11, color: P.inkSoft }}>
              <span>slow</span>
              <span>rushed</span>
            </div>
          </div>
        ) : null}
        <div style={{ position: "absolute", left: ADDR_X, top: 124 + EXP * e, opacity: Math.max(0, Math.min(1, (0.35 - e) / 0.35)), fontFamily: FONT.ui, fontWeight: 600, fontSize: 36, color: P.ink }}>quick question about onboarding</div>
        <div style={{ position: "absolute", left: ADDR_X, top: 172 + EXP * e, opacity: Math.max(0, Math.min(1, (0.35 - e) / 0.35)), fontFamily: FONT.ui, fontWeight: 450, fontSize: 30, color: P.inkSoft }}>Hi Ruth, saw your team is hiring and...</div>
      </div>
    </div>
  );
};

const MiniCard: React.FC<{ x: number; y: number; title: string; color: string; rows: string[]; empty?: string }> = ({ x, y, title, color, rows, empty }) => (
  <div style={{ position: "absolute", left: x, top: y, width: 280, height: 498, borderRadius: 26, background: "#FFFFFF", overflow: "hidden", boxShadow: "4px 8px 18px rgba(40,30,20,0.12)" }}>
    <div style={{ height: 110, background: color, display: "flex", alignItems: "flex-end", padding: "0 22px 16px", fontFamily: FONT.display, fontWeight: 700, fontSize: 46, letterSpacing: "-0.04em", color: "#FFFFFF" }}>{title}</div>
    {empty ? (
      <div style={{ padding: "60px 22px", textAlign: "center", fontFamily: FONT.ui, fontWeight: 600, fontSize: 26, color: P.inkSoft }}>
        <svg width={70} height={70} viewBox="0 0 24 24" style={{ display: "block", margin: "0 auto 14px" }}>
          <circle cx={12} cy={12} r={10} fill={DZ.green} />
          <path d="M7 12.5 L10.5 16 L17 9" fill="none" stroke="#FFF" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        {empty}
      </div>
    ) : (
      rows.map((r) => (
        <div key={r} style={{ display: "flex", alignItems: "center", gap: 12, padding: "18px 18px", borderBottom: "2px solid #F0ECE6" }}>
          <div style={{ width: 40, height: 40, borderRadius: 40, background: "#D9D2C6" }} />
          <div style={{ fontFamily: FONT.ui, fontWeight: 600, fontSize: 22, color: P.ink }}>{r}</div>
        </div>
      ))
    )}
  </div>
);

const Tray: React.FC = () => (
  <svg width={300} height={190} viewBox="0 0 300 190">
    <ellipse cx={160} cy={176} rx={120} ry={10} fill="rgba(40,30,20,0.1)" />
    <path d="M30 90 L80 20 H220 L270 90 V160 Q270 172 258 172 H42 Q30 172 30 160 Z" fill="#F1ECE4" stroke="#C9C1B4" strokeWidth={5} strokeLinejoin="round" />
    <path d="M30 90 H100 Q110 120 150 120 Q190 120 200 90 H270" fill="none" stroke="#C9C1B4" strokeWidth={5} strokeLinejoin="round" />
  </svg>
);

const Mail: React.FC<{ f: number }> = ({ f }) => {
  const out = f >= SWITCH;
  const reply = settle(f, REPLY_AT);
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, background: "#F4F1EB", overflow: "hidden" }}>
      <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 100, background: "#E6E0D5", display: "flex", alignItems: "center" }}>
        <svg width={44} height={34} viewBox="0 0 24 18" style={{ marginLeft: 40 }}>
          <rect x={1} y={1} width={22} height={16} rx={2.5} fill="none" stroke={P.ink} strokeWidth={1.8} />
          <path d="M2 2.5 L12 10 L22 2.5" fill="none" stroke={P.ink} strokeWidth={1.8} />
        </svg>
        <div style={{ marginLeft: 18, fontFamily: FONT.ui, fontWeight: 650, fontSize: 36, color: P.ink }}>Mail</div>
        <div style={{ marginLeft: "auto", marginRight: 40, width: 380, height: 54, borderRadius: 27, background: "#D8D1C4", display: "flex", alignItems: "center", paddingLeft: 24, fontFamily: FONT.ui, fontSize: 28, color: P.inkSoft }}>Search</div>
      </div>
      <div style={{ position: "absolute", left: 64, top: 150, fontFamily: FONT.display, fontWeight: 700, fontSize: 124, letterSpacing: "-0.045em", color: P.ink, lineHeight: 1 }}>Replies</div>
      <div style={{ position: "absolute", left: 68, top: 296, display: "flex", alignItems: "center", gap: 14, fontFamily: FONT.ui, fontWeight: 560, fontSize: 34, color: P.inkSoft }}>
        {out ? <div style={{ width: 18, height: 18, borderRadius: 18, background: DZ.green }} /> : null}
        {out ? "Sending from trywillowrig.com" : "sam@willowrig.co"}
      </div>
      <div style={{ position: "absolute", left: 48, top: 380, width: 984, height: 750, background: "#FFFFFF", borderRadius: 40, boxShadow: "4px 10px 24px rgba(40,30,20,0.1)" }}>
        {!out ? (
          <>
            <div style={{ position: "absolute", left: 342, top: 70 }}>
              <Tray />
            </div>
            <div style={{ position: "absolute", left: 0, right: 0, top: 300, textAlign: "center", fontFamily: FONT.display, fontWeight: 700, fontSize: 86, letterSpacing: "-0.045em", color: P.ink }}>No replies yet</div>
            <div style={{ position: "absolute", left: 0, right: 0, top: 412, textAlign: "center", fontFamily: FONT.ui, fontWeight: 500, fontSize: 38, color: P.inkSoft }}>Sent all week. Nothing back.</div>
            <div style={{ position: "absolute", left: 60, right: 60, top: 540, height: 130, borderRadius: 28, background: "#F6F3EE", display: "flex", alignItems: "center", padding: "0 30px" }}>
              {["R", "M", "A"].map((l, i) => (
                <Avatar key={l} letter={l} color={["#6E8BB8", "#4E9A8A", "#C98A4E"][i]!} size={76} style={{ marginLeft: i ? -20 : 0, border: "4px solid #F6F3EE" }} />
              ))}
              <div style={{ marginLeft: 22, fontFamily: FONT.ui, fontWeight: 600, fontSize: 34, color: P.ink }}>Ruth, Maya, Arjun</div>
              <Pill text="No reply" bg="#E3DED5" fg={P.inkSoft} size={28} style={{ marginLeft: "auto" }} />
            </div>
          </>
        ) : (
          <>
            <Avatar letter="RS" color={DZ.green} size={100} style={{ position: "absolute", left: 52, top: 50 }} />
            <div style={{ position: "absolute", left: 176, top: 52, fontFamily: FONT.ui, fontWeight: 700, fontSize: 46, color: P.ink }}>Ruth Silva</div>
            <div style={{ position: "absolute", left: 176, top: 112, fontFamily: FONT.ui, fontWeight: 500, fontSize: 32, color: P.inkSoft }}>Re: quick question about onboarding</div>
            {f < REPLY_AT + 4 ? (
              <div style={{ position: "absolute", left: 52, top: 214, opacity: 1 - tween(f, REPLY_AT, REPLY_AT + 4) }}>
                <div style={{ width: 200, height: 110, borderRadius: 55, background: "#ECE7DF", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <TypingDots f={f} size={24} />
                </div>
                <div style={{ marginTop: 22, fontFamily: FONT.ui, fontWeight: 600, fontSize: 36, color: P.inkSoft }}>Ruth Silva is typing...</div>
              </div>
            ) : null}
            {f >= REPLY_AT ? (
              <div style={{ position: "absolute", left: 52, top: 206, width: 860, padding: "34px 40px", borderRadius: "16px 44px 44px 44px", background: "#E2F3E8", border: "3px solid #BFE5CD", fontFamily: FONT.ui, fontWeight: 560, fontSize: 48, lineHeight: 1.24, color: P.ink, opacity: Math.min(1, reply * 1.5), transform: `translateY(${(1 - reply) * 30}px) scale(${0.94 + 0.06 * reply})`, transformOrigin: "left top" }}>
                Good timing, actually. We were just looking at this. Call Tuesday?
              </div>
            ) : null}
            {f >= REPLY_AT ? (
              <div style={{ position: "absolute", left: 52, top: 560, display: "flex", alignItems: "center", gap: 18, opacity: tween(f, REPLY_AT + 8, REPLY_AT + 16) }}>
                <Pill text="Replied" bg={DZ.green} size={30} />
                <div style={{ fontFamily: FONT.ui, fontWeight: 560, fontSize: 32, color: P.inkSoft }}>just now</div>
              </div>
            ) : null}
          </>
        )}
      </div>
      <div style={{ position: "absolute", left: 64, top: 1180, fontFamily: FONT.ui, fontWeight: 650, fontSize: 36, color: P.inkSoft }}>Where it landed</div>
      <MiniCard x={60} y={1316} title={out ? "Spam" : "Inbox"} color={out ? "#9A8E86" : "#3C3C46"} rows={["Payroll", "Team notes", "Calendar", "Nora Lind"]} empty={out ? "Nothing here" : undefined} />
      <MiniCard x={740} y={1316} title="Updates" color="#5E6E8A" rows={["Order shipped", "Weekly digest", "New login", "Receipts"]} />
      <div style={{ position: "absolute", left: CARD.x - 9, top: CARD.y - 9, width: CARD.w + 18, height: CARD.h + 18, borderRadius: 36, background: out ? DZ.green : DZ.red, boxShadow: "6px 12px 26px rgba(40,20,20,0.22)" }} />
    </div>
  );
};

const Desktop: React.FC<{ night: number }> = ({ night }) => {
  const s = LAPTOP.screen;
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, pointerEvents: "none" }}>
      <div style={{ position: "absolute", left: s.x + 12, top: s.y + 46, width: 130, height: 170, borderRadius: 5, background: "#FFFFFF", boxShadow: "2px 3px 6px rgba(0,0,0,0.25)", overflow: "hidden" }}>
        <div style={{ height: 12, background: "#E6E0D5" }} />
        {[0, 1, 2, 3, 4].map((k) => (
          <div key={k} style={{ display: "flex", alignItems: "center", gap: 6, padding: "6px 8px", borderBottom: "1px solid #EEE" }}>
            <div style={{ width: 14, height: 10, borderRadius: 2, border: "1.4px solid #B8B0A6" }} />
            <div style={{ flex: 1, height: 5, borderRadius: 3, background: "#DDD6CC" }} />
            <div style={{ width: 8, height: 8, borderRadius: 8, background: DZ.green }} />
          </div>
        ))}
      </div>
      <div style={{ position: "absolute", left: s.x + s.w - 142, top: s.y + 30, width: 130, height: 150, borderRadius: 5, background: night > 0.5 ? "#FFFFFF" : "#FFF8EE", boxShadow: "2px 3px 6px rgba(0,0,0,0.25)", overflow: "hidden" }}>
        <div style={{ height: 12, background: "#E6E0D5" }} />
        {(night > 0.5 ? ["#E2F3E8", "#E2F3E8", "#F2EDE4"] : ["#F2EDE4", "#FCE7C8", "#F2EDE4"]).map((c, k) => (
          <div key={k} style={{ margin: `8px ${k % 2 ? 8 : 26}px 0 ${k % 2 ? 26 : 8}px`, height: 26, borderRadius: 10, background: c }} />
        ))}
      </div>
      <div style={{ position: "absolute", left: MW.x + 3, top: MW.y + 5, width: MW.w, height: MW.h, borderRadius: 6, background: "rgba(0,0,0,0.3)" }} />
      <div style={{ position: "absolute", left: s.x + s.w / 2 - 90, top: s.y + s.h - 13, width: 180, height: 10, borderRadius: 5, background: "rgba(255,255,255,0.35)" }} />
    </div>
  );
};

export const Closer: React.FC = () => {
  const f = useCurrentFrame();
  const night = f >= SWITCH ? 1 : 0;

  const fams: Family[] = [
    {
      render: () => (
        <City
          f={f}
          night={night}
          hero={HERO_DRAW}
          lift={LIFT}
          sign={
            <RooftopSign
              f={f}
              night={night}
              x={398}
              y={772}
              w={284}
              h={140}
              coatAt={1044}
              oldText="WILLOWRIG"
              lines={[
                { text: "Start free", size: 46, color: DZ.cream, at: 1066, dur: 18, top: 16 },
                { text: "mailinfra.co", size: 33, color: DZ.gold, at: 1086, dur: 20, top: 70, weight: 700 },
                { text: "Pay once it works.", size: 21, color: DZ.cream, at: BRAND.pay + 2, dur: 22, top: 111, weight: 640, tracking: "-0.02em" },
              ]}
            />
          }
        />
      ),
    },
    {
      win: { x: HERO.x, y: HERO.y, a: HERO.w / 1080 },
      aperture: { x: HERO.x - 1, y: HERO.y - 1, w: HERO.w + 2, h: HERO.h + 2 },
      render: () => <Office f={f} night={night} team={TEAM} energy={night ? 1 : 0.85} poster="Launch week" screen={<Desktop night={night} />} />,
      over: ({ scale }) => {
        const fade = 1 - Math.max(0, Math.min(1, (HERO.h * scale - 600) / 500));
        return (
          <>
            <ScreenGlare x={HERO.x} y={HERO.y} w={HERO.w} h={HERO.h} opacity={fade * 0.9} />
            {f < 170 ? <EnvelopeFlock f={f} x={HERO.x + HERO.w / 2} y={HERO.y + HERO.h * 0.55} from={4} to={150} every={6} seed="out" size={11} speed={1.5} angle={[-165, -15]} grow={1.6} life={84} alpha={1 - Math.max(0, Math.min(1, (HERO.h * scale - 800) / 700))} /> : null}
          </>
        );
      },
    },
    {
      win: { x: MW.x, y: MW.y, a: MW.w / 1080 },
      aperture: { x: MW.x, y: MW.y, w: MW.w, h: MW.h, r: 6 },
      render: () => <Mail f={f} />,
      over: ({ scale }) => {
        const fade = 1 - Math.max(0, Math.min(1, (LAPTOP.screen.h * scale - 800) / 700));
        return (
          <>
            <ScreenGlare x={LAPTOP.screen.x} y={LAPTOP.screen.y} w={LAPTOP.screen.w} h={LAPTOP.screen.h} opacity={fade * 0.7} />
            {f < 175 ? <EnvelopeFlock f={f} x={540} y={1010} from={2} to={160} every={9} seed="in" size={30} speed={9} angle={[-120, -60]} grow={2.0} life={56} alpha={1 - Math.max(0, Math.min(1, (LAPTOP.screen.h * scale - 1000) / 700))} /> : null}
          </>
        );
      },
    },
    {
      win: { x: CARD.x, y: CARD.y, a: CARD.w / 1080 },
      aperture: { x: CARD.x, y: CARD.y, w: CARD.w, h: CARD.h, r: 28 },
      render: () => <Folder f={f} />,
    },
  ];

  const thereY = ADDR_TOP + (960 - 540) / 4.1;
  const swapY = ADDR_TOP + (960 - 540) / 3.4;
  const keys: ViewKey[] = [
    { at: 0, fam: 0, x: 540, y: 960, s: 1 },
    { at: 66, fam: 0, x: 540, y: 1040 - LIFT, s: 1.45 },
    { at: 128, fam: 1, x: 540, y: 880, s: 0.6 },
    { at: 158, fam: 1, x: 540, y: 886, s: 0.635 },
    { at: 198, fam: 2, x: 540, y: 960, s: 1 },
    { at: 244, fam: 2, x: 540, y: 972, s: 1.04 },
    { at: 284, fam: 3, x: 540, y: 960, s: 1 },
    { at: 334, fam: 3, x: 540, y: 968, s: 1.035 },
    { at: 378, fam: 3, x: ADDR_X + W_OLD / 2, y: thereY, s: 4.1 },
    { at: 585, fam: 3, x: ADDR_X + W_OLD / 2 + 2, y: thereY - 4, s: 4.28 },
    { at: 640, fam: 3, x: ADDR_X + W_NEW / 2, y: swapY, s: 3.4 },
    { at: 796, fam: 3, x: ADDR_X + W_NEW / 2, y: swapY - 2, s: 3.5 },
    { at: 848, fam: 3, x: 540, y: 960, s: 1 },
    { at: 898, fam: 3, x: 540, y: 960, s: 0.965 },
    { at: 930, fam: 2, x: 540, y: 960, s: 1 },
    { at: 992, fam: 2, x: 540, y: 962, s: 0.965 },
    { at: 1030, fam: 1, x: 540, y: 960, s: 0.98 },
    { at: 1092, fam: 0, x: 540, y: 960 - LIFT, s: 3.3 },
    { at: 1248, fam: 0, x: 540, y: 955 - LIFT, s: 3.12 },
  ];
  const cam: Cam = cameraAt(f, fams, keys);

  const hideCaptions = (f >= PANEL_AT + 6 && f < BACK.pull) || f >= 1066;
  return (
    <AbsoluteFill style={{ background: "#1A1626", overflow: "hidden" }}>
      <Preload srcs={[...[0, 1, 2, 3, 4, 5].map((k) => `r6/grain-${k}.png`), "logos/mailinfra-logo-color.svg", "logos/mailinfra-logo-white.svg"]} />
      <DeepZoom f={f} fams={fams} cam={cam} />
      {!hideCaptions && <Captions f={f} words={WORDS} voAt={VO_AT} y={1205} size={54} color="#FFFFFF" dim="rgba(255,255,255,0.42)" panel="rgba(14,12,20,0.86)" />}
      {f >= BRAND.name && <Wordmark f={f} at={BRAND.name} x={70} y={150} width={230} variant="white" />}
      <Vignette strength={0.26} />
      <Grain f={f} opacity={0.12} />
    </AbsoluteFill>
  );
};


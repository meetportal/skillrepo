import { AbsoluteFill, Sequence, useCurrentFrame } from "remotion";
import { SANS, SERIF } from "../../lib/brand";
import { DrawIcon, IconName } from "../../lib/icons";
import { Logo } from "../../lib/logo";
import { Grain } from "../../kinetic/stage";
import { ramp } from "../kits/replica";
import { EndCard } from "../reel09/endcard";
import { END_AT, S_MOST, S_OLD, S_OTHER, S_RIGHT, S_SAFE, S_SMART, S_SPREAD, S_WARM, t } from "./timing";

const NAVY = "rgba(14,21,37,0.9)";
const ORANGE = "#F59A3B";
const BLUE = "#4A8EDB";
const GREEN = "#2FC48D";
const RED = "#E5484D";
const CREAM = "#F4F2E8";
const INK = "#141828";
const MUTED = "rgba(255,255,255,0.55)";

const BAR = { x: 60, y: 1080, w: 960, h: 170 };
const CARD = { x: 60, y: 1280, w: 960, h: 360 };

const fadeIn = (f: number, at: number, d = 5) => ramp(f, at, at + d, 0, 1, "easyEase");

const Pop: React.FC<{ f: number; at: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ f, at, style, children }) => {
  const k = fadeIn(f, at, 5);
  return <div style={{ position: "absolute", opacity: k, transform: `scale(${0.94 + 0.06 * ramp(f, at, at + 6, 0, 1, "cubicOut")})`, ...style }}>{children}</div>;
};

const Backdrop: React.FC<{ f: number }> = ({ f }) => {
  const blobs = [
    { x: 260, y: 520, r: 420, c: "rgba(217,164,65,0.30)", dx: 40 },
    { x: 820, y: 360, r: 360, c: "rgba(244,228,190,0.16)", dx: -30 },
    { x: 700, y: 900, r: 460, c: "rgba(120,92,60,0.35)", dx: 25 },
    { x: 180, y: 1500, r: 380, c: "rgba(74,142,219,0.14)", dx: -20 },
    { x: 900, y: 1700, r: 340, c: "rgba(217,164,65,0.16)", dx: 30 },
  ];
  return (
    <AbsoluteFill style={{ background: "linear-gradient(180deg, #2A2119 0%, #1A1712 45%, #10131C 100%)" }}>
      {blobs.map((b, i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: b.x - b.r + Math.sin(f / 90 + i) * b.dx,
            top: b.y - b.r + Math.cos(f / 110 + i) * b.dx * 0.6,
            width: b.r * 2,
            height: b.r * 2,
            borderRadius: "50%",
            background: `radial-gradient(circle, ${b.c} 0%, rgba(0,0,0,0) 70%)`,
          }}
        />
      ))}
    </AbsoluteFill>
  );
};

const HEROES: Array<{ from: number; icon: IconName; color: string }> = [
  { from: S_OLD, icon: "mail", color: "#F4F2E8" },
  { from: S_MOST, icon: "flame", color: RED },
  { from: S_OTHER, icon: "trendUp", color: BLUE },
  { from: S_RIGHT, icon: "check", color: GREEN },
  { from: S_WARM, icon: "thermo", color: ORANGE },
  { from: S_SPREAD, icon: "globe", color: BLUE },
  { from: S_SAFE, icon: "shield", color: GREEN },
  { from: S_SMART, icon: "inbox", color: BLUE },
];

const Hero: React.FC<{ f: number }> = ({ f }) => (
  <>
    {HEROES.map((h, i) => {
      const to = HEROES[i + 1]?.from ?? END_AT;
      if (f < h.from - 2 || f > to + 8) return null;
      const out = ramp(f, to, to + 8, 0, 1, "cubicIn");
      const inn = ramp(f, h.from + 2, h.from + 14, 0, 1, "cubicOut");
      const s = (0.86 + 0.14 * inn) * (1 + 0.04 * out);
      return (
        <div key={i} style={{ position: "absolute", left: 540 - 230, top: 640 - 230, width: 460, height: 460, opacity: inn * (1 - out), transform: `scale(${s}) translateY(${Math.sin(f / 40) * 6}px)` }}>
          <div style={{ position: "absolute", inset: 0, borderRadius: "50%", background: `radial-gradient(circle, ${h.color}33 0%, rgba(0,0,0,0) 68%)` }} />
          <div style={{ position: "absolute", left: 80, top: 80, width: 300, height: 300, borderRadius: "50%", background: NAVY, border: "2px solid rgba(255,255,255,0.08)", boxShadow: "0 30px 60px rgba(0,0,0,0.35)", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <DrawIcon name={h.icon} at={h.from + 2} size={150} color={h.color} stroke={1.8} />
          </div>
        </div>
      );
    })}
  </>
);

type Page = { from: number; words: number[]; accent?: number[] };
const SCRIPT = ["Still", "sending", "every", "email", "from", "one", "domain?", "Most", "teams", "do,", "and", "the", "domain", "burns", "before", "replies", "start.", "But", "that's", "not", "the", "only", "option.", "With", "the", "right", "provider,", "like", "Mail", "Infra,", "you", "warm", "up", "first,", "spread", "sending", "across", "domains", "and", "stay", "inside", "safe", "limits.", "Switch", "to", "a", "smarter", "setup."];
const range = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const PAGES: Page[] = [
  { from: 0, words: range(0, 6), accent: [5, 6] },
  { from: 7, words: range(7, 9) },
  { from: 10, words: range(10, 16), accent: [13] },
  { from: 17, words: range(17, 22), accent: [21, 22] },
  { from: 23, words: range(23, 29), accent: [25, 28, 29] },
  { from: 30, words: range(30, 33), accent: [33] },
  { from: 34, words: range(34, 37), accent: [37] },
  { from: 38, words: range(38, 42), accent: [41, 42] },
  { from: 43, words: range(43, 47), accent: [46, 47] },
];

const Captions: React.FC<{ f: number }> = ({ f }) => {
  const barIn = fadeIn(f, 2, 7);
  const barOut = ramp(f, END_AT - 10, END_AT - 4, 0, 1, "cubicIn");
  const page: Page = [...PAGES].reverse().find((p) => f >= t(p.from) - 3) ?? PAGES[0]!;
  const active = page.words.filter((i) => f >= t(i) - 3).pop() ?? page.words[0];
  return (
    <div style={{ position: "absolute", left: BAR.x, top: BAR.y, width: BAR.w, height: BAR.h, borderRadius: 26, background: NAVY, border: "1px solid rgba(255,255,255,0.06)", boxShadow: "0 24px 50px rgba(0,0,0,0.35)", opacity: barIn * (1 - barOut), display: "flex", alignItems: "center", justifyContent: "center", padding: "0 44px" }}>
      <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", alignItems: "baseline", rowGap: 6, columnGap: 16, lineHeight: 1.15 }}>
        {page.words.map((i) => {
          const at = t(i) - 3;
          const k = ramp(f, at, at + 4, 0, 1, "cubicOut");
          const accent = page.accent?.includes(i);
          const under = i === active ? ramp(f, at, at + 4, 0, 1, "cubicOut") : 0;
          return (
            <span key={i} style={{ position: "relative", display: "inline-block", opacity: f < at ? 0 : 0.35 + 0.65 * k, transform: `translateX(${(1 - k) * 14}px)`, fontFamily: accent ? SERIF : SANS, fontStyle: accent ? "italic" : "normal", fontWeight: accent ? 600 : 700, fontSize: accent ? 56 : 52, color: accent ? ORANGE : "#FFFFFF" }}>
              {SCRIPT[i]}
              <span style={{ position: "absolute", left: 0, right: 0, bottom: -6, height: 5, borderRadius: 3, background: accent ? ORANGE : BLUE, transformOrigin: "left", transform: `scaleX(${accent ? k : under})`, opacity: accent ? 0.9 : under }} />
            </span>
          );
        })}
      </div>
    </div>
  );
};

const Label: React.FC<{ text: string; dark?: boolean }> = ({ text, dark }) => (
  <div style={{ position: "absolute", left: 40, top: 34, display: "flex", alignItems: "center", gap: 14, fontFamily: SANS, fontWeight: 600, fontSize: 28, letterSpacing: 5, color: dark ? "#C76A12" : ORANGE }}>
    <div style={{ width: 12, height: 12, borderRadius: 6, background: dark ? "#C76A12" : ORANGE }} />
    {text}
  </div>
);

const Scene: React.FC<{ f: number; from: number; to: number; children: React.ReactNode }> = ({ f, from, to, children }) => {
  if (f < from || f > to + 4) return null;
  const k = fadeIn(f, from, 5) * (1 - ramp(f, to - 4, to, 0, 1, "easyEase"));
  return <div style={{ position: "absolute", inset: 0, opacity: k, transform: `translateY(${(1 - fadeIn(f, from, 6)) * 10}px)` }}>{children}</div>;
};

const Row: React.FC<{ k: string; v: string; y: number }> = ({ k, v, y }) => (
  <div style={{ position: "absolute", left: 30, right: 30, top: y, display: "flex", justifyContent: "space-between", fontFamily: SANS, fontSize: 30, color: "#5B6170" }}>
    <span>{k}</span>
    <span style={{ fontWeight: 700, color: INK }}>{v}</span>
  </div>
);

const OldWay: React.FC<{ f: number }> = ({ f }) => (
  <>
    <Label text="THE OLD WAY" />
    <Pop f={f} at={12} style={{ left: 40, top: 96, width: 600, height: 230, borderRadius: 18, background: CREAM }}>
      <div style={{ position: "absolute", left: 30, top: 18, fontFamily: SANS, fontSize: 20, letterSpacing: 4, color: "#8A8F9C" }}>SETUP</div>
      <div style={{ position: "absolute", left: 30, top: 42, fontFamily: SANS, fontWeight: 700, fontSize: 40, color: INK }}>yourbrand.com</div>
      <Pop f={f} at={t(1)} style={{ left: 0, right: 0, top: 0, bottom: 0 }}><Row k="Sending" v="everything" y={110} /></Pop>
      <Pop f={f} at={t(3)} style={{ left: 0, right: 0, top: 0, bottom: 0 }}><Row k="Inboxes" v="all of them" y={156} /></Pop>
    </Pop>
    <Pop f={f} at={t(5)} style={{ left: 560, top: 120, transform: `rotate(-9deg) scale(${1.25 - 0.25 * ramp(f, t(5), t(5) + 6, 0, 1, "cubicOut")})` }}>
      <div style={{ border: `4px solid ${ORANGE}`, borderRadius: 12, padding: "8px 20px", fontFamily: SANS, fontWeight: 800, fontSize: 44, letterSpacing: 3, color: ORANGE, background: "rgba(245,154,59,0.08)" }}>ONE DOMAIN</div>
    </Pop>
  </>
);

const Chip: React.FC<{ top: string; main: string; color: string }> = ({ top, main, color }) => (
  <div style={{ border: `2px solid ${color}`, borderRadius: 16, padding: "12px 24px", background: `${color}22`, fontFamily: SANS }}>
    <div style={{ fontSize: 20, letterSpacing: 4, color: `${color}CC` }}>{top}</div>
    <div style={{ fontSize: 44, fontWeight: 700, color }}>{main}</div>
  </div>
);

const MostTeams: React.FC<{ f: number }> = ({ f }) => {
  const burn = ramp(f, t(13), t(13) + 16, 0, 1, "cubicInOut");
  return (
    <>
      <Label text="HOW MOST TEAMS DO IT" />
      <Pop f={f} at={t(8)} style={{ left: 40, top: 100 }}><Chip top="DAY ONE" main="Send it all" color={RED} /></Pop>
      <div style={{ position: "absolute", left: 360, top: 160, width: 260, borderTop: "3px dashed rgba(255,255,255,0.25)", opacity: fadeIn(f, t(8) + 4) }} />
      <div style={{ position: "absolute", left: 360, top: 158, width: 260 * burn, height: 6, borderRadius: 3, background: RED }} />
      <Pop f={f} at={t(13) + 12} style={{ left: 630, top: 100 }}><Chip top="SOON" main="Spam" color={RED} /></Pop>
      <Pop f={f} at={t(14)} style={{ left: 0, right: 0, top: 262, textAlign: "center", fontFamily: SANS, fontSize: 40, color: "rgba(255,255,255,0.85)" }}>
        Reputation gone <span style={{ fontFamily: SERIF, fontStyle: "italic", color: ORANGE }}>before</span> the first reply
      </Pop>
    </>
  );
};

const Option: React.FC<{ top: string; lines: string[]; good?: boolean }> = ({ top, lines, good }) => (
  <div style={{ width: 420, height: 210, borderRadius: 18, padding: "20px 26px", background: good ? "rgba(47,196,141,0.12)" : "rgba(255,255,255,0.04)", border: `2px solid ${good ? GREEN : "rgba(255,255,255,0.08)"}`, fontFamily: SANS }}>
    <div style={{ fontSize: 20, letterSpacing: 4, color: good ? GREEN : MUTED }}>{top}</div>
    {lines.map((l) => (
      <div key={l} style={{ fontSize: 44, fontWeight: 700, lineHeight: 1.2, color: good ? "#FFFFFF" : "rgba(255,255,255,0.45)" }}>{l}</div>
    ))}
  </div>
);

const Another: React.FC<{ f: number }> = ({ f }) => (
  <>
    <Label text="THERE'S ANOTHER WAY" />
    <Pop f={f} at={t(18)} style={{ left: 40, top: 100 }}><Option top="OPTION A" lines={["One domain", "for it all"]} /></Pop>
    <Pop f={f} at={t(21)} style={{ left: 500, top: 100 }}><Option top="OPTION B" lines={["Spread", "the load"]} good /></Pop>
    <Pop f={f} at={t(22)} style={{ left: 846, top: 120, width: 52, height: 52, borderRadius: 26, background: GREEN, display: "flex", alignItems: "center", justifyContent: "center" }}>
      <DrawIcon name="check" at={t(22)} size={34} color="#FFFFFF" stroke={3} pop={false} draw={8} />
    </Pop>
  </>
);

const Provider: React.FC<{ f: number; at: number; y: number; name: string; best?: boolean }> = ({ f, at, y, name, best }) => (
  <Pop f={f} at={at} style={{ left: 40, right: 40, top: y, height: 64, borderRadius: 14, background: best ? "rgba(47,196,141,0.14)" : "rgba(255,255,255,0.04)", border: `2px solid ${best ? GREEN : "rgba(255,255,255,0.07)"}`, display: "flex", alignItems: "center", padding: "0 20px", gap: 18, fontFamily: SANS }}>
    <div style={{ width: 30, height: 30, borderRadius: 8, background: best ? BLUE : "rgba(255,255,255,0.1)", display: "flex", alignItems: "center", justifyContent: "center" }}>
      {best && <DrawIcon name="mail" at={at} size={20} color="#FFFFFF" stroke={2.4} pop={false} draw={6} />}
    </div>
    <div style={{ fontSize: 40, fontWeight: best ? 700 : 500, color: best ? "#FFFFFF" : "rgba(255,255,255,0.5)", flex: 1 }}>{name}</div>
    {best && <div style={{ background: GREEN, color: INK, borderRadius: 10, padding: "4px 14px", fontSize: 22, fontWeight: 700, letterSpacing: 2, opacity: fadeIn(f, at + 6) }}>THE RIGHT ONE</div>}
  </Pop>
);

const Right: React.FC<{ f: number }> = ({ f }) => (
  <>
    <Label text="THE RIGHT PROVIDER" />
    <Provider f={f} at={t(24)} y={96} name="Provider A" />
    <Provider f={f} at={t(25)} y={178} name="Provider B" />
    <Provider f={f} at={t(28)} y={260} name="Mail Infra" best />
  </>
);

const Padlock: React.FC<{ open: number; color: string }> = ({ open, color }) => (
  <svg width={150} height={200} viewBox="0 0 150 200">
    <g transform={`translate(${open * 34} ${-open * 26})`}>
      <path d="M38 96 V62 a37 37 0 0 1 74 0 V96" fill="none" stroke="#FFFFFF" strokeWidth={16} strokeLinecap="round" />
    </g>
    <rect x={14} y={92} width={122} height={100} rx={20} fill={color} />
    <circle cx={75} cy={132} r={12} fill={INK} />
    <rect x={70} y={134} width={10} height={26} rx={4} fill={INK} />
  </svg>
);

const Warm: React.FC<{ f: number }> = ({ f }) => {
  const done = ramp(f, t(33), t(33) + 10, 0, 1, "cubicOut");
  const color = done > 0.5 ? GREEN : ORANGE;
  return (
    <>
      <Label text="WARM UP FIRST" />
      <Pop f={f} at={S_WARM + 2} style={{ left: 50, top: 110 }}><Padlock open={done} color={color} /></Pop>
      <Pop f={f} at={t(31)} style={{ left: 240, top: 120, width: 680, fontFamily: SANS }}>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 34, color: "rgba(255,255,255,0.7)" }}>
          <span>Your domains</span>
          <span style={{ fontWeight: 800, letterSpacing: 2, color }}>{done > 0.5 ? "WARMED" : "WARMING"}</span>
        </div>
        <div style={{ marginTop: 16, height: 40, borderRadius: 20, overflow: "hidden", background: "rgba(255,255,255,0.08)" }}>
          <div style={{ width: `${40 + 60 * ramp(f, t(31), t(33) + 8, 0, 1, "cubicInOut")}%`, height: "100%", borderRadius: 20, background: done > 0.5 ? GREEN : `repeating-linear-gradient(-45deg, ${ORANGE} 0 18px, #F7B06A 18px 36px)`, backgroundPositionX: f * 2 }} />
        </div>
      </Pop>
      <Pop f={f} at={t(33) + 6} style={{ left: 240, top: 250, fontFamily: SERIF, fontStyle: "italic", fontSize: 48, color: GREEN }}>ready to send</Pop>
    </>
  );
};

const Spread: React.FC<{ f: number }> = ({ f }) => {
  const domains = [{ name: "Domain A", c: BLUE, at: t(34) }, { name: "Domain B", c: ORANGE, at: t(35) }, { name: "Domain C", c: GREEN, at: t(36) }];
  return (
    <>
      <Label text="SPREAD THE LOAD" />
      {domains.map((d, i) => (
        <Pop key={d.name} f={f} at={d.at} style={{ left: 40, top: 96 + i * 80, width: 360, height: 64, borderRadius: 14, background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)", display: "flex", alignItems: "center", gap: 16, padding: "0 20px", fontFamily: SANS, fontSize: 38, fontWeight: 600, color: "#FFFFFF" }}>
          <div style={{ width: 16, height: 16, borderRadius: 8, background: d.c }} />
          {d.name}
        </Pop>
      ))}
      <div style={{ position: "absolute", left: 430, top: 216, width: 150 * ramp(f, t(35), t(35) + 10, 0, 1, "cubicOut"), height: 4, background: "rgba(255,255,255,0.35)" }} />
      {[0, 1, 2, 3, 4].map((i) => {
        const h = 150 * ramp(f, t(35) + 6 + i * 3, t(35) + 16 + i * 3, 0, 1, "backOut");
        return <div key={i} style={{ position: "absolute", left: 620 + i * 62, top: 300 - h, width: 44, height: h, borderRadius: 8, background: [BLUE, ORANGE, GREEN, BLUE, ORANGE][i] }} />;
      })}
      <Pop f={f} at={t(36)} style={{ left: 600, top: 96, fontFamily: SANS, fontSize: 24, letterSpacing: 4, color: MUTED }}>EVEN LOAD</Pop>
    </>
  );
};

const Safe: React.FC<{ f: number }> = ({ f }) => {
  const pull = ramp(f, t(39), t(39) + 14, 0, 1, "cubicOut");
  return (
    <>
      <Label text="STAY INSIDE SAFE LIMITS" />
      <div style={{ position: "absolute", left: 40, top: 205, width: 180 * (1 - pull * 0.4), borderTop: "4px dashed rgba(255,255,255,0.22)" }} />
      <div style={{ position: "absolute", left: 440 + 120 * pull * 0.4, top: 205, width: 180 * (1 - pull * 0.4), borderTop: "4px dashed rgba(255,255,255,0.22)" }} />
      <Pop f={f} at={t(39)} style={{ left: 235, top: 110, width: 190, height: 190, borderRadius: 95, background: `radial-gradient(circle at 35% 30%, #6BE3B5, ${GREEN})`, boxShadow: "0 0 50px rgba(47,196,141,0.45)", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <DrawIcon name="shield" at={t(39) + 2} size={110} color={INK} stroke={2.2} pop={false} draw={12} />
      </Pop>
      <Pop f={f} at={t(41)} style={{ right: 50, top: 130, textAlign: "right", fontFamily: SANS }}>
        <div style={{ fontSize: 36, color: "rgba(255,255,255,0.65)" }}>every day,</div>
        <div style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: 58, color: GREEN }}>within limits</div>
      </Pop>
    </>
  );
};

const Smart: React.FC<{ f: number }> = ({ f }) => {
  const chips = [{ text: "Separate domains", c: BLUE, at: t(46) }, { text: "Warm-up", c: GREEN, at: t(46) + 6 }, { text: "Safe limits", c: ORANGE, at: t(47) }];
  return (
    <>
      <Label text="A SMARTER SETUP" dark />
      <Pop f={f} at={t(44)} style={{ left: 0, right: 0, top: 96, display: "flex", justifyContent: "center" }}>
        <Logo variant="color" width={470} />
      </Pop>
      <div style={{ position: "absolute", left: 0, right: 0, top: 250, display: "flex", justifyContent: "center", gap: 16 }}>
        {chips.map((c) => (
          <div key={c.text} style={{ opacity: fadeIn(f, c.at), transform: `translateY(${(1 - fadeIn(f, c.at, 6)) * 12}px)`, background: c.c, color: "#FFFFFF", borderRadius: 30, padding: "10px 24px", fontFamily: SANS, fontWeight: 700, fontSize: 32 }}>{c.text}</div>
        ))}
      </div>
    </>
  );
};

const Card: React.FC<{ f: number }> = ({ f }) => {
  const k = fadeIn(f, 4, 7);
  const light = fadeIn(f, S_SMART, 8);
  const out = ramp(f, END_AT - 10, END_AT - 4, 0, 1, "cubicIn");
  const scenes: Array<[number, number, React.FC<{ f: number }>]> = [
    [S_OLD, S_MOST, OldWay],
    [S_MOST, S_OTHER, MostTeams],
    [S_OTHER, S_RIGHT, Another],
    [S_RIGHT, S_WARM, Right],
    [S_WARM, S_SPREAD, Warm],
    [S_SPREAD, S_SAFE, Spread],
    [S_SAFE, S_SMART, Safe],
    [S_SMART, END_AT, Smart],
  ];
  return (
    <div style={{ position: "absolute", left: CARD.x, top: CARD.y, width: CARD.w, height: CARD.h, borderRadius: 28, overflow: "hidden", opacity: k * (1 - out), boxShadow: "0 30px 60px rgba(0,0,0,0.4)" }}>
      <div style={{ position: "absolute", inset: 0, background: NAVY, border: "1px solid rgba(255,255,255,0.06)", borderRadius: 28 }} />
      <div style={{ position: "absolute", inset: 0, background: CREAM, opacity: light }} />
      {scenes.map(([from, to, S], i) => (
        <Scene key={i} f={f} from={from} to={to}>
          <S f={f} />
        </Scene>
      ))}
    </div>
  );
};

const Wipe: React.FC<{ f: number }> = ({ f }) => {
  const a = END_AT - 10;
  if (f < a || f > END_AT + 14) return null;
  const blue = ramp(f, a, a + 12, -1400, 2400, "cubicInOut");
  const orange = ramp(f, a + 3, a + 15, -1400, 2400, "cubicInOut");
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <div style={{ position: "absolute", left: blue, top: -400, width: 520, height: 2800, background: BLUE, transform: "rotate(22deg)" }} />
      <div style={{ position: "absolute", left: orange - 300, top: -400, width: 260, height: 2800, background: ORANGE, transform: "rotate(22deg)" }} />
    </AbsoluteFill>
  );
};

export const Replicate: React.FC = () => {
  const f = useCurrentFrame();
  const out = ramp(f, END_AT - 10, END_AT - 4, 0, 1, "cubicIn");
  return (
    <AbsoluteFill style={{ background: "#10131C" }}>
      <Backdrop f={f} />
      <div style={{ position: "absolute", inset: 0, opacity: 1 - out }}>
        <div style={{ position: "absolute", right: 70, top: 120, opacity: fadeIn(f, 0, 8) * 0.92 }}>
          <Logo variant="white" width={230} />
        </div>
        <Hero f={f} />
      </div>
      <Captions f={f} />
      <Card f={f} />
      {f >= END_AT - 4 && (
        <Sequence from={END_AT - 4}>
          <EndCard reveal="dissolve" top={420} pulseAt={46} origin={[50, 42]} headline={["A smarter way", "to *send.*"]} proof={["Separate domains", "Warm-up", "Safe limits"]} />
        </Sequence>
      )}
      <Wipe f={f} />
      <Grain opacity={0.04} />
    </AbsoluteFill>
  );
};

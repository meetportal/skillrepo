import type { ReactNode } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import {
  BedCaptions,
  BottomControls,
  Cable,
  CARD_W,
  CARD_X,
  camAt,
  camCss,
  type CamKey,
  ChaiCup,
  Chip,
  DomainsWidget,
  Dust,
  Grade,
  GroupPile,
  INK,
  InvoiceWidget,
  LightOver,
  LockClock,
  LockGlyph,
  lookAt,
  type LookName,
  NOTE_H,
  NoteCard,
  NoteStack,
  OfferWidget,
  Phone,
  Preload,
  RedSpill,
  RepliesWidget,
  type StackItem,
  StatusBar,
  Table,
  Touch,
  Wallpaper,
  WarmupWidget,
} from "../kits/bedside-phone-pro";
import { EASE, FONT, Grain, keys, settle, tween, Vignette } from "../kits/premium";
import { BRAND, CAPTIONS, CTA, DAWN, FLIP, FLOOD, HOOK, NIGHT, REPLY, SETUP } from "./timing";

const TOP = 700;
const PILE = 1540;
const HOOK_Y = 960;
const NAMES = ["Priya Nair", "Daniel Okafor", "Maya Chen", "Arjun Mehta", "Nora Lind"];

const LIGHT: { at: number; dur: number; to: LookName }[] = [
  { at: -99, dur: 1, to: "dawn" },
  { at: FLIP.lapse, dur: 14, to: "predawn" },
  { at: FLIP.lapse + 14, dur: 12, to: "night" },
  { at: FLIP.lapse + 26, dur: 14, to: "dusk" },
  { at: FLIP.lapse + 40, dur: 16, to: "noon" },
  { at: DAWN.lapse, dur: 10, to: "dusk" },
  { at: DAWN.lapse + 10, dur: 10, to: "night" },
  { at: DAWN.lapse + 20, dur: 8, to: "predawn" },
  { at: DAWN.lapse + 28, dur: 16, to: "dawn" },
];

const CAMS: CamKey[] = [
  { at: 0, dur: 1, s: 1.1, x: 540, y: 1030 },
  { at: 1, dur: 60, s: 1.14, x: 540, y: 1060 },
  { at: HOOK.phone, dur: 40, s: 1.2, x: 540, y: 1120 },
  { at: HOOK.open, dur: 30, s: 1.18, x: 540, y: 1150 },
  { at: NIGHT.company - 6, dur: 40, s: 1.21, x: 540, y: 1150 },
  { at: FLOOD.start, dur: 40, s: 1.18, x: 540, y: 1170 },
  { at: FLOOD.fail1 - 2, dur: 26, s: 1.2, x: 540, y: 1160 },
  { at: FLOOD.fail2 - 2, dur: 22, s: 1.22, x: 540, y: 1155 },
  { at: FLOOD.client - 2, dur: 28, s: 1.21, x: 540, y: 1160 },
  { at: FLOOD.zero - 2, dur: 28, s: 1.19, x: 540, y: 1165 },
  { at: FLOOD.spill - 4, dur: 36, s: 0.9, x: 540, y: 960 },
  { at: FLIP.down + 18, dur: 50, s: 0.86, x: 585, y: 950 },
  { at: FLIP.up - 4, dur: 30, s: 0.98, x: 540, y: 935 },
  { at: SETUP.domains - 4, dur: 36, s: 1.03, x: 540, y: 958 },
  { at: SETUP.warm - 4, dur: 36, s: 1.045, x: 540, y: 952 },
  { at: SETUP.main - 4, dur: 36, s: 1.06, x: 540, y: 945 },
  { at: DAWN.sleep, dur: 40, s: 0.9, x: 560, y: 960 },
  { at: DAWN.wake - 4, dur: 40, s: 1.18, x: 540, y: 1160 },
  { at: REPLY.one - 2, dur: 30, s: 1.2, x: 540, y: 1160 },
  { at: REPLY.kab - 4, dur: 34, s: 1.22, x: 540, y: 1150 },
  { at: BRAND.yeh, dur: 28, s: 1.19, x: 540, y: 1160 },
  { at: CTA.grow - 2, dur: 40, s: 1.1, x: 540, y: 745 },
  { at: CTA.kare, dur: 100, s: 1.13, x: 540, y: 738 },
];

const At: React.FC<{ y: number; x?: number; children: ReactNode; opacity?: number; scale?: number; z?: number }> = ({ y, x = CARD_X, children, opacity = 1, scale = 1, z }) => (
  <div style={{ position: "absolute", left: x, top: y, opacity, transform: `scale(${scale})`, transformOrigin: "50% 0", zIndex: z }}>{children}</div>
);

const bounce = (id: string, at: number, name: string): StackItem => ({
  id,
  at,
  h: NOTE_H.row,
  drop: 70,
  node: <NoteCard kind="bounce" tone="red" title="Delivery failed" body={`to ${name}`} />,
});

const heroFail = (id: string, at: number, name: string): StackItem => ({
  id,
  at,
  h: NOTE_H.hero,
  drop: 120,
  node: <NoteCard hero kind="bounce" tone="red" app={name} title="Delivery failed" titleSize={92} body="from willowrig.co" bodySize={66} />,
});

const Highlight: React.FC<{ f: number; at: number; children: ReactNode }> = ({ f, at, children }) => {
  const p = tween(f, at, at + 12, EASE.inOut);
  return (
    <span style={{ position: "relative", display: "inline-block" }}>
      <span style={{ position: "absolute", left: -6, right: -6, top: "12%", bottom: "4%", borderRadius: 10, background: INK.amber, transform: `scaleX(${p})`, transformOrigin: "0 50%", opacity: 0.9 }} />
      <span style={{ position: "relative" }}>{children}</span>
    </span>
  );
};

const campaignItem = (f: number): StackItem => {
  const grow = settle(f, NIGHT.domain);
  const h = 370 + 100 * grow;
  return {
    id: "campaign",
    at: NIGHT.card,
    h,
    drop: 120,
    node: (
      <NoteCard
        hero
        h={h}
        kind="mail"
        app="Mail"
        meta="kal raat"
        title="Campaign sent to all"
        titleSize={62}
        bodySize={72}
        body={
          <span>
            sam@<Highlight f={f} at={NIGHT.company}>willowrig.co</Highlight>
          </span>
        }
        extra={
          f >= NIGHT.domain - 1 ? (
            <div style={{ marginTop: 18, transform: `scale(${0.6 + 0.4 * grow})`, transformOrigin: "0 50%", opacity: Math.min(1, (f - NIGHT.domain + 2) / 3) }}>
              <Chip text="company domain" color={INK.amber} textColor={INK.ink} size={54} />
            </div>
          ) : null
        }
      />
    ),
  };
};

const HookPile: React.FC<{ f: number }> = ({ f }) => {
  if (f >= HOOK.open + 12) return null;
  const out = tween(f, HOOK.open, HOOK.open + 11, EASE.in);
  const press = f >= HOOK.tap && f < HOOK.tap + 6 ? 0.985 : 1;
  return (
    <At y={HOOK_Y + out * 1300} opacity={1 - out * 0.6} scale={press}>
      <GroupPile layers={4} tone="red" h={NOTE_H.hero}>
        <NoteCard hero kind="bounce" tone="red" app="Mail" title="Delivery failed" titleSize={92} body="from willowrig.co" bodySize={66} />
      </GroupPile>
    </At>
  );
};

const RAIN = Array.from({ length: 7 }, (_, k) => bounce(`rain${k}`, FLOOD.spill - 2 + k * 3, NAMES[(k + 2) % NAMES.length]!));

const MorningOne: React.FC<{ f: number }> = ({ f }) => {
  const red = keys(f, [
    [0, 0.4],
    [HOOK.open, 0.4],
    [NIGHT.card + 10, 0],
    [FLOOD.start, 0],
    [FLOOD.start + 60, 0.18],
    [FLOOD.fail1, 0.34],
    [FLOOD.fail2, 0.48],
    [FLOOD.client, 0.52],
    [FLOOD.zero, 0.58],
    [FLOOD.glow, 1],
  ]);
  const glow = tween(f, FLOOD.spill, FLOOD.glow + 10, EASE.inOut);
  const pulse = 0.95 + 0.05 * Math.sin(f / 10);
  const items: StackItem[] = [
    campaignItem(f),
    ...[0, 1, 2, 3, 4, 5, 6, 7].map((k) => bounce(`c${k}`, FLOOD.start + Math.round(k * 10 - k * k * 0.35), NAMES[k % NAMES.length]!)),
    heroFail("fail1", FLOOD.fail1, "Daniel Okafor"),
    heroFail("fail2", FLOOD.fail2, "Maya Chen"),
    {
      id: "client",
      at: FLOOD.client,
      h: 470,
      drop: 120,
      node: <NoteCard hero h={470} kind="chat" app="Chat · client" title="Arjun Mehta" titleSize={64} body="Invoice mila hi nahi?" bodySize={92} />,
    },
    { id: "zero", at: FLOOD.zero, h: 310, drop: 100, node: <RepliesWidget f={f} at={FLOOD.zero} zeroAt={FLOOD.none} /> },
    ...RAIN,
  ];
  const pileAt = keys(f, [
    [FLOOD.spill - 4, PILE],
    [FLOOD.glow + 14, 2300],
  ], EASE.in);
  const squeeze = keys(f, [
    [FLOOD.spill - 4, 0.1],
    [FLOOD.glow + 6, 1],
  ]);
  const top = keys(f, [
    [FLOOD.start, 1060],
    [FLOOD.start + 30, TOP],
  ], EASE.inOut);
  return (
    <>
      <Wallpaper f={f} red={red} calm={0} setup={0} />
      <StatusBar battery={0.34} />
      <LockGlyph />
      <LockClock time="7:00" date="Monday" />
      <HookPile f={f} />
      {f >= NIGHT.card - 2 && glow < 0.97 ? <NoteStack f={f} items={items} top={top} pileAt={pileAt} squeeze={squeeze} maxPile={f > FLOOD.spill ? 4 : 3.2} /> : null}
      <BottomControls />
      <Touch f={f} at={HOOK.tap} x={CARD_X + CARD_W * 0.55} y={HOOK_Y + 170} />
      {glow > 0.01 ? <AbsoluteFill style={{ opacity: glow * pulse, background: "radial-gradient(ellipse 80% 60% at 50% 58%, rgb(255,92,72) 0%, rgb(226,40,46) 45%, rgb(130,10,22) 100%)", zIndex: 700 }} /> : null}
    </>
  );
};

const SetupPage: React.FC<{ f: number }> = ({ f }) => {
  const enter = (k: number) => settle(f, SETUP.page + k * 4);
  const widgets = [
    { y: 400, node: <DomainsWidget f={f} rows={[{ name: "trywillowrig.com", at: SETUP.rowA }, { name: "getwillowrig.io", at: SETUP.rowB }]} chipAt={SETUP.alag} /> },
    { y: 822, node: <WarmupWidget f={f} from={SETUP.week} to={SETUP.weekEnd} dotsAt={SETUP.roz} dotsTo={SETUP.mails + 8} /> },
    { y: 1258, node: <InvoiceWidget f={f} at={SETUP.main} checkAt={SETUP.sirf} /> },
  ];
  const scroll = keys(f, [
    [SETUP.domains - 4, 0],
    [SETUP.domains + 22, 60],
    [SETUP.warm - 4, 60],
    [SETUP.warm + 22, 170],
    [SETUP.main - 4, 170],
    [SETUP.main + 24, 440],
  ]);
  return (
    <>
      <Wallpaper f={f} red={0} calm={0} setup={1} />
      <div style={{ position: "absolute", inset: 0, transform: `translateY(${-scroll}px)` }}>
        <div style={{ position: "absolute", left: CARD_X + 8, top: 150, color: "#fff", opacity: 1 - tween(f, SETUP.warm, SETUP.warm + 18) }}>
          <div style={{ fontFamily: FONT.ui, fontWeight: 600, fontSize: 52, color: "rgba(255,255,255,0.7)" }}>Tuesday</div>
          <div style={{ fontFamily: FONT.display, fontWeight: 680, fontSize: 132, letterSpacing: "-0.05em", lineHeight: 1 }}>Naya setup</div>
        </div>
        {widgets.map((wd, k) => (
          <At key={k} y={wd.y + (1 - enter(k)) * 160} opacity={Math.min(1, Math.max(0, (f - SETUP.page - k * 4 + 2) / 4))}>
            {wd.node}
          </At>
        ))}
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 150, background: "linear-gradient(180deg, #0F1620 0%, rgba(15,22,32,0.85) 55%, rgba(15,22,32,0) 100%)", zIndex: 600 }} />
      <div style={{ position: "absolute", inset: 0, zIndex: 601 }}>
        <StatusBar battery={0.7} />
      </div>
    </>
  );
};

const MorningTwo: React.FC<{ f: number }> = ({ f }) => {
  const rise = 530 * tween(f, CTA.grow + 2, CTA.grow + 26, EASE.inOut);
  const kab = tween(f, REPLY.kab - 2, REPLY.kab + 10);
  const items: StackItem[] = [
    { id: "sent", at: DAWN.wake - 30, h: NOTE_H.row, node: <NoteCard kind="mail" title="Campaign sent" meta="kal raat" body="from trywillowrig.com" /> },
    { id: "r1", at: REPLY.one, h: NOTE_H.row, node: <NoteCard kind="reply" title="Priya Nair" body="Details bhejo please" /> },
    {
      id: "r2",
      at: REPLY.two,
      h: 430,
      drop: 110,
      node: (
        <NoteCard
          hero
          h={430}
          kind="reply"
          app="Mail · Re: quick question"
          title="Rohan Kapoor"
          titleSize={64}
          bodySize={66}
          body={
            <span>
              Haan, interesting hai.
              <br />
              <span style={{ color: kab > 0 ? `rgba(31,111,224,${kab})` : "inherit", fontWeight: 750 }}>Kab call karein?</span>
            </span>
          }
        />
      ),
    },
    {
      id: "mi",
      at: BRAND.card,
      h: NOTE_H.row * (1 - tween(f, CTA.grow, CTA.grow + 12, EASE.inOut)),
      node: (
        <div style={{ opacity: 1 - tween(f, CTA.grow, CTA.grow + 6) }}>
          <NoteCard kind="mailinfra" title="Mailinfra" body="Your setup is running" />
        </div>
      ),
    },
    { id: "offer", at: CTA.grow, h: 720, drop: 160, node: <OfferWidget f={f} t={{ free: CTA.free, start: CTA.start, karo: CTA.karo, url: CTA.url, paise: CTA.paise, kare: CTA.kare }} /> },
  ];
  const top = keys(f, [
    [REPLY.one - 4, 1250],
    [REPLY.one + 12, 1080],
    [REPLY.two - 6, 1080],
    [REPLY.two + 14, TOP],
  ], EASE.inOut);
  return (
    <>
      <Wallpaper f={f} red={0} calm={1} setup={0} />
      <StatusBar battery={1} />
      <div style={{ position: "absolute", inset: 0, opacity: 1 - tween(f, CTA.grow, CTA.grow + 14) }}>
        <LockGlyph />
        <LockClock time="7:00" date="Monday" />
      </div>
      <NoteStack f={f} items={items} top={top - rise} pileAt={(f >= CTA.grow ? 1570 : PILE) - rise} maxPile={4} />
      <BottomControls />
    </>
  );
};

export const MorningGlance: React.FC = () => {
  const f = useCurrentFrame();
  const look = lookAt(f, LIGHT);
  const cam = camAt(f, CAMS);
  const drift = Math.sin(f / 80) * 3;
  const flipDown = tween(f, FLIP.down, FLIP.down + 12, EASE.inOut);
  const flipUp = tween(f, FLIP.up, FLIP.up + 12, EASE.inOut);
  const flip = flipDown - flipUp;
  const lift = Math.sin(Math.PI * flipDown) + Math.sin(Math.PI * flipUp);
  const on = f < DAWN.sleep ? tween(f, -20, 4) : f < DAWN.wake ? 1 - 0.7 * tween(f, DAWN.sleep, DAWN.sleep + 10) : 0.3 + 0.7 * tween(f, DAWN.wake, DAWN.wake + 6);
  const spill = tween(f, FLOOD.spill + 2, FLOOD.glow + 12, EASE.inOut) * (1 - tween(f, FLIP.down + 4, FLIP.down + 16)) * (0.95 + 0.05 * Math.sin(f / 10));
  const screen = f < FLIP.down + 8 ? <MorningOne f={f} /> : f < DAWN.wake - 2 ? <SetupPage f={f} /> : <MorningTwo f={f} />;
  return (
    <AbsoluteFill style={{ background: "#2A170C", overflow: "hidden" }}>
      <Preload />
      <AbsoluteFill style={{ transform: camCss({ ...cam, y: cam.y + drift }), transformOrigin: "0 0" }}>
        <Table look={look} />
        <Cable look={look} />
        <RedSpill amount={spill} />
        <Phone look={look} flip={flip} lift={lift} on={on}>
          {screen}
        </Phone>
        <LightOver look={look} amount={0.42 * Math.min(1, Math.max(0, flip * 2 - 0.6))} />
        <ChaiCup x={1172} y={18} look={look} f={f} />
        <Dust f={f} look={look} />
      </AbsoluteFill>
      <Grade look={look} />
      <Vignette strength={0.3} color="20,8,2" />
      <BedCaptions f={f} lines={CAPTIONS} y={1768} />
      <Grain f={f} opacity={0.12} />
    </AbsoluteFill>
  );
};

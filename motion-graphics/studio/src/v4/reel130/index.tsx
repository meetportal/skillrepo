import type React from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from "remotion";
import {
  ActionBar,
  AppHeader,
  Backdrop,
  Bubble,
  BuildingPhoto,
  C,
  CaptionPill,
  CardStack,
  ChatHeader,
  Composer,
  DocPhoto,
  DotRow,
  EdgeTag,
  Grip,
  HeartIcon,
  Initials,
  MailinfraPanel,
  MatchBurst,
  MegaphonePhoto,
  Phone,
  PhotoTile,
  Pill,
  ProfileCard,
  SCREEN,
  SettingsCard,
  shake,
  StatusBar,
  type StackItem,
  type SwipeSpec,
  swipeState,
  TabBar,
  Thumb,
  TickIcon,
  Toggle,
  TypingDots,
  Divider,
  WindowPhoto,
} from "../kits/swipe-match-pro";
import { camera, EASE, FONT, Grain, keys, settle, snap, tween, Vignette } from "../kits/premium";
import { BRAND, CAPTIONS, CHAT, EDIT, HOOK, LIKE, MAIN, MATCH, NOPE, OFFER, PACE, PROFILE, REMEMBER } from "./timing";

const DOMAINS = ["trywillowrig.com", "getwillowrig.io", "willowrig.email"];
const AWNINGS = [C.like, "#2A9BA0", "#E39A2E"];

const SWIPES: Record<string, SwipeSpec> = {
  a: { at: HOOK.a, dir: -1, drag: 40, hold: 42, stampAt: -60 },
  b: { at: HOOK.b, dir: 1, drag: 16 },
  c: { at: HOOK.c, dir: -1, drag: HOOK.cDrag },
  d: { at: HOOK.d, dir: 1, drag: HOOK.dDrag },
  main: { at: NOPE.fly, dir: -1, drag: NOPE.fly - NOPE.drag, hold: 48, stampAt: NOPE.stamp },
  invoice: { at: REMEMBER.fly, dir: -1, drag: REMEMBER.fly - REMEMBER.drag, hold: 130, stampAt: REMEMBER.stamp },
  update: { at: REMEMBER.more[0], dir: -1, drag: 6 },
  proposal: { at: REMEMBER.more[1], dir: -1, drag: 6 },
  fresh: { at: LIKE.fly, dir: 1, drag: LIKE.fly - LIKE.cut - 4, hold: 170, stampAt: LIKE.stamp },
};

const THUMBED = ["a", "b", "c", "d", "main", "fresh"];

const ScreenThumb: React.FC<{ f: number }> = ({ f }) => {
  let best: { x: number; p: number; press: number } | null = null;
  for (const key of THUMBED) {
    const s = SWIPES[key]!;
    const drag = s.drag ?? 14;
    const hold = s.hold ?? 150;
    const start = s.at - drag;
    if (f < start - 10 || f > s.at + 16) continue;
    const st = swipeState(f, s);
    const enter = start - 10 < 0 ? 1 : tween(f, start - 10, start, EASE.out);
    const leave = 1 - tween(f, s.at + 2, s.at + 16, EASE.in);
    const x = f < s.at ? st.dx : s.dir * (hold + 220 * tween(f, s.at, s.at + 10, EASE.in));
    best = { x, p: Math.min(enter, leave), press: f >= start && f < s.at ? 1 : 0 };
  }
  if (!best) return null;
  return <Thumb x={SCREEN.x + 830 + best.x} y={SCREEN.y + 990} p={best.p} press={best.press} />;
};

const card = (props: Omit<React.ComponentProps<typeof ProfileCard>, "f">) => (f: number) => <ProfileCard f={f} {...props} />;

const Discover: React.FC<{ f: number; items: StackItem[]; nopeAt: number[]; likeAt: number[]; left: [number, number][]; right: [number, number][] }> = ({ f, items, nopeAt, likeAt, left, right }) => {
  const tag = (ranges: [number, number][]) => ranges.reduce((m, [a, b]) => Math.max(m, Math.min(tween(f, a, a + 8, EASE.out), 1 - tween(f, b - 6, b, EASE.in))), 0);
  return (
    <>
      <StatusBar />
      <AppHeader title="Discover" />
      <CardStack f={f} items={items} />
      <ActionBar f={f} nopeAt={nopeAt} likeAt={likeAt} y={1338} />
      <TabBar active={0} />
      <EdgeTag side="left" p={tag(left)} />
      <EdgeTag side="right" p={tag(right)} />
    </>
  );
};

const FIRST: StackItem[] = [
  { id: "a", swipe: SWIPES.a, render: (f) => <ProfileCard f={f} photo={<MegaphonePhoto f={f} />} name="Mass mailer" sub="Sends to anyone, anytime" chips={[{ text: "Bought list", kind: "flag" }, { text: "Never warmed up", kind: "flag" }]} /> },
  { id: "b", swipe: SWIPES.b, render: (f) => <ProfileCard f={f} photo={<WindowPhoto f={f} seed="nora" />} name="Nora Lind" sub="Known sender" chips={[{ text: "Replies often", kind: "ok" }, { text: "Same address for years", kind: "ok" }]} verified /> },
  { id: "c", swipe: SWIPES.c, render: card({ photo: <DocPhoto title="Act now!" from="unknown sender" seed="act" tone="#5A4A6A" />, name: "Act now!", sub: "Unknown sender", chips: [{ text: "Brand new address", kind: "flag" }, { text: "Same email to all", kind: "flag" }] }) },
  { id: "d", swipe: SWIPES.d, render: (f) => <ProfileCard f={f} photo={<WindowPhoto f={f} seed="dan" tint="#8A5A2E" />} name="Daniel Okafor" sub="Founder, Linden" chips={[{ text: "Writes back", kind: "ok" }, { text: "Steady, every week", kind: "ok" }]} verified /> },
  {
    id: "main",
    swipe: SWIPES.main,
    render: (f) => (
      <ProfileCard
        f={f}
        photo={<BuildingPhoto f={f} sign="willowrig.co" mood="dusk" pour={0.3 + 0.7 * tween(f, PROFILE.pour - 10, PROFILE.pour + 20)} seed="main" />}
        name="willowrig.co"
        sub="Sam at Willowrig"
        badge="Your profile"
        badgeAt={PROFILE.badge}
        chips={[
          { text: "One domain for everything", kind: "flag", at: PROFILE.flags[0] },
          { text: "Sends to everyone", kind: "flag", at: PROFILE.flags[1] },
          { text: "All on day one", kind: "flag", at: PROFILE.flags[2] },
        ]}
      />
    ),
  },
  {
    id: "invoice",
    swipe: SWIPES.invoice,
    render: (f) => (
      <ProfileCard
        f={f}
        photo={<DocPhoto title="Invoice" seed="inv" />}
        name="Invoice"
        sub="To Priya Nair, Kestrel"
        glow={f >= REMEMBER.invoice ? C.nope : undefined}
        chips={[
          { text: "From willowrig.co", kind: "info" },
          { text: "Same sender as before", kind: "flag", at: REMEMBER.tag },
        ]}
      />
    ),
  },
  { id: "update", swipe: SWIPES.update, render: card({ photo: <DocPhoto title="Update" seed="upd" tone="#3F5A6A" />, name: "Client update", sub: "To Maya Chen", chips: [{ text: "From willowrig.co", kind: "flag" }] }) },
  { id: "proposal", swipe: SWIPES.proposal, render: card({ photo: <DocPhoto title="Proposal" seed="pro" tone="#5A6A3F" />, name: "Proposal", sub: "To Arjun Mehta", chips: [{ text: "From willowrig.co", kind: "flag" }] }) },
  { id: "team", render: card({ photo: <DocPhoto title="Team news" seed="team" tone="#6A3F4A" />, name: "Team news", sub: "To the whole team", chips: [{ text: "From willowrig.co", kind: "flag" }] }) },
];

const SECOND: StackItem[] = [
  {
    id: "fresh",
    swipe: SWIPES.fresh,
    render: (f) => (
      <ProfileCard
        f={f}
        photo={<BuildingPhoto f={f} sign="trywillowrig.com" mood="morning" pour={1} seed="fresh" />}
        name="trywillowrig.com"
        sub="Sam at Willowrig"
        verified
        chips={[
          { text: "Cold email only", kind: "ok" },
          { text: "Warmed up slowly", kind: "ok" },
          { text: "A few a day", kind: "ok" },
        ]}
      />
    ),
  },
  { id: "get", render: (f) => <ProfileCard f={f} photo={<BuildingPhoto f={f} sign="getwillowrig.io" mood="morning" awning={AWNINGS[1]} seed="get" />} name="getwillowrig.io" sub="Sam at Willowrig" verified chips={[{ text: "Cold email only", kind: "ok" }]} /> },
  { id: "email", render: (f) => <ProfileCard f={f} photo={<BuildingPhoto f={f} sign="willowrig.email" mood="morning" awning={AWNINGS[2]} seed="eml" />} name="willowrig.email" sub="Sam at Willowrig" verified chips={[{ text: "Cold email only", kind: "ok" }]} /> },
];

const SectionTitle: React.FC<{ text: string }> = ({ text }) => (
  <div style={{ fontFamily: FONT.ui, fontWeight: 700, fontSize: 42, color: "rgba(255,255,255,0.72)", letterSpacing: "-0.01em" }}>{text}</div>
);

const PAGE = 1480;
const UPPER = 300;
const LOWER = 1260;

const RowText: React.FC<{ title: string; sub?: string; size?: number }> = ({ title, sub, size = 48 }) => (
  <div style={{ flex: 1 }}>
    <div style={{ fontFamily: FONT.ui, fontWeight: 760, fontSize: size, color: C.ink, letterSpacing: "-0.025em", lineHeight: 1.12 }}>{title}</div>
    {sub && <div style={{ fontFamily: FONT.ui, fontWeight: 550, fontSize: 38, color: C.inkSoft, letterSpacing: "-0.01em", marginTop: 4 }}>{sub}</div>}
  </div>
);

const Row: React.FC<{ h: number; last?: boolean; children: React.ReactNode; style?: React.CSSProperties }> = ({ h, last = false, children, style }) => (
  <div style={{ display: "flex", alignItems: "center", gap: 24, height: h, borderBottom: last ? "none" : `2px solid ${C.cardLine}`, ...style }}>{children}</div>
);

const Chevron: React.FC = () => (
  <svg width={34} height={34} viewBox="0 0 34 34">
    <path d="M12 6 L24 17 L12 28" fill="none" stroke={C.inkFaint} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const Edit: React.FC<{ f: number }> = ({ f }) => {
  const scroll = keys(f, [
    [PACE.scroll, 0],
    [PACE.scroll + 20, -PAGE],
    [MAIN.scroll, -PAGE],
    [MAIN.scroll + 20, -PAGE * 2],
  ]);
  const enter = settle(f, EDIT.cut - 2);
  const off = tween(f, MAIN.off, MAIN.off + 6, EASE.inOut);
  const tileW = 437;
  const tileH = 390;
  const P1 = PAGE;
  const P2 = PAGE * 2;
  return (
    <>
      <StatusBar />
      <div style={{ position: "absolute", left: 0, top: 0, right: 0, bottom: 0, transform: `translateY(${scroll + (1 - enter) * 60}px)` }}>
        <div style={{ position: "absolute", left: 22, top: UPPER - 64 }}>
          <SectionTitle text="Sending domains" />
        </div>
        {[0, 1, 2, 3].map((i) => {
          const x = 22 + (i % 2) * (tileW + 22);
          const y = UPPER + Math.floor(i / 2) * (tileH + 20);
          const main = i === 0;
          const k = i - 1;
          return (
            <div key={i} style={{ position: "absolute", left: x, top: y }}>
              <PhotoTile
                f={f}
                at={main ? undefined : EDIT.tiles[k]}
                w={tileW}
                h={tileH}
                label={main ? "willowrig.co" : DOMAINS[k]}
                photo={main ? <BuildingPhoto f={f} sign="willowrig.co" mood="dusk" pour={0.4} seed="tmain" /> : <BuildingPhoto f={f} sign={DOMAINS[k]!} mood="morning" awning={AWNINGS[k]} seed={`t${k}`} />}
                tag={
                  main ? (
                    <div style={{ background: C.nope, color: C.white, borderRadius: 999, padding: "8px 22px 10px", fontFamily: FONT.ui, fontWeight: 760, fontSize: 36 }}>Main</div>
                  ) : f >= EDIT.cold + k * 3 ? (
                    <div style={{ transform: `scale(${Math.min(1.1, snap(f, EDIT.cold + k * 3))})`, transformOrigin: "0 0" }}>
                      <Pill text="Cold email" color={C.like} size={36} />
                    </div>
                  ) : null
                }
              />
            </div>
          );
        })}
        <div style={{ position: "absolute", left: 22, right: 22, top: LOWER }}>
          <SettingsCard>
            <Row h={150}>
              <RowText title="Cold email only" sub="Outreach sends from the new domains" />
              <Toggle on={tween(f, EDIT.cold, EDIT.cold + 6, EASE.inOut)} />
            </Row>
            <Row h={150} last>
              <RowText title="Main domain" sub="willowrig.co keeps invoices and team mail" />
              <Chevron />
            </Row>
          </SettingsCard>
        </div>

        <div style={{ position: "absolute", left: 22, top: P1 + UPPER - 64 }}>
          <SectionTitle text="Pace" />
        </div>
        <div style={{ position: "absolute", left: 22, right: 22, top: P1 + UPPER }}>
          <SettingsCard>
            <Row h={140}>
              <RowText title="Warm-up" sub="A few emails a day" size={52} />
              <Toggle on={tween(f, PACE.warm, PACE.warm + 6, EASE.inOut)} w={150} />
            </Row>
            <DotRow f={f} label="Mon" count={2} at={PACE.warm + 4} h={122} />
            <DotRow f={f} label="Tue" count={2} at={PACE.warm + 10} h={122} />
            <DotRow f={f} label="Wed" count={3} at={PACE.warm + 16} h={122} />
            <DotRow f={f} label="Thu" count={3} at={PACE.warm + 22} h={122} />
            <DotRow f={f} label="Fri" count={3} at={PACE.warm + 28} h={122} last />
          </SettingsCard>
        </div>
        <div style={{ position: "absolute", left: 22, right: 22, top: P1 + LOWER }}>
          <SettingsCard>
            <Row h={100}>
              <RowText title="Next week: a few more" size={50} />
            </Row>
            <DotRow f={f} label="Mon" count={4} at={PACE.more[0]} h={122} />
            <DotRow f={f} label="Tue" count={5} at={PACE.more[1]} h={122} last />
          </SettingsCard>
        </div>

        <div style={{ position: "absolute", left: 22, top: P2 + UPPER - 64 }}>
          <SectionTitle text="Main domain" />
        </div>
        <div style={{ position: "absolute", left: 22, right: 22, top: P2 + UPPER }}>
          <SettingsCard style={{ padding: 24 }}>
            <div style={{ position: "relative" }}>
              <PhotoTile f={f} w={848} h={600} label="willowrig.co" photo={<BuildingPhoto f={f} sign="willowrig.co" mood="dusk" pour={0} seed="hide" />} dim={off} />
              {f >= MAIN.off && (
                <div style={{ position: "absolute", left: 0, right: 0, top: 190, display: "flex", justifyContent: "center", transform: `scale(${Math.min(1.08, snap(f, MAIN.off))})` }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 20, background: C.ink, color: C.white, borderRadius: 30, padding: "24px 42px 28px", fontFamily: FONT.display, fontWeight: 700, fontSize: 82, letterSpacing: "-0.04em", boxShadow: "10px 16px 30px rgba(0,0,0,0.45)" }}>
                    <svg width={64} height={64} viewBox="0 0 56 56">
                      <rect x={10} y={24} width={36} height={26} rx={6} fill={C.white} />
                      <path d="M18 24 V17 C18 8 38 8 38 17 V24" fill="none" stroke={C.white} strokeWidth={6} />
                    </svg>
                    Not on the app
                  </div>
                </div>
              )}
            </div>
            <Row h={130} last style={{ padding: "0 16px" }}>
              <RowText title="Show on the app" size={50} />
              <Toggle on={1 - off} w={150} />
            </Row>
          </SettingsCard>
        </div>
        <div style={{ position: "absolute", left: 22, right: 22, top: P2 + LOWER }}>
          <SettingsCard style={{ padding: "26px 40px" }}>
            <Row h={104}>
              <Pill text="Safe" color={C.like} size={40} />
              <RowText title="Invoices stay in the inbox" size={46} />
            </Row>
            {["Invoices", "Client replies", "Team mail"].map((name, i) => {
              const at = MAIN.safe + 4 + i * 4;
              const p = snap(f, at);
              return (
                <Row key={name} h={86} last={i === 2}>
                  <div style={{ flex: 1, fontFamily: FONT.ui, fontWeight: 650, fontSize: 44, color: C.ink, letterSpacing: "-0.02em" }}>{name}</div>
                  <div style={{ display: "flex", alignItems: "center", gap: 10, opacity: f >= at ? 1 : 0, transform: `scale(${f >= at ? Math.min(1.1, p) : 0.6})`, fontFamily: FONT.ui, fontWeight: 760, fontSize: 42, color: C.likeDeep }}>
                    <TickIcon size={40} color={C.like} width={5} />
                    Inbox
                  </div>
                </Row>
              );
            })}
          </SettingsCard>
        </div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 214, background: C.night }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 1690, bottom: 0, background: C.night }} />
      <TabBar active={2} />
      <StatusBar />
      <AppHeader
        title="Edit profile"
        large
        right={<div style={{ fontFamily: FONT.ui, fontWeight: 760, fontSize: 46, color: C.apricot }}>Done</div>}
      />
    </>
  );
};

const SystemTag: React.FC<{ f: number; at: number; text: string; color: string }> = ({ f, at, text, color }) => {
  if (f < at) return null;
  const p = snap(f, at);
  return (
    <div style={{ display: "flex", justifyContent: "center", transform: `scale(${Math.min(1.08, p)})` }}>
      <div style={{ display: "inline-flex", alignItems: "center", gap: 12, background: color, color: C.white, borderRadius: 999, padding: "10px 30px 12px", fontFamily: FONT.ui, fontWeight: 760, fontSize: 42, letterSpacing: "-0.015em", boxShadow: "6px 10px 20px rgba(0,0,0,0.35)" }}>
        <HeartIcon size={36} color={C.white} />
        {text}
      </div>
    </div>
  );
};

const Reaction: React.FC<{ f: number; at: number; x: number; y?: number; bottom?: number }> = ({ f, at, x, y, bottom }) => {
  if (f < at) return null;
  return (
    <div style={{ position: "absolute", left: x, ...(bottom === undefined ? { top: y } : { bottom }), width: 96, height: 96, borderRadius: 48, background: C.nightRaised, border: `4px solid ${C.night}`, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${Math.min(1.15, snap(f, at))})` }}>
      <HeartIcon size={56} color={C.nope} />
    </div>
  );
};

const Suggest: React.FC<{ f: number; at: number; items: string[]; y: number }> = ({ f, at, items, y }) => (
  <div style={{ position: "absolute", left: 30, right: 30, top: y, display: "flex", gap: 18, justifyContent: "flex-end" }}>
    {items.map((t, i) => {
      const p = settle(f, at + i * 3);
      if (f < at + i * 3) return null;
      return (
        <div key={t} style={{ border: `3px solid ${C.apricot}`, color: C.apricot, borderRadius: 999, padding: "14px 32px 16px", fontFamily: FONT.ui, fontWeight: 720, fontSize: 42, letterSpacing: "-0.015em", opacity: Math.min(1, p * 2), transform: `translateY(${(1 - p) * 20}px)` }}>{t}</div>
      );
    })}
  </div>
);

const MayaChat: React.FC<{ f: number }> = ({ f }) => (
  <>
    <StatusBar />
    <ChatHeader name="Maya Chen" status="Matched just now" avatar={<Initials text="MC" color="#7C5CC4" />} />
    <div style={{ position: "absolute", left: 30, right: 30, top: 236, display: "flex", flexDirection: "column", alignItems: "center", gap: 18 }}>
      <div style={{ display: "flex" }}>
        <div style={{ width: 150, height: 150, borderRadius: 75, overflow: "hidden", border: `6px solid ${C.night}`, transform: "rotate(-6deg)" }}>
          <div style={{ marginLeft: -373, marginTop: -150 }}>
            <BuildingPhoto f={f} sign="trywillowrig.com" mood="morning" seed="chat" />
          </div>
        </div>
        <div style={{ marginLeft: -30, border: `6px solid ${C.night}`, borderRadius: 81, transform: "rotate(6deg)" }}>
          <Initials text="MC" color="#7C5CC4" size={150} />
        </div>
      </div>
      <div style={{ width: "100%" }}>
        <Divider text="You matched with Maya" />
      </div>
    </div>
    <div style={{ position: "absolute", left: 30, right: 30, top: 486, display: "flex", flexDirection: "column", gap: 26 }}>
      <Bubble f={f} at={CHAT.cut - 30} side="right" text="Hi Maya, quick question about onboarding" meta="Seen" size={58} width={800} />
      <div style={{ height: 54 }}>
        <SystemTag f={f} at={CHAT.reply - 2} text="Maya wrote back" color={C.like} />
      </div>
      <div style={{ position: "relative", minHeight: 90 }}>
        <TypingDots f={f} from={CHAT.cut + 2} to={CHAT.reply} />
        <Bubble f={f} at={CHAT.reply} side="left" text="Okay, you've got my attention. Call Friday?" size={84} width={880} />
        <Reaction f={f} at={CHAT.reply + 16} x={600} bottom={-44} />
      </div>
    </div>
    <Suggest f={f} at={CHAT.reply + 12} items={["Friday it is", "Send a link"]} y={1340} />
    <Composer f={f} />
  </>
);

const MailAvatar: React.FC = () => (
  <div style={{ width: 92, height: 92, borderRadius: 46, background: C.brand, display: "flex", alignItems: "center", justifyContent: "center" }}>
    <Img src={staticFile("logos/mailinfra-icon-white.svg")} style={{ width: 52 }} />
  </div>
);

const MailinfraThread: React.FC<{ f: number }> = ({ f }) => {
  const enter = settle(f, BRAND.cut - 2);
  const away = tween(f, OFFER.cut, OFFER.cut + 16, EASE.inOut);
  const next = settle(f, OFFER.cut + 2);
  const url = snap(f, OFFER.url);
  const replyAt = OFFER.pay + 44;
  return (
    <>
      {away < 1 && (
        <div style={{ position: "absolute", left: 22, right: 22, top: 236, transform: `translateY(${(1 - enter) * 120 - away * 1400}px)`, opacity: Math.min(1, enter * 1.5) }}>
          <Bubble f={f} at={BRAND.cut - 30} side="right" text="Can you fix my profile?" size={56} />
          <div style={{ marginTop: 30 }}>
            <MailinfraPanel f={f} title="Sets up the profile for you" rowH={136} rows={DOMAINS.map((name, i) => ({ name, at: BRAND.rows[i]! }))} warmAt={BRAND.warm} hiddenAt={BRAND.hidden} />
          </div>
          <div style={{ marginTop: 30 }}>
            <TypingDots f={f} from={BRAND.hidden + 8} to={OFFER.cut + 20} />
          </div>
        </div>
      )}
      {f >= OFFER.cut && (
        <div style={{ position: "absolute", left: 22, right: 22, top: 236, transform: `translateY(${(1 - next) * 900}px)` }}>
          <Bubble f={f} at={OFFER.cut} side="right" text="Where do I start?" size={56} />
          <div style={{ marginTop: 30, background: C.card, borderRadius: "48px 48px 48px 14px", padding: "50px 44px 56px", boxShadow: "12px 20px 40px rgba(0,0,0,0.45)", opacity: f >= OFFER.start - 4 ? 1 : 0, transform: `translateY(${(1 - settle(f, OFFER.start - 4)) * 80}px)` }}>
            <div style={{ fontFamily: FONT.display, fontWeight: 720, fontSize: 176, color: C.ink, letterSpacing: "-0.055em", lineHeight: 1, whiteSpace: "nowrap" }}>Start free</div>
            <div style={{ marginTop: 44, height: 150, opacity: f >= OFFER.url ? 1 : 0, transform: `scale(${0.85 + 0.15 * Math.min(1.05, url)})`, transformOrigin: "0 50%" }}>
              <div style={{ display: "inline-flex", alignItems: "center", gap: 22, height: 150, background: C.brand, borderRadius: 75, padding: "0 54px 6px", fontFamily: FONT.display, fontWeight: 700, fontSize: 94, color: C.white, letterSpacing: "-0.04em" }}>
                mailinfra.co
                <svg width={60} height={60} viewBox="0 0 60 60">
                  <path d="M18 42 L42 18 M22 16 H44 V38" fill="none" stroke={C.white} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
            </div>
          </div>
          <div style={{ position: "relative", marginTop: 36, minHeight: 277 }}>
            <Bubble f={f} at={OFFER.pay} side="left" text="You only pay once it's working." size={92} width={896} />
            <Reaction f={f} at={OFFER.heart} x={720} y={232} />
          </div>
          <div style={{ marginTop: 46 }}>
            <Bubble f={f} at={replyAt} side="right" text="Starting free now" size={56} meta="Delivered" />
          </div>
        </div>
      )}
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 210, background: C.night }} />
      <StatusBar />
      <ChatHeader name="Mailinfra" status="Sets up your profile" avatar={<MailAvatar />} verified />
      <Composer f={f} />
    </>
  );
};

export const SwipeRight: React.FC = () => {
  const f = useCurrentFrame();
  const sh1 = shake(f, NOPE.stamp, 18, 16);
  const sh2 = shake(f, REMEMBER.stamp, 9, 12);
  const sh3 = shake(f, MATCH.at + 14, 8, 12);
  const sx = sh1.x + sh2.x + sh3.x;
  const sy = sh1.y + sh2.y + sh3.y;
  const cam = camera(
    f,
    [
      { at: 0, s: 1.0, x: 540, y: 960 },
      { at: PROFILE.zoom, s: 1.08, x: 560, y: 1000 },
      { at: PROFILE.back, s: 1.0, x: 540, y: 960 },
      { at: LIKE.cut, s: 1.0 },
    ],
    40,
  );
  const drift = 1 + 0.015 * ((f % 400) / 400);
  const tilt = Math.sin(f * 0.02) * 0.35;
  let scene: React.ReactNode;
  if (f < EDIT.cut) {
    scene = <Discover f={f} items={FIRST} nopeAt={[HOOK.a, HOOK.c, NOPE.stamp, REMEMBER.stamp]} likeAt={[HOOK.b, HOOK.d]} left={[[-20, HOOK.a + 10], [HOOK.left[0], HOOK.left[1]], [NOPE.drag + 6, NOPE.fly + 18], [REMEMBER.drag + 10, EDIT.cut + 1]]} right={[[HOOK.b - 14, HOOK.b + 12], [HOOK.right[0], HOOK.right[1]]]} />;
  } else if (f < LIKE.cut) {
    scene = <Edit f={f} />;
  } else if (f < CHAT.cut) {
    scene = (
      <>
        <Discover f={f} items={SECOND} nopeAt={[]} likeAt={[LIKE.stamp]} left={[]} right={[[LIKE.cut + 6, MATCH.at + 6]]} />
        {f >= MATCH.at && <MatchBurst f={f} at={MATCH.at} titleAt={MATCH.title} leftName="Inbox" rightName="trywillowrig.com" right={<BuildingPhoto f={f} sign="trywillowrig.com" mood="morning" seed="mb" />} />}
      </>
    );
  } else if (f < BRAND.cut) {
    scene = <MayaChat f={f} />;
  } else {
    scene = <MailinfraThread f={f} />;
  }
  return (
    <AbsoluteFill style={{ background: "#0F0B0E" }}>
      <Backdrop f={f} />
      <AbsoluteFill style={{ transformOrigin: "0 0", transform: cam }}>
        <AbsoluteFill style={{ transform: `translate(${sx}px, ${sy}px) scale(${drift}) rotate(${tilt}deg)`, transformOrigin: "50% 60%" }}>
          <Phone>
            {scene}
            <CaptionPill f={f} lines={CAPTIONS} />
          </Phone>
          <Grip />
          <ScreenThumb f={f} />
        </AbsoluteFill>
      </AbsoluteFill>
      <Vignette strength={0.3} />
      <Grain f={f} opacity={0.14} />
    </AbsoluteFill>
  );
};

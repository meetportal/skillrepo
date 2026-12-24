import { BRAND, CHAT, DURATION, EDIT, HOOK, LIKE, MAIN, MATCH, NOPE, OFFER, PACE, PROFILE, REMEMBER } from "./timing";

type Cue = { t: number; name: string; db: number; pitch?: number };

export const buildCues = () => {
  const cues: Cue[] = [];
  const add = (frame: number, name: string, db: number, pitch?: number) => cues.push({ t: Math.round((Math.max(0, frame) / 30) * 1000) / 1000, name, db, ...(pitch ? { pitch } : {}) });
  add(0, "r6-room-1", -28);
  add(HOOK.a, "r6-whoosh-1", -23, -0.4);
  add(HOOK.a + 2, "r6-tap-1", -29);
  add(HOOK.b, "r6-whoosh-2", -24, 0.5);
  add(HOOK.b + 2, "r6-pop-1", -27, 0.4);
  add(HOOK.c, "r6-whoosh-3", -22, -0.6);
  add(HOOK.c + 2, "r6-tap-2", -28, -0.3);
  add(HOOK.d, "r6-whoosh-1", -23, 0.6);
  add(HOOK.d + 2, "r6-pop-2", -26, 0.7);
  add(PROFILE.badge, "r6-pop-3", -26);
  PROFILE.flags.forEach((t, i) => add(t, `r6-click-${(i % 2) + 1}`, -25, -0.2 + i * 0.3));
  add(PROFILE.pour, "r6-send-1", -24, -0.3);
  add(NOPE.drag, "r6-tap-3", -28);
  add(NOPE.stamp, "r6-thud-2", -16, -0.6);
  add(NOPE.stamp + 1, "r6-spam-1", -18);
  add(NOPE.fly, "r6-whoosh-2", -21, -0.8);
  add(REMEMBER.tag, "r6-click-1", -25, -0.5);
  add(REMEMBER.invoice, "r6-pop-1", -26, -0.4);
  add(REMEMBER.stamp, "r6-thud-1", -18);
  add(REMEMBER.stamp + 1, "r6-spam-2", -20);
  add(REMEMBER.fly, "r6-whoosh-3", -23, -0.3);
  REMEMBER.more.forEach((t, i) => add(t, `r6-whoosh-${i + 1}`, -25, 0.3 + i * 0.3));
  add(EDIT.cut, "r6-click-2", -26);
  EDIT.tiles.forEach((t, i) => add(t, `r6-pop-${i + 1}`, -25, i * 0.3));
  [0, 1, 2].forEach((i) => add(EDIT.cold + i * 3, "r6-check-1", -26, i * 0.4));
  add(PACE.scroll, "r6-whoosh-1", -27, 0.6);
  add(PACE.warm, "r6-toggle-1", -24);
  [PACE.warm + 4, PACE.warm + 16, PACE.warm + 28, ...PACE.more].forEach((t, i) => add(t, `r6-pop-${(i % 3) + 1}`, -27, 0.2 + i * 0.2));
  add(MAIN.scroll, "r6-whoosh-2", -27, 0.4);
  add(MAIN.off, "r6-toggle-1", -23, -0.5);
  add(MAIN.safe, "r6-check-2", -23);
  add(LIKE.cut, "r6-click-1", -26, 0.3);
  add(LIKE.cut + 6, "r6-tap-1", -28, 0.4);
  add(LIKE.stamp, "r6-pop-3", -22, 0.6);
  add(LIKE.fly, "r6-whoosh-3", -22, 0.8);
  add(MATCH.at - 4, "r6-riser-1", -24);
  add(MATCH.at + 14, "r6-notify-1", -20);
  add(MATCH.match, "r6-pop-2", -24, 0.8);
  add(CHAT.cut, "r6-click-2", -27);
  add(CHAT.reply, "r6-msg-sent-1", -21);
  add(CHAT.reply + 1, "r6-notify-2", -22);
  add(BRAND.cut, "r6-whoosh-1", -24, 0.3);
  BRAND.rows.forEach((t, i) => add(t, `r6-check-${(i % 2) + 1}`, -25, i * 0.4));
  add(BRAND.warm, "r6-toggle-1", -24, 0.4);
  add(BRAND.hidden, "r6-click-1", -25);
  add(OFFER.cut, "r6-whoosh-2", -23, 0.6);
  add(OFFER.start, "r6-msg-sent-2", -22);
  add(OFFER.url, "r6-pop-1", -22, 0.4);
  add(OFFER.pay, "r6-msg-sent-1", -23, 0.5);
  add(OFFER.heart, "r6-pop-3", -26, 0.9);
  add(DURATION - 30, "r6-click-2", -29);
  return cues.sort((a, b) => a.t - b.t);
};

export const buildShots = () => {
  const beats: [string, number, string][] = [
    ["hook", 0, "A phone held in hand: the dating app card stack. The inbox thumbs a Mass mailer card left with NOPE, then Nora Lind right with LIKE."],
    ["rules", HOOK.c - HOOK.cDrag - 4, "Left for spam, right for trusted: an unknown sender flies left past a red Spam tag, Daniel Okafor flies right past a green Inbox tag."],
    ["profile", PROFILE.badge - 20, "The willowrig.co profile tops the stack, badge Your profile, envelopes pouring out of every window; red flags pop: One domain for everything, Sends to everyone, All on day one."],
    ["nope", NOPE.drag, "The thumb drags the profile left, a solid red NOPE stamp slams, the phone shakes and the card flies into Spam."],
    ["invoice", NOPE.fly + 6, "The next card is the Invoice to Priya Nair from willowrig.co, flagged Same sender as before; it is swiped left on its own, then a client update and a proposal follow."],
    ["edit", EDIT.cut, "Hard cut to Edit profile: three new sending domain tiles fill in beside willowrig.co, each tagged Cold email."],
    ["pace", PACE.scroll, "Scroll to Pace: Warm-up toggles on, envelope slots fill a few per day, Mon to Fri, a few more each day."],
    ["main", MAIN.scroll, "Scroll to Main domain: Show on the app switches off, Not on the app lands on the willowrig.co photo, Safe: invoices stay in the inbox."],
    ["like", LIKE.cut, "Back on Discover: the trywillowrig.com profile with green ticks is thumbed right, LIKE stamp."],
    ["match", MATCH.at, "Full-screen green match burst: It's a match, the inbox and trywillowrig.com avatars meet, hearts fly."],
    ["reply", CHAT.cut, "Chat with Maya Chen: Sam's opener is Seen, typing dots, then her reply lands: Okay, you've got my attention. Call Friday?"],
    ["mailinfra", BRAND.cut, "The Mailinfra thread: a profile card with the logo, three sending domains Healthy, Warm-up on, willowrig.co Not on the app."],
    ["offer", OFFER.cut, "The panel scrolls away and Mailinfra messages the call to action: Start free, a mailinfra.co link button, You only pay once it's working; a heart reaction lands."],
  ];
  return beats.map(([id, from, what], i) => ({ id, from, to: (beats[i + 1]?.[1] ?? DURATION) - 1, what }));
};

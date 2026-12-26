import { BRAND, CTA, DAWN, DURATION, FLIP, FLOOD, HOOK, NIGHT, REPLY, SETUP } from "./timing";

type Cue = { t: number; name: string; db: number; pitch?: number };

export const buildCues = () => {
  const cues: Cue[] = [];
  const add = (frame: number, name: string, db: number, pitch = 0) => cues.push({ t: Math.round((Math.max(0, frame) / 30) * 1000) / 1000, name, db, ...(pitch ? { pitch: Math.round(pitch * 100) / 100 } : {}) });

  add(0, "05-sub", -30);
  add(1, "11-click", -30);
  add(HOOK.tap, "r6-tap-1", -29);
  add(HOOK.open, "r6-whoosh-1", -26, -0.4);

  add(NIGHT.card + 4, "r6-notify-1", -24);
  add(NIGHT.company, "13-marker-short", -28);
  add(NIGHT.domain + 2, "r6-pop-1", -27);

  [0, 1, 2, 3, 4, 5, 6, 7].forEach((k) => add(FLOOD.start + Math.round(k * 10 - k * k * 0.35) + 3, k % 2 ? "r6-notify-2" : "10-error", k % 2 ? -30 : -29, ((k * 5) % 7) * 0.15 - 0.45));
  add(FLOOD.fail1 + 4, "14-hit", -21);
  add(FLOOD.fail1 + 5, "10-error", -24);
  add(FLOOD.fail2 + 4, "14-hit", -21, 0.6);
  add(FLOOD.fail2 + 5, "10-error", -24, 0.5);
  add(FLOOD.client + 4, "09-ding", -22);
  add(FLOOD.zero + 4, "06-slide", -28);
  add(FLOOD.none, "r6-thud-1", -22);
  add(FLOOD.spill - 2, "10-swell", -24);
  for (let k = 0; k < 7; k += 2) add(FLOOD.spill + k * 3, `r6-spam-${(k / 2) % 2 ? 2 : 1}`, -31, (k % 3) * 0.3 - 0.3);
  add(FLOOD.glow, "14-buzz", -30);

  add(FLIP.down + 4, "13-flip", -24);
  add(FLIP.down + 12, "09-thud", -20);
  add(FLIP.lapse, "14-suck", -24);
  add(FLIP.lapse + 4, "15-whir", -31);
  add(FLIP.up + 5, "09-flip", -26);
  add(FLIP.up + 12, "08-land", -26);
  add(FLIP.up + 14, "11-click", -30, 0.3);

  [0, 1, 2].forEach((k) => add(SETUP.page + k * 4 + 2, `r6-pop-${k + 1}`, -30, k * 0.3));
  add(SETUP.rowA, "r6-click-1", -28);
  add(SETUP.rowB, "r6-click-2", -28);
  add(SETUP.alag, "05-chip", -26);
  add(SETUP.warm - 2, "15-whir-short", -30);
  [0, 1, 2, 3, 4, 5, 6].forEach((i) => add(SETUP.week + ((SETUP.weekEnd - SETUP.week) * i) / 6 - 2, "09-tick", -30, i * 0.12));
  [0, 1, 2, 3, 4, 5, 6].forEach((i) => add(SETUP.roz + ((SETUP.mails + 8 - SETUP.roz) * i) / 6, "11-plop", -31, i * 0.1 - 0.3));
  add(SETUP.main - 2, "06-slide", -29);
  add(SETUP.sirf, "r6-toggle-1", -26);
  add(SETUP.sirf + 4, "10-green", -24);

  add(DAWN.sleep, "11-lock1", -28);
  add(DAWN.lapse, "15-sweep", -28);
  add(DAWN.wake, "11-click", -30);

  add(REPLY.one + 4, "r6-notify-1", -22);
  add(REPLY.two + 4, "r6-notify-2", -21);
  add(REPLY.kab, "10-chime", -26);

  add(BRAND.card + 4, "r6-pop-3", -26);
  add(CTA.grow, "11-whoosh", -22);
  add(CTA.grow + 6, "05-bloom", -24);
  add(CTA.free, "05-sting", -25);
  add(CTA.url, "r6-click-2", -26);
  add(CTA.kare, "r6-check-2", -26);
  return cues.filter((c) => c.t * 30 < DURATION).sort((a, b) => a.t - b.t);
};

export const SHOTS = [
  { id: "hook", from: 0, to: HOOK.open - 1, what: "Close over a phone lying on a wooden bedside table at dawn, window light falling across the wood, a chai cup at the corner and a white charging cable looping in. The screen is lit: Monday, a big 7:00, and a grouped pile of red Delivery failed notifications from willowrig.co. The camera eases in on the pile and a thumb taps it." },
  { id: "last-night", from: HOOK.open, to: FLOOD.start - 1, what: "The pile drops away and the oldest notification lands: Campaign sent to everyone, kal raat, sam@willowrig.co. An amber marker sweeps over willowrig.co and a company domain chip pops as the camera pushes in." },
  { id: "cascade", from: FLOOD.start, to: FLOOD.fail1 - 1, what: "The camera pulls back and red Delivery failed cards cascade in one after another, Priya Nair, Daniel Okafor, Maya Chen, Arjun Mehta, Nora Lind, each from willowrig.co, the older ones squeezing into an iOS-like pile while the wallpaper starts to redden." },
  { id: "failed", from: FLOOD.fail1, to: FLOOD.client - 1, what: "Two hero Delivery failed cards slam in on each spoken Delivery failed, with a push-in on each." },
  { id: "client", from: FLOOD.client, to: FLOOD.zero - 1, what: "A chat notification from the client, Arjun Mehta: Invoice mila hi nahi? in large type on top of the red stack." },
  { id: "zero", from: FLOOD.zero, to: FLOOD.spill - 1, what: "A dark Replies: 0 widget drops onto the stack and the zero pops red." },
  { id: "overflow", from: FLOOD.spill, to: FLIP.down - 1, what: "More red cards rain in until the stack spills off the bottom of the screen; the whole screen turns into a steady red glow that spills onto the wood as the camera pulls back." },
  { id: "flip", from: FLIP.down, to: FLIP.up - 1, what: "On Chalo the phone flips face down in a flat squash and lands; the glow dies, and the window light runs a quick sun arc backwards across the table, through night and evening back into daylight." },
  { id: "setup", from: FLIP.up, to: DAWN.sleep - 1, what: "The phone flips face up onto a Naya setup page with three widgets. Sending domains: trywillowrig.com and getwillowrig.io, cold email only. Warm-up: a week bar fills Mon to Sun and a few envelopes stack each day. Main domain: willowrig.co, sirf invoices, with a green check. The camera pushes onto each widget as it fills." },
  { id: "next-morning", from: DAWN.sleep, to: REPLY.one - 1, what: "The screen sleeps, the light runs forward through evening and night to a new dawn, and the phone lights up again: Monday, 7:00, a calm wallpaper and a quiet Campaign sent from trywillowrig.com." },
  { id: "replies", from: REPLY.one, to: BRAND.yeh - 1, what: "Two calm reply notifications slide in: Priya Nair, then the hero from Rohan Kapoor, Haan, interesting hai. Kab call karein?, which turns blue on Kab call karein as the camera pushes in." },
  { id: "brand", from: BRAND.yeh, to: CTA.grow - 1, what: "A Mailinfra notification, Your setup is running, lands on top of the replies." },
  { id: "cta", from: CTA.grow, to: DURATION - 1, what: "The Mailinfra notification grows into a hero lock screen widget: the Mailinfra logo, Free mein start karo, a blue mailinfra.co button and Paise tab, jab kaam kare with a green underline, the replies peeking below while the morning light drifts to the end." },
];

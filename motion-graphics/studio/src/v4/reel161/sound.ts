import { typeTimes } from "../kits/premium";
import { BRAND, CTA, DURATION, FROM, HIT, HOOK, LATER, LIMIT, MAIN, PLAN, RESET, SEND, SPLIT, WARM } from "./timing";

type Cue = { t: number; name: string; db: number; pitch?: number };

const MOVE_DOWN = SPLIT.alag - 8;

export const buildCues = () => {
  const cues: Cue[] = [];
  const add = (frame: number, name: string, db: number, pitch = 0) => cues.push({ t: Math.round((Math.max(0, frame) / 30) * 1000) / 1000, name, db, ...(pitch ? { pitch: Math.round(pitch * 100) / 100 } : {}) });

  add(2, "07-rustle", -30);
  add(HOOK.chai - 4, "06-sheet", -31);
  add(HOOK.badi, "r6-marker-short-1", -27);

  add(PLAN.poori + 2, "r6-marker-2", -27);
  for (let k = 0; k < 11; k++) add(PLAN.poori + 2 + k * 4, k % 2 ? "11-plop" : "r6-pop-1", -32, ((k * 5) % 7) * 0.14 - 0.4);
  add(PLAN.ek, "r6-marker-3", -27);
  add(PLAN.saath + 6, "r6-marker-short-2", -28);

  add(FROM.aur - 6, "07-sheet", -26);
  add(FROM.aur + 6, "06-slide", -30);
  let last = -9;
  typeTimes("sam@willowrig.co", FROM.company - 2, 15, "from").forEach((t, i) => {
    if (t - last < 2) return;
    last = t;
    add(t, `r6-key-${(i % 4) + 1}`, -31);
  });
  add(FROM.main - 2, "13-marker-short", -28);

  add(SEND.send - 12, "06-slide", -30, -0.3);
  add(SEND.press, "r6-click-1", -23);
  add(SEND.press + 4, "r6-send-1", -22);
  add(SEND.aur, "14-whoosh", -20);
  add(SEND.aur + 2, "07-rustle", -22);
  add(SEND.aur + 10, "r6-whoosh-2", -22, 0.4);
  add(SEND.toofan - 4, "12-thump", -18);
  add(SEND.toofan, "06-sheet", -24, 0.5);
  add(SEND.toofan + 8, "07-rustle", -26, -0.6);

  add(HIT.bounce, "07-stamp", -17);
  add(HIT.bounce + 2, "r6-thud-1", -22);
  add(HIT.spam, "06-stamp", -17, -0.5);
  add(HIT.spam + 2, "r6-spam-1", -24);
  for (let t = HIT.aur; t < RESET.ruko - 6; t += 18) add(t, "14-buzz", -27, ((t / 18) % 2) * 0.3);
  add(HIT.aur + 2, "11-bell", -27);
  add(HIT.invoice - 8, "r6-pop-2", -25);

  add(RESET.ruko, "13-slap", -22);
  add(RESET.desk, "12-wipe", -20);
  add(RESET.desk + 4, "07-rustle", -23);
  add(RESET.saaf, "15-sweep", -24);
  add(RESET.plan, "13-slap", -20, 0.4);
  add(RESET.plan + 2, "r6-marker-1", -28);
  add(RESET.banao, "r6-marker-short-1", -28);
  add(RESET.banao + 10, "r6-marker-short-2", -28);
  add(RESET.banao + 18, "r6-marker-short-3", -28);
  add(SPLIT.alag - 6, "r6-check-1", -25);

  add(MOVE_DOWN, "06-slide", -26);
  [0, 1, 2].forEach((k) => add(MOVE_DOWN + 2 + k * 6 + 6, "08-land", -24, k * 0.3));
  [SPLIT.teen, SPLIT.chhote, SPLIT.laptop].forEach((t, k) => add(t, `r6-tap-${k + 1}`, -28));

  add(WARM.har - 8, "06-slide", -28, 0.3);
  [WARM.warm, WARM.karega, WARM.roz, WARM.thoda, WARM.thoda2, LIMIT.koi, LIMIT.nahi].forEach((t, i) => add(t, "09-tick", -28, i * 0.12));
  [0, 1, 2].forEach((k) => add(LIMIT.limit + k * 4, k % 2 ? "12-click" : "r6-toggle-1", -26, k * 0.2));
  [0, 1, 2].forEach((k) => add(LIMIT.set + k * 3, "r6-check-2", -27, k * 0.25));

  add(MAIN.main - 10, "11-click", -28);
  add(MAIN.main - 8, "15-whoosh", -27);
  add(MAIN.invoices, "r6-pop-1", -27);
  add(MAIN.sirf, "13-slap", -20);
  add(MAIN.kaam - 4, "r6-pop-2", -28);
  add(MAIN.baat - 4, "r6-pop-3", -28);

  add(LATER.do - 8, "08-land", -22);
  Array.from({ length: 11 }, (_, k) => LATER.do + 2 + k * 4).forEach((t, k) => add(t, k % 2 ? "13-flip" : "09-flip", -30, ((k * 3) % 5) * 0.15 - 0.3));
  add(LATER.do + 46, "06-flip", -26);
  add(LATER.desk - 6, "14-whoosh", -26);
  add(LATER.do - 2, "06-slide", -27, -0.4);
  add(LATER.do + 4, "06-slide", -29, 0.3);
  [LATER.desk + 6, LATER.desk + 11, LATER.desk + 16].forEach((t, k) => add(t, "07-slap", -25, k * 0.2 - 0.2));
  add(LATER.sirf, "07-slap", -21);
  add(LATER.sirf + 2, "10-chime", -22);
  add(BRAND.yeh - 4, "14-whoosh", -25, 0.3);

  add(BRAND.setup, "13-slap", -22, 0.3);
  add(BRAND.setup + 4, "12-snap", -26);
  add(BRAND.setup + 8, "r6-check-1", -27);

  add(CTA.free - 10, "11-whoosh", -22);
  add(CTA.free - 6, "07-sheet", -24);
  add(CTA.free, "05-sting", -25);
  add(CTA.karo, "r6-click-2", -26);
  add(CTA.kare + 6, "r6-marker-short-3", -28);
  return cues.filter((c) => c.t * 30 < DURATION).sort((a, b) => a.t - b.t);
};

export const SHOTS = [
  { id: "hook", from: 0, to: PLAN.aaj - 1, what: "Top-down, close over Sam's paper-craft desk on a kraft paper mat. A big yellow sticky note is stuck on the cardstock laptop: Cold email: Poori list. Ek saath. A paper chai cup with a curling paper steam ribbon sits at the bottom left, a paper phone at the bottom right, paper clips, an index card and a washi tape roll around. The camera nudges to the chai and back, then pushes onto the sticky as a red marker underlines Cold email." },
  { id: "plan", from: PLAN.aaj, to: FROM.aur - 1, what: "On Poori list the red marker double-underlines the line and a pile of paper envelopes stacks up on the keyboard deck, one every two frames; on Ek saath the marker circles the line and adds an exclamation mark." },
  { id: "from-line", from: FROM.aur, to: SEND.send - 11, what: "The sticky peels off to the corner, revealing the laptop's printed screen card: Naya campaign, From, To: Poori list, quick question about onboarding, a blue paper Send button. The camera pushes in as sam@willowrig.co is typed into From and an amber marker swipes over willowrig.co." },
  { id: "send", from: SEND.send - 10, to: SEND.aur - 1, what: "A cut-paper hand in a blue sleeve rises from the bottom and presses Send; the screen card swaps to Sab ko bhej diya with a row of red envelope chips filling." },
  { id: "toofan", from: SEND.aur, to: HIT.bounce - 1, what: "The camera pulls wide and a flurry of forty paper envelopes bursts off the laptop and the pile in stop motion, spinning and lifting with big shadows before landing all over the desk; the desk gives a short gentle shake, the chai steam whips and the parked sticky flaps." },
  { id: "stamps", from: HIT.bounce, to: HIT.aur - 1, what: "A red cardstock BOUNCE stamp flaps down over the mess on Bounce, then a SPAM stamp on Spam; behind them the screen card has turned red: Delivery failed, Priya Nair, Daniel Okafor, Maya Chen." },
  { id: "call", from: HIT.aur, to: RESET.ruko - 1, what: "The camera pans down to the paper phone, which rocks gently with paper ring arcs (no flashing): Daniel calling. A white call card pops up above it: Daniel Okafor, client, Invoice kahan hai?" },
  { id: "sweep", from: RESET.ruko, to: RESET.plan - 1, what: "On Ruko the camera pulls back over the whole mess and a big flat paper hand in a red sleeve enters from the left; on Desk saaf karo it sweeps right, pushing envelopes, stamps, the call card, the phone and the old sticky off frame. The laptop's screen card swaps to a fresh blank card." },
  { id: "new-plan", from: RESET.plan, to: MOVE_DOWN - 1, what: "A mint sticky slaps onto the clean laptop and is written live: Naya plan, Alag domains, Warm-up, Limit, with a green tick in the Alag domains box." },
  { id: "three-laptops", from: MOVE_DOWN, to: WARM.har - 1, what: "The sticky flies off, the big laptop slides down out of the way and three small paper laptops slide in one after another, their screen cards reading trywillowrig.com, getwillowrig.io and willowrig.email; each one bumps on Teen, chhote, laptop. Captions move to the top so the rows stay clear." },
  { id: "warm-up", from: WARM.har, to: LIMIT.limit - 1, what: "The laptops shift left and a paper Warm-up thermometer and a Limit dial slide in beside each; on warm-up, karega, Roz, thoda, thoda the thermometers fill one segment at a time from cool blue toward warm orange while the envelope chips on each screen grow by one." },
  { id: "limit", from: LIMIT.limit, to: MAIN.main - 9, what: "Each navy dial knob snaps into the green zone, the Limit tabs turn mint, and the thermometers keep stepping slowly through Koi jaldbaazi nahi." },
  { id: "main-domain", from: MAIN.main - 8, to: LATER.do - 9, what: "The camera pans down to the big laptop: its screen card shows From sam@willowrig.co and a green sirf invoices sticker slaps onto the lid, then Invoice Linden, Contract Kestrel and Team update rows tick in." },
  { id: "two-weeks", from: LATER.do - 8, to: LATER.desk - 1, what: "A paper tear-off calendar drops onto the desk and its pages flip in 2D, Hafta ek Som to Ravi, Hafta do Som to Guru, landing on Do hafte baad in red handwriting." },
  { id: "replies", from: LATER.desk, to: BRAND.yeh - 1, what: "The calendar flies off and reply cards pile up in a neat cascade: Priya Nair, Daniel Okafor, Maya Chen, Arjun Mehta, then the hero card from Ananya Iyer: Timing perfect hai. Is hafte baat karein? The small laptops' screens turn green behind." },
  { id: "brand", from: BRAND.yeh, to: CTA.free - 11, what: "A compact Mailinfra card with the logo lands on the pile and is paper-clipped on: Alag domains, Warm-up on, Limit set, Main domain safe, each with a green tick." },
  { id: "cta", from: CTA.free - 10, to: DURATION - 1, what: "A big layered paper banner unrolls across the desk with blue notched tails: the Mailinfra logo, Free mein start karo at hero size, a blue mailinfra.co tag, and Paise tab, jab kaam kare appearing word by word with a green marker underline; the chai steam keeps curling to the end." },
];

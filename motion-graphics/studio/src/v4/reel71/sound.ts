import { DURATION, T, w } from "./timing";

type Cue = { t: number; name: string; db: number; pitch?: number };

export const buildCues = () => {
  const cues: Cue[] = [];
  const add = (frame: number, name: string, db: number, pitch?: number) => cues.push({ t: Math.round((Math.max(0, frame) / 30) * 1000) / 1000, name, db, ...(pitch ? { pitch } : {}) });
  add(0, "r6-spam-1", -19);
  add(4, "r6-whoosh-1", -24, -1);
  add(T.plate, "r6-whoosh-2", -25, -0.5);
  add(T.oneDomain, "r6-click-1", -25);
  add(T.fullSpeed, "r6-whoosh-3", -20);
  add(T.fullSpeed + 13, "r6-thud-1", -19);
  add(T.freeze, "r6-click-2", -24, -1);
  add(T.blink, "r6-tap-1", -29, 0.5);
  add(T.blink + 9, "r6-tap-2", -29, 0.9);
  add(T.arrive, "r6-whoosh-1", -21);
  add(T.stop - 4, "r6-thud-2", -20, 0.5);
  add(T.spam, "r6-spam-2", -16);
  add(T.invoices, "r6-whoosh-2", -24, -1);
  [0, 7, 14].forEach((d, i) => add(T.invoiceHit + d, `r6-tap-${i + 1}`, -28, -0.6 + i * 0.3));
  add(T.recalc, "r6-click-1", -25, 0.6);
  add(T.recalc + 4, "r6-whoosh-3", -21, 0.4);
  add(T.recalc + 8, "r6-riser-1", -24);
  add(T.sideRoad, "r6-check-1", -24);
  add(T.peel, "r6-whoosh-1", -25, 1);
  T.branches.forEach((at, i) => add(at, `r6-pop-${i + 1}`, -24, i * 0.5));
  add(T.slow, "r6-whoosh-2", -24, 0.5);
  add(w(34) - 8, "r6-toggle-1", -24);
  [0, 5, 10].forEach((d, i) => add(T.warm - 4 + d, `r6-check-${(i % 2) + 1}`, -25, i * 0.4));
  add(T.hold, "r6-click-2", -25, 0.5);
  add(T.safe + 14, "r6-tap-3", -28);
  add(T.no, "r6-click-1", -25, -0.8);
  add(T.slower, "r6-pop-1", -26, -0.8);
  add(T.home + 2, "r6-whoosh-1", -23, -0.8);
  add(T.home + 32, "r6-thud-1", -20, 0.8);
  add(T.scratch, "r6-check-2", -22);
  add(T.scratch + 11, "r6-notify-1", -25, 1);
  add(T.arrived, "r6-whoosh-3", -22);
  add(T.inbox, "r6-check-1", -21, -0.6);
  T.replies.forEach((at, i) => add(at + 1, i % 2 ? "r6-notify-1" : "r6-notify-2", -21, i * 0.5));
  add(T.route, "r6-whoosh-2", -23);
  add(T.brand, "r6-pop-2", -26);
  add(T.start, "r6-pop-3", -23);
  add(T.url, "r6-pop-1", -25, 0.4);
  add(T.offer, "r6-check-2", -24, 0.5);
  add(T.press, "r6-click-2", -24);
  return cues.sort((a, b) => a.t - b.t);
};

export const buildShots = () => {
  const beats: [string, number, string][] = [
    ["hook", 0, "Chase view of the envelope van from willowrig.co speeding down a night avenue toward a lit SPAM gate; the red banner already reads Spam ahead."],
    ["one-domain", T.plate, "Camera pushes in on the van and its willowrig.co plate; the banner turns ink: You have chosen one domain."],
    ["full-speed", T.fullSpeed, "Lens widens, streaks stretch and a dial wraps the van, its pointer slamming to Too fast; red banner full speed."],
    ["hm", T.freeze, "Cut to the front of the van frozen in the road, headlights blinking twice, the banner only says Hm."],
    ["arrived", T.arrive, "The van skids to a barrier in a dark dead-end lot of parked envelopes; the unlit sign waits behind it."],
    ["spam", T.spam, "The SPAM sign flickers on, the lot floods red and the banner slams to Spam."],
    ["invoices", T.invoices, "Close on three parked envelopes, Invoice in front, Hiring and Support behind, their lamps waking one by one."],
    ["recalculating", T.recalc, "Overhead map swings round while the van reverses and its red route is swallowed."],
    ["side-road", T.sideRoad, "A green route peels off the main road and the first sending van takes it."],
    ["domains", T.domains, "Three green side roads, each with its own van and road sign: trywillowrig.com, getwillowrig.io, willowrig.email; the main van backs away home."],
    ["warm-up", T.slow, "Three vans crawl toward camera under the Mailinfra panel; warm-up switches on and each domain turns from Warming to Healthy."],
    ["slower", T.hold, "Same dial as before, now easing into the green; a snail overtakes the van while the banner says No, slower."],
    ["parked-home", T.home, "The garage door rolls up on the main domain van, asleep in warm light; a glint sweeps across it on Not a scratch."],
    ["arrived-inbox", T.arrived, "The three vans pull up at the brick inbox building; the banner reads arrived."],
    ["replies", T.inbox, "The Inbox sign lights up and three replies land one after another."],
    ["route-by", T.route, "The arrival card slides up: Route by Mailinfra, three domains Healthy."],
    ["offer", T.start, "The card becomes the call to action: Start free button, mailinfra.co, Only pay when it works; one press on the button, then a calm hold."],
  ];
  return beats.map(([id, from, what], i) => ({ id, from, to: (beats[i + 1]?.[1] ?? DURATION) - 1, what }));
};

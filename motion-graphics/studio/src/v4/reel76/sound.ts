import { BRAND, COSTLY, DARK, DURATION, FACT, HOOK, MAIN, NEXT, OFFER, PANEL, REPLY, SENDER, SLAM_ONE, SLAM_TWO, TRAP, WARM } from "./timing";

type Cue = { t: number; name: string; db: number; pitch?: number };

export const buildCues = () => {
  const cues: Cue[] = [];
  const add = (frame: number, name: string, db: number, pitch?: number) => cues.push({ t: Math.round((Math.max(0, frame) / 30) * 1000) / 1000, name, db, ...(pitch ? { pitch } : {}) });
  add(HOOK.myth, "r6-click-1", -26, -0.8);
  add(HOOK.fact, "r6-click-2", -26, 0.6);
  add(SLAM_ONE.hit - 6, "r6-whoosh-1", -22, 0.4);
  add(SLAM_ONE.hit, "r6-thud-2", -16, -0.6);
  add(SLAM_ONE.hit + 1, "r6-spam-1", -18);
  add(SENDER.flip + 1, "r6-whoosh-3", -23);
  add(SENDER.from, "r6-marker-2", -26);
  add(NEXT.cut + 1, "r6-toggle-1", -25, -0.8);
  add(NEXT.land - 8, "r6-whoosh-2", -24);
  add(NEXT.land, "r6-thud-1", -20);
  add(NEXT.fire, "r6-send-1", -21, -0.6);
  add(NEXT.fire + 2, "r6-pop-1", -24, -1);
  add(NEXT.fire + 8, "r6-send-2", -23, 0.4);
  add(SLAM_TWO.hit - 6, "r6-whoosh-1", -22);
  add(SLAM_TWO.hit, "r6-thud-2", -16, -0.8);
  add(SLAM_TWO.hit + 1, "r6-spam-2", -18);
  add(WARM.flip + 1, "r6-whoosh-3", -23, 0.4);
  WARM.steps.forEach((at, i) => add(at + 4, `r6-pop-${(i % 3) + 1}`, -27, Math.min(1, -0.4 + i * 0.22)));
  add(MAIN.cut - 1, "r6-toggle-1", -25, -0.6);
  add(MAIN.land - 7, "r6-whoosh-2", -24, -0.4);
  add(MAIN.land, "r6-thud-1", -20, -0.4);
  add(COSTLY.cut + 4, "r6-riser-1", -24);
  add(COSTLY.hit, "r6-thud-2", -16, -1);
  add(COSTLY.hit + 1, "r6-spam-1", -16, -0.6);
  add(TRAP.email - 1, "r6-toggle-1", -23, -1);
  add(TRAP.email + 4, "r6-whoosh-1", -23, -0.8);
  add(TRAP.invoice + 7, "r6-thud-1", -20, 0.4);
  add(TRAP.drop, "r6-toggle-1", -22, -0.8);
  add(TRAP.drop + 3, "r6-whoosh-2", -22, -0.8);
  add(TRAP.shut, "r6-thud-2", -18, 0.4);
  add(DARK.spot, "r6-click-1", -24, -1);
  add(FACT.hit - 5, "r6-whoosh-3", -24, -0.5);
  add(FACT.hit, "r6-thud-1", -18, 0.8);
  add(FACT.hit + 2, "r6-check-1", -21);
  add(PANEL.rise, "r6-whoosh-2", -23, 0.3);
  PANEL.rows.forEach((at, i) => add(at + 1, `r6-check-${(i % 2) + 1}`, -25, i * 0.4));
  add(PANEL.toggle + 1, "r6-toggle-1", -23, 0.4);
  PANEL.steps.forEach((at, i) => add(at + 9, `r6-pop-${((i + 1) % 3) + 1}`, -28, Math.min(1, -0.4 + i * 0.22)));
  add(REPLY.lower + 2, "r6-whoosh-3", -25, -0.6);
  add(REPLY.flip + 1, "r6-whoosh-2", -23, 0.6);
  add(REPLY.flip + 8, "r6-notify-2", -20);
  add(BRAND.cut, "r6-click-2", -24, -0.4);
  BRAND.rows.forEach((at, i) => add(at + 2, `r6-check-${((i + 1) % 2) + 1}`, -25, i * 0.4));
  add(OFFER.cut, "r6-whoosh-3", -23, 0.4);
  add(OFFER.url, "r6-pop-2", -24);
  add(OFFER.pay, "r6-pop-3", -26);
  add(DURATION - 36, "r6-click-2", -27);
  return cues.sort((a, b) => a.t - b.t);
};

export const buildShots = () => {
  const beats: [string, number, string][] = [
    ["hook", 0, "Quiz stage: the first claim card stands over two huge buzzers and a mallet hovers over the red Myth dome, its shadow across the word."],
    ["slam-one", SLAM_ONE.cut, "Close on the red dome: the mallet slams it, it squashes and lights up, the whole set turns red."],
    ["sender", SENDER.cut, "The card rises on two rods and flips to the email header, then sam@willowrig.co is marked in solid red."],
    ["next-claim", NEXT.cut, "The card drops through the hatch, the light wall says Agla, the second claim lands and envelopes shoot out from both sides."],
    ["slam-two", SLAM_TWO.hit, "Second slam in the wide view: red flash, envelopes raining through it."],
    ["warm-up", WARM.cut, "The card flips to Warm-up and seven steps fill one at a time with the voice."],
    ["main-domain", MAIN.cut, "The third claim lands: Main domain se bhejo, trust zyada milega?"],
    ["costly", COSTLY.cut, "Tilted close view, the lights sink while the mallet rises, then the heaviest slam."],
    ["trapdoor", TRAP.cut, "The hatch marked SPAM swallows the claim, an invoice from willowrig.co lands on it, teeters and falls through too."],
    ["dark", DARK.cut, "Lights out, one spot on the green Fact dome that nobody has pressed."],
    ["fact", FACT.hit, "The green dome is pressed for the first time and a green wave runs through the set."],
    ["panel", PANEL.cut, "The Mailinfra panel rises out of the same hatch: three sending domains turn Healthy, Warm-up switches on and fills slowly."],
    ["reply", REPLY.cut, "A sealed envelope is lowered in and flips to a reply from Priya Nair."],
    ["mailinfra", BRAND.cut, "The light wall behind the stage lights up with Mailinfra and ticks Domains, Warm-up and Replies."],
    ["offer", OFFER.cut, "The light wall carries Free mein start karo, mailinfra.co, Paise tab, jab kaam kare over the glowing green dome."],
  ];
  return beats.map(([id, from, what], i) => ({ id, from, to: (beats[i + 1]?.[1] ?? DURATION) - 1, what }));
};

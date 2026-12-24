import { BRAND, CTA, DONE, DURATION, FILTER, HOOK, INVOICE, MENU, ONCE, REPLY, SAFE, SPLIT, TIP, WAIT, WARM } from "./timing";

type Cue = { t: number; name: string; db: number; pitch?: number };

export const buildCues = () => {
  const cues: Cue[] = [];
  const add = (frame: number, name: string, db: number, pitch?: number) => cues.push({ t: Math.round((Math.max(0, frame) / 30) * 1000) / 1000, name, db, ...(pitch ? { pitch: Math.round(pitch * 100) / 100 } : {}) });
  add(0, "05-bloom", -27);
  add(2, "15-whir", -30);
  add(HOOK.still, "r6-tap-1", -30);
  const flips = [WAIT.flip, TIP.flip, ONCE.flip, FILTER.flip, INVOICE.flip, WARM.flip, SAFE.flip, REPLY.flip, BRAND.flip];
  flips.forEach((t, i) => add(t - 6, "06-flip", -25, ((i % 3) - 1) * 0.4));
  add(TIP.open, "05-sting", -24);
  add(ONCE.flip + 2, "r6-whoosh-1", -24);
  add(ONCE.rush, "15-whir-short", -25, 0.6);
  add(ONCE.rush + 4, "r6-riser-1", -24);
  add(ONCE.full, "r6-check-1", -26);
  add(FILTER.filter, "r6-whoosh-2", -26, -0.5);
  add(FILTER.snap, "08-fail", -19);
  add(FILTER.snap + 1, "r6-spam-2", -18);
  add(FILTER.snap + 2, "r6-thud-1", -19);
  add(INVOICE.stamp, "06-stamp", -20);
  add(INVOICE.stamp + 1, "r6-spam-1", -22);
  add(INVOICE.refill + 6, "14-suck", -27);
  add(MENU.cut, "12-click", -24);
  add(MENU.select, "r6-click-1", -26);
  add(MENU.press, "r6-toggle-1", -23);
  add(MENU.press + 6, "10-swell", -24);
  add(SPLIT.cut, "r6-whoosh-3", -25);
  SPLIT.lit.forEach((t, i) => add(t, `r6-pop-${(i % 3) + 1}`, -26, i * 0.4));
  WARM.steps.forEach((t, i) => add(t, i % 2 ? "08-tick" : "05-tick", -30 + (i % 3) * 0.5, (i % 5) * 0.2));
  add(SAFE.shield, "15-sweep", -24);
  add(SAFE.shield + 14, "r6-check-2", -26);
  add(DONE.at, "10-green", -21);
  add(DONE.full, "10-chime", -21);
  add(DONE.full + 10, "r6-check-1", -26);
  add(REPLY.body - 2, "r6-notify-1", -19);
  BRAND.rows.forEach((t, i) => add(t + 4, `r6-check-${(i % 2) + 1}`, -26, i * 0.2));
  add(CTA.cut, "r6-whoosh-1", -26, 0.3);
  add(CTA.start, "09-ding", -24, 0.5);
  add(CTA.url, "r6-pop-3", -25);
  add(CTA.url + 10, "r6-marker-short-2", -28);
  add(CTA.pay, "r6-pop-1", -28);
  add(DURATION - 40, "r6-tap-2", -33);
  return cues.sort((a, b) => a.t - b.t);
};

export const buildShots = () => {
  const beats: [string, number, string][] = [
    ["hook", 0, "Game loading screen over night key art: a castle marked willowrig.co pours envelopes into the sky. Huge Sending... title with a spinning envelope emblem, a tip card with an hourglass (Replies may take a while to load.), the gold progress bar most of the way full, From willowrig.co, Almost there."],
    ["still-sending", HOOK.still, "The title rolls to Still sending..., the bar crawls."],
    ["waiting", WAIT.flip, "The tip card flips: an empty Replies tray with a cobweb, You've been here, right? Waiting for replies that never load."],
    ["pro-tip", TIP.flip, "The card flips gold, PRO TIP: a treasure chest opens with light, Here's the tip nobody shows you."],
    ["all-at-once", ONCE.flip, "Title Sending everything...: the castle blasts envelopes out, a dense river of mail crosses the art, the bar rushes to full, chip From willowrig.co, Finishing."],
    ["filter", FILTER.flip, "The card flips red, WARNING: a funnel with envelopes, a red SPAM vortex and signpost open in the art and the mail stream bends into it."],
    ["snap", FILTER.snap, "Decisive: the full bar snaps backwards to empty with a red trail, the title slams Spam., the spinner stalls red, the funnel gets a SPAM stamp, the sky reddens."],
    ["invoices", INVOICE.flip, "The card flips to Now loading in spam: an invoice stamped SPAM; the bar refills in red, Invoices, Loading in spam; amber invoice papers fall into the vortex."],
    ["restart", MENU.cut, "Pause menu over the dimmed screen: Paused, Resume, Restart, Quit; the gold selector slides to Restart and presses while the art turns from night to dawn."],
    ["domains", SPLIT.cut, "New loading screen at dawn, Loading...: three towers in mint, sky and violet stand beside the castle sending a slow trickle of mail; the bar is three segments labelled trywillowrig.com, getwillowrig.io, willowrig.email, each lights up."],
    ["warm-up", WARM.flip, "Title Warming up..., the card shows a sun and weekday bars; the three segments fill one small step at a time, A little each day."],
    ["main-safe", SAFE.flip, "The castle gets a glowing shield dome, the card shows the castle under a shield, Your main domain stays out of it, chip willowrig.co stays safe."],
    ["complete", DONE.at, "Loading complete. in green: the segments fill and turn green with a glow, the spinner becomes a check mark."],
    ["reply", REPLY.flip, "The card flips to YOU HAVE A REPLY: Daniel Okafor, Re: quick question about onboarding, a bubble Perfect timing. Friday?; gold reply envelopes fly back to the castle."],
    ["mailinfra", BRAND.flip, "Title Mailinfra does the loading for you., the card flips to the Mailinfra panel: three sending domains Healthy, willowrig.co Protected; the logo sits top left."],
    ["press-start", CTA.cut, "Title screen: Start free, mailinfra.co underlined in gold, You only pay once it's working. in serif, a breathing Press to start button and the full green bar, Ready."],
  ];
  return beats.map(([id, from, what], i) => ({ id, from, to: (beats[i + 1]?.[1] ?? DURATION) - 1, what }));
};

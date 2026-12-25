import { ASK, CHECK, CLOSE, CTA, DURATION, FIX, HOOK, MORNING, OPEN, PHONE, TREE } from "./timing";

type Cue = { t: number; name: string; db: number; pitch?: number };

export const buildCues = () => {
  const cues: Cue[] = [];
  const add = (frame: number, name: string, db: number, pitch?: number) => cues.push({ t: Math.round((Math.max(0, frame) / 30) * 1000) / 1000, name, db, ...(pitch ? { pitch } : {}) });
  const typing = (times: number[], seed: number) => {
    let last = -9;
    times.forEach((t, i) => {
      if (t - last < 2) return;
      last = t;
      add(t, `r6-key-${((i + seed) % 4) + 1}`, -31 + (i % 3), ((i * 7 + seed) % 5) * 0.2 - 0.4);
    });
  };
  add(0, "r6-room-1", -30);
  add(HOOK.reveal, "r6-whoosh-1", -30, -0.6);
  add(HOOK.drift + 4, "r6-whoosh-3", -27, -0.5);
  typing(ASK.times, 0);
  add(ASK.enter, "10-return", -26);
  add(CHECK.copy, "15-tick", -30);
  add(CHECK.copyDone, "r6-check-1", -25);
  add(CHECK.list, "15-tick", -30, 0.3);
  add(CHECK.listDone, "r6-check-2", -25, 0.4);
  add(CHECK.domain, "15-tick", -30, 0.6);
  add(CHECK.stall, "15-whir-short", -30, -1);
  add(TREE.scroll, "r6-whoosh-1", -28, 0.5);
  TREE.kids.forEach((t, i) => add(t, "r6-pop-1", -27, i * 0.4));
  add(TREE.root, "12-click", -26);
  add(TREE.join, "06-ruler", -28);
  add(TREE.flag, "r6-spam-1", -21);
  add(TREE.up, "14-whoosh", -26, -0.6);
  add(TREE.rootRed, "r6-thud-1", -18);
  add(TREE.rootRed + 1, "10-error", -24);
  TREE.tags.forEach((t, i) => add(t, "06-hit", -25, -0.3 + i * 0.4));
  add(FIX.prompt, "15-tick", -31);
  typing(FIX.times, 2);
  add(FIX.enter, "10-return", -25, 0.3);
  add(FIX.panel, "r6-pop-2", -25);
  FIX.bars.forEach((t, i) => add(t, "15-whir-short", -29, i * 0.5));
  FIX.records.forEach((t, i) => {
    add(t + 1, "r6-check-1", -27, i * 0.3);
    add(t + 13, "r6-check-2", -24, 0.2 + i * 0.3);
  });
  add(FIX.warm, "10-swell", -27);
  add(CLOSE.pull, "r6-whoosh-2", -26, -0.4);
  add(CLOSE.shut - 2, "15-clunk", -20);
  add(CLOSE.shut, "r6-thud-2", -22);
  add(MORNING.lampOff, "11-click", -25);
  add(MORNING.dawn + 6, "r6-riser-1", -30);
  add(PHONE.cut, "15-thunk", -27, 0.5);
  add(PHONE.wake, "r6-tap-1", -28);
  add(PHONE.card, "r6-notify-1", -21);
  add(PHONE.card + 8, "10-chime", -23);
  add(OPEN.cut, "r6-whoosh-3", -26, 0.4);
  add(OPEN.lidEnd, "12-click", -27);
  [CTA.typeUrl, CTA.typePay, CTA.typeIt].forEach((t, i) => add(t, "15-tick", -31, i * 0.3));
  add(CTA.logo, "r6-pop-1", -24);
  add(CTA.free, "10-green", -23);
  add(CTA.url, "r6-pop-3", -25);
  add(CTA.pay, "r6-pop-2", -28, 0.3);
  return cues.filter((c) => c.t * 30 < DURATION).sort((a, b) => a.t - b.t);
};

export const buildShots = () => {
  const beats: [string, number, string][] = [
    ["empty-office", 0, "Night, an empty office: one laptop on a desk under a single desk lamp, city lights through the window behind, empty desks in silhouette. Close on the laptop's terminal: replies, and under it none in a big glowing red block, after send --all, sent to the whole list; a blinking cursor."],
    ["reveal", HOOK.reveal, "The camera pulls back from the screen to show the whole empty office around the one lit laptop."],
    ["push-in", HOOK.drift, "The camera pushes into the laptop until the terminal window fills the frame; the keyboard stays visible below."],
    ["ask", ASK.times[0]!, "The question is typed at the prompt in huge monospace with a real typing rhythm while the keys light up: why is nobody replying?"],
    ["checks", CHECK.copy, "Checks stream out: copy, fine in green; list, fine in green; domain spins, then stalls and goes quiet."],
    ["tree", TREE.scroll, "The output scrolls and a dependency tree draws out: cold email, invoices and password resets, then the trunk joins them to willowrig.co."],
    ["flagged", TREE.flag, "Decisive: a red flag lands on cold email and the red climbs the trunk to willowrig.co, which flips red with a jolt, then runs down to invoices and password resets, both at risk."],
    ["fix", FIX.prompt, "A new prompt: fix it. A Mailinfra panel opens and provisions three sending domains with block progress bars."],
    ["records", FIX.records[0], "Each bar turns into its records row: spf, dkim and dmarc tick green, and each domain gets a green tick."],
    ["warm-up", FIX.warm, "Warming up, slowly: an amber block bar crawls along."],
    ["close", CLOSE.pull, "The camera pulls back to the whole desk and the lid closes; the screen light leaves the room."],
    ["morning", MORNING.dawn, "The lamp clicks off and morning light rises over the city and the desk."],
    ["reply", PHONE.cut, "Hard cut, top-down on the desk in sunlight: the phone sits on its dim lock screen, brightens and a notification from Nora Lind lands: Funny timing, we need this. Call Monday?"],
    ["cta", OPEN.cut, "Back at the laptop in morning light: the lid opens, the terminal reads replies Nora Lind in green, and as it opens the terminal is already printing the Mailinfra logo, start free, mailinfra.co, pay once it works, at hero size; each line pulses as it is spoken and mailinfra.co gets underlined with a blinking block cursor. Hold."],
  ];
  return beats.map(([id, from, what], i) => ({ id, from, to: (beats[i + 1]?.[1] ?? DURATION) - 1, what }));
};

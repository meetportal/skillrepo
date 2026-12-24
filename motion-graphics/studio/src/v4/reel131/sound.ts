import { ACQUIT, APPEAL, BRIEF, DOCK, DURATION, EXA, EXB, EXC, GUILTY, HOOK, LINES, LOG, MAIN, RECORD, RELEASE, REPLY, SENTENCE } from "./timing";

type Cue = { t: number; name: string; db: number; pitch?: number };

export const buildCues = () => {
  const cues: Cue[] = [];
  const add = (frame: number, name: string, db: number, pitch?: number) => cues.push({ t: Math.round((Math.max(0, frame) / 30) * 1000) / 1000, name, db, ...(pitch ? { pitch } : {}) });
  add(0, "r6-room-1", -30);
  HOOK.raps.forEach((r, i) => {
    add(r, `r6-thud-${i + 1}`, -17, i ? 0.4 : -0.4);
    add(r, "r6-tap-1", -24, -0.8);
  });
  add(DOCK.cut, "r6-whoosh-3", -27, -0.3);
  add(DOCK.tag, "r6-tap-2", -27, 0.3);
  add(DOCK.charge, "r6-whoosh-2", -27, 0.5);
  add(DOCK.spam, "r6-thud-2", -18, -0.6);
  add(DOCK.spam, "r6-spam-1", -19);
  add(EXA.cut, "r6-whoosh-1", -26);
  add(EXA.tag, "r6-tap-3", -27, -0.4);
  add(EXA.circle, "r6-marker-1", -24);
  add(EXA.note, "r6-marker-2", -26, 0.3);
  add(EXB.cut, "r6-whoosh-3", -26, 0.4);
  add(EXB.tag, "r6-tap-1", -27, 0.2);
  add(EXB.bracket, "r6-marker-3", -25);
  add(EXB.day, "r6-tap-2", -25, -0.5);
  add(EXB.circle, "r6-thud-1", -21, 0.6);
  add(GUILTY.cut - 6, "r6-riser-1", -24);
  add(GUILTY.hit, "r6-thud-2", -15, -1);
  add(GUILTY.hit, "r6-spam-2", -17);
  add(SENTENCE.flip, "r6-whoosh-1", -22, -0.4);
  SENTENCE.stamps.forEach((s, i) => add(s, `r6-thud-${(i % 2) + 1}`, -21, ((i % 3) - 1) * 0.4));
  add(SENTENCE.stamps[5], "r6-spam-1", -21, 0.3);
  add(SENTENCE.invoice - 14, "r6-pop-1", -25, -0.5);
  add(APPEAL.cut, "r6-whoosh-3", -28, -0.6);
  [0, 12, 24].forEach((d, i) => add(APPEAL.sign + d, `r6-marker-short-${i + 1}`, -27, i * 0.3));
  add(EXC.cut, "r6-whoosh-2", -26, -0.2);
  add(EXC.tag, "r6-tap-3", -27, 0.4);
  EXC.cards.forEach((c, i) => add(c, `r6-tap-${i + 1}`, -24, i * 0.4 - 0.4));
  add(EXC.only, "r6-marker-2", -25);
  add(LOG.cut, "r6-whoosh-1", -27, 0.4);
  LOG.rows.forEach((r, i) => add(r, `r6-pop-${(i % 3) + 1}`, -26, i * 0.25 - 0.5));
  add(LOG.limit, "r6-marker-1", -25, -0.3);
  add(LOG.tick, "r6-thud-1", -21, 0.3);
  add(LOG.tick + 1, "r6-check-1", -23);
  add(MAIN.cut, "r6-whoosh-3", -27);
  add(MAIN.stamp, "r6-thud-2", -19, 0.2);
  add(MAIN.stamp + 1, "r6-check-2", -23);
  add(ACQUIT.hit, "r6-thud-1", -15, -0.8);
  add(ACQUIT.hit + 1, "r6-check-1", -20, 0.4);
  add(RELEASE.gate, "r6-click-1", -24);
  add(RELEASE.stamp, "r6-thud-2", -19, 0.5);
  add(RELEASE.out, "r6-send-1", -22);
  add(REPLY.cut, "r6-whoosh-2", -25, 0.6);
  add(REPLY.land, "r6-tap-3", -22, -0.6);
  add(REPLY.land + 1, "r6-notify-1", -20);
  add(BRIEF.cut, "r6-tap-1", -24, -0.8);
  BRIEF.rows.forEach((r, i) => add(r, `r6-pop-${i + 1}`, -25, i * 0.3));
  add(BRIEF.rows[2] + 8, "r6-toggle-1", -23);
  add(RECORD.cut, "r6-whoosh-3", -27, 0.8);
  let last = -9;
  [LINES.start, LINES.url, LINES.pay].forEach((l) =>
    l.at.forEach((t, i) => {
      if (l.text[i] === " " || t - last < 2) return;
      add(t, `r6-key-${(i % 4) + 1}`, -29, ((i % 3) - 1) * 0.3);
      last = t;
    }),
  );
  return cues.sort((a, b) => a.t - b.t);
};

export const buildShots = () => {
  const beats: [string, number, string][] = [
    ["hook", 0, "Low angle on the judge's bench in hard window light: the backlit judge raps the gavel, brass nameplate The Spam Filter."],
    ["dock", DOCK.cut, "The defendant in the dock is a cold email addressed to Priya Nair; a Cold email tag drops, the charge card slides up and Spam is stamped on it."],
    ["exhibit-a", EXA.cut, "Exhibit A on an easel: the From line sam@willowrig.co, circled in red marker, main domain written above it."],
    ["exhibit-b", EXB.cut, "Exhibit B: the whole list, names and redacted rows bracketed in red, a Mon calendar card stamped All at once."],
    ["guilty", GUILTY.cut, "On the bench top the gavel slams on the block and Guilty is stamped on the verdict sheet; the room shakes and flashes red."],
    ["sentence", SENTENCE.cut, "Exhibit A flips to show every email from willowrig.co; Spam lands on each card in turn and the invoices pop forward."],
    ["appeal", APPEAL.cut, "The defence signs a Notice of Appeal; a court sketch hand writes Sam."],
    ["exhibit-c", EXC.cut, "Exhibit C, new evidence: three sending domain cards slide onto the board, cold email only written in green."],
    ["exhibit-d", LOG.cut, "Exhibit D, a Mailinfra warm-up log: each day's row of envelopes grows a little, the red limit line is never reached, Under the limit is stamped."],
    ["main-domain", MAIN.cut, "The main domain sits in the public gallery as a placard, willowrig.co, stamped Not involved."],
    ["not-guilty", ACQUIT.cut, "Same bench top: the gavel slams again and Not guilty is stamped in green."],
    ["release", RELEASE.cut, "Back in the dock the rail swings open, Inbox is stamped on the envelope and it leaves."],
    ["reply", REPLY.cut, "A bailiff's sketched arm delivers a reply card from Priya Nair: Case closed. Let's talk."],
    ["brief", BRIEF.cut, "The defence brief by Mailinfra: three sending domains turn Healthy and Warm-up switches on."],
    ["record", RECORD.cut, "The court record is typed: Start free, mailinfra.co, Pay once it works. Hold with dust in the light."],
  ];
  return beats.map(([id, from, what], i) => ({ id, from, to: (beats[i + 1]?.[1] ?? DURATION) - 1, what }));
};

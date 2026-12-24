import { BRAND, CLUE1, CLUE2, DURATION, FIX, HOOK, INV, LAST, MAIN, OFFER, REPLY, SPAM } from "./timing";

type Cue = { t: number; name: string; db: number; pitch?: number };

export const buildCues = () => {
  const cues: Cue[] = [];
  const add = (frame: number, name: string, db: number, pitch?: number) => cues.push({ t: Math.round((Math.max(0, frame) / 30) * 1000) / 1000, name, db, ...(pitch ? { pitch: Math.round(pitch * 100) / 100 } : {}) });
  const letters = (at: number, step: number, n: number, db: number, base = 0) => {
    for (let i = 0; i < n; i++) add(at + i * step, i % 2 ? "06-pen-short" : "07-scribble", db + (i % 3) * 0.6, base + ((i * 0.37) % 1) - 0.5);
  };
  add(0, "r6-room-1", -30);
  add(HOOK.title, "06-pen", -28);
  add(CLUE1.cam, "r6-whoosh-1", -27);
  CLUE1.lines.forEach((t, i) => add(t, "06-pen-short", -30, -0.4 + i * 0.3));
  add(SPAM.cam, "r6-whoosh-2", -27, -0.3);
  letters(SPAM.ink, SPAM.step, 4, -27);
  add(SPAM.ink + 22, "r6-spam-1", -20);
  add(CLUE2.cam, "r6-whoosh-3", -27);
  CLUE2.lines.forEach((t, i) => add(t, "06-pen-short", -30, 0.2 + i * 0.3));
  add(INV.cam, "r6-whoosh-1", -27, 0.4);
  letters(INV.ink, INV.step, 7, -27, -0.3);
  add(INV.loop, "06-pen", -24);
  add(INV.loop + 4, "r6-thud-1", -19);
  add(FIX.cam, "r6-whoosh-2", -27, 0.3);
  add(FIX.line, "06-pen-short", -29);
  add(FIX.row, "r6-whoosh-3", -28, -0.4);
  letters(FIX.domains, FIX.step, 7, -28, 0.3);
  add(FIX.domains + 44, "r6-check-1", -25);
  letters(FIX.warm, FIX.step, 5, -28, 0.5);
  add(FIX.warm + 30, "r6-check-2", -25, 0.3);
  letters(FIX.limits, FIX.step, 5, -28, 0.7);
  add(FIX.limits + 30, "r6-check-1", -25, 0.6);
  add(MAIN.clue, "r6-whoosh-1", -27, -0.2);
  MAIN.lines.forEach((t, i) => add(t, "06-pen-short", -30, -0.2 + i * 0.3));
  add(MAIN.cam, "r6-whoosh-2", -28);
  letters(MAIN.ink, MAIN.step, 9, -29, 0.2);
  add(MAIN.strike, "06-ruler", -22);
  add(LAST.clue, "r6-whoosh-3", -27, 0.2);
  LAST.lines.forEach((t, i) => add(t, "06-pen-short", -30, 0.4 + i * 0.3));
  add(LAST.cam, "r6-whoosh-1", -28, -0.3);
  letters(LAST.ink, LAST.step, 4, -27, 0.6);
  add(LAST.loop, "06-pen", -24, 0.4);
  add(LAST.loop + 14, "10-chime", -22);
  add(REPLY.lit, "r6-notify-1", -21);
  add(REPLY.card + 2, "r6-pop-1", -26);
  add(REPLY.second, "r6-notify-2", -23);
  add(REPLY.second + 2, "r6-pop-2", -27, 0.4);
  add(BRAND.cup, "06-slide", -25);
  add(BRAND.cam, "r6-whoosh-2", -28, 0.5);
  BRAND.ticks.forEach((t, i) => add(t + 3, `r6-check-${(i % 2) + 1}`, -25, i * 0.35));
  add(OFFER.cut, "r6-whoosh-3", -24, -0.5);
  add(OFFER.free, "07-scribble", -26);
  add(OFFER.free + 12, "06-pen", -27, 0.3);
  add(OFFER.url, "07-scribble", -26, 0.4);
  add(OFFER.url + 16, "06-pen", -27, 0.6);
  add(OFFER.under, "06-pen-short", -25);
  add(OFFER.pay, "07-scribble", -27, -0.3);
  add(OFFER.pay + 16, "06-pen-short", -28);
  return cues.sort((a, b) => a.t - b.t);
};

export const buildShots = () => {
  const beats: [string, number, string][] = [
    ["hook", 0, "A newspaper crossword on a café table in morning window light, seen close: Today's puzzle, Cold Email, difficulty Hard, the empty black and white grid below; a green fountain pen underlines the title."],
    ["first-across", CLUE1.cam, "The camera glides to the clue column: ACROSS, six, Where emails go when they're all sent from one domain, underlined in blue ink as it is read."],
    ["spam", SPAM.cam, "Back on the whole grid under the title: the pen inks SPAM across in red, one letter per square."],
    ["first-down", CLUE2.cam, "DOWN, two, What else goes there with them, underlined."],
    ["invoices", INV.cam, "The pen inks INVOICES down in red from the top row, ending on the S of SPAM, and rings the shared S; the red corner holds."],
    ["the-fix", FIX.cam, "ACROSS, four, The fix, underlined; DOMAINS goes in across in blue ink, then WARMUP and LIMITS down through it on the wide grid."],
    ["main-domain", MAIN.clue, "DOWN, one, What you never use for cold email; MAINDOMAIN is inked down the left edge and struck through with one red line."],
    ["inbox", LAST.clue, "ACROSS, two, Where the next email lands; INBOX goes in across the top in green and the pen circles it, the grid complete."],
    ["reply", REPLY.cut, "A phone lying on the paper lights up: Priya Nair, Re: quick question about onboarding, Love this. Coffee next week?, then Daniel Okafor, Yes, send me a few times."],
    ["mailinfra", BRAND.cam, "The coffee cup and its napkin slide off the bottom of the clue column, revealing a printed Mailinfra panel, fills in the hard ones.; the pen ticks Sending domains set up, Warm-up on, Main domain kept safe."],
    ["offer", OFFER.cut, "The camera sweeps up across the grid to the top margin, where the pen writes Start free, mailinfra.co underlined in green, Pay once it works.; the camera settles on the note, the title and the circled INBOX. Hold."],
  ];
  return beats.map(([id, from, what], i) => ({ id, from, to: (beats[i + 1]?.[1] ?? DURATION) - 1, what }));
};

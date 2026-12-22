import { random } from "remotion";
import { buildMarks } from "./marks";
import { DURATION, T } from "./timing";

export type Cue = { t: number; name: string; db: number; pitch?: number };

const jitter = (key: string) => Math.round((random(key) - 0.5) * 16) / 10;

export const buildCues = () => {
  const cues: Cue[] = [];
  const add = (frame: number, name: string, db: number, pitch = 0) => cues.push({ t: Math.round((Math.max(0, frame) / 30) * 1000) / 1000, name, db, ...(pitch ? { pitch } : {}) });
  const loud = new Set(["circle", "strike1", "strike2", "final"]);
  const tapped = new Set(["tap0", "tap1", "tap2"]);
  buildMarks()
    .filter((m) => m.at + m.dur > 0)
    .forEach((m, i) => {
      if (tapped.has(m.id)) return add(m.at, `r6-tap-${(i % 3) + 1}`, -28, jitter(m.id));
      const long = m.dur >= 13;
      add(m.at, `${long ? "r6-marker" : "r6-marker-short"}-${(i % 3) + 1}`, loud.has(m.id) ? -23 : long ? -28 : -27, jitter(m.id));
    });
  add(T.camSubject + 8, "r6-whoosh-1", -24, -0.5);
  add(T.whip + 3, "r6-whoosh-2", -20);
  add(T.circle + 14, "r6-thud-1", -18);
  add(T.invoiceIn, "r6-whoosh-3", -23);
  add(T.invoiceIn + 11, "r6-tap-2", -26, -0.8);
  add(T.invoiceOut + 2, "r6-whoosh-1", -23, 0.6);
  add(T.strikes[1] + 4, "r6-thud-2", -19, -0.4);
  add(T.cardIn, "r6-whoosh-2", -23, 0.4);
  add(T.cardIn + 12, "r6-tap-3", -26, -0.6);
  add(T.clipIn + 6, "r6-click-1", -25);
  add(T.warm + 6, "r6-check-1", -25);
  add(T.pace + 6, "r6-check-2", -25, 0.5);
  add(T.stamp - 26, "r6-riser-1", -26);
  T.slips.forEach((s, i) => add(s, `r6-pop-${i + 1}`, -24, i * 0.5));
  add(T.slips[2]! + 2, "r6-notify-1", -23);
  add(T.stamp, "r6-thud-1", -16, -0.6);
  add(T.tag + 5, "r6-tap-1", -25);
  add(T.tagClip + 5, "r6-click-2", -25, 0.4);
  add(T.pad, "r6-whoosh-3", -21, -0.4);
  add(T.pad + 12, "r6-tap-2", -25);
  return cues.sort((a, b) => a.t - b.t);
};

export const buildShots = () => [
  { id: "hook", from: 0, to: T.camSubject - 1, what: "Red pen already circling \"no replies?\" across the top margin of a printed cold email; underline, then an arrow into the page" },
  { id: "subject", from: T.camSubject, to: T.camFirst - 1, what: "Subject line underlined, ticked, \"nice.\" in the margin" },
  { id: "first", from: T.camFirst, to: T.camAsk - 1, what: "First sentence: Kestrel underlined, \"short. personal. fine.\" written on each spoken word" },
  { id: "ask", from: T.camAsk, to: T.camAll - 1, what: "The question mark circled, \"perfect!\" written big and underlined" },
  { id: "all-good", from: T.camAll, to: T.whip - 1, what: "Pull back on the approved page on the dark desk; the pen taps, puzzled" },
  { id: "from-line", from: T.whip, to: T.invoiceIn - 1, what: "Whip up to the From line; hard red circle around sam@willowrig.co, domain underlined" },
  { id: "invoice", from: T.invoiceIn, to: T.invoiceOut - 1, what: "A Willowrig invoice slides in, willowrig.co circled again, \"same domain!\"" },
  { id: "strike", from: T.invoiceOut, to: T.write - 1, what: "Invoice leaves; the address is struck out twice" },
  { id: "new-address", from: T.write, to: T.cardIn - 1, what: "sam@trywillowrig.com handwritten above the struck address" },
  { id: "setup", from: T.cardIn, to: T.fresh - 1, what: "Printed Mailinfra setup clipped to the page: three Healthy domains, warm-up and safe pace ticked by the pen" },
  { id: "same-email", from: T.fresh, to: T.payoff - 1, what: "Cut to a clean reprint, new From line highlighted, the same copy ticked line by line" },
  { id: "replies", from: T.payoff, to: T.tag - 7, what: "Three reply slips drop, green \"Replied\" stamp slams where \"no replies?\" was" },
  { id: "mailinfra", from: T.tag - 6, to: T.pad - 1, what: "Mailinfra \"Setup done\" slip clipped on top of the page" },
  { id: "cta", from: T.pad, to: DURATION - 1, what: "Mailinfra notepad sheet: \"Start free\", \"mailinfra.co\", \"Pay once it works\" in red pen; Start free circled like the hook; hold with the pen hovering" },
];

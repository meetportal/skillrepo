import { ARRIVE, BRAND, COLD, CTA, DURATION, HELD, HOOK, MAIN, NEW, ONE, TRACK } from "./timing";

type Cue = { t: number; name: string; db: number; pitch?: number };

export const buildCues = () => {
  const cues: Cue[] = [];
  const add = (frame: number, name: string, db: number, pitch?: number) => cues.push({ t: Math.round((Math.max(0, frame) / 30) * 1000) / 1000, name, db, ...(pitch ? { pitch } : {}) });
  const flip = COLD.everyone + 13;
  add(0, "10-chime", -21);
  add(HOOK.announcement, "15-tick", -30);
  add(ONE.all, "15-sweep", -26);
  add(ONE.one - 2, "11-whoosh", -27);
  add(TRACK.sales, "r6-pop-1", -26);
  add(TRACK.billing, "r6-pop-2", -26, 0.4);
  add(TRACK.hiring, "r6-pop-3", -26, -0.3);
  add(TRACK.same - 2, "11-whoosh", -27, 0.5);
  add(COLD.cold - 17, "r6-whoosh-1", -24);
  add(COLD.cold + 7, "15-clunk", -22);
  add(COLD.brought - 2, "15-whir", -22);
  [0, 1, 2, 3, 4, 5, 6].forEach((i) => add(COLD.brought + 4 + i * 5, "r6-tap-1", -31, i * 0.15 - 0.4));
  add(flip, "11-click", -22);
  add(flip + 2, "10-error", -24);
  add(HELD.spam, "10-spam", -20);
  add(HELD.spam, "r6-thud-1", -18);
  add(HELD.we, "14-buzz", -28);
  add(HELD.we + 24, "14-buzz", -30, -0.5);
  add(HELD.may, "14-buzz", -30);
  add(NEW.please, "15-sweep", -24, -0.5);
  add(NEW.please + 18, "10-swell", -26);
  add(NEW.separate, "r6-pop-1", -27);
  add(NEW.separate + 10, "r6-pop-2", -27, 0.5);
  add(NEW.separate + 20, "r6-pop-3", -27, -0.5);
  add(NEW.cold, "05-chip", -25);
  add(NEW.open, "10-green", -26);
  add(NEW.gently - 1, "r6-tap-2", -30);
  add(722, "r6-tap-3", -31, 0.5);
  add(748, "r6-tap-1", -31, -0.5);
  add(MAIN.your, "15-sweep", -24);
  add(MAIN.running, "10-green", -22);
  add(MAIN.running + 4, "r6-check-1", -25);
  add(ARRIVE.next, "15-whoosh", -24);
  add(ARRIVE.inbox, "08-land", -22);
  add(ARRIVE.inbox + 1, "09-ding", -24);
  add(ARRIVE.someone, "r6-notify-1", -22);
  add(BRAND.these, "r6-whoosh-3", -24);
  add(BRAND.mailinfra, "05-chip", -26);
  add(CTA, "r6-thud-2", -22);
  add(CTA + 2, "12-thump", -26);
  add(BRAND.start, "r6-pop-2", -27);
  add(BRAND.url, "r6-pop-1", -26);
  add(BRAND.pay, "05-sting", -24);
  return cues.sort((a, b) => a.t - b.t);
};

export const buildShots = () => [
  { id: "hook", from: 0, to: ONE.all - 1, what: "Close on an illuminated transit map behind glass: the thick green willowrig.co LED line carries SALES, BILLING and HIRING train pills toward a junction, with an unlit station marked SPAM just ahead. The hanging station sign reads WILLOWRIG.CO and the amber LED ticker reads SERVICE ANNOUNCEMENT." },
  { id: "one-line", from: ONE.all, to: TRACK.sales - 1, what: "The camera slides back along the line to its origin and the willowrig.co line badge; a light pulse runs the whole length of the line on 'one line'. The ticker carries the voice." },
  { id: "same-track", from: TRACK.sales, to: COLD.cold - 18, what: "Closer on the pills: SALES, BILLING and HIRING flash in turn on their words, then a light pulse runs under all three on 'same track'." },
  { id: "cold-boards", from: COLD.cold - 17, to: COLD.everyone + 12, what: "A red COLD EMAIL pill rolls in on the siding, stops at PLATFORM B and joins the line behind HIRING; then a stream of small red envelope cars floods in behind it and the line turns amber." },
  { id: "held-at-spam", from: COLD.everyone + 13, to: NEW.please - 1, what: "The points flip: the inbox branch goes dark and the spur to SPAM lights red. Every train rushes in and piles up at SPAM, which blinks red with a pulse ring and a camera shake; the sign turns red and the ticker blinks HELD AT SPAM." },
  { id: "new-lines", from: NEW.please, to: MAIN.your - 1, what: "The camera travels down the panel to three unlit LED strips, which light themselves from a COLD EMAIL ONLY hub: blue trywillowrig.com, orange getwillowrig.io, violet willowrig.email, each with its badge. They brighten gently and small envelope trains depart a few at a time." },
  { id: "running-normally", from: MAIN.your, to: ARRIVE.next - 1, what: "Back on the main line: the cold cars are gone, the line re-lights green from its origin, SPAM goes dark, and SALES, BILLING and HIRING straighten out and roll onto the inbox branch. The ticker reads RUNNING NORMALLY in green." },
  { id: "inbox", from: ARRIVE.next, to: BRAND.these - 1, what: "Down to the INBOX interchange: a blue cold email train arrives, the station flares white with a pulse ring, and a backlit reply card from Grace Okafor on the platform lights up: 'Great timing. Can we talk this week?'" },
  { id: "operator", from: BRAND.these, to: CTA - 1, what: "The camera settles on the map's LINE STATUS legend: three new lines on Good service and willowrig.co Running normally, with the Mailinfra logo; the station sign flips to the Mailinfra logo." },
  { id: "cta", from: CTA, to: DURATION - 1, what: "On the beat the station sign lowers into the frame and reads Start free, mailinfra.co; the LED ticker grows to two rows, NOW BOARDING ALL LINES, then PAY ONCE IT WORKS, while trains keep arriving at INBOX behind." },
];

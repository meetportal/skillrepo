import { typeTimes } from "../kits/premium";
import { BRAND, CTA, DAY_AT, DURATION, FLIPS, FRI, HOOK, L1, MOVE, R1, SAME, TUE, WED } from "./timing";

type Cue = { t: number; name: string; db: number; pitch?: number };

export const buildCues = () => {
  const cues: Cue[] = [];
  const add = (frame: number, name: string, db: number, pitch = 0) => cues.push({ t: Math.round((Math.max(0, frame) / 30) * 1000) / 1000, name, db, ...(pitch ? { pitch: Math.round(pitch * 100) / 100 } : {}) });
  const keysAt = (times: number[], db: number, seed: number) => {
    let last = -9;
    times.forEach((fr, i) => {
      if (fr - last >= 2) {
        add(fr, `r6-key-${((i + seed) % 4) + 1}`, db, ((i * 7 + seed) % 5) * 0.15 - 0.3);
        last = fr;
      }
    });
  };

  add(0, "r6-room-1", -34);
  add(0, "05-sub", -30);
  add(HOOK.founders, "10-tick-hi", -32);
  add(HOOK.monday, "12-thump", -30);

  add(L1.left - 6, "r6-whoosh-1", -30, -0.5);
  add(MOVE.send, "r6-click-1", -25);
  add(MOVE.send + 4, "r6-send-1", -23);
  add(MOVE.send + 8, "15-whir", -30, 0.4);
  for (let k = 0; k < 14; k++) add(MOVE.send + 10 + Math.round(k * k * 0.42), "05-tick", -33, (k % 3) * 0.3);
  add(L1.domain + 14, "10-error", -27);

  add(MOVE.rsend, "r6-click-2", -27);
  add(MOVE.rsend + 4, "r6-send-2", -26, -0.4);
  add(R1.separate - 4, "r6-pop-1", -27);
  [0, 1, 2, 3, 4].forEach((i) => add(R1.warming - 2 + i * 6, "11-plop", -31, i * 0.2 - 0.3));
  [0, 1, 2, 3].forEach((i) => add(MOVE.rsend + 24 + i * 22, "10-tick-hi", -34, i * 0.2));

  FLIPS.forEach((fr, i) => {
    add(fr, "13-flip", -24, i * 0.3);
    add(fr + 5, "09-flip", -28, -0.3 + i * 0.2);
    add(fr + 9, "12-thump", -29);
  });

  add(TUE.wow, "r6-pop-2", -26);
  add(TUE.sends + 2, "14-buzz", -29);
  add(TUE.one, "r6-notify-1", -22);

  add(WED.invoices - 2, "07-sheet", -29);
  add(WED.bouncing, "r6-spam-1", -20);
  add(WED.bouncing + 1, "06-stamp", -24);
  add(WED.three, "r6-notify-2", -24);
  add(WED.replies + 6, "r6-notify-1", -25, 0.5);

  keysAt(typeTimes("how to get out of spam", FRI.googling - 2, 21, "q159"), -30, 0);
  add(FRI.spam + 12, "r6-click-2", -30, -0.6);
  add(MOVE.calendar + 6, "r6-notify-2", -22);
  add(MOVE.calendar + 14, "10-chime", -27);
  [FRI.booking - 6, FRI.booking, FRI.booking + 5, FRI.calls, FRI.calls + 5, FRI.calls + 10].forEach((fr, i) => add(fr, "11-plop", -28, i * 0.2 - 0.4));

  add(MOVE.typing, "r6-whoosh-2", -30, -0.6);
  keysAt(typeTimes("Hi Priya, quick question", SAME.same - 4, 17, "b159"), -29, 1);
  add(SAME.different, "10-error", -29);
  add(SAME.different + 3, "r6-check-1", -27);

  add(MOVE.slide, "r6-whoosh-3", -22, -0.3);
  add(MOVE.slideEnd - 2, "12-thump", -27);
  add(BRAND.mailinfra, "05-bloom", -25);
  [6, 14, 22].forEach((k, i) => add(MOVE.panel + k, `r6-check-${(i % 2) + 1}`, -28, i * 0.3));
  add(MOVE.panel + 18, "r6-toggle-1", -27);

  add(MOVE.hero, "11-whoosh", -23);
  add(MOVE.hero + 6, "05-sub", -27);
  add(CTA.start - 2, "05-sting", -25);
  add(CTA.url + 8, "r6-click-1", -25);
  add(CTA.works + 2, "r6-check-2", -25);
  void DAY_AT;
  return cues.filter((c) => c.t * 30 < DURATION).sort((a, b) => a.t - b.t);
};

export const SHOTS = [
  { id: "hook", from: 0, to: L1.left - 7, what: "A true split screen of two matching founder desks seen over the founders' shoulders, each tall laptop screen filling almost half the frame height, sharing one horizon line and a centre divider with a flip card reading MONDAY. Left: harsh blue-white office light, laptop compose screen from willowrig.co to 500 contacts. Right: warm golden window light through blinds, the same laptop and screen from trywillowrig.com to 20 contacts." },
  { id: "left-blast", from: L1.left - 6, to: R1.right - 5, what: "Both cameras push in, mirrored. The left founder clicks Send and the giant counter races to 500 from willowrig.co with a red progress bar; the right side dims." },
  { id: "right-slow", from: R1.right - 4, to: FLIPS[0]! - 1, what: "Focus swaps right: Send to 20 from trywillowrig.com, a Warmed up badge with a flame, warm-up bars rising over weeks, and a calm ring counting a small number sent." },
  { id: "tuesday", from: FLIPS[0]!, to: WED.day - 4, what: "The day card flips to TUESDAY and both desks jump a day: the left coffee is gone and sticky notes appear under colder light. Left screen: Sent 500, Replies 0 with a red box and a rising sends line against a flat replies line. Right screen: an empty inbox reading No replies yet, then Priya Nair's reply Happy to chat! lands." },
  { id: "wednesday", from: FLIPS[1]!, to: FRI.day - 4, what: "WEDNESDAY: a paper cup, crumpled paper and a stamped printout on the left. Left screen: invoice rows to Daniel, Priya and Maya, then a red BOUNCED banner slams across. Right: Daniel Okafor and Maya Chen replies stack gently on top of Priya's, the count reads three." },
  { id: "friday", from: FLIPS[2]!, to: SAME.same - 7, what: "FRIDAY: the left desk is a mess, the cup tipped over and notes everywhere, the light flickers; the founder types how to get out of spam into a search box. Right: the calendar fills with call blocks over Sophie Turner's reply card, Booked Thursday! Bringing my team., her Thursday block in gold." },
  { id: "same-effort", from: SAME.same - 6, to: MOVE.slide - 1, what: "Both cameras pull back and both founders type Hi Priya, quick question at the same moment with identical hands; on Different setup the From lines light up, willowrig.co in red with a cross, trywillowrig.com in green." },
  { id: "slide", from: MOVE.slide, to: MOVE.hero - 1, what: "The divider slides all the way left, the day card lifts away, and the warm right desk takes the whole frame. Its screen shows the Mailinfra panel: trywillowrig.com, Warm-up on with a toggle, Main domain safe, then All set." },
  { id: "cta", from: MOVE.hero, to: DURATION - 1, what: "The camera pushes into the right laptop until its screen fills the frame: Mailinfra logo, Start free, a blue mailinfra.co button the cursor clicks, and Pay once it works. with works underlined in green; steam and warm light keep moving to the end." },
];

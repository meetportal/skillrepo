import { COVER, DURATION, END, REC, REPLY, RIFFLE, SEND, SEP, SKIP, WARM, WARN } from "./timing";

type Cue = { t: number; name: string; db: number; pitch?: number };

export const buildCues = () => {
  const cues: Cue[] = [];
  const add = (frame: number, name: string, db: number, pitch?: number) => cues.push({ t: Math.round((Math.max(0, frame) / 30) * 1000) / 1000, name, db, ...(pitch ? { pitch } : {}) });
  add(0, "r6-room-1", -32);
  add(2, "07-rustle", -30);
  add(COVER.sticker, "13-slap", -20);
  add(COVER.sticker + 2, "r6-thud-1", -24, 0.6);
  add(WARN.turn + 2, "13-flip", -22);
  add(WARN.l1 - 2, "10-error", -26);
  add(WARN.cross, "13-marker", -22);
  add(WARN.cross + 6, "r6-marker-short-2", -22);
  add(WARN.cross + 8, "r6-thud-2", -20);
  add(SKIP.lift + 4, "06-sheet", -26);
  add(SKIP.drop + 4, "07-sheet", -28, -0.4);
  add(SKIP.again + 2, "06-sheet", -27, 0.4);
  add(SKIP.go + 4, "13-flip", -22, 0.3);
  SEP.boards.forEach((t, i) => add(t, "15-clunk", -22, -0.3 + i * 0.3));
  add(SEP.gaps, "06-ruler", -26);
  add(SEP.apart, "15-click", -24);
  [0, 1, 2].forEach((i) => add(SEP.tick + i * 3, `r6-check-${(i % 2) + 1}`, -27, i * 0.3));
  add(REC.turn + 2, "09-flip", -22);
  add(REC.turn + 14, "06-slide", -26);
  add(REC.tear, "07-tear", -21);
  [0, 1, 2].forEach((i) => {
    add(REC.out + i * 5, `r6-pop-${(i % 3) + 1}`, -27, i * 0.4);
    add(REC.out + i * 5 + 13, "15-tick", -25, i * 0.3);
    add(REC.out + i * 5 + 24, `r6-check-${(i % 2) + 1}`, -28, i * 0.3);
  });
  add(REC.push, "r6-whoosh-1", -28);
  add(REC.spare + 2, "11-pop", -27, 0.8);
  add(REC.spare + 6, "15-whir-short", -30, 1);
  add(REC.away, "06-slide", -27, -0.3);
  add(WARM.turn + 2, "13-flip", -22, -0.2);
  add(WARM.cell, "10-tick", -27);
  add(WARM.slow + 2, "07-sheet", -24, -0.8);
  add(WARM.slow + 40, "10-tick", -28, 0.3);
  add(WARM.bored + 2, "06-flip", -24, -0.5);
  [0, 1, 2].forEach((i) => add(WARM.sleep + ((WARM.full - WARM.sleep) * (i + 1)) / 3 - 4, "10-tick", -28, 0.4 + i * 0.3));
  add(WARM.tick, "10-green", -24);
  add(SEND.turn + 2, "09-flip", -22, 0.2);
  SEND.checks.forEach((t, i) => add(t, `r6-check-${(i % 2) + 1}`, -26, i * 0.3));
  add(SEND.reach + 4, "r6-whoosh-2", -28, 0.5);
  add(SEND.press, "12-click", -22);
  add(SEND.press + 1, "r6-thud-1", -22, -0.6);
  add(SEND.launch, "r6-send-1", -21);
  add(REPLY.card, "06-slide", -25);
  add(REPLY.land - 4, "r6-notify-1", -20);
  add(REPLY.land, "10-chime", -24);
  add(REPLY.out, "r6-whoosh-3", -26);
  add(RIFFLE.a + 2, "13-flip", -22, 0.4);
  add(END.logo, "05-bloom", -24);
  add(END.land - 10, "r6-whoosh-1", -26, -0.4);
  add(END.land, "r6-thud-2", -18);
  add(END.land + 6, "10-green", -24);
  add(END.free, "r6-pop-1", -24);
  add(END.url, "r6-pop-3", -24, 0.3);
  add(END.under, "r6-marker-short-3", -28);
  add(END.pay[0], "r6-pop-2", -27, 0.5);
  add(DURATION - 46, "r6-tap-2", -32);
  return cues.sort((a, b) => a.t - b.t);
};

export const buildShots = () => {
  const beats: [string, number, string][] = [
    ["cover", 0, "A flat-pack assembly manual lies open on a plywood workshop floor, top down: the cover reads Thank you for choosing, Cold email, over an exploded view of three loose boards and three floating screws, the hard-hat mascot scratching its head under a big question mark. A yellow sticker slaps on: Some assembly required."],
    ["warning", WARN.turn, "Page turn to the warning page: red triangle, Do not use your main domain. in huge type, the mascot carrying a stack of envelopes into a board labelled willowrig.co; a big red cross is drawn over it and the mascot turns sad."],
    ["skip", SKIP.lift, "The bottom corner curls up as people skip the page, drops back, then curls again and the page is turned anyway."],
    ["step-one", SKIP.done, "One pip: Sending domains. Three separate boards drop in, trywillowrig.com, getwillowrig.io, willowrig.email; measure arrows show the gaps, the boards nudge apart, three green status dots, the mascot gives a thumbs up."],
    ["step-two", REC.turn, "Two pips: Records. A real plastic parts bag labelled SPF, DKIM, DMARC slides in, tears open and three steel screws arc into labelled holes on a rail and sink in with ticks; the camera pushes in on the small parts; a spare screw drops out and rolls off the page."],
    ["step-three", WARM.turn, "Three pips: Warm up. The mascot sits on a box beside the three boards while a warmth meter fills one cell; the page turns slowly to Slowly. at night, the mascot bored, chin in hand; then Still slowly., the mascot asleep, the meter fills, turns green, tick."],
    ["step-four", SEND.turn, "Four pips: Send. Three check boxes tick, the mascot jumps onto a big green send button, it clicks down and an envelope launches off the page; the mascot cups its ear."],
    ["reply", REPLY.card, "A reply card slides in over the manual: Daniel Okafor, Founder, Linden, Re: quick question about onboarding, This worked. Call me?"],
    ["skip-manual", RIFFLE.a, "As the reply card slides away, the page turns straight to the back cover, where the Mailinfra logo and the exploded unit are already waiting."],
    ["back-cover", END.logo, "Back cover: the Mailinfra logo over an exploded unit, its plate and three sending domain shelves floating apart; on assembled they snap into place, the dots turn green, a tick and an Arrives assembled. sticker land, the mascot cheers; it slides down as Start free, mailinfra.co underlined and Pay once it works. take the page at hero size."],
  ];
  return beats.map(([id, from, what], i) => ({ id, from, to: (beats[i + 1]?.[1] ?? DURATION) - 1, what }));
};

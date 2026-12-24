import { DURATION, EXP, HEAVY, HOOK, INV, JN, MAIN, NEW, OFFER, POINTS, TRACKS, TT, YARD } from "./timing";

type Cue = { t: number; name: string; db: number; pitch?: number };

export const buildCues = () => {
  const cues: Cue[] = [];
  const add = (frame: number, name: string, db: number, pitch?: number) => cues.push({ t: Math.round((Math.max(0, frame) / 30) * 1000) / 1000, name, db, ...(pitch ? { pitch } : {}) });
  add(0, "r6-room-1", -27);
  add(2, "r6-spam-2", -26, -0.6);
  add(HOOK.talk - 2, "r6-notify-2", -26, -0.8);
  add(HOOK.cut, "r6-whoosh-1", -26, 0.3);
  add(EXP.plate, "r6-pop-1", -26, -0.2);
  add(EXP.list - 4, "r6-whoosh-2", -25, -0.4);
  add(EXP.roll, "r6-thud-1", -24, -0.8);
  [1, 2, 3].forEach((k) => add(EXP.roll + 8 + k * 12, `r6-tap-${k}`, -31, -0.6 + k * 0.1));
  add(INV.cut, "r6-whoosh-3", -27, -0.2);
  add(INV.inv, "r6-pop-2", -27, 0.2);
  add(INV.jode, "r6-click-1", -22, -0.6);
  add(INV.jode + 1, "r6-thud-2", -22, -0.4);
  add(HEAVY.cut, "r6-whoosh-1", -28, -0.5);
  add(HEAVY.bhaari, "r6-thud-1", -18, -1);
  add(HEAVY.bhaari + 4, "r6-spam-2", -26, -1);
  add(POINTS.cut, "r6-whoosh-2", -26, -0.3);
  add(POINTS.blades, "r6-toggle-1", -20, -0.6);
  add(POINTS.blades + 2, "r6-click-2", -22, -0.8);
  add(POINTS.spam - 4, "r6-riser-1", -24);
  add(POINTS.mod, "r6-spam-1", -17);
  add(POINTS.mod + 1, "r6-thud-2", -18, -0.8);
  [0, 1, 2, 3].forEach((k) => add(YARD.saare + k * 15, `r6-tap-${(k % 3) + 1}`, -29, -0.4 + k * 0.15));
  add(YARD.inv, "r6-spam-2", -22, -0.3);
  add(YARD.inv + 2, "r6-thud-1", -20, -0.6);
  add(NEW.cut, "r6-whoosh-3", -25, 0.5);
  add(NEW.title, "r6-key-1", -28);
  NEW.rows.forEach((t, i) => add(t, `r6-key-${i + 2}`, -28, i * 0.3));
  NEW.rows.forEach((t, i) => add(t + 8, `r6-check-${(i % 2) + 1}`, -27, i * 0.35));
  add(TRACKS.cut, "r6-whoosh-1", -26, 0.4);
  TRACKS.plates.forEach((t, i) => add(t, `r6-pop-${(i % 3) + 1}`, -25, i * 0.4));
  TRACKS.coaches.forEach((t, i) => add(t, "r6-click-1", -25, 0.3 + i * 0.3));
  add(TRACKS.time - 3, "r6-click-2", -24, 0.6);
  TRACKS.go.forEach((t, i) => add(t, `r6-check-${(i % 2) + 1}`, -25, 0.2 + i * 0.3));
  add(TRACKS.go[0], "r6-send-1", -26, 0.2);
  add(MAIN.cut, "r6-whoosh-2", -27, 0.2);
  add(MAIN.glide - 8, "r6-whoosh-3", -29, 0.3);
  add(MAIN.safe, "r6-check-1", -21, 0.3);
  add(MAIN.safe + 1, "r6-thud-2", -26, 0.4);
  add(JN.cut, "r6-whoosh-1", -26, 0.5);
  add(JN.cut + 4, "r6-send-2", -25, 0.2);
  add(JN.stop - 2, "r6-thud-1", -27, 0.6);
  add(JN.reply, "r6-notify-1", -20);
  add(JN.tick, "r6-check-2", -23, 0.5);
  add(TT.cut - 6, "r6-whoosh-3", -27, 0.4);
  TT.rows.forEach((t, i) => add(t, `r6-check-${(i % 2) + 1}`, -26, i * 0.4));
  add(TT.brand, "r6-pop-3", -25, 0.2);
  add(TT.safe, "r6-toggle-1", -27, 0.3);
  add(OFFER.glide, "r6-whoosh-2", -26, 0.3);
  add(OFFER.free, "r6-key-1", -26, 0.2);
  add(OFFER.url, "r6-pop-1", -22);
  add(OFFER.pay, "r6-key-3", -27, 0.3);
  add(DURATION - 30, "r6-click-2", -30);
  return cues.sort((a, b) => a.t - b.t);
};

export const buildShots = () => {
  const beats: [string, number, string][] = [
    ["board", 0, "Dusk platform under the canopy: the yellow LED departure board fills the top, Cold Email Express to Inbox Junction via willowrig.co, OVERLOADED in red with two soft pulses; below it a cold email coach stuffed with envelopes, a loudspeaker talking, a trolley heaped with mail sacks on the platform."],
    ["express", HOOK.cut, "The camera glides down to the maroon engine: COLD EMAIL EXPRESS and the willowrig.co plate, which glows on ek hi domain; then pulls back along the endless coaches piled with envelopes as the train starts to move."],
    ["invoice", INV.cut, "Tracking along the moving train to its tail: two yellow INVOICE coaches; the coupler latch snaps shut on jode with a small jolt."],
    ["bhaari", HEAVY.cut, "Close on one cold email coach: the body sags onto its bogies, springs compress, sparks at the wheels, envelopes fall from the roof."],
    ["points", POINTS.cut, "Top-down over the junction: the engine approaches, the switch blades throw with a clank and the point machine lamp turns red."],
    ["spam-yard", POINTS.spam, "The camera pulls back as the train swings left onto the siding under a big red SPAM YARD gantry, past rusty old wagons and heaps of dead envelopes."],
    ["invoice-bhi", YARD.inv, "The yellow INVOICE coaches cross the points and follow the cold email coaches into the spam yard."],
    ["nayi-vyavastha", NEW.cut, "Back on the platform: the LED board writes Nayi vyavastha, then three rows, trywillowrig.com, getwillowrig.io, willowrig.email, each ON TIME in green."],
    ["teen-trainein", TRACKS.cut, "Three short trains in orange, violet and teal on three tracks, each engine plate glowing with its sending domain; a coach of few envelopes couples to each on roz thode dibbe; the platform clock hand reaches the top on time pe, signals turn green and the trains roll out."],
    ["main-domain", MAIN.cut, "The navy willowrig.co train waits at its own platform under a red signal; the camera glides to its INVOICE coach, the board reads Apne platform pe, SAFE, and a green SAFE stamp lands."],
    ["inbox-junction", JN.cut, "A yellow INBOX JUNCTION station board; the orange trywillowrig.com train rolls in and stops at a green signal; the reply card pops: Priya Nair, Haan, kal call karte hain!"],
    ["time-table", TT.cut, "Glide to the printed time table on a pillar: the Mailinfra panel with three sending domains Healthy and warm-up dots, and willowrig.co safe, no cold email."],
    ["offer", OFFER.glide, "Glide to the big LED board above the REPLY coach: Free mein start karo., mailinfra.co, Paise tab, jab kaam kare. Hold with a slow push."],
  ];
  return beats.map(([id, from, what], i) => ({ id, from, to: (beats[i + 1]?.[1] ?? DURATION) - 1, what }));
};

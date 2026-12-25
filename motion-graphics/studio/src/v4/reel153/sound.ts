import { BRAND, CALL, CTA, DESK, DURATION, FIX, TURN, UPDATE } from "./timing";

type Cue = { t: number; name: string; db: number; pitch?: number };

export const buildCues = () => {
  const cues: Cue[] = [];
  const add = (frame: number, name: string, db: number, pitch?: number) => cues.push({ t: Math.round((Math.max(0, frame) / 30) * 1000) / 1000, name, db, ...(pitch ? { pitch } : {}) });
  add(0, "r6-room-1", -30);
  add(2, "12-click", -27);
  add(CALL.cut, "15-thunk", -24);
  CALL.rows.forEach((t, i) => add(t + 1, `r6-tap-${i + 1}`, -29, i * 0.3));
  add(CALL.invoices, "r6-whoosh-1", -27);
  add(CALL.gone, "10-error", -25);
  add(DESK.cut, "15-clunk", -23);
  add(DESK.tape, "07-tear", -24);
  add(DESK.slam, "12-snap", -21);
  add(DESK.slam + 2, "r6-thud-1", -18);
  add(DESK.tilt, "r6-whoosh-2", -27, -0.3);
  add(DESK.red, "14-buzz", -28);
  add(DESK.spam, "r6-spam-1", -20);
  add(DESK.spam + 4, "06-hit", -24);
  add(TURN.cut, "15-thunk", -25, -0.4);
  add(FIX.cut, "15-clunk", -24, 0.4);
  FIX.labels.forEach((t, i) => add(t, `r6-marker-short-${i + 1}`, -28, i * 0.2));
  add(FIX.green, "07-tear", -25, 0.5);
  FIX.steps.forEach((t, i) => add(t + 4, `r6-tap-${(i % 3) + 1}`, -31, -0.3 + i * 0.25));
  add(FIX.pan, "15-thunk", -26, 0.3);
  add(FIX.mute, "r6-click-1", -25);
  add(FIX.cover + 12, "11-lock1", -22);
  add(FIX.safe, "r6-check-1", -25);
  add(UPDATE.cut, "15-thunk", -24, 0.6);
  add(UPDATE.lamp, "10-green", -22);
  add(UPDATE.reply, "r6-notify-1", -22);
  add(UPDATE.reply + 10, "10-chime", -22);
  add(BRAND.cut, "06-sheet", -23);
  add(BRAND.logo, "r6-pop-1", -25);
  BRAND.rows.forEach((t, i) => add(t + 1, `r6-check-${(i % 2) + 1}`, -25, 0.2 + i * 0.3));
  add(CTA.flip, "06-flip", -22);
  add(CTA.free, "09-ding", -23);
  add(CTA.url + 2, "r6-pop-3", -25);
  add(CTA.under, "r6-marker-short-2", -28);
  add(CTA.pay, "r6-pop-2", -29);
  return cues.filter((c) => c.t * 30 < DURATION).sort((a, b) => a.t - b.t);
};

export const buildShots = () => {
  const beats: [string, number, string][] = [
    ["on-air", 0, "Close in a late-night radio studio: a big broadcast microphone hangs from its boom with a Late Night Inbox mic flag, the ON AIR sign glows softly red, rain runs down the window behind, and the Line one lamp glows amber over a tape label reading no replies."],
    ["caller", CALL.cut, "Hard cut to the call screener: the Line one lamp glows amber for Sam, Willowrig; the board screen lists Sam's sent mail to Priya Nair, Daniel Okafor and Maya Chen, each stamped No reply in turn."],
    ["invoices", CALL.invoices, "Two invoice rows for Kestrel and Linden slide onto the screen, then fade to dashed ghosts tagged Missing in red."],
    ["one-domain", DESK.cut, "Hard cut to the mixing desk: four channel strips taped Cold email, Invoices, Hiring and Support; one long red tape unrolls across all of them: All from willowrig.co."],
    ["all-at-once", DESK.slam, "All four faders slam to the top at once, every LED meter goes red and the desk shakes; the camera tilts up to the meter bridge."],
    ["spam", DESK.red, "Decisive: both VU needles pinned in the red with peak lamps lit, the Line one lamp turns red, and the board screen flips to the Spam folder with both invoices and Priya's email inside."],
    ["advice", TURN.cut, "Back on the microphone, closer: the ON AIR glow, the Line one lamp now red. Here's what you do."],
    ["new-channels", FIX.cut, "Three new channel strips: their tape labels are written by hand, trywillowrig.com, getwillowrig.io, willowrig.email, and a green tape unrolls across them: Cold email only."],
    ["warm-up", FIX.steps[0], "The three faders rise slowly in small steps while their green meters stay low and calm."],
    ["main-domain", FIX.pan, "A hard cut along the desk to the willowrig.co strip: its fader slides down, Mute lights amber under a Main domain tape, and a clear guard cover drops over it with a green Hands off tape."],
    ["update", UPDATE.cut, "Hard cut back to the call screener: the Line one lamp turns green, Sam is back; a reply from Daniel Okafor rises over the inbox: Yes! Can you walk me through it?, tagged Replied, while the invoices now read Delivered."],
    ["sponsor", BRAND.cut, "The sponsor read card on a clipboard under the ON AIR sign: This hour comes to you from, the Mailinfra logo, Sending domains Healthy, Warm-up On, Main domain Safe."],
    ["cta", CTA.flip, "Payoff: the card flips to the next one: Start free, mailinfra.co underlined in red, You only pay once it's working. The desk faders glow green below. Hold."],
  ];
  return beats.map(([id, from, what], i) => ({ id, from, to: (beats[i + 1]?.[1] ?? DURATION) - 1, what }));
};

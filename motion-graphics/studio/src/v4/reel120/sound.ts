import { random } from "remotion";
import { BULB_ON, MARKS_A, MARKS_B, OUT_ORDER, SLIDE } from ".";
import { BRAND, CIRC, COLD, CTA, DURATION, EMAIL, HOLD, LIT, OUT, REV, ROOMS, TRIP } from "./timing";

type Cue = { t: number; name: string; db: number; pitch?: number };

const jitter = (key: string) => Math.round((random(key) - 0.5) * 16) / 10;

export const buildCues = () => {
  const cues: Cue[] = [];
  const add = (frame: number, name: string, db: number, pitch = 0) => cues.push({ t: Math.round((Math.max(0, frame) / 30) * 1000) / 1000, name, db, ...(pitch ? { pitch } : {}) });
  let last = -99;
  [...MARKS_A, ...MARKS_B]
    .filter((m) => m.tool !== "none" && m.at >= 0 && m.dur >= 7)
    .sort((a, b) => a.at - b.at)
    .forEach((m, i) => {
      if (m.at - last < 5) return;
      last = m.at;
      if (m.tool === "pencil") return add(m.at, `r6-marker${m.dur >= 14 ? "" : "-short"}-${(i % 3) + 1}`, m.dur >= 14 ? -27 : -28, jitter(m.id));
      add(m.at, m.dur >= 18 ? "06-pen" : "06-pen-short", m.dur >= 18 ? -27 : -28, jitter(m.id));
    });
  add(0, "06-pen", -26);
  [2, 31, 68].forEach((t, i) => add(t, "10-tick-hi", -31, i * 0.4));
  [ROOMS.billing, ROOMS.support, ROOMS.hiring].forEach((t, i) => add(t + 2, "05-tick", -30, i * 0.5));
  add(EMAIL.but - 8, "r6-whoosh-1", -28, -0.6);
  add(COLD.and, "r6-whoosh-2", -27, -0.4);
  add(COLD.same + 8, "14-buzz", -29, -0.8);
  add(HOLD.itll, "r6-whoosh-3", -29, -0.8);
  add(HOLD.hold, "15-whir", -30, -1);
  add(HOLD.doesnt + 4, "06-crack", -19);
  add(HOLD.doesnt + 16, "11-crack", -24, 0.4);
  add(OUT.lights - 6, "11-crack", -25, -0.4);
  add(OUT.lights, "15-clunk", -19);
  add(OUT.lights + 1, "05-sub", -21);
  OUT_ORDER.forEach((t, i) => add(t, "12-click", -27, -i * 0.5));
  add(OUT.everywhere, "08-fail", -28, -1);
  add(SLIDE.from + 2, "06-sheet", -20);
  add(SLIDE.from + 14, "06-slide", -24, -0.3);
  add(REV.heres + 52, "r6-toggle-1", -27);
  add(CIRC.cold - 4, "r6-whoosh-1", -27);
  [0, 1, 2].forEach((i) => add(REV.heres + 52 + i * 6, "r6-toggle-1", -28, i * 0.4));
  add(CIRC.brought, "06-ruler", -28);
  [0, 1, 2].forEach((i) => add(CIRC.limit + 4 + i * 6, `r6-tap-${i + 1}`, -26, i * 0.3));
  add(TRIP.one - 4, "r6-whoosh-3", -27, 0.3);
  add(TRIP.trips, "15-clunk", -17, 0.3);
  add(TRIP.trips + 1, "11-crack", -24);
  add(TRIP.rest - 4, "r6-whoosh-2", -27, 0.4);
  add(TRIP.building + 20, "r6-check-1", -25);
  add(LIT.and - 6, "r6-whoosh-1", -27, 0.5);
  add(LIT.and + 6, "r6-toggle-1", -25, 0.6);
  BULB_ON.flat().sort((a, b) => a - b).forEach((t, i) => add(t, `r6-pop-${(i % 3) + 1}`, -25, (i % 4) * 0.3));
  add(LIT.those + 6, "07-slap", -22);
  add(LIT.those + 8, "r6-tap-2", -26, -0.6);
  add(BRAND.mailinfra - 4, "r6-whoosh-2", -26, -0.3);
  add(BRAND.mailinfra + 30, "07-slap", -24, 0.4);
  [0, 1].forEach((i) => add(BRAND.mailinfra + 38 + i * 5, `r6-check-${i + 1}`, -27, i * 0.4));
  add(CTA.start - 34, "r6-riser-1", -27);
  add(CTA.start - 4, "06-stamp", -16);
  add(CTA.start - 3, "r6-thud-1", -20, -0.5);
  return cues.sort((a, b) => a.t - b.t);
};

export const buildShots = () => {
  const beats: [string, number, string][] = [
    ["hook", 0, "Close on a deep cyan blueprint sheet under a warm desk lamp: a section through a three-floor office, a technical pen drafting one thick wire up from the MAIN DOMAIN breaker, bulbs in each room glowing warm as the wire reaches them, ONE WIRE lettered along it, title block WILLOWRIG.CO ELECTRICAL below."],
    ["email", EMAIL.but - 8, "Camera glides up; the pen drafts a rooftop sign and letters YOUR EMAIL."],
    ["rooms", ROOMS.billing, "The pen letters BILLING, SUPPORT and HIRING in the three rooms on the voice."],
    ["cold", COLD.and, "Camera glides to the basement; a red drafting pencil draws a branch off the same wire, COLD OUTREACH and a stack of envelopes, then a revision cloud on the junction and OVERLOAD; the wire turns hot orange."],
    ["hold", HOLD.itll, "Camera pulls back to the whole building; heat marks, bulbs flicker, sparks at the junction and along the riser."],
    ["out", OUT.lights, "The breaker snaps OFF, bulbs go dark top to bottom, the wire turns dead grey and the sheet dims under a cooler light."],
    ["rev-b", SLIDE.from, "A fresh sheet slides over it; REV B is drafted with a revision cloud and drawn properly in hand; the building, inked, gets its own MAIN DOMAIN breaker, office mail only, its bulbs come on, and the cold email panel housing and three breaker modules are inked below as the sheet lands."],
    ["circuits", CIRC.cold - 4, "Camera glides down: COLD EMAIL CIRCUITS, a panel with three breakers, three separate wires labelled trywillowrig.com, getwillowrig.io, willowrig.email, each with a slow ramp curve under a dashed warm limit line and a LIMIT tag swinging on its breaker."],
    ["trip", TRIP.one - 4, "Push in: the middle breaker snaps to TRIPPED in red with a spark and only its wire goes dark."],
    ["still-lit", TRIP.rest - 4, "Camera glides up to the main building, still lit; STILL LIT is written in green with a tick and an arrow."],
    ["replies", LIT.and - 6, "Back on the circuits: the tripped breaker resets and the bulbs light one by one; a large yellow sticky note from Olivia Brooks is pinned on: Funny timing, we were just talking about this. Free Tuesday?"],
    ["brand", BRAND.mailinfra - 8, "Camera moves to the title block; a printed Mailinfra label slaps into the wired-by cell with the logo, Warm-up on and Limits set."],
    ["cta", CTA.start - 6, "APPROVED is stamped in red on the checked cell and the pen hand-letters Start free, mailinfra.co and Pay once it works. in the approval field at hero size, the drafting table and tools below; hold."],
  ];
  return beats.map(([id, from, what], i) => ({ id, from, to: (beats[i + 1]?.[1] ?? DURATION) - 1, what }));
};

import { BACK, BRAND, CATCH, CROWD, CTA, CUT, DAYS, HOMES, HOOK, JOB, MAIN, OPEN, OUT, ROAD, STUCK } from "./timing";

type Cue = { t: number; name: string; db: number; pitch?: number };

export const buildCues = () => {
  const cues: Cue[] = [];
  const add = (frame: number, name: string, db: number, pitch = 0) => cues.push({ t: Math.round((Math.max(0, frame) / 30) * 1000) / 1000, name, db, ...(pitch ? { pitch: Math.round(pitch * 100) / 100 } : {}) });
  const steps = (from: number, to: number, every: number, db: number, base = 0) => {
    for (let t = from, k = 0; t < to; t += every, k++) add(t, `r6-tap-${(k % 3) + 1}`, db, base + ((k * 3) % 5) * 0.15 - 0.3);
  };

  add(0, "r6-room-1", -34);
  add(2, "11-squish", -30, 0.4);
  add(HOOK.pip - 2, "11-pop", -25);
  add(HOOK.pip + 3, "12-snap", -30, 0.6);
  add(HOOK.envelope - 2, "11-squish", -28);
  add(HOOK.envelope + 12, "11-plop", -26);

  add(CUT.job + 2, "11-pop", -27, -0.3);
  add(JOB.naye - 2, "r6-pop-1", -26, 0.2);
  add(JOB.logon - 2, "r6-pop-2", -26, 0.5);
  add(JOB.pahunchna - 2, "r6-pop-3", -26, 0.8);

  add(OUT.pip - 4, "15-clunk", -27);
  add(OUT.nikla - 2, "06-slide", -28, 0.3);
  steps(OUT.nikla, OUT.main + 6, 6, -31);
  add(OUT.main, "11-squish", -27, 0.5);
  add(OUT.aur, "14-whoosh", -26, -0.4);
  steps(OUT.aur + 2, OUT.nahi + 8, 4, -30, 0.4);
  add(OUT.akela - 4, "11-squish", -27, -0.3);

  add(CUT.crowd, "07-rustle", -26);
  steps(CUT.crowd + 2, CUT.filter, 3, -32);
  add(CROWD.saath, "11-pop", -25);
  for (let t = CROWD.paanch - 2, k = 0; t < CROWD.paanch + 14; t += 2, k++) add(t, "15-tick", -31, k * 0.06);
  add(CROWD.sau + 4, "12-snap", -24);
  add(CROWD.ek - 6, "14-whoosh", -27, 0.5);
  add(CROWD.ek + 4, "11-plop", -25);

  add(CUT.filter, "15-whir-short", -28, -0.5);
  add(CATCH.filter, "11-squish", -27, -0.8);
  add(CATCH.sabko - 2, "14-whoosh", -23);
  add(CATCH.pakda, "11-plop", -22, -0.3);
  add(CATCH.pakda + 2, "07-rustle", -25);
  add(CATCH.bade - 8, "11-pop", -25, -0.5);
  add(CATCH.bade - 2, "14-whoosh", -24, 0.3);
  add(CATCH.dabbe + 2, "07-rustle", -24, -0.3);
  add(CATCH.band, "11-thud", -16);
  add(CATCH.band, "12-thump", -19);

  add(CUT.stuck + 2, "11-squish", -29, -0.5);
  add(STUCK.invoice - 4, "11-pop", -26);
  add(STUCK.phas - 2, "11-squish", -27, 0.3);
  add(STUCK.phas + 6, "11-squish", -28, -0.2);
  add(STUCK.gaya + 4, "14-fail", -28);

  add(ROAD.pip - 2, "11-squish", -27, -0.4);
  for (let t = ROAD.naya - 4, k = 0; t < ROAD.banaya + 4; t += 6, k++) add(t, "11-plop", -29, k * 0.12);
  add(ROAD.banaya + 12, "11-plop", -24, 0.4);

  add(HOMES.apne - 4, "11-pop", -24, -0.4);
  add(HOMES.chhote - 4, "11-pop", -24, 0);
  add(HOMES.ghar - 4, "11-pop", -24, 0.4);
  add(HOMES.alag - 2, "12-snap", -25, -0.3);
  add(HOMES.domains - 4, "12-snap", -25, 0.1);
  add(HOMES.domains + 2, "12-snap", -25, 0.5);
  add(HOMES.sirf - 2, "r6-pop-1", -28, 0.3);
  add(HOMES.cold - 2, "r6-pop-2", -28, 0.6);
  add(HOMES.email - 2, "r6-pop-3", -28, 0.9);

  add(DAYS.roz, "10-chime", -30, 0.5);
  add(DAYS.two - 6, "11-pop", -25);
  add(DAYS.two - 2, "12-snap", -26);
  steps(DAYS.pehle - 4, DAYS.ten + 30, 4, -32);
  add(DAYS.two + 4, "14-whoosh", -28, -0.6);
  add(DAYS.phir - 6, "14-whoosh", -28, 0.4);
  add(DAYS.five - 2, "12-snap", -25, 0.3);
  add(DAYS.five + 6, "14-whoosh", -28, -0.6);
  add(DAYS.phir2 - 6, "14-whoosh", -28, 0.4);
  add(DAYS.ten - 2, "12-snap", -24, 0.6);

  add(OPEN.dekha, "11-squish", -27, 0.6);
  add(OPEN.raasta, "15-whir-short", -26);
  add(OPEN.khol + 2, "15-clunk", -24);
  steps(OPEN.khol, CUT.main, 4, -32);
  add(OPEN.diya, "10-chime", -24);
  add(OPEN.diya + 4, "11-pop", -27, 0.5);

  add(MAIN.main, "11-squish", -28);
  add(MAIN.sirf - 4, "11-pop", -24);
  add(MAIN.sirf + 2, "12-snap", -27);
  add(MAIN.invoices - 10, "15-clunk", -28, 0.3);
  steps(MAIN.invoices, CUT.back, 6, -31);

  steps(CUT.back + 2, BACK.aaya, 6, -31, 0.2);
  add(BACK.aaya - 2, "11-squish", -27);
  add(BACK.aaya + 10, "11-plop", -26);
  add(BACK.reply - 8, "14-whoosh", -25);
  add(BACK.reply, "11-bell", -22);
  add(BACK.reply + 2, "10-chime", -26, 0.5);

  add(CUT.cta, "11-squish", -24, -0.5);
  add(CUT.cta + 8, "11-plop", -24);
  add(BRAND.mailinfra - 2, "11-pop", -23);
  add(CTA.free - 2, "11-pop", -25, -0.3);
  add(CTA.start - 2, "11-pop", -25, 0.3);
  add(CTA.karo + 4, "12-snap", -25);
  add(CTA.paise - 2, "11-pop", -26, 0.6);
  add(CTA.kare + 10, "05-sting", -24);

  return cues.sort((a, b) => a.t - b.t);
};

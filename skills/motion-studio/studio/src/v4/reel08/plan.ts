import type { LL } from "./geo";
import { S, t } from "./timing";

export const PAL = {
  space: "#040814",
  ocean: "#0A1530",
  oceanLit: "#15306A",
  land: "#3E8FE0",
  landHi: "#9FE3FF",
  teal: "#3FD0D8",
  air: "#4A8EDB",
  danger: "#F05468",
  warm: "#F09C48",
  safe: "#30C898",
  text: "#F8FCFC",
  muted: "#94A0B8",
};

export const ORIGIN: LL = [40.7, -74];

export type Sender = { at: LL; domain: string; arrive: number; side: 1 | -1 };

export const SENDERS: Sender[] = [
  { at: ORIGIN, domain: "yourbrand.com", arrive: t(20) + 4, side: -1 },
  { at: [-23.5, -46.6], domain: "tryyourbrand.com", arrive: t(22) + 8, side: 1 },
  { at: [52.5, 13.4], domain: "yourbrandhq.com", arrive: t(25) + 2, side: 1 },
  { at: [6.5, 3.4], domain: "getyourbrand.co", arrive: t(26) + 2, side: 1 },
  { at: [30.0, 31.2], domain: "yourbrand.co", arrive: t(27) + 2, side: 1 },
];

export const INBOXES: LL[] = [
  [51.5, -0.1],
  [48.9, 2.3],
  [40.4, -3.7],
  [41.9, 12.5],
  [59.3, 18.1],
  [52.2, 21.0],
  [52.4, 4.9],
  [47.4, 8.5],
  [53.3, -6.3],
  [38.7, -9.1],
  [43.7, -79.4],
  [19.4, -99.1],
  [-34.6, -58.4],
  [-26.2, 28.0],
  [25.2, 55.3],
  [28.6, 77.2],
  [55.7, 37.6],
  [33.6, -7.6],
  [-1.3, 36.8],
  [4.7, -74.1],
];

export const EUROPE = INBOXES.slice(0, 10);

export type Arc = { from: LL; to: LL; launch: number; dur: number; fail?: boolean; turnAt?: number; keep?: boolean; color: string; lift?: number; width?: number; dim?: boolean };

const rnd = (i: number) => {
  const s = Math.sin(i * 91.17 + 7.3) * 43758.5453;
  return s - Math.floor(s);
};

const arcs: Arc[] = [];

const AMBIENT: LL[] = [[43.7, -79.4], [19.4, -99.1], [-23.5, -46.6], [-34.6, -58.4], [4.7, -74.1], [51.5, -0.1], [40.4, -3.7], [6.5, 3.4], [33.6, -7.6], [-26.2, 28.0], [52.5, 13.4], [64.1, -21.9], [45.5, -73.6], [25.8, -80.2], [37.8, -122.4], [-12.0, -77.0], [14.7, -17.4], [48.9, 2.3]];
for (let k = 0; k < 22; k++) {
  const a = AMBIENT[Math.floor(rnd(k + 300) * AMBIENT.length)] as LL;
  let b = AMBIENT[Math.floor(rnd(k + 700) * AMBIENT.length)] as LL;
  if (a === b) b = AMBIENT[(AMBIENT.indexOf(a) + 5) % AMBIENT.length] as LL;
  arcs.push({ from: a, to: b, launch: -30 + k * 6.5, dur: 38 + rnd(k + 900) * 18, color: PAL.air, width: 0.75, dim: true, lift: 0.7 });
}

for (let k = 0; k < 6; k++) {
  arcs.push({ from: ORIGIN, to: EUROPE[(k * 3) % EUROPE.length] as LL, launch: -14 + k * 9, dur: 44, color: PAL.teal, lift: 1.05, width: 1.1 });
}

arcs.push({ from: ORIGIN, to: [46, -27], launch: t(3) - 6, dur: 60, fail: true, turnAt: t(7) - 4, color: PAL.teal, lift: 1.25, width: 1.5 });
[0, 1, 2, 3, 4, 5].forEach((k) =>
  arcs.push({ from: ORIGIN, to: [[36, -38], [52, -34], [42, -48], [30, -30], [48, -42], [56, -26]][k] as LL, launch: S.never + 2 + k * 4, dur: 34, fail: true, turnAt: S.never + 16 + k * 4, color: PAL.teal, lift: 1.1 }),
);

for (let k = 0; k < 16; k++) {
  const target = EUROPE[k % EUROPE.length] as LL;
  const short: LL = [target[0] - 4 + rnd(k) * 10, -48 + rnd(k + 40) * 26];
  arcs.push({ from: ORIGIN, to: short, launch: t(9) - 4 + k * 2.4, dur: 70 + rnd(k + 9) * 16, fail: true, turnAt: t(19) - 6 + (k % 4), color: PAL.teal, lift: 1.3 });
}

SENDERS.forEach((s, si) => {
  [0, 1].forEach((k) => {
    const to = INBOXES[(si * 3 + k * 7 + 2) % INBOXES.length] as LL;
    arcs.push({ from: s.at, to, launch: s.arrive + 6 + k * 14, dur: 40, color: PAL.teal });
  });
});

EUROPE.slice(0, 3).forEach((to, k) => {
  const from = (SENDERS[(k % 4) + 1] as Sender).at;
  arcs.push({ from, to, launch: S.warm + 4 + k * 12, dur: 30, color: PAL.warm, lift: 0.8 });
});

[0, 1, 2].forEach((k) => arcs.push({ from: ORIGIN, to: INBOXES[k * 3] as LL, launch: t(35) + 14 + k * 8, dur: 36, color: PAL.safe }));

const PACE = [14, 16, 4, 18, 15, 5, 13, 2, 17];
PACE.forEach((to, k) => {
  const s = SENDERS[k % 2 ? 4 : 2] as Sender;
  arcs.push({ from: s.at, to: INBOXES[to] as LL, launch: S.limit + 8 + k * 8.5, dur: 40, color: PAL.safe, lift: 0.9, width: 1.7 });
});

for (let k = 0; k < 26; k++) {
  const s = SENDERS[k % SENDERS.length] as Sender;
  arcs.push({ from: s.at, to: INBOXES[(k * 7 + 3) % INBOXES.length] as LL, launch: S.land - 10 + k * 1.3, dur: 30, keep: true, color: PAL.safe, lift: 0.9 });
}

export const ARCS = arcs;

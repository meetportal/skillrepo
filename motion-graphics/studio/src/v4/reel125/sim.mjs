import { readFileSync } from "node:fs";
import { Recorder, save, World } from "../../../../tools/marble_sim.mjs";
import { EDGE_Z, JAR_X, LAB_JAR, LID, TRAY } from "./shape.ts";

const here = import.meta.dirname;
const words = JSON.parse(readFileSync(`${here}/../../../public/vo/125-english-marble-jar/words.json`, "utf8"));
const w = (i) => Math.round((0.2 + words[i].start) * 30);
const beat = (f) => (Math.abs(Math.round(f / 15) * 15 - f) <= 4 ? Math.round(f / 15) * 15 : f);

const R = 0.135;
const HIGH = 7.4;
const G = 30;
const TOP = LAB_JAR.h + LID + 0.02;

const bench = (world) => {
  world.addBox([-7, -0.3, -1.8], [7, 0, EDGE_Z]);
  world.addJar(LAB_JAR, [-JAR_X, 0, 0]);
  world.addJar(LAB_JAR, [JAR_X, 0, 0]);
  return world;
};
const tray = (world) => {
  const { x, y, z, wall } = TRAY;
  world.addBox([x[0], y[0], z[0]], [x[1], y[0] + wall, z[1]]);
  world.addBox([x[0], y[0], z[0]], [x[1], y[1], z[0] + wall]);
  world.addBox([x[0], y[0], z[1] - wall], [x[1], y[1], z[1]]);
  world.addBox([x[0], y[0], z[0]], [x[0] + wall, y[1], z[1]]);
  world.addBox([x[1] - wall, y[0], z[0]], [x[1], y[1], z[1]]);
};
const quat = (rand) => {
  const q = [rand() - 0.5, rand() - 0.5, rand() - 0.5, rand() - 0.5];
  const l = Math.hypot(...q);
  return q.map((v) => v / l);
};
const drop = (world, x, spread, { y = HIGH, v = -6 } = {}) => {
  const rand = world.random;
  const a = rand() * 6.283;
  const d = spread * Math.sqrt(rand());
  return world.add({ r: R * (0.96 + rand() * 0.08), at: [x + Math.cos(a) * d, y + rand() * 0.2, Math.sin(a) * d], vel: [0, v, 0], spin: [rand() * 10 - 5, rand() * 10 - 5, rand() * 10 - 5], q: quat(rand) });
};
const fall = (HIGH - LAB_JAR.h - 0.0) / 1;
const FLIGHT = Math.round(((-6 + Math.sqrt(36 + 2 * G * fall)) / G) * 30);

const SLAM = beat(w(46));
const loud = bench(new World({ seed: 21 }));
tray(loud);
for (let i = 0; i < 22; i++) {
  drop(loud, -JAR_X, 0.3, { y: 1.6, v: -2 });
  loud.run(0.1);
}
const LEAD = 26;
const plan = [];
const flow = (from, to, count, ease = (t) => t) => {
  for (let i = 0; i < count; i++) plan.push(from + (to - from) * ease((i + 0.5) / count));
};
flow(-LEAD, w(1) + 6, 70);
flow(w(1) + 10, w(4) - FLIGHT, 5);
flow(w(4) - FLIGHT, w(10) + 4, 44);
flow(w(10) + 14, w(21), 3);
flow(w(21), w(33) - FLIGHT, 3);
flow(w(33) - FLIGHT, w(39) - FLIGHT, 30, (t) => t ** 0.55);
flow(w(39) - FLIGHT, SLAM - FLIGHT - 2, 36);
flow(SLAM - FLIGHT + 1, w(52) - 4, 38);
plan.sort((a, b) => a - b);

const inJar = (m) => Math.hypot(m.x[0] + JAR_X, m.x[2]) < LAB_JAR.r && m.x[1] < LAB_JAR.h + R;
let next = 0;
let shut = false;
const t0 = loud.time;
const clock = () => ((loud.time - t0) * 30) - LEAD;
const each = () => {
  const f = clock();
  while (next < plan.length && f >= plan[next]) {
    drop(loud, -JAR_X, 0.36);
    next++;
  }
  if (!shut && f >= SLAM - 2) {
    shut = true;
    const at = loud.marbles.filter((m) => inJar(m) && m.x[1] > 0);
    console.log("in jar", at.length, "level", Math.max(...at.map((m) => m.x[1] + m.r)).toFixed(2), "all", loud.marbles.length);
  }
  if (!shut) return;
  for (const m of loud.marbles) {
    if (m.x[1] - m.r > TOP + 0.04 || m.x[1] < LAB_JAR.h - 0.1 || Math.hypot(m.x[0] + JAR_X, m.x[2]) > 0.95) continue;
    if (m.v[1] > 0) continue;
    m.x[1] = Math.max(m.x[1], TOP + m.r);
    const rand = loud.random;
    const up = 1.2 + rand() * 2.2;
    const aim = [TRAY.x[0] + 0.3 + rand() * (TRAY.x[1] - TRAY.x[0] - 0.6), TRAY.y[1] - 0.2, (TRAY.z[0] + TRAY.z[1]) / 2 + rand() * 0.24 - 0.12];
    const t = (up + Math.sqrt(up * up + 2 * G * (m.x[1] - aim[1]))) / G;
    m.v = [(aim[0] - m.x[0]) / t, up, (aim[2] - m.x[2]) / t];
    m.w = [6 + rand() * 6, rand() * 6 - 3, rand() * 8 - 4];
  }
};
while (clock() < 0) {
  each();
  loud.step();
}
const all = new Recorder(loud, 60, {});
all.record((w(53) + 20) / 30, each);
const out = loud.marbles.filter((m) => !inJar(m));
const caught = out.filter((m) => m.x[1] < TRAY.y[1] + 0.1 && m.x[1] > TRAY.y[0] && m.x[2] > TRAY.z[0] && m.x[2] < TRAY.z[1]);
console.log("total", loud.marbles.length, "out", out.length, "tray", caught.length, "stray", out.filter((m) => !caught.includes(m)).map((m) => `${m.id}:${m.x.map((v) => v.toFixed(1))}`).join(" "));

const LANDING = FLIGHT + 4;
const quiet = bench(new World({ seed: 8 }));
drop(quiet, JAR_X, 0.1, { y: 0.6, v: 0 });
quiet.run(2);
const days = [0, 17, 34, 51].map((d) => w(67) + d);
const few = [w(15) - 2, w(15) + 6, w(15) + 14, w(18) - 2, w(18) + 4, w(18) + 11, w(37), w(38) + 6, w(59) + 4, ...days.flatMap((d) => [d + 4, d + 7, d + 9, d + 12])].map((f) => f - LANDING);
let k = 0;
const q0 = quiet.time;
const calm = new Recorder(quiet, 60, {});
calm.record((w(71) + 10) / 30, () => {
  while (k < few.length && (quiet.time - q0) * 30 >= few[k]) {
    drop(quiet, JAR_X, 0.16);
    k++;
  }
});
console.log("quiet", quiet.marbles.length, quiet.marbles.filter((m) => Math.hypot(m.x[0] - JAR_X, m.x[2]) > LAB_JAR.r).length);

const late = bench(new World({ seed: 33 }));
for (let i = 0; i < 130; i++) {
  drop(late, JAR_X, 0.35, { y: 2.2, v: -1 });
  late.run(0.07);
}
late.run(2.5);
const FROM = w(79) - 2;
const steady = [w(80) + 6, w(82) + 6, w(84) + 6, w(93) + 32].map((f) => f - LANDING);
let s = 0;
const l0 = late.time;
const dawn = new Recorder(late, 60, { from: FROM });
dawn.record((1346 - FROM) / 30, () => {
  while (s < steady.length && (late.time - l0) * 30 >= steady[s] - FROM) {
    drop(late, JAR_X, 0.16);
    s++;
  }
});
console.log("late", late.marbles.length, "level", Math.max(...late.marbles.map((m) => m.x[1] + m.r)).toFixed(2));

save(`${here}/sim.json`, { all: all.pack(), calm: calm.pack(), dawn: dawn.pack() });

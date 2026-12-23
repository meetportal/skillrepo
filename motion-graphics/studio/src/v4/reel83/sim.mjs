import { readFileSync } from "node:fs";
import { Recorder, save, World } from "../../../../tools/marble_sim.mjs";
import { BIG_JAR, LITTLE_JAR } from "../kits/marble-shape.ts";

const here = import.meta.dirname;
const words = JSON.parse(readFileSync(`${here}/../../../public/vo/83-english-marble-jar/words.json`, "utf8"));
const w = (i) => Math.round((0.2 + words[i].start) * 30);

const SHELF = { min: [-9, -0.3, -1.7], max: [9, 0, 1.2] };
const R = 0.16;
const BLUES = 62;

const world = new World({ seed: 11 });
world.addBox(SHELF.min, SHELF.max);
const jar = world.addJar(BIG_JAR, [0, 0, 0]);
const rand = world.random;
const size = () => R * (0.95 + rand() * 0.1);
const spinQ = () => {
  const q = [rand() - 0.5, rand() - 0.5, rand() - 0.5, rand() - 0.5];
  const l = Math.hypot(...q);
  return q.map((v) => v / l);
};

const HERO = 0.25;
const ring = BIG_JAR.r - BIG_JAR.wall - HERO - 0.002;
const step = 2 * Math.asin((HERO + 0.004) / ring);
const heroes = [-1, 0, 1].map((k) => {
  const a = k * step;
  return world.add({ r: HERO, at: [Math.sin(a) * ring, 0.44 + (k === 0 ? 0.035 : 0), Math.cos(a) * ring], q: [0, Math.sin(k * -0.015), 0, Math.cos(k * 0.015)], pinned: true });
});

for (let i = 0; i < BLUES; i++) {
  const a = rand() * 6.283;
  const d = 0.55 * Math.sqrt(rand());
  world.add({ r: size(), at: [Math.cos(a) * d, 1.2 + rand() * 0.6, Math.sin(a) * d - 0.1], q: spinQ() });
  world.run(0.12);
}
world.run(1.2);
const turned = heroes.map((h) => [...h.q]);
heroes.forEach((h) => (h.pinned = false));
world.run(2.5);
heroes.forEach((h, i) => (h.q = turned[i]));
for (const m of world.marbles) {
  m.v = [0, 0, 0];
  m.w = [0, 0, 0];
}

const START = w(16) - 12;
const FINE = w(30);
const pour = new Recorder(world, 60, { from: START });
const drops = [];
const flow = (from, to, count, ease) => {
  for (let i = 0; i < count; i++) drops.push(from + (to - from) * ease(i / count));
};
flow(START, w(20), 40, (t) => t ** 0.85);
flow(w(20), w(22), 26, (t) => t);
flow(w(22), w(25), 14, (t) => t);
flow(w(25), FINE - 12, Number(process.env.LATE ?? 23), (t) => t ** 0.9);
drops.push(FINE + 1);
const t0 = world.time;
let next = 0;
pour.record((w(36) + 4 - START) / 30, () => {
  while (next < drops.length && world.time - t0 >= (drops[next] - START) / 30) {
    const late = drops[next] > w(22);
    const last = next === drops.length - 1;
    const a = rand() * 6.283;
    const d = (last ? 0.02 : late ? 0.2 : 0.4) * Math.sqrt(rand());
    world.add({ r: size(), at: [Math.cos(a) * d, last ? 3.6 : 4.7 + rand() * 0.3, Math.sin(a) * d], vel: [0, last ? -0.5 : late ? -2 : -7, 0], spin: [rand() * 8 - 4, rand() * 8 - 4, rand() * 8 - 4], q: spinQ() });
    next++;
  }
});
const outside = world.marbles.filter((m) => Math.hypot(m.x[0], m.x[2]) > 1);
console.log("marbles", world.marbles.length, "outside", outside.length, "top", Math.max(...world.marbles.filter((m) => !outside.includes(m)).map((m) => m.x[1] + m.r)).toFixed(3));
console.log("heroes", heroes.map((h) => h.x.map((v) => v.toFixed(3)).join(" ")).join(" | "));
const top = world.marbles.filter((m) => !outside.includes(m)).sort((a, b) => b.x[1] - a.x[1]).slice(0, 6);
console.log("top", top.map((m) => `${m.id}:${m.x.map((v) => v.toFixed(2)).join(",")}`).join(" "));
console.log("speed", Math.max(...world.marbles.map((m) => Math.hypot(...m.v))).toFixed(4));

world.jars.splice(world.jars.indexOf(jar), 1);
world.memory.clear();
for (const m of world.marbles) {
  const rho = Math.hypot(m.x[0], m.x[2]) || 1e-3;
  const k = rho / 0.8;
  const out = (2.6 + rand() * 2.4) * k * (0.65 + 0.5 * (1 - m.x[1] / 2.4));
  m.v = [(m.x[0] / rho) * out + rand() - 0.5, rand() * 2.6 * k - 0.4, (m.x[2] / rho) * out + rand() - 0.3];
  m.w = [rand() * 16 - 8, rand() * 16 - 8, rand() * 16 - 8];
}
const toss = [[-0.3, 7.4, 1.9], [0.0, 9.0, 1.6], [0.35, 8.2, 2.0]];
heroes.forEach((h, i) => {
  h.v = toss[i];
  h.im *= 0.12;
  h.w = [[-0.2, 0.3, 0.5], [0.2, -0.3, -0.9], [0.2, -0.2, -0.9]][i];
});
const burst = new Recorder(world, 120, {});
burst.record(1.9);

const LITTLE = [-1.1, 0, 1.1];
const calm = new World({ seed: 5 });
calm.addBox([-9, -0.3, -1.7], [9, 0, 1.2]);
LITTLE.forEach((x) => calm.addJar(LITTLE_JAR, [x, 0, 0]));
const cr = calm.random;
LITTLE.forEach((x) => calm.add({ r: 0.15, at: [x + 0.1, 0.4, 0.1], q: [0, 0.3, 0.2, 0.93] }));
calm.run(2);
const DAYS = [w(61), w(63), w(67)];
const from = w(53);
const little = new Recorder(calm, 60, { from });
const plan = DAYS.flatMap((day) => LITTLE.map((x, i) => ({ at: day - 9 + i * 4, x }))).sort((a, b) => a.at - b.at);
let k = 0;
const c0 = calm.time;
little.record((w(69) + 40 - from) / 30, () => {
  while (k < plan.length && calm.time - c0 >= (plan[k].at - from) / 30) {
    calm.add({ r: 0.15, at: [plan[k].x + cr() * 0.16 - 0.08, 3.4, cr() * 0.16 - 0.08], vel: [0, -2.5, 0], spin: [cr() * 6, cr() * 6, cr() * 6], q: [cr() - 0.5, cr() - 0.5, cr() - 0.5, cr()].map((v, _, q) => v / Math.hypot(...q)) });
    k++;
  }
});

save(`${here}/sim.json`, { pour: pour.pack(), burst: burst.pack(), little: little.pack() });

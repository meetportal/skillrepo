import { readFileSync } from "node:fs";
import { Recorder, save, World } from "../../../../tools/marble_sim.mjs";
import { HERO_R, OLD_JAR, POT, POTS } from "./shapes.ts";

const here = import.meta.dirname;
const words = JSON.parse(readFileSync(`${here}/../../../public/vo/124-hinglish-marble-jar/words.json`, "utf8"));
const w = (i) => Math.round((0.2 + words[i].start) * 30);
const beat = (f) => (Math.abs(Math.round(f / 15) * 15 - f) <= 4 ? Math.round(f / 15) * 15 : f);
const R = 0.19;
const DIRT = [[-14, -0.4, -3.6], [14, 0, 12]];

const quat = (rand) => {
  const q = [rand() - 0.5, rand() - 0.5, rand() - 0.5, rand() - 0.5];
  const l = Math.hypot(...q);
  return q.map((v) => v / l);
};
const yard = (seed, jars) => {
  const world = new World({ seed, friction: 0.36, bounce: 0.24 });
  world.addBox(...DIRT);
  const made = jars.map(([shape, at]) => world.addJar(shape, at));
  return { world, jars: made, rand: world.random };
};
const calmDown = (world) => {
  for (const m of world.marbles) {
    m.v = [0, 0, 0];
    m.w = [0, 0, 0];
  }
};
const drag = (world) => () => {
  for (const m of world.marbles) {
    if (m.pinned || m.x[1] > m.r + 0.03) continue;
    for (const i of [0, 2]) m.v[i] *= 0.9978;
    m.w = m.w.map((v) => v * 0.9978);
  }
};

const START = w(10) - 9;
const BURST = w(19) - 1;
const { world, rand, jars } = yard(21, [[OLD_JAR, [0, 0, 0]]]);
const size = () => R * (0.94 + rand() * 0.12);
for (let i = 0; i < 9; i++) {
  const a = rand() * 6.283;
  world.add({ r: size(), at: [Math.cos(a) * 0.5, 0.6 + rand(), Math.sin(a) * 0.5], q: quat(rand) });
  world.run(0.15);
}
world.run(1.6);
calmDown(world);
const rain = new Recorder(world, 60, { from: START });
const COUNT = 128;
const drops = Array.from({ length: COUNT }, (_, i) => START + (BURST - 12 - START) * (i / COUNT) ** 0.82);
const t0 = world.time;
let next = 0;
rain.record((BURST - START) / 30, () => {
  while (next < drops.length && world.time - t0 >= (drops[next] - START) / 30) {
    const a = rand() * 6.283;
    const d = (rand() > 0.93 ? 1.05 : 0.56) * Math.sqrt(rand());
    world.add({ r: size(), at: [Math.cos(a) * d, 6 + rand() * 0.6, Math.sin(a) * d], vel: [0, -7, 0], spin: [rand() * 8 - 4, rand() * 8 - 4, rand() * 8 - 4], q: quat(rand) });
    next++;
  }
});
console.log("rain", world.marbles.length, "outside", world.marbles.filter((m) => Math.hypot(m.x[0], m.x[2]) > 1.06).length, "top", Math.max(...world.marbles.filter((m) => Math.hypot(m.x[0], m.x[2]) < 0.8).map((m) => m.x[1])).toFixed(2));

const blow = (world, jar, rand, power, forward) => {
  world.jars.splice(world.jars.indexOf(jar), 1);
  world.memory.clear();
  for (const m of world.marbles) {
    const rho = Math.hypot(m.x[0], m.x[2]) || 1e-3;
    if (rho > 1.1) continue;
    const k = rho / 0.85;
    const out = power * (0.6 + rand() * 0.8) * k * (0.6 + 0.5 * (1 - m.x[1] / 2.3));
    m.v = [(m.x[0] / rho) * out + rand() - 0.5, rand() * 2.8 * k - 0.4, (m.x[2] / rho) * out + (rand() - 0.2) * forward];
    m.w = [rand() * 14 - 7, rand() * 14 - 7, rand() * 14 - 7];
  }
};
blow(world, jars[0], rand, 5.6, 1.6);
const burst = new Recorder(world, 120, {});
burst.record(2.6, drag(world));

const NAMES = [28, 30, 32].map((i) => beat(w(i)));
const CRASH = beat(w(40));
const p = yard(8, [[OLD_JAR, [0, 0, 0]]]);
for (let i = 0; i < 25; i++) {
  const a = p.rand() * 6.283;
  const d = 0.5 * Math.sqrt(p.rand());
  p.world.add({ r: R * (0.94 + p.rand() * 0.12), at: [Math.cos(a) * d, 0.9 + p.rand() * 0.6, Math.sin(a) * d], q: quat(p.rand) });
  p.world.run(0.12);
}
p.world.run(2.5);
calmDown(p.world);
const PF = beat(w(24));
const pile = new Recorder(p.world, 60, { from: PF });
const homes = [[-0.33, 0.58], [0.33, 0.58], [0.0, 0.6]];
const heroes = [];
const p0 = p.world.time;
pile.record((CRASH - PF) / 30, () => {
  const f = PF + (p.world.time - p0) * 30;
  NAMES.forEach((at, i) => {
    if (heroes.length === i && f >= at - 7) heroes.push(p.world.add({ r: HERO_R, at: [homes[i][0] * 0.9, 3.7, 0.38], vel: [0, -5, 0], spin: [2, 3 - i * 3, 1.5], q: quat(p.rand) }));
  });
  heroes.forEach((h, i) => {
    if (h.x[1] > 2.2) return;
    h.v[0] += (homes[i][0] - h.x[0]) * 0.2;
    h.v[2] += (homes[i][1] - h.x[2]) * 0.2;
    if (f > NAMES[i] + 8) {
      h.w = h.w.map((v) => v * 0.98);
      h.v[0] *= 0.99;
      h.v[2] *= 0.99;
    }
  });
});
console.log("heroes", heroes.map((h) => `${h.id}:${h.x.map((v) => v.toFixed(2)).join(",")}`).join(" "), "bed", Math.max(...p.world.marbles.filter((m) => !heroes.includes(m)).map((m) => m.x[1] + m.r)).toFixed(2));
const settled = heroes.map((h) => [...h.q]);
const pileData = pile.pack();
blow(p.world, p.jars[0], p.rand, 4.4, 3.4);
const toss = [[-1.5, 2.4, 5.6], [1.3, 2.9, 5.0], [0.1, 4.4, 4.2]];
heroes.forEach((h, i) => {
  h.v = toss[i];
  h.w = [[5, 1, 2], [4, -1, -2], [3, 0.5, -1]][i];
});
const crash = new Recorder(p.world, 120, {});
crash.record(1.4, drag(p.world));

const DAYS = [w(63) - 1, w(65) - 1, w(66)];
const LF = w(53) - 12;
const l = yard(5, POTS.map((x) => [POT, [x, 0, 0]]));
POTS.forEach((x, i) => {
  l.world.add({ r: 0.15, at: [x + 0.12, 0.4, 0.14], q: quat(l.rand) });
  if (i !== 1) l.world.add({ r: 0.15, at: [x - 0.14, 0.6, -0.05], q: quat(l.rand) });
});
l.world.run(2);
calmDown(l.world);
const little = new Recorder(l.world, 60, { from: LF, first: l.world.marbles.length });
const plan = DAYS.flatMap((day, d) => POTS.flatMap((x, i) => [0, 1].map((n) => ({ at: day - 3 + i * 3 + n * 5 + d, x })))).sort((a, b) => a.at - b.at);
let k = 0;
const l0 = l.world.time;
little.record((w(69) + 40 - LF) / 30, () => {
  while (k < plan.length && l.world.time - l0 >= (plan[k].at - LF) / 30) {
    l.world.add({ r: 0.15, at: [plan[k].x + l.rand() * 0.16 - 0.08, 3.6, l.rand() * 0.16 - 0.08], vel: [0, -2.5, 0], spin: [l.rand() * 6, l.rand() * 6, l.rand() * 6], q: quat(l.rand) });
    k++;
  }
});
console.log("little", l.world.marbles.length, "lost", l.world.marbles.filter((m) => !POTS.some((x) => Math.hypot(m.x[0] - x, m.x[2]) < 0.56)).length);

save(`${here}/sim.json`, { rain: rain.pack(), burst: burst.pack(), pile: { ...pileData, heroes: heroes.map((h) => h.id), settled }, crash: crash.pack(), little: little.pack() });

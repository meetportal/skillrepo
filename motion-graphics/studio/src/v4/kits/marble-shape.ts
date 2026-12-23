export type JarShape = { r: number; h: number; neck: number; shoulder: number; collar: number; wall: number; base: number };
export type P2 = [number, number];

export const BIG_JAR: JarShape = { r: 1, h: 2.3, neck: 0.76, shoulder: 0.4, collar: 0.3, wall: 0.05, base: 0.1 };
export const LITTLE_JAR: JarShape = { r: 0.52, h: 1.24, neck: 0.42, shoulder: 0.2, collar: 0.2, wall: 0.034, base: 0.06 };

const arc = (cx: number, cy: number, r: number, from: number, to: number, n: number): P2[] =>
  Array.from({ length: n + 1 }, (_, i) => {
    const a = from + ((to - from) * i) / n;
    return [cx + Math.cos(a) * r, cy + Math.sin(a) * r] as P2;
  });

const bend = (a: P2, b: P2, n: number): P2[] =>
  Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n;
    const s = t * t * (3 - 2 * t);
    const y = a[1] + (b[1] - a[1]) * t;
    return [a[0] + (b[0] - a[0]) * s, y] as P2;
  });

export const outerWall = (s: JarShape): P2[] => {
  const corner = s.r * 0.17;
  const neckY = s.h - s.collar;
  const bodyY = neckY - s.shoulder;
  const lip = s.wall * 0.95;
  return [
    [0, 0],
    [s.r * 0.5, 0],
    ...arc(s.r - corner, corner, corner, -Math.PI / 2, 0, 12),
    ...Array.from({ length: 9 }, (_, i) => [s.r, corner + ((bodyY - corner) * (i + 1)) / 10] as P2),
    ...bend([s.r, bodyY], [s.neck, neckY], 18),
    [s.neck, s.h - lip * 2.6],
    ...arc(s.neck, s.h - lip, lip, -Math.PI / 3, Math.PI / 2, 10),
  ];
};

export const innerWall = (s: JarShape): P2[] => {
  const r = s.r - s.wall;
  const neck = s.neck - s.wall;
  const corner = s.r * 0.17;
  const neckY = s.h - s.collar;
  const bodyY = neckY - s.shoulder;
  const lip = s.wall * 0.95;
  return [
    [0, s.base],
    [r * 0.5, s.base],
    ...arc(r - corner, s.base + corner, corner, -Math.PI / 2, 0, 10),
    ...bend([r, bodyY], [neck, neckY], 14),
    [neck, s.h - lip],
    [s.neck, s.h],
  ];
};

export const radiusAt = (s: JarShape, y: number) => {
  const wall = outerWall(s);
  for (let i = 1; i < wall.length; i++) {
    const [r0, y0] = wall[i - 1]!;
    const [r1, y1] = wall[i]!;
    if (y1 > y0 && y >= y0 && y <= y1) return r0 + ((r1 - r0) * (y - y0)) / (y1 - y0);
  }
  return s.neck;
};

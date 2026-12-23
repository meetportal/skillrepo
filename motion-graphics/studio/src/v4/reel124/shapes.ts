import type { JarShape } from "../kits/marble-shape.ts";

export const OLD_JAR: JarShape = { r: 1.05, h: 2.3, neck: 0.85, shoulder: 0.34, collar: 0.22, wall: 0.06, base: 0.1 };
export const POT: JarShape = { r: 0.56, h: 1.14, neck: 0.43, shoulder: 0.2, collar: 0.15, wall: 0.036, base: 0.06 };
export const HERO_R = 0.3;
export const POTS = [-1.2, 0, 1.2] as const;

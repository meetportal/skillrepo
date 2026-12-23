import type { JarShape } from "../kits/marble-shape";

export const LAB_JAR: JarShape = { r: 0.85, h: 2.9, neck: 0.7, shoulder: 0.26, collar: 0.24, wall: 0.048, base: 0.12 };
export const JAR_X = 0.93;
export const LID = 0.09;
export const EDGE_Z = 1.5;
export const TRAY = { x: [-1.46, -0.14], y: [-0.78, -0.14], z: [1.55, 2.45], wall: 0.05 } as const;

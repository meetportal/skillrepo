import { clamp, linear, mix } from "./ease";

export type RGB = [number, number, number];
/** Colours of a sky for one height of the sun: from the horizon (0) up to the top of the picture (1). */
export type Row = { el: number; c: string[] };
/** `am` and `pm` need the same heights from 14 degrees on, so that noon has no seam. `sun` and `low`: colour of the light high and low. `ink`, `pale`: type on a bright and on a dark sky. */
export type SkyTable = { am: Row[]; pm: Row[]; sun: string; low: string; moon: string; ink: string; pale: string };
/** Places of the five colours of a row, as shares of the sky's height. */
export const STOPS = [0, 0.16, 0.4, 0.7, 1];

const night: Row[] = [
  { el: -18, c: ["#1B2744", "#141E3A", "#0E162E", "#0A1024", "#070C1C"] },
  { el: -10, c: ["#3A4A6C", "#273860", "#18284E", "#101D3E", "#0B152F"] },
];
const day: Row[] = [
  { el: 14, c: ["#F1EAD4", "#DCE8E4", "#B0D3E5", "#7BB4DD", "#4F93CE"] },
  { el: 30, c: ["#DCECF0", "#C0E0EF", "#92C8EA", "#64ABDF", "#428FD1"] },
  { el: 60, c: ["#D5E9F1", "#B4DAEE", "#82BEE7", "#549FDA", "#3783C8"] },
];
export const SKIES: Record<string, SkyTable> = {
  /** the plain sky of a fine day */
  clear: {
    am: [...night, { el: -4, c: ["#E9B48A", "#A9A29C", "#5F82A4", "#33588A", "#1E3C6C"] }, { el: 0, c: ["#FFC680", "#F3CDA2", "#B4C2C4", "#7099BD", "#4472A4"] }, { el: 5, c: ["#FFE0A6", "#F4E2C2", "#C4D7D8", "#8AB6D3", "#5B93C4"] }, ...day],
    pm: [...night, { el: -4, c: ["#EE8B52", "#BF8B72", "#647C98", "#305283", "#1B3765"] }, { el: 0, c: ["#FF9E4B", "#F9B57C", "#C3B9A9", "#6F94B2", "#3F6B9B"] }, { el: 5, c: ["#FFC87A", "#F9D3A0", "#D3D2C2", "#8CB0C6", "#5B8DB8"] }, ...day],
    sun: "#FFF6E4", low: "#FFAE5E", moon: "#B9CCF0", ink: "#0C2036", pale: "#FFF8EA",
  },
  /** dust in the air: peach below, teal blue above, ink blue at night */
  dust: {
    am: [{ el: -18, c: ["#22304C", "#182643", "#101C36", "#0B152B", "#081022"] }, { el: -10, c: ["#4B5A74", "#2F4868", "#1D3656", "#132845", "#0D1D36"] }, { el: -4, c: ["#F0AE84", "#C09B84", "#688B93", "#356A7E", "#1F4C64"] }, { el: 0, c: ["#FFBF8A", "#F8C79E", "#CFC2A8", "#7FA6A6", "#4B8591"] }, { el: 5, c: ["#FFD3A2", "#F9D8B2", "#DDD4BC", "#9FBFBB", "#659DA6"] }, { el: 14, c: ["#FBE2C2", "#F1E0C6", "#CDD8CC", "#93BEC2", "#5E9FAF"] }, { el: 30, c: ["#F3E6D0", "#E3E2D0", "#B7D2CF", "#80B5BF", "#5098AD"] }, { el: 60, c: ["#EEE5D2", "#DAE0D2", "#A9CBCC", "#72ACBA", "#478FA6"] }],
    pm: [{ el: -18, c: ["#22304C", "#182643", "#101C36", "#0B152B", "#081022"] }, { el: -10, c: ["#5A5B70", "#344866", "#1D3656", "#132845", "#0D1D36"] }, { el: -4, c: ["#F28C5C", "#CB8E74", "#6C8288", "#336276", "#1D465E"] }, { el: 0, c: ["#FF9F62", "#FBB083", "#D3B797", "#7D9E9C", "#467C89"] }, { el: 5, c: ["#FFBE85", "#FBCB9E", "#DFCCB0", "#9CB9B3", "#62979F"] }, { el: 14, c: ["#FBE2C2", "#F1E0C6", "#CDD8CC", "#93BEC2", "#5E9FAF"] }, { el: 30, c: ["#F3E6D0", "#E3E2D0", "#B7D2CF", "#80B5BF", "#5098AD"] }, { el: 60, c: ["#EEE5D2", "#DAE0D2", "#A9CBCC", "#72ACBA", "#478FA6"] }],
    sun: "#FFF0D8", low: "#FF9F5E", moon: "#B4CBE6", ink: "#12303F", pale: "#FFF3E2",
  },
  /** high latitude: pale, clean, a low sun and long yellow evenings */
  north: {
    am: [{ el: -18, c: ["#22364A", "#182B40", "#102034", "#0B1829", "#081220"] }, { el: -10, c: ["#567184", "#37586F", "#21435B", "#153149", "#0E2438"] }, { el: -4, c: ["#F2D9A0", "#BFC9B4", "#7DA6B4", "#4A7C98", "#2C5B7B"] }, { el: 0, c: ["#FDE7AE", "#E9E6C6", "#B7D1CE", "#82AFBF", "#558BA6"] }, { el: 5, c: ["#FDF0CA", "#ECEFDC", "#C6DCDC", "#9AC2CF", "#6FA4BC"] }, { el: 14, c: ["#F5F2E0", "#E4EEE8", "#C5DEE3", "#9DC7D6", "#76ACC5"] }, { el: 60, c: ["#EAF1EE", "#D8E9EB", "#B6D7E1", "#8DBFD3", "#68A5C2"] }],
    pm: [{ el: -18, c: ["#22364A", "#182B40", "#102034", "#0B1829", "#081220"] }, { el: -10, c: ["#6A7580", "#3F596D", "#21435B", "#153149", "#0E2438"] }, { el: -4, c: ["#F6BE74", "#CDBB9A", "#7F9FA9", "#47758F", "#295573"] }, { el: 0, c: ["#FFD488", "#F2DBAC", "#BFCCC0", "#82A9B6", "#52839D"] }, { el: 5, c: ["#FFE6B2", "#F2E9CC", "#CBDAD4", "#9ABDC8", "#6D9FB5"] }, { el: 14, c: ["#F5F2E0", "#E4EEE8", "#C5DEE3", "#9DC7D6", "#76ACC5"] }, { el: 60, c: ["#EAF1EE", "#D8E9EB", "#B6D7E1", "#8DBFD3", "#68A5C2"] }],
    sun: "#FFF8E8", low: "#FFC878", moon: "#BFD4E6", ink: "#12283A", pale: "#FBF8EC",
  },
};
/** A sky of your own: same form as the three above. */
export const addSky = (name: string, table: SkyTable) => { SKIES[name] = table; };

// Mixed as the eye sees it (OKLab), so that the way from orange to blue stays clean.
const lab = (c: RGB): RGB => {
  const l = Math.cbrt(0.4122214708 * c[0] + 0.5363325363 * c[1] + 0.0514459929 * c[2]), m = Math.cbrt(0.2119034982 * c[0] + 0.6806995451 * c[1] + 0.1073969566 * c[2]), s = Math.cbrt(0.0883024619 * c[0] + 0.2817188376 * c[1] + 0.6299787005 * c[2]);
  return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s];
};
const unlab = (c: RGB): RGB => {
  const l = (c[0] + 0.3963377774 * c[1] + 0.2158037573 * c[2]) ** 3, m = (c[0] - 0.1055613458 * c[1] - 0.0638541728 * c[2]) ** 3, s = (c[0] - 0.0894841775 * c[1] - 1.291485548 * c[2]) ** 3;
  return [Math.max(0, 4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s), Math.max(0, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s), Math.max(0, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s)];
};
/** A smooth curve through points that never overshoots them. */
const through = (xs: number[], ys: number[], x: number): number => {
  const n = xs.length;
  if (x <= xs[0]!) return ys[0]!;
  if (x >= xs[n - 1]!) return ys[n - 1]!;
  let i = 0; while (x > xs[i + 1]!) i++;
  const s = (k: number) => (ys[k + 1]! - ys[k]!) / (xs[k + 1]! - xs[k]!);
  const m = (k: number) => { if (k <= 0) return s(0); if (k >= n - 1) return s(n - 2); const a = s(k - 1), b = s(k); return a * b <= 0 ? 0 : (2 * a * b) / (a + b); };
  const h = xs[i + 1]! - xs[i]!, t = (x - xs[i]!) / h, a = ys[i]!, b = ys[i + 1]!;
  return a + t * (h * m(i) + t * (3 * (b - a) - h * (2 * m(i) + m(i + 1)) + t * (2 * (a - b) + h * (m(i) + m(i + 1)))));
};
const labs = new Map<string, RGB>();
const labOf = (h: string) => { let v = labs.get(h); if (!v) labs.set(h, (v = lab(linear(h)))); return v; };
const rowAt = (rows: Row[], el: number): RGB[] => STOPS.map((_, k) => [0, 1, 2].map((c) => through(rows.map((r) => r.el), rows.map((r) => labOf(r.c[k]!)[c]!), el)) as RGB);

/** The sky as five colours (OKLab) for a height of the sun; `pm` 0 morning, 1 evening. */
export const skyRow = (t: SkyTable, el: number, pm: number): RGB[] => { const a = rowAt(t.am, el), b = pm > 0 ? rowAt(t.pm, el) : a; return a.map((v, k) => v.map((x, c) => mix(x, b[k]![c]!, pm)) as RGB); };
/** Linear colour at a share `u` of the sky's height. */
export const skyAt = (row: RGB[], u: number): RGB => unlab([0, 1, 2].map((c) => through(STOPS, row.map((r) => r[c]!), u)) as RGB);
export const grey = (c: RGB) => 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
export const contrast = (a: number, b: number) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
/** Colour of sunlight: less blue the longer its way through the air. */
export const sunlight = (t: SkyTable, el: number): RGB => { const a = linear(t.sun), b = linear(t.low), k = clamp(1.25 * Math.exp(-Math.max(0, el) / 9)); return [0, 1, 2].map((i) => mix(a[i]!, b[i]!, k)) as RGB; };

/** Plain forms. Their 0,0 is the middle (rule: the left end), sizes in px as seen from the pose. Holes by even and odd. */
export type Form = { d: string; box: [number, number, number, number] };
const n = (v: number) => { if (!Number.isFinite(v)) throw new Error("a form needs numbers"); return Math.round(v * 100) / 100; };
const circle = (r: number) => `M${n(-r)} 0A${n(r)} ${n(r)} 0 1 1 ${n(r)} 0A${n(r)} ${n(r)} 0 1 1 ${n(-r)} 0Z`;
export const disc = (r: number): Form => ({ d: circle(r), box: [-r, -r, r, r] });
/** r is the outer radius, w the width of the band. */
export const ring = (r: number, w: number): Form => { if (w >= r) throw new Error(`ring(${r}, ${w}): the band must be narrower than the radius`); return { d: circle(r) + circle(r - w), box: [-r, -r, r, r] }; };
export const box = (w: number, h: number, r = 0): Form => {
  const a = w / 2, b = h / 2; r = Math.min(r, a, b);
  return { d: r ? `M${n(-a + r)} ${n(-b)}H${n(a - r)}A${n(r)} ${n(r)} 0 0 1 ${n(a)} ${n(-b + r)}V${n(b - r)}A${n(r)} ${n(r)} 0 0 1 ${n(a - r)} ${n(b)}H${n(-a + r)}A${n(r)} ${n(r)} 0 0 1 ${n(-a)} ${n(b - r)}V${n(-b + r)}A${n(r)} ${n(r)} 0 0 1 ${n(-a + r)} ${n(-b)}Z` : `M${n(-a)} ${n(-b)}H${n(a)}V${n(b)}H${n(-a)}Z`, box: [-a, -b, a, b] };
};
/** A bar with round ends. */
export const bar = (w: number, h: number): Form => box(w, h, Math.min(w, h) / 2);
/** A line from its left end to the right. */
export const rule = (w: number, h: number): Form => ({ d: `M0 ${n(-h / 2)}H${n(w)}V${n(h / 2)}H0Z`, box: [0, -h / 2, w, h / 2] });
/** Any closed SVG path (absolute commands) with its bounds left, top, right, bottom. */
export const path = (d: string, box: [number, number, number, number]): Form => ({ d, box });

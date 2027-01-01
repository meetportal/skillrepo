import { Film, panesAt } from "./film";

/** Speed of the ribs at frame f in rib widths per frame. Over 0.35 they would flicker, so the frame is then blended from several moments. */
export const ribSpeed = (film: Film, f: number) => { let v = 0; const a = panesAt(film, f), b = panesAt(film, f + 0.5); for (const p of a) { const q = b.find((k) => k.name === p.name); if (!q) continue; const c = Math.cos((p.angle * Math.PI) / 180), s = Math.sin((p.angle * Math.PI) / 180); if (!p.still) v = Math.max(v, (2 * Math.abs((q.x - p.x) * c + (q.y - p.y) * s)) / p.rib); v = Math.max(v, (Math.abs(q.angle - p.angle) * 2 * Math.PI * 500) / 180 / p.rib, (Math.abs(1 / q.rib - 1 / p.rib) * Math.min(1000, p.w)) / 1,
    ((Math.abs(q.open - p.open) * 2 * Math.PI) / 180) * (p.w * 0.6 * (0.35 + Math.sin((p.open * Math.PI) / 180))) / p.rib / Math.max(0.3, Math.cos((p.open * Math.PI) / 180))); } return v; };


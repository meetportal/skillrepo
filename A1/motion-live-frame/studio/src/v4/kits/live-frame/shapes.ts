/** Plain forms. Every one is drawn round its own 0,0, which lies where the comment says. `fill` is painted with `ink`, `line` is a stroke and `inlay` a surface in `ink2`, `bar` a stroke in `ink`. Parts that overlap stay solid; `holes: true` lets an inner contour cut a hole. */
export type Box = [number, number, number, number];   // x0 y0 x1 y1
export type Form = { fill: string; line?: string; width?: number; inlay?: string; bar?: string; thick?: number; holes?: boolean; box: Box };
const r1 = (v: number) => Math.round(v * 10) / 10;
const poly = (p: number[][]) => "M" + p.map((q) => `${r1(q[0]!)} ${r1(q[1]!)}`).join("L") + "Z";
const arcs = (r: number, cy = 0) => `M${-r} ${cy}A${r} ${r} 0 1 1 ${r} ${cy}A${r} ${r} 0 1 1 ${-r} ${cy}Z`;
/** middle */
export const disc = (r: number): Form => ({ fill: arcs(r), box: [-r, -r, r, r] });
/** middle; r is the outer radius, t the thickness inwards */
export const ring = (r: number, t: number): Form => ({ fill: arcs(r) + arcs(r - t), holes: true, box: [-r, -r, r, r] });
/** middle */
export const rect = (w: number, h: number): Form => ({ fill: poly([[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]]), box: [-w / 2, -h / 2, w / 2, h / 2] });
/** middle of the flat side; the round side is up */
export const half = (r: number): Form => ({ fill: `M${-r} 0A${r} ${r} 0 0 1 ${r} 0Z`, box: [-r, -r, r, 0] });
/** An envelope, standing on its foot: 0,0 is the middle of the lower edge. The flap is a band in ink2, `width` px thick, that ends in the corners; open: true puts it up. */
export const letter = (w: number, h: number, o: { open?: boolean; width?: number } = {}): Form => {
  const t = o.width ?? Math.max(3, w * 0.035), d = h * 0.56, v = t * Math.hypot(w / 2, d) / (w / 2), inlay = poly([[-w / 2, -h], [0, -h + d - v / 2], [w / 2, -h], [w / 2, -h + v], [0, -h + d + v / 2], [-w / 2, -h + v]]);
  return o.open
    ? { fill: poly([[-w / 2, 0], [-w / 2, -h], [0, -h - d], [w / 2, -h], [w / 2, 0]]), inlay, box: [-w / 2, -h - d, w / 2, 0] }
    : { fill: poly([[-w / 2, -h], [w / 2, -h], [w / 2, 0], [-w / 2, 0]]), inlay, box: [-w / 2, -h, w / 2, 0] };
};
/** A dune from left foot to right foot, lean -1 to 1 moves the top. 0,0 is the middle of the ground line. */
export const hill = (w: number, h: number, lean = 0): Form => { const x = (lean * w) / 4, a = w * 0.24; return { fill: `M${-w / 2} 0C${r1(-w / 2 + a)} 0 ${r1(x - a)} ${-h} ${r1(x)} ${-h}C${r1(x + a)} ${-h} ${r1(w / 2 - a)} 0 ${w / 2} 0Z`, box: [-w / 2, -h, w / 2, 0] }; };
/** Stairs that go up to the right, n of them. 0,0 is the left foot. */
export const steps = (n: number, w: number, h: number): Form => { const p = [[0, 0]]; for (let i = 0; i < n; i++) p.push([(w * i) / n, (-h * (i + 1)) / n], [(w * (i + 1)) / n, (-h * (i + 1)) / n]); return { fill: poly([...p, [w, 0]]), box: [0, -h, w, 0] }; };
/** An open line through points, `thick` px wide, in `ink`, round at ends and corners. Several lines: stroke([[[0, 0], [90, 0]], [[45, 0], [45, 80]]], 12). */
export const stroke = (p: [number, number][] | [number, number][][], thick: number): Form => { const l = (Array.isArray(p[0]![0]) ? p : [p]) as [number, number][][], b = boxOf(l.flat(2)), h = thick / 2; return { fill: "", bar: l.map((q) => "M" + q.map(([x, y]) => `${r1(x)} ${r1(y)}`).join("L")).join(""), thick, box: [b[0] - h, b[1] - h, b[2] + h, b[3] + h] }; };
/** Any other form from corner points. */
export const corners = (p: [number, number][]): Form => ({ fill: poly(p), box: boxOf(p.flat()) });
const boxOf = (n: number[]): Box => { const x = n.filter((_, i) => i % 2 === 0), y = n.filter((_, i) => i % 2); return [Math.min(...x), Math.min(...y), Math.max(...x), Math.max(...y)]; };
/** An svg path with capital letters M L Q C H V A Z only (absolute). The box of a path with arcs is that of its end points: give your own for arcs. */
export const path = (d: string, box?: Box): Form => {
  if (/[a-z]/.test(d.replace(/e/g, ""))) throw new Error(`path("${d.slice(0, 20)}..."): write absolute commands in capitals (M L Q C H V A Z)`);
  const pts: number[] = []; let x = 0, y = 0;
  for (const m of d.matchAll(/([MLQCHVAZ])([^MLQCHVAZ]*)/g)) {
    const v = (m[2]!.match(/-?[\d.]+/g) ?? []).map(Number);
    if (m[1] === "H") v.forEach((q) => pts.push((x = q), y)); else if (m[1] === "V") v.forEach((q) => pts.push(x, (y = q)));
    else if (m[1] === "A") for (let i = 0; i + 6 < v.length; i += 7) pts.push((x = v[i + 5]!), (y = v[i + 6]!));
    else for (let i = 0; i + 1 < v.length; i += 2) pts.push((x = v[i]!), (y = v[i + 1]!));
  }
  return { fill: d, box: box ?? boxOf(pts) };
};

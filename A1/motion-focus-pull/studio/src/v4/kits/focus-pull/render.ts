import { Film, groundAt, light3, Piece, piecesAt } from "./film";

const W = 1080, H = 1920, FINE = 14, PAD = 3;
let board: CanvasRenderingContext2D | undefined, rowA = new Float32Array(0), grid = { key: "", v: new Float32Array(0) };
const sheet = (w: number, h: number) => {
  if (!board || board.canvas.width < w || board.canvas.height < h) { const c = document.createElement("canvas"); c.width = Math.max(w, board?.canvas.width ?? 0, 1200); c.height = Math.max(h, board?.canvas.height ?? 0, 2000); board = c.getContext("2d", { willReadFrequently: true })!; }
  return board;
};
/** Half width of the kernel in each row, exact area per row, so that the blur grows without steps. blades: an iris of straight blades. */
const kernel = (r: number, blades: number) => {
  const n = Math.ceil(r + 0.5), cos = Math.cos(Math.PI / Math.max(3, blades)), turn = Math.PI / 10;
  const wide = (y: number) => {
    if (Math.abs(y) >= r) return [0, 0];
    let a = -Math.sqrt(r * r - y * y), b = -a;
    // the blades cut the disc a little: halfway between circle and polygon, as a real iris that is not quite closed
    if (blades) for (let i = 0; i < blades; i++) { const t = turn + (i * 2 * Math.PI) / blades, cx = Math.cos(t), cy = Math.sin(t), q = r * (0.35 + 0.65 * cos) - y * cy; if (cx > 1e-6) b = Math.min(b, q / cx); else if (cx < -1e-6) a = Math.max(a, q / cx); else if (q < 0) return [0, 0]; }
    return b > a ? [a, b] : [0, 0];
  };
  let sum = 0; const rows: { y: number; a: number; b: number }[] = [];
  for (let j = -n; j <= n; j++) {
    let a = 0, b = 0, hit = 0; const N = 8;
    for (let i = 0; i < N; i++) { const [p, q] = wide(j - 0.5 + (i + 0.5) / N) as [number, number]; if (q > p) { a += p; b += q; hit++; } }
    if (!hit) continue;
    a /= N; b /= N; rows.push({ y: j, a, b }); sum += b - a;
  }
  return { rows, sum };
};
/** Coverage of one piece after the lens: a small even map and where it lies on the screen. */
export const veil = (p: Piece, blades: number) => {
  const r = p.r < 0.3 ? 0 : p.r, s = Math.min(1, FINE / Math.max(r, 1)), ext = r + PAD / s, mv = Math.hypot(p.vx, p.vy), ex = ext + Math.abs(p.vx) / 2, ey = ext + Math.abs(p.vy) / 2;
  // only what can reach the picture
  const x0 = Math.floor(Math.max(p.box[0] - ex, -ex)), y0 = Math.floor(Math.max(p.box[1] - ey, -ey)), x1 = Math.ceil(Math.min(p.box[2] + ex, W + ex)), y1 = Math.ceil(Math.min(p.box[3] + ey, H + ey));
  if (x1 <= x0 || y1 <= y0 || p.box[2] + ex <= 0 || p.box[3] + ey <= 0 || p.box[0] - ex >= W || p.box[1] - ey >= H) return;
  const w = Math.ceil((x1 - x0) * s) + 1, h = Math.ceil((y1 - y0) * s) + 1, c = sheet(w, h), a = (p.rot * Math.PI) / 180;
  c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, w, h); c.fillStyle = "#fff";
  for (const o of p.outlines) { c.setTransform(s, 0, 0, s, (p.x - x0) * s, (p.y - y0) * s); c.rotate(a); c.scale(p.k, p.k); c.translate(o.x, o.y); c.fill(new Path2D(o.d), p.rule); }
  const px = c.getImageData(0, 0, w, h).data; let m = new Float32Array(w * h);
  for (let i = 0, j = 3; i < m.length; i++, j += 4) m[i] = px[j]! / 255;
  if (r > 0) {
    const { rows, sum } = kernel(r * s, blades), W1 = w + 1;
    if (rowA.length < W1 * h) rowA = new Float32Array(W1 * h);
    for (let y = 0; y < h; y++) { let q = 0; rowA[y * W1] = 0; for (let x = 0; x < w; x++) { q += m[y * w + x]!; rowA[y * W1 + x + 1] = q; } }
    const o = new Float32Array(w * h);
    for (const k of rows) {
      const ia = Math.floor(k.a + 0.5), fa = k.a + 0.5 - ia, ib = Math.floor(k.b + 0.5), fb = k.b + 0.5 - ib;
      for (let y = Math.max(0, -k.y); y < Math.min(h, h - k.y); y++) {
        const b = (y + k.y) * W1, e = y * w;
        if (rowA[b + w] === 0) continue;
        for (let x = 0; x < w; x++) {
          let i = x + ia, j = x + ib; i = i < 0 ? 0 : i > w ? w : i; j = j < 0 ? 0 : j > w ? w : j; const i1 = i < w && x + ia >= 0 ? i + 1 : i, j1 = j < w && x + ib >= 0 ? j + 1 : j;
          o[e + x] = o[e + x]! + (rowA[b + j]! * (1 - fb) + rowA[b + j1]! * fb) - (rowA[b + i]! * (1 - fa) + rowA[b + i1]! * fa);
        }
      }
    }
    for (let i = 0; i < o.length; i++) o[i] = o[i]! / sum;
    m = o;
  }
  // the shutter: what moves fast is drawn out along its way
  if (mv * s > 1.5 && mv < 900) {
    const n = Math.min(28, Math.ceil(mv * s)) + 1, o = new Float32Array(w * h);
    for (let i = 0; i < n; i++) { const u = i / (n - 1) - 0.5, dx = Math.round(p.vx * s * u), dy = Math.round(p.vy * s * u); for (let y = Math.max(0, dy); y < Math.min(h, h + dy); y++) for (let x = Math.max(0, dx), e = Math.min(w, w + dx); x < e; x++) o[y * w + x] = o[y * w + x]! + m[(y - dy) * w + x - dx]!; }
    for (let i = 0; i < o.length; i++) o[i] = o[i]! / n;
    m = o;
  }
  if (p.here < 1) for (let i = 0; i < m.length; i++) m[i] = m[i]! * p.here;
  return { m, w, h, s, x0, y0 };
};
const ground = (film: Film, f: number) => {
  const [a, b] = groundAt(film, f), L = film.look.light ?? [540, 700, 1400], key = a + b + L.join();
  if (grid.key === key) return grid.v;
  const v = new Float32Array(W * H * 3), N = 1024, t = new Float32Array((N + 1) * 3), A = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16)), B = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16)), lin = (q: number) => (q <= 0.04045 ? q / 12.92 : Math.pow((q + 0.055) / 1.055, 2.4));
  for (let i = 0; i <= N; i++) { const u = i / N, e = u * u * (3 - 2 * u); for (let j = 0; j < 3; j++) t[i * 3 + j] = lin((A[j]! + (B[j]! - A[j]!) * e) / 255); }
  for (let y = 0, o = 0; y < H; y++) for (let x = 0; x < W; x++, o += 3) { const q = Math.min(1, Math.hypot(x - L[0], y - L[1]) / L[2]) * N, i = q | 0, u = q - i, n = Math.min(N, i + 1) * 3; for (let j = 0; j < 3; j++) v[o + j] = t[i * 3 + j]! * (1 - u) + t[n + j]! * u; }
  grid = { key, v }; return v;
};
const TONE = (() => { const t = new Float32Array(4097); for (let i = 0; i <= 4096; i++) { const v = (i / 4096) ** 2; t[i] = 255 * (v <= 0.0031308 ? v * 12.92 : 1.055 * Math.pow(v, 1 / 2.4) - 0.055); } return t; })();
const NOISE = (() => { const t = new Float32Array(1 << 16); let s = 1234567; const r = () => ((s = (s * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff); for (let i = 0; i < t.length; i++) t[i] = r() + r() - 0.5; return t; })();
/** A point of light: its disc is drawn exactly, the soft edge as wide as the point itself. So bright that it stays visible at every size. */
const lampDisc = (out: Float32Array, p: Piece, c: [number, number, number]) => {
  const a = p.stem / 2, r = Math.max(a, p.r), e = Math.max(0.6, Math.min(a, p.r)), u = Math.min(1, p.r / (9 * a)), top = (1 + (p.lamp! - 1) * u * u * (3 - 2 * u)) * p.here;
  const n = Math.min(24, Math.ceil(Math.hypot(p.vx, p.vy) / Math.max(1, e)) + 1), x0 = Math.max(0, Math.floor(p.x - r - e - Math.abs(p.vx) / 2)), x1 = Math.min(W, Math.ceil(p.x + r + e + Math.abs(p.vx) / 2)), y0 = Math.max(0, Math.floor(p.y - r - e - Math.abs(p.vy) / 2)), y1 = Math.min(H, Math.ceil(p.y + r + e + Math.abs(p.vy) / 2));
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
    let q = 0; for (let i = 0; i < n; i++) { const k = n > 1 ? i / (n - 1) - 0.5 : 0, t = Math.min(1, Math.max(0, (r + e - Math.hypot(x + 0.5 - p.x - p.vx * k, y + 0.5 - p.y - p.vy * k)) / (2 * e))); q += t * t * (3 - 2 * t); }
    q *= top / n; if (q <= 0) continue;
    const o = (y * W + x) * 3; for (let j = 0; j < 3; j++) out[o + j] = out[o + j]! * (1 - q) + c[j]! * q;
  }
};
/** Draws a frame of the film. */
export const draw = (c: CanvasRenderingContext2D, film: Film, f: number, keep?: (p: Piece) => boolean) => {
  const out = new Float32Array(ground(film, f));
  for (const p of piecesAt(film, f)) {
    if (keep && !keep(p)) continue;
    if (p.lamp) { lampDisc(out, p, light3(p.ink).map((q) => q * p.power) as [number, number, number]); continue; }
    const v = veil(p, film.lens?.blades ?? 0); if (!v) continue;
    const [R, G, B] = light3(p.ink).map((q) => q * p.power) as [number, number, number], { m, w, h, s, x0, y0 } = v;
    const X0 = Math.max(0, x0), X1 = Math.min(W, Math.ceil(x0 + w / s)), Y0 = Math.max(0, y0), Y1 = Math.min(H, Math.ceil(y0 + h / s));
    if (s === 1) { for (let y = Y0; y < Math.min(Y1, y0 + h); y++) for (let x = X0, i = (y - y0) * w + X0 - x0, o = (y * W + X0) * 3, e = Math.min(X1, x0 + w); x < e; x++, i++, o += 3) { const q = m[i]!; if (q > 0) { const n = 1 - q; out[o] = out[o]! * n + R * q; out[o + 1] = out[o + 1]! * n + G * q; out[o + 2] = out[o + 2]! * n + B * q; } } continue; }
    // up to full size with a smooth curve of second order: no facets in large blurs
    const line = new Float32Array(w), xi = new Int32Array(X1 - X0), xa = new Float32Array(X1 - X0), xb = new Float32Array(X1 - X0);
    for (let x = X0; x < X1; x++) { const q = (x + 0.5 - x0) * s, i = Math.floor(q), u = q - i; xi[x - X0] = i; xa[x - X0] = 0.5 * (1 - u) * (1 - u); xb[x - X0] = 0.5 * u * u; }
    for (let y = Y0; y < Y1; y++) {
      const q = (y + 0.5 - y0) * s, i = Math.floor(q), u = q - i, a = 0.5 * (1 - u) * (1 - u), b = 0.5 * u * u, e = 1 - a - b, r0 = Math.max(0, i - 1) * w, r1 = Math.min(h - 1, i) * w, r2 = Math.min(h - 1, i + 1) * w; let any = 0;
      for (let x = 0; x < w; x++) any += line[x] = m[r0 + x]! * a + m[r1 + x]! * e + m[r2 + x]! * b;
      if (any < 1e-4) continue;
      for (let x = X0, o = (y * W + X0) * 3; x < X1; x++, o += 3) {
        const j = xi[x - X0]!, ja = xa[x - X0]!, jb = xb[x - X0]!, g = (j > 0 ? line[j - 1]! : 0) * ja + (j < w ? line[j]! : 0) * (1 - ja - jb) + (j + 1 < w ? line[j + 1]! : 0) * jb;
        if (g > 1e-5) { const n = 1 - g; out[o] = out[o]! * n + R * g; out[o + 1] = out[o + 1]! * n + G * g; out[o + 2] = out[o + 2]! * n + B * g; }
      }
    }
  }
  const im = c.createImageData(W, H), d = im.data, shift = (f * 7919) & 0xffff;
  for (let i = 0, o = 0, n = W * H; i < n; i++, o += 3) { const k = i * 4; for (let j = 0; j < 3; j++) { const v = out[o + j]!, q = v >= 1 ? 4096 : Math.sqrt(v < 0 ? 0 : v) * 4096, z = q | 0; d[k + j] = TONE[z]! + (TONE[z < 4096 ? z + 1 : z]! - TONE[z]!) * (q - z) + NOISE[(o + j + shift + (i >> 11) * 977) & 0xffff]! - 0.5; } d[k + 3] = 255; }
  c.putImageData(im, 0, 0);
};

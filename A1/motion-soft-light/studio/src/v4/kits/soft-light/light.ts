import { clamp, Curve, curve, keyed, lin, linear, mix } from "./ease";

export type Rgb = [number, number, number];
type Keyed = { at: number; len?: number; curve?: Curve };
/** A key names only what changes. All lengths are picture pixels. */
export type LightKey = Keyed & {
  x?: number; y?: number;
  /** distance from the wall: near is a small bright pool with long shadows, far is wide and even */
  z?: number;
  /** size of the source: the disc that is seen, and the softness of every shadow. slit: its thickness */
  r?: number;
  /** colour in kelvin: 1800 ember, 2700 lamp, 4000 morning, 6500 day, 9000 blue shade; or `tint`, a hex */
  k?: number; tint?: string;
  /** disc: what lies in front of it, in radii of the disc from its centre; r is the size of the cover, 1 is as large as the disc */
  cover?: number; coverY?: number; coverR?: number;
  /** cone: where it points (90 is down), its opening and the softness of its edge, in degrees */
  aim?: number; spread?: number; soft?: number;
  /** window: size of the patch and the way the light travels over the wall in degrees (0 right, 60 steeply down to the right, 120 down to the left).
   *  `soft` is the edge near the window, `far` the edge at the far end. `tilt` opens the slats, 0 to 1. `long` is the shadow per px of lift. slit: w is its length */
  w?: number; h?: number; dir?: number; far?: number; tilt?: number; long?: number;
};
export type PowerKey = { at: number; to: number; /** tungsten and its afterglow, dimmer, led, cut, flicker (once a film), trip */ how?: "tungsten" | "dimmer" | "led" | "cut" | "flicker" | "trip"; len?: number };
export type Swing = { at: number; /** sideways reach in px */ dx: number; /** frames for there and back */ period?: number; /** frames until half of it is left; 0 swings on */ half?: number; /** 0 pushed from rest, 90 let go at the side */ phase?: number; /** y of the hook above the picture */ hook?: number };
export type Light = {
  name: string; kind: "disc" | "cone" | "window" | "slit";
  keys: LightKey[]; power: PowerKey[];
  /** disc: a hairline from the hook down to it */ cord?: boolean;
  /** one push, or a list: every later one is added, so a lamp can be knocked again */ swing?: Swing | Swing[];
  /** window: panes and the width of the bars between them; slats of a blind */ cols?: number; rows?: number; bar?: number; slats?: number;
  /** share of its light the room throws back on the whole wall, 0.1 */ bounce?: number;
  /** disc: false hides the source itself, only what it does is seen */ seen?: boolean;
  /** the lamp hangs there from `in` to `out`, lit or not; without them always. A disc without a cord is only seen while it shines */ in?: number; out?: number;
  /** strength against other lights of the film */ gain?: number;
};
export type LightState = Required<Pick<LightKey, "x" | "y" | "z" | "r" | "k" | "cover" | "coverY" | "coverR" | "aim" | "spread" | "soft" | "w" | "h" | "dir" | "far" | "tilt" | "long">> & { light: Light; /** 0 to 1 after switch and cover */ p: number; /** heat of the source itself, 0 to 1 */ heat: number; rgb: Rgb; hookX: number; hookY: number };

/** Kelvin to linear light, of equal brightness for all temperatures. 4600 K is the white of the room. */
export const kelvin = (k: number): Rgb => {
  const one = (q: number): Rgb => {
    const t = q / 100, l = (v: number) => Math.pow(clamp(v / 255, 0.0005, 1), 2.2);
    return [l(t <= 66 ? 255 : 329.7 * Math.pow(t - 60, -0.1332)), l(t <= 66 ? 99.47 * Math.log(t) - 161.12 : 288.12 * Math.pow(t - 60, -0.0755)), l(t >= 66 ? 255 : t <= 19 ? 0 : 138.52 * Math.log(t - 10) - 305.04)];
  };
  const a = one(k), w = one(4600), c = a.map((v, i) => Math.pow(v / w[i]!, 1.08)) as Rgb;
  const y = 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  return c.map((v) => v / y) as Rgb;
};

/** What a lamp gives at frame f, 0 to 1, after all its switches. */
export const powerAt = (f: number, keys: PowerKey[]) => {
  let v = 0;
  for (const k of keys) {
    if (f < k.at) break;
    const n = f - k.at, how = k.how ?? "tungsten", up = k.to > v;
    if (how === "cut") v = k.to;
    else if (how === "led") v = mix(v, k.to, lin(n, 0, k.len ?? 3));
    else if (how === "dimmer") v = mix(v, k.to, curve("hand", n, 0, k.len ?? 40));
    else if (how === "tungsten") {
      // The wire heats fast at first and creeps to its full light; going out it loses most at once and glows on.
      const len = k.len ?? (up ? 20 : 26), t = clamp(n / len);
      v = mix(v, k.to, up ? (1 - Math.exp(-4.2 * Math.pow(t, 1.5))) / (1 - Math.exp(-4.2)) : 1 - Math.pow(1 - t, 3.4));
    } else if (how === "flicker") {
      // One bad moment: a dip, back, a deeper dip, then the new level. 16 frames.
      const s = [1, 0.45, 0.4, 0.8, 1, 1, 0.95, 0.3, 0.22, 0.3, 0.62, 0.8, 0.9, 0.96, 1][Math.min(14, Math.floor(n))]!;
      v = mix(v, k.to, lin(n, 6, 16)) * (n >= 15 ? 1 : s);
    } else v = n < 2 ? v * 1.06 : mix(v, k.to, 1 - Math.pow(0.42, n - 1)); // trip: a last bright frame or two, then the breaker
  }
  return v;
};

/** Share of the disc that is still seen when a cover of `R` radii stands `d` radii beside its middle. */
export const coverShare = (d: number, R = 1) => {
  d = Math.abs(d);
  if (d >= 1 + R) return 1;
  if (d <= Math.abs(1 - R)) return R >= 1 ? 0 : 1 - R * R;
  const a = Math.acos(clamp((d * d + 1 - R * R) / (2 * d), -1, 1)), b = Math.acos(clamp((d * d + R * R - 1) / (2 * d * R), -1, 1));
  return 1 - (a + R * R * b - 0.5 * Math.sqrt(Math.max(0, (-d + 1 + R) * (d + 1 - R) * (d - 1 + R) * (d + 1 + R)))) / Math.PI;
};

/** Angle of a pendulum, in shares of its reach. */
export const swingAt = (f: number, s: Swing) => (f < s.at ? ((s.phase ?? 0) === 0 ? 0 : Math.sin(((s.phase ?? 0) * Math.PI) / 180)) : Math.sin((2 * Math.PI * (f - s.at)) / (s.period ?? 96) + ((s.phase ?? 0) * Math.PI) / 180) * (s.half === 0 ? 1 : Math.pow(0.5, Math.max(0, f - s.at) / (s.half ?? 70))));

const BASE = { x: 540, y: 820, z: 300, r: 40, k: 2700, cover: 9, coverY: 0, coverR: 1, aim: 90, spread: 90, soft: 8, w: 600, h: 900, dir: 28, far: 60, tilt: 1, long: 1.3 };
/** Whether the lamp hangs in the room at frame f. */
export const here = (l: Light, f: number) => f >= (l.in ?? -1e9) && f < (l.out ?? 1e9);
export const stateOf = (light: Light, f: number): LightState => {
  // what the first key leaves out starts from BASE, so a later key may name it for the first time
  const k = keyed(f, [{ ...BASE, ...light.keys[0]! }, ...light.keys.slice(1)], 30), s = { ...BASE, ...k };
  const heat = here(light, f) ? powerAt(f, light.power) : 0;
  const share = light.kind === "disc" ? coverShare(Math.hypot(s.cover, s.coverY), s.coverR) : 1;
  const sw = light.swing ? (Array.isArray(light.swing) ? light.swing : [light.swing]) : [];
  const hookY = sw[0]?.hook ?? -260, hookX = s.x;
  if (sw.length) {
    const L = s.y - hookY, a = sw.reduce((v, w) => v + Math.asin(clamp(w.dx / L, -1, 1)) * swingAt(f, w), 0);
    s.x = hookX + L * Math.sin(a); s.y = hookY + L * Math.cos(a);
  }
  // A lamp that is turned down gets redder: the wire is cooler.
  const warm = light.power.some((q) => (q.how ?? "tungsten") !== "led" && q.how !== "cut");
  const kk = warm ? 1500 + (s.k - 1500) * Math.pow(clamp(heat), 0.3) : s.k;
  const lum = (c: Rgb) => 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  let rgb = kelvin(kk);
  if (k.tint) { const c = linear(k.tint), y = lum(c); rgb = c.map((v) => v / y) as Rgb; }
  return { ...s, light, p: heat * share * (light.gain ?? 1), heat, rgb, hookX, hookY };
};

const S = (t: number) => { const v = clamp(t * 0.5 + 0.5); return v * v * (3 - 2 * v); };
/** Light on the wall at a point, without shadows: 1 is the brightest place of a lamp at full power. This one function is the physics of the film. */
export const lit = (s: LightState): ((x: number, y: number) => number) => {
  const { x: lx, y: ly, z } = s, kind = s.light.kind, b = s.light.bounce ?? 0.1;
  // The size of the source rounds off the peak
  const zz = z * z + s.r * s.r * 0.5, z3 = Math.pow(zz, 1.5), far = Math.max(520, z * 2.4), ff = far * far;
  if (kind === "disc") return (x, y) => { const d = (x - lx) ** 2 + (y - ly) ** 2; const q = d + zz; return (1 - b) * z3 / (q * Math.sqrt(q)) + b * ff / (d + ff); };
  if (kind === "cone") {
    const a = (s.aim * Math.PI) / 180, ax = Math.cos(a), ay = Math.sin(a), half = Math.min(80, s.spread / 2), t0 = (z / Math.tan((half * Math.PI) / 180)) * 1.12;
    const norm = Math.pow(t0 * t0 + z * z, 1.5);
    return (x, y) => {
      const dx = x - lx, dy = y - ly, q = dx * dx + dy * dy + z * z, n = Math.sqrt(q), c = (dx * ax + dy * ay) / n;
      const ang = (Math.acos(clamp(c, -1, 1)) * 180) / Math.PI, e = S((half - ang) / Math.max(0.5, s.soft));
      return (1 - b) * e * Math.min(1.25, norm / (q * n)) + b * ff / (dx * dx + (dy - t0) ** 2 + ff);
    };
  }
  if (kind === "window") {
    const room = b * clamp((s.w * s.h) / 540000, 0, 1.2), back = s.dir > 90, slope = Math.tan((s.dir * Math.PI) / 180), cols = s.light.cols ?? 1, rows = s.light.rows ?? 1, bar = s.light.bar ?? 26, slats = s.light.slats ?? 0;
    const pane = (at: number, size: number, n: number, gap: number, p: number, open = 1) => {
      let v = 0; const step = (size + gap) / n, len = step - gap;
      for (let i = 0; i < n; i++) { const m = -size / 2 + i * step + len / 2, hw = (len / 2) * open; v += S((at - m + hw) / p) - S((at - m - hw) / p); }
      return v;
    };
    return (x, y) => {
      const u = x - lx, v = y - ly - slope * u, t = clamp((back ? -u : u) / s.w + 0.5, 0, 1.3), p = Math.max(1.5, mix(s.soft, s.far, t));
      let e = pane(u, s.w, cols, bar, p);
      if (e > 0.0004) e *= pane(v, s.h, rows, bar, p) * (slats ? pane(v, s.h, slats, 0, p, clamp(s.tilt, 0, 1) * 0.9 + 0.02) : 1); else e = 0;
      return (1 - b) * e + room * ff / (u * u + (y - ly) ** 2 + ff) * (slats ? 0.3 + 0.7 * s.tilt : 1);
    };
  }
  // slit: a line of light on the edge between wall and floor; what lies below it is lit at a flat angle
  const n = 14, hw = s.w / 2, norm = (() => { let v = 0; for (let i = 0; i < n; i++) v += z3 / Math.pow(((i + 0.5) / n * s.w - hw) ** 2 + zz, 1.5); return v; })();
  return (x, y) => {
    const dy = y - ly; let v = 0;
    if (dy > -40) for (let i = 0; i < n; i++) { const q = (x - lx + hw - ((i + 0.5) / n) * s.w) ** 2 + dy * dy + zz; v += z3 / (q * Math.sqrt(q)); }
    return (1 - b) * S(dy / 5) * (v / norm) + b * 0.6 * ff / ((x - lx) ** 2 + dy * dy + ff);
  };
};
/** The way shadows fall from this light at a point: where a thing `h` px off the wall leaves its shadow. */
export const shadowOf = (s: LightState, x: number, y: number, h: number) => {
  if (s.light.kind === "window") { const a = (s.dir * Math.PI) / 180; return { dx: Math.cos(a) * h * s.long, dy: Math.sin(a) * h * s.long, blur: 1 + h * s.long * 0.05 }; }
  const lx = s.light.kind === "slit" ? clamp(x, s.x - s.w / 2, s.x + s.w / 2) : s.x, k = h / Math.max(20, s.z - h);
  return { dx: (x - lx) * k, dy: (y - s.y) * k, blur: 0.8 + s.r * k };
};
/** How far from a cone lamp its pool begins on the wall; the light is best at 1.1 to 1.7 times this distance. */
export const coneReach = (z: number, spread: number) => z / Math.tan((Math.min(160, spread) * Math.PI) / 360);
/** A day in one number: 0 midnight, 0.25 sunrise, 0.5 noon, 0.75 sunset. Values for the key of a window and for the room. */
export const day = (t: number) => {
  const a = t * 2 * Math.PI, up = -Math.cos(a), high = clamp(up), dawn = clamp(1 - Math.abs(up) / 0.45);
  return { dir: t < 0.5 ? mix(4, 62, high) : mix(176, 118, high), k: Math.round(mix(2100, 5600, Math.pow(high, 0.6))), power: clamp((up + 0.06) / 0.4), ambient: mix(0.035, 0.34, clamp((up + 0.35) / 1.1)), long: mix(3, 1, high), dark: up < 0 ? "#16223F" : dawn > 0 ? "#3A4468" : "#6E86A8" };
};
/** Filmic roll-off: light to the picture, 0 to 1 linear. */
export const tone = (v: number) => 1 - Math.exp(-1.5 * v);

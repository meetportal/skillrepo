import { FONT } from "../kits/premium";
import { VH, VW } from "../kits/retro-desktop-pro";

export const C = {
  ink: "#15161B",
  face: "#CFCABB",
  hi: "#F7F3E6",
  lo: "#8C8778",
  field: "#FFFDF4",
  teal: "#118A84",
  tealDeep: "#0A6468",
  red: "#DB2B22",
  redDeep: "#8E120F",
  redHot: "#FF4A36",
  green: "#12924C",
  greenDeep: "#0B5E31",
  blue: "#1F63B5",
  blueDeep: "#123F7A",
  amber: "#F3A41C",
  amberDeep: "#A8650A",
  white: "#FFFFFF",
};

type Ctx = CanvasRenderingContext2D;

const store = new Map<string, HTMLCanvasElement>();

const sheet = (cw: number, ch: number) => {
  const c = document.createElement("canvas");
  c.width = Math.max(1, Math.ceil(cw));
  c.height = Math.max(1, Math.ceil(ch));
  return c;
};

const harden = (ctx: Ctx, cw: number, ch: number, cut: number, color: string) => {
  const n = parseInt(color.slice(1), 16);
  const img = ctx.getImageData(0, 0, cw, ch);
  for (let i = 0; i < img.data.length; i += 4) {
    const on = img.data[i + 3]! >= cut;
    img.data[i] = (n >> 16) & 255;
    img.data[i + 1] = (n >> 8) & 255;
    img.data[i + 2] = n & 255;
    img.data[i + 3] = on ? 255 : 0;
  }
  ctx.putImageData(img, 0, 0);
};

export type Layer = [string, (ctx: Ctx) => void];

export const art = (key: string, aw: number, ah: number, layers: Layer[]) => {
  const hit = store.get(key);
  if (hit) return hit;
  const out = sheet(aw, ah);
  const octx = out.getContext("2d")!;
  layers.forEach(([color, draw]) => {
    const t = sheet(aw, ah);
    const ctx = t.getContext("2d", { willReadFrequently: true })!;
    ctx.fillStyle = "#000000";
    ctx.strokeStyle = "#000000";
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    draw(ctx);
    harden(ctx, t.width, t.height, 128, color);
    octx.drawImage(t, 0, 0);
  });
  store.set(key, out);
  return out;
};

const probe = () => {
  const hit = store.get("probe") ?? sheet(4, 4);
  store.set("probe", hit);
  return hit.getContext("2d", { willReadFrequently: true })!;
};

type Face = { size: number; weight: number; track: number };

const advances = (str: string, { size, weight, track }: Face) => {
  const ctx = probe();
  ctx.font = `${weight} ${size}px "${FONT.display}"`;
  let x = 0;
  const at = [...str].map((ch) => {
    const here = x;
    x += Math.round(ctx.measureText(ch).width + track * size);
    return here;
  });
  return { at, width: x - Math.round(track * size) };
};

const faceOf = (size: number, weight?: number): Face => ({ size, weight: weight ?? (size < 30 ? 660 : 700), track: size < 30 ? 0.02 : -0.012 });

export const textWidth = (str: string, size: number, weight?: number) => advances(str, faceOf(size, weight)).width;

export const fit = (str: string, size: number, room: number, weight?: number) => {
  let s = size;
  while (s > 12 && textWidth(str, s, weight) > room) s--;
  return s;
};

const glyphs = (str: string, face: Face, color: string) => {
  const key = `t|${str}|${face.size}|${face.weight}|${color}`;
  const hit = store.get(key);
  if (hit) return hit;
  const { at, width } = advances(str, face);
  const pad = 4;
  const c = sheet(width + pad * 2, face.size * 1.5);
  const ctx = c.getContext("2d", { willReadFrequently: true })!;
  ctx.font = `${face.weight} ${face.size}px "${FONT.display}"`;
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = "#000000";
  [...str].forEach((ch, i) => ctx.fillText(ch, pad + at[i]!, Math.round(face.size * 1.05)));
  harden(ctx, c.width, c.height, 118, color);
  store.set(key, c);
  return c;
};

const ARROW = [
  "k...........",
  "kk..........",
  "kwk.........",
  "kwwk........",
  "kwwwk.......",
  "kwwwwk......",
  "kwwwwwk.....",
  "kwwwwwwk....",
  "kwwwwwwwk...",
  "kwwwwwwwwk..",
  "kwwwwwkkkkk.",
  "kwwkwwk.....",
  "kwk.kwwk....",
  "kk..kwwk....",
  "k....kwwk...",
  ".....kwwk...",
  "......kk....",
];

const GLASSES = [
  "kkkkkkkkkkkkk",
  "kbbbbbbbbbbbk",
  "kkkkkkkkkkkkk",
  ".kwwwwwwwwwk.",
  ".kwwwwwwwwwk.",
  ".kwsssssssWk.",
  ".kwwsssssWWk.",
  "..kwwsssWWk..",
  "...kwwsWWk...",
  "....kwsWk....",
  "....kwsWk....",
  "...kwwsWWk...",
  "..kwwwsWWWk..",
  ".kwwwsssWWWk.",
  ".kwwsssssWWk.",
  ".kwsssssssWk.",
  ".kwsssssssWk.",
  "kkkkkkkkkkkkk",
  "kbbbbbbbbbbbk",
  "kkkkkkkkkkkkk",
];

const FLAME = [
  ["....r...", "...rr...", "...rrr..", ".r.ror..", ".rrroor.", "rroooor.", "rooyyoor", "rooyyyor", "rooyyoor", ".rooyor.", "..rrrr.."],
  ["...r....", "...rr.r.", "..rror..", "..rrorr.", ".rroorr.", ".roooor.", "rooyyoor", "royyyoor", "rooyyoor", ".rooyor.", "..rrrr.."],
];

const TINT: Record<string, string> = { k: C.ink, w: "#FFFFFF", W: "#C9D8DC", s: C.amber, b: "#B8763A", r: C.red, o: C.amber, y: "#FFE98A" };

const sprite = (key: string, rows: string[], tint: Record<string, string> = TINT) => {
  const hit = store.get(key);
  if (hit) return hit;
  const c = sheet(rows[0]!.length, rows.length);
  const ctx = c.getContext("2d")!;
  rows.forEach((row, y) =>
    [...row].forEach((ch, x) => {
      const color = tint[ch];
      if (!color) return;
      ctx.fillStyle = color;
      ctx.fillRect(x, y, 1, 1);
    }),
  );
  store.set(key, c);
  return c;
};

export type Win = { x: number; y: number; w: number; h: number; title: string; bar?: string; body?: string; ink?: string; bh?: number; size?: number; mark?: boolean };

export class Os {
  c = sheet(VW, VH);
  x = this.c.getContext("2d")!;

  constructor() {
    this.x.imageSmoothingEnabled = false;
  }

  box(x: number, y: number, bw: number, bh: number, color: string) {
    this.x.fillStyle = color;
    this.x.fillRect(Math.round(x), Math.round(y), Math.round(bw), Math.round(bh));
  }

  notch(x: number, y: number, bw: number, bh: number, color: string, n = 2) {
    this.box(x + n, y, bw - n * 2, bh, color);
    this.box(x, y + n, bw, bh - n * 2, color);
  }

  text(x: number, y: number, str: string, size: number, color: string = C.ink, align: "left" | "center" | "right" = "left", weight?: number) {
    if (!str) return 0;
    const face = faceOf(size, weight);
    const g = glyphs(str, face, color);
    const tw = g.width - 8;
    const left = align === "left" ? x : align === "center" ? x - tw / 2 : x - tw;
    this.x.drawImage(g, Math.round(left) - 4, Math.round(y) - Math.round(size * 1.05));
    return tw;
  }

  art(img: HTMLCanvasElement, x: number, y: number, k = 1) {
    this.x.drawImage(img, Math.round(x), Math.round(y), Math.round(img.width * k), Math.round(img.height * k));
  }

  outline(x: number, y: number, bw: number, bh: number, color: string, t = 2) {
    this.box(x, y, bw, t, color);
    this.box(x, y + bh - t, bw, t, color);
    this.box(x, y, t, bh, color);
    this.box(x + bw - t, y, t, bh, color);
  }

  shade(alpha: number, color = "4,6,10") {
    this.x.fillStyle = `rgba(${color},${alpha})`;
    this.x.fillRect(0, 0, VW, VH);
  }

  sunken(x: number, y: number, bw: number, bh: number, color: string = C.field) {
    this.box(x, y, bw, bh, C.lo);
    this.box(x + 2, y + 2, bw - 2, bh - 2, C.hi);
    this.box(x + 2, y + 2, bw - 4, bh - 4, C.ink);
    this.box(x + 4, y + 4, bw - 6, bh - 6, color);
  }

  win({ x, y, w, h, title, bar = C.blueDeep, body = C.face, ink = C.white, bh = 34, size = 24, mark = false }: Win) {
    this.x.fillStyle = "rgba(3,14,18,0.5)";
    this.x.fillRect(Math.round(x) + 8, Math.round(y) + 9, Math.round(w), Math.round(h));
    this.notch(x, y, w, h, C.ink);
    this.box(x + 2, y + 2, w - 4, h - 4, C.hi);
    this.box(x + 4, y + 4, w - 6, h - 6, C.lo);
    this.box(x + 4, y + 4, w - 8, h - 8, body);
    this.box(x + 6, y + 6, w - 12, bh, bar);
    for (let i = 0; i < 3; i++) this.box(x + w - 42 - i * 6, y + 12, 2, bh - 12, "#FFFFFF");
    this.box(x + w - 34, y + 10, 24, bh - 8, C.ink);
    this.box(x + w - 32, y + 12, 20, bh - 12, C.face);
    this.box(x + w - 27, y + 6 + bh / 2 - 2, 10, 4, C.ink);
    const left = x + 14 + (mark ? 38 : 0);
    if (mark) this.art(logoMark(32, "#FFFFFF"), x + 13, y + 6 + (bh - 32) / 2 + 1);
    const ts = fit(title, size, x + w - 62 - left);
    this.text(left, y + 6 + bh / 2 + ts * 0.36, title, ts, ink);
  }

  button(x: number, y: number, bw: number, bh: number, label: string, size: number, press = 0, face: string = C.face, ink: string = C.ink, ledge: string = C.lo) {
    const d = 7;
    const s = Math.round(press * (d - 1));
    this.notch(x, y, bw, bh + d, C.ink);
    this.box(x + 2, y + 2, bw - 4, bh + d - 4, ledge);
    this.notch(x, y + s, bw, bh, C.ink);
    this.box(x + 2, y + s + 2, bw - 4, bh - 4, face);
    this.x.fillStyle = "rgba(255,255,255,0.6)";
    this.x.fillRect(Math.round(x) + 2, Math.round(y) + s + 2, Math.round(bw) - 4, 2);
    this.x.fillRect(Math.round(x) + 2, Math.round(y) + s + 2, 2, Math.round(bh) - 4);
    if (s > 0) this.box(x + 2, y + 2, bw - 4, Math.max(0, s - 2), C.ink);
    this.text(x + bw / 2, y + s + bh / 2 + size * 0.36, label, size, ink, "center");
  }

  pointer(x: number, y: number, alpha = 1, k = 3) {
    const img = sprite("arrow", ARROW);
    this.x.globalAlpha = alpha * 0.4;
    this.x.drawImage(sprite("arrowShade", ARROW.map((r) => r.replace(/w/gu, "k"))), Math.round(x) + 5, Math.round(y) + 6, img.width * k, img.height * k);
    this.x.globalAlpha = alpha;
    this.x.drawImage(img, Math.round(x), Math.round(y), img.width * k, img.height * k);
    this.x.globalAlpha = 1;
  }

  hourglass(x: number, y: number, k: number, turn: number) {
    const img = sprite("hourglass", GLASSES);
    this.x.save();
    this.x.translate(Math.round(x), Math.round(y));
    this.x.rotate((turn * Math.PI) / 2);
    this.x.drawImage(img, (-img.width * k) / 2, (-img.height * k) / 2, img.width * k, img.height * k);
    this.x.restore();
  }

  flame(x: number, y: number, f: number, k = 2) {
    const i = Math.floor(f / 4) % 2;
    this.art(sprite(`flame${i}`, FLAME[i]!), x, y, k);
  }
}

export const logoMark = (size: number, color: string) =>
  art(`logo${size}${color}`, size, size, [
    [
      color,
      (ctx) => {
        ctx.scale(size / 24, size / 24);
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.roundRect(2, 4, 20, 16, 2);
        ctx.moveTo(22, 7);
        ctx.lineTo(13, 12.7);
        ctx.quadraticCurveTo(12, 13.3, 11, 12.7);
        ctx.lineTo(2, 7);
        ctx.stroke();
      },
    ],
  ]);

const circle = (ctx: Ctx, x: number, y: number, r: number) => {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, 7);
  ctx.fill();
};

export const crossDisc = (d: number) => {
  const r = d / 2;
  return art(`cross${d}`, d + 6, d + 7, [
    ["#4A0908", (ctx) => circle(ctx, r + 4, r + 5, r)],
    [C.ink, (ctx) => circle(ctx, r + 1, r + 1, r)],
    [C.red, (ctx) => circle(ctx, r + 1, r + 1, r - 3)],
    [
      "#FF6B55",
      (ctx) => {
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(r + 1, r + 1, r - 7, Math.PI * 1.02, Math.PI * 1.5);
        ctx.stroke();
      },
    ],
    [
      C.white,
      (ctx) => {
        ctx.lineCap = "butt";
        ctx.lineWidth = d * 0.17;
        const k = d * 0.2;
        ctx.beginPath();
        ctx.moveTo(r + 1 - k, r + 1 - k);
        ctx.lineTo(r + 1 + k, r + 1 + k);
        ctx.moveTo(r + 1 + k, r + 1 - k);
        ctx.lineTo(r + 1 - k, r + 1 + k);
        ctx.stroke();
      },
    ],
  ]);
};

export const tickDisc = (d: number, color: string = C.green) => {
  const r = d / 2;
  return art(`tick${d}${color}`, d + 6, d + 7, [
    [C.ink, (ctx) => circle(ctx, r + 1, r + 1, r)],
    [color, (ctx) => circle(ctx, r + 1, r + 1, r - 2.5)],
    [
      C.white,
      (ctx) => {
        ctx.lineCap = "butt";
        ctx.lineJoin = "miter";
        ctx.lineWidth = d * 0.17;
        ctx.beginPath();
        ctx.moveTo(d * 0.25, d * 0.54);
        ctx.lineTo(d * 0.45, d * 0.72);
        ctx.lineTo(d * 0.79, d * 0.33);
        ctx.stroke();
      },
    ],
  ]);
};

export const envelope = (aw: number, tone: "white" | "red" | "green" = "white") => {
  const ah = Math.round(aw * 0.68);
  const [body, fold] = { white: ["#FFF9E6", "#D9CFB2"], red: ["#FF8B78", "#B9271C"], green: ["#D5F7DF", "#6CBF8B"] }[tone] as [string, string];
  const t = Math.max(2, Math.round(aw / 26));
  return art(`env${aw}${tone}`, aw, ah, [
    [C.ink, (ctx) => ctx.fillRect(0, 0, aw, ah)],
    [body, (ctx) => ctx.fillRect(t, t, aw - t * 2, ah - t * 2)],
    [
      fold,
      (ctx) => {
        ctx.lineWidth = t;
        ctx.beginPath();
        ctx.moveTo(t, ah - t);
        ctx.lineTo(aw * 0.38, ah * 0.52);
        ctx.moveTo(aw - t, ah - t);
        ctx.lineTo(aw * 0.62, ah * 0.52);
        ctx.stroke();
      },
    ],
    [
      C.ink,
      (ctx) => {
        ctx.lineWidth = t;
        ctx.beginPath();
        ctx.moveTo(t * 0.5, t);
        ctx.lineTo(aw / 2, ah * 0.6);
        ctx.lineTo(aw - t * 0.5, t);
        ctx.stroke();
      },
    ],
  ]);
};

const folderPath = (ctx: Ctx, x: number, y: number, fw: number, fh: number, tab: number) => {
  ctx.beginPath();
  ctx.moveTo(x, y + tab);
  ctx.lineTo(x, y + 2);
  ctx.lineTo(x + 2, y);
  ctx.lineTo(x + fw * 0.36, y);
  ctx.lineTo(x + fw * 0.44, y + tab);
  ctx.lineTo(x + fw, y + tab);
  ctx.lineTo(x + fw, y + fh);
  ctx.lineTo(x, y + fh);
  ctx.closePath();
  ctx.fill();
};

export const folderBack = (aw: number, ah: number, color: string) => art(`fb${aw}${color}`, aw, ah, [[C.ink, (ctx) => folderPath(ctx, 0, 0, aw, ah, ah * 0.14)], [color, (ctx) => folderPath(ctx, 3, 3, aw - 6, ah - 6, ah * 0.14)]]);

export const folderFront = (aw: number, ah: number, color: string, light: string) =>
  art(`ff${aw}${color}`, aw, ah, [
    [C.ink, (ctx) => ctx.fillRect(0, 0, aw, ah)],
    [color, (ctx) => ctx.fillRect(3, 3, aw - 6, ah - 6)],
    [light, (ctx) => ctx.fillRect(3, 3, aw - 6, 3)],
  ]);

export const sheetDoc = (aw: number, ah: number, accent: string) =>
  art(`doc${aw}${ah}${accent}`, aw, ah, [
    [C.ink, (ctx) => ctx.fillRect(0, 0, aw, ah)],
    ["#FFFDF4", (ctx) => ctx.fillRect(2, 2, aw - 4, ah - 4)],
    [accent, (ctx) => ctx.fillRect(2, 2, aw - 4, Math.round(ah * 0.2))],
    [
      "#A9A390",
      (ctx) => {
        for (let i = 0; i < 3; i++) ctx.fillRect(Math.round(aw * 0.16), Math.round(ah * (0.36 + i * 0.16)), Math.round(aw * (i === 2 ? 0.4 : 0.68)), Math.max(2, Math.round(ah * 0.05)));
      },
    ],
  ]);

export const titledDoc = (label: string, accent: string) => {
  const key = `titled${label}`;
  const hit = store.get(key);
  if (hit) return hit;
  const doc = sheetDoc(116, 124, accent);
  const c = sheet(116, 124);
  const ctx = c.getContext("2d")!;
  ctx.drawImage(doc, 0, 0);
  ctx.fillStyle = accent;
  ctx.fillRect(2, 2, 112, 32);
  const g = glyphs(label, faceOf(23), C.white);
  ctx.drawImage(g, Math.round((116 - g.width) / 2), 1);
  store.set(key, c);
  return c;
};

export const person = (s: number, color: string) =>
  art(`person${s}${color}`, s, s, [
    [
      C.ink,
      (ctx) => {
        circle(ctx, s / 2, s * 0.3, s * 0.25);
        ctx.beginPath();
        ctx.ellipse(s / 2, s, s * 0.45, s * 0.46, 0, Math.PI, 0);
        ctx.fill();
      },
    ],
    [
      color,
      (ctx) => {
        circle(ctx, s / 2, s * 0.3, s * 0.25 - 2.4);
        ctx.beginPath();
        ctx.ellipse(s / 2, s - 2, s * 0.45 - 2.4, s * 0.46 - 4, 0, Math.PI, 0);
        ctx.fill();
      },
    ],
  ]);

export const padlock = (s: number, open: number) => {
  const step = Math.round(open * 6);
  return art(`lock${s}${step}`, s, Math.round(s * 1.35), [
    [
      C.ink,
      (ctx) => {
        ctx.lineWidth = s * 0.2;
        ctx.lineCap = "butt";
        const lift = (step / 6) * s * 0.2;
        ctx.beginPath();
        ctx.moveTo(s * 0.23, s * (step ? 0.5 : 0.7));
        ctx.lineTo(s * 0.23, s * 0.6 - lift);
        ctx.arc(s / 2, s * 0.5 - lift + s * 0.0, s * 0.27, Math.PI, 0);
        ctx.lineTo(s * 0.77, s * 0.7);
        ctx.stroke();
      },
    ],
    [
      "#DDE3E6",
      (ctx) => {
        ctx.lineWidth = s * 0.2 - 5;
        ctx.lineCap = "butt";
        const lift = (step / 6) * s * 0.2;
        ctx.beginPath();
        ctx.moveTo(s * 0.23, s * (step ? 0.47 : 0.7));
        ctx.lineTo(s * 0.23, s * 0.6 - lift);
        ctx.arc(s / 2, s * 0.5 - lift, s * 0.27, Math.PI, 0);
        ctx.lineTo(s * 0.77, s * 0.7);
        ctx.stroke();
      },
    ],
    [C.ink, (ctx) => ctx.fillRect(0, Math.round(s * 0.6), s, Math.round(s * 0.74))],
    [C.amber, (ctx) => ctx.fillRect(3, Math.round(s * 0.6) + 3, s - 6, Math.round(s * 0.74) - 6)],
    ["#FFD76A", (ctx) => ctx.fillRect(3, Math.round(s * 0.6) + 3, s - 6, 4)],
    [
      C.ink,
      (ctx) => {
        circle(ctx, s / 2, s * 0.9, s * 0.1);
        ctx.fillRect(Math.round(s * 0.46), Math.round(s * 0.92), Math.max(2, Math.round(s * 0.09)), Math.round(s * 0.24));
      },
    ],
  ]);
};

export const machine = (s: number) =>
  art(`machine${s}`, s, s, [
    [
      C.ink,
      (ctx) => {
        ctx.fillRect(s * 0.06, 0, s * 0.88, s * 0.74);
        ctx.fillRect(s * 0.3, s * 0.7, s * 0.4, s * 0.12);
        ctx.fillRect(0, s * 0.8, s, s * 0.2);
      },
    ],
    [
      "#EFE6CC",
      (ctx) => {
        ctx.fillRect(s * 0.06 + 3, 3, s * 0.88 - 6, s * 0.74 - 6);
        ctx.fillRect(s * 0.3 + 3, s * 0.72, s * 0.4 - 6, s * 0.1);
        ctx.fillRect(3, s * 0.8 + 3, s - 6, s * 0.2 - 6);
      },
    ],
    [C.ink, (ctx) => ctx.fillRect(s * 0.17, s * 0.1, s * 0.66, s * 0.46)],
    [C.teal, (ctx) => ctx.fillRect(s * 0.17 + 3, s * 0.1 + 3, s * 0.66 - 6, s * 0.46 - 6)],
    [
      C.white,
      (ctx) => {
        circle(ctx, s * 0.39, s * 0.27, s * 0.035);
        circle(ctx, s * 0.61, s * 0.27, s * 0.035);
        ctx.lineWidth = Math.max(2, s * 0.04);
        ctx.beginPath();
        ctx.arc(s / 2, s * 0.32, s * 0.13, Math.PI * 0.15, Math.PI * 0.85);
        ctx.stroke();
      },
    ],
  ]);

export const cog = (s: number, color: string, step: number) => {
  const r = s / 2;
  const teeth = (ctx: Ctx, outer: number, inner: number) => {
    ctx.beginPath();
    for (let i = 0; i < 32; i++) {
      const a = ((i + 0.5 + step * 0.5) / 32) * Math.PI * 2;
      const q = Math.floor(i / 2) % 2 ? inner : outer;
      ctx.lineTo(r + Math.cos(a) * q, r + Math.sin(a) * q);
    }
    ctx.closePath();
    ctx.fill();
  };
  return art(`cog${s}${color}${step}`, s, s, [
    [C.ink, (ctx) => teeth(ctx, r, r * 0.76)],
    [color, (ctx) => teeth(ctx, r - 3.5, r * 0.76 - 3.5)],
    [C.ink, (ctx) => circle(ctx, r, r, r * 0.36)],
    [C.face, (ctx) => circle(ctx, r, r, r * 0.36 - 3)],
    [
      C.ink,
      (ctx) => {
        ctx.lineWidth = 4;
        ctx.lineJoin = "miter";
        ctx.beginPath();
        ctx.moveTo(r * 1.1, 2);
        ctx.lineTo(r * 0.92, r * 0.34);
        ctx.lineTo(r * 1.24, r * 0.5);
        ctx.lineTo(r * 1.04, r * 0.74);
        ctx.stroke();
      },
    ],
  ]);
};

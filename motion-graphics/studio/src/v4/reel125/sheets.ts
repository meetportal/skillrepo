import { random } from "remotion";
import type { Sheet } from "../kits/marble-pro";
import { EASE, FONT, tween } from "../kits/premium";
import { CHECKS, DAWN, DAYS, DOUBT, FAST, FILTER, GATE, PATIENT, said, w, WARM } from "./timing";

type Ctx = CanvasRenderingContext2D;
const face = (ctx: Ctx, weight: number, size: number, track = -0.04, family = FONT.display) => {
  ctx.font = `${weight} ${size}px "${family}"`;
  ctx.letterSpacing = `${size * track}px`;
};
const fitted = (ctx: Ctx, text: string, weight: number, size: number, width: number) => {
  face(ctx, weight, size);
  const k = Math.min(1, width / ctx.measureText(text).width);
  face(ctx, weight, size * k);
  return size * k;
};

export const ENVELOPE: Sheet = {
  key: "envelope",
  w: 900,
  h: 680,
  draw: (ctx) => {
    ctx.strokeStyle = "#000000";
    ctx.lineWidth = 74;
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.roundRect(70, 70, 760, 540, 70);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(110, 170);
    ctx.lineTo(450, 390);
    ctx.lineTo(790, 170);
    ctx.stroke();
  },
};

export const jarTag = (a: string, b: string): Sheet => ({
  key: `tag-${a}`,
  w: 1400,
  h: 706,
  draw: (ctx, W, H) => {
    ctx.fillStyle = "#F3F2EC";
    ctx.beginPath();
    ctx.roundRect(0, 0, W, H, 34);
    ctx.fill();
    for (let i = 0; i < 260; i++) {
      ctx.fillStyle = random(`${a}${i}`) > 0.5 ? "rgba(0,0,0,0.035)" : "rgba(255,255,255,0.5)";
      ctx.fillRect(random(`${a}x${i}`) * W, random(`${a}y${i}`) * H, 3 + random(`${a}w${i}`) * 26, 2);
    }
    ctx.strokeStyle = "#15161A";
    ctx.lineWidth = 12;
    ctx.beginPath();
    ctx.roundRect(34, 34, W - 68, H - 68, 16);
    ctx.stroke();
    ctx.fillStyle = "#101114";
    ctx.textAlign = "center";
    const s = fitted(ctx, a, 760, 330, W - 330);
    ctx.fillText(a, W / 2, 200 + s * 0.36);
    const t = fitted(ctx, b, 760, 330, W - 330);
    ctx.fillText(b, W / 2, 484 + t * 0.36);
  },
});

export const SPAM_SIGN: Sheet = {
  key: "spam",
  w: 1220,
  h: 540,
  draw: (ctx, W, H) => {
    ctx.fillStyle = "#6E0806";
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "#FFEDE6";
    fitted(ctx, "SPAM", 800, 470, W - 130);
    ctx.textAlign = "center";
    ctx.fillText("SPAM", W / 2, H / 2 + 146);
  },
};

export const NOTE = {
  arc: 1,
  sheet: {
    key: "note",
    w: 1300,
    h: 720,
    draw: (ctx: Ctx, W: number, H: number) => {
      ctx.fillStyle = "#FBF7EC";
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = "#15161A";
      ctx.textAlign = "center";
      face(ctx, 700, 222, -0.01, FONT.hand);
      ctx.fillText("Got time", W / 2, 322);
      ctx.fillText("this week?", W / 2, 574);
    },
  } satisfies Sheet,
};

export const OFFER_SHEET: Sheet = {
  key: "offer",
  w: 1920,
  h: 1080,
  draw: (ctx, W) => {
    ctx.textAlign = "left";
    ctx.fillStyle = "#FFF9EC";
    let s = fitted(ctx, "Start free", 740, 460, W - 60);
    ctx.fillText("Start free", 14, 60 + s * 0.72);
    ctx.fillStyle = "#FFAE00";
    s = fitted(ctx, "mailinfra.co", 740, 400, W - 60);
    ctx.fillText("mailinfra.co", 14, 480 + s * 0.72);
    ctx.fillStyle = "#FFF9EC";
    s = fitted(ctx, "Pay once it works.", 700, 280, W - 60);
    ctx.fillText("Pay once it works.", 14, 826 + s * 0.72);
  },
};
export const OFFER_ROWS: [number, number] = [0.405, 0.735];

const SW = 1440;
const SH = 866;
let logo: HTMLImageElement | null = null;
export const loadLogo = (src: string) =>
  new Promise<void>((done, fail) => {
    const img = new Image();
    img.onload = () => {
      logo = img;
      done();
    };
    img.onerror = fail;
    img.src = src;
  });

const blank = (ctx: Ctx, color: string) => {
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, SW, SH);
};

const idle: Sheet = {
  key: "idle",
  w: SW,
  h: SH,
  draw: (ctx) => {
    blank(ctx, "#050607");
    ctx.fillStyle = "#2A2E33";
    ctx.fillRect(60, SH - 90, SW - 120, 6);
  },
};

const filter = (f: number): Sheet => ({
  key: `filter-${f}`,
  w: SW,
  h: SH,
  draw: (ctx) => {
    blank(ctx, "#140302");
    const g = ctx.createLinearGradient(0, 0, 0, SH);
    g.addColorStop(0, "#1A0403");
    g.addColorStop(1, "#4A0906");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, SW, SH);
    ctx.fillStyle = "#FFF1EC";
    fitted(ctx, "Spam filter", 720, 270, SW - 340);
    ctx.fillText("Spam filter", 70, SH - 96);
    const on = Math.floor((f - FILTER) / 12) % 2 === 0;
    ctx.fillStyle = on ? "#FF3B2A" : "#7A140D";
    ctx.beginPath();
    ctx.arc(SW - 130, SH - 178, 54, 0, 7);
    ctx.fill();
  },
});

export type Trace = { left: (f: number) => number; right: (f: number) => number };

const watching = (f: number, trace: Trace): Sheet => ({
  key: `watch-${f}`,
  w: SW,
  h: SH,
  draw: (ctx) => {
    blank(ctx, "#07090B");
    const mid = SW / 2;
    const base = SH - 70;
    const tall = 540;
    const alarm = f >= FAST;
    if (alarm) {
      ctx.fillStyle = "#B3140C";
      ctx.fillRect(0, 0, mid - 5, SH);
    }
    ctx.strokeStyle = alarm ? "rgba(255,255,255,0.10)" : "rgba(255,255,255,0.09)";
    ctx.lineWidth = 3;
    for (let y = base; y > 200; y -= 110) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(SW, y);
      ctx.stroke();
    }
    ctx.fillStyle = "#23272C";
    ctx.fillRect(mid - 5, alarm ? 0 : 230, 10, SH);
    const plot = (x0: number, x1: number, value: (f: number) => number, color: string, glow: string) => {
      const n = 150;
      const now = (f - GATE + 14) / (DOUBT - GATE + 14);
      ctx.beginPath();
      for (let i = 0; i <= n; i++) {
        const u = (i / n) * now;
        const v = value(GATE - 14 + u * (DOUBT - GATE + 14));
        ctx.lineTo(x0 + (x1 - x0) * u, base - tall * v);
      }
      ctx.lineJoin = "round";
      ctx.lineCap = "round";
      for (const [lw, c] of [[44, glow], [24, glow], [13, color]] as const) {
        ctx.lineWidth = lw;
        ctx.strokeStyle = c;
        ctx.stroke();
      }
      const v = value(f);
      ctx.fillStyle = "#FFFFFF";
      ctx.beginPath();
      ctx.arc(x0 + (x1 - x0) * now, base - tall * v, 17, 0, 7);
      ctx.fill();
    };
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, mid - 5, SH);
    ctx.clip();
    plot(36, mid - 60, trace.left, alarm ? "#FFFFFF" : "#FF4131", alarm ? "rgba(255,255,255,0.16)" : "rgba(255,65,49,0.18)");
    ctx.restore();
    plot(mid + 45, SW - 50, trace.right, "#37E08A", "rgba(55,224,138,0.16)");
    ctx.fillStyle = "#FFFFFF";
    if (alarm) {
      const s = fitted(ctx, "Too fast", 760, 210, mid - 110);
      const k = tween(f, FAST, FAST + 6, EASE.out);
      ctx.globalAlpha = 0.2 + 0.8 * k;
      ctx.fillText("Too fast", 46, 74 + s * 0.74);
      ctx.globalAlpha = 1;
      return;
    }
    face(ctx, 660, 112);
    const line = [33, 34, 35, 36, 37, 38].map((i) => ({ text: said(i), at: w(i) }));
    const width = line.reduce((m, x) => m + ctx.measureText(`${x.text} `).width, 0);
    face(ctx, 660, Math.min(112, (112 * (SW - 100)) / width));
    let x = 50;
    line.forEach((word) => {
      ctx.globalAlpha = tween(f, word.at - 2, word.at + 3, EASE.out);
      ctx.fillText(word.text, x, 150);
      x += ctx.measureText(`${word.text} `).width;
    });
    ctx.globalAlpha = 1;
  },
});

const DOMAINS = ["trywillowrig.com", "getwillowrig.io", "willowrig.email"];

const panel = (f: number): Sheet => ({
  key: `panel-${f}`,
  w: SW,
  h: SH,
  draw: (ctx) => {
    blank(ctx, "#F1F3F6");
    if (logo) ctx.drawImage(logo, 62, 62, 495, 110);
    ctx.textAlign = "right";
    ctx.fillStyle = "#15171C";
    face(ctx, 660, 74, -0.03, FONT.ui);
    ctx.fillText("Warm-up on", SW - 236, 143);
    const flip = tween(f, WARM + 8, WARM + 16, EASE.inOut);
    ctx.fillStyle = flip > 0.5 ? "#17A05E" : "#B5BAC2";
    ctx.beginPath();
    ctx.roundRect(SW - 208, 76, 146, 82, 41);
    ctx.fill();
    ctx.fillStyle = "#FFFFFF";
    ctx.beginPath();
    ctx.arc(SW - 167 + flip * 64, 117, 32, 0, 7);
    ctx.fill();
    ctx.textAlign = "left";
    DOMAINS.forEach((name, i) => {
      const y = 226 + i * 204;
      ctx.fillStyle = "#FFFFFF";
      ctx.beginPath();
      ctx.roundRect(44, y, SW - 88, 184, 30);
      ctx.fill();
      ctx.strokeStyle = "#DADEE5";
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.fillStyle = "#15171C";
      face(ctx, 640, 84, -0.035, FONT.ui);
      ctx.fillText(name, 88, y + 122);
      const ok = f >= DAWN ? tween(f, CHECKS[i]! - 1, CHECKS[i]! + 5, EASE.out) : 0;
      if (ok > 0) {
        ctx.save();
        ctx.translate(SW - 290, y + 92);
        ctx.scale(0.7 + 0.3 * ok, 0.7 + 0.3 * ok);
        ctx.globalAlpha = ok;
        ctx.fillStyle = "#128A50";
        ctx.beginPath();
        ctx.roundRect(-200, -58, 400, 116, 58);
        ctx.fill();
        ctx.fillStyle = "#FFFFFF";
        ctx.textAlign = "center";
        face(ctx, 700, 72, -0.03, FONT.ui);
        ctx.fillText("Trusted", 0, 26);
        ctx.restore();
        return;
      }
      const filled = f >= DAWN ? 6 : 1 + DAYS.reduce((m, d) => m + tween(f, d + 4 + i * 2, d + 11 + i * 2, EASE.out), 0);
      for (let b = 0; b < 6; b++) {
        const h = 34 + b * 20;
        const x = SW - 484 + b * 66;
        ctx.fillStyle = "#E3E7ED";
        ctx.beginPath();
        ctx.roundRect(x, y + 156 - h, 46, h, 10);
        ctx.fill();
        const k = Math.max(0, Math.min(1, filled - b));
        if (k <= 0) continue;
        ctx.save();
        ctx.clip();
        ctx.fillStyle = "#17A05E";
        ctx.fillRect(x, y + 156 - h * k, 46, h * k);
        ctx.restore();
      }
    });
  },
});

export const screenAt = (at: number, trace: Trace): Sheet => {
  const f = Math.round(at);
  if (f < FILTER || (f >= DAWN && f < PATIENT)) return idle;
  if (f < GATE) return filter(f);
  if (f < WARM) return watching(Math.min(f, DOUBT), trace);
  return panel(f);
};

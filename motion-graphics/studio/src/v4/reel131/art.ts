import { FONT } from "../kits/premium";
import { art, CT, drawLogo, envelopeIcon, hand, marker, roundRect, stock, text } from "../kits/courtroom-pro";

export const DOMAINS = ["trywillowrig.com", "getwillowrig.io", "willowrig.email"];

const header = (ctx: CanvasRenderingContext2D, w: number, label: string, y = 96, size = 54) => {
  text(ctx, label, 60, y, { size, weight: 640, track: 0.02, color: CT.soft });
  ctx.fillStyle = "rgba(23,21,26,0.8)";
  ctx.fillRect(60, y + 26, w - 120, 5);
};

export const ENV = { w: 9, h: 5.9 };

export const envelopeFront = () =>
  art("env-front", ENV.w, ENV.h, (ctx, w, h) => {
    stock(ctx, w, h, "#F1E7D1", 0.18);
    ctx.save();
    ctx.translate(w - 170, 44);
    ctx.fillStyle = "#FBF6EC";
    for (let i = 0; i < 9; i++) {
      ctx.beginPath();
      ctx.arc(i * 12.5, 0, 5, 0, Math.PI * 2);
      ctx.arc(i * 12.5, 128, 5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = "#F7F0E2";
    ctx.fillRect(0, 0, 105, 128);
    const g = ctx.createLinearGradient(0, 10, 0, 118);
    g.addColorStop(0, "#E9B46A");
    g.addColorStop(1, "#C2522E");
    ctx.fillStyle = g;
    ctx.fillRect(10, 10, 85, 108);
    ctx.fillStyle = "#5A2418";
    ctx.beginPath();
    ctx.moveTo(10, 118);
    ctx.lineTo(10, 88);
    ctx.quadraticCurveTo(45, 62, 95, 92);
    ctx.lineTo(95, 118);
    ctx.fill();
    ctx.fillStyle = "#FFF1D6";
    ctx.beginPath();
    ctx.arc(64, 44, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    ctx.strokeStyle = "rgba(40,30,60,0.55)";
    ctx.lineWidth = 4;
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      for (let x = 0; x <= 220; x += 10) {
        const y = 70 + i * 22 + Math.sin(x / 18) * 6;
        if (x === 0) ctx.moveTo(w - 420 + x, y);
        else ctx.lineTo(w - 420 + x, y);
      }
      ctx.stroke();
    }
    text(ctx, "Priya Nair", 80, 330, { size: 110, weight: 700 });
    text(ctx, "Head of Sales, Kestrel", 80, 410, { size: 56, weight: 560, color: CT.soft, track: -0.02 });
  });

export const CHARGE = { w: 9, h: 2.3 };
export const chargeCard = () =>
  art("charge", CHARGE.w, CHARGE.h, (ctx, w, h) => {
    stock(ctx, w, h, CT.paper, 0.14);
    text(ctx, "Charged", 52, 100, { size: 72, weight: 700, track: -0.03 });
    text(ctx, "with", 52, 176, { size: 72, weight: 700, track: -0.03 });
    void h;
  });

export const BOARD = { w: 11, h: 10.4 };

export const exhibitA = () =>
  art("exA", BOARD.w, BOARD.h, (ctx, w) => {
    stock(ctx, w, 1040, CT.foam, 0.08);
    header(ctx, w, "The email", 110);
    text(ctx, "From", 60, 300, { size: 64, weight: 600, color: CT.soft });
    text(ctx, "sam@", 60, 420, { size: 118, weight: 720 });
    text(ctx, "willowrig.co", 60, 548, { size: 150, weight: 740, track: -0.055 });
    ctx.fillStyle = "rgba(23,21,26,0.14)";
    ctx.fillRect(60, 612, w - 120, 3);
    text(ctx, "To", 60, 700, { size: 52, weight: 600, color: CT.soft });
    text(ctx, "Priya Nair", 190, 700, { size: 56, weight: 650 });
    text(ctx, "Subject", 60, 790, { size: 52, weight: 600, color: CT.soft });
    text(ctx, "quick question", 290, 790, { size: 56, weight: 650 });
    text(ctx, "about onboarding", 290, 858, { size: 56, weight: 650 });
  });

export const circleArt = () =>
  art(
    "exA-circle",
    BOARD.w,
    4,
    (ctx) => {
      const pts: [number, number][] = [];
      for (let i = 0; i <= 70; i++) {
        const a = -Math.PI * 0.95 + (i / 70) * Math.PI * 2.12;
        pts.push([440 + Math.cos(a) * 420, 190 + Math.sin(a) * 128 + Math.sin(i * 0.7) * 3]);
      }
      marker(ctx, pts, CT.red, 15, "circA");
    },
    true,
  );

export const mainDomainNote = () =>
  art(
    "exA-note",
    BOARD.w,
    1.6,
    (ctx) => {
      hand(ctx, "main domain!", 300, 110, 92, CT.red);
    },
    true,
  );

export const LIST_NAMES = ["Priya Nair", "Daniel Okafor", "Maya Chen", "Arjun Mehta", "Nora Lind"];

export const exhibitB = () =>
  art("exB", BOARD.w, BOARD.h, (ctx, w) => {
    stock(ctx, w, 1040, CT.foam, 0.08);
    header(ctx, w, "Sent to", 110);
    LIST_NAMES.forEach((n, i) => {
      const y = 250 + i * 92;
      envelopeIcon(ctx, 64, y - 46, 62, CT.ink, 0.08);
      text(ctx, n, 158, y, { size: 62, weight: 660 });
    });
    for (let i = 0; i < 4; i++) {
      const y = 712 + i * 66;
      envelopeIcon(ctx, 64, y - 40, 54, "rgba(23,21,26,0.6)", 0.08);
      ctx.fillStyle = "#1B181D";
      ctx.fillRect(152, y - 38, 300 + ((i * 97) % 220), 40);
    }
  });

export const listBracket = () =>
  art(
    "exB-bracket",
    BOARD.h,
    1.6,
    (ctx) => {
      marker(
        ctx,
        [
          [170, 140],
          [176, 72],
          [500, 74],
          [520, 14],
          [540, 74],
          [950, 72],
          [958, 140],
        ],
        CT.red,
        13,
        "brB",
      );
    },
    true,
  );

export const DAY = { w: 3.6, h: 3.9 };
export const dayCard = () =>
  art("exB-day", DAY.w, DAY.h, (ctx, w, h) => {
    stock(ctx, w, h, "#FBF7EF", 0.1);
    ctx.fillStyle = CT.red;
    ctx.fillRect(0, 0, w, 92);
    text(ctx, "One day", w / 2, 68, { size: 56, weight: 720, color: "#FFF5E4", align: "center", track: -0.02 });
    text(ctx, "Mon", w / 2, 250, { size: 128, weight: 760, align: "center" });
    ctx.fillStyle = "rgba(23,21,26,0.5)";
    for (let i = 0; i < 9; i++) envelopeIcon(ctx, 30 + (i % 9) * 34, 300 + (i % 2) * 18, 40, "rgba(23,21,26,0.7)", 0.1, "#FBF7EF");
  });

export const exhibitABack = () =>
  art("exA-back", BOARD.w, BOARD.h, (ctx, w) => {
    stock(ctx, w, 1040, CT.foam, 0.08);
    text(ctx, "Every email from", 60, 118, { size: 64, weight: 620, color: CT.soft });
    text(ctx, "willowrig.co", 60, 222, { size: 106, weight: 740, track: -0.05 });
    ctx.fillStyle = "rgba(23,21,26,0.8)";
    ctx.fillRect(60, 258, w - 120, 5);
  });

export const MAIL = ["Invoice", "Hiring", "Contract", "Invoice", "Support", "Cold email"];
export const MAILCARD = { w: 4.8, h: 2.3 };
export const MAIL_AT = (i: number): [number, number] => [-2.55 + (i % 2) * 5.1, 1.05 - Math.floor(i / 2) * 2.5];

export const mailCard = (label: string) =>
  art(`mail${label}`, MAILCARD.w, MAILCARD.h, (ctx, w, h) => {
    stock(ctx, w, h, "#FFFDF8", 0.06);
    ctx.strokeStyle = "rgba(23,21,26,0.2)";
    ctx.lineWidth = 3;
    ctx.strokeRect(2, 2, w - 4, h - 4);
    envelopeIcon(ctx, 28, 34, 64, CT.ink, 0.08);
    text(ctx, label, 112, 84, { size: 62, weight: 700, track: -0.04 });
    void h;
  });

export const VERDICT = { w: 8.2, h: 7.2 };
export const verdictSheet = () =>
  art("verdict", VERDICT.w, VERDICT.h, (ctx, w, h) => {
    stock(ctx, w, h, CT.paper, 0.14);
    text(ctx, "Verdict", w / 2, 150, { family: FONT.serif, size: 132, weight: 400, align: "center", track: 0 });
    ctx.fillStyle = "rgba(23,21,26,0.7)";
    ctx.fillRect(70, 196, w - 140, 4);
    text(ctx, "The Court v.", w / 2, 290, { size: 54, weight: 600, color: CT.soft, align: "center", track: -0.02 });
    text(ctx, "One cold email", w / 2, 372, { size: 76, weight: 700, align: "center" });
    ctx.strokeStyle = "rgba(23,21,26,0.25)";
    ctx.setLineDash([16, 12]);
    ctx.lineWidth = 4;
    roundRect(ctx, 40, 430, w - 80, h - 470, 20);
    ctx.stroke();
    ctx.setLineDash([]);
  });

export const NOTICE = { w: 9.6, h: 9 };
export const noticeSheet = () =>
  art("notice", NOTICE.w, NOTICE.h, (ctx, w, h) => {
    stock(ctx, w, h, CT.paper, 0.12);
    text(ctx, "Notice of", 70, 160, { family: FONT.serif, size: 112, weight: 400, track: 0 });
    text(ctx, "Appeal", 70, 280, { family: FONT.serif, size: 150, weight: 400, track: 0 });
    ctx.fillStyle = "rgba(23,21,26,0.75)";
    ctx.fillRect(70, 322, w - 140, 4);
    text(ctx, "Cold email", 70, 432, { size: 70, weight: 700 });
    text(ctx, "asks the court to", 70, 512, { size: 56, weight: 560, color: CT.soft });
    text(ctx, "look at new evidence.", 70, 580, { size: 56, weight: 560, color: CT.soft });
    ctx.fillStyle = "rgba(23,21,26,0.6)";
    ctx.fillRect(70, h - 150, w - 330, 3);
    text(ctx, "Defence", 70, h - 100, { size: 44, weight: 600, color: CT.soft });
  });

export const signature = () =>
  art(
    "sig",
    4.6,
    1.8,
    (ctx) => {
      hand(ctx, "Sam", 30, 128, 128, "#1A2A66");
      marker(
        ctx,
        [
          [26, 150],
          [140, 164],
          [300, 150],
          [420, 138],
        ],
        "#1A2A66",
        6,
        "sigU",
      );
    },
    true,
  );

export const exhibitC = () =>
  art("exC", BOARD.w, BOARD.h, (ctx, w) => {
    stock(ctx, w, 1040, CT.foam, 0.08);
    header(ctx, w, "New evidence", 110);
    text(ctx, "Separate", 60, 250, { size: 104, weight: 740 });
    text(ctx, "domains", 60, 350, { size: 104, weight: 740 });
  });

export const DOMAINCARD = { w: 7.6, h: 1.7 };
export const DOMAIN_Y = (i: number) => 0.4 - i * 2.0;
export const domainCard = (d: string) =>
  art(`dom${d}`, DOMAINCARD.w, DOMAINCARD.h, (ctx, w, h) => {
    stock(ctx, w, h, "#FFFDF8", 0.05);
    ctx.fillStyle = CT.green;
    ctx.fillRect(0, 0, 18, h);
    envelopeIcon(ctx, 52, 48, 92, CT.green, 0.08);
    text(ctx, d, 176, 112, { size: 76, weight: 700, track: -0.045 });
  });

export const coldOnly = () =>
  art(
    "exC-only",
    BOARD.w,
    1.5,
    (ctx) => {
      hand(ctx, "cold email only", 120, 104, 92, CT.green);
    },
    true,
  );

export const logSheet = () =>
  art("exD", BOARD.w, BOARD.h, (ctx, w) => {
    stock(ctx, w, 1040, CT.foam, 0.08);
    drawLogo(ctx, 60, 54, 64);
    text(ctx, "Warm-up log", 60, 230, { size: 104, weight: 740 });
    ctx.fillStyle = "rgba(23,21,26,0.8)";
    ctx.fillRect(60, 264, w - 120, 5);
    ["Mon", "Tue", "Wed", "Thu", "Fri"].forEach((d, i) => {
      const y = 372 + i * 120;
      text(ctx, d, 60, y, { size: 60, weight: 650, color: CT.soft });
      ctx.fillStyle = "rgba(23,21,26,0.08)";
      ctx.fillRect(210, y - 50, 560, 64);
    });
  });

export const LOG_ROW = (i: number) => BOARD.h / 2 - (372 + i * 120 - 18) / 100;
export const logBar = (n: number) =>
  art(
    `bar${n}`,
    5.6,
    0.64,
    (ctx) => {
      for (let i = 0; i < n; i++) envelopeIcon(ctx, 10 + i * 88, 6, 76, "#FFFFFF", 0.08, CT.green);
    },
    true,
  );

export const limitLine = () =>
  art(
    "limit",
    1.6,
    7,
    (ctx) => {
      ctx.strokeStyle = CT.red;
      ctx.lineWidth = 9;
      ctx.setLineDash([26, 16]);
      ctx.beginPath();
      ctx.moveTo(80, 20);
      ctx.lineTo(80, 600);
      ctx.stroke();
      ctx.setLineDash([]);
      text(ctx, "Limit", 80, 668, { size: 50, weight: 740, color: CT.red, align: "center", track: -0.02 });
    },
    true,
  );

export const PLACARD = { w: 9.4, h: 4.3 };
export const placard = () =>
  art("placard", PLACARD.w, PLACARD.h, (ctx, w, h) => {
    stock(ctx, w, h, "#FBF7EE", 0.1);
    ctx.strokeStyle = "rgba(23,21,26,0.7)";
    ctx.lineWidth = 6;
    ctx.strokeRect(18, 18, w - 36, h - 36);
    text(ctx, "Main domain", w / 2, 110, { size: 58, weight: 620, color: CT.soft, align: "center", track: -0.01 });
    text(ctx, "willowrig.co", w / 2, 248, { size: 140, weight: 740, align: "center", track: -0.05 });
  });

export const REPLYCARD = { w: 8.6, h: 5.4 };
export const replyCard = () =>
  art("reply", REPLYCARD.w, REPLYCARD.h, (ctx, w, h) => {
    stock(ctx, w, h, "#FFFDF8", 0.06);
    ctx.fillStyle = CT.green;
    ctx.fillRect(0, 0, w, 16);
    text(ctx, "Reply", 60, 112, { size: 52, weight: 680, color: CT.green, track: 0 });
    text(ctx, "Priya Nair", 60, 214, { size: 84, weight: 720 });
    text(ctx, "Re: quick question", 60, 288, { size: 50, weight: 560, color: CT.soft, track: -0.02 });
    text(ctx, "Case closed.", 60, 410, { size: 92, weight: 700 });
    text(ctx, "Let's talk.", 60, 506, { size: 92, weight: 700 });
  });

export const BINDER = { w: 9.4, h: 9.4 };
export const binderCover = () =>
  art("binder", BINDER.w, BINDER.h, (ctx, w, h) => {
    stock(ctx, w, h, "#FFFDF8", 0.05);
    text(ctx, "The defence by", 60, 110, { size: 58, weight: 620, color: CT.soft, track: -0.01 });
    drawLogo(ctx, 60, 150, 100);
    ctx.fillStyle = "rgba(23,21,26,0.12)";
    ctx.fillRect(60, 296, w - 120, 3);
    text(ctx, "Sending domains", 60, 372, { size: 50, weight: 640, color: CT.soft, track: -0.01 });
    DOMAINS.forEach((d, i) => {
      const y = 470 + i * 105;
      text(ctx, d, 60, y, { size: 60, weight: 680, track: -0.045 });
      if (i < 2) {
        ctx.fillStyle = "rgba(23,21,26,0.1)";
        ctx.fillRect(60, y + 34, w - 120, 3);
      }
    });
    roundRect(ctx, 40, h - 180, w - 80, 140, 30);
    ctx.fillStyle = "#E3F2E8";
    ctx.fill();
    text(ctx, "Warm-up", 90, h - 88, { size: 70, weight: 720 });
  });

export const pill = () =>
  art(
    "pill",
    2.6,
    0.8,
    (ctx, w, h) => {
      roundRect(ctx, 0, 0, w, h, h / 2);
      ctx.fillStyle = CT.green;
      ctx.fill();
      text(ctx, "Healthy", w / 2, h * 0.7, { size: 50, weight: 700, color: "#FFFFFF", align: "center", track: -0.02 });
    },
    true,
  );

export const toggle = (on: boolean) =>
  art(
    `toggle${on}`,
    1.9,
    1,
    (ctx, w, h) => {
      roundRect(ctx, 6, 6, w - 12, h - 12, (h - 12) / 2);
      ctx.fillStyle = on ? CT.green : "#B9B4AC";
      ctx.fill();
      ctx.fillStyle = "#FFFFFF";
      ctx.beginPath();
      ctx.arc(on ? w - h / 2 : h / 2, h / 2, h / 2 - 14, 0, Math.PI * 2);
      ctx.fill();
    },
    true,
  );

export const RECORDSHEET = { w: 9.6, h: 12 };
export const recordSheet = () =>
  art("record", RECORDSHEET.w, RECORDSHEET.h, (ctx, w, h) => {
    stock(ctx, w, h, "#FBF8F0", 0.08);
    text(ctx, "Court record", 70, 120, { family: FONT.serif, size: 96, weight: 400, track: 0 });
    ctx.fillStyle = "rgba(23,21,26,0.75)";
    ctx.fillRect(70, 158, w - 140, 4);
    text(ctx, "Verdict: not guilty", 70, 246, { size: 54, weight: 600, color: CT.soft, track: -0.02 });
    text(ctx, "Ruling", 70, 330, { size: 54, weight: 600, color: CT.soft, track: -0.02 });
    ctx.fillStyle = "rgba(23,21,26,0.1)";
    for (let i = 0; i < 7; i++) ctx.fillRect(70, 470 + i * 150, w - 140, 2);
    void h;
  });


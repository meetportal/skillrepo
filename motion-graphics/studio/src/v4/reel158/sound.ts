import { BRAND, CTA, DURATION, FIVE, FOUR, HOOK, JOIN, MOVE, ONE, REPLY, THREE, TWO } from "./timing";

type Cue = { t: number; name: string; db: number; pitch?: number };

export const buildCues = () => {
  const cues: Cue[] = [];
  const add = (frame: number, name: string, db: number, pitch = 0) => cues.push({ t: Math.round((Math.max(0, frame) / 30) * 1000) / 1000, name, db, ...(pitch ? { pitch: Math.round(pitch * 100) / 100 } : {}) });
  let m = 0;
  const glide = (frame: number, land: number) => {
    add(frame, `r6-whoosh-${(m % 3) + 1}`, -27, -0.3 - (m % 2) * 0.4);
    add(land, "12-thump", -30, (m % 3) * 0.3 - 0.3);
    m++;
  };

  add(0, "05-sub", -30);
  add(HOOK.needs, "10-tick-hi", -31);

  glide(MOVE.one, MOVE.one + 38);
  add(ONE.domain - 2, "15-sweep", -31);
  add(ONE.not, "06-pen-short", -24);
  add(ONE.not + 2, "10-error", -27);
  [0, 1, 2].forEach((k) => add(ONE.carries - 6 + k * 6, "07-sheet", -28, k * 0.4 - 0.4));
  add(ONE.carries + 4, "r6-pop-1", -26);

  glide(MOVE.two, MOVE.two + 38);
  add(TWO.tile - 4, "06-slide", -29);
  add(TWO.quiet - 2, "11-pop", -30, -0.5);
  const text = "trywillowrig.com";
  let last = -9;
  for (let i = 1; i <= text.length; i++) {
    const fr = Math.round(TWO.sending + ((TWO.domain + 12 - TWO.sending) * i) / text.length);
    if (fr - last >= 2) {
      add(fr, `r6-key-${(i % 4) + 1}`, -32, ((i * 7) % 5) * 0.15 - 0.3);
      last = fr;
    }
  }
  add(TWO.just, "05-chip", -26);

  glide(MOVE.three, MOVE.three + 40);
  add(THREE.warm, "15-whir-short", -32);
  [THREE.few - 2, THREE.day - 4, THREE.then - 4, THREE.then + 6, THREE.more].forEach((fr, i) => add(fr, "11-plop", -28, i * 0.25 - 0.4));
  add(THREE.few, "15-sweep", -31, 0.3);

  glide(MOVE.four, MOVE.four + 38);
  add(FOUR.daily - 4, "15-whir-short", -28);
  add(FOUR.daily + 18, "09-tick", -28);
  add(FOUR.never - 2, "15-whir-short", -27, 0.8);
  add(FOUR.never + 8, "08-lock", -25);
  add(FOUR.never + 26, "10-green", -31);

  glide(MOVE.five, MOVE.five + 38);
  [FIVE.checks, FIVE.nobody, FIVE.sees].forEach((fr, i) => {
    add(fr, "r6-toggle-1", -26, i * 0.4 - 0.4);
    add(fr + 6, `r6-check-${(i % 2) + 1}`, -29, i * 0.3);
  });
  add(FIVE.all, "10-chime", -24);

  add(MOVE.out - 2, "09-flip", -27);
  add(MOVE.out + 2, "14-whoosh", -25, -0.5);
  add(JOIN.together - 4, "15-sweep", -28);
  add(JOIN.and, "r6-riser-1", -27);
  add(JOIN.fills - 2, "05-bloom", -23);
  add(JOIN.fills + 6, "08-land", -25);
  add(JOIN.itself, "r6-notify-1", -22);

  add(MOVE.reply, "r6-whoosh-2", -26, -0.6);
  add(REPLY.replies + 2, "r6-notify-2", -24);
  add(REPLY.replies + 10, "11-pop", -30);
  add(REPLY.replies + 18, "11-pop", -30, 0.5);

  add(MOVE.back, "r6-whoosh-3", -26, -0.3);
  add(BRAND.mailinfra - 8, "13-flip", -27);
  [0, 1, 2, 3, 4, 5].forEach((i) => add(BRAND.mailinfra + 18 + i * 4, i % 2 ? "12-snap" : "r6-click-2", -30, i * 0.15));

  add(MOVE.hero, "11-whoosh", -22);
  add(MOVE.hero + 4, "05-sub", -25);
  add(CTA.start, "05-sting", -24);
  add(CTA.url - 2, "r6-click-1", -26);
  add(CTA.works, "r6-check-2", -26);
  return cues.filter((c) => c.t * 30 < DURATION).sort((a, b) => a.t - b.t);
};

export const SHOTS = [
  { id: "hook", from: 0, to: MOVE.one - 1, what: "A bento grid of thick frosted glass and anodised aluminium tiles on a dark graphite surface under one soft studio light. The top tile reads Everything your cold email needs., each word lighting as it is spoken; the From line, a domain card, empty warm-up columns, the dial and grey switches sit in their tiles, and one slot in the middle is an empty recessed well with a breathing dashed outline." },
  { id: "tile-one", from: MOVE.one, to: MOVE.two - 1, what: "The camera glides onto tile one, which lifts as the others dim: From sam@willowrig.co gets a highlight on domain, then a red strike and a red rim on Not your company's; three invoice envelopes slide out from behind an aluminium office building and an amber tag carries your invoices pops." },
  { id: "tile-two", from: MOVE.two, to: MOVE.three - 1, what: "Glide to the silver aluminium tile two: a white domain card settles in, a soft quiet pill appears, trywillowrig.com types in letter by letter, and a soft green outreach only badge pops." },
  { id: "tile-three", from: MOVE.three, to: MOVE.four - 1, what: "Glide down to tile three, Warm-up: a thermometer fills while warm envelopes stack in glass columns over Mon, Tue, Wed, Thu, Fri, a few a day and then a few more, with a glowing curve drawing across the tops." },
  { id: "tile-four", from: MOVE.four, to: MOVE.five - 1, what: "Glide to the space grey tile four: a machined dial with a red daily limit marker; the needle sweeps up and settles below it, surges again on never looks like a blast, stops just short as the marker flares, and eases back to steady." },
  { id: "tile-five", from: MOVE.five, to: MOVE.out - 1, what: "Glide to tile five: SPF, DKIM and DMARC switches flip green one by one with checks, and the whole tile rims green on All green." },
  { id: "together", from: MOVE.out, to: JOIN.fills - 5, what: "The top tile flips to Put them together... and the camera pulls out to the whole grid; a reflection sweeps across every tile in turn and the empty well starts to glow from inside." },
  { id: "fill", from: JOIN.fills - 4, to: MOVE.reply - 1, what: "The last tile rises out of the well as glass: Inbox with a blue new pill, and a reply from Chloe Martin, Re: onboarding, Perfect timing. Free next week?" },
  { id: "replies", from: MOVE.reply, to: MOVE.back - 1, what: "The camera pushes into the reply tile until it fills the frame; two more reply cards stack in under Chloe's on Replies." },
  { id: "brand", from: MOVE.back, to: MOVE.hero - 1, what: "Pull back to the whole grid; the top tile flips to the Mailinfra logo with builds every tile for you., and a blue check lands on every tile in turn." },
  { id: "cta", from: MOVE.hero, to: DURATION - 1, what: "The top tile grows into a hero tile that takes over the frame: Mailinfra logo, Start free, a blue mailinfra.co button, Pay once it works. with a green underline, and six small glass tiles with the icons of every tile and checks; the reply tile pulses while the frame drifts slowly to the end." },
];

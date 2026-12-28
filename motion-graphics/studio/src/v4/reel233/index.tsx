import { useEffect, useState, type ReactNode } from "react";
import { AbsoluteFill, continueRender, delayRender, useCurrentFrame } from "remotion";
import { arrive, clamp, glide, leave, mix, press } from "./ease";
import { Field } from "./field";
import hello from "./hello.json";
import { T } from "./timing";
import { faceReady, layout, Line } from "./type";

const INK = "#07103A";
const CARD = "#F5F7FC";
const BLUE = "#2456F5";
const RAMP = ["#04091F", "#0A2BA8", "#2F63FF", "#BFD6FF"];

const Svg: React.FC<{ children: ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, overflow: "visible", ...style }}>{children}</svg>
);

type Key = [frame: number, x: number, y: number, bend?: number];
/** The hand: rest to rest between keys, on a slightly bent path. */
const along = (f: number, keys: Key[], bend = 0.07) => {
  const first = keys[0]!;
  if (f <= first[0]) return { x: first[1], y: first[2] };
  for (let i = 1; i < keys.length; i++) {
    const [a, x0, y0] = keys[i - 1]!;
    const [b, x1, y1, own] = keys[i]!;
    if (f <= b) {
      const t = glide(f, a, b);
      const s = Math.sin(Math.PI * t) * (own ?? bend);
      return { x: mix(x0, x1, t) - (y1 - y0) * s, y: mix(y0, y1, t) + (x1 - x0) * s };
    }
  }
  const k = keys[keys.length - 1]!;
  return { x: k[1], y: k[2] };
};
const ARROW = "M0 0 L0 78 L19 60 L32 90 L47 83.5 L34 54 L60 54 Z";
const Cursor: React.FC<{ x: number; y: number; down?: number; dark?: boolean; o?: number }> = ({ x, y, down = 0, dark, o = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${1.12 * (1 - 0.16 * down)})`} opacity={o}>
    <path d={ARROW} fill={dark ? INK : "#fff"} stroke={dark ? CARD : INK} strokeWidth={7} strokeLinejoin="round" paintOrder="stroke" />
  </g>
);
const Ring: React.FC<{ f: number; at: number; x: number; y: number; r?: number; color: string; w?: number }> = ({ f, at, x, y, r = 330, color, w = 7 }) => {
  const t = f - at;
  if (t < 0 || t > 26) return null;
  const p = 1 - Math.pow(0.86, t + 1);
  return <circle cx={x} cy={y} r={r * p} fill="none" stroke={color} strokeWidth={w * (1 - p * 0.8)} opacity={clamp((26 - t) / 18)} />;
};
/** Letters come up a little and fade in, one after the other. */
const rise = (f: number, start: number, step = 1.5, by = 26, out?: number) => (i: number) => {
  const a = arrive(f, start + i * step);
  const l = out === undefined ? 0 : leave(f, out + i * 0.25, 7);
  return { o: clamp((f - start - i * step) / 3) * (1 - l), dy: by * (1 - a) - by * 1.2 * l };
};

const Opening: React.FC<{ f: number }> = ({ f }) => {
  const c = along(f, [[-8, 1010, 1330], [15, 905, 800], [27, 905, 800], [58, 930, 1130]]);
  const p = press(f, T.knockA) + press(f, T.knockB);
  const b = arrive(f, T.knockB - 1, 0.6);
  return (
    <Svg>
      <Ring f={f} at={T.knockA} x={905} y={800} color="#fff" />
      <Ring f={f} at={T.knockB} x={905} y={800} color="#fff" r={430} />
      <g transform={`translate(80 700) scale(${1 - 0.022 * press(f, T.knockA)}) translate(-80 -700)`}>
        <Line text="Knock," x={80} y={700} size={286} weight={700} track={-0.04} fill="#fff" />
      </g>
      {f >= T.knockB - 1 && (
        <g transform={`translate(80 960) scale(${1.05 - 0.05 * b}) translate(-80 -960)`}>
          <Line text="knock." x={80} y={960} size={286} weight={800} italic track={-0.04} fill="#fff" o={clamp((f - T.knockB + 2) / 2)} />
        </g>
      )}
      <Cursor {...c} down={p} />
    </Svg>
  );
};

const Email: React.FC<{ f: number }> = ({ f }) => {
  const whip = leave(f, T.wroteOut, 10);
  const a = arrive(f, T.good, 0.74);
  const speed = f < T.good + 7 && f >= T.good ? 26 * (1 - a) : 60 * whip;
  return (
    <Svg>
      <defs><filter id="whip" x="-30%" width="160%" y="-10%" height="120%"><feGaussianBlur stdDeviation={`${speed} 0`} /></filter></defs>
      <g transform={`translate(${-1250 * whip} 0)`} filter={whip > 0.01 ? "url(#whip)" : undefined}>
        <Line text="You wrote a" x={84} y={640} size={104} weight={500} fill={INK} letter={rise(f, T.wrote, 1.2)} />
        {f >= T.good && <g filter={whip === 0 && speed > 0.6 ? "url(#whip)" : undefined}><Line text="good email." x={84 + 260 * (1 - a)} y={822} size={180} weight={800} italic track={-0.04} fill={INK} o={clamp((f - T.good + 1) / 3)} /></g>}
      </g>
    </Svg>
  );
};

const NoAnswer: React.FC<{ f: number }> = ({ f }) => {
  const out = Math.pow(clamp((f - T.noAnswerOut) / 7), 1.4);
  const c = along(f, [[148, 1130, 1240], [166, 640, 930], [188, 640, 930], [200, 1160, 1010]]);
  const p = 0.8 * (press(f, T.tapA) + press(f, T.tapB));
  return (
    <Svg>
      <Line text="No answer." center x={540} y={800} size={62} weight={600} track={-0.015} fill={INK} letter={(i) => ({ o: clamp((f - T.noAnswer - i * 1.2) / 4) * (1 - out) })} />
      <g opacity={1 - out}>
        <Ring f={f} at={T.tapA} x={640} y={930} r={90} w={5} color={INK} />
        <Ring f={f} at={T.tapB} x={640} y={930} r={90} w={5} color={INK} />
      </g>
      <Cursor {...c} dark down={p} />
    </Svg>
  );
};

const WORDS = { size: 196, weight: 800, italic: true, track: -0.04 };
const Words: React.FC<{ f: number }> = ({ f }) => {
  const l = layout("the words", WORDS);
  const dot = { x: 84 + l.width + 32, y: 850 - 21, r: 23 };
  const t = clamp((f - T.zoom) / (T.inside - T.zoom));
  const s = Math.exp(4.8 * t * t);
  const stop = arrive(f, T.words + 14, 0.6);
  const drop = f < T.words + 14 ? 0 : 1;
  const cx = mix(dot.x, 540, glide(f, T.zoom, T.inside - 2));
  const cy = mix(dot.y, 620, glide(f, T.zoom, T.inside - 2));
  const up = (start: number) => (i: number) => ({ dy: 230 * (1 - arrive(f, start + i * 0.8, 0.68)) });
  return (
    <Svg>
      <defs>
        <clipPath id="l1"><rect x={0} y={480} width={1080} height={210} /></clipPath>
        <clipPath id="l2"><rect x={0} y={690} width={1080} height={230} /></clipPath>
      </defs>
      <g transform={`translate(${cx} ${cy}) scale(${s}) translate(${-dot.x} ${-dot.y})`}>
        <g clipPath="url(#l1)"><Line text="It wasn’t" x={84} y={645} size={150} weight={500} fill={INK} letter={up(T.wasnt)} /></g>
        <g clipPath="url(#l2)"><Line text="the words" x={84} y={850} {...WORDS} fill={INK} letter={up(T.words)} /></g>
        <circle cx={dot.x} cy={dot.y} r={dot.r * drop * (0.4 + 0.6 * stop)} fill={INK} />
      </g>
    </Svg>
  );
};

const LENS = { x: 540, y: 590, r: 300 };
/** What the sender looks like through the glass: straight in the middle, squeezed at the rim. */
const bend = (x: number, y: number): [number, number] => {
  const d = Math.hypot(x, y);
  const k = 1 / Math.sqrt(1 + 0.75 * d * d);
  return [x * k * LENS.r, y * k * LENS.r];
};
const poly = (pts: [number, number][]) => "M" + pts.map(([x, y]) => bend(x, y).map((v) => v.toFixed(2)).join(" ")).join("L") + "Z";
const Inside: React.FC<{ f: number }> = ({ f }) => {
  const open = arrive(f, T.lens, 0.76);
  const lean = glide(f, T.lean, T.lean + 13);
  const zoom = mix(0.00055, 0.00073, lean);
  const px = mix(-0.1, 0.04, glide(f, 268, 296)) - 0.04 * lean;
  const knock = press(f, T.lensKnockA) + press(f, T.lensKnockB);
  const word = (hello as [number, number][][]).map((c) => poly(c.map(([x, y]) => [x * zoom + px, -y * zoom - 0.04 + 0.1 * lean] as [number, number]))).join("");
  const c = { x: mix(1.7, 0.5, glide(f, 276, 300)) + 1.3 * lean, y: mix(1.2, 0.5, glide(f, 276, 300)) + 0.5 * lean };
  const cs = 0.0046 * (1 - 0.16 * knock);
  const arrow = ([[0, 0], [0, 26], [0, 52], [0, 78], [9, 69], [19, 60], [25, 75], [32, 90], [47, 83.5], [41, 70], [34, 54], [47, 54], [60, 54], [40, 36], [20, 18]] as [number, number][]).map(([x, y]): [number, number] => [c.x + x * cs, c.y + y * cs]);
  const shut = f >= T.coverShut ? 1 : Math.pow(clamp((f - T.cover) / (T.coverShut - T.cover)), 1.6);
  const jolt = f >= T.coverShut ? 9 * Math.pow(0.6, f - T.coverShut) : 0;
  const out = leave(f, T.insideOut, 7);
  const r = LENS.r * open;
  const ring = (at: number) => { const t = f - at; return t < 0 || t > 16 ? null : <circle key={at} cx={bend(c.x, c.y)[0]} cy={bend(c.x, c.y)[1]} r={95 * (1 - Math.pow(0.82, t + 1))} fill="none" stroke={INK} strokeWidth={4} opacity={1 - t / 16} />; };
  return (
    <Svg>
      <defs>
        <clipPath id="glass"><circle r={LENS.r} /></clipPath>
        <radialGradient id="edge"><stop offset="0.7" stopColor="#8FAAF2" stopOpacity={0} /><stop offset="1" stopColor="#5A7FE8" stopOpacity={0.6} /></radialGradient>
      </defs>
      {f < T.inside + 7 && <rect width={1080} height={1920} fill={INK} opacity={1 - (f - T.inside + 1) / 8} />}
      {f < 354 && (
        <g opacity={1 - out}>
          <g transform={`translate(${LENS.x + jolt} ${LENS.y}) scale(${r / LENS.r})`}>
            <circle r={LENS.r + 20} fill="#0B1B63" />
            <g clipPath="url(#glass)">
              <circle r={LENS.r} fill={CARD} />
              <path d={word} fill={INK} fillRule="nonzero" />
              {ring(T.lensKnockA)}{ring(T.lensKnockB)}
              <path d={poly(arrow)} fill={INK} stroke={CARD} strokeWidth={5} paintOrder="stroke" strokeLinejoin="round" />
              <circle r={LENS.r} fill="url(#edge)" />
              <circle cx={mix(2.06 * LENS.r, 0, shut)} r={LENS.r + 1} fill="#081347" />
            </g>
          </g>
          <Line text="From inside, you looked like" center x={540} y={1045} size={68} weight={500} track={-0.02} fill="#fff" letter={rise(f, T.from, 0.7, 18)} />
          <Line text="a stranger." center x={540} y={1210} size={182} weight={800} italic track={-0.04} fill="#fff" letter={rise(f, T.stranger, 1.5, 34)} />
        </g>
      )}
    </Svg>
  );
};

const SEAM = 850;
const BOLT = { x: 290, w: 640, h: 176, draw: 180 };
const ROWS = [{ y: 520, label: "Domain" }, { y: 760, label: "Inboxes" }, { y: 1000, label: "Warm-up" }];
const HITS: [number, number, number] = [T.boltA, T.boltB, T.boltC];
/** 0 shut, 1 drawn back: a slow pull, then it runs and stops dead. */
const drawn = (f: number, hit: number) => (f >= hit ? 1 : Math.pow(clamp((f - hit + 10) / 10), 2.2));

const Introduce: React.FC<{ f: number }> = ({ f }) => {
  const out = (i: number) => leave(f, T.morph - 2 + i * 0.2, 7);
  const L = (start: number, step = 1.2) => (i: number) => { const s = rise(f, start, step)(i); return { o: s.o * (1 - out(i)), dy: s.dy - 40 * out(i) }; };
  return (
    <g>
      <Line text="So we" x={84} y={560} size={150} weight={500} fill={INK} letter={L(T.so)} />
      <Line text="introduce" x={84} y={720} size={150} weight={500} fill={INK} letter={L(T.so + 5)} />
    </g>
  );
};

const Bolts: React.FC<{ f: number }> = ({ f }) => {
  const you = { x: 84, y: 800, w: 452, h: 236 };
  const m = glide(f, T.morph, T.morph + 15);
  const sel = arrive(f, T.youClick, 0.6);
  const away = (i: number) => 1100 * leave(f, T.boltsOut + i * 2, 9);
  return (
    <g>
      {ROWS.map((r, i) => {
        const keep = arrive(f, T.bolts + 8 + i * 3) * (1 - leave(f, T.boltsOut + 2 + i * 2, 8));
        return <rect key={i} x={SEAM + 22 + 260 * (1 - keep)} y={r.y - 106} width={92} height={212} rx={30} fill="#B4C5F1" />;
      })}
      {ROWS.map((r, i) => {
        const d = drawn(f, HITS[i]!);
        const hit = f >= HITS[i]! ? 7 * Math.pow(0.55, f - HITS[i]!) : 0;
        const on = arrive(f, HITS[i]!, 0.6);
        const enter = i === 0 ? 1 : arrive(f, T.bolts + i * 5, 0.76);
        let x = BOLT.x - BOLT.draw * d - hit - away(i) - 1000 * (1 - enter);
        let y = r.y - BOLT.h / 2, w = BOLT.w, h = BOLT.h, o = 1;
        if (i === 0) {
          if (f < T.youClick) return null;
          x = mix(you.x, x, m); y = mix(you.y, y, m); w = mix(you.w, w, m); h = mix(you.h, h, m); o = 1;
        }
        const grow = i === 0 && f < T.morph ? 0.94 + 0.06 * sel : 1;
        return (
          <g key={r.label} opacity={o} transform={`translate(${x + w / 2} ${y + h / 2}) scale(${grow}) translate(${-w / 2} ${-h / 2})`}>
            <rect width={w} height={h} rx={h / 2} fill={INK} />
            <rect width={w} height={h} rx={h / 2} fill={BLUE} opacity={i === 0 ? Math.max(1 - m, on) : on} />
            {(i > 0 || m > 0.5) && <Line text={r.label} x={72} y={h / 2 + 37} size={108} weight={600} fill="#fff" letter={i === 0 ? rise(f, T.morph + 8, 1, 20) : undefined} />}
          </g>
        );
      })}
      {f >= T.you && f < T.morph + 9 && (
        <Line text="you." x={mix(84 + 58 * glide(f, T.youClick - 10, T.youClick - 1), 330, m)} y={mix(975, 590, m)} size={mix(196, 130, m)} weight={800} italic track={-0.04} fill={f < T.youClick ? INK : "#fff"} letter={(i) => { const s = rise(f, T.you, 2, 40)(i); return { ...s, o: s.o * (1 - clamp((f - T.morph - 2) / 6)) }; }} />
      )}
    </g>
  );
};

const HandF: React.FC<{ f: number }> = ({ f }) => {
  const y = (i: number) => ROWS[i]!.y + 28;
  const gx = BOLT.x + BOLT.w - 112;
  const pull = HITS.reduce((s, h) => (f > h - 11 && f <= h ? s - BOLT.draw * drawn(f, h) : s), 0);
  const e = gx - BOLT.draw;
  const c = along(f, [[370, 1130, 1500], [392, 490, 1000], [416, 490, 1000], [453, gx, y(0)], [T.boltA, gx, y(0)], [T.boltA + 0.01, e, y(0)], [T.boltA + 3, e, y(0)], [T.boltB - 11, gx, y(1), -0.5], [T.boltB, gx, y(1)], [T.boltB + 0.01, e, y(1)], [T.boltB + 3, e, y(1)], [T.boltC - 11, gx, y(2), -0.5], [T.boltC, gx, y(2)], [T.boltC + 0.01, e, y(2)], [T.boltC + 3, e, y(2)], [554, 640, 1080], [572, 640, 1080], [588, 760, 1960]]);
  const hold = HITS.reduce((s, h) => Math.max(s, clamp((f - h + 13) / 3) * (1 - clamp((f - h - 1) / 3))), 0);
  const down = Math.max(hold, press(f, T.youClick), press(f, T.doorKnockA), press(f, T.doorKnockB));
  return <Cursor x={c.x + pull} y={c.y} dark down={down} />;
};

/** The card is the door: a leaf hinged on the left and a post on the right, with the room behind the gap. */
const Door: React.FC<{ f: number }> = ({ f }) => {
  const up = f < T.cardUp ? 1 : 1 - arrive(f, T.cardUp, 0.8);
  const gap = f < T.bolts ? 0 : 5 * arrive(f, T.bolts, 0.8) + HITS.reduce((s, h) => s + 7 * arrive(f, h, 0.7), 0);
  const turn = glide(f, T.door, T.doorOpen);
  const cam = 1 + 1.15 * glide(f, T.door + 6, T.doorOpen + 7);
  const kb = arrive(f, T.doorKnockB - 1, 0.6);
  const seam = f < T.bolts ? 0 : 1920 * arrive(f, T.bolts, 0.86);
  const nudge = 4 * (press(f, T.doorKnockA) + press(f, T.doorKnockB));
  return (
    <AbsoluteFill style={{ transform: `translateY(${1920 * up}px)` }}>
      <AbsoluteFill style={{ transform: `scale(${cam})`, transformOrigin: "560px 800px", perspective: 1700, perspectiveOrigin: "560px 800px" }}>
        <div style={{ position: "absolute", left: SEAM, top: -200, width: 1400, height: 2400, background: CARD }} />
        <div style={{ position: "absolute", left: -900, top: -200, width: 900 + SEAM - gap + nudge * 0, height: 2400, background: CARD, transform: `rotateY(${74 * turn}deg)`, transformOrigin: "900px 50%", overflow: turn > 0 ? "visible" : undefined }}>
          <Svg style={{ left: 900, top: 200 }}>
        <Ring f={f} at={T.doorKnockA} x={640} y={1080} color={BLUE} />
        <Ring f={f} at={T.doorKnockB} x={640} y={1080} color={BLUE} r={430} />
            {f >= T.doorKnockA - 1 && <Line text="Knock," x={84} y={690} size={222} weight={700} track={-0.04} fill={INK} o={clamp((f - T.doorKnockA + 2) / 2)} />}
            {f >= T.doorKnockB - 1 && <g transform={`translate(84 895) scale(${1.05 - 0.05 * kb}) translate(-84 -895)`}><Line text="knock." x={84} y={895} size={222} weight={800} italic track={-0.04} fill={INK} /></g>}
          </Svg>
          <div style={{ position: "absolute", inset: 0, background: `linear-gradient(90deg, ${INK}00 50%, #0A2BA8)`, opacity: 0.5 * turn }} />
        </div>
        {seam < 1919 && <div style={{ position: "absolute", left: SEAM - gap - 4, top: seam, width: gap + 8, height: 1920, background: CARD }} />}
      </AbsoluteFill>
      <Svg>
        <Ring f={f} at={T.youClick} x={490} y={985} color={BLUE} r={300} />
        {f < T.bolts && <Introduce f={f} />}
        {f < T.boltsOut + 16 && <Bolts f={f} />}
        {f < 589 && <HandF f={f} />}
      </Svg>
    </AbsoluteFill>
  );
};

const Room: React.FC<{ f: number }> = ({ f }) => {
  const out = leave(f, T.ohOut, 8);
  const near = mix(0.8, 1, glide(f, T.door + 6, T.doorOpen + 7));
  return (
    <Svg>
      <g opacity={1 - out} transform={`translate(540 ${780 - 60 * out}) scale(${near}) translate(-540 -780)`}>
        <Line text="Oh, it’s" center x={540} y={600} size={132} weight={500} fill="#fff" letter={rise(f, T.oh, 1.5)} />
        {f >= T.itsYou && <Line text="you." center x={540} y={905} size={400} weight={mix(250, 800, arrive(f, T.itsYou, 0.84))} italic track={-0.045} fill="#fff" o={clamp((f - T.itsYou + 1) / 4)} />}
      </g>
    </Svg>
  );
};

const NAME = { size: 214, weight: 700, track: -0.045, kern: { 4: 0.028 } };
const Ending: React.FC<{ f: number }> = ({ f }) => {
  const word = "Maılınfra";
  const l = layout(word, NAME);
  const x0 = 540 - l.left - l.width / 2;
  const base = 700;
  const one = layout("ı", { size: NAME.size, weight: NAME.weight, track: 0 });
  const dot = (i: number, hit: number) => {
    if (f < hit - 5) return null;
    const fall = clamp((f - hit + 5) / 5);
    const sq = f >= hit ? 0.2 * Math.pow(0.62, f - hit) : 0;
    const x = x0 + l.xs[i]! + (one.left + one.right) / 2;
    return <ellipse key={i} cx={x} cy={base - NAME.size * 0.64 - 150 * (1 - fall * fall) + sq * 15} rx={15 * (1 + sq)} ry={15 * (1 - sq)} fill="#fff" opacity={clamp((f - hit + 6) / 2)} />;
  };
  const p = arrive(f, T.free, 0.74);
  const c = along(f, [[748, 1140, 1330], [769, 816, 945]]);
  const click = press(f, T.freeClick);
  return (
    <Svg>
      <defs><clipPath id="nm"><rect x={0} y={480} width={1080} height={base - 480 + 8} /></clipPath></defs>
      <Ring f={f} at={T.freeClick} x={816} y={945} color="#fff" r={420} />
      <g clipPath="url(#nm)"><Line text={word} center x={540} y={base} {...NAME} fill="#fff" letter={(i) => ({ dy: 220 * (1 - arrive(f, T.name + i * 1.2, 0.68)) })} /></g>
      {dot(2, T.dotA)}{dot(4, T.dotB)}
      {f >= T.free && (
        <g opacity={clamp((f - T.free + 1) / 3)} transform={`translate(540 ${900 + 46 * (1 - p)}) scale(${1 - 0.03 * click})`}>
          <rect x={-300} y={-88} width={600} height={176} rx={88} fill={CARD} />
          <Line text="Start free." center x={0} y={35} size={108} weight={700} track={-0.035} fill={INK} />
        </g>
      )}
      <Line text="Pay only when it works." center x={540} y={1118} size={66} weight={500} track={-0.02} fill="#fff" letter={rise(f, T.pay, 0.5, 18)} />
      <Line text="mailinfra.co" center x={540} y={1262} size={72} weight={700} track={-0.02} fill="#fff" letter={rise(f, T.url, 0.6, 18)} />
      <Cursor {...c} down={click} />
    </Svg>
  );
};

export const KnockKnock: React.FC = () => {
  const [ready, setReady] = useState(false);
  const [wait] = useState(() => delayRender("face"));
  useEffect(() => void faceReady.then(() => setReady(true)), []);
  useEffect(() => { if (ready) continueRender(wait); }, [ready, wait]);
  return ready ? <Film /> : null;
};

const Film: React.FC = () => {
  const f = useCurrentFrame();
  const inA = f < T.inside;
  const flow = f / 30 + 0.9 * arrive(f, T.knockA, 0.9) + 0.9 * arrive(f, T.knockB, 0.9) + 2.5 * glide(f, T.door - 10, T.doorOpen + 20);
  const field = f < 100
    ? <Field t={flow} seed={f} lamp={[0.98, 0.12]} gain={1.02} calm={0.5} quiet={[0.72, 0.42]} ramp={RAMP} />
    : f < 382
      ? <Field t={flow + 4} seed={f} lamp={[0.5, 1.75]} gain={mix(0.35, 0.8, arrive(f, T.lens, 0.92)) - 0.3 * arrive(f, T.coverShut, 0.8)} calm={0.75} quiet={[0.95, 0.45]} ramp={RAMP} />
      : <Field t={flow + 9} seed={f} lamp={[mix(0.6, 0.95, glide(f, 640, 720)), mix(0.75, 0.05, glide(f, 640, 730))]} gain={f < T.door ? 1.25 : mix(1.25, 1.0, glide(f, 592, 642))} calm={mix(0, 0.78, glide(f, 576, 616))} quiet={[mix(0.7, 0.86, glide(f, 660, 720)), 0.42]} ramp={RAMP} />;
  const card = 1 - arrive(f, T.cardIn, 0.8);
  const showField = f < 92 || (f >= T.inside && f < 384) || f >= T.bolts;
  return (
    <AbsoluteFill style={{ background: f < T.inside && f > 80 ? CARD : RAMP[0] }}>
      {showField && field}
      {f < 92 && <Opening f={f} />}
      {f >= T.cardIn && inA && (
        <AbsoluteFill style={{ background: CARD, transform: `translateX(${1080 * card}px)` }}>
          {f < T.noAnswer && <Email f={f} />}
          {f >= 146 && f < T.wasnt + 2 && <NoAnswer f={f} />}
          {f >= T.wasnt && <Words f={f} />}
        </AbsoluteFill>
      )}
      {f >= T.inside && f < 372 && <Inside f={f} />}
      {f >= T.oh - 4 && f < T.ohOut + 9 && <Room f={f} />}
      {f >= T.cardUp && f < T.doorOpen + 8 && <Door f={f} />}
      {f >= T.name && <Ending f={f} />}
    </AbsoluteFill>
  );
};

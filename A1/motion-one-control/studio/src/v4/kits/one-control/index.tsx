import { createContext, FC, ReactNode, useContext, useId } from "react";
import { AbsoluteFill } from "remotion";
import { layout, startX, Style, Type } from "../gradient-flow/type";
import { chance, clamp, knob, leave, lin, mix, pressed, roll, soft, spring } from "./ease";
import { colourIn, drop, Edit, Film, formIn, keysOf, Look, place, Say, styleOf } from "./film";
import { Form, joinAll, joinOf, lensAt, light, pathOf, stretchOf, tint } from "./form";

export * from "./ease";
export * from "./form";
export * from "./film";
export { layout, startX, stopOf, Type } from "../gradient-flow/type";
export type { Style } from "../gradient-flow/type";

type World = { look: Look; face: string; track?: number; view: { x0: number; y0: number; x1: number; y1: number }; zoom: number };
const World = createContext<World | null>(null);
/** Look, typeface and the part of the world that can be seen. */
export const useWorld = () => { const w = useContext(World); if (!w) throw new Error("put this part inside Scene"); return w; };

/** Ground and camera. Everything of the film goes inside. `ground` and `lens` may be driven by hand. */
export const Scene: FC<{ f: number; film: Film; ground?: string; lens?: [number, number, number]; children: ReactNode }> = ({ f, film, ground, lens, children }) => {
  const [x, y, s] = lens ?? lensAt(f, film.lens);
  const view = { x0: x - 540 / s, y0: y - 960 / s, x1: x + 540 / s, y1: y + 960 / s };
  return (
    <World.Provider value={{ look: film.look, face: film.face, track: film.track, view, zoom: s }}>
      <AbsoluteFill style={{ background: ground ?? film.look.ground, overflow: "hidden" }}>
        <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
          <g transform={`translate(540 960) scale(${s}) translate(${-x} ${-y})`}>{children}</g>
        </svg>
      </AbsoluteFill>
    </World.Provider>
  );
};

/** The bounds a filter may use: the thing itself plus `pad`, but never more than what the camera sees. */
const useRegion = (f: { x: number; y: number; w: number; h: number }, pad: number) => {
  const { view: v } = useWorld(), m = pad;
  const x0 = Math.max(f.x - f.w / 2 - pad, v.x0 - m), y0 = Math.max(f.y - f.h / 2 - pad, v.y0 - m), x1 = Math.min(f.x + f.w / 2 + pad, v.x1 + m), y1 = Math.min(f.y + f.h / 2 + pad, v.y1 + m);
  return { x: x0, y: y0, width: Math.max(1, x1 - x0), height: Math.max(1, y1 - y0), seen: x1 > x0 && y1 > y0 };
};

/** Top and bottom colour of a surface: a breath of light from above, less on strong colours. */
export const sheen = (col: string) => { const L = light(col), dark = L < 0.55; return [tint(col, "#FFFFFF", dark ? 0.07 : mix(0.07, 0.16, clamp((L - 0.6) / 0.35))), tint(col, "#000000", dark ? 0.1 : 0.028)] as const; };

export type BodyProps = {
  form: Pick<Form, "x" | "y" | "w" | "h" | "r"> & Partial<Form>;
  /** raised: stands on the ground. well: cut in. flat: no light at all. */
  kind?: "raised" | "well" | "flat";
  fill?: string;
  /** 0 at rest, 1 pushed in */
  press?: number;
  /** how far it stands off the ground, 1 for a control, 0.3 to 0.5 for a small part on it */
  lift?: number;
  /** an outline of its own, for joined forms; world coordinates, x y w h stay the bounds */
  d?: string;
  o?: number;
  children?: ReactNode;
};
/** One surface with its material: contact shadow, wide shadow, a fill that falls off by a breath, inner light on the upper edge, one hairline. */
export const Body: FC<BodyProps> = ({ form: q, kind = "raised", fill, press = 0, lift = 1, d, o = 1, children }) => {
  const id = useId(), { look } = useWorld(), c = colourIn(look);
  const col = c(fill ?? q.fill ?? (kind === "well" ? look.well ?? tint(look.body, look.ink, 0.09) : "body"));
  const path = d ?? pathOf(q), at = d ? undefined : `translate(${q.x} ${q.y})`;
  const L = light(col), dark = L < 0.55, pale = clamp((L - 0.6) / 0.35), u = clamp(Math.min(q.w, q.h) / 200, 0.12, 1.25) * lift * (1 - 0.62 * clamp(press));
  const shade = tint(look.ground, "#0C0E12", light(look.ground) < 0.4 ? 0.9 : 0.84), R = useRegion(q, 40 + 150 * u);
  if (!R.seen || o <= 0) return null;
  const y0 = d ? q.y - q.h / 2 : -q.h / 2, y1 = d ? q.y + q.h / 2 : q.h / 2;
  const clip = <clipPath id={id + "c"}><path d={path} /></clipPath>;
  if (kind === "flat") return <g opacity={o}><g transform={at}><path d={path} fill={col} /></g>{children}</g>;
  if (kind === "well") {
    const k = clamp(Math.min(q.w, q.h) / 100, 0.15, 1);
    return (
      <g opacity={o}>
        <defs>{clip}<filter id={id + "i"} filterUnits="userSpaceOnUse" x={-q.w / 2 - 40} y={-q.h / 2 - 40} width={q.w + 80} height={q.h + 80}><feGaussianBlur stdDeviation={6 * k} /></filter></defs>
        <g transform={at}>
          <path d={path} fill={col} />
          <g clipPath={`url(#${id}c)`}>
            <path d={path} fill="none" stroke={tint(col, "#000000", 0.62)} strokeOpacity={dark ? 0.6 : 0.2} strokeWidth={12 * k} filter={`url(#${id}i)`} transform={`translate(0 ${4 * k})`} />
            <path d={path} fill="none" stroke={tint(col, "#000000", 0.7)} strokeOpacity={0.16} strokeWidth={2.4} />
          </g>
        </g>
        {children}
      </g>
    );
  }
  return (
    <g opacity={o}>
      <defs>
        {clip}
        <filter id={id + "s"} filterUnits="userSpaceOnUse" x={R.x - (d ? 0 : q.x)} y={R.y - (d ? 0 : q.y)} width={R.width} height={R.height + 60}><feGaussianBlur stdDeviation={34 * u} /></filter>
        <filter id={id + "t"} filterUnits="userSpaceOnUse" x={R.x - (d ? 0 : q.x)} y={R.y - (d ? 0 : q.y)} width={R.width} height={R.height + 60}><feGaussianBlur stdDeviation={5 * u} /></filter>
        <linearGradient id={id + "f"} gradientUnits="userSpaceOnUse" x1="0" x2="0" y1={y0} y2={y1}><stop offset="0" stopColor={sheen(col)[0]} /><stop offset="1" stopColor={sheen(col)[1]} /></linearGradient>
        <linearGradient id={id + "l"} gradientUnits="userSpaceOnUse" x1="0" x2="0" y1={y0} y2={mix(y0, y1, 0.6)}><stop offset="0" stopColor="#FFFFFF" stopOpacity={(dark ? 0.34 : mix(0.4, 0.95, pale)) * (1 - 0.5 * clamp(press))} /><stop offset="1" stopColor="#FFFFFF" stopOpacity={dark ? 0.05 : 0} /></linearGradient>
      </defs>
      <g transform={at}>
        <path d={path} fill={shade} opacity={0.2 * Math.min(1, 0.4 + lift)} filter={`url(#${id}s)`} transform={`translate(0 ${26 * u})`} />
        <path d={path} fill={shade} opacity={0.3} filter={`url(#${id}t)`} transform={`translate(0 ${5 * u})`} />
        <path d={path} fill={`url(#${id}f)`} />
        <path d={path} fill="none" stroke={tint(col, "#000000", 0.75)} strokeOpacity={dark ? 0.5 : 0.13} strokeWidth={1.6} />
        <path d={path} fill="none" stroke={`url(#${id}l)`} strokeWidth={5} clipPath={`url(#${id}c)`} />
        {press > 0 && <path d={path} fill="#000000" opacity={0.055 * clamp(press)} />}
      </g>
      {children}
    </g>
  );
};

/** The light on the upper edge, for a colour laid over the control, so that nothing changes when the form takes the colour itself. */
const Rim: FC<{ form: Form; col: string }> = ({ form: q, col }) => {
  const id = useId(), L = light(col), o = L < 0.55 ? 0.34 : mix(0.4, 0.95, clamp((L - 0.6) / 0.35)), y0 = -q.h / 2;
  return <g transform={`translate(${q.x} ${q.y})`}><defs><linearGradient id={id} gradientUnits="userSpaceOnUse" x1="0" x2="0" y1={y0} y2={mix(y0, -y0, 0.6)}><stop offset="0" stopColor="#FFFFFF" stopOpacity={o} /><stop offset="1" stopColor="#FFFFFF" stopOpacity={L < 0.55 ? 0.05 : 0} /></linearGradient><clipPath id={id + "c"}><path d={pathOf(q)} /></clipPath></defs><path d={pathOf(q)} fill="none" stroke={`url(#${id})`} strokeWidth={5} clipPath={`url(#${id}c)`} /></g>;
};
/** The control filling from the left with a colour, `v` 0 to 1, with a round front. Put it into `under`; at 1 let the form itself take the colour with a `cut` key. */
export const Gauge: FC<{ form: Form; v: number; fill?: string }> = ({ form: q, v, fill = "live" }) => {
  const id = useId(), { look } = useWorld(), [a, b] = sheen(colourIn(look)(fill)), r = Math.min(q.r, q.h / 2);
  if (v <= 0) return null;
  return (
    <g>
      <defs><linearGradient id={id} gradientUnits="userSpaceOnUse" x1="0" x2="0" y1={q.y - q.h / 2} y2={q.y + q.h / 2}><stop offset="0" stopColor={a} /><stop offset="1" stopColor={b} /></linearGradient></defs>
      <path d={pathOf({ w: q.w + 2 * r, h: q.h, r })} transform={`translate(${mix(q.x - q.w - 2 * r, q.x - r, v)} ${q.y})`} fill={`url(#${id})`} />
    </g>
  );
};

/** Soft at the front, like heat in the material. A colour that spreads through the control from one point, `v` 0 to 1: from the word that was changed, from the button that was pressed. For `under`. */
export const Bloom: FC<{ form: Form; x: number; y: number; v: number; fill?: string }> = ({ form: q, x, y, v, fill = "live" }) => {
  const id = useId(), { look } = useWorld(), [a, b] = sheen(colourIn(look)(fill)), R = Math.hypot(Math.abs(x - q.x) + q.w / 2, Math.abs(y - q.y) + q.h / 2), r = (R * v) / 0.42;
  if (v <= 0) return null;
  return (
    <g>
      <defs>
        <linearGradient id={id} gradientUnits="userSpaceOnUse" x1="0" x2="0" y1={q.y - q.h / 2} y2={q.y + q.h / 2}><stop offset="0" stopColor={a} /><stop offset="1" stopColor={b} /></linearGradient>
        <radialGradient id={id + "r"} gradientUnits="userSpaceOnUse" cx={x} cy={y} r={r}>{[0, 0.2, 0.4, 0.6, 0.8, 1].map((t) => <stop key={t} offset={0.42 + 0.58 * t} stopColor="#fff" stopOpacity={1 - t * t * (3 - 2 * t)} />)}</radialGradient>
        <mask id={id + "m"} maskUnits="userSpaceOnUse" x={q.x - q.w / 2 - 9} y={q.y - q.h / 2 - 9} width={q.w + 18} height={q.h + 18}><circle cx={x} cy={y} r={r} fill={`url(#${id}r)`} /></mask>
      </defs>
      <g mask={`url(#${id}m)`}><rect x={q.x - q.w / 2} y={q.y - q.h / 2} width={q.w} height={q.h} fill={`url(#${id})`} /><Rim form={q} col={colourIn(look)(fill)} /></g>
    </g>
  );
};

/** How far the control is pushed in at a frame. */
export const pressAt = (f: number, film: Pick<Film, "presses">, name?: string) => pushOf(f, film, name).p;
const pushOf = (f: number, film: Pick<Film, "presses">, name?: string) =>
  (film.presses ?? []).filter((k) => k.within === name).reduce((m, k) => { const p = pressed(f, k.at, k.hold); return Math.abs(p) > Math.abs(m.p) ? { p, depth: k.depth ?? 0.035 } : m; }, { p: 0, depth: 0.035 });

/** The one control: the form of this frame, its press, its words. `children` draws more into it, in world coordinates. `name` draws a form of `film.more` instead, with its own words. */
export const Control: FC<{ f: number; film: Film; kind?: BodyProps["kind"]; name?: string; form?: Form; d?: string; lift?: number; under?: (form: Form) => ReactNode; children?: (form: Form) => ReactNode; says?: Say[] }> = ({ f, film, kind, name, form, d, lift, under, children, says }) => {
  const q = form ?? formIn(film, f, name), { p, depth } = pushOf(f, film, name), id = useId();
  if (q.o <= 0.001) return null;
  return (
    <g transform={`translate(${q.x} ${q.y}) scale(${1 - depth * p}) translate(${-q.x} ${-q.y})`} opacity={q.o}>
      <Body form={q} kind={kind} press={Math.max(0, p)} d={d} lift={lift ?? q.lift} />
      <defs><clipPath id={id}>{d ? <path d={d} /> : <path d={pathOf(q)} transform={`translate(${q.x} ${q.y})`} />}</clipPath></defs>
      <g clipPath={`url(#${id})`}>
        {under?.(q)}
        <Says f={f} says={says ?? film.says.filter((s) => s.within === name)} form={q} film={film} />
        {children?.(q)}
      </g>
    </g>
  );
};

export type Bead = { x: number; y: number; r: number; /** sides, for a slab instead of a drop; r is then the corner */ w?: number; h?: number; /** how far it has taken the second colour, 0 to 1 */ t?: number };
/** Drops that leave the control or come home to it. Those within `reach` hang on it by a neck and share its outline, the free ones are drawn beside it.
 *  Draw the control with the outline it hands over: `<Shed form={q} beads={..}>{(d) => <Control f film form={q} d={d} />}</Shed>`. */
export const Shed: FC<{ form: Form; beads: Bead[]; reach?: number; to?: string; children: (d?: string) => ReactNode }> = ({ form, beads, reach = 70, to = "live", children }) => {
  const { look, view: v } = useWorld(), c = colourIn(look);
  const hw = (b: Bead) => (b.w ?? 2 * b.r) / 2, hh = (b: Bead) => (b.h ?? 2 * b.r) / 2;
  // from edge to edge, between the straight cores of both
  const gap = (b: Bead) => Math.hypot(Math.max(0, Math.abs(b.x - form.x) - form.w / 2 + form.r - hw(b) + b.r), Math.max(0, Math.abs(b.y - form.y) - form.h / 2 + form.r - hh(b) + b.r)) - form.r - b.r;
  const asForm = (b: Bead): Form => ({ x: b.x, y: b.y, w: b.w ?? 2 * b.r, h: b.h ?? 2 * b.r, r: b.r, fill: form.fill, o: 1 });
  const seen = beads.filter((b) => b.r > 0.5 && b.y + hh(b) > v.y0 - 60 && b.y - hh(b) < v.y1 + 60), near = seen.filter((b) => gap(b) < reach * 0.5 && gap(b) > -2 * Math.max(hw(b), hh(b)) - 6), free = seen.filter((b) => gap(b) >= reach * 0.5);
  return (
    <g>
      {free.map((b, i) => <Body key={i} form={asForm(b)} fill={tint(form.fill, c(to), clamp(b.t ?? 0))} lift={0.7} />)}
      {children(near.length ? joinAll(form, near.map(asForm), reach) : undefined)}
    </g>
  );
};

const ARRIVE = 9, GO = 5;
export const Focus: FC<{ t: number; px?: number; children: ReactNode }> = ({ t, px = 14, children }) => {
  const id = useId(), { view: v } = useWorld(), b = (1 - t) * px;
  if (t <= 0) return null;
  return <g opacity={clamp(t * 1.5)}>{/* always there: a filter that is new on the page can miss its first frame, and what it blurs is not drawn */}<filter id={id} filterUnits="userSpaceOnUse" x={v.x0} y={v.y0} width={v.x1 - v.x0} height={v.y1 - v.y0}><feGaussianBlur stdDeviation={Math.max(b, 0.01)} /></filter><g filter={b > 0.35 ? `url(#${id})` : undefined}>{children}</g></g>;
};
/** Anything drawn into the control, for as long as it is there: sharpens from `from`, is gone at `to`. Give it the frames of the words beside it. */
export const Part: FC<{ f: number; from: number; to: number; px?: number; children: ReactNode }> = ({ f, from, to, px, children }) =>
  f < from || f >= to ? null : <Focus t={soft(f, from - 1, ARRIVE) * (1 - leave(f, to - GO, GO))} px={px}>{children}</Focus>;
/** The words of the control. They sharpen as the form lands and are gone before it leaves. */
export const Says: FC<{ f: number; says: Say[]; form: Form; film: Film }> = ({ f, says, form, film }) => {
  const c = colourIn(film.look);
  return (
    <>
      {says.map((s, n) => {
        const ats = Array.isArray(s.in) ? s.in : null, first = ats ? ats[0]! : (s.in as number);
        if (s.own || f < first || f >= s.out) return null;
        const colour = s.color === "quiet" ? film.look.quiet ?? tint(form.fill, film.look.ink, 0.62) : c(s.color ?? "ink");
        const go = s.go === "cut" || s.out >= film.frames ? 0 : leave(f, s.out - GO, GO);
        const lines = place(film, s, form);
        if (s.how === "type") return <Typed key={n} f={f} edits={[{ at: first, type: s.say }]} x={lines[0]!.x} y={lines[0]!.y} side={s.side} style={lines[0]!.st} color={colour} />;
        let w = 0;
        const body = lines.map((l, i) => {
          const from = w; w += l.text.split(" ").length;
          const words = l.text.split(" ");
          return words.map((_, k) => {
            const a = ats ? ats[Math.min(from + k, ats.length - 1)]! : first;
            const t = s.how === "cut" ? 1 : soft(f, a - 1, ARRIVE);
            if (f < a) return null;
            const start = words.slice(0, k).join(" ").length + (k ? 1 : 0), hide = [...l.text].map((_, j) => j).filter((j) => j < start || j >= start + words[k]!.length);
            const el = <Type key={`${i}-${k}`} f={f} text={l.text} x={l.x} y={l.y + (s.how === "rise" ? (1 - soft(f, a, 12)) * 0.32 * s.size : 0)} align={l.align} {...l.st} fill={colour} hide={hide} />;
            return s.how === "rise" ? <g key={`${i}-${k}`} opacity={lin(f, a - 1, a + 4)}>{el}</g> : <Focus key={`${i}-${k}`} t={t} px={s.size * 0.12}>{el}</Focus>;
          });
        });
        return s.go === "up" ? <g key={n} opacity={1 - go} transform={`translate(0 ${-go * s.size * 0.5})`}>{body}</g> : <Focus key={n} t={1 - go} px={s.size * 0.1}>{body}</Focus>;
      })}
    </>
  );
};

/** A state that goes on being written: "Sent", then "Sent to spam." The words that were there stay where they are, each new one sharpens on its frame in `ats`. x is the left edge. */
export const Grow: FC<{ f: number; text: string; x: number; y: number; ats: number[]; from: number; to: number; style: Style; color?: string }> = ({ f, text, x, y, ats, from, to, style, color = "ink" }) => {
  const { look, face } = useWorld(), words = text.split(" ");
  if (f < from || f >= to) return null;
  return (
    <>
      {words.map((w, n) => {
        const at = words.slice(0, n).join(" ").length + (n ? 1 : 0), on = ats[Math.min(n, ats.length - 1)]!, hide = [...text].map((_, i) => i).filter((i) => i < at || i >= at + w.length);
        return f < on ? null : <Focus key={n} t={soft(f, on - 1, ARRIVE) * (1 - leave(f, to - GO, GO))} px={style.size * 0.12}><Type f={f} text={text} x={x} y={y} align="l" {...style} font={style.font ?? face} fill={colourIn(look)(color)} hide={hide} /></Focus>;
      })}
    </>
  );
};

export type Spot = { x: number; y: number; size: number };
/** A line that goes from one place and size to another, such as from the middle of a pill into the head of a card. x is its left edge, y its optical middle; `t` 0 to 1 comes from `move`. */
export const Carry: FC<{ f: number; text: string; from: Spot; to: Spot; t: number; style: Style; color?: string; hide?: number[] }> = ({ f, text, from, to, t, style, color = "ink", hide }) => {
  const { look, face } = useWorld(), st = { font: face, ...style, size: from.size };
  return <g transform={`translate(${mix(from.x, to.x, t)} ${mix(from.y, to.y, t)}) scale(${mix(1, to.size / from.size, t)})`}><Type f={f} text={text} x={0} y={drop(text, st)} align="l" {...st} fill={colourIn(look)(color)} hide={hide} /></g>;
};
/** The point `t` (0 to 1) of the way along a chain of points, at an even speed: for a dot that travels. Curves: give enough points. */
export const along = (p: [number, number][], t: number): [number, number] => {
  const d = p.slice(1).map((q, i) => Math.hypot(q[0] - p[i]![0], q[1] - p[i]![1])); let left = clamp(t) * d.reduce((a, b) => a + b, 0), i = 0;
  while (i < d.length - 1 && left > d[i]!) left -= d[i++]!;
  const u = d[i] ? left / d[i]! : 0;
  return [mix(p[i]![0], p[i + 1]![0], u), mix(p[i]![1], p[i + 1]![1], u)];
};

/** Two forms in one skin. While they are near each other a neck joins them; drive x and w to split or merge. */
export const Pair: FC<{ a: Form; b: Form; k?: number; press?: number; fill?: string; children?: ReactNode }> = ({ a, b, k = 90, press, fill, children }) => {
  const x0 = Math.min(a.x - a.w / 2, b.x - b.w / 2), x1 = Math.max(a.x + a.w / 2, b.x + b.w / 2), y0 = Math.min(a.y - a.h / 2, b.y - b.h / 2), y1 = Math.max(a.y + a.h / 2, b.y + b.h / 2);
  return <Body form={{ x: (x0 + x1) / 2, y: (y0 + y1) / 2, w: x1 - x0, h: y1 - y0, r: Math.min(a.h, b.h) / 2, fill: fill ?? a.fill }} d={joinOf(a, b, k)} press={press}>{children}</Body>;
};

/** The control and a second form of `film.more`, each with its own words, that part and join again. Near each other they share one outline with a neck; clear of each other they are two controls. */
export const Twin: FC<{ f: number; film: Film; name: string; reach?: number }> = ({ f, film, name, reach = 90 }) => {
  const a = formIn(film, f), b = formIn(film, f, name);
  const dx = Math.abs(a.x - b.x) - (a.w + b.w) / 2, dy = Math.abs(a.y - b.y) - (a.h + b.h) / 2;
  if (b.o <= 0.001) return <Control f={f} film={film} />;
  if (Math.max(dx, dy) > reach / 2) return <><Control f={f} film={film} name={name} /><Control f={f} film={film} /></>;
  return <Control f={f} film={film} d={joinAll(a, [b], reach)}>{() => <Says f={f} says={film.says.filter((s) => s.within === name)} form={b} film={film} />}</Control>;
};

/** A switch. `flips` are the frames it turns over; it starts off, or on with `start`. The knob stretches while it travels. */
export const Toggle: FC<{ f: number; x: number; y: number; w: number; h?: number; flips: number[]; start?: 0 | 1; live?: string; children?: (v: number) => ReactNode }> = ({ f, x, y, w, h = w * 0.56, flips, start = 0, live = "live", children }) => {
  const { look } = useWorld();
  const v = toggleAt(f, flips, start), go = flips.reduce((m, a) => m + (knob(f + 1, a) - knob(f - 1, a)), 0), gap = h * 0.08, k = h - 2 * gap, ww = k * (1 + 0.55 * clamp(go, 0, 0.6));
  const off = look.well ?? tint(look.body, look.ink, 0.2), kx = mix(x - w / 2 + gap + ww / 2, x + w / 2 - gap - ww / 2, v);
  return (
    <g>
      <Body form={{ x, y, w, h, r: h / 2 }} kind="well" fill={tint(off, colourIn(look)(live), clamp(v))} />
      <Body form={{ x: kx, y, w: ww, h: k, r: k / 2 }} fill={light(look.body) > 0.6 ? look.body : "#F4F2EE"} lift={0.45}>{children?.(v)}</Body>
    </g>
  );
};
export const toggleAt = (f: number, flips: number[], start: 0 | 1 = 0) => flips.reduce((v, a, i) => mix(v, (start + i + 1) % 2, knob(f, a)), start as number);

/** A slider: cut-in track, live fill, knob. `v` 0 to 1 comes from the film. */
export const Slider: FC<{ x: number; y: number; w: number; v: number; h?: number; r?: number; fill?: string; press?: number }> = ({ x, y, w, v, h = 26, r = 46, fill = "live", press = 0 }) => {
  const { look } = useWorld(), kx = x - w / 2 + r + (w - 2 * r) * v, fw = Math.max(h, kx - (x - w / 2));
  return (
    <g>
      <Body form={{ x, y, w, h, r: h / 2 }} kind="well" />
      <Body form={{ x: x - w / 2 + fw / 2, y, w: fw, h, r: h / 2 }} kind="flat" fill={fill} />
      <Body form={{ x: kx, y, w: 2 * r * (1 + 0.1 * press), h: 2 * r * (1 + 0.1 * press), r: r * 1.1 }} fill={light(look.body) > 0.6 ? look.body : "#F4F2EE"} lift={0.6} />
    </g>
  );
};

export type Stop = { at: number; to: number; len?: number };
export const wheelAt = (f: number, stops: Stop[], start = 0) => stops.reduce((p, s) => mix(p, s.to, roll(f, s.at, s.len)), start);
/** The frames on which a value passes the middle, for one tick each. */
export const clicksOf = (stops: Stop[], start = 0) => { const out: number[] = []; const end = Math.max(...stops.map((s) => s.at + (s.len ?? 26))); for (let f = 1; f <= end; f++) if (Math.round(wheelAt(f, stops, start)) !== Math.round(wheelAt(f - 1, stops, start))) out.push(f); return out; };
/** A wheel of words. Values lie on a drum: neighbours are flatter and paler. `open` 0 shows only the chosen one. x is the centre, or the left edge with align "l". */
export const Wheel: FC<{ f: number; x: number; y: number; items: string[]; stops: Stop[]; start?: number; row?: number; open?: number; style: Style; color?: string; pick?: string; align?: "c" | "l" | "r"; /** all values stand on the baseline of this text, for a wheel inside a line */ base?: string; /** height of the window: values fade out at its ends, for a wheel under a label */ tall?: number }> = ({ f, x, y, items, stops, start = 0, row, open = 1, style, color = "ink", pick, align = "c", base, tall }) => {
  const id = useId(), { view: v } = useWorld();
  const { look, face } = useWorld(), c = colourIn(look), st = { font: face, ...style }, p = wheelAt(f, stops, start), h = row ?? style.size * 1.35, step = 0.42, R = h / Math.sin(step);
  return (
    <g mask={tall ? `url(#${id})` : undefined}>
      {tall && <><linearGradient id={id + "f"} gradientUnits="userSpaceOnUse" x1="0" x2="0" y1={y - tall / 2} y2={y + tall / 2}><stop offset="0" stopColor="#fff" stopOpacity={0} /><stop offset="0.24" stopColor="#fff" /><stop offset="0.76" stopColor="#fff" /><stop offset="1" stopColor="#fff" stopOpacity={0} /></linearGradient><mask id={id} maskUnits="userSpaceOnUse" x={v.x0} y={y - tall / 2} width={v.x1 - v.x0} height={tall}><rect x={v.x0} y={y - tall / 2} width={v.x1 - v.x0} height={tall} fill={`url(#${id}f)`} /></mask></>}
      {items.map((t, i) => {
        const a = (i - p) * step;
        if (Math.abs(a) > 1.45) return null;
        const near = 1 - clamp(Math.abs(i - p)), o = mix(near, Math.pow(Math.cos(a), 2) * (0.24 + 0.76 * near), open);
        if (o < 0.01) return null;
        return <g key={i} transform={`translate(${x} ${y + Math.sin(a) * R * mix(0.72, 1, open)}) scale(${mix(1, 0.94, 1 - near)} ${Math.cos(a)})`} opacity={o}><Type f={f} text={t} x={0} y={drop(base ?? t, st)} align={align} {...st} fill={pick ? tint(c(color), c(pick), near) : c(color)} /></g>;
      })}
    </g>
  );
};

/** Labels in a row or a column and one live thumb that moves under them: the words stay, the choice wanders. `stops` as for a wheel. A label takes the colour `on` while the thumb is under it. */
export const Choice: FC<{ f: number; x: number; y: number; w: number; h: number; items: string[]; stops: Stop[]; start?: number; style: Style; column?: boolean; well?: boolean; gap?: number }> = ({ f, x, y, w, h, items, stops, start = 0, style, column, well = true, gap = 10 }) => {
  const { look, face } = useWorld(), st = { font: face, ...style }, n = items.length, p = stops.reduce((v, s) => mix(v, s.to, spring(f, s.at, s.len ?? 16, 0.015)), start);
  const cw = column ? w : w / n, ch = column ? h / n : h, at = (i: number) => (column ? [x, y + (i - (n - 1) / 2) * ch] : [x + (i - (n - 1) / 2) * cw, y]) as [number, number], [tx, ty] = at(p);
  return (
    <g>
      {well && <Body form={{ x, y, w, h, r: Math.min(cw, ch) / 2 }} kind="well" />}
      <Body form={{ x: tx, y: ty, w: cw - 2 * gap, h: ch - 2 * gap, r: Math.min(cw, ch) / 2 - gap }} fill="live" lift={0.35} />
      {items.map((t, i) => { const [cx, cy] = at(i); return <Type key={i} f={f} text={t} x={cx} y={cy + drop(items.join(""), st)} {...st} fill={tint(look.ink, look.on, clamp(1.6 - 2 * Math.abs(i - p)))} />; })}
    </g>
  );
};

/** A ring that fills from the top. The unfilled part stays as a faint track. */
export const Ring: FC<{ x: number; y: number; r: number; v: number; w?: number; color?: string; track?: number; from?: number }> = ({ x, y, r, v, w = 14, color = "live", track = 0.13, from = 0 }) => {
  const { look } = useWorld(), c = colourIn(look)(color), L = 2 * Math.PI * r;
  return (
    <g transform={`translate(${x} ${y}) rotate(${-90 + 360 * from})`} fill="none" strokeWidth={w}>
      {track > 0 && <circle r={r} stroke={look.ink} strokeOpacity={track} />}
      {v > 0.002 && <circle r={r} stroke={c} strokeLinecap="round" strokeDasharray={v >= 0.999 ? undefined : `${L * v} ${L}`} />}
    </g>
  );
};

type Cell = { ch: string; id: number };
const typedAt = (f: number, keys: ReturnType<typeof keysOf>, base: string) => {
  let cells: Cell[] = [...base].map((ch, id) => ({ ch, id })), at = cells.length, id = cells.length, last = -99;
  for (const k of keys) {
    if (k.f > f) break;
    if (k.do === "to") at = k.to;
    else if (k.do === "type") { cells = [...cells.slice(0, at), { ch: k.ch, id: id++ }, ...cells.slice(at)]; at++; }
    else if (at > 0) { cells = [...cells.slice(0, at - 1), ...cells.slice(at)]; at--; }
    last = k.f;
  }
  return { cells, at, last };
};
/** What stands in the field at a frame. */
export const textAt = (f: number, edits: Edit[], base = "", seed = 1) => typedAt(f, keysOf(edits, seed), base).cells.map((c) => c.ch).join("");
/** A line that a hand writes, corrects or fills in. `base` is there from the start; edits type, erase, or put the caret somewhere. Letters behind the caret glide aside. */
export const Typed: FC<{ f: number; edits: Edit[]; base?: string; x: number; y: number; side?: "l" | "c" | "r"; style: Style; color?: string; caret?: string | null; seed?: number; caretFrom?: number; caretTo?: number; paint?: (i: number, ch: string, id: number) => string | undefined }> = ({ f, edits, base = "", x, y, side = "l", style, color = "ink", caret = "live", seed = 1, caretFrom = 0, caretTo = 1e9, paint }) => {
  const { look, face } = useWorld(), c = colourIn(look), st = { font: face, ...style }, keys = keysOf(edits, seed);
  const slot = (g: number) => (caret ? style.size * 0.02 * soft(g, caretFrom, 8) * (1 - soft(g, caretTo, 8)) : 0); // a caret inside a word takes next to no room, or its blinking leaves a hole
  const pose = (g: number) => {
    const s = typedAt(g, keys, base), text = s.cells.map((q) => q.ch).join("");
    const pos = new Map<number, number>(); let cx = x;
    if (text.trim()) {
      const l = layout(text, st), left = startX(l, x, side, false);
      l.glyphs.forEach((q) => pos.set(s.cells[q.i]!.id, left + q.x + (q.i >= s.at && s.at > 0 ? slot(g) : 0)));
      const before = l.glyphs.filter((q) => q.i < s.at), b = before[before.length - 1], air = style.size * 0.08, spaces = b ? s.at - 1 - b.i : s.at;
      cx = (b ? left + b.x1 + air : left + l.x0 - air) + spaces * style.size * 0.24;
      const after = l.glyphs.find((q) => q.i >= s.at);
      if (b && after && !spaces) cx = left + (b.x1 + after.x0 + slot(g)) / 2;
    }
    return { s, text, pos, cx };
  };
  // Letters make room just before a key lands and close up just after one is erased, so nothing ever overlaps.
  const now = pose(f), count = now.s.cells.length, ahead = [f + 1].map(pose), behind = [f - 1, f - 2].map(pose), l = now.text.trim() ? layout(now.text, st) : null;
  const near = behind.some((p) => p.s.cells.length > count) ? behind : ahead.some((p) => p.s.cells.length < count) ? [] : ahead;
  const lagAt = (i: number) => { const id = now.s.cells[i]?.id, v = id === undefined ? undefined : now.pos.get(id); return v === undefined ? 0 : near.reduce((m, p) => m + ((p.pos.get(id!) ?? v) - v) / (near.length + 1), 0); };
  const idle = f - now.s.last, on = idle < 14 || keys.some((k) => k.f > f && k.f - f < 14) || Math.floor((idle - 14) / 15) % 2 === 1, h = style.size * 0.98;
  return (
    <g>
      {l?.glyphs.map((q) => { const id = now.s.cells[q.i]!.id; return <path key={id} d={q.d} fill={c(paint?.(q.i, q.ch, id) ?? color)} transform={`translate(${now.pos.get(id)! + lagAt(q.i)} ${y})`} />; })}
      {caret && f >= caretFrom && f < caretTo && on && <rect x={now.cx + lagAt(now.s.at - 1) - style.size * 0.022} y={y - h * 0.83} width={style.size * 0.044} height={h} rx={style.size * 0.028} fill={c(caret)} />}
    </g>
  );
};

/* Signs are three pen strokes in a box from -1 to 1. A sign that needs fewer folds the rest onto its first stroke. */
const SIGNS = {
  tick: [[[-0.62, 0.05], [-0.2, 0.47], [0.62, -0.42]]],
  cross: [[[-0.5, -0.5], [0.5, 0.5]], [[0.5, -0.5], [-0.5, 0.5]]],
  plus: [[[-0.62, 0], [0.62, 0]], [[0, -0.62], [0, 0.62]]],
  minus: [[[-0.62, 0], [0.62, 0]]],
  up: [[[-0.5, -0.12], [0, -0.62], [0.5, -0.12]], [[0, -0.6], [0, 0.64]]],
  right: [[[0.12, -0.5], [0.62, 0], [0.12, 0.5]], [[0.6, 0], [-0.64, 0]]],
  down: [[[-0.5, 0.12], [0, 0.62], [0.5, 0.12]], [[0, 0.6], [0, -0.64]]],
  chevron: [[[-0.24, -0.5], [0.26, 0], [-0.24, 0.5]]],
  fold: [[[-0.5, -0.24], [0, 0.26], [0.5, -0.24]]],
  bang: [[[0, -0.64], [0, 0.16]], [[0, 0.6], [0, 0.601]]],
  pause: [[[-0.27, -0.5], [-0.27, 0.5]], [[0.27, -0.5], [0.27, 0.5]]],
  dots: [[[-0.6, 0], [-0.599, 0]], [[0, 0], [0.001, 0]], [[0.6, 0], [0.601, 0]]],
  dot: [[[0, 0], [0.001, 0]]],
  lines: [[[-0.6, -0.42], [0.6, -0.42]], [[-0.6, 0], [0.6, 0]], [[-0.6, 0.42], [0.2, 0.42]]],
} satisfies Record<string, number[][][]>;
export type SignName = keyof typeof SIGNS;
const strokes = (n: SignName) => {
  const s = SIGNS[n] as number[][][];
  return [0, 1, 2].map((i) => {
    const p = s[i] ?? s[0]!, L = [0];
    for (let k = 1; k < p.length; k++) L.push(L[k - 1]! + Math.hypot(p[k]![0]! - p[k - 1]![0]!, p[k]![1]! - p[k - 1]![1]!));
    const all = L[L.length - 1]!;
    return Array.from({ length: 25 }, (_, q) => { const d = (q / 24) * all; let k = 1; while (k < p.length - 1 && L[k]! < d) k++; const t = (d - L[k - 1]!) / Math.max(1e-6, L[k]! - L[k - 1]!); return [mix(p[k - 1]![0]!, p[k]![0]!, t), mix(p[k - 1]![1]!, p[k]![1]!, t)] as const; });
  });
};
/** One pen sign that turns into the next. `draw` 0 to 1 writes it at an even speed instead. `turn` in degrees. */
export const Sign: FC<{ f: number; x: number; y: number; size: number; states: { at: number; sign: SignName; len?: number }[]; color?: string; w?: number; draw?: number; turn?: number; o?: number }> = ({ f, x, y, size, states, color = "ink", w = 0.15, draw = 1, turn = 0, o = 1 }) => {
  const { look } = useWorld();
  let cur = strokes(states[0]!.sign).map((s) => s.map((p) => [...p] as number[]));
  for (const k of states.slice(1)) { if (f < k.at) break; const t = spring(f, k.at, k.len ?? 12, 0.03), to = strokes(k.sign); cur = cur.map((s, i) => s.map((p, q) => [mix(p[0]!, to[i]![q]![0], t), mix(p[1]!, to[i]![q]![1], t)])); }
  const r = size / 2, n = Math.max(1, Math.round(draw * 24 * 8) / 8);
  if (draw <= 0 || o <= 0) return null;
  return (
    <g transform={`translate(${x} ${y}) rotate(${turn})`} opacity={o} fill="none" stroke={colourIn(look)(color)} strokeWidth={size * w} strokeLinecap="round" strokeLinejoin="round">
      {cur.map((s, i) => { const m = Math.floor(n), p = s.slice(0, m + 1); if (m < 24) { const a = s[m]!, b = s[m + 1]!; p.push([mix(a[0]!, b[0]!, n - m), mix(a[1]!, b[1]!, n - m)]); } return <path key={i} d={"M" + p.map((q) => `${(q[0]! * r).toFixed(2)} ${(q[1]! * r).toFixed(2)}`).join("L")} />; })}
    </g>
  );
};

/** Light that runs round the edge of a form, `from` to `to` in turns from the top middle. Once in a film. */
export const Outline: FC<{ form: Form; from: number; to: number; w?: number; color?: string; out?: number }> = ({ form, from, to, w = 6, color = "live", out = 0 }) => {
  const { look } = useWorld(), s = { w: form.w + 2 * out, h: form.h + 2 * out, r: form.r + out };
  if (to - from < 0.002) return null;
  return <path d={to - from >= 0.999 ? pathOf(s) : stretchOf(s, from, to)} transform={`translate(${form.x} ${form.y})`} fill="none" stroke={colourIn(look)(color)} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />;
};

/** typing: three dots that breathe one after the other. steps: `n` dots, the first `v` of them live, the newest lands with weight. */
export const Dots: FC<{ f: number; x: number; y: number; mode?: "typing" | "steps"; r?: number; gap?: number; n?: number; on?: number[]; color?: string; from?: number }> = ({ f, x, y, mode = "typing", r = 14, gap = r * 3.1, n = 3, on = [], color = "ink", from = 0 }) => {
  const { look } = useWorld(), c = colourIn(look);
  return (
    <g>
      {Array.from({ length: n }, (_, i) => {
        const cx = x + (i - (n - 1) / 2) * gap;
        if (mode === "typing") { const p = (((f - from) / 30 - i * 0.16) % 1.2 + 1.2) % 1.2, v = p < 0.6 && f >= from ? Math.sin((p / 0.6) * Math.PI) : 0; return <circle key={i} cx={cx} cy={y - v * r * 0.75} r={r} fill={c(color)} opacity={0.35 + 0.65 * v} />; }
        const at = on[i], t = at === undefined || f < at ? 0 : spring(f, at, 12, 0.06);
        return <g key={i}><circle cx={cx} cy={y} r={r * 0.62} fill={look.ink} opacity={0.18 * (1 - clamp(t))} />{t > 0 && <circle cx={cx} cy={y} r={r * t} fill={c("live")} />}</g>;
      })}
    </g>
  );
};
export { chance };

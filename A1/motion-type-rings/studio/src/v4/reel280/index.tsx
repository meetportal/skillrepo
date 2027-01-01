import { FC } from "react";
import { useCurrentFrame } from "remotion";
import { Scene, layout, soft } from "../kits/type-rings";
import { NAME, T, film } from "./film";

/** The name without its three dots; the discs bring them. */
const Name: FC<{ f: number }> = ({ f }) => {
  if (f < T.name - 16) return null;
  const l = layout("mailinfra.co", { size: NAME.size, font: film.look.font, wght: film.look.wght, wdth: 100, track: -0.03 });
  const bare = layout("ı", { size: NAME.size, font: film.look.font, wght: film.look.wght, wdth: 100 }).glyphs[0]!;
  return (
    <g fill={film.look.ink}>
      <clipPath id="name"><rect x={0} y={NAME.y - 142} width={1080} height={146} /></clipPath>
      <g clipPath="url(#name)">
        {l.glyphs.map((g, k) => (g.ch === "." ? null : <path key={k} d={g.ch === "i" ? bare.d : g.d} transform={`translate(${(NAME.x + g.x).toFixed(2)} ${(NAME.y + 142 * (1 - soft(f, T.name - 16 + k * 0.8, 12))).toFixed(2)})`} />))}
      </g>
    </g>
  );
};

export const RingClosed: FC = () => {
  const f = useCurrentFrame();
  return <Scene film={film} f={f} over={<Name f={f} />} />;
};

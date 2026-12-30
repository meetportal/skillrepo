import { FC } from "react";
import { useCurrentFrame } from "remotion";
import { Scene, Sheet, Stamp, letterBox } from "../kits/one-sheet";
import { film, STAMP } from "./film";

const box = letterBox(film.sheet.w, film.sheet.h);

export const StarterOneSheet: FC = () => {
  const f = useCurrentFrame();
  return (
    <Scene film={film} f={f}>
      <Sheet film={film} f={f}>{(s) => <Stamp film={film} s={s} f={f} at={STAMP} x={410} y={box.on[1]} w={600} h={210} rot={-5} />}</Sheet>
    </Scene>
  );
};

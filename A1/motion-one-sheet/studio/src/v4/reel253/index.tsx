import { FC } from "react";
import { useCurrentFrame } from "remotion";
import { Scene, Sheet, Stamper, tap } from "../kits/one-sheet";
import { DAYS, MAIL, MANA, REPLY, SPAM, T, film } from "./film";

export const LalaJiKaKhaata: FC = () => {
  const f = useCurrentFrame();
  const knock = tap(f, T.last, 14);
  return (
    <Scene film={film} f={f}>
      <Sheet film={film} f={f} pose={knock ? { lift: knock } : undefined}>
        {(s) => (
          <>
            <Stamper film={film} s={s} f={f} hits={MANA} w={730} h={284} from={[800, 1300]} />
            <Stamper film={film} s={s} f={f} hits={SPAM} w={380} h={208} from={[800, 1300]} />
            <Stamper film={film} s={s} f={f} hits={DAYS} w={316} h={160} />
            <Stamper film={film} s={s} f={f} hits={REPLY} w={340} h={176} from={[1500, -500]} color={film.look.spot} />
            <Stamper film={film} s={s} f={f} hits={MAIL} w={712} h={196} from={[400, 1200]} />
          </>
        )}
      </Sheet>
    </Scene>
  );
};

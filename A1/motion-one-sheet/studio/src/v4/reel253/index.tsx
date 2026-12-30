import { FC } from "react";
import { useCurrentFrame } from "remotion";
import { Scene, Sheet, Stamper, tap } from "../kits/one-sheet";
import { DAYS, MAIL, MANA, REPLY, SPAM, T, film } from "./film";

export const LalaJiKaKhaata: FC = () => {
  const f = useCurrentFrame();
  const knock = tap(f, T.knock, 34) + tap(f, T.knock + 10, 34) + tap(f, T.last, 30);
  return (
    <Scene film={film} f={f}>
      <Sheet film={film} f={f} pose={knock ? { lift: knock } : undefined}>
        {(s) => (
          <>
            <Stamper film={film} s={s} f={f} hits={MANA} w={408} h={200} from={[500, 900]} />
            <Stamper film={film} s={s} f={f} hits={SPAM} w={340} h={176} from={[600, 1100]} />
            <Stamper film={film} s={s} f={f} hits={DAYS} w={316} h={160} />
            <Stamper film={film} s={s} f={f} hits={REPLY} w={340} h={176} from={[900, -300]} color={film.look.spot} />
            <Stamper film={film} s={s} f={f} hits={MAIL} w={712} h={138} from={[400, 1200]} />
          </>
        )}
      </Sheet>
    </Scene>
  );
};

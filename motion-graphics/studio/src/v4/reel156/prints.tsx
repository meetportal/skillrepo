import { AbsoluteFill, Composition, continueRender, delayRender, registerRoot, useCurrentFrame } from "remotion";
import { fontsReady } from "../../lib/fonts";
import { Preload } from "../kits/comic-book-pro";
import { BackAd, BackPrint, Cover, PageOne, PageThree, PageTwo } from "./pages";
import { AD, BASE, FINAL, TWIST } from "./timing";

const Prints: React.FC = () => {
  const f = useCurrentFrame();
  const items = [
    <Cover f={TWIST.turn} />,
    <BackPrint>
      <Cover f={TWIST.turn} />
    </BackPrint>,
    <PageOne f={BASE.turn} />,
    <BackPrint>
      <PageOne f={BASE.turn} />
    </BackPrint>,
    <PageTwo f={FINAL.turn} />,
    <BackPrint>
      <PageTwo f={FINAL.turn} />
    </BackPrint>,
    <PageThree f={AD.turn} />,
    <BackPrint>
      <PageThree f={AD.turn} />
    </BackPrint>,
    <BackAd f={AD.end} />,
  ];
  return (
    <AbsoluteFill style={{ background: "#F1E6CA" }}>
      <Preload />
      {items[f]}
    </AbsoluteFill>
  );
};

const handle = delayRender("fonts");
fontsReady.then(() => continueRender(handle));

registerRoot(() => <Composition id="Prints156" component={Prints} durationInFrames={9} fps={30} width={1000} height={1540} />);

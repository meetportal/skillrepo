import { Composition, continueRender, delayRender, registerRoot, useCurrentFrame } from "remotion";
import data from "../../../../reels/158-hinglish-lock-screen/events.json";
import { fontsReady } from "../../lib/fonts";
import { PhoneScreen, type Scene } from "../kits/phone-real";

const handle = delayRender("fonts");
fontsReady.then(() => continueRender(handle));

const Screen: React.FC = () => <PhoneScreen f={useCurrentFrame()} scenes={data.screen as Scene[]} wallpaper="phone/lake.jpg" />;

registerRoot(() => <Composition id="PhoneScreen158" component={Screen} durationInFrames={data.end} fps={30} width={1080} height={2340} />);

import { Composition, continueRender, delayRender } from "remotion";
import { fontsReady } from "./lib/fonts";
import { FPS, H, W } from "./lib/brand";
import { OneDomainEnglish, oneDomainDuration } from "./reels/one-domain-english";
import { SpamFolderHinglish, spamFolderDuration } from "./reels/spam-folder-hinglish";
import { Lookbook } from "./v2/lookbook";
import { Proto } from "./v2/proto";
import { SpamFolderV2 } from "./v2/reel01";
import { DURATION as R1V2 } from "./v2/reel01/timing";
import { OneDomainV2 } from "./v2/reel02";
import { DURATION as R2V2 } from "./v2/reel02/timing";

const handle = delayRender("fonts");
fontsReady.then(() => continueRender(handle));

export const Root: React.FC = () => (
  <>
    <Composition id="SpamFolderHinglish" component={SpamFolderHinglish} durationInFrames={spamFolderDuration} fps={FPS} width={W} height={H} />
    <Composition id="OneDomainEnglish" component={OneDomainEnglish} durationInFrames={oneDomainDuration} fps={FPS} width={W} height={H} />
    <Composition id="Proto" component={Proto} durationInFrames={75} fps={FPS} width={W} height={H} defaultProps={{ blur: true }} />
    <Composition id="ProtoSharp" component={Proto} durationInFrames={75} fps={FPS} width={W} height={H} defaultProps={{ blur: false }} />
    <Composition id="Lookbook" component={Lookbook} durationInFrames={1} fps={FPS} width={W} height={H} />
    <Composition id="SpamFolderV2" component={SpamFolderV2} durationInFrames={R1V2} fps={FPS} width={W} height={H} />
    <Composition id="OneDomainV2" component={OneDomainV2} durationInFrames={R2V2} fps={FPS} width={W} height={H} />
  </>
);

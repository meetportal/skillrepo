import { Composition, continueRender, delayRender, registerRoot } from "remotion";
import { fontsReady } from "../../lib/fonts";
import { TexturePreload, useBroadsheetReady } from "../kits/broadsheet-pro";
import { FrontPage, PageTwo } from "./index";

const Print: React.FC<{ page: "front" | "two" }> = ({ page }) => {
  const ready = useBroadsheetReady();
  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
      <TexturePreload />
      {ready ? page === "front" ? <FrontPage /> : <PageTwo /> : null}
    </div>
  );
};

const fontHandle = delayRender("fonts");
fontsReady.then(() => continueRender(fontHandle));

registerRoot(() => (
  <>
    <Composition id="PrintFront" component={Print} defaultProps={{ page: "front" as const }} durationInFrames={1} fps={30} width={1200} height={2600} />
    <Composition id="PrintTwo" component={Print} defaultProps={{ page: "two" as const }} durationInFrames={1} fps={30} width={1200} height={2600} />
  </>
));

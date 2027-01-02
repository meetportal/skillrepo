import { registerRoot } from "remotion";
import { single } from "../../single";
import { GiveAndTakeGallery } from "./gallery-film";

registerRoot(single("GiveAndTakeGallery", GiveAndTakeGallery as never, 60));

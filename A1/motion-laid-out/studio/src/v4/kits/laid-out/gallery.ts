import { registerRoot } from "remotion";
import { single } from "../../single";
import { Gallery } from "./gallery-sheet";

registerRoot(single("LaidOutGallery", Gallery as never, 3));

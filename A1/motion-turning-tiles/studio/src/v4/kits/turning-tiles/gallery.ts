import { registerRoot } from "remotion";
import { single } from "../../single";
import { Gallery } from "./gallery-sheet";

registerRoot(single("TilesGallery", Gallery as never, 300));

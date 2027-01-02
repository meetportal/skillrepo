import { registerRoot } from "remotion";
import { single } from "../../single";
import { Gallery } from "./gallery-sheet";

registerRoot(single("PlainSignsGallery", Gallery as never, 30));

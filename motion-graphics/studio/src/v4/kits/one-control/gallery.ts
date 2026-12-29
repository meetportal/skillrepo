import { registerRoot } from "remotion";
import { single } from "../../single";
import { Gallery } from "./gallery-sheet";

/** Every part of the kit on one sheet, at work: see the first command of the skill. */
registerRoot(single("OneControlGallery", Gallery as never, 150));

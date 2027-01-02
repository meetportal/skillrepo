import { registerRoot } from "remotion";
import { single } from "../../single";
import { Gallery } from "./gallery-sheet";

registerRoot(single("EchoTypeGallery", Gallery as never, 90));

import { registerRoot } from "remotion";
import { single } from "../../single";
import { PlainListGallery } from "./gallery-sheet";

registerRoot(single("PlainListGallery", PlainListGallery as never, 120));

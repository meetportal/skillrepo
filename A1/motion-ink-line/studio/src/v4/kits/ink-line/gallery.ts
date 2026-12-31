import { registerRoot } from "remotion";
import { single } from "../../single";
import { gallery, InkLineGallery } from "./gallery-sheet";

registerRoot(single("InkLineGallery", InkLineGallery as never, gallery.frames));

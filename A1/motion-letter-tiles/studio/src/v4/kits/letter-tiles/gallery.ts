import { registerRoot } from "remotion";
import { single } from "../../single";
import { gallery, LetterTilesGallery } from "./gallery-sheet";

registerRoot(single("LetterTilesGallery", LetterTilesGallery as never, gallery.frames));

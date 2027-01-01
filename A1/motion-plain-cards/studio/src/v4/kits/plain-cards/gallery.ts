import { registerRoot } from "remotion";
import { single } from "../../single";
import { Gallery, gallery } from "./gallery-sheet";

registerRoot(single("PlainCardsGallery", Gallery as never, gallery.frames));

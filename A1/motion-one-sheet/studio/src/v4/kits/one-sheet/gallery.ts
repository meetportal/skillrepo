import { registerRoot } from "remotion";
import { single } from "../../single";
import { OneSheetGallery } from "./gallery-sheet";

registerRoot(single("OneSheetGallery", OneSheetGallery as never, 120));

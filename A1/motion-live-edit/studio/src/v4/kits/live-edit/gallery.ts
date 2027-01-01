import { registerRoot } from "remotion";
import { single } from "../../single";
import { LiveEditGallery } from "./gallery-sheet";

registerRoot(single("LiveEditGallery", LiveEditGallery as never, 200));

import { registerRoot } from "remotion";
import { single } from "../../single";
import { Gallery } from "./gallery-film";

registerRoot(single("InkGallery", Gallery, 60));

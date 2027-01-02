import { registerRoot } from "remotion";
import { single } from "../../../single";
import { WaterLineGallery } from ".";
import { film } from "./film";

registerRoot(single("WaterLineGallery", WaterLineGallery as never, film.frames));

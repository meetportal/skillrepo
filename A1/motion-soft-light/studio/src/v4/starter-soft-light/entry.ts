import { registerRoot } from "remotion";
import { single } from "../single";
import { StarterSoftLight } from ".";
import { film } from "./film";

registerRoot(single("StarterSoftLight", StarterSoftLight as never, film.frames));

import { registerRoot } from "remotion";
import { single } from "../single";
import { SoftLightTwo } from ".";
import { film } from "./film";

registerRoot(single("SoftLightTwo", SoftLightTwo as never, film.frames));

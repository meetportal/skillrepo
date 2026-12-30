import { registerRoot } from "remotion";
import { single } from "../single";
import { SoftLightOne } from ".";
import { film } from "./film";

registerRoot(single("SoftLightOne", SoftLightOne as never, film.frames));

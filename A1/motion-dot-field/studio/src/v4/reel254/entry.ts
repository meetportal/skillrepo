import { registerRoot } from "remotion";
import { single } from "../single";
import { DawnDotField } from ".";
import { film } from "./film";

registerRoot(single("DawnDotField", DawnDotField as never, film.frames));

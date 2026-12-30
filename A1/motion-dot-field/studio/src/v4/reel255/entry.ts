import { registerRoot } from "remotion";
import { single } from "../single";
import { YatriDotField } from ".";
import { film } from "./film";

registerRoot(single("YatriDotField", YatriDotField as never, film.frames));

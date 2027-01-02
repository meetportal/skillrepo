import { registerRoot } from "remotion";
import { single } from "../single";
import { YouChose } from ".";
import { film } from "./film";

registerRoot(single("YouChose", YouChose as never, film.frames));

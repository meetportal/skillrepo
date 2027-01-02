import { registerRoot } from "remotion";
import { single } from "../single";
import { CloseType310 } from ".";
import { film } from "./film";

registerRoot(single("CloseType310", CloseType310 as never, film.frames));

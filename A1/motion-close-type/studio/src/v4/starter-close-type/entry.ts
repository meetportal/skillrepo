import { registerRoot } from "remotion";
import { single } from "../single";
import { CloseTypeStarter } from ".";
import { film } from "./film";

registerRoot(single("CloseTypeStarter", CloseTypeStarter as never, film.frames));

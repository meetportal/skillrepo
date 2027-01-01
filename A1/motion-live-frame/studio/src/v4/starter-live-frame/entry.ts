import { registerRoot } from "remotion";
import { single } from "../single";
import { LiveFrameStarter } from ".";
import { film } from "./film";

registerRoot(single("LiveFrameStarter", LiveFrameStarter as never, film.frames));

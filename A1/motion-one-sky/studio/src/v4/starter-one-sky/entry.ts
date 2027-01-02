import { registerRoot } from "remotion";
import { single } from "../single";
import { OneSkyStarter } from ".";
import { film } from "./film";

registerRoot(single("OneSkyStarter", OneSkyStarter as never, film.frames));

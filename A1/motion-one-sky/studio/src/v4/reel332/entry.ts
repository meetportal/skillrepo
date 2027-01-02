import { registerRoot } from "remotion";
import { single } from "../single";
import { OneSkyOne } from ".";
import { film } from "./film";

registerRoot(single("OneSkyOne", OneSkyOne as never, film.frames));

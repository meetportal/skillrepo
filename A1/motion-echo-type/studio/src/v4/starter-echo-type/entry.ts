import { registerRoot } from "remotion";
import { single } from "../single";
import { StarterEchoType } from ".";
import { film } from "./film";

registerRoot(single("StarterEchoType", StarterEchoType as never, film.frames));

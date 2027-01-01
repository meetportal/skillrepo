import { registerRoot } from "remotion";
import { single } from "../single";
import { StarterVoiceLine } from ".";
import { film } from "./film";

registerRoot(single("StarterVoiceLine", StarterVoiceLine as never, film.frames));

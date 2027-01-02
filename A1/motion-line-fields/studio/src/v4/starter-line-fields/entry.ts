import { registerRoot } from "remotion";
import { single } from "../single";
import { StarterLineFields } from ".";
import { film } from "./film";

registerRoot(single("StarterLineFields", StarterLineFields as never, film.frames));

import { registerRoot } from "remotion";
import { single } from "../single";
import { StarterCreditRoll } from ".";
import { film } from "./film";

registerRoot(single("StarterCreditRoll", StarterCreditRoll as never, film.frames));

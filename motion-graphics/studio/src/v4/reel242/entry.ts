import { registerRoot } from "remotion";
import { single } from "../single";
import { Film } from ".";
import { FRAMES } from "./timing";

registerRoot(single("LivingTypeGym", Film as never, FRAMES));

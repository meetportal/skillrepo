import { registerRoot } from "remotion";
import { single } from "../single";
import { Film } from ".";
import { FRAMES } from "./timing";

registerRoot(single("LivingTypeWaiting", Film as never, FRAMES));

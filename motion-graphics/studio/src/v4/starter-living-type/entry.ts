import { registerRoot } from "remotion";
import { single } from "../single";
import { Starter } from ".";

registerRoot(single("StarterLivingType", Starter as never, 330));

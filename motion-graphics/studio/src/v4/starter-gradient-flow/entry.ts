import { registerRoot } from "remotion";
import { single } from "../single";
import { Starter } from ".";

registerRoot(single("StarterGradientFlow", Starter as never, 150));

import { registerRoot } from "remotion";
import { single } from "../single";
import { Recipe } from ".";
import { DURATION } from "./timing";

registerRoot(single("Recipe", Recipe as never, DURATION));

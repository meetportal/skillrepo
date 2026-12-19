import { registerRoot } from "remotion";
import { single } from "../single";
import { Newsprint } from ".";
import { DURATION } from "./timing";

registerRoot(single("Newsprint", Newsprint as never, DURATION));

import { registerRoot } from "remotion";
import { single } from "../single";
import { Poster } from ".";
import { DURATION } from "./timing";

registerRoot(single("Poster", Poster as never, DURATION));

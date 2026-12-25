import { registerRoot } from "remotion";
import { single } from "../single";
import { Closer } from ".";
import { DURATION } from "./timing";

registerRoot(single("Closer", Closer as never, DURATION));

import { registerRoot } from "remotion";
import { single } from "../single";
import { SwissGrid } from ".";
import { DURATION } from "./timing";

registerRoot(single("SwissGrid", SwissGrid as never, DURATION));

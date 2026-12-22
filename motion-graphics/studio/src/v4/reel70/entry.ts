import { registerRoot } from "remotion";
import { single } from "../single";
import { RedPen } from ".";
import { DURATION } from "./timing";

registerRoot(single("RedPen", RedPen as never, DURATION));

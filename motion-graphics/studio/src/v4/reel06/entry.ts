import { registerRoot } from "remotion";
import { single } from "../single";
import { Blueprint } from ".";
import { DURATION } from "./timing";

registerRoot(single("Blueprint", Blueprint as never, DURATION));

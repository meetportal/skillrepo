import { registerRoot } from "remotion";
import { single } from "../single";
import { Terminal } from ".";
import { DURATION } from "./timing";

registerRoot(single("Terminal", Terminal as never, DURATION));

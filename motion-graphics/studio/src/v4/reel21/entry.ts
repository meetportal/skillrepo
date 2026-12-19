import { registerRoot } from "remotion";
import { single } from "../single";
import { WarmupDesk } from ".";
import { DURATION } from "./timing";

registerRoot(single("WarmupDesk", WarmupDesk as never, DURATION));

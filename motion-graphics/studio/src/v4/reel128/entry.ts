import { registerRoot } from "remotion";
import { single } from "../single";
import { PehliBall } from ".";
import { DURATION } from "./timing";

registerRoot(single("PehliBall", PehliBall as never, DURATION));

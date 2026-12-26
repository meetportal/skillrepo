import { registerRoot } from "remotion";
import { single } from "../single";
import { PipKiKahani } from ".";
import { DURATION } from "./timing";

registerRoot(single("PipKiKahani", PipKiKahani as never, DURATION));

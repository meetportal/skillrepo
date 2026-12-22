import { registerRoot } from "remotion";
import { single } from "../single";
import { ZineSpread } from ".";
import { DURATION } from "./timing";

registerRoot(single("ZineSpread", ZineSpread as never, DURATION));

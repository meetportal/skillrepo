import { registerRoot } from "remotion";
import { single } from "../single";
import { Breaking } from ".";
import { DURATION } from "./timing";

registerRoot(single("Breaking", Breaking as never, DURATION));

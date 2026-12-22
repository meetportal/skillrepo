import { registerRoot } from "remotion";
import { single } from "../single";
import { XrayScanner } from ".";
import { DURATION } from "./timing";

registerRoot(single("XrayScanner", XrayScanner as never, DURATION));

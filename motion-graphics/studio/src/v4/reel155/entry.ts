import { registerRoot } from "remotion";
import { single } from "../single";
import { KatiPatang } from ".";
import { DURATION } from "./timing";

registerRoot(single("KatiPatang", KatiPatang as never, DURATION));

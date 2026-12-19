import { registerRoot } from "remotion";
import { single } from "../single";
import { NeonSign } from ".";
import { DURATION } from "./timing";

registerRoot(single("NeonSign", NeonSign as never, DURATION));

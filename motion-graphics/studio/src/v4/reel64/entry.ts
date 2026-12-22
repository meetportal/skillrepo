import { registerRoot } from "remotion";
import { single } from "../single";
import { CollageShow } from ".";
import { DURATION } from "./timing";

registerRoot(single("CollageShow", CollageShow as never, DURATION));

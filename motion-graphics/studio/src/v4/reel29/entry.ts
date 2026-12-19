import { registerRoot } from "remotion";
import { single } from "../single";
import { Replicate } from ".";
import { DURATION } from "./timing";

registerRoot(single("Replicate", Replicate as never, DURATION));

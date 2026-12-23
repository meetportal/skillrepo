import { registerRoot } from "remotion";
import { single } from "../single";
import { OpenDetails } from ".";
import { DURATION } from "./timing";

registerRoot(single("OpenDetails", OpenDetails as never, DURATION));

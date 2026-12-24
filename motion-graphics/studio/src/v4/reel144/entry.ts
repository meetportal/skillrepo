import { registerRoot } from "remotion";
import { single } from "../single";
import { StillLoading } from ".";
import { DURATION } from "./timing";

registerRoot(single("StillLoading", StillLoading as never, DURATION));

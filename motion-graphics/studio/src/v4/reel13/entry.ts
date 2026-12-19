import { registerRoot } from "remotion";
import { single } from "../single";
import { MarkerBoard } from ".";
import { DURATION } from "./timing";

registerRoot(single("MarkerBoard", MarkerBoard as never, DURATION));

import { registerRoot } from "remotion";
import { single } from "../single";
import { Gatekeeper } from ".";
import { DURATION } from "./timing";

registerRoot(single("Gatekeeper", Gatekeeper as never, DURATION));

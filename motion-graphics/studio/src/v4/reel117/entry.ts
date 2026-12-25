import { registerRoot } from "remotion";
import { single } from "../single";
import { Reputation } from ".";
import { DURATION } from "./timing";

registerRoot(single("Reputation", Reputation as never, DURATION));

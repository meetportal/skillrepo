import { registerRoot } from "remotion";
import { single } from "../single";
import { TheHerd } from ".";
import { DURATION } from "./timing";

registerRoot(single("TheHerd", TheHerd as never, DURATION));

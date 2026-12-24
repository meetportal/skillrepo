import { registerRoot } from "remotion";
import { single } from "../single";
import { RareCard } from ".";
import { DURATION } from "./timing";

registerRoot(single("RareCard", RareCard as never, DURATION));

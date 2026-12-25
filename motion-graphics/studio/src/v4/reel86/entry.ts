import { registerRoot } from "remotion";
import { single } from "../single";
import { HonestRankings } from ".";
import { DURATION } from "./timing";

registerRoot(single("HonestRankings", HonestRankings as never, DURATION));

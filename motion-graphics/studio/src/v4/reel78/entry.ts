import { registerRoot } from "remotion";
import { single } from "../single";
import { TheRoad } from ".";
import { DURATION } from "./timing";

registerRoot(single("TheRoad", TheRoad as never, DURATION));

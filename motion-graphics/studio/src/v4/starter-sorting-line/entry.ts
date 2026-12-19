import { registerRoot } from "remotion";
import { single } from "../single";
import { SortingLine } from ".";
import { DURATION } from "./timing";

registerRoot(single("SortingLine", SortingLine as never, DURATION));

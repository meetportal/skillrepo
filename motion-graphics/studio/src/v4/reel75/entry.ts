import { registerRoot } from "remotion";
import { single } from "../single";
import { ColdCase } from ".";
import { DURATION } from "./timing";

registerRoot(single("ColdCase", ColdCase as never, DURATION));

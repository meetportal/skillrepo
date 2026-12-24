import { registerRoot } from "remotion";
import { single } from "../single";
import { ColdExpress } from ".";
import { DURATION } from "./timing";

registerRoot(single("ColdExpress", ColdExpress as never, DURATION));

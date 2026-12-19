import { registerRoot } from "remotion";
import { single } from "../single";
import { VersusSplit } from ".";
import { DURATION } from "./timing";

registerRoot(single("VersusSplit", VersusSplit as never, DURATION));

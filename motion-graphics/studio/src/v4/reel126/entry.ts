import { registerRoot } from "remotion";
import { single } from "../single";
import { SaanpSeedhi } from ".";
import { DURATION } from "./timing";

registerRoot(single("SaanpSeedhi", SaanpSeedhi as never, DURATION));

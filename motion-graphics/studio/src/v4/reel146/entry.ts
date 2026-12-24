import { registerRoot } from "remotion";
import { single } from "../single";
import { Udhaar } from ".";
import { DURATION } from "./timing";

registerRoot(single("Udhaar", Udhaar as never, DURATION));

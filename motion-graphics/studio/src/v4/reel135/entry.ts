import { registerRoot } from "remotion";
import { single } from "../single";
import { VendingJam } from ".";
import { DURATION } from "./timing";

registerRoot(single("VendingJam", VendingJam as never, DURATION));

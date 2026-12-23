import { registerRoot } from "remotion";
import { single } from "../single";
import { RawPrint } from ".";
import { DURATION } from "./timing";

registerRoot(single("RawPrint", RawPrint as never, DURATION));

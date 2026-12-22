import { registerRoot } from "remotion";
import { single } from "../single";
import { FableBook } from ".";
import { DURATION } from "./timing";

registerRoot(single("FableBook", FableBook as never, DURATION));

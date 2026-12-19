import { registerRoot } from "remotion";
import { single } from "../single";
import { PaperDesk } from ".";
import { DURATION } from "./timing";

registerRoot(single("PaperDesk", PaperDesk as never, DURATION));

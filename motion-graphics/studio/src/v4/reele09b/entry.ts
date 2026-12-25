import { registerRoot } from "remotion";
import { single } from "../single";
import { ReplyMyth } from ".";
import { DURATION } from "./timing";

registerRoot(single("ReplyMyth", ReplyMyth as never, DURATION));

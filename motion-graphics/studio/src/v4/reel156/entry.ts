import { registerRoot } from "remotion";
import { single } from "../single";
import { IssueOne } from ".";
import { DURATION } from "./timing";

registerRoot(single("IssueOne", IssueOne as never, DURATION));

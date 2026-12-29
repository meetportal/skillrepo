import { registerRoot } from "remotion";
import { single } from "../single";
import { KnockKnock } from ".";
import { DURATION } from "./timing";

registerRoot(single("KnockKnock", KnockKnock as never, DURATION));

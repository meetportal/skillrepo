import { registerRoot } from "remotion";
import { single } from "../single";
import { FollowTheCup } from ".";
import { DURATION } from "./timing";

registerRoot(single("FollowTheCup", FollowTheCup as never, DURATION));

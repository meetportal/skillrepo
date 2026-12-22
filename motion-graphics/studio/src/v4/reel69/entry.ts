import { registerRoot } from "remotion";
import { single } from "../single";
import { SameDayTwice } from ".";
import { DURATION } from "./timing";

registerRoot(single("SameDayTwice", SameDayTwice as never, DURATION));

import { registerRoot } from "remotion";
import { single } from "../single";
import { FirstDayGym } from ".";
import { DURATION } from "./timing";

registerRoot(single("FirstDayGym", FirstDayGym as never, DURATION));

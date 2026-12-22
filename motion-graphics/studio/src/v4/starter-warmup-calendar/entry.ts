import { registerRoot } from "remotion";
import { single } from "../single";
import { WarmupCalendar } from ".";
import { DURATION } from "./timing";

registerRoot(single("WarmupCalendar", WarmupCalendar as never, DURATION));

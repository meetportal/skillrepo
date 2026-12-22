import { registerRoot } from "remotion";
import { single } from "../single";
import { FilterSpeaks } from ".";
import { DURATION } from "./timing";

registerRoot(single("FilterSpeaks", FilterSpeaks as never, DURATION));

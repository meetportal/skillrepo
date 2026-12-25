import { registerRoot } from "remotion";
import { single } from "../single";
import { SearchTheFix } from ".";
import { DURATION } from "./timing";

registerRoot(single("SearchTheFix", SearchTheFix as never, DURATION));

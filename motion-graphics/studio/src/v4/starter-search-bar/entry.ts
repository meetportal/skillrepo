import { registerRoot } from "remotion";
import { single } from "../single";
import { SearchBar } from ".";
import { DURATION } from "./timing";

registerRoot(single("SearchBar", SearchBar as never, DURATION));

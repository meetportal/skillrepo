import { registerRoot } from "remotion";
import { single } from "../single";
import { ComicPage } from ".";
import { DURATION } from "./timing";

registerRoot(single("ComicPage", ComicPage as never, DURATION));

import { registerRoot } from "remotion";
import { single } from "../single";
import { DesktopFix } from ".";
import { DURATION } from "./timing";

registerRoot(single("DesktopFix", DesktopFix as never, DURATION));

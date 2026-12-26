import { registerRoot } from "remotion";
import { single } from "../single";
import { SamKaDesk } from ".";
import { DURATION } from "./timing";

registerRoot(single("SamKaDesk", SamKaDesk as never, DURATION));

import { registerRoot } from "remotion";
import { single } from "../single";
import { KismatKaKhel } from ".";
import { DURATION } from "./timing";

registerRoot(single("KismatKaKhel", KismatKaKhel as never, DURATION));

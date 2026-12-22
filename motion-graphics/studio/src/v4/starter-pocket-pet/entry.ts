import { registerRoot } from "remotion";
import { single } from "../single";
import { PocketPet } from ".";
import { DURATION } from "./timing";

registerRoot(single("PocketPet", PocketPet as never, DURATION));

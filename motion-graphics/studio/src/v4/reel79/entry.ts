import { registerRoot } from "remotion";
import { single } from "../single";
import { DomainPet } from ".";
import { DURATION } from "./timing";

registerRoot(single("DomainPet", DomainPet as never, DURATION));

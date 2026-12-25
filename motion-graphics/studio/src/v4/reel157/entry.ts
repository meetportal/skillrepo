import { registerRoot } from "remotion";
import { single } from "../single";
import { MailFactory } from ".";
import { DURATION } from "./timing";

registerRoot(single("MailFactory", MailFactory as never, DURATION));

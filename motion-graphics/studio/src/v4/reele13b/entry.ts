import { registerRoot } from "remotion";
import { single } from "../single";
import { MarkerBoardInvoice } from ".";
import { DURATION } from "./timing";

registerRoot(single("MarkerBoardInvoice", MarkerBoardInvoice as never, DURATION));

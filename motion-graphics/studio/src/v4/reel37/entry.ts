import { registerRoot } from "remotion";
import { single } from "../single";
import { ReceiptPrinter } from ".";
import { DURATION } from "./timing";

registerRoot(single("ReceiptPrinter", ReceiptPrinter as never, DURATION));

import { registerRoot } from "remotion";
import { single } from "../single";
import { StockTicker } from ".";
import { DURATION } from "./timing";

registerRoot(single("StockTicker", StockTicker as never, DURATION));

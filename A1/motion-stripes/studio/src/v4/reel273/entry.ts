import { registerRoot } from "remotion";
import { single } from "../single";
import { StripesBelt } from ".";
import { film } from "./film";

registerRoot(single("StripesBelt", StripesBelt as never, film.frames));

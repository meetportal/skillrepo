import { registerRoot } from "remotion";
import { single } from "../single";
import { CreditRollOrder } from ".";
import { film } from "./film";

registerRoot(single("CreditRollOrder", CreditRollOrder as never, film.frames));

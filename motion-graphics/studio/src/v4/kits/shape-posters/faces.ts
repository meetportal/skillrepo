import { addFace } from "../gradient-flow/type";
import bricolage from "./bricolage.json";
import host from "./host.json";
import schibsted from "./schibsted.json";

/** schibsted 400 to 900, host 300 to 800, bricolage 300 to 800 and width 75 to 100. All open licence, files in public/fonts/posters-*. */
addFace("schibsted", schibsted);
addFace("host", host);
addFace("bricolage", bricolage);

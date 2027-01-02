import { FC, ReactNode, useEffect, useLayoutEffect, useRef, useState } from "react";
import { AbsoluteFill, cancelRender, continueRender, delayRender, staticFile } from "remotion";
import { Film } from "./film";
import { paint } from "./light";
import { addFont, hasFont } from "./type";

export * from "./ease"; export * from "./film"; export * from "./path"; export * from "./type"; export { paint } from "./light";

export const fontsOf = (film: Film) => [...new Set([film.look.font, ...film.words.map((w) => w.font).filter((v): v is string => !!v)])];
const pending = new Map<string, Promise<void>>();
const load = (file: string) => { if (hasFont(file)) return Promise.resolve(); let p = pending.get(file); if (!p) { p = fetch(staticFile(`fonts/${file}`)).then((r) => { if (!r.ok) throw new Error(`studio/public/fonts/${file} is not there`); return r.arrayBuffer(); }).then((b) => addFont(file, b)); pending.set(file, p); } return p; };
const useFonts = (files: string[]) => {
  const [ok, set] = useState(files.every(hasFont)), [h] = useState(() => (ok ? null : delayRender("fonts")));
  useEffect(() => { if (!ok) Promise.all(files.map(load)).then(() => set(true)).catch(cancelRender); }, []);
  useEffect(() => { if (ok && h !== null) continueRender(h); }, [ok, h]);
  return ok;
};
/** A whole film. only: ids of lines and words to draw. fonts: further files for letters(). Children lie above. */
export const EdgeFilm: FC<{ film: Film; f: number; only?: string[]; fonts?: string[]; children?: ReactNode }> = ({ film, f, only, fonts = [], children }) => {
  const ok = useFonts([...fontsOf(film), ...fonts]), ref = useRef<HTMLCanvasElement>(null), dpr = typeof window === "undefined" ? 1 : window.devicePixelRatio, Q = dpr > 0.5 ? 1 : dpr > 0.25 ? 0.5 : 0.25;
  useLayoutEffect(() => { if (!ok) return; try { paint(ref.current!.getContext("2d")!, film, f, Q, only); } catch (e) { cancelRender(e); } });
  return <AbsoluteFill style={{ background: film.look.ground }}><canvas ref={ref} width={1080 * Q} height={1920 * Q} style={{ position: "absolute", inset: 0, width: 1080, height: 1920 }} />{children}</AbsoluteFill>;
};

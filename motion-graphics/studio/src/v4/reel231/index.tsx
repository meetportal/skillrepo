import React from "react";
import { AbsoluteFill, Composition, useCurrentFrame } from "remotion";
import { Arrive, Arrived, Brand, Card, Fine, Friendlier, From, Joke, Main, Posters, Quiet, Shorter, Warm, Words, Write } from "./cards";
import { END, T } from "./timing";

export const CARDS: [number, Card][] = [[T.wall, Words], [T.pencil, Shorter], [T.friendly, Friendlier], [T.joke, Joke], [T.fine, Fine], [T.arrive, Arrive], [T.back, Posters], [T.from, From], [T.main, Main], [T.quiet, Quiet], [T.warm, Warm], [T.write, Write], [T.again, Arrived], [T.brand, Brand]];

/** The film at any moment, also between frames. */
export const At: React.FC<{ t: number }> = ({ t }) => {
  // a card belongs to the whole frame it starts on
  const C = [...CARDS].reverse().find(([a]) => Math.floor(t) >= a)![1];
  return <AbsoluteFill><svg viewBox="0 0 1080 1920" width={1080} height={1920}><C t={t} /></svg></AbsoluteFill>;
};
const Film: React.FC = () => <At t={useCurrentFrame()} />;
/** Real motion blur: `SUB` moments spread over 0.3 of each frame, averaged by reels/231-english-word-objects/render.sh. */
export const SUB = 8;
const Moments: React.FC = () => { const f = useCurrentFrame(); return <At t={Math.floor(f / SUB) + ((f % SUB) / SUB) * 0.3} />; };

export const Root: React.FC = () => (
  <>
    <Composition id="WordObjectsB" component={Film} durationInFrames={END} fps={30} width={1080} height={1920} />
    <Composition id="WordObjectsBMoments" component={Moments} durationInFrames={END * SUB} fps={30 * SUB} width={1080} height={1920} />
  </>
);

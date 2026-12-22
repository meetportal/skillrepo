import { AbsoluteFill, delayRender, continueRender, useCurrentFrame } from "remotion";
import { useEffect, useState } from "react";
import { fontsReady } from "../../lib/fonts";
import { ArrivalCard, Banner, type BannerState, Halo, ReplyPin, RoadLabel, RoutePanel, TripBar, type TripState } from "../kits/route-pro";
import { Captions, Grain, keys, Vignette } from "../kits/premium";
import { branchSignAt, camAt, World } from "./scenes";
import { DURATION, T, VO_AT, w, WORDS } from "./timing";
import { project } from "./world";

const OPEN: BannerState[] = [
  { at: 0, tone: "red", label: "Watch out", text: "Spam ahead", icon: "warn" },
  { at: T.oneDomain, tone: "ink", label: "You have chosen", text: "one domain", icon: "envelope" },
  { at: T.fullSpeed, tone: "red", label: "One domain", text: "full speed", icon: "speed" },
  { at: T.freeze, tone: "ink", label: "Your route", text: "Hm.", icon: "pause", size: 164 },
  { at: T.arrive, tone: "ink", label: "You have", text: "arrived.", icon: "flag" },
  { at: T.spam, tone: "red", label: "You have arrived at", text: "Spam.", icon: "blocked", size: 164 },
];
const TURN: BannerState[] = [
  { at: T.recalc, tone: "ink", label: "One moment", text: "Recalculating", icon: "spin", size: 134 },
  { at: T.sideRoad, tone: "green", label: "Take the", text: "side road", icon: "turn" },
];
const PACE: BannerState[] = [
  { at: T.hold, tone: "green", label: "Hold a", text: "safe speed", icon: "slow" },
  { at: T.no, tone: "ink", label: "Safe speed?", text: "No...", icon: "hold", size: 164 },
  { at: T.slower, tone: "green", label: "No...", text: "slower.", icon: "slow", size: 150 },
  { at: T.home, tone: "ink", label: "Your main domain is", text: "parked at home", icon: "home", size: 126 },
  { at: T.scratch, tone: "green", label: "willowrig.co", text: "Not a scratch", icon: "check", size: 138 },
];
const DONE: BannerState[] = [{ at: T.arrived, tone: "green", label: "You have", text: "arrived.", icon: "flag" }];

const TRIP: TripState[] = [
  { at: 0, status: "Arriving never", tone: "red", p: 0.12 },
  { at: T.freeze, status: "Doubtful", tone: "ink", p: 0.3 },
  { at: T.arrive, status: "Wrong turn", tone: "red", p: 0.34 },
  { at: T.recalc, status: "New route", tone: "ink", p: 0.16 },
  { at: T.sideRoad, status: "Three side roads", tone: "green", p: 0.24 },
  { at: T.slow, status: "Slow and steady", tone: "green", p: 0.42 },
  { at: T.home, status: "Main domain safe", tone: "green", p: 0.7 },
  { at: T.arrived, status: "Arrived", tone: "green", p: 0.97 },
];

const REPLIES = [
  { name: "Maya Chen", text: "Sure, Thursday works?", color: "#C8553D" },
  { name: "Daniel Okafor", text: "Interested, send details", color: "#2F63C9" },
  { name: "Priya Nair", text: "Can we talk next week?", color: "#7A4FB0" },
];
const ROADS = ["trywillowrig.com", "getwillowrig.io", "willowrig.email"];

const QUIET: [number, number][] = [
  [T.oneDomain, T.freeze],
  [T.arrive - 4, w(20) - 2],
  [T.recalc - 4, T.domains],
  [T.slow - 4, T.slow],
  [T.hold - 4, T.credit],
  [T.route, DURATION],
];

export const speed = (f: number) =>
  f < T.home - 200
    ? keys(f, [[T.fullSpeed - 4, 0.3], [T.fullSpeed + 13, 0.96], [T.freeze, 0.97]]) + (f > T.fullSpeed + 12 ? Math.sin(f * 2.1) * 0.012 : 0)
    : keys(f, [[T.hold, 0.6], [T.safe + 16, 0.31], [T.slower, 0.31], [T.slower + 26, 0.1]]) + Math.sin(f * 0.5) * 0.006;

export const RouteJudge: React.FC = () => {
  const f = useCurrentFrame();
  const [ready, setReady] = useState(false);
  const [handle] = useState(() => delayRender("route fonts"));
  useEffect(() => {
    fontsReady.then(() => setReady(true));
  }, []);
  useEffect(() => {
    if (ready) continueRender(handle);
  }, [ready, handle]);
  if (!ready) return null;
  const quiet = QUIET.some(([a, b]) => f >= a && f < b);
  return (
    <AbsoluteFill style={{ background: "#0A1022", overflow: "hidden" }}>
      <World f={f} />
      <Vignette strength={0.34} color="3,5,16" />
      <Grain f={f} opacity={0.13} />
      <Halo f={f} at={T.fullSpeed} outAt={T.freeze} value={speed(f)} />
      <Halo f={f} at={T.hold} outAt={T.home} value={speed(f)} cx={436} cy={1020} r={312} bare />
      {f >= T.sideRoad && f < T.slow
        ? ROADS.map((d, i) => {
            const [x, y] = project(camAt(f), branchSignAt(i, f));
            return <RoadLabel key={d} f={f} at={T.branches[i]!} x={x + 96} y={y - 34} text={d} />;
          })
        : null}
      <TripBar f={f} states={TRIP} outAt={T.route} />
      <Banner f={f} states={OPEN} inAt={0} outAt={T.invoices} />
      <Banner f={f} states={TURN} inAt={T.recalc} outAt={T.domains} />
      <RoutePanel f={f} at={T.slow} warmAt={w(34)} healthyAt={T.warm - 4} outAt={T.hold} />
      <Banner f={f} states={PACE} inAt={T.hold} outAt={T.arrived} />
      <Banner f={f} states={DONE} inAt={T.arrived} outAt={T.inbox} />
      {REPLIES.map((r, i) => (
        <ReplyPin key={r.name} f={f} at={T.replies[i]!} outAt={T.route + 3} y={560 + i * 206} reply={r} i={i} />
      ))}
      <ArrivalCard f={f} t={{ at: T.route, brand: T.brand, start: T.start, url: T.url, offer: T.offer, press: T.press }} />
      {quiet ? null : <Captions f={f} words={WORDS} voAt={VO_AT} y={1228} size={62} max={5} color="#FFFFFF" dim="rgba(255,255,255,0.5)" panel="#10131F" />}
    </AbsoluteFill>
  );
};

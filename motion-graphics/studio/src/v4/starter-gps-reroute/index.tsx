import { AbsoluteFill, Sequence, useCurrentFrame } from "remotion";
import { inOut, lin } from "../craft";
import { atDist, CALC, CityMap, DestPin, drive, ease, GO, GroundRing, Hazard, headingAt, Horizon, JAM, ManeuverBanner, NavCamera, Pt, Puck, ROUTE, RouteLine, SpeedChip, SpeedLines, TripSheet, Upright, WARN } from "../kits/gps-reroute";
import { EndCard } from "../reel09/endcard";
import { END_AT, S_CALC, t } from "./timing";

const W = 5000;
const H = 8200;
const INBOX: Pt = [2000, 1500];
const ROUTE_A: Pt[] = [[2000, 7000], INBOX];
const STOP = 2440;
const ROUTE_B: Pt[] = [[2000, 4560], [2000, 4500], [3000, 4500], [3000, 3500], [2000, 3500], INBOX];
const ROADS = [
  { pts: [[2000, 7800], [2000, 4500]] as Pt[], name: "One Domain Rd", w: 96 },
  { pts: [[2000, 4500], [2000, 3500]] as Pt[], w: 96 },
  { pts: [[2000, 3500], [2000, 900]] as Pt[], name: "Inbox Ave", w: 96 },
  { pts: [[1000, 4500], [3800, 4500]] as Pt[], name: "Separate Domains", w: 90 },
  { pts: [[3000, 5200], [3000, 3000]] as Pt[], name: "Warm-up Way", w: 90 },
  { pts: [[1000, 3500], [3800, 3500]] as Pt[], name: "Safe Limits Rd", w: 90 },
];

export const GpsReroute: React.FC = () => {
  const f = useCurrentFrame();
  const startB = t(13) + 8;
  const arriveAt = t(28) + 4;
  const onB = f >= startB;
  const dA = drive(f, [[0, 0], [t(7), 700], [t(9), 1900], [t(11), 2300], [S_CALC, STOP]]);
  const dB = drive(f, [[startB, 0], [t(16), 1060], [t(20) + 4, 2060], [t(22) - 4, 3060], [arriveAt, 5060]]);
  const route = onB ? ROUTE_B : ROUTE_A;
  const d = onB ? dB : dA;
  const [x, y] = atDist(route, d);
  const head = headingAt(route, d);
  const over = ease(f, [[S_CALC, 0], [S_CALC + 22, 1], [t(13) + 2, 1], [t(13) + 26, 0]]);
  const spin = (360 * inOut(lin(f, t(12), t(12) + 40))) % 360;
  const orbit = ease(f, [[t(26), 0], [END_AT, -28]]);
  const zoomF = ease(f, [[0, 1.08], [t(5), 1], [t(7), 1], [t(8), 0.86], [t(9) + 10, 1], [t(26), 1], [arriveAt + 10, 0.86]]);
  const tiltF = ease(f, [[0, 56], [t(8), 60], [t(9) + 10, 56], [t(26), 56], [arriveAt + 10, 50]]);
  const mix = (a: number, b: number) => a + (b - a) * over;
  const lanes = lin(f, t(15), t(15) + 14);
  return (
    <AbsoluteFill style={{ background: "#0D1323", overflow: "hidden" }}>
      <NavCamera cx={mix(x, 2450)} cy={mix(y, 3330)} heading={mix(head + orbit, spin)} tilt={mix(tiltF, 20)} zoom={mix(zoomF, 0.25)} anchorY={mix(1180, 990)}>
        <CityMap w={W} h={H} roads={ROADS} parks={[[3550, 2050, 900, 900], [550, 5550, 900, 400]]} river={[[300, 8200], [700, 6000], [900, 3000], [500, 0]]} />
        <RouteLine pts={ROUTE_A} passed={dA} opacity={1 - lin(f, S_CALC, S_CALC + 20) * 0.85} color={f >= S_CALC ? "#59627C" : ROUTE} />
        <RouteLine pts={ROUTE_A} passed={dA} from={STOP} to={3400} draw={1} color={JAM} glow={JAM} opacity={inOut(lin(f, t(9), t(9) + 16)) * (1 - lin(f, S_CALC, S_CALC + 20) * 0.7)} />
        <RouteLine pts={ROUTE_B} draw={inOut(lin(f, t(12) + 40, t(13) + 14))} passed={dB} lanes={lanes} />
        <Hazard f={f} at={t(9) + 8} x={2000} y={4000} rx={560} ry={330} label="SPAM" />
        {f < arriveAt ? <GroundRing f={f} at={0} x={INBOX[0]} y={INBOX[1]} color="#E9425A" r={300} /> : null}
        <GroundRing f={f} at={arriveAt} x={INBOX[0]} y={INBOX[1]} />
        <Puck x={x} y={y} heading={head} f={f} pulse={over} size={over > 0.5 ? 220 : 120} />
        <Upright x={INBOX[0]} y={INBOX[1]} face={mix(head + orbit, spin)} w={1100} h={700}>
          <DestPin f={f} label="INBOX" arrivedAt={arriveAt} />
        </Upright>
      </NavCamera>
      <Horizon amount={1 - over * 0.8} />
      <SpeedLines f={f} amount={ease(f, [[t(7), 0], [t(8), 1], [t(9), 1], [t(9) + 20, 0]])} />
      <ManeuverBanner
        f={f}
        lanes={f >= t(15) && f < t(18) ? { at: t(15), lit: [0, 1, 2] } : undefined}
        items={[
          { at: -12, tone: GO, icon: "straight", title: "Head to the inbox", sub: "via One Domain Rd" },
          { at: t(7), tone: GO, icon: "straight", title: "Full speed", sub: "One domain, no brakes" },
          { at: t(9), tone: WARN, icon: "alert", title: "Spam ahead", sub: "Warning" },
          { at: t(12), tone: CALC, icon: "spin", title: "Recalculating", sub: "Finding a safer route" },
          { at: t(13), tone: GO, icon: "right", title: "New route", sub: "Turn onto Separate Domains" },
          { at: t(15), tone: GO, icon: "straight", title: "Separate domains", sub: "One lane for each" },
          { at: t(18), tone: GO, icon: "left", title: "Slow warm-up", sub: "Continue on Warm-up Way" },
          { at: t(20), tone: GO, icon: "left", title: "Safe limits", sub: "Turn onto Safe Limits Rd" },
          { at: t(22), tone: GO, icon: "straight", title: "The road is clear", sub: "Inbox straight ahead" },
          { at: t(26), tone: GO, icon: "flag", title: "You have arrived", sub: "Inbox" },
          { at: t(32), tone: "#2870BC", icon: "brand", title: "Mail Infra", sub: "Navigation by Mail Infra" },
        ]}
      />
      <SpeedChip
        f={f}
        y={1366}
        hide={over}
        items={[
          { at: 0, text: "Cruising", tone: ROUTE, level: 0.45 },
          { at: t(7), text: "Full speed", tone: JAM, level: 1 },
          { at: t(9) + 8, text: "Braking", tone: "#F2A93B", level: 0.3 },
          { at: t(12), text: "Stopped", tone: CALC, level: 0 },
          { at: t(15), text: "Steady", tone: GO, level: 0.4 },
          { at: t(18), text: "Slow and steady", tone: GO, level: 0.3 },
          { at: t(20), text: "Within limits", tone: GO, level: 0.5 },
          { at: arriveAt, text: "Arrived", tone: GO, level: 0 },
        ]}
      />
      <TripSheet
        f={f}
        items={[
          { at: -12, title: "Inbox", sub: "via One Domain Rd", status: "Fastest", tone: ROUTE },
          { at: t(9), title: "Inbox", sub: "Spam on your route", status: "Delayed", tone: JAM },
          { at: t(12), title: "Inbox", sub: "Rerouting around spam", status: "Rerouting", tone: CALC },
          { at: t(13), title: "Inbox", sub: "via Separate Domains", status: "Safer", tone: GO },
          { at: t(22), title: "Inbox", sub: "No spam on this route", status: "On time", tone: GO },
          { at: t(26), title: "Inbox", sub: "You have arrived", status: "Arrived", tone: GO },
          { at: t(32), title: "Mail Infra", sub: "Your route to the inbox", status: "Arrived", tone: GO, brand: true },
        ]}
      />
      <Sequence from={END_AT - 8} style={{ zIndex: 500 }}>
        <EndCard reveal="dissolve" top={420} pulseAt={46} origin={[50, 42]} headline={["You have arrived", "at the *inbox.*"]} proof={["Separate domains", "Warm-up", "Safe limits"]} />
      </Sequence>
    </AbsoluteFill>
  );
};

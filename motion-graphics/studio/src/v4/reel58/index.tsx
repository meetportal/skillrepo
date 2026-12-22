import { AbsoluteFill, Sequence, useCurrentFrame } from "remotion";
import { clamp, inOut, lin } from "../craft";
import { Book, bookCam, Castle, Flight, Gate, Hare, Illustration, Landscape, Leaf, Letter, Letterbox, MoralCard, Page, RED, Table, TextPage, Tortoise, turnAngle, WC, words } from "../kits/fable-book";
import { EndCard } from "../reel09/endcard";
import { BOX_AT, BRAND_AT, BURST_AT, END_AT, GATE_AT, HARE_AT, INBOX_AT, LIMITS_AT, MORAL_AT, REACH_AT, SENT_AT, SLAM_AT, SPAM_AT, t, TURN_AT, TURN_LEN, WARM_AT } from "./timing";

const GROUND = 620;
const GATE_X = 740;

const HareScene: React.FC<{ f: number }> = ({ f }) => {
  const run = inOut(lin(f, HARE_AT, BURST_AT));
  const hx = 170 + 200 * run;
  const shut = lin(f, SLAM_AT - 5, SLAM_AT + 1);
  const spam = lin(f, SPAM_AT, SPAM_AT + 10);
  return (
    <Illustration id="hare">
      <Landscape id="hare" />
      <g transform={`translate(${GATE_X} ${GROUND + 30}) scale(1.4) translate(${-GATE_X} ${-GROUND - 30})`}>
        <Gate id="hare" x={GATE_X} y={GROUND + 30} shut={f < GATE_AT ? 0 : shut} spam={spam} />
      </g>
      <Hare id="hare" x={hx} y={GROUND - 70} s={1.5} f={f} running={f >= HARE_AT && f < BURST_AT + 4} shock={f >= SLAM_AT} sack={f < BURST_AT + 4} />
      {f >= BURST_AT + 4 ? <path d={`M ${hx - 200} ${GROUND + 40} Q ${hx - 120} ${GROUND - 40} ${hx - 40} ${GROUND + 40}`} fill={WC.sack} opacity={0.75} /> : null}
      <Flight f={f} at={BURST_AT} from={[hx - 60, GROUND - 260]} to={[GATE_X - 40, GROUND - 230]} count={18} seed="burst" dur={42} fall={220} />
    </Illustration>
  );
};

const TortoiseScene: React.FC<{ f: number }> = ({ f }) => {
  const walk = inOut(lin(f, TURN_AT + TURN_LEN, INBOX_AT));
  const tx = 150 + 420 * walk;
  const sun = inOut(lin(f, WARM_AT, WARM_AT + 50));
  const flags = [LIMITS_AT, t(33), t(34)];
  const open = inOut(lin(f, REACH_AT, REACH_AT + 18));
  const banner = lin(f, INBOX_AT, INBOX_AT + 12);
  return (
    <Illustration id="tort">
      <Landscape id="tort" warm={sun * 0.8} sun={sun} />
      <path d={`M -20 ${GROUND + 70} Q 300 ${GROUND + 10} 560 ${GROUND + 40} T 800 ${GROUND + 10}`} fill="none" stroke={WC.ground} strokeWidth={70} opacity={0.5} strokeLinecap="round" />
      <g transform={`translate(780 ${GROUND + 20}) scale(1.1) translate(-780 ${-GROUND - 20})`}>
        <Castle id="tort" x={780} y={GROUND + 20} open={open} banner={banner} />
      </g>
      {[110, 260, 410].map((x, i) => (
        <Letterbox key={x} id="tort" x={x} y={GROUND - 60} color={WC.box[i] ?? RED} grow={lin(f, BOX_AT + i * 7, BOX_AT + i * 7 + 10)} flag={lin(f, flags[i] ?? 0, (flags[i] ?? 0) + 8)} />
      ))}
      <Tortoise id="tort" x={tx} y={GROUND + 80} s={1.5} f={f} walking={walk > 0 && walk < 1} />
      {f >= TURN_AT + TURN_LEN && f < INBOX_AT ? <Letter x={tx + 6} y={GROUND - 90 - Math.abs(Math.sin(f * 0.15)) * 8} r={-6} s={1.6} /> : null}
    </Illustration>
  );
};

const PageOneText: React.FC<{ f: number }> = ({ f }) => (
  <Page side="bottom" id="p1t">
    <TextPage f={f} from={0} to={SENT_AT - 8} drop="O" dropAt={t(0)} lines={[words("nce upon a time,", [t(0), t(1), t(2), t(3)]), words("a hasty hare", [t(4), t(5), t(6)], [1, 2])]} />
    <TextPage f={f} from={SENT_AT} to={BURST_AT - 8} lines={[words("sent every letter", [t(7), t(8), t(9)]), words("from one domain,", [t(10), t(11), t(12)], [1, 2])]} />
    <TextPage f={f} from={BURST_AT} to={GATE_AT - 8} size={130} lines={[words("all at once.", [t(13), t(14), t(15)], [0, 1, 2])]} />
    <TextPage f={f} from={GATE_AT} lines={[words("The gate", [t(16), t(17)]), words("slammed shut:", [t(18), t(19)]), words("spam.", [t(20)], [0])]} />
  </Page>
);

const PageTwoText: React.FC<{ f: number }> = ({ f }) => (
  <Page side="bottom" id="p2t">
    <TextPage f={f} from={TURN_AT + 10} to={WARM_AT - 8} drop="T" dropAt={TURN_AT + 18} lines={[words("he patient tortoise", [t(21), t(22), t(23)], [1, 2]), words("used separate domains,", [t(24), t(25), t(26)], [1, 2])]} />
    <TextPage f={f} from={WARM_AT} to={REACH_AT - 8} lines={[words("warmed up slowly,", [t(27), t(28), t(29)], [2]), words("kept to safe limits.", [t(31), t(32), t(33), t(34)], [2, 3])]} />
    <TextPage f={f} from={REACH_AT} to={MORAL_AT + 10} size={116} lines={[words("He reached", [t(35), t(36)]), words("the inbox.", [t(37), t(38)], [1])]} />
    <MoralCard f={f} at={MORAL_AT} brandAt={BRAND_AT} />
  </Page>
);

export const FableBook: React.FC = () => {
  const f = useCurrentFrame();
  const angle = turnAngle(f, TURN_AT, TURN_LEN);
  const turned = f >= TURN_AT + TURN_LEN;
  const cam = bookCam(f, [
    { at: 0, s: 1.0, x: 540, y: 960 },
    { at: HARE_AT, s: 1.05, x: 540, y: 900, r: -0.5, dur: 60 },
    { at: GATE_AT - 10, s: 1.06, x: 550, y: 880, r: 0.4, dur: 20 },
    { at: TURN_AT - 14, s: 1.0, x: 540, y: 960, r: 0, dur: 18 },
    { at: WARM_AT - 6, s: 1.05, x: 540, y: 900, r: 0.5, dur: 50 },
    { at: REACH_AT - 4, s: 1.06, x: 550, y: 900, r: -0.4, dur: 30 },
    { at: MORAL_AT - 6, s: 1.04, x: 540, y: 1040, r: 0, dur: 24 },
  ]);
  const slam = f >= SLAM_AT && f < SLAM_AT + 8 ? (1 - (f - SLAM_AT) / 8) * 10 * (f % 2 ? 1 : -1) : 0;
  const lift = clamp(Math.sin((angle * Math.PI) / 180));
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `translateY(${slam}px) ${cam}`, transformOrigin: "0 0" }}>
        <Table />
        <Book
          top={<Page side="top" id="top">{turned ? <TortoiseScene f={f} /> : <HareScene f={f} />}</Page>}
          bottom={turned || angle > 0 ? <PageTwoText f={f} /> : <PageOneText f={f} />}
          leaf={<Leaf angle={angle} front={<PageOneText f={f} />} back={<Page side="top" id="leafback"><TortoiseScene f={f} /></Page>} />}
        />
        <div style={{ position: "absolute", left: 860, top: 1700, width: 34, height: 150 + 40 * lift, background: `linear-gradient(180deg, ${RED}, #7E1E1A)`, clipPath: "polygon(0 0, 100% 0, 100% 100%, 50% 86%, 0 100%)", opacity: 0.95 }} />
      </AbsoluteFill>
      <Sequence from={END_AT - 8}>
        <EndCard reveal="dissolve" top={420} pulseAt={46} origin={[50, 42]} headline={["Patient sending,", "*inbox reached.*"]} proof={["Separate domains", "Slow warm-up", "Safe limits"]} />
      </Sequence>
    </AbsoluteFill>
  );
};

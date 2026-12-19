import { AbsoluteFill, Sequence, useCurrentFrame } from "remotion";
import { Grain } from "../../kinetic/stage";
import { SANS } from "../../lib/brand";
import { expoOut, inOut, jit, lin } from "../craft";
import { BodyText, Desk, Folder, Headline, INK, InkEnvelope, Masthead, NEWS_SERIF, Page, PenCircle, PenMark, Photo, Ribbon, RubberStamp, Spin, pageZoom } from "../kits/news";
import { EndCard } from "../reel09/endcard";
import { END_AT, S_BACK, S_CAUSE, S_FIX, t } from "./timing";

const STRIP = ["COLD EMAIL WORLD", "PRICE: FREE"];

const CAUSES = [
  { text: "One domain for everything.", at: t(9) },
  { text: "No warm-up.", at: t(15) },
  { text: "No limits.", at: t(17) },
];

const FIXES = [
  { text: "Separate domains", at: t(25) },
  { text: "Warmed inboxes", at: t(27) },
  { text: "Safe limits", at: t(30) },
];

const FrontPage: React.FC<{ f: number }> = ({ f }) => {
  const drop = inOut(lin(f, t(5), t(6) + 4));
  return (
    <>
      <Masthead name="The Daily Inbox" strip={["MORNING EDITION", ...STRIP]} />
      <Ribbon f={f} at={t(0)} text="BREAKING NEWS" />
      <Headline f={f} y={336} size={128} lines={[[{ text: "COLD", at: t(2) }, { text: "EMAILS", at: t(3) }], [{ text: "VANISH", at: t(4) }]]} />
      <Photo x={40} y={640} w={540} h={400} caption="Another campaign, gone.">
        <Folder x={140} y={200} w={260} label="SPAM" />
        <InkEnvelope w={150} x={196 + drop * 20} y={-120 + drop * 300} rot={-30 + drop * 40} />
      </Photo>
      <BodyText x={610} y={640} w={350} h={450} seed="front" dropCap="A" />
      <div style={{ position: "absolute", left: 40, right: 40, top: 1130, borderTop: `4px solid ${INK}` }} />
      <div style={{ position: "absolute", left: 100, top: 1156, fontFamily: SANS, fontWeight: 800, fontSize: 44, letterSpacing: "0.16em", color: INK, opacity: expoOut(lin(f, S_CAUSE, S_CAUSE + 10)) }}>THE CAUSE</div>
      {CAUSES.map((c, i) => (
        <div key={c.text} style={{ position: "absolute", left: 184, top: 1236 + i * 84, fontFamily: NEWS_SERIF, fontWeight: 700, fontSize: 54, color: INK, whiteSpace: "nowrap", opacity: expoOut(lin(f, c.at - 2, c.at + 6)), transform: `translateX(${(1 - expoOut(lin(f, c.at - 2, c.at + 8))) * 24}px)` }}>
          {c.text}
        </div>
      ))}
      {CAUSES.map((c, i) => (
        <PenMark key={c.text} f={f} at={c.at + 3} x={100} y={1244 + i * 84} size={56} kind="x" />
      ))}
      <PenCircle f={f} at={t(10)} x={160} y={1222} w={330} h={92} seed="one" />
    </>
  );
};

const LatePage: React.FC<{ f: number }> = ({ f }) => {
  const fly = (i: number) => inOut(lin(f, S_BACK + 2 + i * 4, S_BACK + 20 + i * 4));
  return (
    <>
      <Masthead name="The Daily Inbox" strip={["LATE EDITION", ...STRIP]} />
      <Ribbon f={f} at={S_FIX + 16} text="UPDATE" />
      <Headline f={f} y={336} size={128} lines={[[{ text: "MAIL", at: t(21) }, { text: "INFRA", at: t(22) }], [{ text: "SETS", at: t(23) }, { text: "IT", at: t(23) + 3 }, { text: "UP", at: t(24) }]]} />
      {FIXES.map((c, i) => (
        <div key={c.text}>
          <div style={{ position: "absolute", left: 90, top: 680 + i * 104, width: 64, height: 64, border: `5px solid ${INK}`, opacity: f >= S_FIX + 20 ? 1 : 0 }} />
          <PenMark f={f} at={c.at} x={92} y={672 + i * 104} size={66} kind="check" />
          <div style={{ position: "absolute", left: 190, top: 666 + i * 104, fontFamily: NEWS_SERIF, fontWeight: 700, fontSize: 66, color: INK, whiteSpace: "nowrap", opacity: expoOut(lin(f, c.at - 2, c.at + 6)) }}>{c.text}</div>
        </div>
      ))}
      <Photo x={40} y={1010} w={920} h={360} caption="Back where they belong.">
        <Folder x={350} y={196} w={220} label="INBOX" color="#6E685E" />
        {[0, 1, 2, 3].map((i) => {
          const p = fly(i);
          return p > 0 && p < 1 ? <InkEnvelope key={i} w={120} x={-140 + p * (540 + i * 8)} y={10 + i * 30 + Math.sin(p * Math.PI) * -60 + p * 170} rot={(1 - p) * -25} /> : null;
        })}
      </Photo>
      <RubberStamp f={f} at={t(32)} text="REPLIES ARE BACK" x={500} y={1092} rot={-7} size={64} />
    </>
  );
};

export const Newsprint: React.FC = () => {
  const f = useCurrentFrame();
  const shake = f >= t(32) && f < t(32) + 8 ? (1 - (f - t(32)) / 8) * 10 : 0;
  const cam = pageZoom(f, [
    { at: 0, x: 540, y: 900, s: 1 },
    { at: t(2) - 4, x: 540, y: 820, s: 1.04 },
    { at: S_CAUSE, x: 540, y: 1117, s: 1.18 },
    { at: S_FIX, x: 540, y: 900, s: 1 },
    { at: t(25) - 6, x: 540, y: 1100, s: 1.04 },
    { at: S_BACK, x: 540, y: 1059, s: 1.06 },
  ]);
  return (
    <AbsoluteFill>
      <Desk />
      <AbsoluteFill style={{ transform: `translate(${jit(f, "nx", shake, 1)}px, ${jit(f, "ny", shake, 1)}px)` }}>
        <AbsoluteFill style={{ transform: cam, transformOrigin: "0 0" }}>
          {f < S_FIX + 24 && (
            <Spin f={f} at={0} dur={22} turns={2}>
              <Page seed={4} shade={lin(f, S_FIX, S_FIX + 18) * 0.5}>
                <FrontPage f={f} />
              </Page>
            </Spin>
          )}
          <Spin f={f} at={S_FIX} dur={22} turns={1.5}>
            <Page seed={9}>
              <LatePage f={f} />
            </Page>
          </Spin>
        </AbsoluteFill>
      </AbsoluteFill>
      {f >= END_AT - 8 && (
        <Sequence from={END_AT - 8}>
          <EndCard reveal="dissolve" top={420} pulseAt={46} origin={[50, 42]} headline={["Cold email,", "set up *right.*"]} proof={["Separate domains", "Warmed inboxes", "Safe limits"]} />
        </Sequence>
      )}
      <Grain opacity={0.07} />
    </AbsoluteFill>
  );
};

import { AbsoluteFill, Sequence, useCurrentFrame } from "remotion";
import { SANS } from "../../lib/brand";
import { clamp, expoOut, inOut, lin } from "../craft";
import { Arrow, BigCross, Bin, BookCamShot, bookCam, Booklet, BRAND_BLUE, BrandPlate, CheckBadge, Envelope, Figure, Flame, Footer, Gauge, Globe, Hourglass, House, IsoBox, kick, LINE, MailMark, NO_RED, NoSign, PageArt, Pop, Pose, Stack, StepHeader, Table, Tray, Vignette } from "../kits/manual";
import { EndCard } from "../reel09/endcard";
import { END_AT, P_BUILT, P_FOUR, P_ONE, P_SKIP, P_THREE, P_TWO, t } from "./timing";

const BASE = { x: 50, y: 1300, w: 640, h: 90, d: 200 };
const BLOCK = { w: 175, h: 250, d: 130, y: 1270 };
const BLOCK_X = [80, 285, 490];
const FIG = { x: 862, y: 770, s: 1.6 };

type Parts = { base?: number; blocks?: number[]; trays?: number[]; flames?: number[]; stacks?: number[]; stackSize?: number; plate?: number; explode?: number };

const Build: React.FC<{ f: number; parts: Parts }> = ({ f, parts }) => {
  const e = parts.explode ?? 0;
  const off = (dx: number, dy: number) => `translate(${dx * e} ${dy * e})`;
  return (
    <g>
      {parts.base !== undefined ? (
        <g transform={off(0, 120)}>
          <Pop f={f} at={parts.base} x={0} y={0} from={[0, 40]}>
            <IsoBox {...BASE} />
            <circle cx={BASE.x + BASE.w - 70} cy={BASE.y - BASE.h / 2} r={28} fill={NO_RED} stroke={LINE} strokeWidth={6} />
          </Pop>
        </g>
      ) : null}
      {parts.plate !== undefined && f >= parts.plate ? <g opacity={clamp((f - parts.plate) / 6)}><BrandPlate x={BASE.x + BASE.w / 2 - 50} y={BASE.y - BASE.h / 2} w={330} /></g> : null}
      {BLOCK_X.map((bx, i) => {
        const at = parts.blocks?.[i];
        if (at === undefined) return null;
        return (
          <g key={`b${i}`} transform={off((i - 1) * 90, -260 - i * 30)}>
            <Pop f={f} at={at} x={0} y={0} from={[0, -260]}>
              <IsoBox x={bx} y={BLOCK.y} w={BLOCK.w} h={BLOCK.h} d={BLOCK.d}>
                <Globe x={bx + BLOCK.w / 2} y={BLOCK.y - BLOCK.h / 2} r={54} />
              </IsoBox>
            </Pop>
          </g>
        );
      })}
      {BLOCK_X.map((bx, i) => {
        const at = parts.trays?.[i];
        if (at === undefined) return null;
        return (
          <g key={`t${i}`} transform={off((i - 1) * 140, -520)}>
            <Pop f={f} at={at} x={0} y={0} from={[0, -200]}>
              <Tray x={bx + 12} y={BLOCK.y - BLOCK.h - 14} w={BLOCK.w - 20} d={BLOCK.d - 30} h={58} />
            </Pop>
          </g>
        );
      })}
      {BLOCK_X.map((bx, i) => {
        const at = parts.stacks?.[i];
        if (at === undefined) return null;
        return (
          <g key={`s${i}`} transform={off((i - 1) * 160, -700)}>
            <Pop f={f} at={at} x={0} y={0} from={[0, -160]}>
              <Stack x={bx + BLOCK.w / 2 + 24} y={BLOCK.y - BLOCK.h - 86} n={parts.stackSize ?? 3} w={124} />
            </Pop>
          </g>
        );
      })}
      {BLOCK_X.map((bx, i) => {
        const at = parts.flames?.[i];
        if (at === undefined || f < at) return null;
        const p = expoOut(lin(f, at, at + 10));
        return (
          <g key={`f${i}`} transform={off((i - 1) * 160, -820)} opacity={clamp((f - at) / 3)}>
            <Flame x={bx + BLOCK.w / 2 + 32} y={BLOCK.y - BLOCK.h - 92 - (parts.stacks ? 90 : 0)} s={0.7 + 0.6 * p} f={f} />
          </g>
        );
      })}
    </g>
  );
};

const Cover: React.FC<{ f: number }> = ({ f }) => (
  <>
    <div style={{ position: "absolute", left: 70, right: 70, top: 70, fontFamily: SANS, fontWeight: 900, fontSize: 140, lineHeight: 0.98, color: LINE, letterSpacing: "-0.01em" }}>
      COLD EMAIL
      <br />
      SETUP
    </div>
    <div style={{ position: "absolute", left: 70, top: 510, background: LINE, color: "#FFFFFF", fontFamily: SANS, fontWeight: 900, fontSize: 64, letterSpacing: "0.16em", padding: "8px 34px", borderRadius: 14, transform: `scale(${0.8 + 0.2 * inOut(lin(f, t(4) - 4, t(4) + 6))})`, transformOrigin: "0 50%" }}>MANUAL</div>
    <PageArt>
      <g transform="translate(620 560) rotate(-8)">
        <Envelope x={0} y={0} w={280} />
      </g>
      <Arrow d="M600 700 Q520 800 440 880" head={[440, 880, 135]} f={f} at={t(2)} />
      <g>
        <Build f={f} parts={{ base: -99, blocks: [-99, -99, -99], trays: [-99, -99, -99], stacks: [-99, -99, -99], stackSize: 2 }} />
      </g>
      <Figure x={FIG.x} y={FIG.y} s={FIG.s} pose="wave" f={f} />
    </PageArt>
  </>
);

const PageOne: React.FC<{ f: number }> = ({ f }) => (
  <>
    <StepHeader f={f} at={P_ONE + 4} word="ONE" title={"Separate\ndomains"} />
    <PageArt>
      <Build f={f} parts={{ base: P_ONE, blocks: [t(7), t(7) + 7, t(8)] }} />
      <Arrow d="M180 400 L180 880" head={[180, 880, 90]} f={f} at={t(7) - 10} dur={10} />
      <Arrow d="M385 400 L385 880" head={[385, 880, 90]} f={f} at={t(7) - 3} dur={10} />
      <Arrow d="M590 400 L590 880" head={[590, 880, 90]} f={f} at={t(8) - 8} dur={10} />
      <Figure x={FIG.x} y={FIG.y} s={FIG.s} pose={f < t(9) ? "carry" : "point"} f={f} flip />
      {f < t(9) ? <IsoBox x={790} y={760} w={130} h={120} d={90}><Globe x={855} y={700} r={36} /></IsoBox> : null}
    </PageArt>
    <Footer
      f={f}
      at={t(9)}
      size={56}
      text="Never your main one"
      icon={
        <svg width={130} height={130} viewBox="-65 -65 130 130">
          <House x={0} y={-4} s={1.05} />
          <NoSign x={0} y={0} r={58} f={f} at={t(11)} />
        </svg>
      }
    />
  </>
);

const PageTwo: React.FC<{ f: number }> = ({ f }) => (
  <>
    <StepHeader f={f} at={P_TWO + 4} word="TWO" title={"Warm up\nevery inbox"} />
    <PageArt>
      <Build f={f} parts={{ base: -99, blocks: [-99, -99, -99], trays: [t(15), t(15) + 4, t(15) + 8], flames: [t(17), t(17) + 8, t(18)] }} />
      <Hourglass x={250} y={560} s={1.9} f={f} />
      <Arrow d="M420 470 Q560 400 640 560" head={[640, 560, 65]} f={f} at={t(15)} />
      <Figure x={FIG.x} y={FIG.y} s={FIG.s} pose={f < t(17) ? "stand" : "point"} f={f} flip />
    </PageArt>
  </>
);

const PageThree: React.FC<{ f: number }> = ({ f }) => {
  const needle = f < t(24) ? 0.92 : 0.92 - 0.62 * expoOut(lin(f, t(24), t(24) + 16));
  return (
    <>
      <StepHeader f={f} at={P_THREE + 4} word="THREE" title={"Safe daily\nlimits"} />
      <PageArt>
        <Build f={f} parts={{ base: -99, blocks: [-99, -99, -99], trays: [-99, -99, -99], stacks: [t(21), t(22), t(23)], stackSize: 2 }} />
        <Gauge x={380} y={700} r={250} value={needle} />
        <Figure x={FIG.x} y={FIG.y} s={FIG.s} pose="point" f={f} flip />
      </PageArt>
    </>
  );
};

const flight = (f: number, start: number, i: number, k: number): [number, number, number] | null => {
  const born = start + k * 12 + i * 4;
  const p = lin(f, born, born + 22);
  if (f < born || p >= 1) return null;
  const sx = (BLOCK_X[i] ?? 0) + BLOCK.w / 2 + 20;
  const sy = BLOCK.y - BLOCK.h - 80;
  const ex = 720;
  const ey = 520;
  const q = inOut(p);
  return [sx + (ex - sx) * q, sy + (ey - sy) * q - Math.sin(q * Math.PI) * 220, -20 + 40 * q];
};

const PageFour: React.FC<{ f: number }> = ({ f }) => (
  <>
    <StepHeader f={f} at={P_FOUR + 4} word="FOUR" title="Send" size={110} />
    <PageArt>
      <IsoBox x={560} y={640} w={300} h={140} d={110} front="#FFFFFF">
        <text x={710} y={572} textAnchor="middle" dominantBaseline="middle" fontFamily={SANS} fontWeight={900} fontSize={60} fill={LINE}>
          INBOX
        </text>
      </IsoBox>
      <Build f={f} parts={{ base: -99, blocks: [-99, -99, -99], trays: [-99, -99, -99], stacks: [-99, -99, -99], stackSize: 2 }} />
      {[0, 1, 2].flatMap((i) =>
        [0, 1, 2].map((k) => {
          const pos = flight(f, t(27), i, k);
          return pos ? <Envelope key={`${i}-${k}`} x={pos[0]} y={pos[1]} w={90} rot={pos[2]} /> : null;
        }),
      )}
      <Figure x={FIG.x} y={FIG.y + 60} s={1.5} pose={f < t(27) ? "stand" : "push"} f={f} flip />
      <CheckBadge x={860} y={420} r={70} f={f} at={t(27) + 24} />
    </PageArt>
  </>
);

const PageSkip: React.FC<{ f: number }> = ({ f }) => {
  const pose: Pose = f < t(31) ? "carry" : "sad";
  return (
    <>
      <StepHeader
        f={f}
        at={P_SKIP + 4}
        word=""
        title={"Skip\na step?"}
        color={NO_RED}
        size={84}
        badge={
          <svg width={120} height={120} viewBox="0 0 120 120">
            <path d="M20 20 L100 100 M100 20 L20 100" stroke={NO_RED} strokeWidth={22} strokeLinecap="round" />
          </svg>
        }
      />
      <PageArt>
        <Bin x={200} y={1250} s={1.25} />
        <IsoBox x={390} y={1290} w={300} h={90} d={170} />
        <IsoBox x={420} y={1200} w={230} h={230} d={120}>
          <House x={535} y={1085} s={1.5} />
        </IsoBox>
        <Pop f={f} at={t(28)} x={0} y={0} from={[0, -200]}>
          <Stack x={560} y={920} n={Math.min(10, 3 + Math.floor(Math.max(0, f - t(28)) / 5))} w={140} />
        </Pop>
        {[0, 1, 2].map((k) => {
          const born = t(29) + k * 9;
          const p = lin(f, born, born + 16);
          if (f < born) return null;
          const q = inOut(p);
          return <Envelope key={k} x={520 - 320 * q} y={760 - Math.sin(q * Math.PI) * 180 + 330 * q} rot={-30 * q - k * 20} w={120} />;
        })}
        <Figure x={FIG.x - 20} y={FIG.y - 60} s={1.6} pose={pose} f={f} flip />
        <BigCross x={90} y={380} w={780} h={900} f={f} at={t(31)} />
      </PageArt>
      <Footer f={f} at={t(31)} text="Spam" color={NO_RED} size={84} />
    </>
  );
};

const PageBuilt: React.FC<{ f: number }> = ({ f }) => {
  const explode = 1 - inOut(lin(f, t(36) - 4, t(36) + 12));
  return (
    <>
      <StepHeader
        f={f}
        at={P_BUILT + 4}
        word=""
        title={"Mail Infra\nassembles it"}
        size={66}
        color={BRAND_BLUE}
        badge={<MailMark size={140} />}
      />
      <PageArt>
        <Build f={f} parts={{ base: P_BUILT, blocks: [P_BUILT + 2, P_BUILT + 4, P_BUILT + 6], trays: [P_BUILT + 8, P_BUILT + 10, P_BUILT + 12], stacks: [P_BUILT + 14, P_BUILT + 16, P_BUILT + 18], stackSize: 2, flames: [t(37), t(37) + 3, t(37) + 6], explode }} />
        <Figure x={FIG.x} y={FIG.y} s={FIG.s} pose={f < t(36) + 10 ? "stand" : "cheer"} f={f} flip />
        {f >= t(36) + 8 ? (
          <g opacity={clamp((f - t(36) - 8) / 6)} transform={`translate(0 ${(1 - expoOut(lin(f, t(36) + 8, t(36) + 20))) * 30})`}>
            <BrandPlate x={360} y={540} w={480} />
          </g>
        ) : null}
        <CheckBadge x={720} y={420} r={82} f={f} at={t(39)} />
      </PageArt>
    </>
  );
};

export const InstructionManual: React.FC = () => {
  const f = useCurrentFrame();
  const shots: BookCamShot[] = [
    { at: 0, x: 540, y: 990, s: 0.98, r: -0.6 },
    { at: P_ONE, x: 540, y: 1000, s: 0.97, r: 0 },
    { at: t(9) - 4, x: 540, y: 1005, s: 0.965, r: 0.4 },
    { at: P_TWO, x: 540, y: 950, s: 1.03, r: 0 },
    { at: P_THREE, x: 540, y: 945, s: 1.04, r: -0.4 },
    { at: P_FOUR, x: 540, y: 950, s: 1.03, r: 0 },
    { at: t(27), x: 560, y: 940, s: 1.05, r: 0.4 },
    { at: P_SKIP, x: 540, y: 1000, s: 0.97, r: 0 },
    { at: t(31) - 2, x: 540, y: 1005, s: 0.98, r: -1 },
    { at: P_BUILT, x: 540, y: 950, s: 1.03, r: 0 },
    { at: t(39) - 6, x: 540, y: 945, s: 1.05, r: 0.5 },
  ];
  return (
    <AbsoluteFill style={{ background: "#161B27", overflow: "hidden" }}>
      <AbsoluteFill style={{ transformOrigin: "0 0", transform: bookCam(f, shots) }}>
        <AbsoluteFill style={{ transform: kick(f, [t(31), t(39)], 8) }}>
          <Table />
          <Booklet
            f={f}
            pages={[
              { at: -99, node: <Cover f={f} /> },
              { at: P_ONE, node: <PageOne f={f} /> },
              { at: P_TWO, node: <PageTwo f={f} /> },
              { at: P_THREE, node: <PageThree f={f} /> },
              { at: P_FOUR, node: <PageFour f={f} /> },
              { at: P_SKIP, node: <PageSkip f={f} /> },
              { at: P_BUILT, node: <PageBuilt f={f} /> },
            ]}
          />
        </AbsoluteFill>
      </AbsoluteFill>
      <Vignette />
      <Sequence from={END_AT - 8}>
        <EndCard reveal="dissolve" top={420} pulseAt={46} origin={[50, 42]} headline={["Cold email,", "*assembled.*"]} proof={["Separate domains", "Warm-up", "Safe daily limits"]} />
      </Sequence>
    </AbsoluteFill>
  );
};

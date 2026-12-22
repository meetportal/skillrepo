import { AbsoluteFill, Sequence, useCurrentFrame } from "remotion";
import { lin, step } from "../craft";
import { PixelText } from "../kits/pixel";
import { BARS, BrandSticker, Button, BUTTONS, CROSS, EGG, Feed, FLAME, ink, IconRow, LCD, LcdScreen, LcdText, LimitBar, petCam, PixelHearts, RealHearts, Room, Shake, Shell, SKULL, SMALL_ENV, Sprite, SPRITES, SUN, DROP } from "../kits/pet";
import { EndCard } from "../reel09/endcard";
import { END_AT, S_CARE, S_FEED, S_HAPPY, S_ROUTINE, S_SICK, S_SPAM, t } from "./timing";

const GROUND = 400;
const MOUTH: [number, number] = [300, 300];
const TRIO = [130, 300, 470];

export const PocketPet: React.FC = () => {
  const f = useCurrentFrame();
  const sickAt = t(14);
  const spamAt = t(17);
  const care = t(18);
  const split = t(23);
  const happy = t(31);
  const foods = Array.from({ length: 15 }).map((_, i) => Math.round(t(10) + i * 3.3));
  const eaten = foods.filter((x) => f >= x).length;
  const justAte = foods.some((x) => f >= x && f < x + 3);
  const invert = f >= spamAt && f < care ? (Math.floor((f - spamAt) / 6) % 2 === 0 ? 1 : 0) : 0;
  const c = ink(invert);
  const bounce = (k = 0) => ((Math.floor((f + k * 4) / 6) % 2) * -1) * LCD.cell;

  const cam = petCam(f, [
    { at: 0, x: 540, y: 820, s: 1.35 },
    { at: S_FEED, x: 540, y: 900, s: 1.12 },
    { at: S_SICK, x: 540, y: 830, s: 1.3 },
    { at: S_SPAM, x: 540, y: 860, s: 1.2 },
    { at: S_CARE, x: 540, y: 960, s: 1.0 },
    { at: S_ROUTINE, x: 540, y: 880, s: 1.2 },
    { at: S_HAPPY, x: 540, y: 900, s: 1.12 },
  ]);

  const pet = () => {
    if (f < t(3)) {
      const wob = Math.floor(f / 5) % 2 === 0 ? -1 : 1;
      return <Sprite art={SPRITES.egg ?? []} x={300 + wob * LCD.cell * (f > t(1) ? 1 : 0)} y={GROUND} px={16} color={c} />;
    }
    if (f < sickAt) {
      const px = Math.min(21, 16 + Math.floor(eaten / 3));
      return (
        <>
          <Sprite art={(justAte ? SPRITES.eat : SPRITES.idle) ?? []} x={300} y={GROUND + bounce()} px={px} color={c} />
          {eaten >= 9 ? <Sprite art={DROP} x={300 + px * 9 + (Math.floor(f / 4) % 2) * 15} y={GROUND - px * 10 + (Math.floor(f / 4) % 3) * 15} px={8} color={c} shadow={false} /> : null}
        </>
      );
    }
    if (f < spamAt) {
      const wob = (Math.floor(f / 4) % 2 === 0 ? -1 : 1) * LCD.cell;
      return (
        <>
          <Sprite art={SPRITES.sick ?? []} x={300 + wob} y={GROUND} px={21} color={c} />
          {Math.floor(f / 6) % 2 === 0 ? <Sprite art={SKULL} x={300 + 190} y={150} px={9} color={c} shadow={false} /> : null}
          <Sprite art={DROP} x={300 - 200} y={200 + (step(f, 4) % 40)} px={8} color={c} shadow={false} />
        </>
      );
    }
    if (f < care) {
      return (
        <>
          <div style={{ position: "absolute", left: 0, right: 0, top: 120, display: "flex", justifyContent: "center" }}>
            <PixelText text="SPAM" px={18} on={c} />
          </div>
          <Sprite art={SPRITES.sick ?? []} x={300} y={GROUND + 60} px={9} color={c} />
          <Sprite art={SKULL} x={110} y={380} px={8} color={c} shadow={false} />
          <Sprite art={SKULL} x={490} y={380} px={8} color={c} shadow={false} />
        </>
      );
    }
    if (f < split) {
      const healed = f >= t(20);
      return (
        <>
          <Sprite art={(healed ? SPRITES.idle : SPRITES.sleep) ?? []} x={300} y={GROUND + (healed ? bounce() : 0)} px={14} color={c} />
          {f >= t(20) - 4 && f < split ? <Sprite art={CROSS} x={300} y={150 - (step(f - t(20), 4) % 24)} px={9} color={c} shadow={false} /> : null}
        </>
      );
    }
    const isHappy = f >= happy;
    return (
      <>
        {TRIO.map((x, i) => {
          if (f < split + i * 3) return null;
          const art = isHappy ? SPRITES.happy : SPRITES.idle;
          const jump = isHappy ? (Math.floor((f + i * 5) / 5) % 2) * -3 * LCD.cell : bounce(i);
          return <Sprite key={i} art={art ?? []} x={x} y={GROUND + jump} px={10} color={c} />;
        })}
        {f >= t(27) && f < t(29)
          ? TRIO.map((x, i) => (Math.floor((f + i * 3) / 6) % 2 === 0 ? <Sprite key={`fl${i}`} art={FLAME} x={x + 85} y={GROUND - 130} px={5} color={c} shadow={false} /> : null))
          : null}
        <PixelHearts f={f} at={happy} xs={TRIO} y={GROUND - 150} color={c} />
      </>
    );
  };

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Room f={f} />
      <Shake f={f} hits={[{ at: sickAt, amount: 14, len: 16 }, { at: spamAt, amount: 18, len: 16 }, { at: care, amount: 6 }]}>
        <AbsoluteFill style={{ transformOrigin: "0 0", transform: cam }}>
          <AbsoluteFill style={{ transformOrigin: `${EGG.cx}px ${EGG.cy}px`, transform: `rotate(${Math.sin(f * 0.05) * 1.2}deg) translateY(${Math.sin(f * 0.07) * 6}px)` }}>
            <Shell f={f} />
            <LcdScreen f={f} invert={invert} flicker={f >= sickAt && f < sickAt + 18 ? 1 : 0}>
              <IconRow
                f={f}
                icons={[SMALL_ENV, SUN, CROSS, BARS]}
                color={c}
                bg={invert > 0.5 ? "#25301F" : "#B9C8A2"}
                active={[
                  { at: 0, index: -1 },
                  { at: S_FEED, index: 0 },
                  { at: sickAt, index: -1 },
                  { at: care, index: 2 },
                  { at: split, index: -1 },
                  { at: t(25), index: 1 },
                  { at: t(29), index: 3 },
                  { at: happy, index: -1 },
                ]}
              />
              {pet()}
              <Feed f={f} times={foods} to={MOUTH} color={c} />
              {TRIO.map((x, i) => (
                <Feed key={i} f={f} times={[t(25) + 8 + i * 8]} to={[x, GROUND - 60]} from={[x, 120]} dur={10} color={c} />
              ))}
              {f < happy ? <LimitBar f={f} at={t(29)} x={300} y={112} w={420} color={c} /> : null}
              <LcdText
                f={f}
                y={424}
                color={c}
                blink={{ at: sickAt, len: 30 }}
                items={[
                  { at: t(0), text: "AAPKA DOMAIN" },
                  { at: t(3), text: "EK PET" },
                  { at: t(7), text: "EK DIN MEIN" },
                  { at: t(10), text: "HAZAARON" },
                  { at: t(11), text: "EMAILS" },
                  { at: t(12), text: "KHILAOGE" },
                  { at: sickAt, text: "BIMAAR!" },
                  { at: spamAt, text: "" },
                  { at: care, text: "MAIL INFRA" },
                  { at: t(20), text: "DHYAN RAKHTA" },
                  { at: split, text: "ALAG DOMAINS" },
                  { at: t(25), text: "ROZ THODA" },
                  { at: t(27), text: "WARM-UP" },
                  { at: t(29), text: "SAFE LIMITS" },
                  { at: happy, text: "KHUSH DOMAIN" },
                  { at: t(33), text: "KHUSH INBOX" },
                ]}
              />
              {f >= t(3) && f < t(3) + 8 ? <div style={{ position: "absolute", inset: 0, background: "#FFFFFF", opacity: 1 - lin(f, t(3), t(3) + 8) }} /> : null}
            </LcdScreen>
            <Button f={f} x={BUTTONS[0]![0]} y={BUTTONS[0]![1]} presses={[...foods.filter((_, i) => i % 2 === 0).map((x) => x - 6), split]} color="#FFD36B" />
            <Button f={f} x={BUTTONS[1]![0]} y={BUTTONS[1]![1]} presses={[care, t(25)]} color="#FF9EC0" />
            <Button f={f} x={BUTTONS[2]![0]} y={BUTTONS[2]![1]} presses={[t(29)]} color="#8EC5FF" />
            <BrandSticker f={f} at={care} x={540} y={1450} />
          </AbsoluteFill>
          <RealHearts f={f} at={t(33) - 4} x={540} y={820} count={24} spread={360} />
        </AbsoluteFill>
      </Shake>
      <Sequence from={END_AT}>
        <EndCard reveal="dissolve" top={420} pulseAt={46} origin={[50, 42]} headline={["Khush domain,", "khush *inbox.*"]} proof={["Alag domains", "Roz warm-up", "Safe limits"]} />
      </Sequence>
    </AbsoluteFill>
  );
};

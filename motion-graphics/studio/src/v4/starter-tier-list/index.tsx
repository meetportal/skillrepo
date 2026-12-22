import { AbsoluteFill, Sequence, useCurrentFrame } from "remotion";
import { SANS } from "../../lib/brand";
import { backOut, clamp, expoOut, lin } from "../craft";
import { EndCard } from "../reel09/endcard";
import { Backdrop, Board, CardLine, Dim, HeldCard, IconBlast, IconFlame, IconGauge, IconGlobe, kick, MailMark, RowTile, Sparkles, slotRect, tierCam, TILE_INK } from "../kits/tier";
import { D_DROP, END_AT, F_DROP, S_BRAND, S_DROP, S_ONE, S_THREE, S_TWO, t } from "./timing";

const ROW_S = 0;
const ROW_D = 4;
const ROW_F = 5;
const TILE_W = 740;
const LAND = 12;

const CardTitle: React.FC<{ text: string; color?: string }> = ({ text, color = TILE_INK }) => (
  <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 92, lineHeight: 1.02, color, textAlign: "center", whiteSpace: "pre-line", textTransform: "uppercase" }}>{text}</div>
);

const TileText: React.FC<{ text: string }> = ({ text }) => (
  <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 56, lineHeight: 1.02, color: TILE_INK, whiteSpace: "pre-line", textTransform: "uppercase" }}>{text}</div>
);

const BrandSwap: React.FC<{ f: number }> = ({ f }) => {
  const p = f < S_BRAND ? 0 : backOut(lin(f, S_BRAND, S_BRAND + 12));
  return (
    <div style={{ position: "relative", height: 140, flex: 1 }}>
      <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", opacity: 1 - clamp((f - S_BRAND) / 5) }}>
        <TileText text={"THE\nSETUP"} />
      </div>
      <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", gap: 14, opacity: clamp((f - S_BRAND) / 4), transform: `scale(${0.6 + 0.4 * p})`, transformOrigin: "0 50%" }}>
        <MailMark size={72} />
        <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 62, color: TILE_INK, whiteSpace: "nowrap" }}>Mail Infra</div>
      </div>
    </div>
  );
};

export const TierList: React.FC = () => {
  const f = useCurrentFrame();
  const sSlot = slotRect(ROW_S, TILE_W);
  const cam = tierCam(f, [
    { at: -30, x: 540, y: 960, s: 1.06, r: -1 },
    { at: 0, x: 540, y: 950, s: 1.0, r: 0 },
    { at: S_DROP + 2, x: 540, y: 940, s: 1.0, r: -0.8 },
    { at: S_BRAND, x: 540, y: 950, s: 1.0, r: 0 },
  ], 18);
  return (
    <AbsoluteFill style={{ background: "#0F1015", overflow: "hidden" }}>
      <Backdrop />
      <AbsoluteFill style={{ transformOrigin: "0 0", transform: cam }}>
        <AbsoluteFill style={{ transform: kick(f, [F_DROP + LAND, D_DROP + LAND, S_DROP + LAND], 12) }}>
          <Board f={f} title="COLD EMAIL SETUPS" titleAt={-8} introAt={-16} flashes={[{ row: ROW_F, at: F_DROP + LAND }, { row: ROW_D, at: D_DROP + LAND }, { row: ROW_S, at: S_DROP + LAND }]} glowRow={{ row: ROW_S, at: S_DROP + LAND }} />
          <RowTile f={f} at={F_DROP + LAND} row={ROW_F} w={TILE_W} color="#D9DCE3">
            <IconGlobe size={96} color="#6B7385" />
            <TileText text={"ONE DOMAIN\nFOR EVERYTHING"} />
          </RowTile>
          <RowTile f={f} at={D_DROP + LAND} row={ROW_D} w={TILE_W} color="#E9E4D8">
            <IconBlast size={110} />
            <TileText text={"BUY INBOXES,\nBLAST DAY ONE"} />
          </RowTile>
          <div style={{ position: "absolute", left: sSlot.x - 14, top: sSlot.y - 14, width: sSlot.w + 28, height: sSlot.h + 28, borderRadius: 30, boxShadow: f >= S_DROP + LAND ? `0 0 ${70 * expoOut(lin(f, S_DROP + LAND, S_DROP + LAND + 14))}px ${18}px rgba(255,210,74,${0.7 * (0.8 + 0.2 * Math.sin(f / 5))})` : "none", zIndex: 4 }} />
          <RowTile f={f} at={S_DROP + LAND} row={ROW_S} w={TILE_W} color="#FFF4CC">
            <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
              <IconGlobe size={92} />
              <IconFlame size={92} />
              <IconGauge size={92} />
            </div>
            <BrandSwap f={f} />
          </RowTile>
          <Sparkles f={f} at={S_DROP + LAND} x={sSlot.x + sSlot.w / 2} y={sSlot.y + sSlot.h / 2} n={30} spread={560} />
        </AbsoluteFill>
      </AbsoluteFill>
      <Dim f={f} from={S_ONE} to={F_DROP + 6} />
      <Dim f={f} from={S_TWO} to={D_DROP + 6} />
      <Dim f={f} from={S_THREE} to={S_DROP + 6} />
      <AbsoluteFill style={{ transformOrigin: "0 0", transform: cam }}>
        <HeldCard f={f} at={S_ONE} dropAt={F_DROP} row={ROW_F} slotW={TILE_W}>
          <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 40 }}>
            <IconGlobe size={260} color="#6B7385" />
            <CardTitle text={"One domain\nfor everything"} />
          </div>
        </HeldCard>
        <HeldCard f={f} at={S_TWO} dropAt={D_DROP} row={ROW_D} slotW={TILE_W}>
          <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 30 }}>
            <IconBlast size={280} />
            <CardTitle text={"Buy inboxes,\nblast day one"} />
          </div>
        </HeldCard>
        <HeldCard f={f} at={S_THREE} dropAt={S_DROP} row={ROW_S} slotW={TILE_W}>
          <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", justifyContent: "center", gap: 56, padding: "0 56px", background: "linear-gradient(180deg, #FFF8DD 0%, #FFFDF6 60%)" }}>
            <CardLine f={f} at={t(20)} icon={<IconGlobe size={130} />} text={"Separate\ndomains"} size={72} />
            <CardLine f={f} at={t(22)} icon={<IconFlame size={130} />} text={"Warmed-up\ninboxes"} size={72} />
            <CardLine f={f} at={t(25)} icon={<IconGauge size={130} />} text={"Safe\nlimits"} size={72} />
          </div>
        </HeldCard>
      </AbsoluteFill>
      <Sequence from={END_AT - 8}>
        <EndCard reveal="dissolve" top={420} pulseAt={46} origin={[50, 30]} headline={["Cold email,", "*S tier.*"]} proof={["Separate domains", "Warmed-up inboxes", "Safe limits"]} />
      </Sequence>
    </AbsoluteFill>
  );
};

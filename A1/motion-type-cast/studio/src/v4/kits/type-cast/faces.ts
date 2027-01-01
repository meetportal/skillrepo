// Written by tools/add_face.py
import abril from "./faces/abril.json";
import alfa from "./faces/alfa.json";
import antonio from "./faces/antonio.json";
import bagel from "./faces/bagel.json";
import bodoniItalic from "./faces/bodoni-italic.json";
import chango from "./faces/chango.json";
import courier from "./faces/courier.json";
import dela from "./faces/dela.json";
import familjen from "./faces/familjen.json";
import fredoka from "./faces/fredoka.json";
import gloock from "./faces/gloock.json";
import grenze from "./faces/grenze.json";
import instrumentItalic from "./faces/instrument-italic.json";
import instrumentSans from "./faces/instrument-sans.json";
import league from "./faces/league.json";
import newsreader from "./faces/newsreader.json";
import newsreaderItalic from "./faces/newsreader-italic.json";
import shrikhand from "./faces/shrikhand.json";
import spacemono from "./faces/spacemono.json";
import stencil from "./faces/stencil.json";
import syne from "./faces/syne.json";
import unbounded from "./faces/unbounded.json";
import young from "./faces/young.json";

export type Glyph = { d: string; w: number; b: number[] };
export type Face = { kind: string; xh: number; cap: number; asc: number; desc: number; black: number; wide: number; contrast: number; slant: number; stem: number; glyphs: Record<string, Glyph>; kern: Record<string, Record<string, number>> };
export const FACES = { "abril": abril, "alfa": alfa, "antonio": antonio, "bagel": bagel, "bodoni-italic": bodoniItalic, "chango": chango, "courier": courier, "dela": dela, "familjen": familjen, "fredoka": fredoka, "gloock": gloock, "grenze": grenze, "instrument-italic": instrumentItalic, "instrument-sans": instrumentSans, "league": league, "newsreader": newsreader, "newsreader-italic": newsreaderItalic, "shrikhand": shrikhand, "spacemono": spacemono, "stencil": stencil, "syne": syne, "unbounded": unbounded, "young": young } as unknown as Record<FaceName, Face>;
export type FaceName = "abril" | "alfa" | "antonio" | "bagel" | "bodoni-italic" | "chango" | "courier" | "dela" | "familjen" | "fredoka" | "gloock" | "grenze" | "instrument-italic" | "instrument-sans" | "league" | "newsreader" | "newsreader-italic" | "shrikhand" | "spacemono" | "stencil" | "syne" | "unbounded" | "young";

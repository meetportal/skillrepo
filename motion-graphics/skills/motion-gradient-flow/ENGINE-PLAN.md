# Engine plan: motion-gradient-flow

## Look
- Two grounds only: a slow gradient field of one hue into almost black, and a clean near-white card. One accent, kept for one small actor.
- One sans, Instrument Sans or Hanken Grotesk, as outlines: weight, width, slant, bend and every letter can move, and every edge is measured exactly.
- A cursor directs. One line runs through. One camera glides through one space; at most one hard cut.
- Bare ground 90 percent or more on a normal card.

## Files
| File | Holds |
|---|---|
| `studio/src/v4/kits/gradient-flow/` | the kit (`index.tsx`), curves (`ease.ts`), type (`type.tsx`), shader field (`field.tsx`) |
| `studio/src/v4/starter-gradient-flow/` | a starter that runs |
| `tools/type_outlines.py` | variable font to outlines, any open licence font |
| `tools/voice_lines.py` | a voice cut from recorded tracks |
| `tools/flow_sound.py` | tuned small sounds, a tonal bed and the mix |
| `tools/flow_check.py` | reading time, safe area, digits, text size, brightness changes |

## A film is
1. `film.json`: palette, length, the list of texts (`say`, `in`, `out`, `size`, box) and the list of sounds. The check and the mix read it.
2. `index.tsx`: the scenes, drawn from kit parts on a frame number.

## What film B may rely on
`Field`, `Card`, `Type`, `layout`, `Cursor`, `Ripple`, `Select`, `Pill`, `Badge`, `FlowLine`, `whip`, `soft`, `glide`, `leave`. Names and meaning stay; props may grow.
Film A uses: words edited by a cursor, one dot as second actor, a line that writes a sign, a sunrise behind a line, typing dots. Film B should pick other set pieces.
Palette of film A: pine green into black, near-white card, apricot accent. Film B: another hue.

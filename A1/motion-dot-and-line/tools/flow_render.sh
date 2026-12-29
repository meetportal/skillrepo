#!/usr/bin/env bash
# Render a gradient-flow film in three pieces side by side (one browser alone leaves most of the machine idle), join them, add the mix, write both copies.
#   tools/flow_render.sh <entry.ts, from studio> <Comp> <frames> <reel id> <file name> [draft]
# FLAT=1 in front of it: the Drive copy by quality with a ceiling instead of by size, for films of flat colour (a quarter of the size, nothing lost).
# draft: half size, no copies, a second file with the mix if there is one. encode: only write the two copies again from the finished render. Needs REMOTION_BROWSER on machines without a downloadable browser. Finished pieces are kept until the film is joined.
set -euo pipefail
entry="$1" comp="$2" n="$3" id="$4" name="$5" mode="${6:-final}"
root="$(cd "$(dirname "$0")/.." && pwd)"
out="$root/out/v4"; mkdir -p "$out/final"
bx=(); [ -n "${REMOTION_BROWSER:-}" ] && bx=(--browser-executable "$REMOTION_BROWSER" --chrome-mode chrome-for-testing)
raw="$out/${id}_$([ "$mode" = draft ] && echo draft || echo final).mp4"
if [ "$mode" != encode ]; then
if [ "$mode" = draft ]; then set_=(--scale=0.5 --image-format=jpeg --crf=14); else set_=(--image-format=png --crf=5); fi
cd "$root/studio"
rm -f "$raw"      # an old film must not pass for the new one
pids=(); parts=3; step=$(( (n + parts - 1) / parts )); : > "$out/${id}_$mode.txt"
for ((k = 0; k < parts; k++)); do
  a=$((k * step)); b=$((a + step - 1)); [ $b -ge $n ] && b=$((n - 1))
  # a renderer now and then stops without an end: a time limit, then once more
  part() { timeout "${PART_LIMIT:-900}" bunx remotion render "$entry" "$comp" "$out/${id}_$mode$k.mp4" --frames=$a-$b --gl=angle --concurrency=2 --muted --log=error --timeout=120000 "${set_[@]}" ${bx[@]+"${bx[@]}"} > "$out/${id}_$mode$k.log" 2>&1; }
  { part || { echo "part $k again" >&2; part; }; } &
  pids+=($!); echo "file '${id}_$mode$k.mp4'" >> "$out/${id}_$mode.txt"
done
for p in "${pids[@]}"; do wait "$p"; done
ffmpeg -v error -y -f concat -safe 0 -i "$out/${id}_$mode.txt" -c copy "$raw"
fi
[ "$mode" = draft ] && { echo "$raw"; [ -f "$out/${id}_mix.wav" ] && ffmpeg -v error -y -i "$raw" -i "$out/${id}_mix.wav" -c:v copy -c:a aac -b:a 160k -shortest "$out/${id}_draft-sound.mp4" && echo "$out/${id}_draft-sound.mp4"; exit 0; }
col=(-pix_fmt yuv420p -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv -movflags +faststart)
# The renderer writes the older bt601 matrix without saying so. Convert, do not just relabel, or every green turns teal.
vf="scale=in_color_matrix=bt601:out_color_matrix=bt709:in_range=tv:out_range=tv:flags=accurate_rnd+full_chroma_int:sws_dither=ed"
# The encoder adds up to a decibel of peak at low rates, so the limit sits lower here than in the mix.
af="alimiter=limit=0.72:attack=2:release=60:level=false"
x="aq-mode=3:aq-strength=1.1:deblock=-1,-1"
ffmpeg -v error -y -i "$raw" -i "$out/${id}_mix.wav" -map 0:v -map 1:a -vf "$vf" -af "$af" -c:v libx264 -preset slow -crf 15 -maxrate 7600k -bufsize 14M -x264-params "$x" "${col[@]}" -c:a aac -b:a 192k -shortest "$out/final/$name.mp4" &
sec=$(python3 -c "print($n/30)"); rate=$(python3 -c "print(int((6.35e6*8/($n/30)-100e3)/1000))")
if [ -n "${FLAT:-}" ]; then
  ffmpeg -v error -y -i "$raw" -i "$out/${id}_mix.wav" -map 0:v -map 1:a -vf "$vf" -af "$af" -c:v libx264 -preset slow -crf 10 -maxrate 1650k -bufsize 3300k -x264-params "$x" "${col[@]}" -c:a aac -b:a 96k -shortest "$out/final/$name-drive.mp4"
else
for pass in 1 2; do
  o=("$out/final/$name-drive.mp4"); [ $pass = 1 ] && o=(-f null /dev/null)
  ffmpeg -v error -y -i "$raw" -i "$out/${id}_mix.wav" -map 0:v -map 1:a -vf "$vf" -af "$af" -c:v libx264 -preset slow -b:v ${rate}k -pass $pass -passlogfile "$out/${id}_2p" -x264-params "$x" "${col[@]}" -c:a aac -b:a 96k -shortest "${o[@]}"
done
fi
wait
ls -l "$out/final/$name.mp4" "$out/final/$name-drive.mp4"

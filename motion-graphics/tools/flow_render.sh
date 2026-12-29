#!/usr/bin/env bash
# Render a gradient-flow film in three pieces side by side (one browser alone leaves most of the machine idle), join them, add the mix, write both copies.
#   tools/flow_render.sh <entry.ts, from studio> <Comp> <frames> <reel id> <file name> [draft]
# draft: half size, no copies. encode: only write the two copies again from the finished render. Needs REMOTION_BROWSER on machines without a downloadable browser. Finished pieces are kept until the film is joined.
set -euo pipefail
entry="$1" comp="$2" n="$3" id="$4" name="$5" mode="${6:-final}"
root="$(cd "$(dirname "$0")/.." && pwd)"
out="$root/out/v4"; mkdir -p "$out/final"
bx=(); [ -n "${REMOTION_BROWSER:-}" ] && bx=(--browser-executable "$REMOTION_BROWSER" --chrome-mode chrome-for-testing)
raw="$out/${id}_$([ "$mode" = draft ] && echo draft || echo final).mp4"
if [ "$mode" != encode ]; then
if [ "$mode" = draft ]; then set_=(--scale=0.5 --image-format=jpeg --crf=14); else set_=(--image-format=png --crf=5); fi
cd "$root/studio"
# One bundle for all pieces: three at once fight over the same cache and one of them may hang. It stays in out/ and is written over next time.
site="$out/${id}_site"
timeout 240 bunx remotion bundle "$entry" --out-dir="$site" --concurrency=2 --log=error > "$out/${id}_bundle.log" 2>&1
parts=3; step=$(( (n + parts - 1) / parts )); : > "$out/${id}_$mode.txt"
# A piece that hangs is stopped and tried once more.
limit=$(( 90 + step * 2 ))
piece() {
  for try in 1 2; do
    timeout -k 5 "$limit" bunx remotion render "$site" "$comp" "$out/${id}_$mode$1.mp4" --frames="$2-$3" --gl=angle --concurrency=2 --muted --log=error --timeout=120000 "${set_[@]}" ${bx[@]+"${bx[@]}"} > "$out/${id}_$mode$1.log" 2>&1 && return 0
    echo "piece $1 failed or hung, try $try" >&2
  done
  return 1
}
pids=()
for ((k = 0; k < parts; k++)); do
  a=$((k * step)); b=$((a + step - 1)); [ $b -ge $n ] && b=$((n - 1))
  piece $k $a $b & pids+=($!); echo "file '${id}_$mode$k.mp4'" >> "$out/${id}_$mode.txt"
done
for p in "${pids[@]}"; do wait "$p"; done
ffmpeg -v error -y -f concat -safe 0 -i "$out/${id}_$mode.txt" -c copy "$raw"
fi
[ "$mode" = draft ] && { echo "$raw"; exit; }
col=(-pix_fmt yuv420p -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv -movflags +faststart)
# The renderer writes the older bt601 matrix without saying so. Convert, do not just relabel, or every green turns teal.
vf="scale=in_color_matrix=bt601:out_color_matrix=bt709:in_range=tv:out_range=tv:flags=accurate_rnd+full_chroma_int:sws_dither=ed"
# The encoder adds up to a decibel of peak at low rates, so the limit sits lower here than in the mix.
af="alimiter=limit=0.72:attack=2:release=60:level=false"
x="aq-mode=3:aq-strength=1.1:deblock=-1,-1"
ffmpeg -v error -y -i "$raw" -i "$out/${id}_mix.wav" -map 0:v -map 1:a -vf "$vf" -af "$af" -c:v libx264 -preset slow -crf "${CRF:-15}" -maxrate 7600k -bufsize 14M -x264-params "$x" "${col[@]}" -c:a aac -b:a 192k -shortest "$out/final/$name.mp4" &
sec=$(python3 -c "print($n/30)"); rate=$(python3 -c "print(int((float("${DRIVE_MB:-6.35}")*1e6*8/($n/30)-100e3)/1000))")
for pass in 1 2; do
  o=("$out/final/$name-drive.mp4"); [ $pass = 1 ] && o=(-f null /dev/null)
  ffmpeg -v error -y -i "$raw" -i "$out/${id}_mix.wav" -map 0:v -map 1:a -vf "$vf" -af "$af" -c:v libx264 -preset slow -b:v ${rate}k -pass $pass -passlogfile "$out/${id}_2p" -x264-params "$x" "${col[@]}" -c:a aac -b:a 96k -shortest "${o[@]}"
done
wait
ls -l "$out/final/$name.mp4" "$out/final/$name-drive.mp4"

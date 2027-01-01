#!/usr/bin/env bash
# Render a film in three pieces side by side (one browser alone leaves most of the machine idle), join them, add the mix, write both copies.
#   tools/flow_render.sh <entry.ts, from studio> <Comp> <frames> <reel id> <file name> [draft]
# draft: half size, one file, with the mix if it is there. encode: only write the two copies again from the finished render. Needs REMOTION_BROWSER on machines without a downloadable browser. Finished pieces are kept until the film is joined.
set -euo pipefail
exec < /dev/null   # ffmpeg reads keys from the terminal otherwise, also in the background
entry="$1" comp="$2" n="$3" id="$4" name="$5" mode="${6:-final}"
root="$(cd "$(dirname "$0")/.." && pwd)"
out="$root/out/v4"; mkdir -p "$out/final"
bx=(); [ -n "${REMOTION_BROWSER:-}" ] && bx=(--browser-executable "$REMOTION_BROWSER" --chrome-mode chrome-for-testing)
raw="$out/${id}_$([ "$mode" = draft ] && echo draft || echo final).mp4"
if [ "$mode" != encode ]; then
if [ "$mode" = draft ]; then set_=(--scale=0.5 --image-format=jpeg --crf=14); else set_=(--image-format=png --crf=5); fi
cd "$root/studio"
# A piece that hangs is stopped and rendered again, and a piece counts only with all its frames: up to 1.5 s a frame is slow but alive.
piece() {
  for try in 1 2 3; do
    timeout -k 5 $((60 + ($3 - $2 + 1) * 3 / 2)) bunx remotion render "$bundle" "$comp" "$out/${id}_$mode$1.mp4" --frames=$2-$3 --gl=angle --concurrency=2 --muted --log=error --timeout=120000 "${set_[@]}" ${bx[@]+"${bx[@]}"} > "$out/${id}_$mode$1.log" 2>&1 || true
    [ "$(ffprobe -v error -count_packets -select_streams v -show_entries stream=nb_read_packets -of csv=p=0 "$out/${id}_$mode$1.mp4" 2>/dev/null | tr -d ,)" = $(($3 - $2 + 1)) ] && return 0
  done
  echo "piece $1 failed, see $out/${id}_$mode$1.log" >&2; return 1
}
# One bundle for all pieces: three bundlers at once on one cache can hang. Pieces of an earlier run must not be joined in.
rm -f "${out:?}/${id:?}_$mode"[012].mp4 "$raw"
bundle="${out:?}/${id:?}_bundle"; trap 'rm -rf "${bundle:?}"' EXIT
node bundle.mjs "$entry" "$bundle" > "$out/${id}_bundle.log" 2>&1 || { cat "$out/${id}_bundle.log" >&2; exit 1; }
pids=(); parts=3; step=$(( (n + parts - 1) / parts )); : > "$out/${id}_$mode.txt"
for ((k = 0; k < parts; k++)); do
  a=$((k * step)); b=$((a + step - 1)); [ $b -ge $n ] && b=$((n - 1))
  piece "$k" "$a" "$b" &
  pids+=($!); echo "file '${id}_$mode$k.mp4'" >> "$out/${id}_$mode.txt"
done
for p in "${pids[@]}"; do wait "$p" || exit 1; done
ffmpeg -nostdin -v error -y -f concat -safe 0 -i "$out/${id}_$mode.txt" -c copy "$raw"
fi
if [ "$mode" = draft ]; then   # the draft carries the mix if there is one
  if [ -f "$out/${id}_mix.wav" ]; then ffmpeg -nostdin -v error -y -i "$raw" -i "$out/${id}_mix.wav" -map 0:v -map 1:a -c:v copy -c:a aac -b:a 160k -shortest "$out/${id}_sounding.mp4" && mv "$out/${id}_sounding.mp4" "$raw"; fi
  echo "$raw"; exit
fi
col=(-pix_fmt yuv420p -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv -movflags +faststart)
# The renderer writes the older bt601 matrix without saying so. Convert, do not just relabel, or every green turns teal.
vf="scale=in_color_matrix=bt601:out_color_matrix=bt709:in_range=tv:out_range=tv:flags=accurate_rnd+full_chroma_int:sws_dither=ed"
# GRAIN=3 lays a still, fine noise over plain grounds, so that soft shadows do not break into steps.
[ -n "${GRAIN:-}" ] && vf="$vf,noise=alls=$GRAIN"
# The encoder adds up to a decibel of peak at low rates, so the limit sits lower here than in the mix.
af="alimiter=limit=0.72:attack=2:release=60:level=false"
x="aq-mode=3:aq-strength=1.1:deblock=-1,-1:chroma-qp-offset=-4"
ffmpeg -nostdin -v error -y -i "$raw" -i "$out/${id}_mix.wav" -map 0:v -map 1:a -vf "$vf" -af "$af" -c:v libx264 -preset slow -crf 15 -maxrate 7600k -bufsize 14M -x264-params "$x" "${col[@]}" -c:a aac -b:a 192k -shortest "$out/final/$name.mp4"
# Flat pictures are small: when the good copy already fits, the Drive copy is the same picture with lighter sound. Otherwise two passes to size.
if [ "$(stat -c %s "$out/final/$name.mp4")" -lt 6400000 ]; then
  ffmpeg -nostdin -v error -y -i "$out/final/$name.mp4" -i "$out/${id}_mix.wav" -map 0:v -map 1:a -c:v copy -af "$af" -c:a aac -b:a 96k -shortest -movflags +faststart "$out/final/$name-drive.mp4"
else
sec=$(python3 -c "print($n/30)"); rate=$(python3 -c "print(int((5.9e6*8/($n/30)-100e3)/1000))")
for pass in 1 2; do
  o=("$out/final/$name-drive.mp4"); [ $pass = 1 ] && o=(-f null /dev/null)
  ffmpeg -nostdin -v error -y -i "$raw" -i "$out/${id}_mix.wav" -map 0:v -map 1:a -vf "$vf" -af "$af" -c:v libx264 -preset slow -b:v ${rate}k -pass $pass -passlogfile "$out/${id}_2p" -x264-params "$x" "${col[@]}" -c:a aac -b:a 96k -shortest "${o[@]}"
done
fi
ls -l "$out/final/$name.mp4" "$out/final/$name-drive.mp4"

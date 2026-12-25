#!/usr/bin/env bash
# film.sh <dir> <scale> <spp> <processes>: all frames, taken up again where it stopped; processes that die are started again
cd "$(dirname "$0")"; PY=/opt/flapenv/bin/python; D=$1; mkdir -p "$D"
for k in $(seq 0 $(($4 - 1))); do
  ( for try in 1 2 3 4 5 6; do $PY render.py --out "$D" --scale $2 --spp $3 --thr .03 --threads $((4 / $4)) --part $k/$4 && break; sleep 3; done ) >> "$D/log$k.txt" 2>&1 &
done; wait; echo DONE > "$D/done.txt"

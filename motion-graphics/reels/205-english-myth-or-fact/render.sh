#!/bin/bash
# full-size film with four processes; run again to go on after a stop, or delete single frames to make them new
cd "$(dirname "$0")/../.."; PY=${PY:-/opt/bl/v/bin/python}
for i in 0 1 2 3; do LP_NUM_THREADS=1 PART=$i/4 $PY reels/205-english-myth-or-fact/film.py film $@ > out/verdict/205/part$i.log 2>&1 & done; wait

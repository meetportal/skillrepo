#!/bin/bash
# Scans (Poly Haven, CC0), fonts (OFL) and the Blender models for film 221. PY must have bpy numpy opencv-python-headless pillow scipy moderngl fonttools brotli
set -e; HERE=$(cd "$(dirname "$0")" && pwd); W=${GPS_WORK:-$HERE/../../../out/221}; PY=${PY:-python3}; mkdir -p "$W/ph" "$W/fonts"
B=https://dl.polyhaven.org/file/ph-assets
get() { [ -s "$2" ] || curl -fsS -m 90 -H 'User-Agent: generic-client' -o "$2" "$1"; }
for t in cliff_side gravelly_sand asphalt_02; do for m in diff nor_gl; do get $B/Textures/jpg/2k/$t/${t}_${m}_2k.jpg "$W/ph/${t}_$m.jpg"; done; done
for h in kloofendal_48d_partly_cloudy_puresky belfast_sunset_puresky; do get $B/HDRIs/hdr/2k/${h}_2k.hdr "$W/ph/$h.hdr"; done
cd "$W/fonts"
for p in "anton anton-latin-400-normal Anton" "overpass overpass-latin-800-normal Overpass-ExtraBold"; do set -- $p; [ -s $3.ttf ] && continue; rm -rf $1; mkdir $1; npm pack -s @fontsource/$1 >/dev/null; tar xzf fontsource-$1-*.tgz -C $1; $PY -c "from fontTools.ttLib import TTFont;f=TTFont('$1/package/files/$2.woff2');f.flavor=None;f.save('$3.ttf')"; done
cd "$HERE/.."; $PY make_vans.py "$W/vans.npz"; $PY make_letters.py "$W/letters.npz" "$W/fonts" Anton.ttf

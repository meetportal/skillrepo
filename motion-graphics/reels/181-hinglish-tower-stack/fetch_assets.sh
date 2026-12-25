#!/usr/bin/env bash
# Poly Haven (CC0) scans and models plus the drawn tile. Usage: fetch_assets.sh <folder>   (then SET181_ASSETS=<folder>)
set -e; H="$(cd "$(dirname "$0")" && pwd)"; mkdir -p "$1"; cd "$1"
python3 "$H/fetch_polyhaven.py" 2k planter_pot_clay potted_plant_01 potted_plant_04 brass_pot_02 vintage_day_bed \
  blue_plaster_weathered yellow_plaster white_plaster_rough_01 blue_painted_planks painted_plaster_wall
[ -f tiles/tile_col.jpg ] || /opt/towerenv/bin/python "$H/tiles.py" tiles

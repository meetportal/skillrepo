#!/bin/bash
# looks.sh jobs scale spp
cd "$(dirname "$0")"; /opt/flapenv/bin/python look.py "$@" 2>&1 | grep -vE "^(Fra|Saved|INFO)|^ *$|^[0-9:.]+ +(render|\|)"

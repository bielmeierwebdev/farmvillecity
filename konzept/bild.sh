#!/bin/sh
# Wandelt docs/bilder/<name>.svg in PNG um: bild.sh <name> <breite,hoehe>
D="$(cygpath -m "$PWD")"; "/c/Program Files (x86)/Microsoft/Edge/Application/msedge.exe" --headless --disable-gpu --hide-scrollbars --user-data-dir="$(cygpath -m "${TMPDIR:-/tmp}")/edge-$1" --window-size=$2 --screenshot="$D/docs/bilder/$1.png" "file:///$(echo "$D" | sed 's/ /%20/g')/docs/bilder/$1.svg" >/dev/null 2>&1

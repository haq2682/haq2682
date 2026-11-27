#!/usr/bin/env bash
# Renders one generated SVG to a PNG with headless Chrome: preview.sh <name.svg> <out.png> <width> <height>
cd "$(dirname "$0")/.."
google-chrome --headless=new --disable-gpu --hide-scrollbars --window-size="$3,$4" --virtual-time-budget=3500 --screenshot="$2" "file://$PWD/generated/$1" 2>/dev/null

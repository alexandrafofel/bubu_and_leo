#!/bin/bash
# Packs Three.js once into ../three.iife.js (window.THREE), only the names in entry.js. Needs node and internet (npm) once.
set -e
cd "$(dirname "$0")"
VER=0.187.0
[ -d node_modules/three ] || npm install --no-save --silent three@$VER esbuild
npx esbuild entry.js --bundle --minify --format=iife --global-name=THREE --legal-comments=none --outfile=tmp.js
{ echo "/* Three.js $VER (MIT). Packed by tools/three/build-three.sh: do not edit."; echo; sed 's#\*/#* /#g' node_modules/three/LICENSE; echo "*/"; cat tmp.js; } > ../three.iife.js
rm tmp.js
wc -c ../three.iife.js

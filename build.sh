#!/bin/bash
# Builds the single playable file game/bubu-si-leo-ouale-de-aur.html from the files in src/.
# The order of FILES matters: every file may only use names defined in the files before it
# (or inside functions that run later). See docs/02-arhitectura.md.
set -e
cd "$(dirname "$0")"
OUT=game/bubu-si-leo-ouale-de-aur.html
FILES="src/01-config.js src/015-lang.js src/016-art-data.js src/0165-fete-data.js src/017-voci-data.js src/018-intro-voci.js src/0185-george-voci.js src/019-animale-sunet.js src/02-core.js src/03-audio.js src/04-input.js src/05-chars.js src/055-lupta.js src/06-level.js src/065-mech.js src/07-play.js src/075-duel.js src/076-pets.js src/077-faces.js src/078-cave-live.js src/079-winter.js src/0795-thief.js src/085-draw3d.js src/08-draw.js src/09-screens.js src/10-main.js"
mkdir -p game tests/tmp
cat src/00-head.html > $OUT
# Three.js (the 3D world, docs/29-plan-3d.md) in its own script before the game: the game script must start with 'use strict'
cat tools/three.iife.js >> $OUT
printf '\n</script>\n<script>\n' >> $OUT
for f in $FILES; do cat "$f" >> $OUT; done
printf '\n</script>\n</body>\n</html>\n' >> $OUT
# syntax check: the same code as one plain script
cat $FILES > tests/tmp/all.js
node --check tests/tmp/all.js
wc -c $OUT | awk '{print "built", $1, "bytes"}'

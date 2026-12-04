# Fetele personajelor (I13, 4 decembrie 2026)

Model: `google/nano-banana-2.1`, 1K, cu imaginea de intrare (`pregatire.py`) ca `image_urls`; Boon si Killer `1:1`, George `4:5`. 33 de unitati o imagine.

Inceputul fiecarui prompt (George: si "the same party hat"):

    Edit this exact picture. Keep everything else exactly identical: the same character, the same pose, the same position and size in the frame, the same colours, the same painted texture, the same lighting, the same flat cream background, the same framing. Change ONLY the face: <SCHIMBAREA> Nothing else changes.

Schimbarile (fiecare varianta, `art/krea-ref/fete/<nume>_<varianta>.jpg`):

- Boon: `blink` (ochiul inchis, cu gene), `up`, `down`, `back` (pupila sus, jos, inapoi), `talk_a` ('AAH', limba roz), `talk_o` ('OOH'), `talk_e` (pe jumatate), `happy`, `angry`, `scared`, `sad`, `dizzy` (spirala in ochi).
- Killer: `blink`, `left`, `right`, `up`, `down`, `talk_a`, `talk_o`, `talk_e`, `happy`, `angry`, `scared`, `sad`, `dizzy`. Pentru `left` si `right` a trebuit un prompt mai apasat: "Change ONLY the pupils: he is now looking sideways, far to the LEFT side of the picture. In BOTH big white googly eyes the dark pupil moves all the way to the left edge of the white, touching it, so a big crescent of white shows on the right side of each pupil. The eye whites keep their shape and size."
- George: `blink`, `up`, `down`, `shut` (falcile inchise), `roar` (falcile larg deschise), `laugh`, `angry`, `hurt` ('ouch'), `dizzy`.

Textele exacte ale tuturor variantelor sunt in `tools/expresii/variante.json` (`prefix` + varianta + `suffix`; la Killer `left`/`right` prefixul se termina cu "Change ONLY "). Pasii:

    python3 tools/expresii/pregatire.py art/krea-ref/fete     # intrarile (<nume>.png; aici pastrate ca .jpg) si tools/expresii/geom.json
    # Krea: o imagine pe varianta, salvata ca art/krea-ref/fete/<nume>_<varianta>.jpg
    python3 tools/expresii/fete.py                           # art/krea/face_<nume>.png si src/0165-fete-data.js
    python3 tools/pack-art.py && ./build.sh

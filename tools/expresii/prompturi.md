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

# Mersul filmat (4 decembrie 2026)

Model: `bytedance/seedance-2-5`, 480p, 5 s, cu imaginea jocului ca prima imagine (cam 380 de unitati un clip). Un clip pe personaj: Boon, Killer spre dreapta, Killer spre stanga (imaginea lui intoarsa, fara scrisul oglindit), George.

Ideea prompturilor (textul exact nu s-a pastrat): personajul merge pe loc, vazut din profil, camera fixa, fond verde plin (chroma), un mers natural, picioarele trec unul prin fata celuilalt, bratele se leagana, capul sta drept, fara umbra pe jos, fara alte obiecte, aceeasi pictura si aceleasi culori. Pentru George o a doua incercare a cerut coada vizibila; a ascuns-o tot si a pus umbra: s-a pastrat primul clip.

Pasii:

    python3 tools/animale/cadre.py <clip.mp4> <dir>            # cadrele, fara verde
    python3 tools/expresii/mers.py boon <dir> --n 12            # art/krea/walk_boon.png; scrie randul pentru CONFIG.look.face.walk
    python3 tools/expresii/mers.py killer <dir> --n 12 --name walk_killer_r --olive
    python3 tools/expresii/mers.py killer <dir> --n 12 --name walk_killer_l --olive
    python3 tools/expresii/mers.py george <dir> --n 12 --ax 0.55 --olive
    python3 tools/expresii/coada.py                            # art/krea/george_tail.png
    python3 tools/pack-art.py && ./build.sh

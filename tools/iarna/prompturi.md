# Iarna pe nivelul 1 (5 decembrie 2026): imaginile si filmele Krea

## Imaginile

Model: `google/nano-banana-pro`, 2K, o foaie cu mai multe lucruri (cam 111 unitati o foaie).

1. **Decorul** (`art/krea-ref/iarna-decor.png`). Sursa: cele sase imagini de vara ale nivelului 1 (`l1_tree1`, `l1_tree2`, `l1_spark`, `l1_rock`, `l1_bush`, `l1_flowers`), 3 x 2, pe magenta `#E600E6`. Cererea: aceeasi forma, marime si pictura; caciuli moi de zapada pe copaci, pe piatra si pe tufa, putina zapada pe floarea care lumineaza, ghiocei intr-un movilit de zapada in locul florilor. Zapada crem cu umbre violet, fara gri, fara contur negru. `python3 tools/iarna/decor.py` le taie in `art/krea/l1w_*.png` (cat de late erau cele de vara).
2. **Monstrii cu patine si schiuri** (`art/krea-ref/iarna-monstri.png`). Sursa: `kid_penguin`, `kid_bat`, `kid_boy`, `kid_cyclops`, 2 x 2, inalti de 560 de pixeli, pe verde `#00B140`. Cererea: aceiasi monstri; patine albe si un fular (pinguinul), patine roz (liliacul), schiuri rosii de lemn, bete si o caciula cu mot (baiatul), schiuri lila si bete (ciclopul). `python3 tools/iarna/monstri.py` scrie `art/krea/kid_<nume>_skate.png` / `_ski.png`.

3. **Melcul pe sanie** (`art/krea-ref/iarna-sanie.png`). Sursa: `melc` pe albastru `#143CEB` (melcul e verde), 460 de pixeli. Cererea: acelasi melc, pe o sanie mica de lemn, cu un fular rosu cu crem. `python3 tools/iarna/albastru.py --still art/krea-ref/iarna-sanie.png melc_sled 286`.

## Filmele

Model: `bytedance/seedance-2-5`, 720p, 5 s, 1:1, aceeasi imagine ca prima si ultima imagine (bucla), pe verde (cam 856 de unitati un clip). Imaginea de pornire: sfertul din foaia monstrilor, sau imaginea jocului pusa pe verde (eroii, George).

Ideea prompturilor (textul exact e in istoricul Krea):

- **Patinatorii** (pinguinul, liliacul): patineaza pe loc, ca pe o banda nevazuta, pasi lungi alternati, corpul se leagana, bratele (aripile) tin echilibrul. Camera fixa, personajul in mijloc, aceeasi pictura, fond verde plin, fara gheata, fara umbra. Ultimul cadru e primul.
- **Schiorii** (baiatul, ciclopul): schi fond pe loc, impinge cu betele, schiurile alunecă pe rand inainte si inapoi.
- **Caderea** (Boon, Killer): sta in picioare, alunecă pe gheata, cade usor pe fund cu o fata mirata, steluțe, scutura din cap, zambeste si se ridica la fel ca la inceput. Comic, nimeni nu se loveste.
- **Melcul pe sanie** (pe albastru): merge cu sania pe loc, sania salta pe mici denivelari, melcul zambeste, fularul flutura. `python3 tools/iarna/albastru.py clip.mp4 DIR` in loc de `cadre.py`.
- **George**: ia zapada, face un bulgare, il arunca inainte, revine.

Pasii:

    python3 tools/animale/cadre.py clip.mp4 DIR                       # cadrele, fara verde
    python3 tools/iarna/foaie.py DIR --still kid_penguin_skate --name anim_skate_penguin --n 16 --range 0:120
    python3 tools/iarna/foaie.py DIR --still boon --name fall_boon --n 20 --range I:J --fixed
    python3 tools/pack-art.py && ./build.sh

`foaie.py` scrie randul pentru `CONFIG.winter.films` (`n`, `cell`, `floor`). `stride` (monstrii) si `dur` (George) se pun de mana.

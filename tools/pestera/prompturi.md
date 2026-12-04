# Pestera vie: prompturile Krea (4 decembrie 2026)

Model: `bytedance/seedance-2-5`, 480p, 4 s, `aspect_ratio: 1:1`. `start_image` si `end_image` sunt aceeasi imagine (facuta de `pregatire.py`), ca bucla sa se reia fara salt. Cam 304 unitati un clip. Clipurile nu stau in repo; raman foile `art/krea/anim_cave_*.png`.

Inceputul comun: "@Image1 as the first frame and @Image2 as the last frame (the same picture, so the clip loops seamlessly)." Sfarsitul comun: "Background: perfectly flat uniform solid chroma green, unchanged in every frame, no glow, no light rays, no particles, no shadow, no vignette on the green." si o linie "Constraints" care repeta camera fixa si ce are voie sa se miste.

- `cave_tree1`: "A cluster of magic cave crystals, hand-painted storybook illustration style ... Locked static camera ... The crystals stay perfectly still in place and keep their exact shape, outline and size. Only the light inside them moves: a dramatic wave of bright inner light rises from the base up through each crystal, the facets flare brighter one after another, bright white glints flash across the facet edges, the crystals' colors (cyan, blue, violet, pink) glow more saturated at the peak, then the light settles back to exactly the starting look. Magical, cinematic, epic shimmer."
- `cave_spark`: la fel, "a dramatic pulse of bright inner light travels from the bottom tip up to the top of each crystal like a heartbeat ... the blue and pink glow deepen at the peak".
- `cave_shroom`: "It breathes: the cap swells a little and bobs up and down once, wobbling like jelly, the round spots on the cap light up warm golden one after another and glow brightly, then dim back". Fara spori.
- `cave_sun`: "It shines like a little sun: a bright warm pulse grows from its center, the gem flares golden white, the pointed rays glow and stretch outward a little then pull back". Filmul a pus si raze pe fundal; ele cad la taiere (`--mode mask`), lumina lor o face harta de lumina.

Pasii:

    python3 tools/pestera/pregatire.py /tmp/in cave_tree1 cave_spark cave_shroom cave_sun     # imaginile de pornire, tools/pestera/geo.json
    # Krea: cate un clip pe imagine
    python3 tools/pestera/cadre.py tree1.mp4 cave_tree1 --n 32
    python3 tools/pestera/cadre.py spark.mp4 cave_spark --n 32
    python3 tools/pestera/cadre.py shroom.mp4 cave_shroom --n 32 --mode key --pad 0.25
    python3 tools/pestera/cadre.py sun.mp4 cave_sun --n 32
    # randul scris de cadre.py intra in CONFIG.look.caveLive.items (cu `col`, culoarea luminii)
    python3 tools/pack-art.py && ./build.sh

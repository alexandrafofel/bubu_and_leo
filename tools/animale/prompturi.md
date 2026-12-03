# Clipurile lui Câine si ale Lolei (Krea, Seedance 2.5, 480p, 5 s, 16:9)

Fiecare clip are imaginea aprobata a animalului ca referinta (`reference_images`: `art/krea-ref/caine-3d.jpg` sau `lola-3d.jpg`) si promptul de mai jos. Clipurile nu stau in repo; raman cadrele alese (`art/krea/anim_*.png`) si sunetele (`tools/animale/sunete/*.mp3`).

Partea comuna, cainele (`{DOG}`):

    @Image1's dog as the subject: the very same dog, identical red-golden fur, white chest patch, dark ears, brown collar and proportions, same realistic 3D render look.
    Scene: an empty chroma-key studio. The whole background and the floor are one flat uniform pure green, no texture, no horizon line, no props.

Partea comuna, pisica (`{CAT}`):

    @Image1's cat as the subject: the very same young cat, identical lilac-grey short fur with faint tabby stripes, big amber eyes, pink inner ears, long striped tail and proportions, same realistic 3D render look.
    Scene: an empty chroma-key studio. The whole background and the floor are one flat uniform pure green, no texture, no horizon line, no props.

Sfarsitul comun (`{END}`, cu "dog"/"cat"):

    Camera: locked static camera at the dog's shoulder height, full shot, the whole dog with tail and paws always inside the frame with wide margin on all sides. No zoom, no pan, no cuts.
    Light: flat even studio light, no cast shadow, no contact shadow on the floor, no motion blur.
    Constraints: one continuous shot; same size and centered; natural realtime; the background stays pure flat green; no shadows; no text.

| Clip | Actiunea (`Action:`) si sunetul (`Audio:`) |
|---|---|
| mers | walks at a steady natural pace toward the right, three-quarter side view facing right, as if on an invisible treadmill: a clear regular four-beat walk cycle [...]. The body stays at exactly the same spot in the center of the frame. Audio: NO MUSIC, only paw steps. |
| fuga | runs at a fast gallop toward the right [...] as if on an invisible treadmill: a clear regular gallop cycle, body stretching out and gathering [...]. Audio: NO MUSIC, only fast paw steps. |
| respira | stands still on all four legs and breathes: the chest and belly rise and fall clearly with every breath, tail wags (sways), blinks. All four paws stay planted. Does not walk and does not sit. Audio: NO MUSIC. |
| latra | stands and barks three times, one bark every second: head thrusts forward and up, the mouth snaps wide open, the chest jolts. Audio: NO MUSIC, no room echo. Only three clear friendly barks of a medium-size dog, recorded close and clean. |
| miauna | stands and meows twice, mouth wide open. Audio: NO MUSIC, no room echo. Only two clear sweet meows of a young cat, recorded close and clean. |

Reguli care au mers: "as if on an invisible treadmill" si "stays at exactly the same spot" tin animalul pe loc; "pure green" + "no shadow" dau un fundal usor de scos; fara cuvintele "slow", "gentle", "soft" (dau miscare incetinita). Contul are voie la un singur clip video o data: se trimit pe rand.

## Cum s-au facut benzile si sunetele (1 decembrie 2026)

Clipurile au fost descarcate in `/tmp/pets/raw/` si taiate in cadre cu `cadre.py` (in `/tmp/pets/out/<clip>/`). Apoi, din radacina repo-ului:

    python3 tools/animale/banda.py dog idle  OUT/dog_idle  --ref                      # masoara cainele care sta (masura.json)
    python3 tools/animale/banda.py dog idle  OUT/dog_idle  --loop 4:100  --n 48
    python3 tools/animale/banda.py dog walk  OUT/dog_walk  --loop 19:38  --n 19       # ciclul gasit cu --loop auto
    python3 tools/animale/banda.py dog run   OUT/dog_run   --loop 69:82  --n 13
    python3 tools/animale/banda.py dog say0  OUT/dog_say   --loop 48:88  --n 20       # trei latraturi
    python3 tools/animale/banda.py dog say1  OUT/dog_say   --loop 18:34  --n 8        # un latrat
    python3 tools/animale/banda.py lola idle OUT/lola_idle --ref
    python3 tools/animale/banda.py lola idle OUT/lola_idle --loop 4:100  --n 48
    python3 tools/animale/banda.py lola walk OUT/lola_walk --loop 37:60  --n 23
    python3 tools/animale/banda.py lola run  OUT/lola_run  --loop 10:30  --n 20
    python3 tools/animale/banda.py lola say0 OUT/lola_say  --loop 20:46  --n 13
    python3 tools/animale/banda.py lola say1 OUT/lola_say  --loop 66:90  --n 12
    python3 tools/animale/sunet.py RAW/dog_say.mp4  woof_0 2.0   3.667                # aceleasi secunde ca say0 (cadrul / 24)
    python3 tools/animale/sunet.py RAW/dog_say.mp4  woof_1 0.75  1.417
    python3 tools/animale/sunet.py RAW/lola_say.mp4 meow_0 0.833 1.917
    python3 tools/animale/sunet.py RAW/lola_say.mp4 meow_1 2.75  3.75
    python3 tools/animale/pack-sunete.py && python3 tools/pack-art.py && ./build.sh

Numarul de cadre (`--n`) al fiecarei benzi se scrie in `CONFIG.pets.anim` (`src/01-config.js`). `tests/animale.js` pica daca nu se potrivesc.

Cost: 8 clipuri x 380 de unitati Krea = 3043 de unitati (cam 7,60 dolari la pretul celui mai mic pachet).

## Puii Lolei: ghem si salt (2 decembrie 2026)

Model `google/nano-banana-2.1`, 21:9, 2K, referinta `art/krea-ref/pui-lola-3d.jpg`. Fundalul scos cu Krea `remove_background` (Photoroom). Apoi:

    python3 tools/animale/pui.py GHEM_FARA_FUNDAL.png ghem     # art/krea/pet_kitball0..4.png
    python3 tools/animale/pui.py SALT_FARA_FUNDAL.png salt     # art/krea/pet_kitleap0..4.png
    python3 tools/pack-art.py && ./build.sh

Ghem:

    The same five kittens from the reference image, in the same order left to right (striped orange tabby, beige, beige, lilac-grey with white chest and white paws, striped orange tabby), identical fur colors, faces, eyes and the same realistic soft 3D render look. Each kitten is now curled up into a tight round fluffy ball, lying on its side: head tucked in against its chest, paws folded in, the long tail wrapped all the way around the body, big eyes open and happy. Each kitten is a compact almost perfect sphere. The five kitten balls stand in one straight row, evenly spaced, with wide empty space between them, all the same size, each fully inside the frame. Background: one flat plain uniform cream color (#F4EEE2), no floor line, no shadows, no sparkles, no props, no text.

Salt:

    The same five kittens from the reference image, in the same order left to right (...), identical fur colors, faces, eyes and the same realistic soft 3D render look. Each kitten is now caught mid-air in a big joyful flying leap toward the right, seen exactly from the side, facing right: body fully stretched out long and horizontal, both front legs reaching far forward with paws open, both hind legs stretched straight back, the tail stretched straight out behind, ears forward, mouth open in a happy little cry, eyes looking right. Like a superhero flying pose. The five leaping kittens are placed in one straight row, evenly spaced, not touching, all the same size, each fully inside the frame with margin. Background: one flat plain uniform cream color (#F4EEE2), no floor, no shadows, no motion lines, no sparkles, no props, no text.

In foaia cu salturi labele unui pui si coada urmatorului se suprapun pe orizontala: de aceea `pui.py` cauta bucatile care nu se ating, nu coloanele goale.

## Câine ridica piciorul si focul (I6, 3 decembrie 2026)

Clipul `dog_pee` (Seedance 2.5, 480p, 5 s, 16:9, referinta `caine-3d.jpg`, 380 de unitati): `{DOG}`, apoi

    Action: the dog stands on all four legs in three-quarter side view facing right. At 1 second he lifts his hind leg nearest to the camera high up and out to the side, exactly like a male dog marking a tree: the raised hind leg bent at the knee, paw clearly in the air at hip height, body leaning a little toward the other side, tail up, a proud happy face looking back over his shoulder. He holds this raised-leg pose still from 1.7 to 3.7 seconds, only breathing and wagging the tail. At 3.7 seconds he puts the leg back down on the floor and stands normally on all four legs until the end. His three other paws stay planted on the same spot the whole time; he never walks, never sits, never turns around.

si `{END}` cu "Audio: NO MUSIC, silence." si "nothing on the floor". Nu se cere nimic despre pipi: jetul il deseneaza jocul.

    python3 tools/animale/cadre.py RAW/dog_pee.mp4 OUT/dog_pee
    python3 tools/animale/banda.py dog pee OUT/dog_pee --frames 6,8,10,12,14,16,18,22,30,38,46,54,62,70,78,86,94,96,98,100,102,104,106,108 --scale 0.4058

Focul (google/nano-banana-2.1, 21:9, 2K, 44 de unitati), salvat ca `art/krea-ref/foc-krea.png`:

    A flipbook sprite sheet for a children's animated video game: eight frames of the very same small cartoon campfire flame, one flame per frame, in one straight horizontal row, evenly spaced, with wide empty space between them, all the same size and standing on the same invisible baseline. Read left to right, the eight frames are one smooth looping flicker cycle: the flame sways a little to the left, rises tall, splits into two tongues, licks to the right, shrinks and gathers, sways left again, so the last frame flows back into the first. Style: stylized 3D animated feature film fire, like a Pixar movie: soft rounded volumetric tongues of flame with smooth curves, a bright warm cream-gold core at the bottom, glowing orange body, soft rose-pink and coral tips, a few tiny round glowing embers floating just above each flame. Friendly and cozy, not scary. No smoke, no wood, no logs, no ground. Background: one flat pure solid black (#000000), no glow spill on the background beyond the soft edge of each flame, no text, no frame borders, no labels, no numbers.

    python3 tools/animale/foc.py
    python3 tools/pack-art.py && ./build.sh

## Lola ridica coada si norul partului (I5, 3 decembrie 2026)

Facute pe 3 decembrie 2026, dupa ce proprietara a cumparat unitati. Fara ele jocul merge tot: Lola se apleaca pe labele din fata (`anim.lola.fart: null`) si norul e pictat din cercuri (`fartPuff`).

Clipul `lola_fart` (Seedance 2.5, 480p, 5 s, 16:9, referinta `lola-3d.jpg`, 380 de unitati): `{CAT}`, apoi

    Action: the cat stands on all four legs in three-quarter side view facing right. At 1 second she lowers her chest and front paws a little and pushes her hindquarters up high, lifting her long tail straight up and stiff like a flagpole, the tip curling, exactly like a cat that is about to spray or show off its back: hind legs straight, back end clearly higher than the head. Her face turns back over her shoulder toward the camera with a cheeky, mischievous, very proud little grin and half-closed eyes. She holds this tail-up pose still from 1.7 to 3.7 seconds, only the tail tip twitching. At 3.7 seconds she lowers her tail and her back end and stands normally on all four legs until the end. Her four paws stay planted on the same spot the whole time; she never walks, never sits, never turns around.

si `{END}` cu "cat", "Audio: NO MUSIC, silence." si "nothing on the floor". Nu se cere nimic despre nor: norul il deseneaza jocul.

    python3 tools/animale/cadre.py RAW/lola_fart.mp4 OUT/lola_fart
    python3 tools/animale/banda.py lola fart OUT/lola_fart --frames 20,22,24,26,28,30,32,40,48,56,64,72,80,88,96,102,104,106,108,110,112,114,116,120
    # in src/01-config.js: anim.lola.fart = { n: 24, up: [0, 6], down: [16, 23], fps: 8 } (scara masurata: 0.376)

Norul (google/nano-banana-2.1, 21:9, 2K, 44 de unitati), salvat ca `art/krea-ref/nor-krea.png`:

    A flipbook sprite sheet for a children's animated video game: eight different small cartoon gas puffs, one puff per frame, in one straight horizontal row, evenly spaced, with wide empty space between them, all about the same size. Each puff is a soft round fluffy cloud made of three to five overlapping bulges, each a slightly different shape, like a cute cartoon fart cloud. Style: stylized 3D animated feature film, like a Pixar movie: soft volumetric cotton-candy look, pale minty spring-green and soft lime body, creamy yellow-green highlights on top, a slightly deeper sage green underneath, a faint glow. Friendly and funny, not gross. No faces, no stink lines, no particles. Background: one flat pure solid black (#000000), no glow spill on the background beyond the soft edge of each puff, no text, no frame borders, no labels, no numbers.

    python3 tools/animale/nor.py          # art/krea/anim_fart.png (8 pufuri)
    python3 tools/pack-art.py && ./build.sh

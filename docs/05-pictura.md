# 05. Pictura (`src/02-core.js`)

Cererea: "Everything should look hand-painted, like a watercolor/gouache illustration from a children's book. No hard black outlines, no pixel art, no flat vector look." Fisierul acesta are uneltele care fac asta posibil. Restul jocului le foloseste ca pe niste pensule.

## Constante si matematica

| Nume | Valoare | Ce este |
|---|---|---|
| `TAU` | 2 x PI | Un cerc intreg, in radiani. |
| `W`, `H` | 1920, 1080 | Ecranul logic. Toate desenele ecranelor folosesc aceste unitati. |
| `CS` | 40 | Celula grilei din niveluri. 3200 / 40 = 80 de coloane, 1800 / 40 = 45 de randuri. |
| `clamp(v, a, b)` | | Tine `v` intre `a` si `b`. |
| `lerp(a, b, t)` | | Punctul de la fractia `t` intre `a` si `b`. |
| `dist(ax, ay, bx, by)` | | Distanta dintre doua puncte. |
| `ease(t)` | | Curba lina la ambele capete (pornire si oprire moale). |
| `easeOut(t)` | | Curba care porneste repede si se opreste moale. |
| `rng(seed)` | | Generator de numere aleatoare cu samanta (algoritmul mulberry32). Aceeasi samanta da aceleasi numere. |
| `hash(s, i)` | | Un numar intre 0 si 1 care depinde doar de `s` si `i`. Fara stare. |

De ce numere cu samanta: un nivel se genereaza din samanta lui, deci arata la fel de fiecare data. Copiii recunosc locurile. `hash` este folosit pentru lucruri desenate in fiecare cadru (tremurul marginilor, cascada) care trebuie sa arate la fel in cadre succesive, altfel ar palpai.

## Culori

| Nume | Ce face |
|---|---|
| `hex(h)` | Transforma `#RRGGBB` in `[r, g, b]`. Tine minte rezultatele (`_hexCache`), pentru ca e apelata de mii de ori pe cadru. |
| `rgba(h, a)` | Culoarea hex cu transparenta `a`, ca text pentru canvas. |
| `mix(h1, h2, t)` | Amestec intre doua culori. |
| `shade(h, t)` | `t` negativ intuneca, `t` pozitiv deschide. |
| `SHADOW` | `#6A4270`, culoarea tuturor umbrelor. |

Decizia importanta: `shade` nu intuneca spre negru. Intuneca spre violet cald `#5A3550` si deschide spre crem `#FFF6E0`. Cererea: "Shadows in warm violet or brown, never gray or black." Asa orice culoare intunecata ramane calda, chiar daca cineva alege mai tarziu o culoare noua.

## Pensulele

### `blobPath(c, x, y, rx, ry, seed, wob, n)`

Forma de baza a tot jocului: o elipsa cu margini putin neregulate. Alege `n` puncte pe elipsa (implicit 10), muta fiecare cu pana la `wob` (implicit 7%) din raza, apoi le uneste cu curbe patratice prin mijlocul segmentelor. Rezultatul e o forma moale, fara colturi, care pare desenata de mana.

`_bx`, `_by` sunt doua liste refolosite pentru puncte, ca sa nu creeze liste noi la fiecare apel (mai putin gunoi pentru memorie, mai putine sacadari).

### `wash(c, x, y, rx, ry, col, o)`

Tehnica acuarelei. Picteaza 3 straturi (`o.layers`) semi-transparente ale aceleiasi forme, fiecare putin mai mic (x 0.93 pe strat) si putin mutat. Apoi traseaza marginea intr-o nuanta mai inchisa (`shade(col, -0.35)`), cu transparenta 0.2. In acuarela adevarata pigmentul se aduna la marginea petei cand se usuca. Aceasta margine imita asta.

Optiuni: `a` (opacitatea totala, implicit 0.55), `layers`, `seed`, `wob` (implicit 0.1), `n` (puncte, implicit 12), `edge` (grosimea marginii, `0` = fara margine), `edgeA` (transparenta marginii).

### `puff(c, x, y, rx, ry, fill, seed, edge, wob)`

Forma opaca pentru personaje. O singura pata plina cu o margine colorata subtire (`rgba(120,70,80,0.28)`, un maro-violet transparent, nu negru). `fill` poate fi si un gradient. Personajele trebuie sa fie clare si citibile, deci nu sunt transparente ca fundalul.

### `soft(c, x, y, rx, ry, col, alpha, seed)`

Pata simpla, fara margine. Pentru pete, obraji, lumini.

### `brushLine(c, pts, width, col, alpha, seed)`

O linie de pensula prin puncte. Trei treceri, fiecare putin mai subtire (x 0.86) si cu punctele putin tremurate. Folosita pentru drumuri, poduri, sforile de felinare, liniile de deal.

## Hartia si lumina

### `makePaper()`

Genereaza o singura data (`PAPER`) o textura de hartie de 1920 x 1080:

1. Doua straturi de zgomot neted: unul mare (48 x 27 puncte) pentru pete largi, unul fin (320 x 180) pentru granulatie. Interpolarea e lina (`smoothstep`).
2. Plus zgomot aleator per pixel (+/- 3%).
3. Culoarea de baza `255, 249, 236` (crem), inmultita cu valoarea calculata (intre aproximativ 0.88 si 1).
4. 900 de fibre: linii mici curbe, jumatate maro foarte transparent (`rgba(150,110,90,0.05)`), jumatate albe (`rgba(255,255,250,0.07)`).

### `makeOverlay(tint, tintA, vig)`

Stratul pus peste tot ecranul, la fiecare cadru, cu `multiply`:

- hartia,
- o tenta calda (`tint` cu transparenta `tintA`),
- o vinieta radiala violet-maro (`rgba(125,74,96,vig)`), mai puternica spre colturi.

Fiecare nivel isi face overlay-ul lui: tenta merge de la crem `#FFF4E0` spre piersica `#FFC08C` pe masura ce se apropie apusul (`mix(..., L.skyT)`). Ecranul de start are `#FFE6BE`, festivalul `#C8A0B4`, boss-ul `#FFBE8C`.

De ce `multiply`: hartia intuneca usor tot ce e sub ea, exact cum pigmentul pe hartie reala lasa granulatia sa se vada. Albul ramane crem, nu alb pur.

## Cerul

### `SKY_KEYS` si `skyCols(t)`

Cerul trece prin cinci momente. Fiecare are culoarea de sus si de jos:

| t | Moment | Sus | Jos |
|---|---|---|---|
| 0.0 | dupa-amiaza | `#A9CFD0` albastru-verzui palid | `#F8E6BC` crem auriu |
| 0.4 | dupa-amiaza tarzie | `#CDD0B4` salvie | `#F7D29A` miere |
| 0.7 | lumina aurie | `#DDB79A` piersica | `#F5B983` portocaliu cald |
| 1.0 | apus | `#B88FA6` roz prafuit | `#F2A070` portocaliu |
| 1.3 | amurg | `#5A4C7C` violet | `#D0808A` roz |

`skyTOf(idx)` (in `06-level.js`) da fiecarui nivel un `t` intre 0 si 0.95. Asa "the sky slowly shifts toward sunset as the levels progress", cum cere specificatia. Boss-ul are 1.05, festivalul 1.28.

### `paintSky(c, x, y, w, h, t, seed, o)`

Gradientul de cer, 14 pete ude (tehnica "ud pe ud"), soarele (un halou radial plus o pata), norii (4 pete late per nor, nuanta spre roz la apus) si, dupa `t > 1.1`, 60 de stele mici. Soarele coboara pe masura ce `t` creste.

### `paintHills(c, x, yBase, w, hgt, t, seed, cols)`

Trei randuri de dealuri indepartate, fiecare din doua curbe sinusoidale. Spre apus culorile se amesteca cu un violet (`#C9A6B0` spre `#8E7AA0`). Departarea se face cu culoare, nu cu ceata gri.

## Text

### `text(c, str, x, y, size, col, o)`

Fara contur negru. In loc de contur: un halou crem (`rgba(255,246,224,0.85)`, grosime 20% din marime) si o umbra violet transparenta mutata putin in jos. Optiuni: `title` (fontul de titlu), `weight`, `align`, `base`, `halo` (0 = fara), `haloCol`, `shadow` (0 = fara).

### `wrapLines(c, str, maxW, size, title)`

Imparte un text in randuri care incap in `maxW`.

### `iconX(c, x, y, r, pulse)` si `richText(...)`

Butonul ✕ al controllerului, pictat: un disc crem cu un X albastru `#6D8FD0` (culoarea reala a lui ✕ pe DualShock este albastru deschis). `richText` scrie un text in care fiecare caracter ✕ este inlocuit cu aceasta iconita. Asa "Apasă ✕" arata butonul adevarat, nu un caracter din font. `align: 'left'` incepe textul la `x`.

### `starPath(c, x, y, r, rot)`

Conturul unei stele cu 5 colturi. Raza interioara este jumatate din cea exterioara.

## Sprite-uri si carduri

### `sprite(key, w, h, paint)`

Picteaza o data, foloseste de multe ori. La primul apel creeaza un canvas ascuns de 2 ori mai mare (pentru claritate la zoom) si apeleaza `paint`. Apoi intoarce mereu acelasi canvas. Folosit pentru ou, stea, con, gandacul care doarme, "z", portretele din HUD, cuibul mic din bara de progres.

De ce: o pictura in acuarela are multe straturi. Desenata de la zero de 60 de ori pe secunda pentru fiecare ou, jocul ar fi incetinit. Masurat: un cadru a scazut de la aproximativ 25 ms la 16 ms in Chrome fara placa video dupa ce am stampilat aceste lucruri.

### `card(c, x, y, w, h, col, seed)` si `paintCard(...)`

Panourile din meniuri si HUD. Forma este o "superelipsa" (un dreptunghi cu colturi foarte rotunjite) cu marginea putin tremurata. Patru straturi: umbra violet mutata in jos-dreapta, marginea inchisa, culoarea, o lumina deschisa sus. Fiecare combinatie de marime, culoare si samanta se picteaza o singura data si se pastreaza (`_cards`).

## Update 21 noiembrie 2026 (T6.1): o singura lumina, `lit()`

Nivelurile 7 - 12, eroii si George se picteaza in stilul nou: "diorama cu lumina" (`docs/24-sisteme-noi.md`, S7). Nivelurile 1 - 6 raman in acuarela, cum sunt.

### Cele doua lumini

Toata lumea e luminata la fel: o lumina calda din **stanga-sus** si o lumina rece de umplere din **dreapta-jos**. Sunt doua nume de sus, langa `SHADOW`:

| Nume | Culoarea | De unde vine |
|---|---|---|
| `KEY` | `#FFE2B0` | stanga-sus, calda |
| `FILL` | `#8FA8FF` | dreapta-jos, rece |
| `SHADOW` | `#6A4270` | umbrele, ca pana acum: violet cald, niciodata gri |

### `lit(c, path, col, o)`

Orice pictor al stilului nou trece prin ea, ca lumina sa cada la fel peste tot. Deseneaza cinci straturi, mereu in ordinea asta:

1. **Umbra aruncata** lipeste obiectul de pamant: o pata violet, alpha 0.28, mutata cu `(+0.35 x inaltime, +0.12 x inaltime)` si turtita la 0.4, desenata cu `multiply`.
2. **Umbra de contact**, o pata mai mica si mai inchisa (alpha 0.4), exact sub baza, ca obiectul sa nu pluteasca.
3. **Forma**, cu un gradient liniar: din stanga-sus culoarea deschisa cu 22%, spre dreapta-jos inchisa cu 28% si impinsa spre violet cu 10%. Aici se adauga si materialul, daca are (`o.mat`, de la T6.2).
4. **Lumina de margine**, pe dinauntru: calda (`KEY`, alpha 0.7) pe marginea de sus-stanga, rece (`FILL`, alpha 0.55) pe cea de jos-dreapta.
5. **Stralucirea**, doar pe materialele lucioase: o pata alba in treimea de sus-stanga. Cu cat `gloss` e mai mare, cu atat pata e mai mare si mai tare (alpha 0.6 la 0.9).

Ce primeste in `o`:

| Camp | Ce este |
|---|---|
| `x`, `y` | Punctul in care obiectul sta pe pamant: mijlocul bazei lui. |
| `w`, `h` | Cat e de lat si de inalt. Din ele se fac umbra si gradientul. |
| `gloss` | 0 la 1, cat de lucios e materialul. `0` = fara pata de stralucire. |
| `mat` | Pictorul materialului `(c, o)`, chemat inauntrul formei, peste gradient. Vine cu T6.2 si T6.3. |
| `seed` | Pentru tremurul pictat de mana al petelor. |
| `shadow` | `false` = fara umbre, nici aruncata, nici de contact. Pentru ce nu sta pe pamant: un os aruncat, un nor. |

`path` e o functie `(c)` care construieste conturul, un singur drum inchis. E chemata de cateva ori: o data pentru forma si inca de doua ori pentru lumina de margine.

**Lumina de margine, cum e facuta:** se taie la forma (`clip`) si se traseaza acelasi contur mutat putin. Mutat in jos-dreapta, din el se vede banda de pe marginea de sus-stanga; mutat in sus-stanga, banda de pe cea de jos-dreapta. Asa nu e nevoie de `shadowBlur`.

**Bugetul (S7.7):** `lit()` ruleaza la fiecare cadru, deci nu foloseste `createRadialGradient`, `createPattern` sau `shadowBlur`. Gradientul liniar e singurul permis acolo.

## Update 21 noiembrie 2026 (T6.2): materialele eroilor

`lit()` primeste acum si **materialul** obiectului. Un material da o textura peste forma (stratul 3 din `lit()`), taiata la contur, si luciul pe care il are in mod normal. Se alege dupa nume:

```js
lit(c, path, col, { x, y, w, h, mat: 'scale' });          // luciul vine din material: 0.3
lit(c, path, col, { x, y, w, h, mat: 'scale', gloss: 0 });  // un luciu al apelantului il bate pe al materialului
```

`o.mat` poate fi si o functie `(c, o, path)`, pentru un material facut pe loc. Un nume care nu exista scrie o singura data o eroare in consola (nu la fiecare cadru) si desenul merge mai departe fara textura.

Materialele sunt in `MATERIALS` (`src/02-core.js`), fiecare `{ gloss, paint(c, o, path) }`.

### Cum se fac texturile

O textura e o **placa mica**, pictata o singura data (`sprite()`), facuta model o singura data (`matPattern()`, pastrat in `_matPat`) si apoi doar umpluta cu `fillRect` la fiecare cadru. **`createPattern` nu se cheama niciodata cat se deseneaza un cadru** (S7.7): doar la prima folosire a unui material. Placile sunt pictate opace, in violet-umbra sau crem; materialul hotaraste cat de tare se vad (`globalAlpha`).

`sprite()` picteaza la dublu, deci modelul e micsorat la jumatate (`setTransform`) ca placa sa aiba din nou marimea ei.

**Modelul e prins de sistemul de coordonate de la momentul desenului.** Un pictor de erou face `translate` la erou, deci textura merge cu eroul si nu "aluneca" cand se misca. Cine deseneaza un material fara `translate` o are prinsa de coltul ecranului.

### Cele patru materiale ale eroilor

| Material | Luciu | Unde | Cum arata |
|---|---|---|---|
| `scale` | 0.3 | Boon, George | Semicercuri mici pe randuri decalate (placa 22 x 16, fara cusatura), alpha 0.12. **Mai dese spre spate:** un al doilea strat (alpha 0.07) doar pe jumatatea stanga, pentru ca pictorii intorc tot eroul, iar spatele e mereu la stanga. |
| `fabric` | 0.05 | tricoul si sortul lui Killer, steaguri | O tesatura foarte fina (linii in cruce, la 3 unitati, alpha 0.08) si, la ~4 unitati de margine, **cusaturi**: o linie punctata crem. Cusaturile sunt acelasi contur micsorat in jurul mijlocului: la forme rotunde da o distanta aproape egala, la forme foarte alungite nu. |
| `rubber` | 0.4 | manusile lui Killer, mingea, rotile, ghetele | Neted. O singura banda lata si moale de lumina (`KEY`) in diagonala, fara margine dura. |
| `bone` | 0.25 | oasele lui Boon, coltii | Aproape neted. Pori mici (placa 64 x 64, 11 pori, unii in grupuri de cate trei) si o crapatura cu margine palida alaturi. Crapatura se muta cu `o.seed`. |

Placa de pori e mare dinadins: una de 36 x 36 repeta aceleasi grupuri intr-o grila vizibila. La marimea unui os de erou (30 - 60 de unitati) placa de 64 nu se repeta deloc.

## Update 21 noiembrie 2026 (T6.3): materialele lumii

Aceleasi cadru si aceleasi reguli ca la eroi (placa pictata o data, model facut o data, `fillRect` la fiecare cadru; `lit()` da materialului si conturul). Sase materiale noi in `MATERIALS`:

| Material | Luciu | Cum arata |
|---|---|---|
| `wood` | 0.15 | Fibre lungi, usor ondulate (placa 96 x 48, alpha 0.2), trei noduri cu inele la locuri alese dupa `o.seed`, capetele scandurii mai deschise (benzi de `KEY` la ~12% din latime). |
| `metal` | 0.8 | Benzi de lumina pe orizontala (deschis, inchis, deschis), patru nituri cu umbra lor la un sfert din cutie fata de colturi, zgarieturi fine crem (placa 70 x 70, alpha 0.25). |
| `stone` | 0.1 | Pete mari in doua tonuri (placa 96 x 96, fiecare pata desenata si la o placa distanta, ca modelul sa nu aiba cusatura dreapta), doua crapaturi, muschi verde (`rgba(122,174,94)`) din treimea de jos. |
| `crystal` | 1 | Sapte fatete (triunghiuri din centru) in trei tonuri: `KEY`, `SHADOW`, `FILL`; miez crem, mai deschis. |
| `leaf` | 0.35 | Nervura centrala usor curbata, sase perechi de nervuri laterale, toate crem; marginea mai inchisa (contur lat de 5, taiat la jumatate de `clip`). |
| `lava` | 0 | Crusta `#5A2A3A` (alpha 0.92 - 0.95, ca gradientul de dedesubt sa se mai vada) si cinci crapaturi luminoase care **pulseaza**. |

**Lava pulseaza dupa `o.t`** (secunde, dat de cel care deseneaza; fara el sta pe loc). Culoarea crapaturii e `mix(#F58A3C, #F6CE46, puls)`, puls = 0.5 + 0.5 sin(2.4 t + 0.45 k). Defazajul dintre crapaturi e mic dinadins: la 1.3 pulsau in faze opuse, iar vulcanul parea ca sta nemiscat. Doua straturi: o dunga larga si moale (alpha 0.3) si crapatura insasi (alpha 0.95). Galben si portocaliu raman in paleta: nicio culoare de pe drum nu e gri sau negru.

> **Apa (T6.8):** al unsprezecelea material, `water`, e descris in `12-desen-si-hud.md`, "Update 22 noiembrie 2026 (T6.8)": baza albastra si doua randuri de valuri care merg in sens opus (`paintWaveTile`, `fillWaves`).

## Update 22 noiembrie 2026 (T6.4): `lit()` pentru eroi, `castShadow()`

`lit()` a primit patru optiuni noi, pentru eroii facuti din multe parti:

| Optiune | Ce face |
|---|---|
| `flip` | -1 cand pictorul a oglindit desenul. Gradientul, marginea de lumina si pata de luciu se intorc, ca lumina sa ramana in stanga-sus a ecranului. Lipsa: se citeste din transformare (`getTransform`). Pictorii eroilor il dau ei, ca sa nu se citeasca transformarea la fiecare parte. |
| `rim` | Cat de lata e marginea de lumina (5 implicit). |
| `rimA` | Cat de tare e (1 implicit). Partile eroilor folosesc 0.5. |
| `lite` | Doar gradientul si luciul: fara `clip`, fara material, fara margine. Pentru partile mici. |

**Umbrele au iesit din `lit()` intr-o functie a lor**, `castShadow(c, x, y, w, h, seed, k)`, pe care `lit()` o cheama la fel ca inainte. Un erou are o singura umbra, desenata de cine il deseneaza (`drawHeroFull`), nu cate una pe fiecare parte. `h` hotaraste doar cat de departe spre dreapta-jos cade umbra: un erou da mai putin decat inaltimea lui, ca umbra sa porneasca de la picioare. `k` (0 - 1): cat de tare; sub 0.95 nu mai e linie de contact (eroul e in aer).

## Update 22 noiembrie 2026 (T6.10): cum se verifica stilul nou

Testul permanent `tests/stil-grafic.js` (pixeli gri, fara gradienti pe cadru) si bugetul de timp din `tests/performanta.js` sunt descrise in `17-testare.md`. Functiile noi de desen ale stilului nou se adauga in lista `names` din test.

## Update 23 noiembrie 2026: imaginile Krea

Proprietara a aprobat pe 23 noiembrie 2026 schimbarea regulii 1: jocul foloseste imagini facute cu Krea.
Fisierul ramane unul singur si merge offline. Imaginile sunt in el, ca WebP in `src/016-art-data.js`.

### De unde vin

- `art/krea/*.png`: imaginile decupate, fara fundal. Ele sunt sursa.
- `tools/pack-art.py`: le face WebP (calitate 84), le trage putin spre violet pe cele aproape gri (regula 4) si scrie `src/016-art-data.js`. Fisierul generat nu se editeaza de mana.
- `build.sh` pune `016-art-data.js` dupa `015-lang.js`. Jocul creste la ~1,5 MB.

O imagine noua: o pui in `art/krea/`, rulezi `python3 tools/pack-art.py`, apoi `./build.sh`.

### Ce sunt imagini

- Eroii (`boon`, `killer`), George (`george`, `george_bare` fara coroana), Micul George (`mini`, cu cornul in dungi mai mic), robotii (`robot_sleep`, `robot_awake`), melcul (`melc`), pasarea (`pasare`), soldatii (`soldier`, `soldier_jump`).
- Pe fiecare nivel: doi copaci (`lN_tree1`, `lN_tree2`), planta care straluceste (`lN_spark`), piatra, tufa, florile. Comune: cuibul, podul, pietrele din rau, torta, totemul, ciuperca, cristalul, groapa.

Mingile, oasele, diamantele, stelele si arena raman pictate in cod.

### Cum se deseneaza

- `ART[nume]` e o `Image`. `artOk(nume)` spune daca s-a decodat. Pana atunci se deseneaza pictura veche, ca sa nu lipseasca nimic.
- `drawArt(c, nume, x, y, inaltime, ax, flip)`: imaginea sta pe (x, y), cu talpa la `ax` din latime.
- `drawArtChar(c, nume, x, y, o, inaltime, ax)`: un personaj cu miscare simpla. Sare putin si se leagana cand merge, respira pe loc, se turteste si se intinde, se clatina cand e ametit. Picioarele nu se misca separat.
- `drawBoon`, `drawKiller`, `drawGeorge` si ceilalti intorc imaginea cand `artOn()` e adevarat. Asa o primesc si urmele din fuga, ecranele si insignele.
- Marimile sunt in `CONFIG.look.artSize`.

### Nivelurile calme

`PALS_ART` (`06-level.js`) da fiecarui nivel culorile hartii Krea: solul, drumul crem, benzile melcilor, apa, stanca. `palOf(def)` le pune peste `PALS`.
Cu `L.pal.art`, `paintLevel`:

- picteaza copacii, pietrele, tufele, cuibul, podul, tortele si totemurile din imagini;
- pune doar 60 de tufe de flori si niciuna din cele 900 de flori stralucitoare;
- picteaza decorul (`L.decor`, tot 1700 de lucruri pe nivel) ca fire de iarba si pietricele in culoarea solului;
- inlocuieste cerul cu trei randuri de copaci;
- face pamantul lent un petic mai inchis al solului;
- pune doar un graunte de hartie, fara lumina calda peste tot.

Totul se opreste cu `CONFIG.look.art: false` (sau doar solul, cu `calm: false`).

## Update 26 noiembrie 2026 (T7.2): placile si cusca in `art/krea/`

Cinci imagini noi, decupate din foaia Krea (foaia Krea din T7.2, varianta 1 pentru placi si pentru cusca), cu fundalul crem scos prin distanta de culoare:

| Nume | Ce e | Folosire |
|---|---|---|
| `plate_turq` | Placa cu laba turcoaz | placa lui Boon (`who` 0) |
| `plate_ice` | Placa cu talpa de gheata | placa lui Killer (`who` 1) |
| `plate_both` | Jumatate turcoaz, jumatate gheata | placa oricui (`who` -1) |
| `cage_shut` | Cusca inchisa, cu steluta inauntru | cusca, pana se deschide |
| `cage_open` | Cusca deschisa, gratiile desfacute | cusca, dupa lovitura comuna |

Desenul (`drawPlate`, `drawCage`, `drawMechs`, in `055-lupta.js`) cade pe o desenare simpla daca imaginea lipseste (`artOn() && artOk(...)`). Nu are gradienti. Lumina placii apasate si a cuștii deschise intra in `collectLights`.

Cele doua medalioane de pe cusca au labele lui Boon si talpa lui Killer, cum le-a aprobat proprietara. Nu s-a refacut cusca.

## Update 26 noiembrie 2026 (T7.4): imaginile nivelului 7

Doua foi Krea (`google/nano-banana-2.1`, cu harta aleasa `art/krea-ref/nivel7-harta.jpg` ca referinta de stil), decupate automat dupa coloanele goale dintre lucruri:

| Nume | Ce e |
|---|---|
| `l7_tree1`, `l7_tree2` | copacul rotund turcoaz, bradul menta |
| `l7_spark` | planta cu trei flori-lampion (copacul care ascunde diamante) |
| `l7_bush`, `l7_rock`, `l7_flowers` | tufisul, stanca somon cu un cristal, florile luminoase |
| `pillar` | stalpul din prapastie, cu un copacel sus si ceata jos |
| `seesaw` | balansoarul din trunchi |

Pietrele placilor si ale cuștii, stanca, stalpul si balansoarul au primit putina culoare calda acolo unde erau aproape gri (22% spre `#D9A07E`).

Pe canvas: fundul prapastiei (`paintChasm`, o data) si podul de lumina (`drawBridge`, la fiecare cadru, fara gradienti). Podul are sapte scanduri in culorile curcubeului. Apar una dupa alta de pe malul placii apasate (`g.fromRight`), dupa `g.vis` (`mechMove`), si se sting in aceeasi ordine. Fiecare scandura canta o nota (`bridge`). Cand podul e aprins, `collectLights` ii da lumina si halou.

## Update 27 noiembrie 2026: planul din fata pe lumina de zi

Planul din fata (`paintFront`) isi ia culoarea din lumina nivelului (`levelAmbient`), amestecata 70% spre violet. Pe nivelul 7 (rasarit, `#FFE9D6`) asta dadea un mov cenusiu, cu pixeli gri la margini. Cand lumina e deschisa (media canalelor peste 75%), amestecul e 80% spre `#3A1A60`, un violet mai saturat. Nivelurile de noapte nu se schimba.


## Update 27 noiembrie 2026: lacul, pluta, manivela (T8)

- Nivelul 9 are imagini Krea (`lake_*`, `PALS_ART.lake`), facute dupa harta aprobata `art/krea-ref/nivel9-harta.jpg`: o foaie cu sase obiecte pe fond crem, decupate cu un prag de culoare legat de margine. Apa are valuri facute o data (`paintWater`, `matPattern`).
- `drawRaft` (frunza de nufar cu margini ridicate, sageata spre malul urmator, un sector albastru care arata cat din drum a facut), `drawCrank` (manivela de lemn cu franghie spre pluta), `drawLilyPath` (nuferii care apar cand apa se face drum), `drawToy` pentru nuferii-trambulina.
- Nivelul 8: tinte turcoaz si albastre (`drawTarget`), usa glisanta (`drawDoor`), benzi rulante cu sageti in miscare (`drawBelts`).
- Nivelul 8 are imagini Krea (`works_*`, `PALS_ART.works`): piese de masini marite, facute la fel (o foaie cu sase obiecte, decupate). Zidul de tabla ramane pictat pe canvas (`PALS.works.wall`).

## Update 28 noiembrie 2026: imaginile pesterii (nivelul 10)

- Imaginile nivelului 10 (`cave_*`, `PALS_ART.cave`) sunt decupate din harta aprobata `art/krea-ref/nivel10-harta.jpg`, nu generate din nou: contul Krea nu mai avea credit. Decuparea s-a facut cu GrabCut (OpenCV) pe un dreptunghi in jurul fiecarui lucru; piedestalul era gri si a fost recolorat in violet.
- Pestera era intunecata: harta de lumina (`drawLightMap`) avea ambianta `#3A2E6A`. Din 4 decembrie 2026 e mai luminoasa (vezi mai jos, "Pestera vie").
- Monstrii sunt putin transparenti in pestera (umbre), si mai transparenti si mai mici la marginea luminii.

## Update 1 decembrie 2026: Lola, Câine, bradul si cadourile

Imaginile sunt decupate din imaginile Krea aprobate de proprietara (`art/krea-ref/caine-3d.jpg`, `lola-3d.jpg`, `pui-lola-3d.jpg`, `brad-craciun.jpg`, `cadouri-1-impachetate.jpg`, `ghetute-killer.jpg`, `ghetute-boon.jpg`): `pet_dog`, `pet_lola`, `xmas_tree`, `gift_k`, `gift_b`, `boots_k`, `boot_b`. Fotografiile reale ale animalelor (`art/krea-ref/caine/`, `art/krea-ref/lola/`) au fost doar referinte pentru Krea; cele cu oameni nu au fost trimise. Lola are blana liliachie-cafenie, nu gri. Desenul e in `drawPetThing` (fara gradienti), lumina cadourilor in `collectLights`.

Din 3 decembrie 2026 (I1) `boot_b` are si manseta alba de blana. Prima decupare o pierduse: e crem ca fundalul pozei, deci fusese luata drept fundal. Imaginea se face acum cu `tools/animale/ghetuta-boon.py` (OpenCV GrabCut: pasla turcoaz e sigur ghetuta, marginile pozei sunt sigur fundal, manseta ramane pentru ca e lipita de ghetuta; umbra bej de sub talpa se scoate). E inalta de 240. Dupa ce proprietara a vazut-o in joc ("tot nu e ok": la 120 erau mai mari decat ghetele lui Killer si ii acopereau pe eroi), fiecare ghetuta se deseneaza la `CONFIG.pets.bootSize` (96), cat perechea lui Killer. Cand un erou sau un animal sta chiar in spatele ghetelor (oricare pereche), ele devin pe jumatate transparente (`CONFIG.pets.bootSee`, 0.4; `g.see` in `updatePets`), ca sa nu-l ascunda.

## Update 1 decembrie 2026: miscarile filmate ale Lolei si ale lui Câine (`anim_*`)

- Fiecare miscare e o foaie de cadre: `art/krea/anim_<animal>_<miscare>.png` (`dog`, `lola`; `idle`, `walk`, `run`, `say0`, `say1`). Cadrele sunt celule egale, rand dupa rand (cel mult 8000 de pixeli pe rand). Celula cainelui are 340 x 236, a Lolei 300 x 200. In orice celula animalul care sta are aceeasi inaltime (`stand`: 168, 140) si are `floor` pixeli sub labe.
- `drawArtFrame(c, nume, i, cw, ch, x, y, h, stand, floor, flip, alpha)` (`02-core.js`) deseneaza cadrul `i` cu labele in (x, y), inalt de `h` unitati pentru animalul care sta.
- Cum s-au facut: opt clipuri Krea (Seedance 2.5, 480p, 5 secunde), cu imaginea aprobata a animalului ca referinta, pe fundal verde, animalul pe loc ("pe o banda de alergare care nu se vede"). `tools/animale/cadre.py` scoate verdele din fiecare cadru. `tools/animale/banda.py` gaseste un ciclu care se inchide (doua cadre care arata la fel), aduce toate clipurile la aceeasi scara (aceeasi arie a siluetei) si face foaia. Prompturile si comenzile sunt in `tools/animale/prompturi.md`.
- Cainele: respira 48 de cadre (dus-intors), mers 19, fuga 13, latrat 20 si 8. Lola: 48, 23, 20, miaunat 13 si 12. In total 3,3 MB de imagini in fisier (cu tot cu celelalte).
- Ca toate imaginile, trec prin `pack-art.py`: fara gri si fara negru (nasul cainelui e violet inchis, blana Lolei are putina culoare).

## Puii Lolei: ghem si salt (2 decembrie 2026, scosi pe 3 decembrie 2026, I5)

Puii vechi (`pet_kit0` - `pet_kit4`, care stateau in fund) au fost inlocuiti. Fiecare din cei cinci pui are acum doua imagini: `pet_kitball<n>` (strans ghem) si `pet_kitleap<n>` (intins in salt, spre dreapta). Doua foi Krea (`google/nano-banana-2.1`, cu `art/krea-ref/pui-lola-3d.jpg` ca referinta), fundalul scos cu Krea (Photoroom), puii decupati cu `tools/animale/pui.py`. Foile sunt in `art/krea-ref/pui-lola-ghem.jpg` si `pui-lola-salt.jpg`; prompturile in `tools/animale/prompturi.md`.

In zbor, ghemul se stinge si saltul creste din el (`drawPetThing`, `q.open`). Saltul e oglindit cand monstrul e la stanga.

## Update 3 decembrie 2026: Câine ridica piciorul, focul (I6)

- `art/krea/anim_dog_pee.png`: 24 de cadre din clipul Krea "dog_pee" (Seedance 2.5, 480p, 5 s, referinta `caine-3d.jpg`): cainele ridica un picior din spate, il tine sus, il pune jos. Facuta cu `banda.py dog pee DIR --frames ... --scale 0.4058` (optiunea noua `--frames`: cadre alese de mana; scara = 168 / inaltimea cainelui in picioare din clip). Promptul e in `tools/animale/prompturi.md`.
- `art/krea/anim_fire.png`: opt cadre ale unei flacari stilizate (film de animatie 3D), dintr-o imagine Krea pe negru (`art/krea-ref/foc-krea.png`, nano-banana 2.1). `tools/animale/foc.py` le taie, le pune pe aceeasi linie de jos si face negrul transparent (alfa = canalul cel mai luminos, culoarea impartita la el): pe ecran nu ramane nimic inchis.
- In joc flacarile sunt colorate o singura data pentru fiecare culoare (`fireSheet`, `filter: hue-rotate`), intr-o panza a lor, apoi doar copiate. Fara gradienti si fara umbre pe cadru (`tests/stil-grafic.js`: `drawPeeJet`, `drawDrops`, `drawWet`, `drawFire`, `peeBead`, `peeDropPath`, `petLights`).
- Jetul, stropii, picaturile si semnul cu doua picaturi sunt pictate pe canvas, in aurii calde (`#EDB93A`, `#FFE79A`, `#FFFBE6`), fara contur negru.
- In 3D: `pet_jet`, `pet_fire`, `pet_fireBack`, `pet_wet` in `CONFIG.look.view3dBox`.

## Partul Lolei: coada ridicata si pufurile (I5, 3 decembrie 2026)

- `anim_lola_fart` (24 de cadre, celula 300 x 200): Lola ridica coada si fundul si se uita inapoi, smechera. Din clipul Krea `lola_fart` (Seedance 2.5, referinta `lola-3d.jpg`), taiat cu `cadre.py` si `banda.py` (`tools/animale/prompturi.md`).
- `anim_fart` (8 pufuri, celula 160 x 160): pufurile verzi ale norului, din imaginea Krea `art/krea-ref/nor-krea.png` (pe negru), facute transparente cu `tools/animale/nor.py` (alfa = canalul cel mai luminos, ca la foc).
- Cenusa nu are imagine a ei: e chiar desenul monstrului, pictat o data intr-o panza (`ashMake`), trecut in culoarea cenusii (`'color'`), cu pete si crapaturi, apoi taiat in graunte.
- Puii (`pet_kitball0` - `4`, `pet_kitleap0` - `4`) au fost scosi din `art/krea/`.

## Fete si corpuri vii (I13, 4 decembrie 2026)

Boon, Killer si George erau imagini Krea care doar topaiau. Acum au fete care se schimba si corpuri care respira. Codul e in `src/077-faces.js`, reglajele in `CONFIG.look.face`.

**Fetele.** Krea (`google/nano-banana-2.1`) a pictat din nou fiecare imagine a jocului, schimband doar fata: 34 de variante (Boon 12, Killer 13, George 9). Intrarile si prompturile sunt in `tools/expresii/` (`pregatire.py`, `prompturi.md`), raspunsurile Krea in `art/krea-ref/fete/`.
- `tools/expresii/fete.py` pune fiecare varianta exact peste imaginea jocului (OpenCV, ECC afin) si cauta ce s-a schimbat. Pixelii variantelor de privire si clipit fac miezul ochilor, ai variantelor de vorbit miezul gurii. Restul schimbarilor (sprancene, o falca mare) merg la miezul mai apropiat. Asa zona ochilor si zona gurii nu se ating niciodata, si orice ochi merg cu orice gura.
- Culoarea fiecarui petic e potrivita cu inelul din jurul zonei (Krea schimba putin culorile). Unde varianta arata doar fundalul ei (cremul legat de margine), ramane imaginea jocului: fara margini crem.
- Gaurile din contur (spatiile dintre dintii lui Killer) sunt umplute in zonele fetei.
- Iese `art/krea/face_<nume>.png` (randul 1 ochii, randul 2 gurile) si `src/0165-fete-data.js` (`FACE_DATA`: unde sunt zonele si cum se numesc celulele). Nu se editeaza: se ruleaza din nou `fete.py`, apoi `pack-art.py`.
- Ochii: `base`, `blink`, priviri (`up`, `down`, `back` la Boon; `left`, `right`, `up`, `down` la Killer; `up`, `down` la George) si expresiile. Gurile: `base`, trei forme de vorbit (`talk_a`, `talk_o`, `talk_e`; George: `shut`, `roar`) si expresiile. Expresiile: `happy`, `angry`, `scared`, `sad`, `dizzy` (George: `laugh`, `angry`, `hurt`, `dizzy`).
- Pupila pictata din program a fost incercata si lasata deoparte: la Killer pupilele sunt prea mari fata de albul ochiului si golul ramas se vedea. Privirile sunt celule intregi, intre care ochii sar, ca ochii adevarati.
- Imaginea de acum a unui personaj = imaginea lui + o celula de ochi + o celula de gura, pictate o data intr-o panza a lui (`faceCanvas`) cand se schimba perechea.

**Corpul pe loc.** `drawLiving` deseneaza imaginea in `strips` (16) fasii orizontale, de la picioare in sus. Pieptul respira (`breathAmp`, `breathPeriod`, partea `chest`): fasiile de deasupra urca si coboara cu el, deci si capul. Fasiile stau drepte.

**Mersul (4 decembrie 2026).** Prima varianta indoia imaginea in mers (aplecare, cap pe arc, leganat). Proprietara: "arata ca si cand ar fi o foaie suflata de vant". Acum mersul e filmat, ca la Lola si Câine:
- Krea (`bytedance/seedance-2-5`, 480p, 5 s) a filmat fiecare personaj mergand pe loc, din profil, pe fond verde, pornind de la imaginea jocului: Boon, Killer spre dreapta, Killer spre stanga (Killer nu se oglindeste: are scris pe el), George. Prompturile sunt in `tools/expresii/prompturi.md`.
- `tools/animale/cadre.py` taie clipul in cadre si scoate verdele. `tools/expresii/mers.py` cauta un pas intreg (doua cadre la fel de departe, picioarele in aceeasi pozitie), alege 12 cadre din el si face `art/krea/walk_<nume>.png`. Celula e la fel de lata de o parte si de alta a mijlocului corpului; `cx` muta cadrul ca mijlocul lui sa cada pe mijlocul imaginii jocului. Pata deschisa de sub talpi (umbra filmului) e scoasa; `--olive` scoate si umbra verzuie (nu la Boon: are talpile galben-verzi).
- In joc (`drawWalkFrame`) cadrul e ales dupa drumul facut: un pas intreg la `stride` unitati, dar nu mai repede de `walkMaxHz` pasi pe secunda. Picioarele nu aluneca pe jos. Cadrul are aceeasi inaltime si aceleasi talpi ca imaginea jocului.
- George isi ascunde coada in film (si a doua incercare, cu coada ceruta in prompt, a ascuns-o, si a pus si o umbra pe jos). Coada lui e taiata din imaginea jocului (`tools/expresii/coada.py`, `art/krea/george_tail.png`) si se deseneaza in spatele cadrului, leganandu-se de doua ori la un pas.
- In mers fata e cea din film: ochii si gura nu se schimba cat merge. Cand se opreste, fata vie revine.
- Saritura, inclinarea, turtirea si ametirea din `drawArtChar` raman. `drawArtChar` ramane pentru restul imaginilor (inamici, animale).
- Fara gradienti si fara `shadowBlur` (`tests/stil-grafic.js`, si `drawWalkFrame`). Costul: cadrul nivelului 6 e cu 12% peste cel vechi (`tests/performanta.js`, limita 20%).

## Pestera vie (nivelul 10, 4 decembrie 2026)

Proprietara: nivelul "e prea inchis la culoare si nu se vede nimic"; si "niste video-uri cu krea sa arate mai dramatic, cinematic", ca lucruri miscate in nivel.

**Lumina.** Ambianta pesterii e acum `#C8C0F0` (era `#3A2E6A`). Lumina medie a ecranului a crescut de la 36 la 84 (din 255); harta aprobata are 98. Lumina din jurul eroilor e ca pe celelalte niveluri, 150 / 0.45 (era 190 / 0.6): pe o ambianta deschisa, lumina adaugata ii albea.

**Filmele Krea.** Patru bucle de 4 secunde (`bytedance/seedance-2-5`, 480p, 1:1), facute din imaginile nivelului, cu aceeasi imagine ca prim si ultim cadru: bucla se reia fara salt.
- `cave_tree1` (cristalele mari) si `cave_spark` (cristalele albastre cu cel roz): o unda de lumina urca prin cristale, fatetele se aprind, apoi se sting. Taiate cu conturul imaginii jocului (`--mode mask`): forma nu se schimba, doar lumina din ele.
- `cave_shroom` (ciuperca-felinar): palaria se umfla si se leagana, petele se aprind aurii. Taiata dupa verde (`--mode key`, cu margine `pad`, ca palaria sa incapa).
- `cave_sun` (Cristalul-Soare): pulseaza auriu.
- `tools/pestera/pregatire.py` pune imaginea pe fundal verde (960 x 960); `tools/pestera/cadre.py` scoate 32 de cadre si face `art/krea/anim_<nume>.png`, cu `glow` (cat de luminos e fiecare cadru) pentru `CONFIG.look.caveLive.items`.

**In joc** (`src/078-cave-live.js`):
- Cristalele sunt pictate o data in pamant. Filmul lor se deseneaza peste ele, in acelasi loc (`drawCaveLive`, din `drawWorldFlat`), cu 8 cadre pe secunda si trecere lina intre doua cadre (`drawLiveArt`).
- Un val de lumina trece prin pestera de la stanga la dreapta (`wave`): cristalele nu se aprind toate deodata.
- Cat straluceste, un cristal lumineaza in jur (`caveLiveLights`, in `collectLights`), in pas cu filmul (`glow`). La varf, cateva stelute albe pe varfuri (`sparkle`).
- Ciuperca stinsa sta (primul cadru). Aprinsa, respira.
- Raze din tavan (`drawCaveRays`, dupa harta de lumina): patru fasii lungi, pictate o data (`caveRaySprite`), care respira si se leagana putin.
- Portile de piatra (`drawStoneDoor`) sunt pictate o data (`stoneDoorSprites`): blocuri rotunjite cu muchia de sus luminata; poarta deschisa lasa pe jos o pata in culoarea drumului.
- Fara gradienti pe cadru (`tests/stil-grafic.js`). In lumea 3D (nivelul 10 nu e inca in 3D) filmele nu se vad.

## Iarna pe nivelul 1 (5 decembrie 2026)

Cum se joaca: `docs/10-gameplay.md`, "Iarna pe nivelul 1". Cum s-au facut imaginile: `tools/iarna/prompturi.md`.

- **Culorile** (`PALS_WINTER.glade`, `src/06-level.js`): pamant alb-lila (`#D4D0F0`), drum de zapada calcata (`#B2AADE`), fara gri. `palOf` le pune peste `PALS_ART` doar pe nivelul din `CONFIG.winter.level` si doar daca imaginile de iarna exista.
- **Imaginile de iarna** (`art/krea/l1w_*`): aceiasi copaci, piatra, tufa si floarea care lumineaza, cu caciuli de zapada; ghiocei in locul florilor. Facute cu Krea dintr-o foaie cu imaginile de vara (`art/krea-ref/iarna-decor.png`), taiate cu `tools/iarna/decor.py`, la fel de late ca cele de vara.
- **Lacul**: o margine de zapada si una de gheata in jurul apei, pictate o data in fundal.
- **Gheata** (`iceSprite`): o pata albastru-pal cu margine moale si doua sclipiri albe, pictata o data pe marime. Gheata noua are si un inel de zapada. Se topeste disparand incet.
- **Urmele** (`printSprite`): mici scobituri lila, pictate o data. Schiorii lasa doua linii.
- **Ninsoarea** (`drawSnowfall`): 150 de fulgi crem pictati o data (trei cercuri), pe ecran; cei mari sunt "aproape" si se misca mai mult cu camera si cu vantul.
- **Bulgarii** (`drawSnowball`): un bulgare alb cu umbra violet, pictat o data.
- **Monstrii cu patine si schiuri** (`art/krea/kid_<nume>_skate.png`, `_ski.png`, din `art/krea-ref/iarna-monstri.png`, `tools/iarna/monstri.py`): pinguinul cu patine albe si fular, liliacul cu patine roz, baiatul cu schiuri rosii, bete si caciula, ciclopul cu schiuri lila. In miscare, filmele lor (`anim_skate_*`, `anim_ski_*`), 16 cadre in bucla; cadrul merge dupa drumul facut (`stride`).
- **Melcul pe sanie** (`art/krea/melc_sled.png`, din `art/krea-ref/iarna-sanie.png`, facut pe fond albastru: melcul e verde; `tools/iarna/albastru.py`): melcul Krea cu un fular rosu, pe o sanie de lemn. Filmul `anim_sled_melc`, 16 cadre in bucla. Melcii de pe benzi au aceeasi sanie.
- **Caderea** (`fall_boon`, `fall_killer`): filmul Krea al alunecarii si al caderii pe fund, cu steluțe, apoi ridicarea. Se joaca pe timpul caderii (1.1 s). Killer cade cu fata la noi: nu se oglindeste.
- **George arunca** (`throw_george`): filmul aruncarii unui bulgare, cat tine `dur`.
- Toate desenele noi folosesc imagini pictate o data: niciun gradient pe cadru (`tests/stil-grafic.js`).

## Update 21 decembrie 2026: Hotul de cadouri si sacalul (imaginile)

- `art/krea/thief.png` (din fata), `thief_side.png` (din profil), `jackal.png`, `jackal_side.png`; foile `anim_thief_walk`, `anim_thief_idle`, `anim_thief_hit`, `anim_jackal_hit` (`CONFIG.thief.films`).
- Hotul e verde, deci pozele si filmele lui se fac pe magenta (#FF00FF), nu pe verde: `tools/hot/magenta.py` (aceeasi taiere ca `tools/animale/cadre.py`; tenta magenta se scoate doar de pe margine, ca nasul roz si ciorapii rosii sa ramana).
- Sacalul se face pe albastru (`tools/iarna/albastru.py --fringe`): firele de par care zboara, pe jumatate transparente, primesc culoarea blanii.
- `--parts N` (la ambele): pastreaza toate bucatile de cel putin N pixeli, nu doar cea mai mare. Asa raman cadourile care zboara din sac si parul care zboara.
- In filmul loviturii hotului, Krea a desenat in primele 14 cadre un pumn verde care vine din stanga; foaia porneste de la cadrul 14.
- Cadoul de pe jos (`drawGiftBox`) e pictat o data pe culoare (`sprite`), fara gradienti pe cadru.

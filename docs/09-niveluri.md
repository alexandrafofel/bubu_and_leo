# 09. Niveluri (`src/06-level.js`)

> **Din 18 noiembrie 2026 exista un singur joc: "Cea mai grea luptă".** "Bubu și Leo" a fost scos (vezi `16-decizii.md`, "Un singur joc"). Orice schimbare se face doar in "Cea mai grea luptă". Ce scrie mai jos despre primul joc, despre alegerea jocului sau despre "ambele jocuri" este istoric.

Nivelurile nu sunt desenate de mana. Sunt generate dintr-o samanta, cu reguli. Apoi un test verifica daca totul se poate atinge. Daca nu, se incearca alta samanta. La final fundalul se picteaza o singura data.

De ce generate: sase niveluri de 3200 x 1800 asezate de mana ar fi insemnat mii de coordonate. Cu reguli, fiecare nivel se schimba din cateva numere. Samanta fixa face ca nivelul sa arate la fel la fiecare joc.

## Definitiile: `LEVEL_DEFS`

| Cheie | Ce inseamna |
|---|---|
| `key` | Numele intern. Leaga nivelul de textele `lvl.<key>.name` si `.intro`. |
| `music` | Piesa din `SONGS`. |
| `pal` | Paleta din `PALS`. |
| `icons` | Cele trei iconite de pe cardul de poveste. |
| `trees`, `rocks`, `hay`, `mills` | Cati copaci, bolovani, capite de fan, mori. |
| `bigTrees` | Copaci mai mari (padurea). |
| `beetles` | Gandaci pe fiecare treime a hartii, de exemplu `[2, 4, 5]`. |
| `lanes` | Culoare de conuri pe fiecare treime. |
| `conesPerLane` | Conuri pe un culoar. |
| `coneSpeed` | Inmultitor de viteza a conurilor (lipsa = 1). |
| `mud` | Balti de noroi pe fiecare treime. |
| `sparkle` | Copaci care sclipesc (ascund oua) pe fiecare treime. |
| `river` | `'v'` = un rau de sus pana jos. `'fall'` = rau care incepe de la cascada. |
| `pond` | Un iaz (cu o stea pe o insula). |
| `cliff` | Faleza cu cascada si pestera (nivelul 5). |
| `wind` | Puterea rafalelor (lipsa = fara vant). |
| `lanterns` | Felinare de-a lungul drumului. |
| `stars` | Tipul celor trei stele: `islet`, `nook`, `guarded`, `treetop`. |
| `pathY` | Intre ce inaltimi trece drumul (implicit 740 pana la 1380). |

| Nivel | trees | rocks | hay | mills | beetles | lanes | cones/lane | mud | sparkle | special | stars |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 meadow | 30 | 5 | 8 | | 0,0,0 | 0,1,1 | 1 (x 0.75 viteza) | 0,0,0 | 0,1,1 | iaz | islet, nook, treetop |
| 2 forest | 105 | 8 | | | 2,4,5 | 0,0,1 | 1 | 0,0,0 | 2,3,3 | copaci mari | guarded, treetop, nook |
| 3 river | 40 | 10 | | | 1,1,2 | 1,1,2 | 1 | 3,5,4 | 1,1,2 | rau | guarded, islet, treetop |
| 4 hill | 18 | 20 | | 4 | 1,2,3 | 1,1,2 | 1 | 0,1,1 | 1,1,2 | vant 1 | nook, guarded, treetop |
| 5 fall | 46 | 12 | | | 2,2,3 | 1,1,2 | 1 | 1,2,2 | 1,1,2 | faleza, cascada, pestera | guarded, islet, nook |
| 6 sunset | 50 | 10 | | | 2,3,4 | 1,2,2 | 2 | 1,2,2 | 2,2,2 | vant 0.5, felinare, iaz | treetop, guarded, islet |

Fiecare nivel aduce un singur lucru nou mare. Gandacii apar abia in nivelul 2, noroiul in 3, vantul in 4. Cererea: "Each level introduces something new".

Numarul de gandaci creste spre dreapta (`[2, 4, 5]`): nivelul incepe usor si devine mai greu.

`levelCount()` = `CONFIG.levels`, intre 1 si 12. `levelDef(idx)` repeta definitiile daca sunt mai multe niveluri decat definitii.

## Paletele: `PALS`

Fiecare nivel are o paleta. Culorile sunt in `15-culori.md`.

| Camp | Ce coloreaza |
|---|---|
| `g0`, `g1` | Pamantul: gradient de sus (`g0`) in jos (`g1`) |
| `tints` | Petele de acuarela de pe pamant |
| `canopy` | Coroanele copacilor |
| `flowers` | Florile |
| `path` | Drumul |
| `trunk` | Trunchiurile |
| `rock` | Bolovanii si pietrele din rau |

## Grila

Nivelul are 80 x 45 de celule de 40 (`CS`). Fiecare celula are un tip in `L.grid` si niste semne in `L.flag`.

| `grid` | Inseamna | Eroii | Mingea |
|---|---|---|---|
| 0 | iarba | merg | trece |
| 1 | noroi | merg incet (x 0.45) | trece |
| 2 | apa | nu pot intra | trece |
| 3 | perete (copacii de sus, faleza) | nu pot intra | sare inapoi |
| 4 | interzis (doar la boss: zona copacului) | nu pot intra | trece |

| Bit in `flag` | Inseamna |
|---|---|
| 1 | aici nu se pun copaci (drum, start, cuib, culoare) |
| 2 | aici nu se pun oua |
| 4 | pestera |
| 8 | pod sau pietre de trecere |
| 16 | culoar de conuri |
| 32 | trecerea unei benzi (poarta), T7 |

`L.ci(x, y)` da celula unui punct.

## Generatorul: `genLevel(idx, seed)`

Pasii, in ordine. Daca un pas nu reuseste, functia intoarce `null` si `buildLevel` (in `07-play.js`) incearca alta samanta, de pana la 80 de ori.

1. **Marginea de sus**: primele 280 de unitati (520 la faleza) sunt perete. Acolo se picteaza cerul si dealurile.
2. **Drumul**: de la start (240, 1080) la cuib (2950, 1040), prin 4 puncte intamplatoare. La rau, drumul trece pe la mijloc, pe pod. Punctele sunt unite cu o curba Catmull-Rom (`spline`) si reesantionate la fiecare 26 de unitati. Langa drum (78), start (210) si cuib (200) nu se pun copaci.
3. **Apa**: raul (latime 156, serpuit cu doua sinusoide), cascada si lacul de sub ea, iazul. Peste rau: un pod (pe drum) si pana la doua treceri de pietre.
4. **Stelele**, cate una pe fiecare treime:
   - `islet`: pe o insula in iaz sau in rau (in mijlocul apei). Eroii nu pot intra in apa, deci steaua se ia doar cu mingea lui Leo. E gandita pentru cel mare.
   - `nook`: intr-un cerc de 7 bolovani cu o singura intrare. Uneori pazit de un gandac.
   - `guarded`: in camp deschis, inconjurata de 2 sau 3 gandaci (din nivelul 2), uneori in noroi.
   - `treetop`: ascunsa intr-un copac. Iese doar la un sut puternic (putere peste 0.55) in copac. Un tropait doar scutura frunzele si arata indiciul "tine ✕".
   - Daca un tip nu incape, devine `guarded`.
5. **Noroi, culoare, mori**: noroiul ca elipse neregulate. Culoarele de conuri merg de sus pana jos, departe de start, cuib si alte culoare. Morile la intervale egale.
6. **Copaci, bolovani, capite de fan**: puse la intamplare, cu distanta minima intre ele (68 la 72 de unitati intre margini), departe de apa si drum.
7. **Verificarea drumului** (cel mai important pas):
   - Se marcheaza ca blocata orice celula de langa apa sau perete si orice celula in care un erou nu ar incapea langa un obstacol (raza obstacolului + `HERO_R` + 3).
   - Se umple pornind de la start (flood fill). Rezultatul este `L.reach`: celulele in care se poate ajunge.
   - Daca nu se poate ajunge la cuib, la stelele `nook` si `guarded` sau la oul din pestera, nivelul e respins.
   - `L.reachCells(x, y, r0, r1, bits)` da celulele atinse intre doua raze. Folosit pentru tot ce apare in timpul jocului (oua scapate, oua din copaci, oua din paznici), ca nimic sa nu cada intr-un loc in care nu se poate ajunge.
8. **Gandacii**: langa stelele pazite si apoi pe fiecare treime, in celule atinse, departe de start (380), cuib (280), drum (105) si unul de altul (230).
9. **Copacii care sclipesc**: alesi aproape de drum. Fiecare ascunde 2 sau 3 oua, puse in celule atinse din jurul lui.
10. **Ouale**: 60 impartite in 3 valuri, unul pe fiecare treime. 40% pe drum (copiii le vad imediat), restul in jur, la minimum 125 unitati unul de altul. Ouale din copaci se scad din cota valului.
11. **Felinarele** (nivelul 6): pe ambele parti ale drumului, alternativ.

De ce verificarea: la inceput nivelul 5 nu se putea construi. Pestera nu era atinsa, pentru ca faleza si apa blocau trecerea. Verificarea a prins asta. Am mutat apa si am largit trecerea. Fara verificare, copiii ar fi gasit un ou imposibil de luat.

## Pictura fundalului: `paintLevel(L)`

Se picteaza o singura data, la incarcarea nivelului, intr-un canvas de 3200 x 1800 (`L.bg`). Ordinea este cea a unui pictor: de la fond spre detalii. La sfarsit se retine si culoarea primului pixel (`L.skyTop`, prin `topColor`): cu ea se umple fasia de deasupra lumii, cand camera priveste mai sus decat marginea picturii (vezi `12-desen-si-hud.md`).

1. Gradientul pamantului si 110 pete de acuarela din `tints`.
2. Pe deal: 9 linii de nivel (terase).
3. 4200 de fire de iarba (doar pe iarba).
4. Drumul: trei linii de pensula (umbra lata, culoarea, lumina ingusta) si pietricele.
5. Urmele culoarelor de conuri.
6. Noroiul: trei straturi de pete pe fiecare celula, apoi pete mari, lumini si bule. Doua pete pe fiecare celula, mutate putin, ca sa nu se vada grila (`cellBlobs`). La prima versiune se vedeau patratele.
7. Apa: la fel, trei straturi plus luciri si unde.
8. Podul (scanduri alternante) si pietrele de trecere.
9. Trestii pe malul raului (160).
10. Flori si smocuri (900). Ciuperci in padure (70).
11. Umbre lungi spre stanga pentru tot ce sta in picioare. Lungimea creste spre apus (`sl = 1 + skyT * 0.7`): soarele coboara, umbrele cresc.
12. Cuibul, bolovanii, capitele, felinarele, copacii (sortati de sus in jos).
13. Copacii care se misca (sclipesc sau ascund o stea) si morile nu sunt pictati pe fundal. Fiecare primeste sprite-ul lui si e desenat in fiecare cadru, sortat cu eroii.
14. Banda de sus: cerul, dealurile si o margine de coroane. La nivelul 5: faleza (gradient `#CDAF98` spre `#93747E`, 260 de pete, 420 de dungi), apoi pestera (o camera rotunda cu cristale colorate). Bucata de faleza de dinainte de pestera e pastrata separat (`L.coverCv`) si desenata peste pestera pana cand un erou intra in spatele cascadei.
15. O rama de frunze pe marginile de jos si laterale.
16. `finishPaint`: 7000 de puncte de granulatie, 260 de "flori" de acuarela (inele deschise) si o lumina calda `soft-light` dinspre soare.
17. Overlay-ul nivelului (hartie, tenta, vinieta).

Functiile de pictura pentru obiecte:

| Functie | Ce picteaza |
|---|---|
| `paintTree(c, t, pal, ox, oy)` | Trunchi, coroana (culoare din `canopy`), umbra, lumina, o pata crem `#FFF1C4` de soare, 12 frunze mici |
| `paintRock(c, x, y, R, col, seed)` | Bolovan cu umbra, lumina `#FFF1D8` si o crapatura |
| `paintHay(c, x, y, R, seed)` | Capita de fan `#E9C56C` cu 26 de fire |
| `paintMillTower(c, x, y)` | Turnul morii, crem, cu acoperis teracota `#C96F4E` si usa `#9A5F4A` |
| `drawMillBlades(c, x, y, ang)` | Cele patru pale, desenate in fiecare cadru ca sa se roteasca |
| `paintLantern(c, x, y)` | Stalp `#8A5A48` si felinar piersica `#E9A07A` |
| `cellBlobs(c, L, tip, raza, culoare, alfa, seed, jit)` | Pete pe fiecare celula de un tip (noroi, apa) |

## Arena boss-ului: `genBoss()`

Un singur ecran (1920 x 1080), fara generare intamplatoare. Samanta 4242.

- Randurile de sus (pana la 480) sunt tip 4: eroii nu pot urca in copac, mingea poate zbura spre cuib.
- Cuibul la (960, 300), in coroana. Baza copacului la (960, 560), un trunchi solid de raza 70 prin care mingea nu trece (`noBall`).
- Cerul la 1.05 (apus), soarele in stanga, patru felinare, o poiana luminata in fata copacului.
- Copacul mare este un sprite separat de 1240 x 660 (`L.treeCv`): trunchi cu dungi si 8 pete mari de coroana plus 150 de frunze. Separat ca sa se poata scutura cand Bubu tropaie.

## Decorul (update 13 noiembrie 2026)

`makeDecor(L, seed)` (`06-level.js`) pune pe fiecare nivel `CONFIG.decorPerLevel` (1700) lucruri mici: iarba, trifoi, margarete, stuf, paapadii, frunze, melci, buburuze, ciuperci, pietre, tufisuri, betisoare si muschi. Locul e ales la intamplare, dar fara apa, fara stanca, fara nimic solid in jur (`L.solids`, la 12 unitati) si nu langa cuib (180).

Greutatea fiecarui fel este in `DECOR_WEIGHT`. Cele care reactioneaza (`DECOR_REACT`: iarba, trifoi, margarete, stuful, paapadia, frunzele) sunt aproximativ o cincime din total, ca sa nu incarce cadrul. Melcii si buburuzele se misca, deci sunt desenate live, dar doar cand sunt pe ecran.

- Decorul care sta pe loc e pictat o data in imaginea nivelului (`paintDecorStill`, in `paintLevel`), inainte de umbrele pietrelor.
- Fiecare fel are patru aspecte (`paintDecor`), puse in cache cu `sprite('dec-tip-v')`.
- Reactiile (`updateDecor` in `07-play.js`): cand un erou sau o minge trece la mai putin de 70 de unitati, o planta scoate un mic puf de frunze sau petale (`burst`) si are o pauza de 0.7 s. La un tropait, papadiile si frunzele sar mai sus (0.9 s). Iarba face un "fsss" scurt (`rustle`), cel mult o data la 0.8 s.
- Melcul se retrage in coaja cand un erou e la mai putin de 90 de unitati. Buburuza zboara cand e atinsa (la 60), 2.2 s, apoi se intoarce.
- Numarul total: 6 niveluri x 1700 = 10.200 de lucruri. Testat cu `numara-elemente.js`.

## Update 14 noiembrie 2026

- `levelDefs()` da definitiile jocului ales: `LEVEL_DEFS` sau `LEVEL_DEFS_L`. `levelCount()` e acelasi (6). Codul nu mai citeste `LEVEL_DEFS` direct.
- Nivelurile celui de-al doilea joc folosesc acelasi generator si aceeasi verificare a drumului. Campurile noi din definitii (`night`, `robots`, `snails`, `birds`, `pits`, `vines`, `quick`, `door`, `rocket`), paletele de noapte si arena lui George (`genArena`) sunt descrise in `21-cea-mai-grea-lupta.md`.
- Gandacii si conurile au acum `hp` (vezi `10-gameplay.md`). Generatorul nu s-a schimbat: `hp` se pune la prima lovitura.
- Numarate cu `tests/numara-elemente.js`: 11.430 de obiecte in primul joc, 11.462 in al doilea.

## Update 18 noiembrie 2026

- `levelCount(id)`: numarul de niveluri al jocului cerut (`CONFIG.levels` sau `CONFIG.lupta.levels`).
- `chapters(id)`: nivelurile si luptele mari, in ordine. `chapterLabel(i, id)`, `levelsBefore(i, id)`. Vezi `13-ecrane-si-meniuri.md`, "Capitole".
- `skyTOf(idx)`: in al doilea joc cerul se socoteste mereu pe 6 niveluri. Nivelurile Partii a doua vor avea culorile lor.
- `buildLevel(idx)` primeste indicele unui capitol si pune `L.ch`. `L.idx` ramane numarul nivelului.

## Numarul de oua si cota (T14.1)

`genLevel` ia cota nivelului din `quotaOf(idx)` si pune pe harta `ceil(extra * cota)` oua, impartite pe valuri ca inainte (`round(total / NW)` pe val). Din cauza rotunjirii pe val, numarul real (`L.totalEggs`) poate diferi cu 1 - 2 de cifra ideala: nivelul 1 are 21, nu 22. Dupa generare, daca `L.totalEggs` nu e intre `2q` si `2 * ceil(cap * q)`, `genLevel` intoarce `null`, iar `buildLevel` incearca urmatoarea samanta (pana la 80).

`levelDurationOf(L) = max(levelDuration, L.totalEggs / eggsPerMinute * 60)`. Soarele din HUD, medalia "soare", indiciile si raza de adunare citesc aceasta durata. Nivelurile 1 - 4 raman la 360 s; nivelul 5 are 396 s, nivelul 6 are 468 s.

## Update 22 noiembrie 2026: nivelurile fara diamante pe jos (T15)

Cand nivelul are cota, `genLevel` nu mai pune diamante in valuri: `L.waves` are cate o lista goala pe val, iar `L.totalEggs = 2 * q` (cat trebuie echipei). Copacii care stralucesc raman, dar ascund melci (`treeSnails`), nu diamante.

Dupa copaci, nivelul primeste destui inamici mici ca sa dea diamantele: daca robotii, melcii copacilor si conurile sunt mai putini decat `CONFIG.lupta.fieldEnemies[nivel]`, se mai pun roboti, pe rand in fiecare val, cu aceleasi reguli ca robotii de pana acum (departe de start, de cuib si de drum). Apoi vin Micii George (`miniGeorge.perLevel`), tot ca intrari in `L.beetles`, cu `look: 'mini'`, 3 inimi si `maxHp`.

## Benzile (nivelurile 7 - 12)

Facute in T7.1 (26 noiembrie 2026); mutate aici din `25-niveluri-7-12.md`, 3.1.

Un nivel cu `bands` in definitie (nivelurile 7 - 12, din T7.4) are benzi care taie harta de sus pana jos. Nivelurile 1 - 6 nu au.

```js
bands: [{ at: 0.335, kind: 'chasm', w: 200, mech: 'plates1' }, { at: 0.665, kind: 'chasm', w: 200, mech: 'plates2' }]
```

- `kind`: `chasm`, `water`, `lava` dau celule cu codul 2 (eroii nu trec, obiectele aruncate zboara peste). `wall` da codul 3 (nu trece nimic).
- Mijlocul benzii serpuieste: `bandX(g, y) = at * 3200 + 40 * sin(y / 260 + faza)`. Marginile: `bandLeft`, `bandRight` (`065-mech.js`).
- `genLevel` taie benzile imediat dupa drum. Fiecare banda are o singura trecere, unde o taie drumul: 3 randuri inalte, lata cat banda plus 60 de fiecare parte. Celulele trecerii au steagurile 1, 2, 8 si 32: acolo nu se pun copaci, oua, inamici sau decor.
- Verificarea ca totul se poate atinge (`reach`) se face cu trecerile deschise. Abia dupa ea `placeMechInputs` pune intrarile (placile) dupa reteta. Daca o intrare nu are loc bun, `genLevel` incearca urmatoarea samanta.
- O placa pentru oricine (`any`, poarta A a nivelului 7) sta pe drum, la cel putin `CONFIG.mech.plateGap` (700) de trecere. Placile cu `dy` stau langa banda, deasupra sau dedesubtul trecerii.
- `startPlay` inchide toate portile (`closeGates`): celulele trecerii primesc codul benzii. Cand nivelul se face din nou (din pauza, "Reia nivelul"), portile sunt iar inchise. Dupa un ajutor nivelul nu se mai face din nou (din 2 decembrie 2026).
- Fiecare poarta e in `L.gates`, fiecare intrare in `L.inputs`. Campurile: `docs/25-niveluri-7-12.md`, 3.2.

Harta aleasa pentru nivelul 7 e `art/krea-ref/nivel7-harta.jpg` (varianta 1, 26 noiembrie 2026). E doar o referinta: nu intra in joc. Din ea se fac piesele nivelului in T7.4.

## Nivelul 7: Canionul Podurilor de Lumină

Facut in T7.4 si T7.5 (26 - 27 noiembrie 2026); mutat aici din `25-niveluri-7-12.md`, sectiunea 4.

Primul nivel al Partii a doua. In `LEVEL_DEFS_L`, pozitia 6, cu cheia `canyon`. `CONFIG.lupta.levels` e 7, deci `chapters()` il pune dupa lupta mare, in Partea a doua.

| Ce | Cum |
|---|---|
| Definitia | `look: 'diorama'`, `pal: 'canyon'`, `music: 'l5'` (muzica nivelului 6: cheia `'l6'` din specificatie nu exista), `wind: 0.7`, `birds: 2`, `beetles: [0, 1, 2]`, `stars: ['islet', 'nook', 'treetop']`, `toy: 'seesaw'`, `cage: true`. |
| Benzile | Doua prapastii (`chasm`, latime 200), la 0.335 si 0.665: `plates1` si `plates2`. |
| Prapastia | Celulele ei au codul 2 (ca apa), dar si bitul 64 in `L.flag`: nu intra in `L.waterCells` (fara valuri si oglindire). Le picteaza `paintChasm`, o data: albastru adanc la pereti (`#3A4A8A`), mai deschis la mijloc (`#6A7AC0`), ceata, luminite, buza de stanca somon. Trecerea e pictata tot ca prapastie; podul se deseneaza peste ea. |
| Stalpul | Steaua `islet` sta pe un stalp de piatra in prima prapastie, la cel putin 380 de trecere. Se ia doar cu un lucru aruncat (eroii nu ajung la ea). |
| Balansoarul | `L.toy`, in treimea din mijloc, langa drum. `placeMechInputs` nu pune o placa la mai putin de 320 de el. |
| Inamicii | Pe nivelurile cu benzi, `place` ii imparte pe treimi pe rand: fiecare treime are de unde da diamante. Cota (15) si cele doua lupte cu George sunt ca pe nivelul 6 (al saptelea numar din `duelHp`, `duelFinalHp`, `fieldEnemies`, `miniGeorge.perLevel`, `midThrows`, `nestEnemies`, `enemyHp`). |
| Paleta | `PALS.canyon` (cu `chasm`) si `PALS_ART.canyon` (imaginile `l7_*`). |

Capcana: in `PALS_ART`, `rock`, `bush`, `tree`... sunt nume de imagini, nu culori. Cine are nevoie de culoarea stancii o ia din `PALS[def.pal]`. Prima pictura a prapastiei a iesit neagra la margini din cauza asta.

Ce mai stie nivelul 7 (T7.5):

- Dupa el vine lupta mare, care e mereu ultimul capitol (27 noiembrie 2026). Dupa ultimul capitol, ecranul de final de nivel duce la ecranul de start.
- Botii il termina singuri (cam 90 s) si in doi (cam 185 s), cu cel mai lung timp fara progres de 13 - 17 s (`17-testare.md`).
- George lupta mereu pe partea eroilor (`10-gameplay.md`).


## Update 27 noiembrie 2026: nivelurile 8 si 9 (T8)

`CONFIG.lupta.levels` este 9. Fiecare lista pe niveluri din `CONFIG.lupta` are acum al noualea numar.

### Nivelul 8: Atelierul lui George (`works`)

- Definitia: `LEVEL_DEFS_L[7]` in `src/06-level.js`. Muzica `l4`, paleta `works`, `look: 'diorama'`.
- Doua benzi `wall` (cod 3): `targets1` (poarta A) si `targets2` (poarta B).
- Tintele sunt turcoaz (Boon) sau albastre (Killer). O putere a eroului lor conteaza (`targetHit`). A celuilalt doar scutura tinta.
- Poarta A: doua tinte, `allWithin`, 4 secunde unul de altul. Poarta B: patru tinte in ordine, `seq`: Boon, Killer, Killer, Boon. O tinta gresita reia secventa (nu pe Ușor).
- Benzile rulante: `L.belts`, `L.beltDir`, 140 de unitati pe secunda (`CONFIG.mech.beltPush`). Celulele lor au codul 1, dar nu incetinesc.
- Butonul rosu (`L.toy`, `kind: 'button'`): robotii danseaza 5 secunde, o data la 30 (`CONFIG.mech.danceTime`, `danceEvery`).
- Imaginile Krea ale nivelului (27 noiembrie 2026): `works_tree1` (stalp de lampa), `works_tree2` (conserva cu arc si roata dintata), `works_bush` (roti dintate), `works_rock` (piulita si surub), `works_spark` (bec), `works_flowers` (suruburi marunte), in `PALS_ART.works`.

### Nivelul 9: Lacul Nuferilor Uriași (`lake`)

- Definitia: `LEVEL_DEFS_L[8]`. Muzica `l2`, paleta `lake` (noapte), `look: 'diorama'`.
- Doua benzi `water` (cod 2), late de 400 si 480: `raft1` si `raft2` (`need: 3`, a doua are `current: true`).
- Apa se picteaza din `L.waterCells` cu valuri (`paintWater`). Celulele trecerii sunt 0 la generare si primesc codul 2 in `closeGates`, la `startPlay`.
- Pluta, manivelele si regulile lor: `docs/10-gameplay.md`, "Plutele si manivelele (T8)".
- Jucaria nivelului: nuferii (`L.toy`, `kind: 'lilies'`, `updateToy`). Un erou care calca pe unul sare (`boing`). Sunt doar pe mal.
- Steaua de pe insulita: un nufar de piatra la marginea apei, luata cu o lovitura de invartire sau cu o minge, ca steaua stalpului de la nivelul 7.
- Nivelul e mai lung: 4800 de unitati in loc de 3200 (`w: 4800` in definitie; `buildLevel` ia `def.w || 3200`). Cuibul sta la `WW - 250`. Are 50 de copaci, 15 pietre si mai multi roboti.
- Imaginile Krea dupa harta aprobata (`art/krea-ref/nivel9-harta.jpg`, 27 noiembrie 2026): `lake_tree1`, `lake_tree2` (salcii), `lake_bush` (papura), `lake_rock`, `lake_spark` (cristal), `lake_flowers` (nuferi), in `PALS_ART.lake`.
- Nu sunt facute cristalele plutitoare din `25-niveluri-7-12.md` (banda B).

### Nivelul 10: Peștera Ecoului (`cave`) (T9, 28 noiembrie 2026)

- Definitia: `LEVEL_DEFS_L[9]`. Muzica `l1`, paleta `cave` (noapte), `look: 'diorama'`, `ambient: '#C8C0F0'` (era `#3A2E6A` pana pe 4 decembrie 2026: prea intunecat), `dark: true`.
- Doua benzi `wall` (cod 3), late de 160: `orb1` si `orb2`. Zidul e din pietre violet (`paintWall`, ramura `L.def.dark`); usa e o lespede de piatra care coboara in pamant (`drawStoneDoor`), cu semnul cristalelor pe care le asteapta.
- Cristalele de purtat sunt in `L.orbs` (`placeOrbs`, `src/065-mech.js`): Cristalul-Soare (`sun`, oricine) in prima treime, departe de cararea principala; cristalul turcoaz (al lui Boon) in jumatatea de sus a treimii din mijloc, cel albastru (al lui Killer) in jumatatea de jos.
- Piedestalele sunt intrari `kind: 'pedestal'`. Piedestalul Cristalului-Soare sta pe carare, la `CONFIG.mech.plateGap` (700) de trecere, ca prima placa de la nivelul 7.
- Ciupercile-felinar iau locul felinarelor (`lanterns: true`, `L.lanterns`). Nu se mai picteaza in fundal: se deseneaza la fiecare cadru (`drawShroomLantern`), pentru ca se aprind si se sting.
- Jucaria nivelului: cinci cristale cantatoare in peretele de sus, intre cele doua ziduri (`L.chimes`). Sunt `solids` de tip `chime`. Steaua `chime` sta ascunsa sub ele pana canta toate cinci.
- Steaua `islet` e pe un lac subteran (`pond: true`), steaua `nook` intr-un cerc de pietre.
- Imaginile sunt decupate din harta aprobata (`art/krea-ref/nivel10-harta.jpg`): `cave_tree1` (cristale), `cave_tree2` (stalagmite), `cave_spark`, `cave_rock`, `cave_bush`, `cave_flowers` (ciuperci mici), `cave_shroom` (ciuperca-felinar), `cave_sun` (Cristalul-Soare), `cave_ped` (piedestalul, recolorat in violet), `cave_chime0` - `cave_chime4` (cristalele cantatoare; primele doua sunt si cristalele mici de purtat). Nu s-au facut imagini Krea noi pentru acest nivel. Din 4 decembrie 2026 cristalele, ciuperca-felinar si Cristalul-Soare au filme Krea (`anim_cave_*`, `docs/05-pictura.md`, "Pestera vie").
- Diferente fata de `25-niveluri-7-12.md`: umbrele nu sunt un inamic nou, sunt monstrii copiilor care se poarta ca niste umbre; Cristalul-Soare nu sta la 700 de zid, ci departe de carare, iar piedestalul lui sta la 700 de trecere; muzica e `l1`, nu `l9` (nu exista).

## Update 1 decembrie 2026: ce sta in picioare in 3D (`L.stand3d`, `L.ground3d`)

`paintLevel` noteaza in `L.stand3d` fiecare imagine Krea care sta in picioare: copacii (`treeArt`), pietrele si tufisurile (`L.solids`), tortele, cele trei randuri de copaci de sus si tufisurile de pe margini (`drawArtStand`). Fiecare are `{ n, x, y, h }`: numele imaginii, piciorul si inaltimea.

Pe nivelurile din `CONFIG.look.view3dLevels`, `paintLevel` face si `L.ground3d`: o copie a picturii facuta dupa decor si inainte de umbrele lucrurilor solide, la care se adauga cuibul, culoarea benzii de sus si granulatia hartiei. E pamantul lumii 3D. `L.bg` ramane neschimbat: 2D-ul il foloseste ca inainte.

## Update 5 decembrie 2026: nivelul 1 e iarna

Nivelul 1 (`glade`) e acelasi nivel (aceeasi grila, aceleasi locuri), cu culorile `PALS_WINTER.glade` si imaginile `l1w_*` (`palOf`). Lacul are o margine de zapada (`P.winter` in pictura fundalului). La inceputul nivelului (`winterStart`, dupa brad) se pun 4 balti inghetate pe drum, cu loc liber in jur (`iceRoom`: fara apa, fara copaci sau pietre peste ele), si monstrii primesc patine sau schiuri (`gearAssign`). Jocul: `docs/10-gameplay.md`.

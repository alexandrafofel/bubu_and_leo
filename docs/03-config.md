# 03. CONFIG

> **Din 18 noiembrie 2026 exista un singur joc: "Cea mai grea luptă".** "Bubu și Leo" a fost scos (vezi `16-decizii.md`, "Un singur joc"). Orice schimbare se face doar in "Cea mai grea luptă". Ce scrie mai jos despre primul joc, despre alegerea jocului sau despre "ambele jocuri" este istoric.

`CONFIG` este primul lucru din cod (`src/01-config.js`). A fost cerut explicit: "Put a CONFIG object at the top of the code ... so I can easily make changes the kids ask for". Aici sunt toate valorile care se pot schimba fara sa intelegi restul codului.

Dupa o schimbare: salvezi, rulezi `./build.sh`, reincarci pagina. Daca modifici direct fisierul din `game/` (fara build), cauti `const CONFIG = {` la inceputul scriptului. Merge si asa, dar schimbarea se pierde la urmatorul build.

Valorile exacte de acum sunt si in [anexa D](anexe/D-config.md), generata din cod.

Unitatile: distantele sunt in unitati logice (ecranul are 1920 x 1080, un nivel 3200 x 1800). Timpii sunt in secunde. Vitezele sunt unitati pe secunda.

## Nume si limba

| Cheie | Valoare | Ce face | De ce |
|---|---|---|---|
| `villainName` | `'Ciori'` | Numele ciorii in vocea de la festival. | Numele din cerere. Celelalte texte cu Ciori sunt in `STR`. |
| `language` | `'ro'` | Limba la prima pornire: `'ro'` sau `'en'`. | Cererea initiala: totul in romana. Engleza a fost ceruta mai tarziu ca optiune. Dupa prima alegere din Setari conteaza valoarea salvata. |

## Eroii: `heroes[0]` este Bubu, `heroes[1]` este Leo

| Cheie | Valoare | Ce face | De ce |
|---|---|---|---|
| `name` | `'Bubu'`, `'Leo'` | Numele afisat. | Din cerere. |
| `color` (Bubu) | `#F08A3C` | Corpul lui Bubu, inelul de sub el, cardul de pe ecranul de start, insigna din HUD, sageata lui. | Portocaliu cald. Cerut: "Bubu = orange". |
| `color2` (Bubu) | `#6FA35E` | Petele. | Verde salvie, cerut: "green spots". Mai stins decat un verde pur, ca sa ramana in paleta calda. |
| `scarf` | `#D9463C` | Esarfa. | Rosu caramiziu, cerut: "tiny red scarf". |
| `color` (Leo) | `#F6C63C` | Tricoul, inelul, insigna, sageata lui. | Galben miere, cerut: "yellow-and-blue kit". |
| `color2` (Leo) | `#3F78C8` | Sortul, gulerul, al doilea inel. | Albastru. Al doilea inel albastru il deosebeste de Bubu chiar si pentru cine nu deosebeste bine portocaliul de galben. |
| `headband` | `#D9463C` | Bentita. | Acelasi rosu ca esarfa, ca cei doi sa para din aceeasi carte. |
| `speed` | 330 (Bubu), 350 (Leo) | Viteza de mers. | Leo e putin mai rapid. Bubu e mai greoi, ca un dinozaur. Diferenta e mica, ca cel mic sa nu ramana in urma. |
| `stompRadius` | 280 | Raza in care tropaitul ameteste inamicii si scutura copacii. | Mare, ca un copil de 6 ani sa nimereasca fara sa tinteasca. |
| `pullRadius` | 360 | Raza din care ouale zboara spre Bubu dupa tropait. | Mai mare decat raza de ametire: tropaitul e si unealta de adunat. |
| `stompCooldown` | 0.7 | Pauza minima intre doua tropaituri. | Destul de scurta ca sa nu para ca butonul nu merge. Destul de lunga ca apasatul continuu sa nu acopere ecranul de unde. |
| `stunTime` | 2.8 | Cat stau ametiti inamicii dupa tropait. Pe "Ușor" se inmulteste cu 1.3. | Timp sa treci pe langa ei. |
| `kickSpeed` | 760 | Viteza mingii la o apasare scurta. | Utila fara indemanare. |
| `kickSpeedMax` | 1400 | Viteza la sutul incarcat complet. | Aproape dubla, ca diferenta sa se simta. |
| `chargeTime` | 0.9 | Cat tii ✕ ca sa incarci complet. | Sub o secunda: un copil de 8 ani are rabdare pentru asta. |
| `ballLife`, `ballLifeMax` | 2.3, 3.8 | Cat zboara mingea dupa sut (scurt, plin). Apoi se intoarce singura la Leo. | Mingea nu se pierde niciodata. |

## Lungimea jocului

| Cheie | Valoare | Ce face | De ce |
|---|---|---|---|
| `levels` | 6 | Cate niveluri sunt inainte de boss (1 pana la 12). Peste 6, definitiile se repeta. | Cerere: 6 niveluri plus boss. |
| `levelDuration` | 360 | Durata tinta a unui nivel. Numarul de oua se calculeaza din ea. Soarele din HUD apune in acest timp. Dupa ea indiciile apar mereu si raza de adunare creste x 1.5. | Cerere: 5 pana la 7 minute pe nivel. |
| `eggsPerMinute` | 10 | Ritmul pentru durata nivelului: `levelDurationOf(L) = max(levelDuration, oua / eggsPerMinute * 60)`. Nu mai da numarul de oua (il da `quota`). | La prima versiune era 8. Am crescut la 10 ca nivelul sa fie mai plin. |
| `wavesPerLevel` | 3 | Ouale apar in atatea valuri, de la stanga la dreapta. Fiecare val e o treime din harta. | Copiii vad mereu un tinta apropiata, nu 60 de oua imprastiate. Le da si un ritm: val, Ciori trece pe cer, val nou. |
| `starsPerLevel` | 3 | Stele bonus pe nivel (0 pana la 3). | Din cerere. |
| `giantEggValue` | 20 | Cat valoreaza oul urias din pestera. | Destul ca sa merite cautat, nu atat incat sa conteze mai mult decat restul nivelului. |

## Dificultatea: `difficulty.easy`, `.normal`, `.hard`

Fiecare jucator alege a lui. Valorile se aplica jucatorului care le-a ales.

| Cheie | Ușor | Normal | Greu | Ce face |
|---|---|---|---|---|
| `enemySpeed` | 0.55 | 1.0 | 1.3 | Inmultitor pentru viteza gandacilor si conurilor din jurul jucatorului (raza 460). Cand doi jucatori sunt aproape, conteaza cel mai bland. |
| `pickupRadius` | 105 | 64 | 54 | Cat de aproape trebuie sa fii de un ou ca sa il iei. |
| `dizzyTime` | 1.0 | 2.0 | 2.4 | Cat dureaza ameteala dupa o lovitura. |
| `wakeRadius` | 0.75 | 1.0 | 1.25 | Inmultitor pentru distanta la care se trezesc gandacii. |
| `wind` | 0.5 | 1.0 | 1.25 | Cat te impinge vantul. |
| `ballSize` | 1.3 | 1.0 | 1.0 | Raza mingilor lui Leo se inmulteste cu aceasta valoare. Pe Ușor mingile sunt mai mari, ca sa le prinzi mai usor. (Inlocuieste vechiul `aimAssist`, scos din update.) |
| `ballSpeed` | 0.85 | 1.0 | 1.0 | Viteza mingilor lui Leo se inmulteste cu aceasta valoare. Pe Ușor zboara mai incet. |

Pe langa acestea, dificultatea mai schimba (in cod, nu in CONFIG):

- Mini-luptele: inimile paznicului (-1 pe Ușor, +1 pe Greu, dupa cel mai greu jucator conectat), viteza lui, cat sta obosit, cate atacuri face la rand. Vezi `11-mini-lupte.md`.
- Boss-ul: cat zboara conurile spre tine (1.9 s, 1.4 s, 1.15 s) si cat sta Ciori jos (x 1.35, x 1, x 0.8 dupa dificultatea lui Leo).

| Cheie | Valoare | Ce face | De ce |
|---|---|---|---|
| `defaultDifficulty` | `['easy', 'normal']` | Dificultatea la prima pornire, pentru Bubu si Leo. | Bubu e jucat de cel mic. |
| `guideArrow` | `[true, false]` | Sageata ajutatoare pornita sau nu, pentru Bubu si Leo. | Ceruta pentru cel de 6 ani. Cel de 8 ani nu are nevoie. Se schimba din Setari. |

`"Greu"` a fost adaugat in al doilea update, cand cel de 8 ani a spus ca jocul nu e destul de provocator.

## Obstacole

| Cheie | Valoare | Ce face | De ce |
|---|---|---|---|
| `beetleSpeed` | 150 | Viteza gandacului care te urmareste. | Mai lent decat eroii (330, 350): poti mereu sa scapi. |
| `beetleWakeRadius` | 205 | Distanta la care se trezeste un gandac. | Trebuie sa treci aproape ca sa il trezesti. Poti ocoli. |
| `pineconeSpeed` | 165 | Viteza conurilor pe culoar. Unele niveluri o inmultesc (`coneSpeed` 0.75 pe pajiste). | Destul de lent ca sa vezi conul venind. |
| `mudSlow` | 0.45 | Viteza in noroi. | Se simte clar, dar nu te opreste. |
| `windEvery` | 9 | Secunde intre rafale (variaza intre x 0.8 si x 1.2). | Destul de rar ca vantul sa fie un eveniment, nu o pedeapsa continua. |
| `windDuration` | 2.6 | Cat sufla o rafala. | |
| `windForce` | 185 | Cat de tare impinge vantul (unitati pe secunda la putere 1). | Mai mic decat viteza eroilor: mersul impotriva vantului inca inainteaza. |

Inainte de fiecare rafala este 1 secunda de avertizare (sunet "whoosh" si frunze).

## Ajutoare

| Cheie | Valoare | Ce face | De ce |
|---|---|---|---|
| `butterflyEvery` | `[40, 70]` | Fluturele apare la un interval intamplator intre 40 si 70 de secunde. Primul apare dupa 20 pana la 32 de secunde. | O surpriza de cateva ori pe nivel. |
| `butterflyBoost` | 1.5 | Inmultitorul de viteza. | |
| `butterflyTime` | 6 | Cat tine viteza. | |
| `hintAfter` | 10 | Dupa atatea secunde fara un ou, apare sageata aurie spre cel mai apropiat ou. | Copiii nu raman blocati. |

## Boss

| Cheie | Valoare | Ce face | De ce |
|---|---|---|---|
| `boss.hits` | 5 | Cate suturi in cuib castiga lupta. (Era 3.) | Update 13 noiembrie: boss-ul mai greu. |
| `boss.shakes` | `[2, 2, 3, 3, 3]` | Cate tropaituri langa copac il dau jos pe Ciori, pe runda. (Era `[1, 2, 2]`.) | Fiecare runda cere mai multe tropaituri. |
| `boss.downTime` | 5 | Cat sta Ciori jos (momentul pentru sut). (Era 7.) | Fereastra mai scurta pentru sut. |
| `boss.throwEvery` | `[3, 2.5, 2.1, 1.8, 1.6]` | Secunde intre conurile aruncate, pe runda. (Era `[3.4, 2.7, 2.2]`.) | Conurile vin mai des. |

## Mini-lupte: `duel`

| Cheie | Valoare | Ce face | De ce |
|---|---|---|---|
| `enabled` | `true` | `false` scoate mini-luptele. Cuibul se deschide imediat dupa ultimele oua. | Un comutator simplu daca nu plac. |
| `hp` | `[3, 3, 4, 4, 4, 5]` | Inimile paznicului pe fiecare nivel. Pe Ușor una mai putin, pe Greu una mai mult, minim 2. | Cresc spre final. |
| `tiredTime` | 2.4 | Cat sta paznicul obosit. Pe Ușor x 1.4, pe Greu x 0.75. Plus 0.7 daca s-a lovit de un perete. | Fereastra in care loviturile conteaza. |
| `eggsPerHit` | 4 | Oua care sar la fiecare lovitura. | Cel mic are de adunat in timp ce cel mare se lupta. Cerut explicit. |
| `eggsAtEnd` | 8 | Oua care sar la ultima lovitura. | Recompensa. |
| `finalHp` | `[5, 5, 6, 6, 7, 8]` | Inimile paznicului de la cuib, pe nivel (lupta a doua). | Update 13 noiembrie: lupta de la cuib e mai grea. |
| `finalSize` | 1.3 | Paznicul de la cuib e desenat si se loveste de atat de ori mai mare. | Cerut: "lupta mai grea". |
| `finalSpeed` | 1.25 | Inmultitor pentru viteza si atacurile paznicului de la cuib. | |
| `finalPrep` | 0.75 | Inmultitor pentru timpul de avertizare inainte de atac (mai scurt). | |
| `finalTired` | 0.75 | Inmultitor pentru cat sta paznicul obosit (fereastra mai scurta). | |
| `finalExtra` | 1 | Un atac in plus la fiecare runda. In plus, cand e suparat, inca unul. | |
| `angryAt` | 0.5 | Sub aceasta parte din inimi paznicul de la cuib se supara: un atac in plus si tremura ecranul putin. | |

## Control

| Cheie | Valoare | Ce face | De ce |
|---|---|---|---|
| `deadzone` | 0.25 | Zona moarta a stick-ului. Codul foloseste minimum 0.25 chiar daca scrii mai putin. | Cerere: "deadzone at least 0.25". Controllerele vechi au stick-uri care nu revin perfect la centru. |
| `vibration` | `true` | Vibratiile pornite la prima pornire. | Se schimba din Setari. |
| `keys` | vezi mai jos | Tastele de la inceput, pentru jucatorul 1 si 2. | Din cerere: WASD + Spatiu, sageti + Enter. |

Din 3 decembrie 2026 (I10) fiecare jucator are si tasta `p` (cheama animalul, ca L2): `T` pentru primul, `,` (Comma) pentru al doilea.

`keys` foloseste numele `KeyboardEvent.code`: `KeyW`, `ArrowUp`, `Space`, `Enter`. Asa tastele sunt aceleasi pe orice aranjament de tastatura (inclusiv romana). Tastele se pot schimba din Setari. "Tastele de la început" din Setari revine la aceste valori.

## Sunet

| Cheie | Valoare | Ce face | De ce |
|---|---|---|---|
| `volume.music` | 0.5 | Volumul muzicii la prima pornire (0 pana la 1). | Cerere: muzica "low volume". In plus, muzica e inmultita cu 0.55 in cod. |
| `volume.ambient` | 0.7 | Sunetele lumii: pasari, apa, vant, inamici, meniuri. | |
| `volume.characters` | 0.8 | Sunetele eroilor: pasi, voci, puteri, oua. Si vocea care citeste povestea. | Cele mai importante pentru copii. |
| `footsteps` | `true` | Pasii eroilor. | Ceruti in al doilea update. Se pot opri daca devin obositori. |
| `voice` | `true` | Citirea cu voce a povestii nivelurilor. | Din cerere. Functioneaza doar daca macOS are o voce in limba aleasa. |
| `voiceRate` | 0.9 | Viteza vocii. | Putin mai rar decat normal, pentru copii. |

## Aspect

| Cheie | Valoare | Ce face | De ce |
|---|---|---|---|
| `fontTitle` | `Georgia, "Times New Roman", serif` | Fontul titlurilor. | Un serif rotund, ca pe coperta unei carti. Exista pe orice Mac. |
| `fontUI` | `"Avenir Next", "Trebuchet MS", ...` | Fontul textelor mici. | Avenir Next e pe orice Mac si se citeste usor de departe. Restul sunt rezerve. |
| `maxRenderWidth` | 1920 | Latimea maxima reala a canvas-ului. | Pe un ecran Retina canvas-ul ar putea avea 3840 de pixeli latime. Limita tine jocul fluid. Coboara la 1600 sau 1280 daca Mac-ul se misca greu. |
| `saveKey` | `'bubu-leo-oua-de-aur-v1'` | Numele salvarii in `localStorage`. | Daca il schimbi, jocul porneste de la zero (salvarea veche ramane, dar nu mai e citita). |

## Valori noi din update-ul din 13 noiembrie 2026

| Cheie | Valoare | Ce face | De ce |
|---|---|---|---|
| `nestSafe` | `true` | Cuibul e adapost pe tot nivelul: un erou in cuib nu e lovit si nu e luat de vant. | Cerut: "sa nu il ia vantul, sa nu poata fi lovit in niciun stadiu". |
| `nestSafeRadius` | 150 | Cat de aproape de centrul cuibului trebuie sa fii ca sa fii la adapost. (Era `duel.safeRadius`.) | |
| `nestHideSoundGap` | 3 | Secunde intre doua "ih-ih" cand eroii intra si ies din cuib in graba. | Sa nu se repete. |
| `heroes[1].ballsPerKick` | 8 | Cate mingi pleaca la o apasare de ✕, la distante egale in cerc. | Cerut: puterea in toate directiile. |
| `heroes[1].ballsPerKickMax` | 12 | Cate mingi pleaca la sutul incarcat complet. | |
| `heroes[1].kickCooldown` | 1.2 | Secunde dupa un sut in care o noua apasare cheama mingile inapoi. Dupa aceea, o apasare trage un sut nou. | |
| `decorPerLevel` | 1700 | Cate lucruri mici de decor are fiecare nivel (iarba, flori, pietre...). 6 niveluri x 1700 = 10.200. | Cerut: minim 10.000 de elemente. |
| `babble` | `true` | Personajele vorbesc in cuvintele lor inventate (30 pentru fiecare). `false` = doar sunetele efectelor. | Cerut: "un fel de limba a lor". |

## Valori noi din update-ul din 14 noiembrie 2026

Toate sunt comune celor doua jocuri, in afara de blocul `lupta`.

### Ajutorul: `rescue`

| Cheie | Valoare | Ce face | De ce |
|---|---|---|---|
| `enabled` | `true` | Un erou lovit asteapta pana il ajuta prietenul cu □. `false` = regula veche: se ridica singur dupa `dizzyTime`. | Cerut. |
| `reachNear` | (scos 2 decembrie 2026) | Cat de aproape trebuia sa vina primul erou (Bubu, Boon) ca sa ajute. Acum ajutorul vine de oriunde. | Cerut: "tb sa vina aproape si îl vindeca cu mâinile". 180 = cam trei latimi de erou. La 130 botii nimereau greu locul langa un perete. |
| `reachFar` | (scos 2 decembrie 2026) | De la ce distanta putea ajuta al doilea erou (Leo, Killer). Acum ajutorul vine de oriunde. | Cerut: "poate sta mai departe si ii da o minge magică". 620 = cam o treime din latimea ecranului. |
| `ballSpeed` | 900 | Viteza mingii magice. | Ajunge in mai putin de o secunda. |
| `safeAfter` | 2.6 | Secunde in care nimic nu il atinge pe eroul abia ridicat. | Cu 1.6 era lovit din nou inainte sa plece de langa inamic. |
| `bothDown` | (scos 2 decembrie 2026) | Amandoi loviti: se ridicau singuri dupa atatea secunde. Acum amandoi apasa ○ impreuna. | Cererea proprietarei: nu se mai reincepe si nimeni nu se ridica singur cand se poate ajuta. |
| `autoAfter` | 0 | Dupa cate secunde se ridica singur un erou. 0 = niciodata. | Cererea spune "pana când celălalt jucător nu vine". Reglajul exista daca asteptarea e prea lunga pentru cel mic. |
| `callEvery` | 5 | Secunde intre doua strigate dupa ajutor. | |

### Inamicii mici: `smallEnemy`

| Cheie | Valoare | Ce face |
|---|---|---|
| `hits` | 2 | Lovituri pana dispare un gandac sau un con (robot, melc, pasare in al doilea joc). |
| `respawn` | 22 | Secunde pana apare altul in locul lui. |

### Mila in mini-lupte: `duel.mercy`, `duel.mercyMax`

| Cheie | Valoare | Ce face |
|---|---|---|
| `mercy` | 0.06 | Pentru fiecare erou lovit intr-o lupta, paznicul avertizeaza cu 6% mai mult, e cu 3.6% mai incet si sta obosit cu 12% mai mult. 0 = oprit. |
| `mercyMax` | 10 | Se numara cel mult atatea lovituri. De la acest numar in sus, orice lovitura pe paznic conteaza, ca pe Ușor. |

De ce: cu regula ajutorului o lovitura costa mult mai mult timp decat inainte. Vezi `11-mini-lupte.md`.

### Tastele: `keys[k].b`

Tasta "Ajută prietenul": `KeyE` pentru primul jucator, `ShiftRight` pentru al doilea. (De la T2 ajutorul e pe butonul ○, nu pe □; numele campului a ramas `b`, ca salvarile vechi sa ramana bune.)

### Al doilea joc: `lupta`

Cat se joaca "Cea mai grea luptă", `lupta.heroes`, `lupta.villainName` si `lupta.boss` iau locul valorilor cu acelasi nume. Restul din `CONFIG` e comun. Fiecare valoare din `lupta` e explicata in `21-cea-mai-grea-lupta.md`, sectiunea "Reglaje".

Atentie: `heroes[0]` si `heroes[1]` din tabelele de mai sus sunt eroii primului joc. Pentru Boon si Killer schimbi `lupta.heroes[0]` si `lupta.heroes[1]`.

## Update 18 noiembrie 2026: `lupta.levels`

| Cheie | Valoare | Ce face |
|---|---|---|
| `lupta.levels` | 6 | Cate niveluri are al doilea joc. Partea a doua il creste cu fiecare nivel nou, pana la 12. Lista de capitole (`chapters()`) se face din el. |

`levels` (primul joc) ramane. `levelCount(id)` citeste valoarea jocului cerut.

## Update 18 noiembrie 2026 (T2): tastele noi si fuga

### Tastele: `keys[k].c` si `keys[k].r`

| Camp | Ce e | Jucatorul 1 | Jucatorul 2 |
|---|---|---|---|
| `a` | prima putere (butonul ✕) | `Space` | `Enter` |
| `b` | ajuta prietenul (butonul ○) | `KeyE` | `ShiftRight` |
| `c` | a doua putere (butonul □) | `KeyQ` | `Slash` |
| `r` | fuga (L3, apasarea stick-ului) | `ShiftLeft` | `AltRight` |
| `g` | da un ou prietenului (L1) | `KeyR` | `Period` |

Butoanele de controller nu se regleaza. O salvare veche, fara `c`, `r` si `g`, primeste valorile de aici. (`g` a venit cu T14.3, 22 noiembrie 2026.)

### Fuga: `sprint`

| Cheie | Valoare | Ce face |
|---|---|---|
| `enabled` | `true` | `false` opreste fuga cu totul. |
| `mult` | 3 | De cate ori mai repede. Cerere: "sa mearga mult mai repede (x3)". |
| `maxSpeed` | 1100 | Viteza nu trece niciodata de atat, nici cu racheta. |
| `mode` | `'click'` | `'click'`: o apasare, fuga tine pana lasi stick-ul (o a doua apasare o lasa sa continue). `'hold'`: numai cat L3 e apasat. |
| `stopAfter` | 0.25 | Secunde cu stick-ul in centru pana se opreste fuga. |
| `startTilt` | 0.12 | Cat trebuie impins stick-ul (dupa zona moarta, 0 - 1) ca o apasare de L3 sa porneasca fuga. Inainte era 0.5 (I9). |
| `idleTilt` | 0.02 | Sub atat stick-ul e "in centru" pentru `stopAfter`. Inainte era 0.25 (I9). |
| `armFor` | 0.6 | Secunde cat o apasare de L3 e tinuta minte cand nu poate porni fuga inca (stick in centru, aruncare incarcata). Fuga porneste indata ce se poate (I9). |
| `inDuel` | `true` | `false` = fara fuga in mini-lupte. |
| `max` | 0 | Secunde de fuga pana e nevoie de odihna. 0 = fara limita. |
| `rest` | 2 | Odihna, cand `max` nu e 0. |
| `step` | 12 | Cat de mult se misca eroul intr-un pas de coliziune. Vezi `10-gameplay.md`, "Fuga". |
| `wordGap` | 6 | Cel mult un cuvant "fug!" la atatea secunde. |

## Update 19 noiembrie 2026 (T3): puterile in `CONFIG`

Fiecare erou spune ce abilitate are pe fiecare buton:

```js
// CONFIG.heroes[0] (Bubu):        power: 'spin',  power2: null
// CONFIG.heroes[1] (Leo):         power: 'throw', power2: null
// CONFIG.lupta.heroes[0] (Boon):  power: 'spin',  power2: 'throw', throw: { ... }
// CONFIG.lupta.heroes[1] (Killer):power: 'throw', power2: 'spin',  spin:  { ... }
```

`throw` al lui Boon (oasele): `look: 'bone'`, `speed: 700`, `speedMax: 1250`, `charge: 0.9`, `n: 8`, `nMax: 12`, `cooldown: 1.2`, `life: 2.3`, `lifeMax: 3.8`.

`spin` al lui Killer (manusile): `look: 'gloves'`, `radius: 220`, `pull: 300`, `time: 0.85`, `cooldown: 1.6`, `stun: 2.8`.

Un erou fara bloc propriu foloseste numele vechi de pe el (`stompRadius`, `kickSpeed`...), prin `abil(k, kind)`. `power2: null` inseamna ca □ nu face nimic.

## Update 2 decembrie 2026: `CONFIG.rescue` (ajutorul de oriunde, apasarea impreuna)

| Cheie | Valoare | Ce face | De ce |
|---|---|---|---|
| `ballSpeed` | 900 | Viteza osului (Boon) sau a mingii (Killer) pe drumul spre prietenul lovit. | Ajunge in mai putin de o secunda, de oriunde pe nivel. |
| `limit` | 10 | Secundele in care prietenul il ajuta de oriunde. Dupa ele, amandoi apasa ○ impreuna. | Cererea: 10 secunde, apoi amandoi apasa impreuna. |
| `together` | 1.2 | Cat de departe pot fi cele doua apasari "impreuna" una de alta (secunde). | "Un delta destul de generos sa nu creeze frustrare." |

Scos: `reachNear`, `reachFar`, `bothDown`, `bothDownRestart`, `restart`, `limitMercy`, `retryMercy`, `retryScreen`. `limit: 0` nu mai inseamna "fara numaratoare".

## Update 19 noiembrie 2026 (T4): `CONFIG.rescue`, cele 10 secunde

> Din 2 decembrie 2026 cheile `limitMercy`, `retryMercy`, `bothDownRestart`, `restart` si `retryScreen` s-au scos (vezi sectiunea de sus). `limit` ramane 10.

| Cheie | Valoare | Ce face |
|---|---|---|
| `limit` | 10 | Secundele pe care le are prietenul ca sa ajute. 0 = fara numaratoare (regula de dinainte). |
| `limitMercy` | 15 | Limita dupa `retryMercy` reinceperi ale aceluiasi capitol. |
| `retryMercy` | 3 | Dupa cate reinceperi creste limita. 0 = nu creste niciodata. |
| `bothDownRestart` | `true` | Amandoi jos: nivelul reincepe dupa `bothDown` secunde. `false` = se ridica singuri, ca inainte. |
| `restart` | `'level'` | De unde se reia: inceputul capitolului. (`'wave'` e pastrat pentru mai tarziu, nu e facut.) |
| `retryScreen` | 2.2 | Cat sta pe ecran cartonasul "Încă o dată!". |

`autoAfter` ramane in `CONFIG`, dar nu se mai foloseste cat timp `limit` e mai mare ca 0.

## `CONFIG.quota` (T14.1, 22 noiembrie 2026)

| Cheie | Valoare | Ce face |
|---|---|---|
| `on` | `true` | `false` = regula veche: 60 de oua, nicio cota. |
| `perLevel` | `[10, 15, 20, 25, 30, 35, 40, ...65]` | Cate oua trebuie sa gaseasca fiecare erou, nivelurile 1 - 12. |
| `cap` | 1.5 | Cat poate tine un erou, din cota. Se foloseste din T14.2. |
| `extra` | 2.2 | Ouale de pe harta = `ceil(extra * cota)`. Trebuie sa fie intre 2 si `2 * cap`. |
| `giveRange`, `giveEvery`, `flyTime`, `autoGive`, `autoEvery` | | Pentru L1 si ajutorul automat (T14.3 - T14.6). Nefolosite inca. |

Daca `extra` e in afara intervalului sau lipseste o cota, jocul scrie o singura data `console.error` la pornire si foloseste 60 de oua pe nivel, ca inainte.

## Update 21 noiembrie 2026 (T6.1): `CONFIG.look`

Stilul grafic nou (`docs/24-sisteme-noi.md`, S7) are reglajele lui. Fiecare se poate stinge singur, ca un Mac mai vechi sa poata juca.

| Cheie | Acum | Ce face |
|---|---|---|
| `look.lights` | `true` | Harta de lumina care se misca (S7.5). `false` lasa vinieta de noapte de acum. Se foloseste de la T6.7. |
| `look.front` | `true` | Planul din fata, cu lucruri mari si sterse la marginile ecranului (S7.4). Se foloseste de la T6.6. |
| `look.lightGlow` | `0.6` | Cat de tari sunt luminile hartii peste ambianta (cu cat ambianta e mai inchisa, cu atat mai tari). T6.7. |
| `look.view3d` | `false` | Lumea desenata in 3D cu Three.js (`docs/29-plan-3d.md`). E si in Setari ("Lume 3D"), unde alegerea se salveaza (`Opt.view3d`). Doar pe nivelurile din `view3dLevels`. |
| `look.view3dLevels` | `['glade']` | Nivelurile facute deja in 3D (pasul 2: nivelul 1). Celelalte raman 2D si cu "Lume 3D" pornita. |
| `look.view3dSun` | `[-0.6, 2.4, -0.45]` | De unde vine soarele: stanga, sus, spate (spre partea de sus a ecranului). Umbrele cad spre dreapta si in fata. Cu cat al doilea numar e mai mare, cu atat umbrele sunt mai scurte. |
| `look.view3dSunLight` | `1.7` | Cat de tare e soarele. Impreuna cu `view3dSky`, pamantul in soare are culorile pictate. |
| `look.view3dSky` | `1.55` | Cat de tare e lumina cerului: ea ramane in umbra. |
| `look.view3dShadows` | `true` | Umbre reale pentru tot ce sta in picioare. `false` = fara (un calculator mult mai lent). |
| `look.view3dShadowMap` | `2048` | Pixelii imaginii umbrelor: mai mult = umbre mai clare, mai lent. |
| `look.view3dShadowStrength` | `0.75` | Cat de inchisa e o umbra: 0 = deloc, 1 = ramane doar lumina cerului. |
| `look.view3dFade` | `0.6` | Cat ramane dintr-un copac (piatra, tufis) cand un erou, un monstru sau un animal sta in spatele lui. |
| `look.view3dFlatRes` | `1` | Claritatea stratului cu ce sta pe jos (diamante, stele, sageti). 1 = ca ecranul. |
| `look.view3dBox` | (lista) | Cutia fiecarui lucru pictat in jurul piciorului, in unitati de lume: `[latime, sus, jos]`, pe feluri (`0` erou, `1` monstru, `2` melc, `4` minge, `5` Ciori, `6` George, `7` soldat, `pet_*` Lola, Câine, bradul, cadourile). Prea mica taie desenul (testul o prinde); prea mare costa timp. |
| `look.view3dTilt` | `55` | Grade: de cat de sus priveste camera 3D. 90 = drept de sus. Un punct de pe pamant ramane unde e in 2D. |
| `look.view3dHills` | `30` | Unitati: cat de inalte sunt dealurile mici ale pamantului 3D. Doar in desen; regulile nu le vad. |
| `look.view3dAA` | `false` | Margini netezite in 3D. Fara placa video costa mult; acuarela de la pasul 5 le inmoaie oricum. |
| `look.preview` | `false` | `true` = cadrul nou (harta de lumina, planul din fata, ceata de aer) si pe nivelurile 1 - 6, ca sa se vada inainte sa existe nivelurile 7 - 12. Altfel il au doar nivelurile cu `look: 'diorama'`. T6.6. |
| `look.frontFade` | `0.2` | In cate secunde se stinge un lucru din planul din fata cand vine un erou langa el. |
| `look.frontMin` | `0.15` | Cat ramane din el stins. |
| `look.frontPar` | `1.15` | De cate ori se misca planul din fata fata de camera (paralaxa). |
| `look.frontNear` | `220` | La ce distanta (pe ecran) de un lucru din fata incepe sa se stinga, ca sa fie deja stins cand eroul ajunge sub el. |
| `look.motes` | `40` | Cate fire de praf plutesc in lumina (in spatiul ecranului). `0` = niciunul. T6.8. |
| `look.halo` | `0.5` | Cat de tare stralucesc lucrurile care lumineaza (torte, cristale, lava): alpha 0.35 - 0.6 in jurul acestei valori. `0` = niciun halou. T6.8. |
| `look.haloMax` | `12` | Cel mult atatea halouri pe cadru, in plus fata de cele `maxLights` lumini. T6.8. |
| `look.waves` | `true` | Apa nivelurilor noi: doua randuri de valuri, oglindire, sclipiri. `false` = vechea clipire. T6.8. |
| `look.waveSpeedA`, `look.waveSpeedB` | `14`, `9` | Unitati pe secunda: primul rand de valuri merge spre dreapta, al doilea spre stanga. T6.8. |
| `look.freeze` | `0.06` | Cate secunde sta jocul la o lovitura mare (S7.6): `updatePlay` nu ruleaza, desenul da. `0` = nu sta deloc. T6.9. |
| `look.kick` | `0.04` | Cu cat se apropie camera la o lovitura mare (4%). `0` = nu se apropie. T6.9. |
| `look.kickIn`, `look.kickOut` | `0.15`, `0.4` | In cate secunde se apropie camera si in cate revine. T6.9. |
| `look.anticipate` | `0.15` | Cate secunde se trage inapoi un mecanism (`mechMove`) sau George inainte sa arunce. `0` = deloc. T6.9. |
| `look.maxLights` | `24` | Cate lumini se deseneaza intr-un cadru. Daca sunt mai multe, raman cele mai apropiate de mijlocul ecranului. De la T6.7. |
| `look.tailLift` | `0.18` | Cat se ridica coada lui Boon si a lui George la viteza de mers (radiani). La fuga mai mult, pana la `tailMax`. T6.5. |
| `look.tailMax` | `0.5` | Cel mai sus pana unde se ridica coada. |
| `look.tailSpring` | `70` | Cat de tare e arcul cozii: mai mare = urmeaza corpul mai repede, cu mai putina leganare. |
| `look.armSwing` | `0.45` | Cat se balanseaza bratele lui Killer la mers (radiani). |
| `look.armSwingRun` | `0.8` | La fuga. |
| `look.breath` | `0.02` | Respiratia cand stau: corpul creste de la 1 la 1.02. `0` = nu respira. |
| `look.blinkMin`, `look.blinkMax` | `3`, `6` | Clipit la intamplare, la 3 - 6 secunde, pentru fiecare personaj altfel. |
| `look.squashStart`, `look.squashStop` | `-0.1`, `0.12` | Intindere cand porneste (negativ = mai inalt), turtire cand se opreste. |
| `look.squashLand` | `0.18` | Turtire la aterizare (dupa o saritura sau cand il lasa pasarea jos). |
| `look.squashRun` | `-0.16` | Intindere cand porneste fuga (L3). |

La T6.1 valorile sunt doar scrise, nu si citite: `lit()` nu are nevoie de ele. Sarcinile T6.6 - T6.9 le folosesc pe rand.

T6.10: nu se adauga chei noi; testul `tests/stil-grafic.js` si bugetul din `performanta.js` citesc `look.*` asa cum sunt.

## Update 22 noiembrie 2026: T15, George si diamantele din inamici

`CONFIG.quota`:

- `perLevel`: 15 pe toate nivelurile (era 10, 15, 20 ...). Dificultatea vine din inamici, nu din cota.
- `cap` s-a scos: nu mai exista o limita de sus. `extra` ramane doar pentru regula veche, fara cota.

`CONFIG.lupta` (toate sunt puncte de pornire, de reglat la joaca):

| Cheie | Valoare | Ce face |
|---|---|---|
| `fieldEnemies` | `[12, 14, 15, 15, 17, 18]` | Inamici mici pe nivel: roboti, melcii copacilor, conurile. Robotii completeaza ce lipseste. |
| `treeSnails` | 2 | Melci care ies dintr-un copac care straluceste, cand e scuturat. |
| `enemyDrop` | 1 | Diamante lasate de un inamic mic invins. |
| `miniGeorge` | `{ hp: 3, perLevel: [1, 1, 1, 2, 2, 2], speed: 110, near: 640, drop: 1 }` | Micul George: inimi, cati pe nivel, viteza, de la ce distanta urmareste, diamante lasate. |
| `george.minT` | 20 | Lupta din mijloc nu porneste in primele 20 de secunde. |
| `george.midThrows` | `[2, 3, 3, 4, 4, 5]` | Oase si mingi in lupta din mijloc, pe nivel. |
| `george.nestEnemies` | `[2, 4, 5, 6, 8, 10]` | Inamici aruncati in lupta de la cuib, in total. |
| `george.enemyHp` | `[2, 2, 3, 3, 3, 3]` | Inimile unui inamic aruncat. |
| `george.chaseSpeed` | 120 | Viteza inamicilor de la ultima inima (un erou merge cu cam 150). |
| `george.boneEvery` | 2 | Oase si mingi la fiecare inima pierduta peste jumatate. |
| `george.flight` | 0.9 | Secunde cat zboara un lucru aruncat. |

## Update 23 noiembrie 2026: `CONFIG.ring` si imaginile Krea

- `ring.on` (true): inelul din luptele cu George. false = orice lovitura in lupta il pune jos.
- `ring.hits` (10): cate lovituri primeste un erou intr-o lupta inainte sa ameteasca. Cerut de proprietara.
- `ring.inv` (1.1 s): cat nu poate fi lovit din nou dupa o lovitura care doar inroseste o bucata. Fara el, un bolovan ar inrosi trei bucati deodata.
- `ring.red` ('#E5484D'): rosu cald, nu aprins. Se vede, dar nu sperie.
- `ring.push` (200): cat il impinge o astfel de lovitura.
- `look.art` (true): eroii, inamicii si lucrurile nivelurilor 1 - 6 sunt imaginile Krea. false = pictura veche.
- `look.artSize`: cat de inalt se deseneaza fiecare imagine, in unitati ale lumii. George la scara 1.
- `look.calm` (true): solul calm al hartilor Krea. false = solul vechi, cu imaginile peste el.

## `CONFIG.mech` (nivelurile 7 - 12)

Facut in T7.1 - T7.2; mutat aici din `25-niveluri-7-12.md`, 3.6.

| Camp | Implicit | Ce face |
|---|---|---|
| `autoOpen` | 180 | secunde fara progres dupa care o poarta se deschide singura (T7.3). 0 = niciodata |
| `hintAfter` | 40 | secunde fara progres dupa care fiecare jucator primeste sageata spre intrarea lui (T7.3) |
| `easy` | 1.6 | pe "Ușor", ferestrele de timp si timpul de stat deschis sunt de atatea ori mai lungi |
| `cageWindow` | 1.5 | cusca stelutelor: secundele intre loviturile celor doi (T7.2) |
| `openTime` | 0.5 | secunde in care o poarta se deschide sau se inchide de tot |
| `plateGap` | 700 | o placa pentru oricine (`any`) sta cel putin atat de departe de trecere |
| `nearGate` | 150 | la `any`, poarta mai sta deschisa dupa ce placa e lasata doar cat un erou e pe trecere sau atat de aproape |
| `raftTurns`, `raftBack`, `raftDrift`, `orbSlow`, `orbPass`, `orbLight`, `boulderSpeed`, `boulderBack` | | pentru pluta, cristalul si bolovanul (T8 - T9) |

Retetele (`plates1`, `plates2`, apoi cele din T8 - T12) sunt in `MECH_RECIPES`, in `065-mech.js`.

### Cusca si placile (T7.2)

| Cheie | Valoare | Ce face |
|---|---|---|
| `cageReach` | `150` | O putere a unui erou (sau o minge aruncata de el) la cel mult atat de cusca stelutelor e o lovitura asupra ei. |
| `cageWobble` | `0.6` | Cate secunde se clatina cusca, si apar fetele celor doi, dupa o lovitura a unuia singur. |
| `plateDown` | `6` | Cu cate unitati coboara o placa apasata. |

`cageWindow` (1.5 s) si `easy` (1.6) sunt deja din T7.1 si se folosesc si pentru cusca.

### `CONFIG.lupta` pentru nivelul 7 (T7.4, T7.5)

`CONFIG.lupta.levels` este 7. Listele pe niveluri (`duelHp`, `duelFinalHp`, `fieldEnemies`, `miniGeorge.perLevel`, `george.midThrows`, `george.nestEnemies`, `george.enemyHp`) au al saptelea numar egal cu al saselea: nivelul 7 e la fel de greu ca nivelul 6, iar greul nou vine din porti.


## Update 27 noiembrie 2026: chei noi in `CONFIG.mech` (T8)

- `beltPush` (140): cat impinge o banda rulanta un erou, unitati pe secunda.
- `targetOn` (0.4), `targetReach` (190): cat sta aprinsa o tinta lovita si de la ce raza conteaza o putere.
- `danceTime` (5), `danceEvery` (30): butonul rosu din atelier.
- `raftBoard` (0.35), `raftBack` (140), `raftGrace` (1.5), `raftDrift` (0.05), `raftSolo` (1.1), `crankReach` (200): plutele si manivelele nivelului 9.
- Atentie: o cheie scrisa de doua ori in acelasi obiect se calca fara eroare. `raftDrift` a fost o data de doua ori; verifica cu `grep`.
- `CONFIG.lupta.levels` este 9; fiecare lista pe niveluri are al noualea numar.

## Update 28 noiembrie 2026: nivelul 10 (T9)

`CONFIG.lupta.levels` este 10. Fiecare lista pe niveluri din `CONFIG.lupta` are al zecelea numar.

Chei noi in `CONFIG.mech`:

| Cheie | Valoare | Ce face |
|---|---|---|
| `orbTake` | 60 | Un erou care trece atat de aproape de un cristal pe care il poate duce il ia. |
| `orbPut` | 80 | Atat de aproape de piedestalul lui, il pune. |
| `orbHand` | 90 | Cristalul-Soare deschide usa doar cat un erou sta atat de aproape de piedestal. |
| `orbLight`, `orbLightPut` | 360, 500 | Lumina unui cristal purtat si a unuia pus (cele mici au mai putina). |
| `lanternTime` | 25 | Secunde cat sta aprinsa o ciuperca-felinar (pe "Ușor" de `easy` x 1.125 ori mai mult, adica 45). |
| `lanternLight` | 240 | Cat de departe lumineaza o ciuperca aprinsa. |
| `shadeSpeed` | 90 | Viteza monstrilor-umbra din pestera. |
| `chimeReach` | 190 | O putere atat de aproape de un cristal cantator il face sa cante. |

## Update 2 decembrie 2026: `CONFIG.camera` (camera fixa)

| Cheie | Valoare | Ce face |
|---|---|---|
| `zoom` | 1.15 | Cat de mare e totul pe ecran. 1 = ca vechea camera cand eroii erau aproape; 1.15 = cu 15% mai mare. |
| `leash` | true | Cu doi jucatori, un erou se opreste la marginea ecranului in loc sa plece de langa prieten. `false` = camera veche, care se departeaza. |
| `edgeX` | 90 | Unitati de lume pastrate mereu intre un erou si marginea din stanga sau din dreapta. |
| `edgeTop` | 16 | Unitati intre varful numelui unui erou si banda de sus. |
| `edgeBottom` | 46 | Unitati intre picioarele unui erou si marginea de jos. |
| `tow` | 3 | Secunde: un jucator care nu si-a atins stick-ul cat prietenul a impins la margine atat timp e dus dupa el. |
| `towKeep` | 140 | ...dar nu daca sta la mai putin de atat de o placa, un piedestal sau o manivela. |

`CONFIG.mech.plateGap` e acum 560 (era 700).

## Update 1 decembrie 2026: `CONFIG.pets`

| Cheie | Valoare | Ce face |
|---|---|---|
| `on` | true | Lola si Câine exista. |
| `giftLevel` | `'glade'` | Nivelul cu bradul si cadourile (nivelul 1). |
| `bootSize` | 96 | Cat de inalte se deseneaza ghetele de sub brad: perechea lui Killer si fiecare ghetuta a lui Boon (I1). |
| `bootSee` | 0.4 | Cat de opace sunt ghetele cand un erou sau un animal sta chiar in spatele lor (1 = niciodata transparente). |
| `keep` | false | `true` = odata scoase din cadouri, vin singure pe toate nivelurile urmatoare (felul de dinainte de I10). Din 3 decembrie 2026 e `false`: din nivelul 2 se cheama cu L2. |
| `buy.on` | true | I10: din nivelul 2 (nu pe nivelul cu cadourile, nu in lupta mare) un erou isi cheama animalul cu L2. |
| `buy.cost` | 2 | Cristale platite din ale eroului care cheama (2 din 3 decembrie 2026, ceruta de proprietara; era 10). Se duc de tot: George vine doar cand echipa mai are 15 (si 30). |
| `buy.time` | 45 | Secunde cat sta animalul chemat (45 din 3 decembrie 2026, I12; era 30). Apoi pleaca si poate fi chemat din nou. |
| `buy.warn` | 5 | Ultimele secunde: animalul clipeste, iar inelul de la picioarele lui e aproape gol. |
| `buy.hint` | true | Prima data pe un nivel cand un erou are destule cristale si n-are animal, cartonasul de sus ii spune de L2. |
| `follow`, `speed`, `far` | 120, 560, 900 | Cat de aproape merg in urma eroului, cat de repede, si de la ce distanta sar inapoi langa el. |
| `guard` | 325 | Cercul pazit in jurul eroului (din 2 decembrie 2026; injumatatit de la 650 pe 3 decembrie 2026, I3). Tot ce e periculos in el moare dintr-o lovitura: monstri treji sau adormiti, melci, conuri, pasari. |
| `quiet` | 2.5 | Secunde: dupa un miorlait sau un latrat ataca in liniste atata timp, ca sa nu miaune la fiecare atac. |
| `lola` | cool 0.3, size 66 | Lola: pauza minima intre doua atacuri, inaltimea ei. Puii (`reach`, `kitSpeed`, `kits`, `kitBall`, `kitLeap`, `uncurl`) au fost scosi pe 3 decembrie 2026 (I5). |
| `lola.fartAt` | 120 | I5: cat de departe de monstru se opreste, cu spatele (si coada) la el. |
| `lola.range` | 420 | I5: cand nu poate ajunge la locul ei (un copac, un perete), trage de unde e, de la cel mult atat. |
| `lola.turn`, `lift`, `blast`, `hold`, `lower`, `rest` | 0.18, 0.4, 0.5, 0.55, 0.35, 0.6 | I5: secundele partului: se intoarce, ridica coada, norul zboara la monstru, se uita inapoi, lasa coada, se odihneste. |
| `lola.cloudR` | 150 | I5: tot ce e la cel mult atat de locul unde ajunge norul se face cenusa (pe verticala norul e mai turtit). |
| `lola.ashTint`, `ashHold`, `ashFall` | 0.4, 0.3, 1.3 | I5: secundele cenusii: ia culoarea cenusii, sta si crapa, se sfarama (atunci cad diamantele). |
| `lola.slow` | on true, scale 0.22, time 1.5, in 0.08, out 0.45, gap 4, zoom 0.07 | I5: slow motion cand loveste norul: jocul merge la `scale` din viteza, `time` secunde reale (intra in `in`, iese lin in `out`), camera se apropie cu `zoom`. Cel mult o data la `gap` secunde reale. |
| `anim.lola.fart` | n 24, up [0, 6], down [16, 23], fps 8 | I5: banda Krea `anim_lola_fart`: coada urca (cadrele 0 - 6), sta sus si Lola se uita inapoi (6 - 15, dus-intors), coboara (16 - 23). Cu `null` Lola se apleaca pe labele din fata. |
| `dog` | reach 40, cool 0.25, run 950, giveUp 3, size 104 | Câine fuge la tinta. Dupa `giveUp` secunde de alergat o lasa. `reach` = cat de aproape de locul lui se opreste. `slip` si `pee` au fost scoase. |
| `dog.peeAt` | 150 | I6: cat de departe de monstru se opreste, cu spatele la el (jetul se vede). |
| `dog.turn`, `lift`, `jet`, `flow`, `drain`, `lower` | 0.2, 0.5, 0.4, 1.9, 0.35, 0.5 | I6: secundele pipi-ului: se intoarce, ridica piciorul, jetul zboara pana la monstru, curge, se termina, pune piciorul jos. In total 3.45 s (era 0.3). |
| `dog.hits` | 2 | I6: al catelea pipi aprinde monstrul. Pana atunci monstrul e doar ud. |
| `dog.burn` | 2.4 | I6: secunde cat arde un monstru, apoi dispare si lasa diamantele. |
| `dog.rest` | 1.0 | I6: secunde de pauza (si un latrat) dupa un pipi. |
| `dog.jetFrom` | [0.34, 0.5] | I6: de unde pleaca jetul, ca parti din marimea lui: in spate si sus (piciorul ridicat). |
| `dog.jetArc` | 0.35 | I6: cat de sus se arcuieste jetul, ca parte din lungimea lui. |
| `anim.dog.pee` | n 24, up [0, 6], down [16, 23], fps 8 | I6: banda `anim_dog_pee`: piciorul urca (cadrele 0 - 6), sta sus (6 - 15, dus-intors), coboara (16 - 23). |

## Update 1 decembrie 2026: miscarea reala a animalelor (`CONFIG.pets`)

| Cheie | Valoare | Ce face |
|---|---|---|
| `runSpeed` | 1050 | Cand eroul lor fuge (L3), tin pasul cu el pana la viteza asta. |
| `followGain` | 5 | Cat de tare se grabesc spre locul lor: viteza = distanta x atat, pana la `speed`. Asa merg cu un erou care merge si se opresc moale. |
| `sndGain` | woof 0.8, meow 0.9 | Cat de tare se aud latratul si miaunatul inregistrate. |
| `sayEvery` | [14, 30] | Secunde: din cand in cand, stand langa eroul lor, Câine latra si Lola miauna. |
| `anim.runAt`, `anim.idleAt` | 400, 30 | Peste `runAt` unitati pe secunda fug, sub `idleAt` stau si respira, intre ele merg. |
| `anim.fade` | 0.12 | Secunde in care o miscare trece in alta. |
| `anim.maxHz` | 3 | Picioarele nu fac mai mult de atatea cicluri pe secunda. |
| `anim.dog`, `anim.lola` | (liste) | `cell`: pixelii unui cadru in foaie. `stand`: cat de inalt e animalul care sta, in celula. `floor`: pixelii de sub labe. Pentru fiecare miscare: `n` = cate cadre are foaia (scris de `tools/animale/banda.py`); `stride` = cate unitati de lume face la un ciclu al picioarelor (mers, fuga); `fps` = cadre pe secunda (respira, latra). `say` e o lista: fiecare miscare cu gura deschisa merge cu sunetul cu acelasi numar. |
| `look.view3dBox.pet` | [300, 260, 50] | Mai lata decat inainte (220): cainele care fuge e mai lung. |

## `powers` (11 decembrie 2026)

| Cheie | Valoare | Ce face |
|---|---|---|
| `buffer` | `0.9` | Secunde cat e pastrata o apasare venita prea devreme (invartirea inca merge, pauza ei, ameteala). Porneste puterea cand se poate. |
| `otherFires` | `true` | Cealalta putere apasata cat se incarca o aruncare: aruncarea pleaca pe loc, apoi porneste invartirea. |
| `holdRepeat` | `true` | Butonul de aruncare tinut apasat: o aruncare noua incepe sa se incarce cand cea de dinainte e gata. |

## `padSpeaker` (2 decembrie 2026)

| Cheie | Valoare | Ce face |
|---|---|---|
| `on` | `true` | Trimite comanda WebHID care porneste difuzorul DualShock 4 pe cablu USB. |
| `volume` | `0x4F` | Volumul difuzorului, 0x00 - 0x4F. |
| `route` | `3` | Unde merge sunetul: 0 casti, 2 stanga in casti si dreapta in difuzor, 3 canalul drept in difuzor. |
| `hold` | `20` | Secunde cat fluxul de microfon ramane deschis dupa ce s-au citit sau ales difuzoarele (pagina deschisa din fisier le pierde cand fluxul se opreste). |
| `keepMain` | `true` | (8 decembrie 2026) Cand Mac-ul face din controller iesirea lui de sunet, muzica si sunetele lumii merg totusi in boxele calculatorului. `false` = merg unde merge Mac-ul. |

Detalii: `docs/06-sunet.md`.

## Update 4 decembrie 2026: `CONFIG.look.face` (I13)

| Cheie | Valoare | Ce face |
|---|---|---|
| `on` | true | Fetele si corpurile vii ale lui Boon, Killer si George. false = imaginile ca inainte. |
| `body` | true | Corpul in fasii pe loc (pieptul respira). false = doar fata se schimba. |
| `blink`, `blinkTime`, `double` | [2, 5.5], 0.13, 0.2 | Secunde intre doua clipiri, cat tine o clipa, cat de des clipeste de doua ori. |
| `lookHold`, `lookMin`, `lookDead` | 0.3, 0.4, 0.45 | Ochii trec la o privire noua dupa ce dorinta tine `lookHold`, stau acolo cel putin `lookMin`; o directie trebuie sa castige clar (`lookDead`). |
| `lookAround`, `lookAroundTime` | [1.4, 3.6], 0.7 | Fara nimic de privit: o privire intr-o parte la atatea secunde, cat tine ea. |
| `lookFar` | 520 | Pe loc, un erou se uita la un monstru treaz sau la George mai aproape de atat, altfel la prieten. |
| `talkClosed`, `talkHalf` | 0.12, 0.4 | Cat de tare se aude vocea (0 - 1): sub prima gura inchisa, pana la a doua pe jumatate, peste larg deschisa. |
| `breathPeriod`, `breathAmp`, `breathMove` | 3.4, 0.045, 0.35 | O respiratie: secunde, cat creste pieptul, cat din ea ramane in mers. |
| `chest` | pe personaj | Partea care respira (0 picioarele, 1 crestetul). |
| `walk` | pe personaj | Foile de mers filmate (`walk_boon`, `walk_killer_r`, `walk_killer_l`, `walk_george`). `n`: cate cadre. `cell`: pixelii unui cadru. `floor`: pixelii de sub talpi. `cx`: cat se muta cadrul ca mijlocul corpului sa cada pe mijlocul imaginii. `stride`: cate unitati de lume face la un pas intreg. `tail` (George): unde e coada pe imaginea lui. Le scrie `tools/expresii/mers.py`. |
| `walkPer`, `walkMaxHz` | 6.283, 2.6 | Cat creste `o.walk` la un pas (pentru urmele din fuga); cel mult atatia pasi pe secunda. |
| `strips` | 16 | In cate fasii se deseneaza corpul. |
| `happyTime`, `hurtTime`, `laughTime` | 0.9, 0.6, 1.0 | Cat tine o fata dupa un diamant, dupa o lovitura, rasul lui George. |
| `scaredNear` | 330 | Un erou care nu ataca pare speriat cand George e mai aproape de atat. |
| `looks` | pe personaj | Ce celula de ochi inseamna stanga, dreapta, sus, jos pe imaginea desenata (null = ochii obisnuiti). |

## Update 4 decembrie 2026: `CONFIG.look.caveLive` (pestera vie, nivelul 10)

| Cheie | Valoare | Ce face |
|---|---|---|
| `on` | true | Filmele Krea ale pesterii si razele din tavan. false = imaginile nemiscate, ca inainte. |
| `period` | 4 | Secunde intr-o bucla (cat tine filmul). |
| `wave` | 2400 | Cate unitati de lume parcurge unda de lumina intr-o bucla: cristalele din dreapta se aprind mai tarziu. |
| `light` | 0.55 | Cat de tare lumineaza un cristal la varf (harta de lumina). |
| `sparkle` | 0.7 | De la aceasta stralucire in sus apar stelute albe pe cristal. |
| `rays` | 0.16 | Cat de tari sunt razele din tavan (0 = deloc). |
| `items` | pe imagine | Filmele: `sheet` (foaia `anim_cave_*`), `n` cadre, `cell` (pixelii unui cadru), `pad` (marginea din jurul imaginii), `col` (culoarea luminii), `glow` (cat de luminos e fiecare cadru, 0 - 1). Le scrie `tools/pestera/cadre.py`. |

## Update 5 decembrie 2026: `CONFIG.winter` (iarna pe nivelul 1)

Codul e in `src/079-winter.js`. Cum se joaca: `docs/10-gameplay.md`, "Iarna pe nivelul 1".

| Cheie | Valoare | Ce face |
|---|---|---|
| `on` | true | false = nivelul 1 ca vara, ca inainte. |
| `level` | `'glade'` | Nivelul care e iarna. |
| `flakes`, `fall`, `flake`, `sway` | 150, [45, 110], [3, 8], 26 | Fulgii de pe ecran: cati, cat de repede cad, cat de mari, cat se leagana. |
| `prints` | `{ life: 6, max: 160 }` | Urmele din zapada: cate secunde stau, cel mult cate. |
| `ice.n`, `ice.r`, `ice.keep` | 4, [100, 150], 420 | Baltile inghetate: cate, cat de mari, cat de departe de start, de cuib si de brad. |
| `ice.grip`, `ice.gripRun` | 2.2, 1.3 | Cat de repede isi schimba eroul viteza pe gheata (12 pe zapada); mai mic = alunecă mai mult. In fuga, si mai putin. |
| `snowball.ice`, `melt`, `meltEasy` | 80, 20, 12 | Gheata lasata de un bulgare care nu nimereste: cat de mare, dupa cate secunde se topeste (pe "Ușor" mai repede). |
| `slip.time`, `timeEasy`, `slide`, `safe` | 1.1, 0.75, 0.35, 2 | Caderea pe gheata noua: cat sta jos (pe "Ușor" mai putin), cat din ea inca alunecă, cat e ferit dupa ce se ridica. |
| `slip.monster` | 2 | Cat sta ametit un monstru fara patine care calca pe gheata noua. |
| `gear.skate`, `gear.ski` | 3, 3 | Cati monstri au patine, cati schiuri. |
| `gear.skateLooks`, `gear.skiLooks` | pinguinul, liliacul / baiatul, ciclopul | Ce monstri ai copiilor primesc patine si schiuri (au imagini si filme). |
| `gear.skateSpeed`, `skateTurn`, `iceBoost` | 235, 1.7, 1.35 | Patinatorul: repede, se intoarce greu (radiani pe secunda), pe gheata si mai repede. |
| `gear.crash`, `crashStun` | 120, 2 | Patinatorul care se loveste de un copac mai repede de atat cade si sta ametit atatea secunde. |
| `gear.skiSpeed`, `skiZig`, `skiAngle`, `skiSlow` | 200, 0.9, 0.6, 0.25 | Schiorul: zigzag (schimba partea la 0.9 s, 0.6 radiani de la drumul drept), la fiecare intoarcere incetineste la un sfert. |
| `throwLead` | 1.05 | Bulgarii pleaca din mana lui George la atatea secunde dupa ce porneste filmul aruncarii (intai face bulgarele). |
| `films` | pe film | Filmele Krea: `n` cadre, `cell` (pixelii unui cadru), `floor` (pixelii de sub talpi). `stride` (monstrii): cate unitati merg intr-o bucla. `dur` (George): cat tine aruncarea. Le scrie `tools/iarna/foaie.py`. |

Adaugate seara (5 decembrie 2026):

| Cheie | Valoare | Ce face |
|---|---|---|
| `snowball.max` | 10 | Cel mult atatea pete de gheata noua deodata; cea mai veche se topeste prima. |
| `gear.sledSpeed`, `sledLow`, `sledPush`, `sledTurn` | 280, 80, 1.3, 2.2 | Melcul pe sanie: impingerea, alunecarea lenta, cat de des impinge, cat de repede se intoarce. |
| `gear.crash`, `crashStun` | 170, 1.6 | (schimbate, erau 120 si 2) Patinatorul sau sania cad mai rar si se ridica mai repede. |
| `gear.skiSlow` | 0.4 | (schimbat, era 0.25) Schiorul nu se mai opreste aproape de tot la intoarcere. |
| `laneSled` | 1.5 | Melcii de pe benzi coboara pe sanie, de atatea ori mai repede. |
| `roam.calm` | 4 | In primele atatea secunde ale nivelului monstrii misuna doar pe acasa si nu urmaresc pe nimeni. |
| `roam.r`, `seek`, `pace`, `paceEvery` | 520, 900, [0.6, 1.45], [1, 2.6] | Monstrii care misuna: cat de departe de locul lor, de la ce distanta ii trage un erou, intre ce viteze isi schimba pasul si cat de des. |
| `pets.guard`, `pets.grace`, `pets.roamNear`, `pets.startCalm` | 300, 0.6, 230, 6 | Lola si Caine pe nivelul de iarna (11 decembrie 2026): apara atat de aproape de erou; un monstru care urmareste eroul dupa atatea secunde; unul care doar misuna cand vine atat de aproape; nimeni in primele secunde ale nivelului. Un monstru cazut, oricand. |
| `volley.every`, `everyEasy`, `n`, `aim`, `near` | 2.6, 3.8, 3, 0.6, [160, 520] | George arunca bulgari: la cate secunde (pe "Ușor"), cati, cat de des primul tinteste un erou, cat de departe de eroi cad ceilalti. |

## Update 8 decembrie 2026: `CONFIG.words.georgeDelay`

| Cheie | Valoare | Ce face |
|---|---|---|
| `words.georgeDelay` | 1 | Cate secunde dupa ragetul lui George incepe Boon sa-i spuna lui Killer ca a venit George (`Snd.georgeSay`). |

## `thief` (21 decembrie 2026)

Hotul de cadouri si sacalul lui (`src/0795-thief.js`, `docs/10-gameplay.md`).

| Cheie | Valoare | Ce face |
|---|---|---|
| `on` | `true` | `false` = fara hot (cadourile raman). |
| `gifts` | `['glade', 'robots']` | Nivelurile unde monstrii scapa cadouri in loc de cristale. |
| `levels` | `['glade', 'robots']` | Nivelurile cu hotul. |
| `h`, `r` | 260, 60 | Cat de inalt e desenat; cat de aproape trebuie sa vina o putere de picioarele lui. |
| `speed`, `stealSpeed`, `fleeSpeed` | 110, 230, 470 | Plimbare, dupa un cadou, fuga dupa ultima lovitura. |
| `wait`, `see`, `near` | 4, 1100, 700 | Secunde cat sta un cadou pe jos inainte sa-l fure; cat de departe vede cadouri; cat de aproape de eroi se plimba. |
| `walkFor`, `restFor` | [5, 9], [2, 3.5] | Cat merge, cat sta si respira (de la, pana la). |
| `hits`, `hitCool`, `back`, `fleeFor` | 3, 0.6, 20, 2.4 | Lovituri care golesc sacul; pauza intre doua lovituri; secunde pana se intoarce; cat fuge. |
| `stride`, `idleFps`, `hitFps` | 200, 12, 14 | Unitati de mers ale unui film intreg; viteza filmelor. |
| `films` | | Foile de cadre (`anim_thief_walk`, `anim_thief_idle`, `anim_thief_hit`, `anim_jackal_hit`). |
| `jackal.levels`, `h`, `r` | `['robots']`, 132, 44 | Sacalul: doar pe nivelul 2, cat picioarele hotului. |
| `jackal.speed`, `carrySpeed`, `fleeSpeed` | 300, 250, 520 | |
| `jackal.wait`, `see`, `rest`, `petHit` | 2.5, 900, 3, 60 | Secunde inainte sa fuga dupa un cadou; cat vede; cat sta langa hot; Lola sau Caine atat de aproape il prind. |

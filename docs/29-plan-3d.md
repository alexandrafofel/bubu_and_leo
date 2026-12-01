# 29. Plan: jocul facut treptat 3D, in acelasi fisier HTML

Scris pe 1 decembrie 2026, la cererea proprietarei. Este un plan, nu e implementat nimic.

Prima varianta a fost Unity. Proprietara a respins-o: in Unity vocile nu mai ies din controller, iar Claude nu poate scrie si testa direct codul. Varianta de mai jos pastreaza ambele lucruri.

## 1. Ideea

Jocul ramane ce este: un singur fisier HTML, in Chrome, pe Mac. Regulile jocului (`07-play.js`, `065-mech.js`, `075-duel.js`, `076-pets.js`) nu se rescriu. Se schimba doar **cum se deseneaza lumea**.

- Langa desenul 2D de acum (`08-draw.js`, canvas 2D) apare un al doilea desen, 3D, cu **Three.js** (WebGL).
- Lumea jocului are deja coordonate `x, y` pe o harta de 3200 x 1800. In 3D, `x` ramane `x`, iar `y` devine adancimea. Inaltimea (`z` de acum, sariturile) devine inaltimea reala.
- Banda de sus, bannerele, baloanele cu cuvinte, meniurile si Setarile raman desenate in 2D, deasupra lumii 3D.
- O setare (`CONFIG.look.view3d`, si in Setari) alege intre lumea 2D si lumea 3D. Cat timp 3D-ul nu e gata, jocul porneste in 2D.

Proba din 1 decembrie 2026: o scena Three.js cu pamant cu denivelari, copaci, umbre si Killer, Boon si Câine din imaginile Krea, intr-un singur fisier HTML de 1.2 MB, desenata in Chrome fara ecran (SwiftShader), fara nicio eroare.

## 2. Ce ramane la fel

| | |
|---|---|
| Un singur fisier HTML, offline, in Chrome pe Mac | Da. Three.js se pune in fisier, ca acum imaginile si vocile. |
| Vocile in difuzorul controllerului | Da. Sunetul nu se schimba deloc (`03-audio.js`, `setSinkId`). |
| Vibratia, controalele, Gamepad API | Da. `04-input.js` nu se schimba. |
| Claude scrie direct codul | Da. Acelasi repo, acelasi `build.sh`, aceleasi PR-uri. |
| Testele automate | Da. Toate testele de acum merg mai departe (regulile nu se schimba). Se adauga teste pentru 3D. |
| Textele ro/en, fara "Game Over", culorile calde, sunetele moi | Da. |

## 3. Ce trebuie aprobat de proprietara

1. **O biblioteca in fisier.** Regula 1 spune "fara biblioteci". Three.js (licenta MIT, aprox. 750 KB) ar fi prima. Se pune in fisier, fara nimic de pe internet.
2. **Fisierul creste.** Acum are 6 MB. Cu modele 3D poate ajunge la 20 - 40 MB. Chrome il deschide fara probleme, dar se incarca cateva secunde.
3. **Credite Krea** pentru modelele 3D (`generate_3d`). Pretul unui model se verifica inainte de pasul 4.

## 4. Pasii

Fiecare pas se termina cu un PR si cu jocul jucabil. Proprietara aproba pasul inainte de urmatorul.

### Pasul 1. Three.js in joc si o lume 3D goala (1 sesiune)

- `tools/three.iife.js` (Three.js impachetat o data) intra in `FILES` din `build.sh`, inaintea codului jocului.
- `src/085-draw3d.js`: un canvas WebGL sub canvasul 2D. Camera urmareste aceeasi tinta ca acum (`camTarget`).
- `CONFIG.look.view3d` si o optiune in Setari ("Lume 3D", "3D world").
- Teste: jocul porneste in 3D fara erori; bugetul de timp pe cadru.

**Gata cand:** cu "Lume 3D" pornita se vede un pamant gol si eroii ca pete colorate care se misca odata cu jocul.

**Facut pe 1 decembrie 2026.** Ce s-a facut altfel decat scria mai sus:

- Three.js sta in `tools/three.iife.js`, facut de `tools/three/build-three.sh` (versiunea 0.187.0). Se impacheteaza doar ce cere `tools/three/entry.js`: 540 KB, nu 750 KB. Un nume nou din Three.js se adauga acolo si scriptul se ruleaza din nou.
- Nu e in `FILES`. Sta intr-un `<script>` al lui, inaintea jocului (`build.sh`). Asa codul jocului ramane un singur script care incepe cu `'use strict'`.
- Licenta MIT a Three.js e copiata la inceputul fisierului, cum cere licenta. Nicio adresa de internet.
- Camera e ortografica, nu cu perspectiva. Priveste de sus la `CONFIG.look.view3dTilt` grade (55). E facuta asa incat un punct de pe pamant cade pe ecran exact unde cade si in 2D (`worldView`). Asa sagetile, baloanele cu cuvinte, banda de sus si `camTarget` raman corecte fara nicio schimbare. Testul verifica sub 2 unitati.
- Pamantul are culoarea medie a fundalului pictat al nivelului si dealuri mici (`view3dHills`), doar in desen. Lumina pe el se calculeaza o data, la inceputul nivelului.
- Si monstrii mici sunt pete (violet), nu doar eroii.
- Fara netezirea marginilor (`view3dAA: false`): fara placa video costa mult, iar acuarela de la pasul 5 inmoaie marginile oricum.
- Peste lumea 3D nu se pune inca hartia (`levelOverlay`). Vine la pasul 5.

### Pasul 2. Nivelul 1 in 2.5D (2 - 3 sesiuni)

- **Pamantul:** fundalul pictat al nivelului (`L.bg`, deja facut o data) devine textura pe un plan 3D, cu mici dealuri.
- **Tot ce sta in picioare** (eroii, monstrii, copacii, pietrele, George, Lola, Câine, bradul, diamantele, stelele) devine imagine Krea ridicata in picioare, intoarsa spre camera, cu **umbra reala** pe pamant.
- **Camera** putin inclinata, ca sa se simta adancimea. Eroii nu ies niciodata de sub banda de sus (regula de acum).
- **Lumina:** soarele si cerul ca lumini reale. Lucrurile care lumineaza (`collectLights`) devin lumini 3D.
- Teste: capturi in 2D si 3D din aceleasi locuri; testul de pixeli gri merge si pe 3D.

**Gata cand:** nivelul 1 se joaca cap-coada in 3D si copiii il recunosc.

**Facut pe 1 decembrie 2026.** Cum s-a facut:

- **Patru straturi** (`src/085-draw3d.js`):
  1. Pamantul: nivelul pictat fara ce sta in picioare (`L.ground3d`, o copie facuta in `paintLevel` inainte de umbre, copaci, pietre, tufisuri si torte), pe dealuri mici, luminat de soare si de cer (`MeshLambertMaterial`), cu umbre reale.
  2. Ce sta pe jos (`drawWorldFlat`: diamantele, stelele, sagetile, inelele, apa), pictat la fiecare cadru intr-un strat cat ecranul, peste pamant si sub tot restul.
  3. Ce sta in picioare: copacii, pietrele, tufisurile, tortele si randurile de copaci de sus (`L.stand3d`) sunt imaginile Krea ridicate in picioare. Eroii, monstrii, Lola, Câine, bradul, cadourile, mingile si George sunt pictati la fiecare cadru exact ca in 2D (`drawStanding`), fiecare intr-o imagine a lui, ridicata in picioare. Toate arunca umbre reale, dupa forma lor.
  4. Hartia si vinieta (`L.overlay`), inmultite peste tot, ca in 2D.
  - Canvasul 2D pastreaza ce zboara peste lume (`drawWorldTop`: particulele, fluturele, mingea magica), indiciile, baloanele si banda de sus.
- **Pe ecran arata ca in 2D.** O inaltime ridicata in picioare se vede de `tan(unghi)` ori mai mica decat pe pamant, asa ca imaginile sunt facute de `tan(55°)` ori mai inalte. Un deal ridica pamantul pe ecran; textura lui e mutata inapoi cu tot atat, ca un loc pictat sa ramana sub picioarele celui care sta pe el. Testul compara culoarea eroilor in 2D si in 3D.
- **Ce se vede nou:** umbrele reale ale copacilor, pietrelor, tufisurilor, bradului, eroilor si monstrilor (soarele vine din stanga-spate, umbrele cad spre dreapta si in fata), lumina pe dealuri, si ca ce sta in picioare e chiar in picioare: un erou trece prin spatele unui copac.
- **Nimeni nu e ascuns.** Cand un erou, un monstru sau un animal e in spatele unui copac, al unei pietre sau al unui tufis, acela se estompeaza (`view3dFade`) si trece in spatele lui, ca in 2D, unde copacii sunt in fundal.
- **Doar nivelul 1** (`CONFIG.look.view3dLevels`). Celelalte raman 2D si cu "Lume 3D" pornita, pana la pasul 3.
- **Cat de mari sunt imaginile pictate** (`CONFIG.look.view3dBox`) e masurat pe nivelul 1, cu eroii care merg, lovesc, arunca si deschid cadourile. Testul verifica ca marginea lor ramane goala (nimic taiat).
- **Camera ramane ortografica**, ca la pasul 1. Pe ecran adancimea se simte prin umbre si prin ce trece prin spatele cui, nu prin perspectiva. O camera cu perspectiva (lucrurile din fata mai mari) e posibila, dar cere ca sagetile, baloanele si particulele sa fie puse dupa camera 3D; ramane o decizie pentru proprietara.

### Pasul 3. Toate nivelurile in 2.5D (3 - 5 sesiuni)

- Nivelurile 2 - 10 si lupta mare.
- Mecanismele: portile, placile, cusca, tintele, benzile rulante, plutele, apa cu valuri, prapastia, pestera intunecata.
- Particulele (scantei, praf, ploaia de diamante) in 3D.
- Bugetul de timp pe cadru pe nivelul cel mai greu.

**Gata cand:** tot jocul se joaca in 2.5D. "Lume 3D" devine optiunea de pornire.

### Pasul 4. Modele 3D, pe bucati (2 - 3 sesiuni pe bucata)

Pentru fiecare bucata: Krea face modelul 3D (GLB) din imaginea aprobata. Proprietara il aproba. Apoi intra in fisier si in joc.

| Ordine | Bucata | De ce asa |
|---|---|---|
| 4.1 | Copacii, pietrele, florile, cristalele, bradul | Nu se misca. Se vede imediat diferenta. |
| 4.2 | Portile, placile, cusca, plutele, ghetutele, cadourile | Se misca simplu (se deschid, se scufunda). |
| 4.3 | Diamantele, stelele, cristalele de purtat | Mici, se rotesc, lucesc. |
| 4.4 | Monstrii copiilor si puii lui Lola | Animatie simpla: mers, saritura, ametit. Fara schelet. |
| 4.5 | Lola si Câine | Animatie de mers. Schelet simplu. |
| 4.6 | George si Micul George | Personaj mare, putine miscari. |
| 4.7 | Killer | Om: mers, fuga, aruncare, cazut, ridicat. |
| 4.8 | Boon | Dinozaur cu gat lung si coada. Cel mai greu: schelet facut special. |

Pana are schelet, un model se misca la fel ca imaginile de acum: saritura la pas, respiratie, inclinare, turtire la lovitura (`drawArtChar`). Asa merge chiar si fara animatii adevarate.

Dupa fiecare bucata, copiii joaca. O bucata care nu arata bine in 3D ramane imagine.

### Pasul 5. Stilul de carte pentru copii (1 - 2 sesiuni, dupa 4.1)

- Un shader "acuarela": culori moi, umbre violet calde (`SHADOW`), fara contur negru, o textura de hartie peste tot (ca acum).
- Testul de stil (`stil-grafic.js`) verifica si 3D-ul.

### Pasul 6. Ce lipseste din Partea a doua

Nivelurile 11 si 12, Sala Tronului si sunetele finale (T9 - T12) se pot face oricand, in paralel. Fiind reguli, nu desen, merg direct in ambele lumi.

## 5. Riscuri

| Risc | Ce facem |
|---|---|
| Mac-ul copiilor e prea lent pentru 3D | Masuram dupa pasul 2. Umbre si lumini mai simple pe un Mac lent. Lumea 2D ramane oricand in Setari. |
| Fisierul devine prea mare | Modelele se micsoreaza (putine poligoane, texturi WebP mici). Buget: 40 MB. |
| Modelele Krea nu au schelet | Pana la pasii 4.5 - 4.8 se misca ca imaginile de acum. |
| Testele in Chrome fara ecran sunt lente pe 3D | Bugetul de timp se masoara relativ (3D fata de 2D), ca acum. |
| Credite Krea | Pretul se verifica inainte de fiecare bucata. |

## 6. Cat dureaza

O sesiune este o zi de lucru cu Claude, cu un PR la sfarsit. Estimari brute.

| Pas | Sesiuni |
|---|---|
| 1. Three.js si lumea goala | 1 |
| 2. Nivelul 1 in 2.5D | 2 - 3 |
| 3. Tot jocul in 2.5D | 3 - 5 |
| 4. Modele 3D | 2 - 3 pe bucata, 8 bucati |
| 5. Stilul acuarela | 1 - 2 |
| Pana la tot jocul in 2.5D | 6 - 9 |

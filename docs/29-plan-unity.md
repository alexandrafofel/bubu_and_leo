# 29. Plan: jocul rescris in Unity, apoi facut treptat 3D

Scris pe 1 decembrie 2026, la cererea proprietarei. Este un plan, nu e implementat nimic.

## 1. Ce vrem

- "Cea mai grea luptă" ruleaza in Unity, pe Mac, cu doua controllere DualShock 4.
- La inceput arata si se joaca la fel ca acum (2.5D: lume 3D vazuta de sus, cu imaginile Krea de acum).
- Apoi devine 3D pe bucati: intai pamantul si lumea, apoi animalele si monstrii, la sfarsit eroii si George.
- Jocul HTML ramane jucabil pana cand versiunea Unity il ajunge din urma.

## 2. Ce se schimba fata de regulile de acum

Aceste reguli din `CLAUDE.md` nu mai sunt adevarate in Unity. Le schimba doar proprietara.

| Regula de acum | In Unity |
|---|---|
| 1. Un singur fisier HTML | O aplicatie Mac (`.app`). Unity pentru web face un dosar cu mai multe fisiere, care nu se deschide cu dublu clic in Chrome. |
| 2. Offline in Chrome pe macOS | Offline, ca aplicatie Mac. Fara Chrome. |
| Sunetele facute cu Web Audio | Sunetele de acum se inregistreaza o data in fisiere WAV (pasul 4.3) si se pun in joc ca fisiere. |
| Vocile eroilor in difuzorul controllerului | **Se pierde.** Unity nu poate trimite sunet in difuzorul unui DualShock 4. Vocile se aud din difuzoarele Mac-ului (Boon in stanga, Killer in dreapta). Se poate incerca mai tarziu cu un plugin nativ, fara garantie. |
| Vibratia controllerului | Merge doar cu cablu USB. Prin Bluetooth, Unity nu poate porni vibratia si lumina unui DualShock 4. |

Celelalte reguli raman: fara "Game Over", textele in romana si engleza, culorile calde fara gri si negru, sunete moi, totul reglat dintr-un singur loc, controalele de acum.

## 3. Uneltele

- **Unity 6.3 LTS** (sustinut pana in decembrie 2027). Licenta Unity Personal e gratuita.
- **URP** (Universal Render Pipeline): merge bine pe orice Mac.
- **Input System**: recunoaste DualShock 4 pe macOS ca `DualShock4GamepadHID`, prin USB si Bluetooth. `PlayerInputManager` pune doi jucatori, fiecare cu controllerul lui.
- **Cinemachine** pentru camera care ii tine pe amandoi in cadru.
- **UI Toolkit** pentru ecrane, meniuri si banda de sus.
- **Unity Test Framework** pentru teste. Testele automate ruleaza pe GitHub cu GameCI (Unity in modul fara ecran). Pentru asta trebuie o licenta Unity pusa ca secret in repo (pasul 4.1).
- **Krea 3D** (`generate_3d`, fisiere GLB) pentru modelele 3D, din aceleasi imagini aprobate.
- **Git LFS** pentru imagini, sunete si modele.

## 4. Pasii

Fiecare pas se termina cu ceva ce se poate juca pe Mac. Proprietara aproba pasul inainte de urmatorul.

### Pasul 1. Proiectul gol si controllerele (1 - 2 sesiuni)

- Proiect Unity in dosarul `unity/` din acelasi repo. HTML-ul ramane in `src/` si `game/`.
- Doi eroi ca patrate colorate, pe un plan, cu doua DualShock 4: mers, ✕, □, ○, L1, L3, OPTIONS, zona moarta 0.25.
- Camera de sus care ii tine pe amandoi.
- Build Mac. Proprietara il deschide si verifica ambele controllere, prin USB si prin Bluetooth.
- GameCI pe GitHub: proiectul se compileaza la fiecare PR.

**Gata cand:** doi copii misca doua patrate cu doua controllere pe Mac.

### Pasul 2. Aceleasi date ca jocul HTML (1 - 2 sesiuni)

Codul HTML ramane sursa adevarului cat timp exista ambele jocuri. Ca sa nu fie scrise de doua ori:

- Un script Node (`tools/export-unity.js`) scoate din `src/` in fisiere JSON: `CONFIG`, `STR` (ro si en), `LEVEL_DEFS_L`, `PALS`, `PALS_ART`, `MECH_RECIPES`, catalogul cuvintelor.
- Unity citeste aceste JSON-uri. O valoare schimbata in `src/01-config.js` ajunge si in Unity dupa export.
- Imaginile `art/krea/*.png` si clipurile de voce (`tools/voci/`) se copiaza in `unity/Assets/`.

**Gata cand:** Unity afiseaza textele in ambele limbi si citeste reglajele din JSON.

### Pasul 3. Nivelul 1 in 2.5D (4 - 6 sesiuni)

Acesta este pasul mare. La sfarsit, nivelul 1 se joaca cap-coada in Unity.

- **Generarea nivelului** (`genLevel`, `buildLevel`) rescrisa in C#, cu acelasi generator de numere aleatoare. Un test compara nivelul facut de Unity cu cel facut de HTML (grila, copacii, stelele, cuibul): trebuie sa fie identice.
- **Lumea** pe un plan 3D: pamantul pictat ca textura, copacii, pietrele si florile ca imagini Krea ridicate in picioare (billboard), cu umbre.
- **Eroii** ca imaginile de acum, ridicate in picioare: mers, fuga, invartire, aruncare, ajutorul cu ○, L1.
- **Monstrii copiilor**, diamantele, cota, cuibul, George de doua ori, inelul cu 10 lovituri, cele 10 secunde, "Încă o dată!".
- **Lola si Câine** cu bradul si cadourile.
- **Banda de sus** (`HUD_TOP`), sageata, bannerele.

**Gata cand:** nivelul 1 se joaca pe Mac la fel ca in HTML, de la cartonasul de inceput la cuib.

### Pasul 4. Tot jocul 2.5D (6 - 10 sesiuni)

- 4.1 **Ecranele:** start, Setari, pauza, capitolele, dictionarul, sfarsitul de nivel. Salvarea intr-un fisier JSON pe Mac, cu aceeasi structura (`g2`, `results`, `lex`, `pets`).
- 4.2 **Nivelurile 2 - 6 si lupta mare.**
- 4.3 **Sunetul:** fiecare sunet facut acum cu Web Audio se inregistreaza o data in WAV, cu Chrome fara ecran (`OfflineAudioContext`), si se pune in Unity. La fel muzica fiecarui nivel. Vocile eroilor si cartonasele raman clipurile MP3 de acum.
- 4.4 **Nivelurile 7 - 10:** porti, placi, cusca stelutelor, tinte, benzi rulante, plute, pestera. Regulile G1 - G11 rescrise si testate la fel.
- 4.5 **Botii si testele:** bot care joaca singur si in doi fiecare nivel, ca `nivele-bot-mers.js`. Testele importante din `tests/` rescrise ca teste Unity.

**Gata cand:** tot jocul se joaca in Unity. Din acest moment, jocul HTML nu mai primeste lucruri noi (vezi sectiunea 6).

### Pasul 5. 3D treptat (pe bucati, cate una pe rand)

Fiecare bucata: model Krea 3D din imaginea aprobata, aprobat de proprietara, apoi pus in joc. Stilul ramane de carte pentru copii: un shader de acuarela (culori moi, umbre violet calde, fara contur negru).

| Ordine | Ce devine 3D | De ce in aceasta ordine |
|---|---|---|
| 5.1 | Pamantul: dealuri mici, poteci, apa, prapastia | Nu se misca. Se vede imediat diferenta. |
| 5.2 | Copacii, pietrele, cristalele, bradul, cutiile, portile | Modele fixe. Krea 3D le face direct din imaginile de acum. |
| 5.3 | Lumina: zi, noapte, pestera intunecata, lava | Cu lume 3D, lumina si umbrele devin reale. |
| 5.4 | Lola, Câine, puii, monstrii copiilor | Animale cu animatii simple (mers, atac). |
| 5.5 | George si Micul George | Personaj mare, cu mai putine miscari decat eroii. |
| 5.6 | Killer | Om: se poate anima cu animatii gata facute (de exemplu Mixamo). |
| 5.7 | Boon | Dinozaur cu gat lung si coada: are nevoie de schelet si animatii facute special. E partea cea mai grea. |
| 5.8 | Camera | Abia la sfarsit camera se poate inclina mai mult, ca lumea sa se vada mai 3D. Pana atunci ramane de sus, ca jocul sa ramana usor pentru copii. |

Dupa fiecare bucata, copiii joaca si spun daca le place. O bucata 3D care nu arata bine ramane in 2.5D.

### Pasul 6. Ce lipseste inca din Partea a doua

T9 (nivelul 11), T10 (nivelul 12), T11 (Sala Tronului) si T12 (sunete si decor) se fac in Unity, dupa pasul 4. Asa nu se scriu de doua ori.

## 5. Riscuri

| Risc | Ce facem |
|---|---|
| Vocile nu mai ies din controller | Se spune proprietarei inainte de pasul 1. Se verifica daca un plugin nativ poate trimite sunet in controller. |
| Vibratie doar prin USB | Controllerele se folosesc cu cablu, sau jocul merge fara vibratie prin Bluetooth. |
| Nivelurile din Unity difera de cele din HTML | Testul care compara nivelurile din ambele jocuri, din pasul 3. |
| Doua jocuri de intretinut in acelasi timp | Jocul HTML nu mai primeste lucruri noi dupa pasul 4. Doar reparatii. |
| Claude nu poate deschide Unity aici | Claude scrie codul C# si testele. Testele ruleaza pe GitHub cu GameCI. Proprietara joaca build-ul pe Mac la sfarsitul fiecarui pas. |
| Modelele Krea 3D nu au schelet | Obiectele fixe nu au nevoie. Pentru animale si eroi: schelet adaugat separat (pasii 5.4 - 5.7). |
| Credite Krea | Un model 3D costa mai mult decat o imagine. Se verifica pretul inainte de pasul 5. |
| Un Mac mai vechi nu duce 3D-ul | URP cu setari simple. Se masoara pe Mac-ul copiilor dupa pasul 5.3. |

## 6. Ce trebuie hotarat de proprietara inainte de pasul 1

1. Este acceptat ca jocul sa nu mai fie un fisier HTML, ci o aplicatie Mac?
2. Este acceptat ca vocile sa nu mai iasa din controller?
3. Controllerele vor fi legate cu cablu (ca sa mearga vibratia)?
4. Pana la pasul 4, nivelul 11 se face in HTML (cum era planuit) sau asteapta Unity?
5. Se poate face un cont Unity (gratuit) si o licenta pentru testele de pe GitHub?

## 7. Cat dureaza

O "sesiune" este o zi de lucru cu Claude, cu un PR la sfarsit. Estimarile sunt brute.

| Pas | Sesiuni |
|---|---|
| 1. Proiect si controllere | 1 - 2 |
| 2. Aceleasi date | 1 - 2 |
| 3. Nivelul 1 in 2.5D | 4 - 6 |
| 4. Tot jocul 2.5D | 6 - 10 |
| 5. 3D treptat | 2 - 4 pe bucata, 8 bucati |
| Total pana la jocul 2.5D complet | 12 - 20 |

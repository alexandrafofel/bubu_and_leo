# 17. Testare

> **Din 18 noiembrie 2026 exista un singur joc: "Cea mai grea luptă".** "Bubu și Leo" a fost scos (vezi `16-decizii.md`, "Un singur joc"). Orice schimbare se face doar in "Cea mai grea luptă". Ce scrie mai jos despre primul joc, despre alegerea jocului sau despre "ambele jocuri" este istoric.

Jocul nu are teste unitare. Are scripturi care deschid jocul intr-un Chrome fara fereastra (Playwright), il joaca cu boti, apasa taste reale, simuleaza controllere si fac capturi de ecran. Un test trece cand termina cu `errors 0`: nicio eroare in consola si nicio exceptie in pagina.

## Ce iti trebuie

- Node.js 18 sau mai nou.
- Playwright: `npm install playwright` si apoi `npx playwright install chromium`.
- Optional, doua variabile de mediu, citite in `tests/pw.js`:
  - `PLAYWRIGHT`: calea pachetului playwright, daca nu e instalat normal.
  - `CHROME`: calea unui Chrome sau Chromium anume. Fara ea se foloseste cel instalat de Playwright.

  - `JOC`: ce joc joaca testul. `bubu` (implicit) sau `lupta`.

Fisierul testat este mereu `game/bubu-si-leo-ouale-de-aur.html`. Ruleaza `./build.sh` inainte de teste.

## Cum rulezi

Toate testele, pentru joc (`JOC` nu mai conteaza), cu o linie `OK` sau `NEREUSIT` pe test:

```
./build.sh
tests/toate.sh          # cam 25 de minute
tests/toate.sh tot      # si cele 144 de mini-lupte si capturile: inca o jumatate de ora
```

Un singur test, din `tests/out/` (capturile de ecran se scriu in dosarul din care rulezi, iar `tests/out/` e ignorat de git):

```
cd tests/out
node ../joc-complet-bot.js                 # primul joc
JOC=lupta node ../joc-complet-bot.js       # al doilea joc
```

Minimul dupa orice schimbare (vezi `CLAUDE.md`): `joc-complet-bot.js`, `controller-simulat.js` si `setari-ui.js`, fiecare o singura data. Ruleaza si testul care atinge partea schimbata.

Un test a trecut daca scrie `errors 0` si nu scrie `NEREUSIT`, `GRESIT` sau `PAGEERROR`.

## Fisierele de ajutor

| Fisier | Ce face |
|---|---|
| `tests/pw.js` | Gaseste Playwright si Chrome. Da adresa `file://` a jocului. |
| `tests/toate.sh` | Ruleaza toate testele pe rand. Iesirea fiecaruia ramane in `tests/out/log-<test>-<joc>.txt`. |
| `tests/common.js` | `boot(opts)`: porneste Chrome 1920 x 1080, deschide jocul, strange erorile, face un clic (pornirea sunetului), alege jocul (`opts.game` sau `JOC`) si ajunge pe ecranul lui de start. Daca `opts.manual` nu e `false`, inlocuieste `Input.poll` cu o varianta in care testul hotaraste intrarile. |

Ce pune `common.js` la dispozitia testelor, in pagina:

| Nume | Ce face |
|---|---|
| `inp[0]`, `inp[1]` | Intrarile fiecarui erou: `{ x, y, aP, a, aR, hP, cP, c, cR, runP, run }`. `aP` = ✕ apasat acum, `a` = tinut, `aR` = eliberat, `hP` = ○ (ajuta prietenul) apasat acum, `cP` / `c` / `cR` = □ (a doua putere), `runP` / `run` = L3 (fuga). `bP` merge inca, ca alt nume pentru `hP`, pentru testele vechi. |
| `inp.pause` | `true` = OPTIONS apasat o data. |
| `joined[k]` | Daca jucatorul `k` e in joc. |
| `step(n)` | Ruleaza `n` cadre de 1/60 s, apoi deseneaza o data. |
| `go(i)` | Porneste nivelul `i` direct (0 pana la 5, 6 este boss-ul), sare peste poveste. |

Din afara paginii: `shot(nume)` face o captura `nume.png`, `done()` afiseaza erorile si inchide Chrome.

In pagina, `window.__game` (din `src/10-main.js`) da acces la tot: `Game`, `Input`, `UI`, `Save`, `CONFIG`, `Opt`, `STR`, `T`, `Snd`, `Voice`, `Perf`, `P` (nivelul curent), `GAME`, `setGame`, `buildLevel`, `genLevel`, `startPlay`, `startDuel`, `duelHit`, `openNest`, `hitHero`, `getUp`, `tryRescue`, `hurtSmall`, `kickBall`, `recallBalls`, `update`, `draw`, `openSettings`, `closeSettings`, `swapHeroes`, `settingsRows`.

## Testele

Tabelul de mai jos e din 13 noiembrie 2026, dinainte de al doilea joc. Rezultatele de acum, pentru ambele jocuri, sunt la sfarsitul capitolului, in "Rezultate dupa update-ul din 14 noiembrie 2026".

| Test | Ce verifica | Rezultat la ultima rulare (13 noiembrie 2026) |
|---|---|---|
| `joc-complet-bot.js` | Un bot joaca tot jocul, de la ecranul de start, prin cele 6 niveluri cu mini-luptele lor, boss-ul si festivalul, pana inapoi la start. Afiseaza la sfarsit ce s-a salvat. | Ajunge la festival si inapoi la start. 507 oua. `errors 0`. |
| `nivele-bot-mers.js` | Un bot merge cu adevarat (cu coliziuni, pe drumul cel mai scurt prin grila), aduna ouale, tropaie la copacii cu indiciu si se lupta cu paznicul. Pentru fiecare nivel: timpul, ouale, loviturile primite, medaliile, daca s-a blocat. | Toate 6 niveluri terminate, niciun blocaj. 75 pana la 132 s pe nivel. Lupta: 6 pana la 27 s. |
| `mini-lupte-bot.js` | Fiecare paznic in 6 situatii: Ușor/Normal, Ușor/Greu, Ușor/Ușor, doar Bubu, doar Leo, un Leo care suteaza la intamplare. Primeste optional lista de niveluri: `node tests/mini-lupte-bot.js 1,5`. | Toate 36 de lupte se termina. 18 pana la 75 s. Cel mic pe Ușor nu a fost lovit cand ajuta. |
| `controller-simulat.js` | Doua controllere false (`navigator.getGamepads` inlocuit): intrarea in joc cu ✕, dificultatea cu stanga/dreapta, zona moarta, tropait, sut, vibratii, pauza, deconectare si reconectare. | `errors 0`, 9 vibratii cerute. |
| `setari-ui.js` | Meniul de Setari cu taste reale si controllere false: limba, volume, vibratii, pagina jucatorului, schimbarea tastelor (si refuzul tastelor rezervate), pagina controllerului, schimbarea personajelor, mouse-ul, salvarea si refacerea dupa reincarcare. Face capturi `u_*.png`. | `errors 0`. Setarile revin dupa reincarcare. |
| `tastatura-reala.js` | Doar tastatura, cu apasari reale: intrare, start, mers, tropait, pauza cu Esc, schimbarea unei taste in timpul jocului, mers cu tasta noua. | Tasta veche nu mai merge, cea noua da. `errors 0`. |
| `pauza-setari-engleza.js` | Pauza, Setari din pauza, limba engleza in timpul jocului, schimbarea personajelor in timpul jocului. Capturi `q_*.png`. | `errors 0`. |
| `capturi-ecran.js` | Capturi `p_*.png` cu bara de progres, sageata, fiecare paznic in fiecare stare, cuibul deschis, finalul de nivel cu medalii, povestea in engleza, pauza. | Verificate cu ochiul. |
| `sunete-volum.js` | Porneste fiecare efect sonor, fiecare voce a personajelor, muzica si ambientul, si masoara varful semnalului la iesire. | Niciun sunet peste 0.7. Vocile intre 0.06 si 0.11 (inainte de cresterea x2.1). Muzica 0.16 pana la 0.20. |
| `performanta.js` | Timpul mediu pe cadru, cu si fara cele doua desene pe tot ecranul. | 23.1 ms pe cadru, 6.7 ms fara cele doua desene mari. Versiunea dinainte de update, masurata in aceeasi zi pe aceeasi masina: 21.6 si 4.8 ms. Cifra veche din acest tabel (10.9 ms) era de pe o masina mai rapida. |
| `performanta-lupta.js` | Timpul pe cadru in timpul unei mini-lupte. | 20.9 ms medie, 31.1 ms maxim (lupta de la cuib, aceeasi masina ca mai sus). |
| `numara-elemente.js` | Numara obiectele din fiecare nivel. Baza pentru cerinta "minim 10.000 de elemente" din update-ul urmator. | 11.430 de obiecte in total, peste 10.000: OK (decorul e 1700 pe nivel, 10.200 din total). |

### Despre timpii masurati

Testele ruleaza fara placa video (SwiftShader, desen facut de procesor). Pe un Mac real, cu placa video, timpii sunt mult mai mici. Un cadru are voie sa dureze 16.7 ms pentru 60 de cadre pe secunda.

### Despre timpul de joc

Botii sunt mult mai rapizi decat copiii: merg drept la tinta si nu se opresc. Un nivel de 75 pana la 132 s pentru bot inseamna probabil 3 pana la 6 minute pentru copii. Acesta este o estimare, nu o masuratoare.

## Ce nu poate fi testat aici

Vezi `19-limitari.md`. Pe scurt: controllere reale, vibratia reala, sunetul ascultat de un om, difuzorul controllerului, vocea in romana a Mac-ului, timpul real al copiilor.

## Cand adaugi un test

1. Copiaza un test apropiat. Foloseste `require('./common.js')`.
2. Pune un comentariu pe prima linie: ce verifica.
3. Termina cu `await done()`, ca sa apara `errors N`. Daca testul verifica ceva anume, scrie `NEREUSIT` cand nu iese.
4. Adauga-l in tabel si in `tests/toate.sh`.
5. Foloseste `__game.CONFIG.heroes`, `T()` si `P.L` in loc de nume scrise de mana: acelasi test trebuie sa mearga in ambele jocuri.

Teste noi din update-ul 13 noiembrie 2026:

| Test | Ce verifica | Rezultat |
|---|---|---|
| `cuib-adapost.js` | Cuibul protejeaza un erou: nu pierde oua, nu e impins de vant, nu e lovit. | OK |
| `mingi-leo.js` | Sutul lui Leo trage 8 sau 12 mingi in cerc, le cheama inapoi, are cooldown. | OK |
| `sunete-personaje.js` | 30 de cuvinte distincte per personaj, varfuri de volum in limita. Ruleaza ~2 min. | OK, varfuri intre 0.07 si 0.32. |
| `ordine-nivel.js` | Ordinea pe nivel si pe bara de progres: val 1, val 2, lupta din mijloc, val 3, lupta de la cuib, cuib. Bannerul luptei din mijloc. | OK |
| `mini-lupte-bot.js` (schimbat) | Joaca acum ambele lupte pe fiecare nivel, in 6 feluri: 72 de lupte. Scrie `mini-lupte OK` sau `NEREUSIT`. Al doilea argument alege lupta: `node tests/mini-lupte-bot.js 0,1 mid`. | 72 din 72 castigate. |

Testele de sunet (`sunete-volum.js`, `sunete-personaje.js`) se ruleaza singure. Pornite in acelasi timp cu alte teste, masoara varfuri gresite si pot pica fara motiv.

## `hud-acoperire.js`

Adaugat pe 16 noiembrie 2026, ca sa masoare bug-ul C10 din `23-update-partea-a-doua.md`: cat de des acopera scrisul de sus un erou. Pentru fiecare nivel aseaza eroii in doua feluri (amandoi in aceeasi celula libera, pentru toate celulele; apoi 400 de perechi de celule alese la intamplare), pune camera unde o pune jocul si se uita daca dreptunghiul unui erou (corp si nume, 190 de unitati) atinge banda de sus.

Testul intreaba jocul cat e banda (`__game.HUD_TOP`) si unde pune camera (`__game.camTarget`). Daca nu le gaseste, foloseste dreptunghiurile de dinainte de reparare.

Din 18 noiembrie 2026 bug-ul e reparat (sarcina T1): testul e in `tests/toate.sh`, se ruleaza cu `STRICT=1` si trebuie sa scrie **0%** peste tot. Inainte scria 6.5 - 47% pentru HUD si pana la 50.2% pentru bannerul de lupta. Vezi `24-sisteme-noi.md`, S6.

## Rezultate dupa update-ul din 14 noiembrie 2026

Toate testele au fost rulate pe fisierul final, pentru fiecare joc (`tests/toate.sh tot`). Toate au terminat cu `errors 0`.

| Test | Ce verifica (nou sau schimbat) | Bubu și Leo | Cea mai grea luptă |
|---|---|---|---|
| `alege-jocul.js` (nou) | Ecranul "Alege jocul" cu taste reale si mouse; eroii, textele si boss-ul fiecarui joc; progres separat; jocul ales ramane dupa repornire. | OK (un singur test pentru amandoua) | |
| `joc-complet-bot.js` | Tot jocul, de la "Alege jocul" pana la final si inapoi. Botul ajuta cu □ cand prietenul e lovit. | OK. 10 eroi ajutati. | OK |
| `controller-simulat.js` | Doua controllere false, fara mouse si fara tastatura: alegerea jocului, intrarea, mersul, puterea, □, pauza, deconectarea. | OK | OK |
| `setari-ui.js`, `tastatura-reala.js`, `pauza-setari-engleza.js` | Ca inainte, pornind de la "Alege jocul". Randul nou "Ajută prietenul" la taste. | OK | OK |
| `nivele-bot-mers.js` | Botul merge prin fiecare nivel. Niciun blocaj. | 6 din 6. 88 pana la 161 s pe nivel. | 6 din 6. 85 pana la 131 s pe nivel. |
| `mini-lupte-bot.js` | 72 de lupte pe joc, cu regula ajutorului. | 72 din 72. 9 pana la 124 s. | 72 din 72. 11 pana la 114 s. |
| `salvare-prieten.js` (nou) | Eroul lovit sta pe loc, scapa un ou, nu e lovit din nou si nu se ridica singur. □ de prea departe nu ajuta. Primul erou ajuta doar de aproape, al doilea de departe cu mingea magica. Un singur jucator: regula veche. Amandoi jos: se ridica singuri. In lupta: paznicul asteapta, apoi ataca din nou. | OK | OK (si: eroul se face mic si creste la loc) |
| `inamici-mici.js` (nou) | Prima lovitura: ametit, cu o inima. A doua: dispare. Un sut cu 8 mingi = o lovitura. Reapare dupa `respawn`, dar nu langa un erou. | OK | OK |
| `cuib-amandoi.js` (nou) | Cu un singur erou in cuib nivelul nu se termina, nici dupa 30 de secunde. Cu amandoi se termina. Un singur jucator termina singur. | OK | OK |
| `cuib-adapost.js`, `mingi-leo.js`, `ordine-nivel.js` | Ca inainte. | OK | OK |
| `numara-elemente.js` | Minimum 10.000 de obiecte. | 11.430 | 11.462 |
| `sunete-personaje.js` | Minimum 30 de cuvinte pe erou, toate diferite, niciunul la fel cu ale celuilalt joc, niciunul prea incet. | 33 pe erou. Varfuri 0.36 pana la 1.08. | 33 pe erou. Varfuri 0.37 pana la 1.1. |
| `sunete-volum.js` | Fiecare efect, melodie si ambient porneste. | OK. Cel mai tare efect 0.7, muzica 0.17. | OK |
| `sunete-controller.js` (nou) | Cu doua iesiri audio false, una pe erou: fiecare efect si cuvant al unui erou ajunge in iesirea lui si nu in boxe. | OK | OK |
| `sunete-limita.js` (nou) | Ce ajunge la boxe, dupa limitator: nimic peste 0.98, niciun cuvant sub 0.1. | OK. Cuvinte 0.55 pana la 0.69, mai multe sunete deodata 0.76. | OK. Cuvinte 0.58 pana la 0.71, deodata 0.74. |
| `performanta.js` | Timpul mediu pe cadru, fara placa video. | 16 pana la 24 ms (doua rulari) | 19 ms |
| `performanta-lupta.js` | Timpul pe cadru in mini-lupta de la cuib. | 17.6 ms medie, 24.7 maxim | 22.3 ms medie, 41.9 maxim |
| `capturi-ecran.js` | Capturi `p_*.png`, si cu regulile noi: `p_ajutor_asteapta`, `p_ajutor_minge`, `p_ajutor_aproape`. | Verificate cu ochiul. | Verificate cu ochiul. |

Despre timpii pe cadru: masina de test nu are placa video si nu e mereu la fel de libera. Aceeasi masuratoare a dat 16.4 si 23.9 ms la o ora distanta. Al doilea joc nu e mai lent decat primul la un nivel obisnuit. In lupta de la cuib are varfuri mai mari (41.9 ms), de la scanteile si undele lui George. Pe un Mac cu placa video nu a fost masurat.

Despre varfurile vocilor: 0.36 pana la 1.1 sunt masurate inainte de compresor, ca sa poata fi comparate cu cele vechi (0.03 pana la 0.2). La boxe ajung intre 0.5 si 0.71.

## Update 18 noiembrie 2026: capitole (sarcina T5)

| Test | Ce verifica | Bubu și Leo | Cea mai grea luptă |
|---|---|---|---|
| `capitole.js` (nou) | Cu taste reale, apoi doar cu controllere false: un singur buton ("Începe!") la prima pornire; trei butoane dupa nivelul 1, "Continuă" ales din start; lista de capitole, incuiate si deschise; ✕ pe unul incuiat nu porneste nimic; un capitol rejucat pastreaza cel mai bun rezultat si nu muta "Continuă"; totalul de la inceputul unui capitol e suma celorlalte; o lovitura la inceputul unui capitol nu scapa cristale aduse; "Reia nivelul" si "Capitole" din pauza, fiecare cu intrebare si "Nu" ales din start; "Joc nou" cu "Nu" si cu "Da" (celalalt joc ramane neatins); o salvare versiunea 3 (totalul nu scade); un rand de 7 cartonase acum si doua randuri cand al doilea joc va avea 12 niveluri; progresul ramane dupa final; Enter pe ecranul Capitole sau in pauza nu il baga pe al doilea erou in joc. | OK (50 de verificari) | OK |

Testul a fost verificat ca poate pica: cu salvarea care tine ultimul rezultat in loc de cel mai bun si cu tastatura pornita pe ecranul Capitole, scrie `NEREUSIT` la exact acele puncte.

Doua teste vechi s-au schimbat, pentru ca foloseau salvarea veche: `alege-jocul.js` (pregateste progresul in forma noua) si `salvare-prieten.js` (o lovitura scapa doar cristale adunate in capitolul acesta, deci testul ii da capitolului 5 cristale inainte).

Rezultat, `tests/toate.sh` pe codul final: toate testele OK, pentru ambele jocuri. `capturi-ecran.js` (primul joc): `errors 0`, capturi privite. Nu au fost rulate din nou: `mini-lupte-bot.js` (sarcina nu atinge luptele) si `capturi-ecran.js` pentru al doilea joc.

## Update 18 noiembrie 2026: banda de sus (sarcina T1)

| Test | Ce verifica | Bubu și Leo | Cea mai grea luptă |
|---|---|---|---|
| `hud-acoperire.js` (acum in `tests/toate.sh`, cu `STRICT=1`) | Niciun erou nu ajunge sub banda de sus, pe niciun nivel, in nicio asezare. | 0% peste tot | 0% peste tot |

Masuratoarea de dinainte si de dupa, pe aceeasi masina (procent din asezari in care un erou e acoperit, HUD / banner / bannerul de lupta):

| Cum stau eroii | Inainte | Acum |
|---|---|---|
| Impreuna, nivelurile 1 - 4 si 6 | 6.5 - 6.7 / 12 - 12.2 / 48.8 - 50.2 | 0 / 0 / 0 |
| Impreuna, nivelul 5 | 0 / 2.2 / 43.4 | 0 / 0 / 0 |
| Departe unul de altul | 24.5 - 47.3 / 24 - 26.3 / 38.3 - 44 | 0 / 0 / 0 |

Testul a fost verificat ca poate pica: cu limita camerei scoasa din `camTarget` scrie `NEREUSIT: un erou e acoperit in 14.5% din asezari`. Pus la loc, scrie 0%.

Lupta mare nu e in test (testul merge pe nivelurile cu grila). A fost masurata separat, cu acelasi fel de socoteala: tot 0%, in ambele jocuri. Acolo camera nu s-a schimbat deloc.

Capturi privite cu ochiul, pentru fiecare joc: eroii impreuna la inceputul nivelului, eroii la marginea de sus a hartii, eroii in colturi opuse, bannerul de lupta, un banner de un rand, "Îl așteptăm pe ... în cuib!", lupta mare.

Rezultat, `tests/toate.sh` pe codul final: **toate testele OK, pentru ambele jocuri** (44 de rulari). Viteza nu s-a schimbat: `performanta.js` da 24.9 ms pe cadru, iar versiunea dinainte, masurata in aceeasi zi pe aceeasi masina, 24.8 ms. Nu au fost rulate `mini-lupte-bot.js` si `capturi-ecran.js` (cele lungi); capturile au fost facute separat, cu un script pentru banda de sus.

## Un singur joc (18 noiembrie 2026)

- `alege-jocul.js` a fost sters. In locul lui, `un-singur-joc.js`: dupa primul clic se ajunge direct la ecranul de start, cu Boon, Killer si George; Backspace nu duce nicaieri; Setarile merg; progresul e in slotul `g2` si campurile vechi raman in fisier.
- `controller-simulat.js`, `capitole.js`, `setari-ui.js`, `tastatura-reala.js`, `joc-complet-bot.js` nu mai trec prin alegerea jocului.
- `tests/pw.js` da mereu `game: 'lupta'`. Variabila `JOC` e ignorata.
- `tests/toate.sh` ruleaza fiecare test o singura data.

## Update 18 noiembrie 2026: butoanele noi si fuga (sarcina T2)

Doua teste noi, amandoua in `tests/toate.sh`.

### `control-nou.js`

Doua controllere false si taste reale. Verifica, cu numere:

| Nr | Ce verifica | Rezultat |
|---|---|---|
| 1 - 4 | ○ (butonul 1) ridica eroul lovit; □ (butonul 2) nu il mai ridica. | OK |
| 5 | □ da un singur `cP` pe apasare. | OK |
| 6 | L3 (butonul 10) da un singur `runP` pe apasare. | OK |
| 7 - 10 | Tastatura: E ridica prietenul, Q da `cP`, Shift stanga da `runP`. | OK |
| 11 | O salvare veche, fara `c` si `r`, se incarca si cele doua taste vin din `CONFIG`; `b` ramane cum era. | OK |
| 12 | Pagina "Alege tastele": 8 taste + "Tastele de la început" + "Înapoi" = 10 randuri, 976 de unitati, incape pe ecran. | OK, captura `c_taste.png` |

Verificat ca poate sa pice: cu ajutorul mutat inapoi pe `cP`, testul scrie `NEREUSIT` la pasii 3 si 8.

### `fuga.js`

| Nr | Ce verifica | Rezultat |
|---|---|---|
| 1a | Mers normal, o secunda pe teren liber (dupa 0.4 s de pornire). | 330 de unitati, exact cat `CONFIG.heroes[0].speed` |
| 1b | Fuga, la fel. | 989 de unitati (asteptat 990, adica x 3) |
| 2 | Racheta plus fuga nu trec de `maxSpeed`. | varf 1100, limita 1100 |
| 3 | Stick-ul lasat 0.35 s: fuga s-a oprit, mersul e iar 330. | OK |
| 4 | `mode: 'hold'`: fuga tine doar cat L3 e apasat. | OK |
| 5 | Fuga in opt directii, din trei locuri, pe trei niveluri, cu `dt` fortat la 0.05: 7200 de cadre (1200 din ele mai lungi de o celula) si niciun punct al drumului nu cade intr-un perete sau in apa. | OK |
| 5b | Un perete de **o singura celula**, construit anume de test, de sus pana jos, si viteza urcata la 2400: eroul nu trece prin el, din 12 pozitii de pornire. | OK |
| 6 | Lovit in timpul fugii: `h.run` devine fals. | OK |
| 7a - 7g | I9, pentru Boon si pentru Killer: L3 cu stick-ul impins putin (0.2); L3 apasat cu stick-ul in centru si impins dupa 0.25 s; fuga tinuta cu stick-ul impins usor (0.1); a doua apasare nu opreste fuga; L3 apasat cat se incarca aruncarea; fuga se opreste cand lasi stick-ul; o apasare mai veche de `armFor` nu porneste fuga. Pe codul vechi 7a, 7b, 7c si 7e pica la ambii eroi. | OK |

Verificat ca poate sa pice: cu pasii mici scosi (`n = 1`), testul 5b scrie `NEREUSIT` (eroul ajunge dincolo de perete).

Nivelurile de acum nu au pereti mai subtiri de doua celule, deci fara pasii mici jocul **de azi** nu s-ar strica. Testul 5b e pentru nivelurile 7 - 12, care vor avea porti si praguri subtiri.

### Testele vechi schimbate

`controller-simulat.js` (acum apasa ○, si verifica si ca □ nu mai ridica eroul), `joc-complet-bot.js`, `mini-lupte-bot.js`, `salvare-prieten.js`, `capturi-ecran.js` si `common.js` (`inp[k].hP`, `cP`, `runP`; `bP` a ramas ca alt nume pentru `hP`).

## Update 19 noiembrie 2026: a doua putere (sarcina T3)

### `puteri-doi.js`

| Nr | Ce verifica | Rezultat |
|---|---|---|
| 1 | Boon, □ scurt: 8 oase cu `owner: 0` si `look: 'bone'`, la unghiuri egale; □ tinut o secunda: 12. | OK |
| 2 | A doua apasare cat zboara: oasele lui Boon se intorc, mingile lui Killer raman in aer. | OK |
| 3 | O aruncare de oase ia robotului o singura inima (toate cele 8 impreuna). | OK |
| 4 | Un os culege un cristal, iar culesul e trecut pe Boon. | OK |
| 5 | Killer, □: `shield` 0.85 s, robotul de langa pierde o inima, cristalele din jur vin spre el, un atac nu il loveste, dupa 0.85 s scutul se termina. | OK |
| 6 | Manusile: exact trei vibratii pe controllerul lui Killer, la cel putin 0.2 s una de alta. | OK (0.266 si 0.284 s) |
| 7 | Cat Killer se invarte, ✕ nu porneste un sut; cat Boon incarca oasele, ✕ nu porneste ghearele. | OK |
| 8 | Un erou cu `power2: null`: □ nu face nimic. | OK |
| 9 | Captura cu amandoua puterile pornite (`p_doua-puteri.png`), privita cu ochiul. | OK |

Verificat ca poate sa pice: cu oasele desenate ca mingi testul scrie `NEREUSIT` la 1b; cu o singura bataie de vibratie in loc de trei, la 6.

### Testele vechi schimbate (doar numele, nu si ce verifica)

`mingi-leo.js` (`G.throwRing`, `h.homeState`, `h.throwCd`, `recallBalls(1)`), `inamici-mici.js`, `mini-lupte-bot.js` si `salvare-prieten.js`. Numerele si verificarile au ramas aceleasi: asta e dovada ca refactorizarea nu a schimbat jocul.

In `control-nou.js` (testul butoanelor, de la T2) a fost nevoie de o linie in plus: □ porneste acum manusile lui Killer, iar cat se invart nimic nu il loveste, deci testul le opreste inainte sa verifice ca eroul poate fi lovit.

### Ce a prins rularea completa

`joc-complet-bot.js` a cazut cu "kickBall is not defined": la lupta cu boss-ul, eroul pe care nu-l joaca nimeni chema functia veche, singurul loc ramas nerenumit. Testele mici nu ajung acolo. De aceea `tests/toate.sh` se ruleaza intreg inainte de orice livrare.

## Update 19 noiembrie 2026: cele 10 secunde (sarcina T4)

### `zece-secunde.js`

| Nr | Ce verifica | Rezultat |
|---|---|---|
| 1 | La lovitura, amandoua controllerele vibreaza in acelasi cadru; numaratoarea porneste de la 10. | OK |
| 2 | Dupa 9.5 secunde eroul inca asteapta si jocul merge. Au fost cel putin 18 vibratii scurte (cate doua pe secunda). | OK |
| 3 | Ajutat la 9.5 secunde: se ridica, nu reincepe nimic. | OK |
| 4 | Neajutat: la 10 s starea e `retry`; dupa inca 2.6 s jocul e iar `play`, acelasi capitol, de la inceput, fara poveste; cristalele nivelului sunt 0 si totalul echipei e cel de la inceputul nivelului. | OK |
| 5 | Amandoi jos: numaratoarea sare la 3 secunde si nivelul reincepe. Cu `bothDownRestart: false` se ridica singuri. | OK |
| 6 | Un singur jucator: fara numaratoare, nu reincepe niciodata. | OK |
| 7 | Patru lovituri la rand fara ajutor: limitele sunt 10, 10, 10, **15**. | OK |
| 8 | Pauza la secunda 5, 20 de secunde de asteptare: numaratoarea nu scade deloc; dupa continuare scade iar. | OK |
| 9 | Capturi: numaratoarea la 3 (`z_numaratoare.png`) si ecranul "Încă o dată!" (`z_inca-o-data.png`). In cartonas: niciun pixel negru, niciun gri desenat (pana la 5 pixeli de margine moale sunt acceptati). | OK (0 si 0) |

Verificat ca poate sa pice: cu vibratia prietenului scoasa si cu `Game.failLevel()` inlocuit de "se ridica singur", testul scrie `NEREUSIT` la 8 din 9 puncte.

`tests/toate.sh` il ruleaza la fiecare rulare completa.

Verificare T14.1 (script scurt, fara test nou; `tests/cota.js` vine in T14.9): pentru nivelurile 1 - 6, 10 seminte pe nivel, toate in `[2q, 2 * cap]`. Oua pe nivel: 21, 33, 45, 57, 66, 78. Cu `extra` 1.2 jocul scrie o eroare si cade pe 60 de oua.

Verificare T14.2 (script scurt, `tests/cota.js` vine in T14.9; verificarile 3 si 10 din `27-cota-de-oua.md`): un erou plin nu ia oul (ramane pe jos, `fullT > 0`), prietenul il ia, eroul lovit fara oua nu scapa nimic si nu atinge `P.found` al prietenului, cel cu oua scapa unul cu `goal: true`, oul urias are `goal: false`. Cu `CONFIG.quota.on = false` toate cinci pica. `tests/salvare-prieten.js` da acum eroului 5 oua din cota (`P.found[0] = 5`) inainte de lovitura.

## Update 21 noiembrie 2026: `lit()` (sarcina T6.1)

Testul permanent al stilului grafic (`tests/stil-grafic.js`) se scrie la T6.10. Pana atunci, `lit()` a fost verificat cu un script de o singura data, `tests/tmp/lit-proba.js` (dosarul `tests/tmp/` nu intra in depozit). Deseneaza trei obiecte de proba pe un canvas al lui, nu pe cel al jocului: bucla jocului ar desena peste.

| Nr | Ce verifica | Rezultat |
|---|---|---|
| 1 | Lumina vine din stanga-sus (masurat pe obiectul mat, fara pata de stralucire). | OK |
| 2 | Pata de stralucire apare pe materialul lucios... | OK |
| 3 | ...si nu apare pe cel mat (`gloss: 0`). | OK |
| 4 | Umbra aruncata e in dreapta-jos si e mai inchisa decat fundalul. | OK |
| 5 | In stanga-jos nu e umbra. | OK |
| 6 | Cel care sta pe pamant are umbra de contact. | OK |
| 7 | Cu `shadow: false` nu lasa umbra aruncata... | OK |
| 8 | ...si nici umbra de contact. | OK |
| 9 | Niciun pixel gri (R, G, B egale si sub 200). | OK (0) |
| 10 | Nimic mai inchis decat `#241A3A`. | OK (0) |

### Ce a prins verificarea ca poate sa pice

Prima varianta a scriptului masura lumina **in locul petei de stralucire**. Cu gradientul inversat anume, verificarea tot trecea: masura pata alba, nu gradientul. Acum gradientul se masoara pe obiectul mat, care nu are pata. Tot atunci s-a vazut si ca `shadow: false` lasa umbra de contact desenata; verificarea de atunci masura in alt loc si n-o prindea. Ambele reparate.

**Limita cunoscuta:** regula "niciun pixel gri" din S7.8 cere `R`, `G` si `B` **egale**. Un gri desenat peste un fundal colorat iese cu canalele aproape egale, nu egale, si nu e prins. Verificat: un `rgba(80,80,80,0.9)` peste crem da `(97, 96, 94)` si trece. `tests/stil-grafic.js` (T6.10) ar trebui sa accepte si o mica abatere intre canale.

## Update 21 noiembrie 2026: materialele eroilor (sarcina T6.2)

Tot cu un script de o singura data, `tests/tmp/mat-proba.js` (nu intra in depozit; testul permanent e `tests/stil-grafic.js`, la T6.10). Pentru fiecare material deseneaza o forma de proba si **aceeasi forma fara material**, ca sa se vada exact ce adauga textura. Mai deseneaza un rand cu toate materialele pe **aceeasi culoare de baza**, ca sa le compare doar pe ele.

| Ce verifica | Rezultat |
|---|---|
| Fiecare textura se vede: difera de forma fara material (media diferentei de luminanta). | OK: scale 2.85, fabric 2.46, rubber 10.76, bone 1.06 |
| Nimic nu iese din contur: punctele din afara formei sunt identice cu cele fara material. | OK (0 la toate patru) |
| Niciun pixel gri, nimic sub `#241A3A`, in forma desenata. | OK |
| **Fiecare placa** (`SPR['mat-...']`): niciun pixel vizibil gri sau mai inchis decat `#241A3A`. | OK |
| Doua materiale oarecare, pe aceeasi culoare de baza, lasa imagini diferite (6 perechi, minim 0.7). | OK: de la 3.93 la 12.95 |
| `createPattern`: cel mult unul pe material in primul cadru, **niciunul in urmatoarele 60**. | OK: 3 si 0 |
| `scale`: textura de pe jumatatea stanga e cel putin 1.25 x cea de pe dreapta. | OK: 3.36 vs 1.8 |
| Luciul urmeaza materialul: pata de la `rubber` (0.4) e mai lata decat la `fabric` (0.05). | OK: 47 vs 33 |

### Verificat ca poate sa pice

Sapte defectiuni puse pe rand in `src/02-core.js`, fiecare prinsa de o verificare: fara `clip` (4 verificari pica, textura iese 49.9 din contur), fara cache pentru model (180 de `createPattern` noi), `rubber` care nu picteaza (diferenta 0.12), `fabric` facut la fel cu `scale` (diferenta 0.04), fara stratul din spate, `rubber` cu luciu 0.05, placa de pori neagra.

### Ce a prins verificarea in timp ce se scria

- **Doua verificari erau prea slabe** si nu picau la prima injectare. "Se deosebesc" compara materiale pe culori de baza diferite, deci doua materiale identice treceau (culorile erau diferite). Acum se compara pe aceeasi culoare. "Mai des spre spate" masura deviatia standard, adica gradientul si nu textura, si trecea si fara stratul din spate. Acum masoara forta texturii fata de forma fara material.
- **Comparatia pe aceeasi culoare dadea 4.92 pentru doua materiale identice.** Cauza: modelul e prins de coordonatele canvasului, iar obiectele erau la x diferit, deci fazele texturii difereau. Nu e o greseala in cod (la erou, `translate` o rezolva), dar scriptul trebuia sa deseneze si el dupa `translate`.
- Pata de stralucire nu e "aproape alb", e un alb translucid. Primul prag (toate canalele peste 225) dadea 0 la amandoua materialele. Acum se masoara latimea petei pe randul care trece prin ea.
- Porii de 36 x 36 se vedeau in grila pe captura. Placa a ajuns 64 x 64.

## Update 21 noiembrie 2026: materialele lumii (sarcina T6.3)

Acelasi `tests/tmp/mat-proba.js`, rulat cu toate cele zece materiale (`node ../tmp/mat-proba.js scale,fabric,rubber,bone,wood,metal,stone,crystal,leaf,lava`). Pentru cele sase noi verifica aceleasi lucruri ca la T6.2 (textura se vede, nimic in afara conturului, fara gri sau sub `#241A3A`, placile curate, toate 45 de perechi se deosebesc pe aceeasi culoare de baza, zero `createPattern` in 60 de cadre) si inca doua, pentru lava:

| Ce verifica | Rezultat |
|---|---|
| Crapaturile pulseaza: pe opt momente (la 0.4 s), media canalului verde al pixelilor de crapatura variaza cu peste 20. | OK: 51.3 |
| In niciun moment al pulsului nu apare gri sau pixel mai inchis decat `#241A3A`. | OK: 0 |
| Texturile se vad: wood 3.17, metal 7.02, stone 5.57, crystal 20.44, leaf 2.18, lava 62.17. | OK |

### Verificat ca poate sa pice

Cinci defectiuni, toate prinse: lava fara puls (span 0.0), crusta `#555555` (16642 pixeli gri), `crystal` care nu picteaza (0.11), `metal` care nu picteaza (0.12), verde crud in loc de galben (27 de pixeli prea inchisi / span 138.7 cu pixeli care apar si dispar).

### Ce a prins in timp ce se scria

- **Lava parea fixa.** Prima varianta defaza crapaturile cu 1.3 rad: sumate, se anulau, iar masuratoarea dadea span 4.2. Nu era doar testul: si pe ecran vulcanul n-ar fi parut sa pulseze. Defazajul e acum 0.45.
- **Piatra avea dreptunghiuri.** Petele taiate la marginea placii de 96 x 96 lasau margini drepte pe captura. Fiecare pata se deseneaza acum si la o placa distanta.

## Update 22 noiembrie 2026: eroii repictati (sarcina T6.4)

Un script de o singura data, `tests/tmp/eroi-proba.js`, deseneaza Boon, Killer si George, cu fata in ambele parti, pe un canvas al lui. Foaia de personaje o face `tests/tmp/foaie-personaje.js` (aceeasi asezare ca foaia veche).

| Ce verifica | Rezultat |
|---|---|
| Fara gri, pe trei momente (deschis, speriat, ametit): cel mult cat aveau pictorii vechi pe aceleasi desene (123 de pixeli) si sub 1 la 2000. | OK: 109 din 636 535 |
| Nimic mai inchis decat `#241A3A`. | OK: 0 |
| Capul lui Killer: sus-stanga mai luminos decat jos-dreapta, cu fata in ambele parti. | OK |
| Capul lui Killer: stanga mai luminoasa decat dreapta la aceeasi inaltime, si cand se uita spre stanga. | OK: 217.8 / 204.6 |
| Ochiul lui Boon: lucirea mare in stanga-sus a pupilei, in ambele directii. | OK: 255 / 55 |
| `createPattern`: niciunul in 30 de cadre dupa primul. | OK: 0 |
| Umbra: sub picioare si spre dreapta-jos, nimic in stanga. | OK |
| `performanta.js` (nivel) si `performanta-lupta.js`, fata de main in aceeasi zi. | 23,59 / 23,23 ms; 23,47 / 22,14 ms |

**Pixelii gri de margine.** Unde albastrul atinge portocaliul (tricoul langa piele, bratul albastru al lui Boon langa gatul lui), netezirea marginii da cativa pixeli aproape neutri. Pictorii vechi aveau la fel (123). De aceea testul nu cere zero, cere "nu mai mult decat inainte si nicio pata". Acelasi lucru va trebui in `stil-grafic.js` (T6.10).

### Verificat ca poate sa pice

Sapte defectiuni, toate prinse: ochi fara `flip` (lucirea trece in dreapta), `lit()` fara `flip` (capul lui Killer spre stanga e luminat din dreapta; a doua oara, dupa ce testul a primit masuratoarea pe orizontala), pictor care nu da `flip` (doua verificari), umbra in stanga, tricou gri (617 pixeli), modelul refacut la fiecare cadru (1800 de `createPattern`).

### Ce a prins verificarea in timp ce se scria

- **Prima verificare a luminii nu vedea o lumina intoarsa.** Masura sus-stanga fata de jos-dreapta; cu lumina venind din dreapta-sus, sus tot e mai luminos decat jos, si testul trecea. Acum se masoara si pe orizontala.
- **Masuratoarea ochiului pica din cauza testului:** uitase privirea (`look`) si respiratia (scara 1.02). Testul deseneaza acum la un moment cu respiratia 0.
- **Costul:** prima varianta (toate partile prin `lit()` complet) era 7,2 ms pentru cei trei, fata de 2 ms. Gasit cu o masuratoare a pictorilor singuri, inainte de `performanta.js`.
- Pe foaia de personaje: luciu pe fiecare parte, margini de lumina care pareau contururi, cusaturi pe pantaloni si maneci (prea mici), umbra langa erou in loc de sub el. Toate reparate.

## Update 22 noiembrie 2026: butonul L1 (sarcina T14.3)

Verificare T14.3: `tests/setari-ui.js` si `tests/tastatura-reala.js` trec (`errors 0`). Tasta `KeyR` (jucatorul 1) si `Period` (jucatorul 2) sunt in `CONFIG.keys` si in `KEY_FIELDS`, deci apar in pagina "Alege tastele". Testerul de controller din Setari arata L1 in coltul de sus, stanga. Un script scurt a verificat ca tasta R si valoarea implicita a salvarilor vechi merg. Pagina "Alege tastele" are acum 11 randuri (9 taste si 2 butoane); `tests/control-nou.js` si-a schimbat asteptarea de la 10 la 11 si verifica ca incape (1046 din 1048 unitati). Verificarea cu tasta R: `Input.slots[0].g` ramane adevarat cat tasta e tinuta si se intoarce la fals cand e lasata. `gP` e un front de un singur cadru, deci nu se citeste dupa o apasare lunga. Nu s-a verificat un apasat real de L1 pe un controller DualShock.

## Update 22 noiembrie 2026: dat cu L1 si sfarsitul nivelului (T14.4, T14.5)

Verificare (script scurt; `tests/cota.js` vine in T14.9; verificarile 4, 5 si 6 din `27-cota-de-oua.md`): prea departe nu da, fara oua nu da, un ou dat ajunge la prieten chiar daca cel care a dat e lovit, prietenul plin nu primeste, cota 10 cu 15 si 7 in cuib nu termina nivelul si `needT` creste, dupa trei oua date nivelul se termina. Cu `CONFIG.quota.on = false` verificarile pica. Harness-ul (`tests/common.js`) a primit `inp[k].gP` si `inp[k].g`.

Testele vechi adaptate: `tests/cuib-amandoi.js` da fiecarui erou cota (`P.found = [q, q]`) inainte de verificarea cuibului. `tests/joc-complet-bot.js`: in cuib, cel cu mai multe oua da cu L1 celui cu mai putine, **un ou odata** (urmatorul dupa ce precedentul a ajuns), altfel ouale in zbor nu se numara si se plimba intre eroi fara sfarsit. Linia de stare a botului arata acum `found`.

## Update 22 noiembrie 2026: ajutorul automat (T14.6)

Verificare (scripturi scurte; `tests/cota.js` vine in T14.9; verificarile 9, 11 si 13 din `27-cota-de-oua.md`):

- **13.** Cu `autoGive` 3 si `autoEvery` 0.5: primele 2 secunde in cuib nu muta nimic, apoi apare bannerul `quota.auto`, ouale trec pana la cota si nivelul se termina. Cu `autoGive` 0 nu se muta nimic si nivelul nu se termina.
- **9.** Cu un singur jucator: nu exista limita (eroul trece peste `cap`), cota celui care nu joaca se socoteste indeplinita, iar nivelul se termina cand cel care joaca ajunge in cuib cu cota lui.
- **11.** Al doilea jucator intra in mijlocul nivelului: cele 3 oua peste `cap` ale primului trec la el.
- Reincepere dupa cele 10 secunde: `P` nou, `P.found` revine la `[0, 0]`.
- Balonul "Apropie-te de {0}!" tine acum mai mult de un cadru (vezi `19-limitari.md`, T14.4).

Fiecare verificare a fost pusa sa pice (`autoGive` 0, fara intrarea jucatorului).

`tests/joc-complet-bot.js`: cand primul erou e la limita (`found >= cap`), prietenul lui merge dupa ouale ramase pe jos. Fara asta botul se blocase pe nivelul 3 cu 30 / 13 din cota 20 si doua oua `req` pe jos, pe care eroul plin nu le mai putea lua, deci cuibul nu se deschidea. Pe un copil nu-l blocheaza (specificatia garanteaza `E <= 2 * cap`, deci impreuna pot lua tot), dar botul mergea doar cu primul erou dupa oua.

## Update 22 noiembrie 2026: `tests/cota.js` (T14.9)

Ruleaza verificarile 1 - 14 din `27-cota-de-oua.md` (C10) pe controllere false (butonul 4 = L1) si pe tastatura (tasta R). Iese cu `cota OK` sau `NEREUSIT: <numere>`, apoi `errors N`. Verificarile 15 si 16 le fac `joc-complet-bot.js`, `nivele-bot-mers.js` si `toate.sh`. Verificarea 14 porneste `hud-acoperire.js` cu `STRICT=1`. Culorile insignei se citesc din pixelii canvasului, dupa nuanta (hartia schimba putin culoarea).

Dovada ca pot pica: `MUTA=n node ../cota.js` strica o regula (cota de nivel, `quotaOk`, `canTake`, `giveEgg`, raza L1, `quotaState`, bannerul, `bothJoined`, `hitHero`, intrarea la mijloc, `goal` pe oua, `autoGive`). Fiecare `n` din 1 - 13 da `NEREUSIT`.

## Update 22 noiembrie 2026: botii si cota (T14.10)

`balanseaza()` sta in `tests/common.js`, ca text injectat in pagina (`BALANSEAZA`), si e disponibila in orice test pornit cu `boot()`. Ea muta un diamant de la eroul care are peste cota la cel care inca are nevoie, prin `__game.giveEgg` (acelasi drum ca L1). Cand cei doi sunt mai departe de `giveRange`, intai apropie pe cel care da. Intoarce `false` cand nu e nimic de facut: un singur jucator, fara cota, sau amandoi gata.

`joc-complet-bot.js` o cheama in doua locuri: in cuib (la fiecare 8 cadre) si pe drum, cand unul si-a terminat cota si celalalt nu. Asa nu mai apasa L1 orbeste. `nivele-bot-mers.js` joaca singur, deci `balanseaza()` nu i-ar face nimic; in schimb are acum un verdict propriu: fiecare nivel trebuie sa ajunga la `levelEnd`, fara blocaj, si eroul singur trebuie sa isi atinga cota.

Timpii masurati in Chrome fara placa video (SwiftShader), deci mai mari decat pe un Mac:

| Capitol | `joc-complet-bot.js` (doi eroi) | `nivele-bot-mers.js` (singur, mers adevarat) |
|---|---|---|
| Nivelul 1 | 27 s | 63 s |
| Nivelul 2 | 29 s | 107 s |
| Nivelul 3 | 31 s | 100 s |
| Nivelul 4 | 36 s | 104 s |
| Nivelul 5 | 40 s | 96 s |
| Nivelul 6 | 43 s | 123 s |
| Lupta finala | 46 s | - |

Botul cu doi eroi a dat 49 de diamante cu `giveEgg` intr-un joc intreg si a apasat ○ de 21 de ori pentru 11 eroi loviti. La fiecare nivel a terminat cu surplus la primul erou si exact cota la al doilea (de exemplu 43 si 35 pe nivelul 6), adica impartirea functioneaza.
## Update 22 noiembrie 2026: miscarea eroilor (sarcina T6.5)

Un script de o singura data, `tests/tmp/miscare-proba.js`, misca eroul in joc (pe un loc liber, stick-ul simulat) si masoara starea. GIF-ul il face `tests/tmp/miscare-gif.js`.

| Ce verifica | Rezultat |
|---|---|
| Pornire: intindere; oprire: turtire; aterizare: turtire; pornirea fugii: intindere. | OK: -0.1, 0.12, 0.18, -0.16 |
| Coada se ridica la mers (0.18) si mai mult la fuga (0.53). | OK |
| La oprire coada trece de repaus (se leagana: -0.051) si a doua articulatie se misca (0.153). | OK |
| Nemiscat: dupa 6 s, in urmatoarele 5 s nu se schimba nimic (loc, coada, turtire, la amandoi). | OK |
| Clipit, 300 s, trei personaje: intre 3.15 si 5.92 s, diferit pentru fiecare. | OK |
| Respiratia: varful capului lui Boon urca cu 8 pixeli la scara 3 (~2%); la mers nu se misca. | OK |
| Bratele lui Killer: mana se muta cu 60 de pixeli intre pasi la mers, 83 la fuga. | OK |
| Urmele din fuga: 3; in 30 de cadre cu doi eroi care fug, eroul se picteaza de 70 de ori (inainte: 150). | OK |
| Coada lui George se ridica cand se misca si revine exact la 0. | OK |
| `performanta.js`: 23,82 ms (T6.4: 23,59). `performanta-lupta.js`: 23,62 (T6.4: 23,47). Doi eroi care fug: 26,2 ms fata de 29,1 pe main. `fuga.js`: OK. | OK |

### Verificat ca poate sa pice

Sapte defectiuni, toate prinse: arcul fara oprirea la 0 (doua verificari), respiratie si la mers, clipit la interval fix (patru verificari; a trebuit adaugata conditia "la intamplare", altfel un interval fix de 4,5 s trecea), urmele pictate la fiecare cadru (150), bratele fixe, fara intindere la fuga, coada fara a doua articulatie.

`tests/tmp/eroi-proba.js` (T6.4) a picat o data dupa T6.5: respiratia mutase capul lui Killer cu 5 pixeli fata de fereastra de masura. Nu era o greseala de lumina (masura pe orizontala trecea); scriptul deseneaza acum la un moment cu respiratia 0.

## Update 22 noiembrie 2026: planul din fata si harta de lumina (sarcinile T6.6, T6.7)

Test permanent nou, **`tests/stil-grafic.js`** (in `toate.sh`): inceputul testului stilului grafic, care se completeaza la T6.10. Porneste `CONFIG.look.preview` pe nivelurile 1 - 6.

| Ce verifica | Rezultat |
|---|---|
| Planul din fata are cel mult 12 lucruri (sunt 6), niciunul in dreptunghiul din mijloc de 1500 x 760 (plus marja paralaxei). | OK |
| Planul din fata, pe toate cele 7 niveluri: niciun gri, nimic sub `#241A3A` (pixelii aproape opaci). | OK: 0 din 149 127 |
| **400 de asezari ale eroilor** pe cele 7 niveluri, 60% langa marginile nivelului: niciun erou acoperit de un lucru din fata care nu e stins. | OK: 0 acoperiti, 410 lucruri stinse |
| Cel mult 12 `drawImage` pe cadru din planul din fata. | OK: 6 |
| Harta de lumina, cu 60 de cristale pe ecran: 1 umplere, cel mult 24 `drawImage`, nicio imagine marita pe tot ecranul. | OK: 1, 24, 0 |
| `createRadialGradient` pe cadru: acelasi numar cu harta pornita si oprita. | OK: 40 si 40 (cele 40 sunt ale jocului de acum: cuibul, felinarele...) |
| `lights: false`: harta nu se deseneaza, ramane vinieta veche. `lights: true`: hartia e in pictura, fara al doilea strat. | OK |
| `front: false`: niciun `drawImage` din planul din fata. Fara `preview`, nivelurile 1 - 6 nu au nimic nou. | OK |

**Costul** (`tests/tmp/perf-cadru.js`, nivelul 6, in aceeasi rulare, de doua ori): fara cadrul nou 21,9 si 20,5 ms; cu el 24,5 si 24,4 ms: **+14%** (limita din S7.7: 20%). `performanta.js` (nivelul 2 fara `preview`) ramane cum era.

### Verificat ca poate sa pice

Cinci defectiuni puse pe rand, toate prinse: fara stingere (412 eroi acoperiti), un lucru pus in mijloc, gradientul rotund refacut la fiecare cadru (280 fata de 40), fara limita de 24 (40 de lumini), `lights: false` nerespectat.

### Ce a prins verificarea in timp ce se scria

- **Primul test a gasit 31 de eroi acoperiti.** Unii in starea "Încă o dată!" (testul punea eroii langa inamici; acum nu ii loveste nimic), altii pentru ca un erou pus direct sub un lucru nu lasa timp de stins. Acum un erou deja sub un lucru il stinge pe loc.
- **Harta de lumina din specificatie costa prea mult**: nivelul cu 56% peste cel vechi. Masurat pe bucati: marirea canvasului mic pe tot ecranul era 10 ms. Acum luminile se pun direct pe ecran.
- **Pixeli gri in planul din fata**, la margini, unde marginea calda se amesteca cu violet si verde. Marginea are acum nuanta lucrului.
- Testul insusi a avut o greseala: tinea minte `P` de la nivelul de dinainte (`G.P` e un getter); "fara preview" arata planul nivelului vechi.

## Update 22 noiembrie 2026: stralucire, apa si praf (sarcina T6.8)

`tests/stil-grafic.js` primeste partea a doua (pe nivelul 3, cu `preview`, si pe arena):

| Ce verifica | Rezultat |
|---|---|
| Praful: 40 de puncte pe ecran, alpha intre 0.15 si 0.4, fiecare urca sau coboara dupa viteza lui (nu doar se leagana), `motes: 0` = niciunul, nicio culoare gri. | OK |
| Vulcan: scantei care urca repede; pestera: spori care coboara; altfel praf care urca incet. | OK |
| Apa: `L.water` exista, doua randuri de valuri pe cadru, cel mult 24 de sclipiri, **cele doua randuri merg in sens opus** (deplasarile primei si a doua au semne diferite). | OK: +7 si -4,5 pe 0,5 s |
| Niciun `createPattern` pe cadru; niciun `createRadialGradient` in plus cu apa, praful si halourile (40 si 40). | OK |
| Oglindirea: pictura apei difera cu ea. `waves: false`: nu se mai picteaza apa noua. Placa valurilor: nicio culoare gri. | OK |
| Halouri: pe arena, doar la lucruri care lumineaza, cel mult `haloMax`, alpha intre 0.35 si 0.6; `halo: 0` = niciunul. | OK |
| Nivelurile 1 - 6 fara `preview`: fara apa noua si fara praf. | OK |

Harta de lumina se numara acum ca "luminile (cel mult 24) plus halourile (cel mult 12)".

### Verificat ca poate sa pice

12 defecte puse pe rand, 12 prinse: alpha prea mare la praf, praf care nu se misca, scantei care coboara, valuri in acelasi sens, `createPattern` pe cadru, fara oglindire, halou prea puternic, `haloMax` ignorat, valuri gri, prea multe sclipiri, praf pe nivelurile vechi, `motes: 0` care tot deseneaza. **Unul a trecut prima data** (praful care nu urca, doar se leagana pe orizontala); testul a fost intarit cu verificarea directiei si defectul prins.

Scripturile de o singura data (`tests/tmp/apa-proba.js`, `perf-cadru3.js`, `perf-cadru4.js`, `capturi-t68.js`) nu intra in depozit. Capturile: `24-apa-nou.jpg`, `24-apa-vechi.jpg`, `24-halouri.jpg`.

## Update 22 noiembrie 2026: greutatea miscarii (sarcina T6.9)

Test permanent nou, **`tests/greutate.js`** (in `toate.sh`, inainte de `performanta.js`):

| Ce verifica | Rezultat |
|---|---|
| `easeBack`: 0 -> 0, 1 -> 1, varful 1.08 (nu 1.05, nu 1.12) la t = 0.6, urca o data si coboara o data. | OK |
| `mechMove`: tragerea inapoi e treptata (la jumatate, 75% din 6%), minimul -0.06 la 0.15 s, varful 1.0848, ajunge la 1; cu `anticipate: 0` nu se trage deloc. | OK |
| `bigHit`: `P.freeze` = 0.06; `updatePlay` nu ruleaza 4 cadre, apoi ruleaza; **`drawPlay` ruleaza in toate cele 8 cadre**; `freeze: 0` = nimic nu se opreste; `P.shake` nu se schimba. | OK |
| ✕ apasat in al doilea cadru oprit ajunge la primul cadru care ruleaza. | OK |
| Apropierea: zoom 1 la 0, 1.04 la 0.15 s, 1 dupa 0.55 s; `kick: 0` = fara; desenul cu zoom nu da erori. | OK |
| Paznicul lovit si George cazut cheama `bigHit` (oprire 0.06, `kickT` 0). | OK |
| George: `windup` creste in cele 9 cadre dinaintea aruncarii, 0 inainte si dupa; aruncarea ramane la 30 de cadre cu si fara; cu `anticipate: 0` e exact 0; cat asteapta un erou ajutor, e 0. | OK |

### Verificat ca poate sa pice

15 defecte puse pe rand; **12 prinse din prima, 3 au trecut**: (1) tragerea inapoi inlocuita cu un salt (testul se uita doar la minim: acum verifica ca e treptata); (2) `windup` negativ cu `anticipate: 0` (testul accepta orice sub 0: acum cere exact 0); (3) `kick: 0` fara test de `kick <= 0`: **mutant echivalent** (`kick: 0` da oricum zoom 1), nu e un defect. Dupa intarirea testelor, defectele (1) si (2) sunt prinse: 14 din 14 defecte reale.

Din `toate.sh` nu cade niciun alt test din cauza cadrelor oprite.

## Update 22 noiembrie 2026: testul stilului grafic intreg si bugetul de timp (sarcina T6.10)

`tests/stil-grafic.js` primeste partea finala:

| Verificare | Cum |
|---|---|
| Pixeli negri sau gri | 29 de scene (ro si en, acuarela si diorama, nivelurile 1 - 6 si lupta cu George, mini-lupta). Fractia de pixeli cu R = G = B si sub 200 trebuie sa fie sub 0.1%. Cel mai rau caz masurat: 0.0103% (en, acuarela, nivelul 4). |
| Nimic interzis la fiecare cadru | 36 de functii ale stilului nou (`lit`, `drawLightMap`, `drawMotes`, `drawWater`, `holdBreath`, pictorii eroilor...) citite cu `toString`, fara comentarii: niciuna nu are `createRadialGradient`, `createPattern`, `shadowBlur`. O functie din lista care lipseste din cod strica testul. |

`tests/performanta.js` primeste **bugetul de timp** (S7.7): nivelul 6 cu tot stilul nou aprins (`preview`, `lights`, `front`, `waves`, `motes`, `halo`) si cu el stins, in cinci runde alternate; se ia cel mai bun cadru din fiecare. Afiseaza `buget OK: cadrul nou e N% peste cel vechi (limita 20%)` sau `buget NEREUSIT`. Valorile din trei rulari: +14%, +4%, +13%. Cu mediana in loc de minim, zgomotul (±2 ms sub SwiftShader) dadea pana la +20%, de aceea e minimul din cinci.

**Verificat ca poate sa pice:** patru defecte puse pe rand in `drawMotes`, toate prinse: un dreptunghi gri #808080 pe tot ecranul, un `createRadialGradient`, un `shadowBlur`, o asteptare de 8 ms pe cadru (aceasta de `performanta.js`).

### Lista S7.8 (capturi `capturi/24-final-ro-3.jpg`, `24-final-ro-6.jpg`, `24-final-en-3.jpg`, `24-final-en-6.jpg`)

| # | Intrebare | Raspuns |
|---|---|---|
| 1 | Se vede de unde vine lumina? | da (halouri la torte si cristale, lumina calda langa eroi) |
| 2 | Obiectele mari au umbra pe pamant, in aceeasi directie? | da |
| 3 | Se poate spune din ce e facut fiecare lucru? | da (solzi, panza, piatra, lemn, cristal, apa) |
| 4 | Ceva in fata si ceva in departare? | da (frunze si stanci in fata, munti si luna in spate) |
| 5 | Eroii sunt cei mai luminosi si limpezi? Se gasesc in sub o secunda? | da (inel colorat la picioare, nume deasupra) |
| 6 | Planul din fata si scrisul de sus nu ii acopera? | da (400 de asezari testate) |
| 7 | Niciun pixel negru sau gri curat? | da (script: max 0.0103%) |
| 8 | Copilul isi recunoaste desenul in Boon, Killer, George? | **nu s-a putut verifica de aici**: formele si culorile din desene nu s-au schimbat, dar numai copiii pot spune (`capturi/24-personaje-comparatie.jpg`) |

## Update 22 noiembrie 2026: T15 si `tests/george.js`

`tests/george.js` verifica cele 14 puncte din `28-t15-george-de-doua-ori.md`, sectiunea 12: cota 15 fara limita, diamante doar din inamici (valurile si copacii nu dau, copacii dau melci), un diamant de la fiecare inamic, Micul George (3 inimi, se apropie, nu loveste, lasa un diamant, revine), George la 15 si la 30 (dar nu inainte de `minT`), oasele si mingile din mijloc, aruncarile de la cuib dupa inimi, inamicii care nu renunta si dispar cu George, George fara blindaj, cele trei conditii de sfarsit, jocul cu un singur jucator si reinceperea. Iese cu `george OK` sau `NEREUSIT: <numere>`, apoi `errors N`. E in `tests/toate.sh`, dupa `cota.js`.

Dovada ca poate pica: `MUTA=n node ../george.js`, cu `n` de la 1 la 15, strica pe rand: cota unui nivel, valurile (pun un diamant), `dropGems`, viteza Micului George, `minT`, lupta de la cuib, `midThrows`, `boneEvery`, `nestEnemies`, `enemyHp`, un George blindat, `quotaOk`, `teamNeed`, reinceperea, si regula jocului singur. Rezultatele sunt in sectiunea de mai jos.

Ce a prins testul in timp ce se scria: Micul George pornea cu 2 inimi (`startPlay` punea numarul general peste `maxHp`).

Teste vechi schimbate:

- `ordine-nivel.js`: ordinea noua, `eggs0 > duel1:mid > eggs2 > duel3:nest > nest4`, cu bannerele `george.half` si `george.final`. Invinge un inamic pe secunda (ca echipa sa nu stranga totul inainte de cele 20 de secunde) si tine eroii in picioare.
- `cota.js`: nu mai presupune cota 10 (verificarile 2, 6, 7 folosesc `P.q`), nu mai are limita (verificarile 3, 4, 9, 11) si tine George departe (`midFought`, `nestFought`), pentru ca verifica doar cota. Verificarea 10 muta eroul lovit departe de diamantul scapat, altfel il lua inapoi tot el.
- `joc-complet-bot.js` si `nivele-bot-mers.js` vaneaza inamici: diamantele nu mai stau pe jos. Botul care merge singur a gasit greseala jocului singur (eroul care nu joaca lua diamante).

Timpii botilor cu T15 (SwiftShader):

| Capitol | `joc-complet-bot.js` (doi eroi) | `nivele-bot-mers.js` (singur, mers adevarat) |
|---|---|---|
| Nivelul 1 | 73 s | 79 s |
| Nivelul 2 | 39 s | 93 s |
| Nivelul 3 | 48 s | 71 s |
| Nivelul 4 | 47 s | 69 s |
| Nivelul 5 | 48 s | 76 s |
| Nivelul 6 | 61 s | 73 s |
| Lupta finala | 48 s | - |

### `george.js`: verificat ca poate sa pice (22 noiembrie 2026)

| `MUTA` | Ce strica | Verificari care pica |
|---|---|---|
| 1 | cota nivelului 3 = 10 | 1 |
| 2 | un diamant pus la fiecare val | 2 |
| 3 | `dropGems` nu lasa nimic | 3, 4 |
| 4 | Micul George sta pe loc | 4 |
| 5 | `minT = 0` | 5 |
| 6 | lupta de la cuib nu mai vine | 6, 12 |
| 7 | fara oase in lupta din mijloc | 7 |
| 8 | fara oase peste jumatate, la cuib | 8 |
| 9 | fara inamici la jumatate si la ultima inima | 9, 10 |
| 10 | inamicii aruncati raman dupa George | 10 |
| 11 | George blindat cat traiesc inamicii | 8 - 14 |
| 12 | `quotaOk` mereu adevarat | 12 |
| 13 | jocul singur cere cota a doi | 13 |
| 14 | reinceperea pastreaza lupta din mijloc | 5, 6, 13, 14 |
| 15 | eroul care nu joaca isi pastreaza diamantele | 13 |

Prima runda a aratat ca mutatiile 8 - 11 si 15 nu prindeau nimic: verificarile 8 - 10 comparau cu valoarea din `CONFIG` citita chiar atunci (o mutatie a configuratiei se compara cu ea insasi), iar 11 si 13 chemau `G.duelHit` si `G.collectEgg`, care tin originalul. Acum mutatiile strica codul, iar testul cheama functiile pe numele lor global, ca jocul. O verificare care se opreste cu o eroare pica cu mesajul erorii, nu opreste testul.

`cota.js`: mutatiile 3 (limita de sus pusa inapoi) si 7 (`quotaState` gresit) au fost rescrise pentru T15 si pica la verificarile 3 si 9, respectiv 7.

## Update 23 noiembrie 2026: `tests/inel.js`

Verifica inelul din luptele cu George si imaginile Krea:

- toate imaginile se decodeaza (`artReady()`), nivelurile au aspectul calm;
- in afara luptei o lovitura il pune jos si scapa un diamant;
- in lupta: 10 lovituri fac inelul rosu, eroul nu cade, nu pierde diamante;
- a 11-a il ameteste si il pune sa astepte; ajutat, inelul e intreg;
- singur in joc: ameteste, se ridica singur, inelul se goleste;
- `CONFIG.ring.on = false` aduce regula veche; o lupta noua incepe cu inelul intreg.

E in `toate.sh`, dupa `george.js`. `stil-grafic.js` are in lista si `drawArt`, `drawArtChar`, `drawHeroRing`.

`zece-secunde.js`, verificarea 9c, se schimba tot pe 23 noiembrie 2026: un pixel negru sau gri se numara doar daca cel putin 4 din cei 8 vecini ai lui sunt si ei negri sau gri. Cu eroii din imagini, canvasul amesteca la margine doua culori opuse (gatul portocaliu al lui Boon langa cupola albastra) si iese cate un pixel gri. Asta nu e gri desenat; o pata gri sau neagra pica in continuare testul.

## Update 26 noiembrie 2026: `tests/mecanisme.js` (T7.1)

Partea 1, pe o definitie de proba facuta in test (nu in joc): o prapastie cu reteta `any` si un zid cu reteta `all`, cu intrari de felul `test`, pornite direct din test (`raw = true`).

- doua benzi de sus pana jos, cu o trecere fiecare, steagul 32, codurile 2 si 3; cuibul se poate atinge; portile sunt inchise la inceput;
- banda inchisa nu se poate trece; deschisa, eroul trece;
- `any`: o intrare deschide; lasata, cu nimeni langa trecere, se inchide indata; cu un erou langa, mai sta 1.5 s;
- `all`: una nu deschide, amandoua da, mai sta 5 s;
- `allWithin` la 2 s una de alta deschide, la 5 s nu; `seq` in ordine gresita nu deschide, in ordine buna da;
- "Ușor" lungeste timpul de 1.6 ori; G1: nu se inchide sub un erou; la reincepere portile sunt iar inchise.

Testul de colaborare, cu placile adevarate (`plates1`, `plates2`): placile portii A stau la cel putin 700 de trecere; un erou de pe trecere nu apasa placa; un singur erou (prietenul e in joc, dar sta pe loc) incearca 60 s poarta A si 40 s poarta B, mergand si fugind, si nu trece; doi impreuna trec.

Fiecare verificare a fost stricata o data, ca sa vedem ca pica:

| Ce am stricat | Ce a picat |
|---|---|
| `any` mai sta deschisa si fara nimeni langa trecere | "se inchide indata" si "singur la poarta A" |
| un erou de pe trecere apasa placa | "un erou de pe trecere nu apasa placa" |
| `all` ca `any` | "o singura intrare nu deschide" si "singur la poarta B" |
| `allWithin` fara fereastra | "la 5 s nu deschide" |
| `seq` fara ordine | "ordinea gresita nu deschide" |
| fara "Ușor" | "timpul de stat deschis e de 1.6 ori" |
| fara G1 | "nu se inchide sub un erou" |
| `plateGap` 250 | "placile stau la cel putin 700" si "singur la poarta A" |

Fara `closeGates` testul trece: prima rulare a lui `updateMechs` inchide oricum celulele. `closeGates` ramane, pentru intrari si timpi.

Primul jucator porneste pe "Ușor" (`CONFIG.defaultDifficulty`), deci testul pune intai ambii pe "Normal". E in `toate.sh`, dupa `inel.js`.

## Update 26 noiembrie 2026: partea a treia din `tests/mecanisme.js` (T7.2)

Partea a treia pune o definitie de proba cu o banda `plates2` si `cage: true`. Verifica:

| Verificare | Ce dovedeste |
|---|---|
| placa turcoaz nu o apasa Killer | `who` 0 |
| placa turcoaz o apasa Boon | `who` 0 apasa |
| placa se scufunda cand e calcata, si se ridica cand e lasata | `sink` |
| cusca: un singur erou nu o deschide, o clatina | fereastra si clatinarea |
| aceeasi lovitura, de 10 ori, se numara o singura data | `seen` |
| al doilea erou dupa 2 s nu deschide | fereastra de 1.5 s |
| amandoi in 1.5 s deschid cusca, steluta e stransa | `cageOpen` |
| sunetele `plate`, `plateOff`, `cage` exista | `fx2` |

Capturile sunt in `tests/capturi-placi-cusca.js` (se ruleaza din `tests/out/`): `p2_placa_libera`, `p2_placa_apasata`, `p2_cusca_inchisa`, `p2_cusca_clatinata`, `p2_cusca_deschisa`. Nu intra in `toate.sh`; se privesc cu ochiul.

`tests/stil-grafic.js` are acum si `drawPlate`, `drawCage`, `drawMechs` in lista de functii fara gradienti.

## Update 26 noiembrie 2026: partea a patra din `tests/mecanisme.js` (T7.3)

Fiecare regula G1 - G10 si `mechSteps` sunt verificate separat, pe definitia de proba cu `plates1`, `plates2` si cusca. Pentru G7 si G8 testul pune `autoOpen` 6 s si `hintAfter` 2 s, apoi le pune la loc.

Fiecare regula a fost stricata o data, pe o copie a proiectului, si testul a picat la verificarea ei:

| Regula | Ce s-a stricat | Verificarea care pica |
|---|---|---|
| G1 | `stepGateOpen` nu mai tine poarta deschisa sub un erou | "G1: poarta any nu se inchide sub un erou" |
| G2 | poarta nu mai devine `fixed` | "G2: amandoi dincolo -> fixed" |
| G3 | un erou jos nu mai deschide portile | "G3: un erou jos -> toate portile deschise" |
| G4 | `dropHero` uita partea de unde l-a luat | "G4: pasarea il lasa pe partea de unde l-a luat" |
| G5 | `collide` lasa eroul sa intre in celulele 2 | "G5: vantul si loviturile nu il imping in banda" |
| G6 | `inputVirtual` intoarce mereu fals | "G6: singur, poarta any e deschisa" |
| G6 (cusca) | cusca cere doi si cand joaca unul | "G6: singur, cusca la o lovitura" |
| G7 | poarta nu se mai deschide singura | "G7: dupa autoOpen se deschide singura" |
| G7 (500) | timpul curge si departe de poarta | "G7: departe de poarta nu se numara" |
| G8 | `gateHinting` intoarce mereu fals | "G8: dupa hintAfter iconite si sageata" |
| G8 (oprita) | `mechGuide` nu mai spune ca sunt indicii | "G8: sageata si cu sageata oprita" |
| G9 | portile se schimba in lupta | "G9: in lupta portile nu se schimba" |
| G10 | `closeGates` nu mai pune cusca la loc | "G10: closeGates pune totul la zero (si cusca)" |
| `mechSteps` | la "oricine" nimeni nu mai sta pe placa | "mechSteps: la poarta A unul sta pe placa" |

La G10 nivelul se construieste din nou la fiecare reincepere, deci totul porneste oricum de la zero. `closeGates` e a doua plasa; testul o cheama direct, altfel stricarea ei nu s-ar vedea.

Scriptul care face asta (copiaza proiectul, strica, construieste, ruleaza testul, patru odata) nu e in depozit; ia cam 15 minute.

Captura indiciilor G8: `p2_g8_indicii.png`, din `tests/capturi-placi-cusca.js`. `tests/hud-acoperire.js` cu `STRICT=1`: 0%.

## Update 26 noiembrie 2026: nivelul 7 in teste (T7.4)

- `numara-elemente.js` numara toate capitolele (`chapters()`), deci si nivelul 7 (cam 1900 de obiecte).
- `stil-grafic.js` face capturile pe toate capitolele (si nivelul 7) si mai are o verificare: nivelul 7 e diorama si are sub 0.1% pixeli gri sau negri in patru locuri (inceput, poarta A, poarta B, langa cuib).
- `tests/capturi-nivel7.js` (din `tests/out/`): `p2_canyon_inceput`, `p2_canyon_poarta_a`, `p2_canyon_poarta_b`, `p2_canyon_balansoar`, `p2_canyon_cusca`, `p2_canyon_george`. Se privesc cu ochiul.
- `nivel7-traversare.js` (in `toate.sh`): cei doi eroi merg cu controalele, dupa `mechSteps`, pe drumul cel mai scurt prin grila (ocolind copacii si stancile), prin ambele porti pana la cuib. Fara inamici, pasari si George. Trece in cam 12 s de joc, fara deschiderea automata a portilor.
- `capitole.js`: cu Partea a doua, capitolele stau pe doua randuri (6 + lupta mare, apoi nivelul 7), iar dupa final "Continuă" duce la nivelul 7.
- Botii care joaca nivelul 7 intreg (cu inamici, cota si George) vin in T7.5.

## Update 27 noiembrie 2026: T7.5, nivelul 7 jucat de boti

| Test | Ce face pe nivelul 7 | Rezultat |
|---|---|---|
| `nivele-bot-mers.js` | Un bot singur, prin toate nivelurile (1 - 6 si 7); la o banda merge la locul lui din `mechSteps`. Apoi doi boti, fiecare cu controllerul lui, pe nivelul 7, pe Ușor/Normal si Normal/Normal. Masoara cel mai lung timp fara progres. `CAPITOL=7` ruleaza doar nivelul 7. | Singur: 80 - 92 s, blocaj 11 - 14 s. In doi: 160 - 187 s, blocaj 13 - 18 s. Portile deschise de copii, niciodata singure. Dupa "Încă o dată!" botii joaca mai departe (cel mult doua reinceperi); s-a intamplat o data din sase rulari. |
| `mecanisme.js`, partea finala | Nivelul 7 adevarat: fiecare poarta inchisa la inceput; un singur erou nu trece; cu amandoi se trece; un singur jucator (G6); deschiderea singura (G7); George si inamicii lui pe partea eroilor; lupta de la jumatate nu aterizeaza in cuib. | trece |
| `mini-lupte-bot.js` | Implicit si nivelul 7 (capitolul 7): 12 lupte. | 12 din 12 castigate |
| `joc-complet-bot.js` | Nivelurile 1 - 7, lupta mare (ultimul capitol), finalul, ecranul de start. | trece |
| `inel.js` | Toate verificarile inelului si pe nivelul 7. | trece |
| `performanta.js` | Nivelul 7 fata de nivelul 6 cu tot stilul nou, 5 runde alternate. | -3% (limita +20%) |
| `capturi-ecran.js` | `p2_canyon_inceput`, `p2_canyon_poarta_a`, `p2_canyon_poarta_b`, `p2_canyon_lupta`, `p2_canyon_cusca`. | privite |

Stricata o data, regula noua prinsa: George pus din nou fara `side` (ca inainte) face sa pice "George (nest) si inamicii aruncati sunt pe partea eroilor" (la cuib George ar fi aterizat langa cuib, dincolo de doua prapastii; la jumatate a cazut, din intamplare, pe aceeasi parte).

Din 27 noiembrie 2026 lupta mare e ultimul capitol, deci nivelul 7 e capitolul 6. Testele nu mai scriu numere de capitol: `chIdx('level', 6)` (nivelul 7) si `chIdx('boss')` (lupta mare), din `tests/common.js`. `capitole.js` verifica si o salvare din ordinea veche (7e): rezultatul Arenei trece la sfarsit, "Continuă" duce la nivelul 7.

Tot pe 27 noiembrie 2026:

- `stil-grafic.js` verifica planul din fata pe capitolele 0 - 6, adica acum pe nivelurile 1 - 7 (inainte capitolul 6 era Arena). Asa s-au gasit pixelii gri ai planului din fata pe nivelul 7 (`05-pictura.md`).
- `puteri-doi.js`, verificarea 6, numara doar vibratiile manusilor (`spinBeat`: 0.7, 0.9, 110 ms). Inainte numara orice vibratie pe controllerul lui Killer si, din cand in cand, una venea de la un cristal sau o lovitura (4 in loc de 3).

## Update 28 noiembrie 2026: `tests/limba.js` (T13)

13 verificari: clipurile decodate, toate momentele au replica la ambii eroi, texte in romana si engleza, durata si varful, vocile se deosebesc, cuvantul iese in difuzorul eroului lui, balonul si dictionarul, setarea "Text la cuvinte", fredonat si rasuflat, salvarea cuvintelor. Pauza dintre cuvinte merge pe ceasul real, deci testul asteapta cateva secunde reale (`setTimeout`) inainte sa astepte un cuvant. Intra in `toate.sh`.


## Update 27 noiembrie 2026: T8, nivelurile 8 si 9

| Test | Ce face | Rezultat |
|---|---|---|
| `nivele-bot-mers.js` | Un bot singur prin nivelurile 1 - 9. Apoi doi boti pe nivelurile 7, 8 si 9, Ușor/Normal si Normal/Normal. La nivelul 9 botii folosesc `mechSteps`: unul urca pe pluta, celalalt invarte manivela. `CAPITOL=8` porneste doar nivelul 9. `DIFF=normal/normal` o singura dificultate. `DBG=1` (sau 2, 3, 4) pune in iesire jurnalul pozitiilor, al portilor si al plutelor. | 10 din 10 cu Normal/Normal |
| `mecanisme.js`, partea T8 | Nivelul 8: inchis la inceput, tinta singura, tinta tarziu, doua tinte, ordinea gresita si buna, un singur jucator (G6), G7, G3, George pe partea eroilor. Nivelul 9: inchis la inceput, urcat pe pluta, pluta sta fara manivela, cine e pe pluta nu invarte, trecerea, un singur jucator, curentul, G11, G7, G3, George. | trece |
| `capturi-ecran.js` | `p2_works_*` (inceput, poarta A cu o tinta, deschisa, poarta B, deschisa) si `p2_lake_*` (inceput, pluta, pluta la mijloc, curentul). | privite |

Ce au gasit botii in nivelul 9 (nu in joc, in teste):
- Un bot ramas in cercul de pietre din jurul unui robot adormit. Botul are acum plasa lui (merge la intamplare dupa 8 s fara progres spre tinta, si lasa un inamic pe care mingile nu il ajung).
- `balanseaza()` care muta un erou in apa (vezi `16-decizii.md`).
- Ambele au fost greseli ale botului. Singura greseala a jocului a fost G11.

Un test nou cu o lovitura de tinta foloseste `targetHit(inp, inp.who)`, nu `inp.raw` (`raw` nu are efect la tinte). O lovitura de manivela: `crankSwing(h, id)` cu un `id` nou.

- `tests/george-voci.js` (8 decembrie 2026): fiecare nivel are doua dialoguri cu voce (la jumatate si la cuib), in romana si engleza, intai Boon, apoi Killer; toate replicile sunt diferite; textele din `STR` sunt cele din `tools/voci/george.py`; pe nivelul 1 dialogul se spune in ordine, cu balonul deasupra celui care vorbeste, fiecare din difuzorul lui, fara alt cuvant intre timp, si se termina; la cuib vine dialogul de cuib, pe nivelul 10 cel al nivelului 10. E un test de sunet: se ruleaza singur (nu e in `toate.sh`).
- `tests/intro-voci.js` (28 noiembrie 2026): fiecare capitol are dialog in romana si engleza, cu un clip pe replica si acelasi erou; amandoi vorbesc; pe cartonas replicile se spun pe rand, fiecare in difuzorul eroului ei; ✕ le opreste. E un test de sunet: se ruleaza singur.

## Update 28 noiembrie 2026: T9, nivelul 10

| Test | Ce face | Rezultat |
|---|---|---|
| `mecanisme.js`, partea T9 | Nivelul 10: retetele si cele trei cristale, usile inchise la inceput, luatul Cristalului-Soare si puterile oprite, cristalul scapat la lovitura, cristalul prietenului, usa A doar cu mana pe piedestal, cel care tine nu trece singur, unul tine si celalalt trece, usa B cu unul si cu doua cristale, un singur jucator (G6), G3, G7, cristalele inapoi la reincepere, ciuperca aprinsa si stinsa, umbrele si lumina, cristalele cantatoare si steaua. | trece |
| `nivele-bot-mers.js` | Nivelul 10, singur si in doi (Ușor/Normal, Normal/Normal). `CAPITOL=9` porneste doar nivelul 10. | trece: singur 79 s, in doi 127 s si 125 s, cel mai lung blocaj 10 s |
| `capturi-ecran.js` | `p2_cave_*` (inceput, Cristalul-Soare cu ciuperci aprinse, usa A, cristalele cantatoare, usa B). | privite |
| `intro-voci.js` | Numara capitolele din joc (acum 11). Un capitol fara voci inregistrate inca (`cave`) e scris ca NOTA si cartonasul lui e citit de vocea sistemului. | trece |

Un test care pune o umbra langa un erou trebuie sa o puna pe o celula libera, de aceeasi parte a zidurilor (altfel ramane prinsa in zid).

## Update 1 decembrie 2026: `tests/animale.js`

Lola si Câine: bradul si cele doua cadouri pe nivelul 1 (pe pamant liber), o putere deschide un cadou, o minge aruncata il deschide pe celalalt, salvarea `g2.pets`, animalele merg dupa eroul lor, Lola arunca un pui si Câine face pipi pe monstrii treji, monstrii care dorm sunt lasati in pace, pe nivelul urmator vin cu eroii, fara cadouri deschise nu vin, un singur jucator le are pe amandoua. Intra in `tests/toate.sh`.

## Update 1 decembrie 2026: `tests/lume-3d.js`

Lumea 3D, pasul 1 (`docs/29-plan-3d.md`): Three.js e in fisier, codul jocului ramane `'use strict'` intr-un script separat, lumea 3D porneste cu pamant si doua pete, canvasul 3D e sub cel 2D, petele merg dupa eroi, un punct de pe pamant cade pe ecran la cel mult 2 unitati de unde cade in 2D, sub erou e culoarea lui (citita din WebGL), canvasul 2D e transparent peste lume, fara hartie, cate o pata pentru fiecare monstru viu, canvasul 3D se ascunde fara "Lume 3D" si pe alte ecrane, nivelurile 7, 9 (lat de 4800) si 10 se fac in 3D, randul din Setari, salvarea, textul in ambele limbi. Intra in `tests/toate.sh`.

Bugetul de timp: fiecare cadru asteapta sa fie chiar desenat (`readPixels`, `getImageData`). Aici WebGL e desenat de procesor (SwiftShader), pixel cu pixel: un cadru 3D are cam 35 ms, unul 2D cam 19 ms. Pe Mac il deseneaza placa video. De aceea testul cere doar ca un cadru 3D sa fie sub dublul celui 2D. Masurarea adevarata se face pe Mac, dupa pasul 2.

## Update 1 decembrie 2026: `tests/lume-3d.js`, pasul 2

Testul verifica acum nivelul 1 in 2.5D: pamantul e pictat fara copaci (`L.ground3d`), copacii, pietrele si tufisurile stau in picioare (toti cei din `L.stand3d`), un punct de pe pamant cade unde cade in 2D, culoarea corpului fiecarui erou e aceeasi in 2D si in 3D (ce se vede pe ecran, cu ambele canvasuri), un erou in spatele unui copac il face sa se estompeze si arata ca in 2D, umbrele reale fac pamantul de langa un copac mai inchis (cu cel putin 6%), un ou e pictat pe stratul de jos, marginea imaginilor pictate ramane goala cat timp eroii merg, lovesc, arunca si deschid cadourile (nimic taiat), nivelurile 2, 7, 9 si 10 raman 2D.

Timpul: munca jocului pe un cadru 3D (`View3D.paintMs`) trebuie sa fie sub dublul cadrului 2D (+3 ms). Timpul cu tot cu pixeli e doar afisat: aici WebGL e desenat de procesor.

In test, baloanele cu cuvinte sunt oprite si eroii nu mai clipesc (`inv = 0`): altfel culorile comparate sunt ale balonului sau ale clipitului.

## Update 1 decembrie 2026: `tests/animale.js`, miscarea reala

Noua verificari noi: toate foile de cadre exista, au loc pentru cadrele din `CONFIG.pets.anim`, niciun cadru nu e gol, taiat la marginea celulei sau in aer; cand stau, cadrele de respirat merg mai departe; cand eroii merg, amandoua merg tot drumul (fara opriri: cel mult doua schimbari de miscare); un ciclu al picioarelor la fiecare `stride` mers; cand eroii fug, fug si ele si raman aproape; `petSay` canta sunetul inregistrat si arata miscarea cu gura deschisa, apoi animalul respira din nou; din cand in cand latra singur; fara stilul Krea jocul merge mai departe. Testul asteapta 1,5 secunde reale ca sunetele sa fie decodate.

## Update 2 decembrie 2026: `tests/camera-fixa.js`

Camera fixa (`CONFIG.camera`): zoom-ul e 1.15 si nu scade niciodata cat eroii merg; un erou se opreste la marginea ecranului (stanga - dreapta, mergand si fugind, si sus - jos); amandoi eroii sunt mereu pe ecran, sub banda de sus; prietenul care nu se misca e dus dupa cel care impinge la margine, dar nu de pe o placa; cele doua placi ale fiecarei porti de pe nivelul 7 incap pe ecran; lesa nu pune pe nimeni in zid; singur, camera fixa merge dupa el, fara lesa; cu `leash: false` se intoarce camera veche. Intra in `tests/toate.sh`.

`tests/mecanisme.js` citeste acum distanta placilor din `CONFIG.mech.plateGap` (masurata pe drum; in linie dreapta poate fi putin mai mica) in loc de 700.

## Update 2 decembrie 2026: ajutorul de oriunde si apasarea impreuna

- `zece-secunde.js`: vibratiile la lovitura, numaratoarea de 10 secunde, ajutorul de la 700 cu minge (`look` ball), la 10 s nimic nu reincepe (`together`), amandoi loviti (`together` imediat), pauza, un singur jucator, capturile `z_numaratoare.png` si `z_apasati-impreuna.png`. Nivelul e linistit (inamicii nu lovesc prietenul in timpul numaratorii).
- `salvare-prieten.js`: ajutorul de la 800 (Killer, minge) si de la 700 (Boon, os), ajungerea lor, o singura apasare nu ajunge, apasarea dupa mai mult de 1.2 s nu conteaza, doua apasari la o jumatate de secunda ridica amandoi, amandoi loviti apasa impreuna de la inceput, paznicul din lupta.
- Botii (`joc-complet-bot.js`, `nivele-bot-mers.js`, `mini-lupte-bot.js`): ○ de oriunde, fara mers spre prieten; cand ambii sunt jos, ambii apasa in acelasi cadru (altfel nivelul s-ar bloca).

## Update 2 decembrie 2026: puii Lolei

- `animale.js`: cele zece imagini ale puilor exista; puiul pleaca ghem (`open` 0), langa monstru e intins (`open` 1), dupa lovitura e iar ghem si se intoarce. Capturile `animale_pui_ghem.png`, `animale_pui_deschide.png`, `animale_pui_salt.png`.

## Update 2 decembrie 2026: paza animalelor

- `animale.js`: un monstru adormit langa erou e omorat (inainte: lasat in pace). Testul nou de paza, pe primul nivel cu conuri si pasari: un monstru treaz cu 5 inimi, unul adormit, un melc, un con si o pasare, toate in cerc, mor in mai putin de 5 s; un monstru la 950 e lasat in pace; diamantele raman pe jos (`P.found` neschimbat). Din 3 decembrie 2026 (I3) locurile sunt parti din `CONFIG.pets.guard` (325): monstrii din cerc stau la 0.46 - 0.8 din raza, iar cel lasat in pace la 1.6 x 325 = 520, adica in cercul vechi de 650. Puiul Lolei e aruncat la un monstru aflat la 260, nu la 420. Scenele de mers si cea cu puiul opresc si conurile si pasarile, ca animalele sa nu plece dupa ele.

## Update 2 decembrie 2026: clic direct pe "Capitole"

- `capitole.js`, pasul 10: cu niciun erou activat (`Input.slots[k].joined = false`), un clic cu mouse-ul pe pozitia butonului "Capitole" deschide lista imediat (`Game.state === 'chapters'`), fara sa activeze vreun erou.

## Update 2 decembrie 2026: `difuzor-controller.js`

Difuzoare false (`--use-fake-device-for-media-stream`), cu o "zavorare" care imita Chrome fara voie la microfon (fara nume). Verifica: nicio intrebare cand numele se vad; mesajul cu ce a gasit si cablul USB; un controller bagat in timpul Setarilor, ales singur, fara intrebare; scos (sunetele in calculator) si bagat din nou (sunetele inapoi); fara voie, mesajul de dinainte de intrebare si o singura intrebare; alegatorul de difuzoare (`selectAudioOutput`, imitat) folosit in locul microfonului. E in `tests/toate.sh`.

## Update 2 decembrie 2026: `difuzor-controller.js`, partea a sasea (WebHID)

Cu un `navigator.hid` fals (un DualShock 4 al doilea model, pe cablu sau pe Bluetooth): randul nou din pagina controllerului; fereastra cere doar controllere Sony; raportul 0x05 are 31 de octeti cu 0x80, 0x4F, 0x85 si nimic altceva; raportul 0xE0 e `00 03`, dupa 0x05; comanda pleaca singura la `connect` si la pornire; pe Bluetooth nu pleaca nimic; fara clic sau tasta, mesajul cere mouse sau Enter.

## Update 2 decembrie 2026: `difuzor-controller.js`, partea a saptea

Imita Chrome pe o pagina deschisa din fisier: numele si id-urile difuzoarelor se vad doar cat un flux de microfon e deschis. Verifica: fara flux nu se vede nimic; jocul gaseste si alege controllerul; `setSinkId` e chemat cat fluxul e deschis; fluxul se inchide singur dupa `hold` secunde, iar controllerul ramane difuzorul eroului. Codul de dinainte pica exact cu mesajul vazut pe Mac ("Chrome nu a găsit alt difuzor").

## Update 3 decembrie 2026: animalele chemate cu L2 (I10)

- `animale-l2.js` (nou, in `toate.sh`): pe nivelul 1 L2 nu face nimic; pe nivelul 2 nu sunt animale la inceput, nici cu `g2.pets`; cu 9 cristale nimic (numarul tremura); cu 12 vine Lola si raman 2; a doua apasare nu plateste nimic; Killer il cheama pe Câine; dupa 30 de secunde pleaca amandoi si pot fi chemati din nou; cartonasul de sus cu L2; George nu vine cu 6 cristale ramase din 16 (10 date pe Lola) si vine cand echipa are iar 15. Din 3 decembrie 2026 (pretul 2) testul merge cu orice pret: echipa are 14 + pret, plateste pretul, George nu vine la 14, vine la 15. Captura: `animale_l2_banda.png`.
- `animale.js`: "pe nivelul 2 nu vin singure: se cheama cu L2"; proba de paza isi cheama animalele cu `buyPet`.
- `control-nou.js`: L2 (butonul 6) si tasta T dau cate un `pP`; pagina "Alege tastele" are 12 randuri si incape.

## Update 3 decembrie 2026: fiecare erou doar in controllerul lui (I7)

`difuzor-controller.js`, partea a opta: doua iesiri false cu acelasi nume ("Wireless Controller (054c:09cc)"). Fiecare erou primeste alt controller; in lista al doilea e "(2)"; pasii, vocea, sunetele animalelor si "nu" merg in controllerul eroului lor, mecanismele in calculator (`Snd.route`); Boon la tastatura se aude din calculator, Killer tot din controllerul lui; dupa pornire fiecare isi regaseste controllerul (dupa id), si dintr-o salvare veche (doar nume); Boon alege controllerul lui Killer si fac schimb; cu un singur controller, Killer nu-l ia pe al lui Boon si ecranul spune al cui e.

## Update 3 decembrie 2026: pipi-ul lui Câine si focul (I6)

- `animale-pipi.js` (nou, in `toate.sh`), 17 verificari: se opreste departe, cu spatele la monstru; banda `anim_dog_pee` si cadrele urca; jetul pleaca dupa ce piciorul e sus si ajunge la monstru, de sub piciorul ridicat; stropi si balta; pipi-ul tine peste 3 s; primul pipi doar uda; al doilea aprinde; monstrul care arde nu e tinta, nu loveste, nu se misca; arde, dispare, lasa diamante; pasarea tot dintr-o saritura; 15 culori de foc diferite (robot, melc, Micul George, cei zece ai copiilor, con), toate hex; flacarile colorate intr-o panza a lor. Captura: `foc_feluri.png`.
- `animale.js`: proba de paza nu lasa eroii sa ia diamante (doar animalele lucreaza); proba latratului porneste cu Câine langa erou (un pipi tine acum cateva secunde).
- `stil-grafic.js`: functiile noi de desen sunt in lista fara gradienti.
- Pentru un film din test: `window.requestAnimationFrame = () => 0` dupa pregatire, altfel bucla jocului merge si ea, in timp real, intre capturi, si filmul iese prea repede.

## Update 3 decembrie 2026: partul Lolei si cenusa (I5)

- `animale-part.js` (nou, in `toate.sh`), 18 verificari: Lola se opreste langa monstru cu spatele la el si monstrul sta pe loc; ridica coada inainte sa iasa norul; norul iese de sub coada si zboara la monstru; amandoi monstrii din nor se fac cenusa, cel de departe nu; slow motion si camera mai aproape; in slow motion timpul jocului merge sub jumatate; se sfarama si lasa diamantele; slow motion-ul se termina; partul tine peste 1.5 s; Lola se intoarce la Boon; un erou din nor nu pateste nimic; al doilea part prea curand face cenusa fara alt slow motion; o pasare se face cenusa in zbor; cenusa e alta la fiecare din cele 14 feluri de monstri, niciuna gri; fiecare statuie are graunte; sunetele `fart` si `ash` merg unde merg ale lui Boon. Capturi: `part_1_coada.png`, `part_2_nor.png`, `part_3_statuie.png`, `part_4_crapa.png`, `part_5_sfarama.png`, `part_6_gramada.png`, `cenusa_feluri.png`.
- `animale.js`: proba cu puii a fost scoasa; "Lola trage un part"; slow motion-ul e oprit (testul numara cadre); proba de paza are 10 s in loc de 5, iar monstrul adormit 7 s.
- `stil-grafic.js`: `drawFartCloud`, `fartPuff`, `drawAsh` sunt in lista fara gradienti.

## Update 4 decembrie 2026: fetele si corpurile (I13)

- `fete.js` (nou, in `toate.sh`), 13 verificari: foile de fete Krea; clipeste de cateva ori in 8 secunde, cate o clipa; Killer se uita incotro merge (stanga, dreapta, sus, jos); Boon sus si jos; pe loc, Killer se uita la monstrul treaz de langa el; gura se misca dupa voce (inchisa, pe jumatate, larg; `talkLevel` in loc de sunet); expresiile (cazut: trist, ametit, atac: furios, diamant: fericit, apoi trece); lovit: speriat; George in lupta (lovit, rade cand loveste un erou); respira (crestetul urca si coboara). Din mersul filmat: in mers picioarele se misca (cadre diferite) si talpile raman pe pamant; pasii merg dupa drumul facut, nu mai repede de `walkMaxHz`. Capturi: `fete_toate.png` (toate fetele celor trei), `fete_eroi.png`.
- `stil-grafic.js`: `drawLiving`, `faceCanvas`, `drawWalkFrame` in lista fara gradienti.
- `performanta.js`: cadrul nivelului 6 e cu 12% peste cel vechi (limita 20%).

## Update 4 decembrie 2026: pestera vie (nivelul 10)

- `iarna.js` (nou, in `toate.sh`, 5 decembrie 2026): nivelul 1 e iarna (culorile si imaginile `l1w_*`), celelalte nu; 4 balti inghetate departe de start, cuib si brad; pe balta eroul alunecă de cateva ori mai departe decat pe zapada si nu cade; bulgarii lui George: unul ratat lasa gheata noua, unul care nimereste un erou nu, in cuib nu; pe gheata noua eroul cade 1.1 s (0.75 pe Usor), se ridica singur, nu pierde diamante, e ferit dupa; un erou cazut nu alunecă; gheata se topeste (20 s, 12 pe Usor); 3 patinatori si 3 schiori cu imaginile si cele 8 filme Krea (si sania melcului); melcii vin pe sanie; monstrii nu stau pe loc (fiecare alunecă cel putin 40 de unitati in fiecare secunda, cu pasi diferiti, niciunul nu doarme); Lola si Caine nu iau un monstru care misuna sau care abia a pornit dupa erou, dar iau unul care urmareste de 2.5 s sau unul cazut; George arunca cel putin 12 bulgari in 15 s si face gheata, in lupta de la jumatate si in cea de la cuib; patinatorul care intra in copac cade; schiorul merge in zigzag; un melc cade pe gheata noua; urmele; ninsoarea; fara erori in 2D si 3D. Capturi: `iarna.png`, `iarna_3d.png`, `iarna_cazatura.jpg`. `mecanisme.js`, `animale.js` si `camera-fixa.js` isi incearca regulile pe nivelul 1 ca pe un teren de proba: ele opresc iarna (`CONFIG.winter.on = false`), pentru ca monstrii de iarna nu dorm, animalele apara altfel si gheata muta eroii. `limba.js` pune monstrii nivelului 1 `dead` inainte de testul 7.
- `pestera.js` (nou, in `toate.sh`), 12 verificari: nivelul 10 e pestera; foile Krea (cristale, ciuperca, Cristalul-Soare) cu numarul de cadre bun; lumina medie a ecranului peste 70 in trei locuri (era 36); cel putin 6 cristale cu film, de ambele feluri; un cristal arata altfel la alt moment, cu acelasi contur; valul de lumina (cristalele de la capete nu stralucesc deodata); un cristal aprins lumineaza in jur, stins nu; ciuperca stinsa sta, aprinsa respira; Cristalul-Soare are film; luminile cristalelor nu schimba umbrele (`darkLights`); razele doar in pestera; portile de piatra. Capturi: `pestera.png`, `pestera_cristal.png`.
- `stil-grafic.js`: `drawLiveArt`, `drawCaveLive`, `caveLiveLights`, `drawCaveRays`, `drawStoneDoor` in lista fara gradienti.

## Update 8 decembrie 2026: `difuzor-controller.js`, partea a noua

- 9a: iesirea Mac-ului ("Default") se numeste ca un controller: muzica e mutata pe "MacBook Pro Speakers" (`Snd.mainOut`, `sinkId` al contextului principal).
- 9b: iesirea Mac-ului revine pe boxe: contextul principal merge iar dupa Mac (`sinkId` gol).
- 9c - 9d: doua controllere cu acelasi nume, nimic ales inainte: o singura cautare da fiecarui erou controllerul lui, iar ecranul spune unde se aude muzica si fiecare erou.
- 9e: WebHID fals cu un controller ales si doua vazute de Chrome: ecranul cere si al doilea (`spk.hidMore`).

## Update 11 decembrie 2026: `animale-iarna.js`

Nivelul 1, cu iarna. Eroii merg incet pe drum un minut, invincibili si fara sa loveasca. Testul numara cati monstri bat Lola si Caine si cat de repede pornesc dupa un monstru care vine la 300 de erou. Cere cel putin 4 pe minut si pornire sub 1.5 s. Masurat: 8 pe minut, 0.6 s (inainte: 2 atacuri pe minut). Este in `toate.sh`. In `iarna.js`, verificarea animalelor urmeaza regulile noi (`startCalm`, `roamNear`, `grace`).

## Update 11 decembrie 2026: `puteri-apasari.js`

Sapte verificari: □ cat Killer incarca ✕ (mingile pleaca, manusile se invart); ✕ cat Boon incarca □; □ in timpul invartirii lui Boon (oasele pleaca dupa ea); ✕ in pauza de dupa invartire (porneste cand se poate); ✕ tinut 6 s (Killer arunca de cel putin doua ori); o apasare cu mingile plecate le cheama inapoi (ca inainte); o apasare din timpul unei ametelii de 2.5 s nu porneste puterea dupa ea. Pe codul vechi, cinci pica. Este in `toate.sh`. In `puteri-doi.js`, 7b urmeaza regula noua.

## Update 21 decembrie 2026: `hot.js`

Hotul de cadouri si sacalul (`src/0795-thief.js`). Verifica: pe nivelul 1 cadouri, hotul, fara sacal, textele spun cadouri; hotul fura un cadou lasat pe jos; trei lovituri golesc sacul pe rand (6, 4, 2, 0); fuge, dispare si se intoarce; nu raneste pe nimeni in 8 s langa Killer; pe nivelul 3 cristale si fara hot; pe nivelul 2 si sacalul; sacalul aduce un cadou hotului; o lovitura il face sa-l scape; Lola si Caine il vad si il prind, pipi-ul si norul nu-l ard; desenul merge in toate starile; fara imagini nu exista hot. Este in `toate.sh`.

`iarna.js`: verificarea animalelor pune ceilalti monstri deoparte (un patinator mai aproape facea testul la intamplare).

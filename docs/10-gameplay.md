# 10. Gameplay (`src/07-play.js`)

> **Din 18 noiembrie 2026 exista un singur joc: "Cea mai grea luptă".** "Bubu și Leo" a fost scos (vezi `16-decizii.md`, "Un singur joc"). Orice schimbare se face doar in "Cea mai grea luptă". Ce scrie mai jos despre primul joc, despre alegerea jocului sau despre "ambele jocuri" este istoric.

Aici sunt regulile: cum merg eroii, ce fac puterile, cum se iau ouale, cum se misca inamicii, vantul, fluturele si boss-ul.

## `Game`

| Camp | Ce este |
|---|---|
| `state` | Ecranul curent (vezi `02-arhitectura.md`). |
| `t` | Timpul total de la pornire. Folosit pentru animatiile ecranelor. |
| `levelIdx` | Nivelul curent. 0 pana la 5, iar 6 este boss-ul. |
| `team` | `{ eggs, stars }`: scorul echipei pe tot jocul. |
| `results` | Pentru fiecare nivel terminat: `{ eggs, stars, med }`. |
| `diff` | Dificultatea fiecarui erou: `'easy'`, `'normal'` sau `'hard'`. |
| `paused` | Meniul de pauza e deschis. |

Functii ajutatoare:

- `D(k)`: setarile de dificultate ale eroului `k` (din `CONFIG.difficulty`).
- `rank(k)`: 0 pentru Ușor, 1 pentru Normal, 2 pentru Greu. Folosit pentru tabele de forma `[usor, normal, greu][rank(k)]`.

## Pornirea unui nivel

`buildLevel(idx)` incearca pana la 80 de samante (`1000 + idx * 97 + a * 13`). Prima care trece verificarea e pictata si intoarsa. Daca toate esueaza (nu s-a intamplat in teste), apare eroarea "Nivelul nu a putut fi construit". Dupa ultimul nivel intoarce arena boss-ului.

`startPlay(L)` creeaza `P`, starea nivelului:

| Camp din `P` | Ce este |
|---|---|
| `L` | Nivelul generat. |
| `heroes` | Cei doi eroi (vezi mai jos). |
| `ball` | Mingea lui Leo: `state` este `held`, `fly` sau `return`. |
| `eggs` | Ouale de pe harta acum. |
| `stars` | Stelele nivelului. |
| `parts`, `rings` | Particule si cercurile tropaitului. |
| `wave`, `waveNeed`, `waveGot`, `nextWaveT` | Valul curent, cate oua are, cate s-au luat, cand vine urmatorul. |
| `duel` | Mini-lupta (vezi `11-mini-lupte.md`). |
| `nestOpen`, `nestT`, `nestOpenT` | Cuibul s-a deschis, de cat timp sta cineva langa el, de cand e deschis. |
| `done`, `doneT` | Nivelul e terminat, timpul de sarbatoare. |
| `time`, `sinceEgg` | Timpul in nivel, timpul de la ultimul ou. |
| `levelEggs`, `levelStars`, `hits` | Scorul nivelului si de cate ori au fost loviti eroii (pentru medalii). |
| `combo`, `comboT` | Seria de oua luate repede (nota sunetului urca). |
| `cam` | Camera: `x`, `y`, `zoom`. |
| `shake` | Tremurul ecranului. |
| `wind` | Vantul: `state` (`calm`, `warn`, `blow`), `dir`, `power`. |
| `bfly`, `bflyT` | Fluturele si timpul pana la urmatorul. |
| `crow` | Ciori care trece pe cer la un val nou. |
| `banner` | Bannerul de sus: `kind` si timpul ramas. |
| `boss` | Starea boss-ului (doar la nivelul final). |
| `tut` | Pentru fiecare erou: cat a mers si daca a folosit puterea (pentru iconitele de inceput). |

## Eroul

`makeHero(k, x, y)` face un obiect cu: pozitia, viteza, directia privirii (`face`), directia tintita (`ax`, `ay`), faza pasului (`walk`), timpii de ameteala (`dizzy`), invulnerabilitate (`inv`), viteza de la fluture (`boost`), pauza intre tropaituri (`cd`), saritura (`z`, `stompT`), incarcarea sutului (`charge`, `charging`), `safe` (e in adapost), `tagT` (cat se mai vede numele deasupra).

### `updateHero(h, dt)`, pe scurt

1. Scad toti timpii.
2. Daca nimeni nu joaca eroul (`!joined`), el merge singur dupa prieten, la 85 de unitati in spatele lui. La boss face singur treaba lui: Bubu tropaie langa copac, Leo suteaza cand Ciori e jos. Asa un copil poate juca singur.
3. Calculeaza `safe`: eroul e in cuib daca e mai aproape de centrul cuibului decat `CONFIG.nestSafeRadius` (150). Asta e valabil pe tot nivelul (vezi `CONFIG.nestSafe`). Detaliile sunt in `11-mini-lupte.md`, la "Adapostul".
4. Viteza: `speed` x 0.45 in noroi, x 1.5 cu fluture, x 0.2 ametit, x 0.65 cat incarca sutul, x 0.35 in timpul tropaitului.
5. Accelereaza lin spre directia dorita (12 pe secunda: aproape imediat, dar fara smucituri). Un stick putin inclinat inca da 45% din viteza (`0.45 + 0.55 * m`).
6. Vantul il impinge (nu si cand e in adapost).
7. Coliziuni (`collide`).
8. Pasii: un sunet de fiecare data cand faza pasului trece de un multiplu de PI (adica un picior atinge pamantul). In noroi, un "squelch" la 0.3 s si stropi.
9. Puterea.

### Coliziunile: `collide(L, e, r, isBall)`

Impinge un obiect de raza `r` afara din celulele blocate si din obstacolele rotunde (`L.solids`). Pentru minge, doar peretii (tip 3) si obstacolele (in afara celor `noBall`) conteaza: mingea zboara peste apa si noroi. Intoarce normala ciocnirii, folosita de minge ca sa sara.

## Puterile

### Tropaitul lui Bubu

La ✕ (daca nu e in pauza de 0.7 s si nu e ametit): Bubu sare 0.2 s (`z` pana la 30) si aterizeaza. La aterizare, `doStomp(h)`:

- cerc portocaliu care se largeste pana la `stompRadius` (280), praf, petale, tremur de ecran, vibratie;
- gandacii si conurile din raza sunt ametiti `stunTime` (2.8 s, x 1.3 pe Ușor);
- ouale din `pullRadius` (360) zboara spre Bubu si ajung pana la el;
- copacii din raza se scutura: un copac care sclipeste scoate ouale;
- in mini-lupta: `duelStomp(h)`;
- la boss: langa copac, il scutura. Dupa destule tropaituri (`CONFIG.boss.shakes`), Ciori cade.

### Sutul lui Leo

- Apasare: incepe incarcarea. Un cerc albastru deasupra lui Leo se umple, sageata de tintire creste si trece de la galben la portocaliu.
- Eliberare (sau dupa 1.2 s tinut la maxim): `kickBall(h, putere, ax, ay)`. Sub 0.22 conteaza ca sut scurt.
- **Un sut trimite mai multe mingi, in cerc.** Numarul: `ballsPerKick` (8) la sut scurt, `ballsPerKickMax` (12) la sut incarcat, intre ele in functie de putere. Mingile pleaca la unghiuri egale (`i / n * TAU`), iar prima merge spre directia stick-ului. Puterea merge in toate directiile.
- Fiecare minge are propria viata: `newBall(...)` o face, iar `stepFlyBall(b, dt, h)` o misca si o intoarce. Ea se intoarce la Leo si dispare cand ajunge la el (`m < 40`).
- Viteza intre 760 si 1400 (x `ballSpeed` pe Ușor), sare de pereti si obstacole (pierde 10% la fiecare saritura), incetineste usor, se intoarce singura dupa `ballLife` sau cand e prea lenta. Pe Ușor mingea e mai mare (x `ballSize` 1.3).
- **Cooldown si chemare.** Dupa un sut, `P.ballCool` = 1.2 s (`kickCooldown`). Cat timp mingile zboara si cooldown-ul merge, o apasare ✕ le cheama pe toate inapoi (`recallBalls()`). Dupa cooldown, o apasare trage un sut nou; mingile vechi zboara mai departe. Cand toate sunt acasa, `P.ball.state` devine `held` si Leo poate incarca iar.
- `P.ball` este mingea de acasa (cea care sta la picioarele lui Leo). `P.flock` este lista mingilor din aer.
- Ajutorul la tintire (`aimAssist`) a fost scos, impreuna cu valoarea lui din `difficulty`.
- Ce face fiecare minge in zbor (`stepFlyBall`): impinge gandacii si ii ameteste, sparge conurile, ia ouale si stelele atinse, scutura copacii (un sut peste 0.55 scoate steaua ascunsa), loveste paznicul sau intra in cuibul lui Ciori.
- Un ricoseu pe perete face sunetul `bounce` cel mult o data la 0.33 s, pentru toate mingile la un loc.

Fiecare minge se misca in pasi mici (maximum 11 unitati pe pas) ca sa nu treaca prin pereti la viteza mare.

## Ouale

`makeEgg(x, y, o)`: `state` este `fall` (cade din cer la un val nou), `pop` (sare dintr-un copac, din erou sau din paznic), sau `idle` (pe jos). `req` = oul face parte din val (trebuie luat ca sa vina valul urmator). `wait` = cat timp nu poate fi luat (un ou scapat nu poate fi prins inapoi imediat).

`updateEggs(dt)`: un ou e luat cand un erou neametit e mai aproape decat `pickupRadius`. Dupa `levelDuration`, raza creste x 1.5, ca nivelul sa se termine chiar daca copiii obosesc.

`collectEgg(e, k)`: adauga la scor, sunet (nota urca cu seria), "iu-huu" la a 5-a in serie, particule, vibratie mica. Apoi `checkWave()`.

**Cota (T14.2, 22 noiembrie 2026).** Un ou are campul `goal`: `true` pentru oul din val sau din copac si pentru oul scapat de un erou lovit; `false` pentru oul urias, oul din paznic si bonusul curcubeului. `makeEgg` il pune egal cu `req`, daca nu e dat. In `startPlay`: `P.q` (cota nivelului, `L.q`), `P.cap` (`ceil(CONFIG.quota.cap * q)`), `P.found[k]` (cate oua ale cotei are eroul `k`). Functii: `quotaOn()` (cota e pornita, nivelul are cota si nu e lupta mare), `quotaOk(k)`, `canTake(e, k)` (cu un singur jucator nu exista limita), `quotaState(k)` (`{ found, q, cap, ok }`), `capHint(k, e)`.

- `collectEgg` nu ia un ou `goal` daca eroul e plin (`P.found[k] >= P.cap` cu amandoi in joc): oul ramane pe jos, eroul spune "Plin!" (un balon, cel mult o data la 1.2 s, cu sunetul `no`) si oul face un salt mic. Cand il ia, `P.found[k]++`.
- `updateEggs`: daca primul erou din apropiere e plin, oul se da celuilalt. Tropaitul (`e.pull`) se opreste daca eroul tras e plin. Mingea lui Leo sau Killer ocoleste oul.
- Cand eroul e lovit, scapa un ou al lui (`P.found[k]--`, oul nou are `goal: true`). Daca nu are niciunul, nu scapa nimic si ouale prietenului nu se ating. In lupta mare ramane regula veche (ce s-a adunat in lupta).
- **L1: `giveEgg(k)` (T14.4).** Se cheama din `updateHero` la `gP`, sau tinut apasat la fiecare `CONFIG.quota.giveEvery`. Verificari, in ordine: prietenul joaca; eroul nu e `down`, ametit sau purtat; `P.found[k] >= 1` (altfel sunetul `no`); prietenul are loc sub `cap`, numarand si ouale in zbor (`flying(to)`; altfel "Plin!" deasupra lui); distanta <= `giveRange` (altfel `h.farT` si balonul "Apropie-te de {0}!"). Daca da: `P.found[k]--` si oul intra in `P.gifts`. `updateGifts(dt)` il duce in arc 0.45 s spre prieten (urmareste prietenul daca el se misca) si la sosire `P.found[to]++`, sunetul `egg`, vibratie, "multumesc". Oul ajunge chiar daca cel care l-a dat e lovit pe drum. Sunetul `give` (doua note de marimba) e in `CHR`, deci merge in difuzorul controllerului.
- **Sfarsitul nivelului (T14.5).** In `updatePlay`: `quotaMet = !quotaOn() || (quotaOk(0) && quotaOk(1))`, iar nivelul se termina doar cu `ready && quotaMet && (amandoi in cuib sau unul singur cand joaca singur)`. Cu un singur jucator `quotaOk` a celuilalt e adevarat (nu joaca). Cat timp amandoi sunt in cuib si cota lipseste, `P.needT` creste (il citeste ajutorul automat, T14.6) si banda de sus arata `quota.need` ("{0} mai are nevoie de {1}!"). Cuibul ramane deschis, ouale de pe jos se pot lua.
- **Ajutorul automat: `updateAutoGive(dt)` (T14.6).** Cat timp amandoi sunt in cuib si cota unuia lipseste, `P.needT` creste. Dupa `CONFIG.quota.autoGive` secunde (120, iar 0 opreste ajutorul) jocul muta singur, din `autoEvery` in `autoEvery` secunde (2), cate un ou de la cel care are **peste** cota lui la cel care lipseste, cu acelasi zbor ca la L1. Bannerul `quota.auto` ("{0} îți trimite un ou."). Nu se ia niciodata din ce are nevoie cel care da, deci nimeni nu pierde cota pe care si-a gasit-o. Niciun copil nu poate rama blocat in fata unui nivel pe care nu-l poate termina (regula 6 din `CLAUDE.md`).
- **Al doilea jucator intra in mijlocul nivelului: `updateJoinQuota()` (C14).** `P.wasJoined` tine minte cine juca. Cand cineva intra, ce are prietenul peste `cap` zboara la el, pana la limita lui. Acelasi lucru se intampla cand un controller se deconecteaza si revine: cota celui plecat se socoteste indeplinita (`quotaOk` cere `isJoined`), `P.found` al lui nu se pierde, iar la revenire surplusul se muta.
- **`sendEgg(from, to, auto)`** e locul prin care trece orice ou mutat intre eroi: scade la unul, il pune in `P.gifts`, sunetul `give`, vibratie. `giveEgg` (L1) si ajutorul automat il folosesc amandoua.
- Fara reincepere dupa cele 10 secunde (din 2 decembrie 2026): `P` nu se mai refac in timpul nivelului, deci `P.found` ramane cat e. Oul uriaș, luptele mari si bonusul curcubeului nu intra in cota si nu s-au schimbat.
- Nu e facut inca: insigna cu numaratoare (T14.7), bannerele "Ai gasit toate" (T14.8).

`checkWave()`: cand nu mai e niciun ou de val si niciun copac care sclipeste:

- daca mai sunt valuri: urmatorul vine dupa 1 s;
- daca a fost ultimul: incepe mini-lupta (`startDuel`);
- dupa mini-lupta: `openNest()`.

## Cand un erou e lovit: `hitHero(h, sx, sy)`

Nu se intampla daca eroul e deja ametit, invulnerabil, in adapost, daca asteapta deja ajutor sau daca nimeni nu il joaca. Altfel:

- daca prietenul lui e jucat de cineva: ramane pe loc (`h.down`) pana e ajutat cu □. Vezi "Ajutorul" la sfarsitul capitolului;
- daca joaca singur: ameteste `dizzyTime` si e invulnerabil inca 1.6 s dupa aceea (clipeste), ca inainte;
- e impins putin in spate;
- "bonk", "au-uu", vibratie, stele deasupra;
- daca eroul are oua din cota lui (`P.found`), scapa unul (in lupta mare: daca echipa are oua adunate acolo). Fara oua proprii nu scapa nimic. Oul sare intr-o celula atinsa la 80 pana la 200 de unitati si poate fi luat dupa 0.9 s.

Nu exista viata, nu exista "Game Over". Cererea a fost clara.

## Inamicii: `updateEnemies(dt)`

### Gandacii

```
sleep ──(un erou treaz trece aproape)──> wake (0.6 s, "!") ──> chase (pana la 5 s)
  ^                                                              │
  └───── return <──(timpul a trecut, eroul e departe sau ametit)──┘
stun (tropait) ──> return       knock (minge) ──> stun 3 s ──> return
```

- Se trezesc la `beetleWakeRadius` x `wakeRadius` al celui mai apropiat erou.
- Urmaresc cel mult 440 de unitati de acasa si renunta daca eroul e la peste 560.
- Dupa ce lovesc pe cineva, se intorc si nu se mai trezesc 3 s.
- `enemyMul(x, y)`: viteza depinde de dificultatea celui mai bland jucator din jur (raza 460).

### Conurile

Se rostogolesc de sus in jos pe culoar. La capat dispar 1.4 s si pornesc din nou de sus, aparand treptat. Un erou atins e lovit si conul se sparge. Tropaitul le opreste 2.8 s. Prima lovitura (tropait sau sut) il opreste, a doua il face sa dispara: vezi "Inamicii mici" la sfarsitul capitolului.

## Vantul

Doar pe nivelurile cu `wind`: `calm` 9 s (variaza), `warn` 1 s (sunet si cateva frunze), `blow` 2.6 s. Puterea urca lin. Impinge eroii (x `wind` din dificultate) si mingea. Pe ecran: frunze care zboara si dungi crem. Morile se invart mai repede.

## Racheta (27 noiembrie 2026)

Cine atinge racheta, ambii eroi primesc `CONFIG.butterflyTime` = 10 secunde de racheta (`h.boost`). Cat tine:

- Eroii merg mai repede (x 1.5) si **nu pot fi loviti** (`hitHero` iese din prima, proiectilele lui George trec prin ei, `duelSpares`).
- **Stralucesc foarte tare**: halou alb-auriu, scantei care se rotesc, lumina mare in harta de lumina (`collectLights`) si o fasie luminoasa peste erou. In ultimele 2 secunde lumina palpaie.
- Un inamic mic atins (robot, melc, con, pasare) moare pe loc si lasa diamantul (`updateRocketTouch`, `rocketKill` prin `hurtSmall`).
- George atins pierde o inimioara (`duelHit`, cel mult una la `CONFIG.rocketGeorgeCd` = 1.2 s).

## Fluturele

Apare la 40 pana la 70 de secunde, pe marginea ecranului, si zboara in jurul eroilor. Cine il atinge da ambilor racheta pentru 10 s (vezi mai jos). Pleaca dupa 18 s daca nu e prins.

La nivelul 5, primul fluture zboara spre cascada si sta acolo pana la 40 s. Este un indiciu pentru pestera, fara cuvinte.

## Cuibul si finalul nivelului

Dupa mini-lupta, cuibul se deschide: banner "La cuib!", lumina aurie. Nivelul se termina cand:

- ambii eroi sunt langa cuib (sub 185 de unitati), sau
- unul singur, doar daca celalalt nu e jucat de nimeni.

Regula "unul singur dupa 7 s" a fost scoasa pe 14 noiembrie 2026: se asteapta amandoi. Cat lipseste unul, deasupra cuibului scrie `ban.wait` cu numele lui. Un erou care asteapta ajutor departe de cuib tine nivelul deschis pana e ajutat si ajunge.

Dar numai daca nu mai sunt oua pe jos sau au trecut 14 s de la deschidere. Asa ouale scoase din paznic au timp sa fie adunate.

La final: sunete de victorie, petale, dupa 2.6 s ecranul "Bravo!".

## Pestera si cascada

Cand un erou e in spatele cascadei, bucata de faleza din fata pesterii devine transparenta treptat (`cave.reveal`). Oul urias se vede doar atunci. Din cand in cand sclipesc stelute la cascada, ca indiciu. Cascada e desenata peste eroi, deci par ca trec prin spatele ei.

## Felinarele

Pe nivelul 6, un felinar se aprinde (cu un clopotel) cand un erou trece la sub 200 de unitati de el.

## Boss-ul: `updateBoss(dt)`, `bossBall(b)`

```
up ──(destule tropaituri langa copac)──> falling (0.8 s) ──> down (5 s) ──> rising (1.1 s) ──> up
                                                              │
                                                    minge in cuib
                                                              v
                                       phase + 1 ── daca phase = 3 ──> won
```

- `up`: Ciori sta in cuib si arunca conuri spre eroi la `throwEvery` secunde (update 13 noiembrie: `[3, 2.5, 2.1, 1.8, 1.6]`). Cate un con in prima runda, doua din runda a doua, si inca unul in ultimele doua runde (`1 + min(1, faza) + (faza >= hits - 2 ? 1 : 0)`). Conurile tintesc unde va fi eroul (pozitia + viteza x 0.5). Pe pamant apare un cerc rosu unde vor cadea.
- Mingea in cuib cat e `up`: Ciori o respinge cu aripa (ricoseaza).
- `down`: Ciori ametit langa copac. Cuibul are un cerc galben-albastru. Mingea in cuib = gol: tremur, vibratie, 8 oua sar din cuib.
- Dupa 3 goluri: muzica de final, Ciori zboara in fata, spune "Îmi pare rău!" (cu voce si pe un card). Dupa 3.5 s ✕ trece la festival (sau singur dupa 9 s).

Ouale din cuibul lui Ciori: 9 la inceput, 3 dispar la fiecare gol.

## Camera

Regula sta in `camTarget(L, a, b)`, o functie fara efecte care intoarce `{ x, y, zoom }` pentru doi eroi. `updatePlay` o cheama si merge lin spre rezultat (x 4 pe secunda pentru pozitie, x 2.5 pentru zoom). E functie separata ca sa o poata chema si testul `hud-acoperire.js`: asa testul masoara exact regula jocului, nu o copie a ei. E si in `window.__game`.

Ce face, pe rand:

1. **Zoom** (din 2 decembrie 2026, vezi mai jos "Camera fixa"): mereu `CONFIG.camera.zoom` (1.15). Mai mic doar daca ceva a pus eroii mai departe decat lesa (o pasare, o pluta), cat sa incapa amandoi. Cu `CONFIG.camera.leash: false` se intoarce regula veche: amandoi eroii trebuie sa incapa, pe orizontala in 1920 cu o margine de 760, pe verticala in **1080 minus banda de sus** cu o margine de 560, intre `minZoom` (0.6) si 1.
2. **Stanga - dreapta**: mijlocul dintre eroi, fara sa iasa din harta.
3. **Sus - jos**: mijlocul dintre eroi, coborat cu 30 si cu inca o jumatate de banda, ca eroii sa stea in mijlocul partii libere a ecranului. Apoi doua limite:
   - **nimic din eroul de sus nu are voie sa intre sub banda** (`HUD_TOP`, `08-draw.js`), nici numele lui (`HERO_BOX`, 190 de unitati). Pentru asta camera poate privi si mai sus decat marginea de sus a lumii, cu cel mult `HUD_TOP + 20` pixeli de ecran. Fasia fara pictura se umple cu culoarea cerului (vezi `12-desen-si-hud.md`).
   - **cand incape, eroul de jos ramane cu picioarele pe ecran**. Daca cele doua limite nu pot fi respectate amandoua (eroi la cele doua capete ale unei harti inalte, cu zoom-ul deja la minim), castiga banda: vezi `19-limitari.md`.

La lupta mare nu se schimba nimic: harta e cat ecranul, `minZoom` e 1 si eroii nu pot urca peste y = 480.

### Camera fixa (2 decembrie 2026)

Proprietara a cerut ca eroii sa fie cu 15% mai mari si sa aiba mereu aceeasi marime: harta nu se mai departeaza cand Killer si Boon se departeaza unul de altul.

- **Marimea**: camera sta la `CONFIG.camera.zoom` (1.15). Tot ce e pe ecran (eroi, copaci, porti) e cu 15% mai mare decat inainte cand eroii erau aproape. Ecranul arata 1670 x 939 unitati din lume.
- **Lesa** (`leashBox`, `leashStep`, doar cu doi jucatori, `leashOn`): eroii pot fi cel mult `dx` = 1920 / 1.15 - 2 x `edgeX` = 1490 unitati unul de altul pe orizontala si `dy` = (1080 - 152) / 1.15 - `HERO_BOX` - `edgeTop` - `edgeBottom` = 547 pe verticala. Un erou care ar trece de ea se opreste, ca la un zid: la fiecare pas mic (`CONFIG.sprint.step`), partea de pas care l-ar duce mai departe e luata inapoi, doar pana unde era. Asa lesa nu baga pe nimeni in zid si nu trece pe nimeni peste o banda (G4/G5). Harta merge mai departe doar cand eroii merg impreuna.
- **Singur**: camera merge dupa eroul care joaca. Fara lesa: celalalt erou il urmeaza oricum.
- **Nimeni nu ramane blocat**: daca un erou impinge la marginea ecranului (`leashPush`, `h.leashT`) mai mult de `CONFIG.camera.tow` (3) secunde si prietenul nu-si atinge stick-ul, prietenul porneste dupa el (`h.towed`), cu viteza de mers, prin pasi normali (ocoleste zidurile ca oricine). Se opreste cand primul se opreste sau cand prietenul isi misca stick-ul. Nu e luat de pe o placa, un piedestal sau o manivela (`onMechInput`, `towKeep` 140): acolo e nevoie de el. Nici cand duce un cristal sau e jos.
- **Daca totusi sunt prea departe** (o pasare duce un erou, o pluta), camera se micsoreaza doar cat trebuie ca amandoi sa incapa, si revine la 1.15 cand se apropie.
- Ca toate portile sa se poata face cu lesa: placile nivelului 7 `plates2` sunt la +-230 de trecere (erau +-520), iar `CONFIG.mech.plateGap` e 560 (era 700). Un erou singur tot nu poate trece pe la poarta A (`tests/mecanisme.js`).
- Testul: `tests/camera-fixa.js`.

## Particule

`part(x, y, o)` adauga o particula, `burst(x, y, n, o)` mai multe. Tipuri: `spark` (steluta), `dust` (praf), `petal`, `leaf`, `dot`. Cel mult 520 odata (cele vechi dispar). `PETALS` si `LEAVES` sunt culorile lor.

## Update 14 noiembrie 2026

### Ajutorul: `hitHero`, `tryRescue`, `getUp`, `updateRescue`

> Actualizat 2 decembrie 2026: `tryRescue` e acum `pressHelp`, ajutorul vine de oriunde (fara `reachNear` / `reachFar`). Vezi ultima sectiune.

Starea eroului lovit:

| Camp | Ce este |
|---|---|
| `h.down` | Adevarat cat asteapta ajutor. Nu merge, nu foloseste puterea, nu aduna, nu poate fi lovit. |
| `h.downT` | De cate secunde asteapta. |
| `h.callT` | Pana la urmatorul strigat `help`. |
| `h.reachHint` | Timp in care se arata cercul "vino mai aproape" dupa un □ apasat de prea departe. |

Pasii:

1. `hitHero(h, sx, sy)`: oul scapat, impingerea, sunetele sunt ca inainte. Daca regula e pornita si prietenul e jucat, `h.down = true`. In mini-lupta creste `P.duel.downs` (pentru mila).
2. `updateRescue(dt)`, in fiecare cadru: numara timpul, striga dupa ajutor, misca mingile magice (`P.heal`), si ridica eroii singuri in cazurile de siguranta: amandoi jos de `bothDown` secunde, prieten plecat din joc, `autoAfter` trecut.
3. `tryRescue(h)`: chemat cand eroul `h` apasa □ (`bP`) si prietenul e jos. Verifica distanta: `reachNear` pentru eroul 0, `reachFar` pentru eroul 1. Prea departe: `notYet` si cercul de indiciu. Destul de aproape: eroul 0 il ridica pe loc (`getUp`), eroul 1 trimite o minge in `P.heal` (cu sunetul de sut), care il ridica atunci cand ajunge.
4. `getUp(h, by)`: `h.down = false`, `h.inv = safeAfter`, inimioare, sunetul `heal`, `thanks`, vibratie pe ambele controllere. `P.rescues` numara ajutoarele (apare la finalul nivelului doar in teste).

Un erou nejucat (care merge singur dupa prieten) nu poate fi lovit, deci nu ajunge niciodata sa astepte.

In al doilea joc `h.small` scade marimea desenata la `CONFIG.lupta.shrink` cat eroul e jos si creste lin la loc dupa ajutor.

### Inamicii mici: `hurtSmall(e)`

Gandacii (`P.beetles`), conurile (`P.cones`) si, in al doilea joc, robotii, melcii si pasarile au `e.hp`, pornit de la `smallEnemy.hits`.

- `hurtSmall(e)` scade o inima si intoarce `true` daca a fost ultima. Daca mai are, inamicul ameteste ca inainte si arata doua inimioare deasupra (`drawSmallHp`).
- La zero: norisor, sunetul `poof`, starea devine `dead` (gandac) sau `gone` (con, pasare), cu `e.t = smallEnemy.respawn`. Nu mai e desenat, nu mai loveste.
- `updateEnemies` numara `e.t` in jos. La zero inamicul reapare, cu `hp` plin. Un gandac asteapta pana cand niciun erou nu e la mai putin de 380 de unitati de casa lui. Un con porneste din capul cararii.
- O lovitura = un sut sau un tropait, nu o minge. Fiecare sut are un numar (`b.kick`), tinut minte pe inamic in `e.kickHit`: cele 8 mingi ale aceluiasi sut scad o singura inima. La fel, `powerSweep(h, id)` atinge fiecare inamic o data pe tropait (sau pe rotire a ghearelor).

### Cuibul asteapta pe amandoi

Vezi sectiunea "Cuibul si finalul nivelului" de mai sus, schimbata.

### Boss-ul

Cat un erou asteapta ajutor, `bs.throwT` nu mai scade: Ciori (sau George) nu arunca nimic nou. Ce e deja in aer cade.

## Update 18 noiembrie 2026 (T2): fuga

Cererea: "Stick-ul Stâng (L3) (...) poate fi apăsat ca un buton (L3) - cand il apasa sa mearga mult mai repede (x3)".

### Pornire si oprire: `updateRun(h, s, ix, iy, dt)`, `canRun(h)`, `startRun(h)`, `stopRun(h)`

- O apasare de L3 cu stick-ul impins macar putin (`CONFIG.sprint.startTilt`, 0.12) porneste fuga (`h.run`). Din 3 decembrie 2026 (I9) apasarea nu se mai pierde: daca stick-ul e in centru sau eroul incarca o aruncare, ea e tinuta minte `armFor` (0.6 s) in `h.runArm` si fuga porneste indata ce se poate.
- Fuga tine cat stick-ul e inclinat, oricat de putin. Se opreste cand stick-ul sta in centru `CONFIG.sprint.stopAfter` (0.25 s), cand eroul e lovit, ametit, dus de o pasare, cand incarca o aruncare sau cand nivelul e terminat (toate intr-un singur loc, `canRun`).
- O a doua apasare de L3 nu mai opreste fuga (I9): o lasa sa continue. Un copil care apasa iar, crezand ca nu a mers, o oprea fara sa vrea.
- Cu `mode: 'hold'` fuga tine doar cat L3 e apasat.
- Un erou pe care nu-l joaca nimeni (merge dupa prieten) fuge cand prietenul fuge si e la mai mult de 300 de unitati.
- Cu `max` diferit de 0, dupa atatea secunde eroul oboseste si se odihneste `rest` secunde.

### Viteza

`sp = min(sp * CONFIG.sprint.mult, CONFIG.sprint.maxSpeed)`, dupa toti ceilalti inmultitori. Deci:

- Pe teren lent inmultirea ramane: in noroi 330 x 0.32 x 3 = 317.
- Cu racheta (x 1.5) si fuga, viteza se opreste la 1100: cele doua nu se aduna peste limita.
- In timpul rotirii ghearelor fuga merge, cu inmultitorul de acum (0.8).

### Miscarea in pasi mici

La 1100 de unitati pe secunda si un cadru de 0.05 s, eroul ar sari 55 de unitati odata, mai mult decat o celula (40). De aceea eroul se misca acum **in pasi**, ca mingile:

```js
const v0 = Math.hypot(h.vx, h.vy), n = Math.max(1, Math.ceil(v0 * dt / CONFIG.sprint.step)), sdt = dt / n;
for (let i = 0; i < n; i++) { h.px = h.x; h.py = h.y; h.x += h.vx * sdt; h.y += h.vy * sdt; /* vant */ collide(L, h, HERO_R, false); }
```

Vantul se aduna in acelasi pas. La mers obisnuit (350 x 0.016 = 5.6 unitati) ramane un singur pas, deci nimic nu se schimba pentru restul jocului. Testul `tests/fuga.js` verifica regula cu un perete de o singura celula si cu viteza urcata la 2400: fara pasii mici eroul trece prin el.

### Camera

Cat timp macar un erou fuge, camera merge mai repede spre tinta: x 9 pe secunda pentru pozitie (in loc de x 4) si x 5 pentru zoom (in loc de x 2.5). Altfel eroul ajunge la marginea ecranului inaintea camerei.

### Cum arata si cum suna

| Ce | Cum |
|---|---|
| Corpul | Aplecat inainte cu 0.14 radiani, in jurul picioarelor. |
| Urma | Trei copii ale eroului in spate, cu 0.28, 0.18 si 0.09 transparenta, la 0.04 s una de alta (`h.ghosts`, `drawRunTrail`). Din T6.5 fiecare copie e pictata o singura data, cand apare, intr-un canvas mic al ei (`ghostCanvas`, 4 pe erou, refolosite), si apoi doar pusa cu `drawImage`: 3 `drawImage` pe erou, cum cere S7.7. |
| Praf | Un norisor la fiecare pas, in culoarea pamantului nivelului. |
| Linii de viteza | Sase linii subtiri in spatele eroului, lungi de 60 - 120. |
| Pornire | Sunetul `dash` (un "fiu" scurt care urca), cuvantul `run` al eroului (cel mult o data la 6 secunde), vibratie `rumble(k, 0, 0.35, 70)`. |
| Pasi | Sunetul `step` de acum, la ritmul nou, la 0.8 din volum. |

### Tutorialul

Prima data cand eroii se despart la mai mult de 900 de unitati pe un nivel, deasupra fiecarui erou care nu a fugit inca apare `iconL3` timp de 4 secunde (`P.runHint`, `P.runHintDone`, `P.tut[k].ran`).

## Update 19 noiembrie 2026 (T3): doua puteri pentru fiecare erou

Cererea: "Killer sa isi alungeasca si el mainile si sa aiba puterea lui Boon (alta culoare, alte detalii...) iar Boon sa primeasca puterea lui Killer, dar sa arunce cu altceva - ceva specific dinozaurilor".

### Puterile sunt acum doua abilitati

Codul nu mai stie "eroul 0 se roteste, eroul 1 arunca". Stie doua abilitati, iar fiecare erou spune in `CONFIG` ce are pe fiecare buton:

| | `power` (✕) | `power2` (□) |
|---|---|---|
| Boon | `spin`: ghearele | `throw`: oasele-bumerang |
| Killer | `throw`: mingile | `spin`: manusile-vartej |
| Bubu (jocul scos) | `spin`: tropaitul (`time: 0`) | - |
| Leo (jocul scos) | `throw`: mingile | - |

`abil(k, kind)` da numerele unei abilitati pentru un erou: blocul lui (`spin` sau `throw` in `CONFIG`), sau numele vechi de pe erou (`stompRadius`, `kickSpeed`...) daca nu are bloc. `hasAbil(k, kind)` spune daca o are, `abilSlot(k, kind)` pe ce buton (1 sau 2: hotaraste cuvantul si indiciul din tutorial).

| Inainte | Acum |
|---|---|
| `startPower(h)` | `startSpin(h)` |
| `kickBall(h, ...)` | `throwRing(h, ...)` |
| `ballReady()` | `throwReady(h)` |
| `recallBalls()` | `recallBalls(k)`: doar lucrurile eroului `k` |
| `stepFlyBall(b, dt, h)` | `stepFlyBall(b, dt)`: eroul vine din `b.owner` |
| blocul `if (h.k === 0) ... else ...` | `updateSpin(h, dt, apasat)` si `updateThrow(h, dt, apasat, eliberat, tinut)`, chemate pe butonul pe care eroul are abilitatea |
| `P.ball`, `P.ballCool` | `h.home`, `h.homeState`, `h.throwCd` (pe fiecare erou) |
| `P.tut[k].used` | `P.tut[k].used` (prima putere), `P.tut[k].used2` (a doua) |

`P.flock` ramane o singura lista. Fiecare lucru aruncat are `owner` (0 sau 1) si `look` (`'ball'` sau `'bone'`).

### Oasele-bumerang ale lui Boon (□)

Aceleasi reguli ca mingile, cu numerele lui (`CONFIG.lupta.heroes[0].throw`): 8 oase la apasare scurta, 12 la aruncare incarcata, viteza 700 - 1250 (mingile: 760 - 1400), pauza 1.2 s, viata 2.3 - 3.8 s. A doua apasare cheama inapoi doar oasele lui.

Ce e altfel fata de mingi: osul nu sare, pluteste la 14 unitati si se roteste repede; lasa un arc turcoaz (`b.trail`, ultimele 6 pozitii) si urme mici de laba; se intoarce pe o curba (`b.ret`, deviere laterala `sin(u * PI) * 90`); suna `bone` ("fup-fup-fup") la aruncare si `tock` (lemn) la perete; inelul de incarcare e turcoaz; cand e acasa, osul sta pe umarul lui Boon, nu la picioare.

### Manusile-vartej ale lui Killer (□)

Aceleasi reguli ca ghearele, cu numerele lui (`CONFIG.lupta.heroes[1].spin`): raza 220, trage cristalele din 300, tin 0.85 s, pauza 1.6 s (ghearele: 1.25), ameteala 2.8 s. Cat se invart, `h.shield` e adevarat: nimic nu il loveste.

Ce e altfel fata de gheare: amandoua bratele se intind de 2.4 ori, cu manusi rosii de portar (palma alba, stea albastra); inelul are doua manusi care se urmaresc, fiecare cu o panglica (albastra si alba) si un cerc punctat alb pe pamant; se invarte invers; scanteile sunt stelute albe si albastre si, din cand in cand, un hexagon; sunetul e `gloves`; **vibratia e in trei batai** (la 0, 0.28 si 0.56 s), nu continua, cum a cerut proprietara.

### Reguli comune

1. Fiecare putere are pauza ei. Cele doua ale aceluiasi erou nu pornesc deodata: cat se roteste nu poate incepe o aruncare. Din 11 decembrie 2026 o apasare nu se mai pierde (vezi mai jos, "Apasarile nu se pierd").
2. Lucrurile plecate raman in aer cand eroul incepe sa se roteasca.
3. Un erou jos, ametit sau dus de o pasare nu are nicio putere (`updateHero` se opreste inainte).
4. In mini-lupte si la boss, lovitura conteaza dupa **fel** (rotire sau lucru aruncat), nu dupa cine a dat-o. Acum fiecare erou le poate face pe amandoua, deci lupta lui George e putin mai usoara. E acceptat (`16-decizii.md`).
5. Tutorial: pe nivelul 1 si pe nivelul 7, dupa ce eroul foloseste ✕, deasupra lui apare □ pana cand foloseste a doua putere (cel mult 90 de secunde).

## Update 19 noiembrie 2026 (T4): cele 10 secunde

> Din 2 decembrie 2026 nu mai exista reluarea nivelului: partea "Reincepere", "Plasa de siguranta" si "Amandoi jos" de mai jos e inlocuita de ultima sectiune (`goTogether`, `togetherPress`). Numaratoarea si ce se vede raman.

Cererea: "cand un personaj este lovit - la ambii jucatori le vibreaza controllerul si au 10 secunde sa se ajute, daca nu se ajuta reincep level-ul de la inceput".

### Numaratoarea

Cand un erou ramane jos (prietenul joaca), `hitHero` porneste numaratoarea: `h.downLeft = rescueLimit()`, adica 10 secunde. **Amandoua** controllerele vibreaza in acelasi cadru: cel lovit tare (`0.9, 0.6, 300`), prietenul mai moale (`0.6, 0.5, 300`).

`countDown(h, dt)` scade timpul si, la fiecare secunda intreaga:

- Sunetul `tick` (un toc moale de lemn).
- O vibratie scurta pe **amandoua** controllerele: `(0, 0.35, 60)`.
- In ultimele 3 secunde totul se indeseste: tocul e mai inalt si se aude de doua ori pe secunda, vibratia e mai apasata (`0.4, 0.6, 90`), iar prietenul spune o data `hurry`.

La zero: `Game.failLevel()`. Daca prietenul ajunge la timp (○), `getUp` sterge numaratoarea si inelul se sparge in scantei.

### Ce se vede

| Element | Unde | Cum |
|---|---|---|
| Inelul de 10 margele | in jurul eroului cazut | `drawDownRing`. O margea se stinge la fiecare zecime din timp. Cele aprinse sunt in culoarea prietenului, cele stinse raman desenate in crem, ca sa se vada cate au fost. |
| Cifra | deasupra eroului | 64, sau 84 si corai in ultimele 3 secunde. "Pocneste" (1.25 -> 1 in 0.15 s) la fiecare secunda. |
| `iconO` si bulina prietenului | langa cifra | Ca inainte, mutate la dreapta ca sa faca loc cifrei. |
| Mesajul "Ajută-l pe Boon!" | in banda de sus | Banner nou, `kind: 'down'`, cu `iconO` la dreapta. Trece inaintea oricarui alt banner. Daca prietenul joaca pe tastatura, scrie tasta lui in loc de ○. |
| Marginea ecranului | ultimele 3 secunde | `drawEdgePulse`: o lumina moale dinspre margini, in culoarea eroului cazut, pana la alpha 0.25. Fara rosu inchis, fara negru. |

### Reincepere: starea `retry`

`Game.failLevel()` numara incercarea (`Game.tries[levelIdx]`), trece jocul in starea `retry`, porneste sunetul `retry` (trei note calde care coboara) si o vibratie lunga si moale pe amandoua controllerele.

Ecranul `drawRetry` tine `CONFIG.rescue.retryScreen` (2.2) secunde: nivelul ramane in spate sub un strat crem, iar in mijloc un cartonas de 900 x 470 cu titlul "Încă o dată!", textul "Ajutați-vă repede: aveți 10 secunde." si cei doi eroi tinandu-se de mana, cu inimioare intre ei. Dupa aceea `Game.goLevel(Game.levelIdx)`, cu `UI.skipIntro`: povestea nivelului nu se mai spune a doua oara.

Cuvintele "Game Over", "Ai pierdut" sau "Greșit" nu apar nicaieri.

### Plasa de siguranta

Dupa `CONFIG.rescue.retryMercy` (3) reinceperi ale aceluiasi capitol, limita devine `limitMercy` (15) secunde, iar cartonasul scrie "Acum aveți 15 secunde.". Numarul se reseteaza cand capitolul e terminat.

### Cazurile speciale

| Situatie | Ce se intampla |
|---|---|
| Amandoi jos | Numaratoarea amandurora sare la `bothDown` (3) secunde si nivelul reincepe. Cu `bothDownRestart: false` se ridica singuri, ca inainte. |
| Un singur jucator | Fara numaratoare: eroul se ridica singur, ca inainte. |
| Pauza | `updatePlay` nu mai ruleaza, deci numaratoarea sta pe loc. |
| Prietenul pierde controllerul | Jocul intra in pauza (regula de acum). La deconectare de tot, eroul se ridica singur si numaratoarea se sterge. |
| La boss | La fel: lupta reincepe de la inceput. |
| Ce se pierde | Cristalele si stelele adunate in nivelul acesta. Totalul echipei revine la suma rezultatelor salvate (`startPlay` il reface). Rezultatele nivelurilor dinainte raman. |
| Medalia "Fără nicio lovitură" | Ramane legata de `P.hits`, care porneste de la 0 la fiecare reincepere. |

## Update 22 noiembrie 2026: mesajele cotei (T14.8)

`updateQuotaMsg` (in `updatePlay`) ridica `quotaDone` o data pe erou cand isi termina cota si prietenul inca nu, doar cu doi jucatori; daca amandoi termina odata ridica `quotaBoth`. Textul numeste prietenul si butonul (L1 sau tasta). Testele: `tests/cota.js`.

## Update 22 noiembrie 2026: George vine dupa diamante (T15)

Specificatia si abaterile: `28-t15-george-de-doua-ori.md`.

- **Diamantele** vin doar din inamicii mici invinsi: `hurtSmall`, cand ia ultima inima, cheama `dropGems`, care lasa `enemyDrop` (1) diamant `goal`. Inamicii reapar dupa `CONFIG.smallEnemy.respawn` (22 s), deci padurea mai da cat timp se joaca.
- **Copacii** care stralucesc, scuturati, scot melci (`addSnail`): inamici mici, mai incete decat robotii (70% din viteza), care reapar ca ceilalti.
- **Micul George** urmareste cel mai apropiat erou (pana la `near`, 640) si se opreste langa el. Nu loveste niciodata. Are 3 inimi si lasa un diamant.
- **Fara limita de sus**: un erou poate lua oricate diamante. Ce are peste cota se vede in insigna ca `+n` si se poate da cu L1.
- **Cand vine George** (`updateGeorge`, la fiecare cadru): la jumatatea cotei echipei (`teamNeed()`, 30 cu doi jucatori) lupta din mijloc, dar nu in primele `minT` (20) secunde; la cota intreaga, lupta de la cuib. Valurile doar aprind copacii urmatori.
- **Cuibul** se deschide doar la sfarsitul luptei de la cuib. Nivelul se termina cand George e invins, fiecare are 15 si amandoi sunt in cuib.
- **Un singur jucator**: ce culege eroul care nu joaca se numara la cel care joaca.

## Update 23 noiembrie 2026: inelul din luptele cu George

Fiecare erou sta pe un disc in culoarea lui, cu un inel, o margine crem si una violet (`drawHeroRing`).
In luptele cu George (cea din mijloc, cea de la cuib si arena, `ringFight()`) inelul are 10 bucati.

- Fiecare lovitura, de la George sau de la ce arunca el, face o bucata rosie (`h.ringHits`). Bucatile se inrosesc din fata, de sub picioare, spre spate.
- O astfel de lovitura il impinge putin si il apara `CONFIG.ring.inv` secunde. Nu cade si nu pierde diamante.
- Cand tot inelul e rosu, inelul pulseaza. Urmatoarea lovitura e cea veche: eroul ameteste, scapa un diamant si asteapta prietenul. Merg si cele 10 secunde si apasarea impreuna (din 2 decembrie 2026, fara reluare).
- Cand prietenul il ajuta (`getUp`), inelul e intreg din nou. Un copil care joaca singur se ridica singur si inelul se goleste.
- Fiecare lupta cu George incepe cu inelul intreg (`startDuel`). In afara luptelor, o lovitura il pune jos ca inainte.

Reglaje: `CONFIG.ring` (`on`, `hits`, `inv`, `red`, `push`).

## Portile si regulile lor (nivelurile 7 - 12)

Facute in T7.1 - T7.5 (26 - 27 noiembrie 2026); mutate aici din `25-niveluri-7-12.md`, 3.2, 3.4, 3.6 si 3.7.

### Poarta (T7.1)

`updateMechs(dt)` (`065-mech.js`) ruleaza in `updatePlay`, dupa eroi si dupa obiectele aruncate. Pentru fiecare intrare afla daca e apasata (`on`), apoi aplica regula portii:

| Regula | Poarta e deschisa |
|---|---|
| `any` | cat macar o intrare e apasata |
| `all` | cat toate sunt apasate |
| `allWithin` | cand toate au fost atinse la cel mult `window` secunde una de alta |
| `seq` | cand intrarile au fost atinse in ordine; una gresita o ia de la capat (nu pe "Ușor") |

- Cand regula nu mai e adevarata, poarta mai sta deschisa `stay` secunde, apoi se inchide.
- **Cine trece nu poate fi si cel care deschide.** Un erou de pe o trecere (sau de pe pluta, T9) nu apasa nicio intrare. La regula `any`, cele `stay` secunde curg doar cat un erou e pe trecere sau la cel mult `CONFIG.mech.nearGate` (150) de ea. Altfel poarta se inchide indata. Asa nimeni nu poate sa apese placa, sa fuga si sa treaca singur.
- `g.open` merge lin spre 1 sau 0 in `CONFIG.mech.openTime` (0.5 s). Celulele se deschid peste 0.9. La inchidere se inchid indata (podul se stinge in desen), dar niciodata sub un erou (G1).
- Prima deschidere a unei porti: `mechClick`, `bigHit()` (oprire scurta, camera se apropie), sunetul `gateOpen`, vibratie pe ambele controllere (`rumble(k, 0.3, 0.6, 220)`).
- Pe "Ușor" (daca macar unul dintre jucatori e pe Ușor): `window` si `stay` se inmultesc cu `CONFIG.mech.easy` (1.6).
- Placa (`plate`) e apasata cat un erou potrivit (`who`: -1 oricine, 0 Boon, 1 Killer), cu jucator, sta la mai putin de 55 de mijlocul ei si nu e jos, dus de pasare sau pe trecere. Desenul ei vine in T7.2.
- Regulile G2 - G10 (nimeni nu ramane blocat) vin in T7.3. Pana atunci niciun nivel din joc nu are benzi.

### Placile si cusca stelutelor (T7.2)

**Placa** (`plate`). Cand un erou potrivit (`who`) sta la mai putin de 55 de mijlocul ei (regula din T7.1, neschimbata), placa coboara `plateDown` unitati, un inel de lumina urca din ea, iar cel care a calcat primeste vibratie (`rumble(k, 0, 0.4, 60)`). Cand e lasata, se aude `plateOff`. Sunetul si vibratia le face `updateMechs`, cu `plateBy(inp)`, care spune cine a calcat.

**Cusca stelutelor** (`cage`). Se face cu `L.cage`, creat de `genLevel` doar cand definitia nivelului are `cage: true` (din T7.4 o are nivelul 7, langa cuib, ca in `docs/25-niveluri-7-12.md`, sectiunea 2, pasul 6). Cusca are o steluta inauntru, in `L.stars` cu `kind: 'cage'` si `hidden`.

- O putere a unui erou (`powerSweep`: lovitura, rotirea) sau o minge aruncata de el (`updateCage`) care ajunge la cel mult `cageReach` de cusca e o lovitura. Un obiect sau o putere se numara o singura data.
- Daca al doilea erou a lovit in ultimele `cageWindow` secunde (`easy` pe Ușor), cusca se deschide: `cageOpen` marcheaza steluta, `collectStar` o numara, apare bannerul "Bate palma!" (`ban.cage`) si ambii primesc vibratie.
- Daca a lovit doar unul, cusca se clatina `cageWobble` secunde si deasupra apar fetele celor doi. Cel care nu a lovit inca palpaie.

Steluta nu zboara inca spre bara de sus: `collectStar` o numara cu o explozie de petale, la cusca. Zborul spre HUD nu exista in joc (nici pentru stelele de pe copaci) si se face separat.

### Nimeni nu ramane blocat: G1 - G10 (T7.3)

Regulile G1 - G10 din `docs/25-niveluri-7-12.md`, 3.6. Fiecare are in cod un comentariu cu numarul ei (`065-mech.js`, `07-play.js`).

| Regula | Cum merge in joc |
|---|---|
| G1 | Poarta nu se inchide cat un erou sta pe celulele ei (`stepGateOpen`, `onGateCells`). Merge in toate cazurile: la "oricine" care se inchide indata, dupa `stay`, dupa G3. |
| G2 | Cand toti jucatorii sunt la mai mult de 60 dincolo de marginea din dreapta a benzii, poarta devine `fixed` si ramane deschisa. |
| G3 | Cat un erou e jos, toate portile se deschid (fara oprirea mare a jocului si fara sunet). Dupa ce se ridica, fiecare se inchide dupa `stay`-ul ei, chiar daca nimeni nu e langa trecere. |
| G4 | Pasarea tine minte de ce parte a benzilor l-a luat pe erou (`h.grabSide`, `bandSide`). Il lasa doar pe aceeasi parte, pe o celula libera. Daca nu gaseste loc la 1400, il pune unde l-a luat. |
| G5 | Vantul, loviturile si orice impingere trec prin viteza eroului si prin `collide`, la fel ca apa. Banda e celula 2 sau 3, deci eroul se opreste la margine. |
| G6 | Cu un singur jucator, intrarile celuilalt erou si intrarile pentru oricine (`who` -1) sunt mereu apasate (`inputVirtual`). Fereastra de timp nu mai exista: o intrare atinsa o data ramane atinsa. In `seq`, randurile celuilalt sunt sarite. Cusca se deschide la o lovitura. |
| G7 | Timpul fara progres (`g.idleT`) curge doar cat un jucator e la mai putin de 500 de poarta. Progres = inca un erou trecut de banda. La `autoOpen` (180 s) poarta devine `fixed` si apare "Poarta s-a deschis singură." |
| G8 | La `hintAfter` (40 s) fara progres, cu poarta inchisa (`gateHinting`), fiecare erou primeste sageata spre locul lui, si cel cu sageata oprita. Deasupra locului apare un cerc in culoarea eroului, cu ce are de facut si "Al tău". |
| G9 | In lupta cu George (oricare, cu inelul sau fara) portile nu isi schimba starea. G3 trece inaintea ei. |
| G10 | La reincepere (`closeGates`, din `startPlay`): porti inchise, timpul fara progres la zero, cusca inchisa, steluta ei ascunsa. |

**`mechSteps(gate)`** spune pentru fiecare erou `{ x, y, act, inp }`. La "oricine" (`any`): unul sta pe placa (`stand`), celalalt asteapta la trecere (`cross`); cand poarta e deschisa, cel de pe placa sta, celalalt trece. Daca unul a trecut deja, el sta pe placa de pe malul lui, iar celalalt trece. La celelalte reguli fiecare merge la intrarea lui, apoi toti trec. Un erou fara jucator nu are pas.

**Sageata.** `guideTarget` arata spre pasul eroului (`mechGuide`) cand ii arata indiciile (G8) sau cand diamantul cel mai apropiat e dincolo de banda. Altfel ramane spre diamante. Iconita pasului: o sageata in jos pentru `stand`, o sageata spre dreapta pentru `cross`, butonul puterii (✕ sau □) pentru `throw` si `spin`.

### Nivelul 7 (T7.4)

- **Podul de lumina.** Poarta unei prapastii se vede ca un pod de sapte scanduri. Reguli si plăci: ca in T7.1 - T7.3.
- **Balansoarul** (`updateToy`, in `065-mech.js`). Un erou la fiecare capat (la mai putin de 70 de capat): se leagana si amandoi rad. Unul singur il inclina spre el. Nu da nimic.
- **Steaua de pe stalp.** Se ia cu o minge sau un os aruncat, ca orice stea atinsa de un lucru aruncat.
- **Cusca** sta langa cuib, ca pe toate nivelurile noi.

### George pe nivelurile cu benzi (T7.5)

- **George lupta pe partea eroilor.** In lupta portile nu se schimba (G9). Daca George ar ateriza dincolo de o prapastie inchisa, Boon (care loveste de aproape) nu l-ar putea atinge niciodata. Asa ca `startDuel` alege locul doar pe partea lui Boon (sau a lui Killer, daca Boon nu joaca), `bandSide`, si pentru lupta de la jumatate, si pentru cea de la cuib. Daca eroii nu au ajuns inca la cuib cand echipa are toata cota, lupta de la cuib se face langa ei.
- **Ce arunca George ramane pe aceeasi parte.** Inamicii aruncati (`georgeEnemies`), salturile lui (`duelSnap`) si diamantele care sar din el (`duelEggs`) cad doar pe partea eroilor.
- **Lupta de la jumatate nu aterizeaza in cuib** (pe toate nivelurile). Un erou in cuib e ascuns; daca George statea in cuib, nimeni nu avea pe cine lovi si nici el pe cine ataca, iar lupta nu se mai termina. Acum locul e la cel putin `nestSafeRadius` + 160 de cuib.
- **Lupta de la jumatate se da pe loc deschis.** La alegerea locului, fiecare copac sau stanca la mai putin de 240 scade din scor (`room`). Altfel George ateriza printre copaci si mingile lui Killer se loveau de ei.


## Update 27 noiembrie 2026: plutele si manivelele (T8)

Retetele `raft1` si `raft2` (`src/065-mech.js`) au regula `'raft'`. Fiecare poarta de apa are o pluta (`L.rafts`, `g.raft`).

**Cum se trece:**
- Un erou sta la docul din stanga (la 0.35 s, `CONFIG.mech.raftBoard`) si urca. Doi eroi pot urca.
- Cine e pe pluta nu merge si nu apasa nimic (`heroCrossing`). Poate folosi puterile, dar nu invarte manivela.
- Celalalt erou sta langa manivela de pe malul lui (`crankReach` 200) si da o lovitura de invartire: ✕ la Boon, □ la Killer (`crankSwing`, o data pentru fiecare id de putere).
- Fiecare invartire aduce `1 / need` din drum. Pluta se misca in 0.8 s (`raftTurn`).
- La malul celalalt calatorul coboara singur (`raftDismount`). Pluta goala se intoarce singura dupa 1.5 s, cu 140 de unitati pe secunda.
- Cine vrea sa coboare la doc impinge bastonul spre stanga (x sub -0.4, 0.25 s).
- Dupa ce cineva a trecut, rolurile se schimba: cel de dincolo are manivela lui, pe malul de dincolo.

**Curentul** (a doua banda): daca nimeni nu invarte `raftGrace` (1.5 s), pluta aluneca inapoi cu `raftDrift` (0.05 din drum pe secunda, jumatate pe Ușor). Cu 3 invartiri si lovituri la 1.6 s distanta se trece usor.

**Un singur jucator (G6):** manivela eroului care nu joaca se invarte singura la 1.1 s (`raftSolo`).

**G11, nimeni nu ramane pe apa:** un erou care sta pe celulele unei treceri inchise fara sa fie pe pluta este dus pe malul lui, la nivelul docului (`updateRafts`, `P.pushedOut`). Se poate intampla daca o poarta se inchide peste el.

**G3, G7:** cand un erou e la pamant sau cand trec 180 s fara progres, apa se face drum de nuferi: oamenii de pe pluta coboara si pot merge pe nuferi (`g.open > 0.9`).

**Nivelul 8, tintele:** `targetHit(inp, k)` aprinde tinta 0.4 s (`CONFIG.mech.targetOn`). `targetReach` (190) e raza in care o putere conteaza. In G6 tintele eroului care lipseste sunt "facute" (`inputVirtual`).

**Racheta** (nu e parte din T8, dar a venit odata cu el): vezi sectiunea "Racheta" de mai sus.


## Update 27 noiembrie 2026: inamicii desenati de copii

- Copiii au desenat cinci inamici (`art/krea-ref/inamici-copii-desen.jpg`). Krea i-a pictat in stilul jocului: masinuta cu tepi si cap portocaliu (`kid_car`), pasarea-cameleon (`kid_bird`), broasca-soparla (`kid_frog`), baiatul cu acadea pe roti (`kid_boy`), pinguinul-soricel care face cu mana (`kid_penguin`).
- Fiecare al doilea inamic mic devine unul dintre ei, pe rand (`CONFIG.kids.every`, `kidLook`): robotii de pe camp, melcii din copacii luminosi si inamicii aruncati de George. Numarul total de inamici ramane acelasi. Micul George ramane cum era.
- Se poarta ca robotul sau melcul pe care il inlocuiesc (`wasSnail` tine viteza mai mica a melcului). Dorm, se trezesc, danseaza la butonul rosu, lasa diamant ca orice inamic mic (`hurtSmall`).
- `kidLook` foloseste un numarator, nu numerele intamplatoare ale nivelului: harta nivelului nu se schimba. Numaratorul se pune pe 0 la fiecare construire a nivelului.
- Desenul: `drawKidEnemy` (`src/055-lupta.js`). Fara imagine, se deseneaza robotul.


## Update 28 noiembrie 2026: toti inamicii mici sunt desenele copiilor

- Sunt zece: cei cinci de pe 27 noiembrie si inca cinci (dragonul `kid_dragon`, ciclopul `kid_cyclops`, liliacul cu coarne `kid_bat`, zmeul cu coroana `kid_kite`, regele cu coroana plutitoare `kid_king`), aprobati de proprietara (`art/krea-ref/*-aprobat.*`, desenele in `art/krea-ref/monstru*-desen.jpg`, `dragon-desen.jpg`).
- `CONFIG.kids.every` este 1: fiecare robot, melc si inamic aruncat de George e un monstru al copiilor, pe rand (`CONFIG.kids.looks`). Numarul pe nivel e acelasi ca inainte. Micul George ramane.
- Nivelul 2 se numeste "Jungla Monștrilor", nivelul 3 "Râul Lipicios" (urmele lipicioase raman, melcii nu mai sunt).
- Traducerile replicilor `beetleWake`, `beetleStun`, `guardGone` spun "monstru" in loc de "robot" (sunetul e acelasi).

## Update 28 noiembrie 2026: cristalele, umbrele si ciupercile pesterii (T9, nivelul 10)

Retetele `orb1` si `orb2` (`src/065-mech.js`) au lista `orbs`: cristalele care se duc pe piedestale.

**Purtatul (`updateOrbs`).**
- Un erou care trece la cel mult `CONFIG.mech.orbTake` (60) de un cristal pe care il poate duce il ia (`h.orb`, `o.carrier`). Cristalul-Soare il poate lua oricine; cel turcoaz doar Boon, cel albastru doar Killer. Celalalt erou doar il face sa tremure.
- Cine duce un cristal nu are puteri: ✕ si □ nu fac nimic (`updateHero`, `carry`). Prietenul il apara.
- Un erou lovit (sau care iese din joc) scapa cristalul pe loc. La reinceperea nivelului cristalele se intorc la locul lor (`closeGates`).
- La cel mult `CONFIG.mech.orbPut` (80) de un piedestal liber al aceleiasi porti, al lui sau al oricui, cristalul se pune (`o.put`, `p.orb`). Asa se aude o lovitura mare (`bigHit`).

**Usa A (`orb1`, regula `any`).** Piedestalul e "apasat" doar cat are cristalul si un erou sta la cel mult `CONFIG.mech.orbHand` (90) de el (`pedestalBy`). Cel care tine nu poate trece (e prea departe de trecere: 700). Pe malul celalalt e o placa pentru cel ramas in urma.

**Usa B (`orb2`, regula `all`).** Fiecare isi duce cristalul lui pe piedestalul lui. Cu amandoua puse, usa ramane deschisa.

**Un singur jucator (G6).** Cristalul-Soare tot trebuie dus, dar piedestalul lui nu mai cere pe nimeni langa el (`inputVirtual` nu face virtuala nicio intrare a unei porti cu cristale pentru oricine). La usa B, piedestalul celuilalt erou e apasat singur.

**Umbrele.** Pe un nivel `dark`, monstrii copiilor (nu cei aruncati de George si nu Micul George) sunt umbre: cand se trezesc merg dupa eroul cel mai apropiat cu `CONFIG.mech.shadeSpeed` (90), nu intra niciodata in lumina (la margine se opresc, se fac mai mici, `b.shy`) si lovesc doar un erou aflat in intuneric. Lumina pentru ei (`darkLights`, `inLight`): cristalele (purtate 360, puse 500; cele mici mai putin), ciupercile aprinse (`CONFIG.mech.lanternLight`, 240), cuibul (300), cristalele cantatoare care au cantat, lucrurile aruncate in zbor (70). Lumina slaba din jurul eroilor nu conteaza.

**Ciupercile-felinar (`lanternSwing`, `updateLanterns`).** Se aprind cand le atinge o putere (invartirea in raza ei + 60, sau un lucru aruncat). Raman aprinse `CONFIG.mech.lanternTime` (25 s; pe "Ușor" 45 s), clipesc in ultimele 4 s si se sting.

**Cristalele cantatoare (`chimeSwing`, `chimeRing`).** O putere la cel mult `CONFIG.mech.chimeReach` (190) sau un lucru aruncat face un cristal sa cante nota lui (do, re, mi, sol, la, sunetul `bridge`). Cand au cantat toate cinci, steaua iese de sub ele.

**Botii si sageata (`mechSteps`).** Cat mai e un cristal jos, cine il duce merge la piedestalul lui, cel mai apropiat erou care il poate lua merge la el, iar celalalt merge langa cel care duce. Apoi regulile obisnuite.

## Update 1 decembrie 2026: Lola si Câine

Lola este pisica lui Boon, Câine este cainele lui Killer. Codul e in `src/076-pets.js`, reglajele in `CONFIG.pets`.

- **Cadourile.** Pe nivelul 1 (`CONFIG.pets.giftLevel`, `glade`) un brad de Craciun sta langa start (`P.xmas`, `petsStart`). Sub el sunt ghetutele lui Killer (stanga) si ale lui Boon (dreapta), cu cate un cadou care straluceste. O putere (✕ sau □, ca la monstri: `giftSwing` in `powerSweep`) sau un lucru aruncat deschide un cadou (`openGift`). Din cadoul lui Killer iese Câine, din al lui Boon iese Lola. Oricare erou poate deschide oricare cadou.
- **Dupa ei.** Animalele merg in urma eroului lor (`CONFIG.pets.follow`, `speed`). Daca raman prea departe (`far`), se blocheaza sau ajung de cealalta parte a unei porti, sar inapoi langa erou, mereu de aceeasi parte a benzilor (G4/G5). Un singur jucator: ambele merg dupa el.
- **Apara singure.** Din 2 decembrie 2026 pazesc un cerc in jurul eroului lor (`guard`, 325 din 3 decembrie 2026, I3; inainte 650) si omoara dintr-o lovitura tot ce e periculos in el (vezi "Update 2 decembrie 2026: paza" mai jos). Inainte tinta era doar un monstru treaz, iar monstrii care dormeau erau lasati in pace.
  - Lola arunca un pui de pisica (`P.kits`), o data la `lola.cool` secunde. Puiul zboara in arc, loveste monstrul (`hurtSmall`) si fuge inapoi la ea. **Scos pe 3 decembrie 2026 (I5):** Lola trage acum un part care face monstrii cenusa, vezi "Update 3 decembrie 2026: partul Lolei si cenusa (I5)".
  - Câine fuge la monstru, il tine pe loc cu un pipi scurt (`dog.pee`) si monstrul dispare. Ramane o balta galbena care dispare.
- **Pe nivelurile urmatoare.** Cand ambele cadouri au fost deschise, animalele sunt salvate (`g2.pets`). Pana pe 3 decembrie 2026 veneau apoi singure pe toate nivelurile (`CONFIG.pets.keep`). Din I10 (`keep: false`) se cheama cu L2, vezi "Update 3 decembrie 2026: animalele chemate cu L2". Pe nivelul 1 bradul cu cadourile apare de fiecare data.

## Update 1 decembrie 2026: Lola si Câine se misca real

Lola si Câine nu mai sunt o singura imagine care se leagana. Merg, fug, respira, latra si miauna din clipuri filmate (facute cu Krea, din imaginile lor aprobate). Vezi `docs/05-pictura.md` si `tools/animale/prompturi.md`.

- **Ce miscare se vede** (`petAnimOf`, `src/076-pets.js`), dupa viteza adevarata a animalului (`p.spd`):
  - sub `CONFIG.pets.anim.idleAt` (30): sta si respira (`idle`). Câine gafaie si da din coada; Lola isi misca coada si clipeste.
  - pana la `runAt` (400): merge (`walk`). Un erou merge cu 330 - 350.
  - peste `runAt`: fuge (`run`).
  - cand sta si spune ceva: `say0`, `say1` (gura deschisa), in pas cu sunetul.
- **Picioarele merg dupa drum.** Un ciclu al picioarelor la fiecare `stride` unitati mers (`p.phase`), deci labele nu aluneca. Niciodata mai repede de `maxHz` (3) cicluri pe secunda.
- **Merg lin in urma eroului.** Inainte tasneau cu 560 si se opreau la cativa pasi. Acum viteza creste cu distanta pana la locul lor (`followGain`): merg cand eroul merge si se opresc moale.
- **Tin pasul cu un erou care fuge** (L3): pana la `runSpeed` (1050). Inainte ramaneau in urma si sareau inapoi langa el.
- **Latra si miauna** (`petSay`): cand ies din cadou, cand ataca (Lola dupa part, Câine dupa ce face pipi) si, din cand in cand, cand stau langa eroul lor (`sayEvery`, intre 14 si 30 de secunde). Sunetul e inregistrat (`docs/06-sunet.md`) si iese unde ies sunetele eroului lor (difuzorul controllerului, daca e ales).
- O miscare trece in alta in `fade` (0,12 s).
- Regulile nu s-au schimbat altfel: tintele, atacurile, pipi, saritul inapoi langa erou, G4/G5.
- Fara stilul Krea (`CONFIG.look.art` oprit) sau fara benzi se deseneaza imaginea veche, ca inainte.

## Update 2 decembrie 2026: ajutorul de oriunde, apasarea impreuna, fara reluare

Cererea: cand un erou e lovit, celalalt il poate ajuta de la distanta. Boon trimite un os, Killer o minge. Nu mai reincepe nivelul daca nu se ajuta la timp (asta a creat multa frustrare): dupa 10 secunde, amandoi apasa ○ impreuna, cu un interval generos, pana reusesc. La fel cand amandoi sunt loviti in acelasi timp.

### Ajutorul de oriunde

- ○ (`s.hP`) al eroului in picioare, cand prietenul e jos: `pressHelp(h)` pune in `P.heal` o minghe (`{ x, y, to, by, spin, look }`). `look` e `'bone'` pentru Boon si `'ball'` pentru Killer (aceeasi forma ca aruncarile lor). Zboara spre prieten cu `CONFIG.rescue.ballSpeed` (900), de oriunde de pe nivel.
- Cand ajunge (`updateRescue`), `getUp(prieten, by)`: se ridica, cu inimioare si `thanks` la cel care a trimis.
- Scos: cercul de apropiere (`reachNear` 180, `reachFar` 620), `notYet`, semnul "vino mai aproape", sageata catre prieten, si eroul 0 care il ridica pe loc cu bratele (`hugT` nu mai e pus de ajutor).
- Desenul: `drawWorldTop` deseneaza mingea sau osul cu `drawThrown` (aceleasi forme ca in lupte), cu inimioara deasupra.

### Dupa 10 secunde: impreuna

- `countDown` la zero apeleaza `goTogether(h)`: `h.together = true`, `h.downLeft = 0`. Nu se intampla nimic altceva: nimeni nu pleaca de pe loc, nivelul merge mai departe.
- Cat timp cineva din echipa e `together` (`teamTogether()`), fiecare apasare de ○, a oricui, e o `togetherPress(h)`. Prima apasare se tine in `h.pressT`. A doua, de oricare erou, la cel mult `CONFIG.rescue.together` (1.2 s) dupa prima, ridica amandoi eroii care sunt jos (`getUp`). Daca nu vine la timp, apasarea asteapta urmatoarea. Nu exista limita de timp.
- Textul "Apăsați amândoi ○ deodată!" (`together.help`, in ambele limbi) sta sub eroul care asteapta.

### Amandoi loviti in acelasi timp

- `updateRescue`: daca ambii sunt jos, `goTogether` pentru amandoi, pe loc. Fara cele 10 secunde, fara `bothDown`, fara ridicare singura.

### Ce s-a scos

- `Game.failLevel()`, starea `retry`, `drawRetry` (ecranul "Încă o dată!"), `UI.retryT`, `UI.retryMercy`, `UI.skipIntro`.
- `Game.tries` (numaratoarea reluarilor) si `tries` din rezultate: nu mai exista reluari.
- `CONFIG.rescue`: `reachNear`, `reachFar`, `bothDown`, `bothDownRestart`, `restart`, `limitMercy`, `retryMercy`, `retryScreen`.
- Textele `retry.title`, `retry.sub`, `retry.mercy`. Raman `retry.help` si `retry.helpKey`, pentru bannerul "Ajută-l pe X!" din banda de sus.

### Ce ramane

- Numaratoarea de 10 secunde (`drawDownRing`, cifra, vibratiile pe amandoua, `tick`, "hurry" in ultimele 3), pauza care o opreste, `autoAfter` (0 = niciodata), un singur jucator (nu asteapta pe nimeni).
- Bannerul "Ajută-l pe X!" din banda de sus, cand prietenul e jos.
- Boturile (`joc-complet-bot.js`, `nivele-bot-mers.js`, `mini-lupte-bot.js`): ○ de oriunde, iar cand ambii sunt jos, ambii apasa in acelasi cadru.

## Update 2 decembrie 2026: paza Lolei si a lui Câine

Cererea: animalele sa fie mult mai active, sa aiba o raza in jurul stapanului si sa omoare toti inamicii din ea, fara sa ia diamantele, ca eroii sa poata inainta fara pericol.

- **Cercul.** Fiecare animal pazeste un cerc de `CONFIG.pets.guard` (325; pana pe 3 decembrie 2026 era 650, I3) in jurul eroului lui. Un singur jucator: ambele pazesc in jurul lui.
- **Ce e periculos** (`petFoes`): toti inamicii mici din `L.beetles`, treji sau adormiti (roboti, melci, monstrii copiilor, cei aruncati de George, Micul George), conurile care se rostogolesc (`L.cones`) si pasarile mari (`L.birds`). George nu: lupta cu el e a eroilor (regula 10).
- **O lovitura** (`petKill`): tinta moare indiferent cate inimi are (`rocketKill`, ca racheta). Lasa diamantele pe jos (`hurtSmall` -> `dropGems`); animalele nu le iau. O pasare care tine un erou il lasa intai jos (`dropHero`).
- **Cine pe cine** (`petTarget`, `petClaimed`): Lola alege tinta cea mai apropiata de eroul ei; Câine pe cea mai apropiata de el. O tinta luata de unul (sau la care zboara norul Lolei) nu e luata si de celalalt.
- **Lola**: arunca un pui la fiecare `lola.cool` (0.3) secunde, cel mult `lola.kits` (3) in aer deodata, de pana la `lola.reach` (800). Puiul zboara cu `kitSpeed` 1000. Din 3 decembrie 2026 (I5) trage un part, vezi mai jos.
- **Câine**: fuge cu `dog.run` (950), tine tinta pe loc (`stun`) cat face pipi (`dog.pee`, 0.3 s), apoi tinta dispare. O pasare o prinde dintr-un salt. Dupa `dog.giveUp` (3) secunde de alergat renunta.
- **Liniste**: miauna sau latra cel mult o data la `quiet` (2.5) secunde cand ataca (`petSayCalm`).
- Inamicii omorati revin dupa `CONFIG.smallEnemy.respawn` (22 s), ca inainte; cei aruncati de George nu revin.
- Raman: benzile (G4/G5: tinta e de aceeasi parte cu eroul), saritul inapoi langa erou (`far`).

## Update 3 decembrie 2026: animalele chemate cu L2 (I10)

Cererea: "Din level 2 ca sa activezi câinele sau lola apeși pe L2 si plătești 10 diamante. Va tine 30 de secunde si apoi va dispărea. După vor putea din nou sa facă asta. Atenție - George cel rău vine când au 15 diamante disponibile împreună sau 30 - daca le-au consumat pe animale, nu vine încă." Proprietara a adaugat: pe nivelul 1 animalele raman gratis.

- **Nivelul 1.** Neschimbat: bradul, cadourile, animalele stau tot nivelul. L2 nu face nimic acolo.
- **Din nivelul 2.** Niciun animal la inceput (`CONFIG.pets.keep = false`). L2 cheama animalul eroului care apasa (`buyPet`, `src/076-pets.js`): Boon pe Lola, Killer pe Câine. Costa `CONFIG.pets.buy.cost` (2; 10 pana seara pe 3 decembrie 2026, scazut la cererea proprietarei) din cristalele lui (`P.found[k]`). Animalul sare langa erou, pe partea lui a benzilor (G4/G5), si pazeste ca pana acum.
- **Nu se poate**: cu mai putin cristale decat costa, cand animalul lui e deja acolo, cand eroul e lovit sau dus de o pasare, in lupta mare. Atunci se aude "nu" si numarul de sus tremura, ca la L1. Nimic nu se plateste.
- **45 de secunde** (`buy.time`; era 30, schimbat la cererea proprietarei, I12). Un inel in culoarea eroului, la picioarele animalului, se goleste cu timpul ramas. In ultimele 5 secunde (`buy.warn`) animalul si inelul clipesc. La sfarsit animalul pleaca intr-un nor mic (`pop`) si poate fi chemat din nou.
- **Cristalele se duc de tot.** `P.found[k]` scade cu pretul. George (`updateGeorge`, `teamFound`) numara doar cristalele pe care echipa inca le are, deci vine la 15 si la 30 disponibile. Cota (15 de erou) se numara la fel: cine cheama animalul are de strans iar cristalele date. Statistica nivelului (`Game.team.eggs`) nu scade: ele au fost gasite.
- **Indiciul.** Prima data pe un nivel cand un erou tine destule cristale si n-are animal, cartonasul de sus scrie „Lola te poate apăra! Apasă L2. Costă 2 cristale.” (`pet.buy`, cu tasta lui daca joaca la tastatura), cu portretul lui si iconita L2 (`iconL2`). O singura data pe nivel pentru fiecare erou (`P.petHint`), doar cand nu e alt cartonas si nu e o lupta.
- **Un singur jucator.** Isi cheama doar animalul lui.
- Cand e lovit, eroul nu pierde inca animalul: asta e I11.

## Update 3 decembrie 2026: pipi-ul lui Câine si focul (I6)

Cererea: "Pipi-ul lui Câine se întâmplă prea repede. Câine trebuie să ridice un picior, iar jetul să se vadă clar până la inamic. Tot procesul trebuie încetinit. Un inamic lovit de două ori ia foc, nu dispare dintr-o lovitură." Modelat cu Krea, "sa arate top 1% gaming mondial".

- **Locul.** Câine fuge pana la `CONFIG.pets.dog.peeAt` (150) de monstru, pe partea de unde vine, pe pamant pe care se poate merge si pe partea monstrului a benzilor (`peeSpotOk`, G4/G5). Se opreste cu spatele la monstru. Daca locul nu se poate atinge (un perete), se multumeste cu "destul de aproape".
- **Pipi-ul** (`peeStep`, `peeParts`), 3.45 s in loc de 0.3: se intoarce (`turn`), ridica un picior din spate (`lift`; banda filmata `anim_dog_pee`), jetul zboara pana la monstru (`jet`), curge (`flow`), se termina (`drain`), pune piciorul jos (`lower`). Monstrul sta pe loc tot timpul (`stun`). Dupa pipi Câine sta o secunda si latra (`rest`).
- **Jetul** (`drawPeeJet`, `peeCurve`): un arc auriu de sub piciorul ridicat pana la mijlocul monstrului, cu o lumina moale, un miez deschis si o dunga care curge de-a lungul lui. Picaturi se desprind din el, la monstru sar stropi (`P.drops`) si sub el creste o balta (`P.puddles`, `g`). Cand se termina, jetul se subtiaza si capatul lui zboara spre monstru.
- **Primul pipi** uda monstrul (`b.pees`, `b.wet`): picaturi aurii curg pe el, picura, sta intr-o balta mica. Deasupra lui sunt doua picaturi-semn: una plina, una goala (inca un pipi si arde).
- **Al doilea pipi** (`dog.hits`) il aprinde (`peeHit`, `b.burn`): arde `dog.burn` (2.4) secunde, cu flacari in spatele lui si in fata lui, o lumina care palpaie pe jos si in harta de lumina (`petLights`), scantei. In timpul asta nu se misca, nu loveste si nu mai e tinta (`petAlive`). La sfarsit dispare intr-un nor in culorile focului si lasa diamantele (`petKill`).
- **Focul e altfel pentru fiecare fel de monstru** (`PET_FIRE`, `fireStyle`): robotii ard albastru, cu fulgere; melcii verde, cu bule; Micul George violet, cu stele; conurile ca un foc de tabara; fiecare din cei zece monstri ai copiilor are culoarea lui (dragonul rosu cu scantei, regele auriu cu stele, pinguinul ca gheata cu bule...). Monstrii copiilor se recunosc dupa `b.look` inainte de melc.
- **Pasarile** sunt prinse tot dintr-o saritura (nu stau pe loc pentru un pipi).
- Un monstru ud lovit de un erou moare ca de obicei; cand reapare nu mai e ud.
- Puii Lolei omoara in continuare dintr-o lovitura (I5 e separat).

## Update 3 decembrie 2026: partul Lolei si cenusa (I5)

Cererea: "Lola nu arunca pui ci trage pârțuri care transformă inamicii în cenușă (fiecare diferit cum e și la Câine). Un pic de slow mo acolo să fie dramatic." Puii au fost scosi (`P.kits`, `pet_kitball*`, `pet_kitleap*`).

- **Locul** (starea `aim`, `src/076-pets.js`). Lola merge pana la `CONFIG.pets.lola.fartAt` (120) de monstru, pe partea de unde vine, pe pamant bun si pe partea monstrului a benzilor (`peeSpotOk`, ca la Câine, G4/G5). Se opreste cu spatele (si cu coada) la monstru. Daca nu poate ajunge acolo (un copac, un perete), trage de unde e, de la cel mult `range` (420): norul zboara peste.
- **Partul** (starea `fart`, `fartStep`, `fartParts`), cam 2 secunde: se intoarce (`turn`), ridica coada si fundul si se uita inapoi, smechera (`lift`; banda filmata `anim_lola_fart`; fara ea se apleaca pe labele din fata), da drumul norului (`blast`, sunetul `fart`, o vibratie mica), se uita inapoi (`hold`), lasa coada (`lower`), se odihneste (`rest`). Monstrul sta pe loc (`stun`) cat ocheste ea. O pasare zboara mai departe: norul o urmareste.
- **Norul** (`P.clouds`, `updateClouds`, `drawFartCloud`, `fartPuff`). Un sir de pufuri verzi (imaginea Krea `anim_fart`, opt pufuri; fara ea, cercuri pictate) care cresc de sub coada ei pana la monstru, apoi un nor mare peste el, cu trei linii ondulate de miros. Cand loveste, se subtiaza pe loc si trece in spatele monstrului, ca sa se vada ce se intampla.
- **Tot ce e in nor se face cenusa** (`fartHit`): fiecare dusman din `petFoes` aflat la cel mult `cloudR` (150) de locul unde a ajuns norul (norul e mai lat decat inalt), de aceeasi parte a benzilor. George nu (nu e in `petFoes`). Un erou din nor nu pateste nimic.
- **Slow motion** (`slowMo`, `slowScale`, `slowZoom`). Cand loveste norul, tot jocul merge mai incet: la `slow.scale` (0.22) din viteza, timp de `slow.time` (1.5) secunde reale, cu intrare de `slow.in` (0.08 s) si iesire lina de `slow.out` (0.45 s). Camera se apropie cu `slow.zoom` (7%). Cel mult o data la `slow.gap` (4) secunde reale: un al doilea part prea curand face cenusa fara alt slow motion. `slow.on: false` il opreste. Bucla (`src/10-main.js`) inmulteste timpul jocului cu `slowScale(dt)`; ceasurile reale (cuvintele, sunetul) nu se schimba.
- **Cenusa** (`P.ashes`, `ashStart`, `ashMake`, `updateAshes`, `drawAsh`), in patru acte:
  1. culoarea monstrului se scurge in culoarea cenusii lui (`ashTint`, 0.4 s), cu un tremur mic. Ochii, umbrele si forma raman (`'color'` peste desenul monstrului, apoi pete mici);
  2. sta ca o statuie si crapa de sus in jos (`ashHold`, 0.3 s);
  3. se sfarama de sus in jos, in vant, departe de Lola (`ashFall`, 1.3 s): graunte de cenusa (unul la fiecare 5 unitati) care se desprind, zboara si cad. Atunci cad si diamantele (`petKill`, fara norul obisnuit de scantei: `hurtSmall(e, quiet)`);
  4. la picioare ramane o gramajoara de cenusa care se stinge.
  Cat se face cenusa, monstrul nu se misca, nu loveste, nu mai e tinta (`e.ashT`, `petAlive`) si se deseneaza doar cenusa lui (`drawStanding`). O pasare lasa intai eroul pe care il tine, cade pe loc cu diamantele, iar cenusa ei se sfarama sus, in aer. Un monstru lovit de un erou in timpul asta moare ca de obicei.
- **Cenusa e alta pentru fiecare fel de monstru** (`ashStyle`), dupa culoarea focului lui (`PET_FIRE`): robotii au cenusa albastruie si scapa piulite care sar pe jos; melcii verzuie, cu bule; Micul George violet, cu stele; conurile maro cald, cu jaratic; fiecare din cei zece monstri ai copiilor are culoarea lui si confetti, bule, stele sau jaratic. Cenusa nu e niciodata gri (regula 4).
- **Sunetele** (`docs/06-sunet.md`): `fart` si `ash` sunt ale lui Boon: ies din difuzorul controllerului lui, daca e ales (I7).

## Update 4 decembrie 2026: fetele si corpurile personajelor (I13)

Cererea: "expresii ale fetelor la personaje, sa își miște gura când vorbesc, sa își miște corpul natural, sa se uite in zona in care merg, sa respire". Cum sunt facute imaginile: `docs/05-pictura.md`, "Fete si corpuri vii (I13)". Aici: cand se schimba fata (`src/077-faces.js`).

- **Clipitul**: la 2 - 5.5 secunde (`blink`), cate o clipa (`blinkTime` 0.13 s), uneori de doua ori (`double`). Nu clipeste cand expresia are ochii ei.
- **Privirea**: cand merge, se uita incotro merge (sus, jos, in laturi). Pe loc, un erou se uita la un monstru treaz sau la George mai aproape de `lookFar` (520), altfel la prietenul lui; George se uita la eroul cel mai apropiat. Cand n-are la ce, arunca din cand in cand o privire intr-o parte (`lookAround`). Ochii sar la o privire noua doar dupa ce dorinta a tinut `lookHold` (0.3 s) si stau acolo cel putin `lookMin` (0.4 s): nu clipocesc.
- **Gura**: cand eroul vorbeste (vocea lui, `say`), gura urmeaza cat de tare se aude clipul, de 40 de ori pe secunda (`Snd.mouth`): sub `talkClosed` inchisa, pana la `talkHalf` pe jumatate, peste larg deschisa (a sau o). Pentru vorbirea fara clipuri (silabele), gura se deschide pe fiecare silaba. George isi deschide falcile (`roar`) cand ocheste si clantane din cand in cand din dinti.
- **Expresiile eroilor**, in ordine: cazut (asteapta prietenul): trist; ametit: ametit; dus de pasare: speriat; nivelul castigat: fericit; ataca (gheare, manusi, aruncare, lovitura): furios; George mai aproape de `scaredNear` (330) si nu ataca: speriat. Altfel ce s-a intamplat de curand: un diamant luat sau primit (fericit, `happyTime` 0.9 s), lovit (speriat, `hurtTime` 0.6 s).
- **Expresiile lui George**: lovit (`hurt`), ametit sau obosit (`dizzy`), cand ataca (`angry`); rade (`laugh`, `laughTime` 1 s) cand loveste un erou. Fara coroana (lupta mare castigata) ramane imaginea lui speriata, fara alte fete.
- **Corpul**: respira pe loc. In mers (4 decembrie 2026) fiecare personaj are un mers filmat cu Krea: picioarele trec unul prin fata celuilalt, bratele se misca. Pasii merg dupa drumul facut (`stride`), cel mult `walkMaxHz` pe secunda. Killer are un film pentru fiecare parte.
- Fata si corpul doar se deseneaza: nu schimba nimic in reguli.

## Update 5 decembrie 2026: iarna pe nivelul 1

Cererea proprietarei: "la level 1 fa sa ninga, sa fie zapada si sa si alunece unde e gheata ... la niste monstri sa le pui patine si schiuri si george cel rau sa arunce in ei cu zapada, iar daca nu ii nimeresc, unde a aruncat sa se faca gheata si ei sa cada". Mecanicile au fost aprobate inainte (caderea scurta; si monstrii fara patine cad pe gheata lui George). Codul: `src/079-winter.js`, reglajele: `CONFIG.winter` (`docs/03-config.md`), imaginile si filmele: `docs/05-pictura.md`.

- **Zapada.** Ninge pe tot ecranul (si in Lumea 3D). Copacii, pietrele, tufele si florile sunt cu zapada; pamantul e alb-lila, drumul e zapada calcata. Lacul are o margine de zapada si gheata. Pasii lasa urme care se sterg dupa 6 secunde. Regulile nivelului nu se schimba: aceleasi locuri, aceleasi stele, aceeasi cota.
- **Baltile inghetate** (`P.iceFixed`, 4 pe drum, nu langa start, cuib sau brad, nu sub un copac). Pe ele eroul alunecă: isi pastreaza viteza si se intoarce greu (`ice.grip`); in fuga alunecă si mai departe. Pe ele nu cade niciodata.
- **Bulgarii lui George.** Pe nivelul 1 tot ce arunca George (in lupta de la jumatate si in cea de la cuib) sunt bulgari (`snowKind`). Cercul de pe jos arata unde cad, ca inainte. Un bulgare care nimereste un erou il loveste ca oasele. Unul care nu nimereste pe nimeni face acolo o pata rotunda de gheata noua (`P.ice`), care se topeste dupa 20 de secunde (pe "Ușor" 12). In cuib, pe apa sau langa un erou nu se face gheata.
- **Caderea.** Un erou care calca pe gheata noua alunecă putin, cade pe fund si se ridica singur dupa 1.1 secunde (pe "Ușor" 0.75): filmul Krea al caderii lui. Nu pierde nimic, nu cere ajutor, nu are numaratoare. Cat sta jos nu poate fi lovit si nu are puteri; inca 2 secunde dupa ce se ridica nu mai poate cadea. Un erou cazut (care asteapta ajutorul), dus de pasare sau in racheta nu cade. Un erou pe care nu-l tine nimeni nu cade.
- **Patinatorii** (3: pinguinul si liliacul). Merg repede (235), in curbe largi: se intorc greu, asa ca un copil le poate iesi din cale. Pe gheata merg si mai repede. Daca intra intr-un copac sau o piatra in viteza, cad si stau ametiti 2 secunde: atunci se bat usor.
- **Schiorii** (3: baiatul si ciclopul). Merg in zigzag spre erou si lasa doua dare in zapada. La fiecare intoarcere incetinesc: momentul sa fie loviti.
- **Monstrii fara patine** (melcii copacilor, cei aruncati de George, Micul George) cad si ei pe gheata noua si stau ametiti 2 secunde. Copiii ii pot atrage pe gheata.
- Patinatorii si schiorii au aceleasi inimi si lasa aceleasi diamante. Pe nivelul 1 sunt doar 6 monstri la inceput, deci toti 6 au patine sau schiuri; ceilalti vin din copacii care lumineaza si de la George.
- Celelalte niveluri raman ca inainte.

## Update 5 decembrie 2026 (seara): monstrii mereu in miscare, George arunca des, melcii pe sanie

Cererea proprietarei: "monstruletii nu se misca iar george arunca o singura data cu bulgari. vreau monstruletii sa misune incontinuu, sa patineze, sa schieze, mai repede, mai incet, sa nu stea locului o secunda iar george sa arunce des cu bulgari si sa faca gheata - de ambele dati in runda. melcii sa aiba sanie. problema e ca Lola si Caine merg imediat spre ei si nu au timp sa se miste acum."

- **Monstrii nu stau niciodata pe loc** (`winterGear`, `CONFIG.winter.roam`). Patinatorii, schiorii si melcii pe sanie nu mai dorm. Cand niciun erou nu e aproape, misuna in jurul locului lor (pana la 520) si, daca un erou e la mai putin de 900, jumatate din drum spre el. Fiecare are pasul lui: la 1 - 2.6 secunde isi schimba viteza intre 0.6 si 1.45 din viteza lui. In primele 4 secunde ale nivelului misuna doar pe acasa si nu urmaresc pe nimeni (`roam.calm`), ca copiii sa se uite in jur. Cand un erou vine aproape, il urmaresc (cel mult 7 secunde), apoi misuna din nou. Dupa ce lovesc un erou, misuna 3 secunde fara sa-l urmareasca. Cine da de un copac, de o piatra sau de margine se intoarce dupa o jumatate de secunda. Locurile spre care aluneca sunt pe teren liber, fara nimic in cale (`glideFree`).
- Ce ii mai opreste: o cadere (patinatorul sau sania care intra in viteza intr-un copac, 1.6 secunde) si o lovitura de la erou.
- **Melcii pe sanie.** Melcii din copacii care lumineaza vin toti pe sanie (`b.gear = 'sled'`): o impingere, apoi alunecă mult si incetinesc, apoi iar o impingere. Si ei cad daca intra in viteza intr-un copac. Melcii de pe benzi coboara si ei pe sanie, de 1.5 ori mai repede (`laneSled`).
- **Lola si Caine** (`petGuard`, `petWinterSkip`; schimbat pe 11 decembrie 2026): pe nivelul de iarna apara la 300 de eroul lor (325 in rest). In primele 6 secunde ale nivelului nu ataca pe nimeni: copiii vad intai patinatorii. Apoi iau un monstru cazut oricand, unul care urmareste eroul dupa 0.6 secunde, iar unul care doar misuna cand vine la 230 de erou. Inainte (190, 2.5 secunde, niciodata unul care misuna) erau prea lenese: 2 atacuri pe minut, fata de 7 fara iarna. Acum bat cam 7 - 8 monstri pe minut si pornesc in mai putin de o secunda.
- **George arunca des** (`winterVolley`, `CONFIG.winter.volley`), in ambele lupte ale nivelului (la jumatate si la cuib): la 2.6 secunde (3.8 pe "Ușor"), cate 3 bulgari. Primul cade uneori unde merge un erou, ceilalti in jurul eroilor (160 - 520), unde lasa gheata. Arunca doar cand sta sau tinteste, nu cand sare, alearga sau e ametit. Asta e pe langa ce arunca oricum.
- Cel mult 10 pete de gheata noua deodata (`snowball.max`): cand sunt prea multe, cea mai veche incepe sa se topeasca.

## Update 11 decembrie 2026: apasarile nu se pierd

Cererea: „uneori eroii rămân fără puteri - nu funcționează nici x nici pătrat”. Proprietara a spus ca se intampla pe mai multe niveluri, tine cateva secunde, eroul merge normal, controllerele sunt pe Bluetooth.

Cauza: o apasare venita putin prea devreme era pierduta. Cele patru cazuri:
- Killer tine ✕ (incarca mingile) si apasa □: manusile nu porneau. La fel Boon cu □ (oasele) si ✕.
- □ apasat cat Boon se invarte (0.85 s): nu se intampla nimic. La fel ✕ cat Killer se invarte.
- ✕ apasat in pauza de dupa invartire: nu se intampla nimic.
- ✕ tinut apasat: o singura aruncare, apoi nimic cat timp butonul e tinut.

Intr-o simulare cu apasari ca ale unui copil asta dadea pana la 2 secunde fara niciun raspuns, cu eroul mergand normal.

Acum (`updateSpin`, `updateThrow`, `CONFIG.powers`):
- O apasare venita prea devreme e pastrata `buffer` secunde (0.9) si porneste puterea cand se poate (`h.spinBuf`, `h.throwBuf`).
- Cealalta putere apasata cat se incarca o aruncare trimite aruncarea pe loc, cu cat s-a incarcat, apoi porneste invartirea (`otherFires`).
- Butonul de aruncare tinut apasat: urmatoarea aruncare incepe sa se incarce cand cea de dinainte e gata (`holdRepeat`, `h.throwRearm`).
- Ca inainte: o apasare cu mingile (oasele) plecate si pauza in curs le cheama inapoi. O apasare din timpul unei ametelii lungi nu porneste puterea mult mai tarziu.

Test: `tests/puteri-apasari.js`.

## Update 21 decembrie 2026: Hotul de cadouri si sacalul lui

Cererea proprietarei: un monstru nou pentru nivelurile 1 si 2, iar pe nivelul 2 si cainele lui. Un Grinch nu se poate folosi (personaj protejat), asa ca e un personaj nou, facut cu Krea: Hotul de cadouri, verde, cu picioare foarte lungi, ochi rosii si limba albastra. Cainele lui e un sacal ciufulit, cu ochi portocalii, mic cat picioarele hotului. Proprietara a aprobat imaginile, mersul si regulile de mai jos ("aprob tot").

Cod: `src/0795-thief.js`, `CONFIG.thief`.

**Cadouri in loc de cristale** (`CONFIG.thief.gifts`, `giftOn`): pe nivelurile 1 (`glade`) si 2 (`robots`) monstrii scapa cadouri. `drawEgg` deseneaza o cutie cu funda (`drawGiftBox`), banda de sus si bara de progres au forma de cadou (`giftPath`, prin `itemPath`). Textele cu cristale au varianta `G:` in `STR` (`G:egg1`, `G:eggN`, `G:quota.*`, `G:pet.buy`); `T()` o ia intai pe aceasta cand `giftOn()`. Cota ramane 15 pe erou.

**Hotul** (`P.thief`, nivelurile din `CONFIG.thief.levels`):
1. Se plimba aproape de eroi (`thiefRoam`, `near`) si se opreste din cand in cand sa respire (`walkFor`, `restFor`).
2. Fura doar cadourile lasate pe jos de cel putin `wait` secunde (4), pana la `see` de el (`thiefGift`, `e.lie`). Nu ia nimic din buzunarele eroilor. Cat e George pe nivel, sta pe loc si nu fura.
3. Fiecare lovitura (rotire, minge, os; `thiefSwing`, `thiefBall`) scapa o parte din sac (`spillGifts`); a treia (`hits`) scapa tot ce a ramas. Atunci fuge (`fleeFor`) si se intoarce dupa `back` secunde (20), departe de eroi (`thiefSpot`). Intre doua lovituri trec cel putin `hitCool` secunde.
4. Nu raneste pe nimeni. Cadourile scapate conteaza din nou la cota (`goal`).
5. Deasupra lui se vede cate cadouri are in sac. Prima data cand il vad eroii, banda spune „Hoțul de cadouri!”; cand fuge, „A scăpat tot din sac!”.

**Sacalul** (`P.jackal`, `CONFIG.thief.jackal`, doar nivelul 2):
6. Sta langa hot. Dupa ce s-a odihnit (`rest`), fuge dupa un cadou lasat pe jos de `wait` secunde (2.5), il duce in gura si il da hotului (`q.sack++`).
7. O lovitura il face sa scape cadoul si sa fuga inapoi la stapan (`jackalHit`). Lola si Caine il vad ca pe un monstru (`petFoes`, `petAlive`, `petKill`); prins, udat sau in norul Lolei, doar scapa cadoul (nu arde, nu se face cenusa: `peeHit`, `ashStart`). Si un animal care trece pe langa el (`petHit`) il prinde.

**Imaginile** (`CONFIG.thief.films`): mersul hotului din profil (`anim_thief_walk`, un pas intreg = `stride`), respiratia (`anim_thief_idle`), lovitura cu cadourile care zboara din sac (`anim_thief_hit`), lovitura sacalului cu parul care zboara (`anim_jackal_hit`). Sacalul merge cu poza din profil (`jackal_side`) si sta cu poza din fata (`jackal`), cu `drawArtChar`: filmele lui de mers si respiratie se fac cand sunt credite Krea. Fara imagini (`CONFIG.look.art` oprit) nu exista hot; cadourile raman.

Nu s-a schimbat inca: replicile inregistrate de pe cartonasul de inceput al nivelurilor 1 si 2 vorbesc tot de cristale. Se inregistreaza din nou cand sunt credite Krea.

Test: `tests/hot.js`.

# Imbunatatiri cerute (2 decembrie 2026)

Lista de mai jos este doar o lista: nimic din ea nu e implementat inca. Fiecare rand are un numar (I1, I2, ...)
care ramane acelasi cand se lucreaza la el (comentarii in cod, mesaje de commit, alt capitol din `docs/`).

| Nr | Problema | Ce trebuie sa se intample | Unde se uita cine lucreaza la ea |
|---|---|---|---|
| I1 | Ghetutele verzi (ale lui Boon, de sub bradul de pe nivelul 1) nu se vad bine: partea alba e invizibila. | Ghetuta verde sa se vada intreaga, cu partea alba la fel de clara ca restul imaginii. | `art/krea-ref/ghetute-boon.jpg`, imaginea `boot_b` (`art/krea/`), `tools/pack-art.py`. Probabil o problema la eliminarea fundalului (alb tratat ca fundal). |
| I2 | Cand un erou ia racheta (nava spatiala) si e invincibil, stralucirea aurie din jurul lui acopera (spala) animalele (Lola, Caine) daca sunt aproape. | Stralucirea sa ramana vizibila doar in jurul eroului, fara sa acopere vizual un animal aflat langa el. | `h.boost` in `drawHeroFull` (`src/08-draw.js`, randul cu comentariul "the rocket: a golden shine AROUND the hero"), ordinea de desenare fata de `drawPetThing` (`src/076-pets.js`). |
| I3 | Raza de paza a animalelor (Lola, Caine) e prea mare. | Raza injumatatita fata de cea de acum. | `CONFIG.pets.guard` (`src/01-config.js`, acum 650; de dus la 325). |
| I4 | Cand vine George cel Rau, animalele nu trebuie sa il atace pe el (ramane neatins), dar trebuie sa atace inamicii pe care el ii arunca. | De verificat si, daca e nevoie, de reparat: Lola si Caine ataca tot ce arunca George (`georgeEnemies`), dar nu se duc niciodata dupa George insusi. | `petFoes`, `petTarget` (`src/076-pets.js`), `georgeEnemies`, `georgeNestThrows` (`src/075-duel.js`). |
| I5 | Cand Lola arunca o pisica, miscarea e prea rapida: nu se vede ce se intampla. | Zborul pisicii mult mai lent decat acum, ca sa se vada tot drumul: ghem la plecare, se intinde pe drum catre inamic, se ghemuie iar la intoarcere. Un inamic lovit de **doua ori** de pisica se transforma intr-un ciolan de carne (un desen diferit pentru fiecare fel de inamic), nu dispare dintr-o lovitura ca acum. | `CONFIG.pets.lola.kitSpeed`, `uncurl` (`src/01-config.js`); zborul pisicii si `petKill` (`src/076-pets.js`); nevoie de o stare noua de "lovit o data" pe inamic, in plus fata de `hurtSmall`. |
| I6 | Cand Caine face pipi, se intampla prea repede: nu se vede ridicarea piciorului, nici jetul. | Caine sa ridice un picior, iar jetul sa se vada clar de la el pana la inamic (nu doar o balta la picioarele inamicului); tot procesul mult mai lent decat acum. Un inamic lovit de **doua ori** ia foc (un desen/animatie de foc), nu dispare dintr-o lovitura ca acum. | `C.dog.pee`, `C.dog.reach` (`src/01-config.js`); starea `'run'`/`'pee'` in `petStep`, desenul lui Caine (`src/076-pets.js`); nevoie de o stare noua de "lovit o data" pe inamic. |

## Note pentru implementare

- I5 si I6 schimba regula "o lovitura de animal, inamicul moare" (valabila de pe 2 decembrie 2026, `docs/16-decizii.md`) doar pentru pisica Lolei si pipi-ul lui Caine: fiecare are acum nevoie de doua lovituri, cu o stare vizuala intermediara (ciolan / foc) intre ele. Restul regulii (nicio paza, fara diamante luate de animale, George exclus) nu se schimba.
- Fiecare "ciolan de carne" si fiecare "foc" trebuie sa arate diferit pentru fiecare fel de inamic (robot, melc, inamicii desenati de copii, Micul George), nu un singur desen refolosit peste tot.

# 19. Limitari

> **Din 18 noiembrie 2026 exista un singur joc: "Cea mai grea luptă".** "Bubu și Leo" a fost scos (vezi `16-decizii.md`, "Un singur joc"). Orice schimbare se face doar in "Cea mai grea luptă". Ce scrie mai jos despre primul joc, despre alegerea jocului sau despre "ambele jocuri" este istoric.

Ce nu a putut fi verificat si ce se stie ca lipseste. Cine preia jocul porneste de aici cand ceva nu se poarta cum e descris.

## Nu a fost verificat pe hardware real

Tot jocul a fost facut si testat intr-un mediu Linux, cu Chrome fara fereastra. Nu a existat niciun Mac si niciun controller real.

| Ce | Ce s-a verificat | Ce ramane de verificat |
|---|---|---|
| Doua DualShock 4 pe macOS | Controllere false prin `navigator.getGamepads`, cu aceeasi asezare a butoanelor (`standard`). | Ca Chrome pe Mac raporteaza ambele controllere ca `standard`, cu ✕ pe butonul 0 si OPTIONS pe 9. |
| Vibratia | Ca jocul cere vibratia (`vibrationActuator.playEffect`) la momentele potrivite. | Ca DualShock 4 chiar vibreaza in Chrome pe Mac. Daca nu, pagina controllerului spune "Acest controller nu poate vibra în Chrome." |
| Sunetul in difuzorul controllerului | Cu doua iesiri audio false: ca fiecare efect si fiecare cuvant ajunge in iesirea aleasa si nu in boxe (`sunete-controller.js`). | Daca Mac-ul vede DualShock 4 ca difuzor. Surse publice spun ca merge doar prin cablu USB, nu prin Bluetooth. |
| Vocea care citeste povestea | Ca jocul alege o voce `ro-RO` sau `en-*` daca exista. In mediul de test nu exista, deci apare "Fără voce în română". | Ca vocea Ioana (romana) exista pe Mac si se aude. Se adauga din Setari sistem, Accesibilitate, Continut vorbit. |
| Cum suna | Ca fiecare sunet porneste si varful nu depaseste 0.7. | Ca sunetele sunt placute, nu prea tari, nu prea incete. Nimeni nu le-a ascultat. |
| Viteza pe Mac | Fara placa video, pe aceeasi masina: 23.1 ms pe cadru dupa update, 21.6 ms inainte. Update-ul costa aproximativ 1.5 ms. | Pe Mac ar trebui sa fie mult sub 16.7 ms. Daca sacadeaza: `maxRenderWidth` 1600 sau 1280, apoi `decorPerLevel` mai mic. |
| Timpul de joc | Botii termina un nivel in 1 pana la 2 minute. | Cat dureaza pentru copii. Tinta este 6 minute pe nivel si aproximativ 45 de minute in total. |
| Textele in romana | Scrise de Claude, verificate pentru diacritice. | Citite de un vorbitor nativ, mai ales povestile nivelurilor si textele pentru copii. |

## Ce stii ca lipseste sau e imperfect

- Testele boss-ului si festivalului folosesc uneori scurtaturi (pozitii puse direct, stari fortate). Drumul complet a fost jucat de bot, dar nu in toate variantele (de exemplu un singur jucator pe Greu la boss).
- Ecranul complet nu poate fi pornit cu un buton de controller. Chrome cere o tasta sau un clic. Este o regula a browserului, nu se poate ocoli.
- Sunetul nu porneste pana la primul clic sau prima tasta. Tot o regula a browserului.
- Daca un controller se deconecteaza in timpul jocului, jocul se pune pe pauza si asteapta. Daca alt controller apasa ✕, il ia in locul celui pierdut.
- Salvarea este in browserul de pe acel Mac (`localStorage`). Alt browser sau alt calculator nu o vede. Stergerea datelor din Chrome o sterge.
- "Ecran complet: Da" in Setari arata starea reala a ecranului. Daca utilizatorul iese cu Esc, setarea devine "Nu".
- Documentatia descrie fiecare fisier, functie, valoare de reglaj, culoare, text, sunet si decizie. Nu are cate un rand de explicatie pentru fiecare linie de cod. Codul are comentarii la fiecare bloc si fiecare valoare neobisnuita.

## Update-ul din 13 noiembrie 2026: ce nu e verificat sau nu e facut

- Limba personajelor (60 de cuvinte) nu a fost ascultata de nimeni. Testul verifica doar ca fiecare cuvant porneste, ca sunt diferite si ca nu sunt prea tari.
- Lupta de la cuib e grea pentru boti pe ultimele niveluri: pe nivelul 6 dureaza in medie 104 s si eroii sunt loviti de 14 ori (lupta din mijloc: 48 s, 6 lovituri). Nu se stie cum e pentru copii. Reglaj: `duel.finalHp`, `finalSpeed`, `finalExtra`.
- Daca toti jucatorii stau in cuib in timpul unei lupte, paznicul asteapta si lupta nu inainteaza. E intentionat (altfel s-ar castiga stand ascuns), dar un copil singur poate sa nu inteleaga. Nu exista un indiciu pe ecran pentru asta.
- Ciori arunca 1 con in prima runda, 2 in rundele 2 si 3, 3 in ultimele doua. Cererea spunea "doua conuri deodata in ultimele 2 runde". Versiunea veche arunca deja 3 in ultima runda. De confirmat.
- Din specificatie nu s-au facut: optiunea "Personajele vorbesc" in Setari (exista doar `CONFIG.babble`); decor diferit pe fiecare nivel (broscute, spice, lampioane mici, scaieti, gaze); coroana si culoarea mai calda pentru paznicul de la cuib (e doar mai mare si scutura putin ecranul cand e suparat); conurile care ricoseaza din marginea cuibului (trec pe langa erou fara efect).
- Aproximativ o cincime din decor reactioneaza (iarba, trifoi, margarete, stuf, papadii, frunze, melci, buburuze). Restul (ciuperci, pietricele, tufisuri, betisoare, muschi) e pictat in fundal.
- Tinta de 14 ms pe cadru fara placa video nu e atinsa. Nu era atinsa nici inainte pe masina de test de acum (21.6 ms).
- `voc()` din `03-audio.js` foloseste o unda `sawtooth` trecuta printr-un filtru, pentru sunetele paznicilor. Exista dinainte de update. Regula 5 din `CLAUDE.md` cere sinus si triunghi. De ascultat si, daca e aspru, de schimbat in `triangle`.
- Captura `05-paznici-ataca.jpg` e din versiunea dinainte de decor.

## Cereri ambigue, asteptand confirmare

Vezi sectiunea "Intrebari deschise" din `20-update-urmator.md`.

## Bug cunoscut, nereparat: scrisul de sus acopera eroii

Semnalat de proprietara pe 16 noiembrie 2026. Masurat cu `tests/hud-acoperire.js`: bannerul de la inceputul unei lupte acopera un erou in jumatate din locuri, iar HUD-ul il acopera pe cel de sus in peste o treime din asezari cand eroii sunt departe unul de altul. Repararea e specificata in `24-sisteme-noi.md`, S6, si e prima etapa (E1) a update-ului urmator.

## Update-ul din 14 noiembrie 2026: ce nu e verificat sau nu e facut

- **Difuzorul unui DualShock 4 real.** Bug-ul "nu se aud sunetele personajelor" a fost gasit prin masuratoare: vocile erau de 10 pana la 15 ori mai incete decat efectele. Acum se aud tare in boxele calculatorului. Ca se aud si in difuzorul controllerului nu a putut fi verificat fara un controller. Conditia ramane cablul USB. Prin Bluetooth, macOS nu arata controllerul ca difuzor si browserul nu are alta cale.
- **Cum suna vocile noi.** Sunt mai tari si mai pline (cele mai tari cuvinte sunt acum cam cat tropaitul). Un limitator la iesire impiedica sunetul sa se rupa. Nimeni nu le-a ascultat. Daca sunt prea tari fata de muzica: "Sunete personaje" din Setari, sau castigul din `VOICES` in `03-audio.js`.
- **Cat de grea e regula ajutorului pentru copii.** Botii ajuta in 1 pana la 3 secunde. Un copil de 6 ani poate avea nevoie de mult mai mult ca sa ajunga la fratele lui, iar cel lovit sta in acest timp. Reglaje: `rescue.autoAfter`, `reachNear`, `reachFar`.
- **Durata celui de-al doilea joc.** Botul termina un nivel in 1 pana la 3 minute. Tinta de 45 de minute e reglata la fel ca in primul joc (`levelDuration` 360), nu masurata cu copii.
- **George cel Rău, cat de greu e.** Luptele sunt castigate de boti in toate cele 72 de situatii, in 11 pana la 114 secunde. "Mai greu de învins" e adevarat fata de paznicii primului joc (mai multe inimi, trucuri noi). Daca e prea greu sau prea usor pentru copii se vede doar jucand.
- **Desenele.** Boon, Killer si George sunt pictati dupa fotografiile desenelor, in stilul acuarela al jocului. Copiii pot vrea alte detalii. Pictorii sunt in `055-lupta.js`.
- **Butonul □ pe un controller real.** E butonul 2 in asezarea `standard`. Verificat doar cu controllere false.
- **Capturile 01 pana la 15** din `docs/capturi/` sunt dinainte de acest update.
- **Nu s-au facut**, din update-ul trecut: optiunea "Personajele vorbesc" in Setari, decor diferit pe fiecare nivel al primului joc.
- **`mini-lupte-bot.js`**: cand botul care ajuta ramane blocat intr-un obstacol mai mult de 6 secunde, testul il muta langa prieten. E o limita a botului (merge in linie dreapta), nu a jocului.

## Update 18 noiembrie 2026 (capitole): ce nu e verificat

- **Cum inteleg copiii ecranul Capitole.** Botii si testele merg pe el cu tastatura, cu controllere false si cu mouse-ul. Nu stim daca un copil de 6 ani intelege lacatul, stelele goale sau diferenta dintre "Continuă" si "Capitole".
- **Salvarea reala a copiilor.** Trecerea de la versiunea 3 e testata pe salvari scrise de test, nu pe salvarea de pe Mac-ul familiei. Totalul nu scade niciodata; de obicei creste putin (vezi `13-ecrane-si-meniuri.md`, "Trecerea de la versiunea 3").

## Update 18 noiembrie 2026 (banda de sus): ce nu e verificat

- **Eroii la cele doua capete ale unei harti inalte.** Cand distanta pe verticala dintre eroi trece de ~1390 de unitati si zoom-ul e deja la minim (0.6), banda si "amandoi eroii intregi pe ecran" nu mai incap deodata. Castiga banda: eroului de jos i se taie picioarele, cel mult 54 de pixeli. Masurat cu o socoteala facuta o data, ca in `hud-acoperire.js`: se intampla in 0 pana la 1.5% din perechile de celule alese la intamplare, si deloc cand eroii sunt impreuna. Daca deranjeaza, se poate cobori `minZoom` (`06-level.js`) si umple si marginile laterale cu culoarea de la marginea picturii.
- **Cum arata banda pe un ecran real.** Capturile sunt facute la 1920 x 1080. Scrisul e mai mic decat inainte (numele eroului 36 in loc de 44, dificultatea 22 in loc de 28, numarul de oua 52 in loc de 72). Pe televizorul sau laptopul familiei poate fi prea mic pentru cel de 6 ani. Se regleaza din `drawBadge` si `drawMidCard`.
- **Fasia de cer de deasupra lumii.** Se umple cu culoarea primului pixel al picturii. La nivelurile de noapte si la cel cu faleza culoarea e potrivita in capturi, dar nimeni nu a jucat asa, in miscare, pe un ecran mare.

## T2 (18 noiembrie 2026): ce nu s-a putut verifica

- **Cum se simte L3 pe un controller adevarat.** Apasarea stick-ului cere putina forta; un copil de 6 ani ar putea sa o apese din greseala cand impinge stick-ul tare, sau sa nu o gaseasca deloc. Daca se intampla des, `CONFIG.sprint.mode` poate deveni `'hold'`, sau fuga se poate muta pe alt buton.
- **Daca x 3 e prea repede** pentru hartile de acum (3200 x 1800). Se regleaza din `CONFIG.sprint.mult` si `maxSpeed`.
- **Daca fuga strica mini-luptele** (eroii se invart prea usor in jurul paznicului). `CONFIG.sprint.inDuel = false` o opreste acolo.
- **Cum suna `dash` si cuvantul "fug!"** pe boxele familiei si in difuzorul controllerului.
- **Daca urma si liniile de viteza se vad destul** pe jungla de noapte, care e deja plina de culori. Pe capturi se vad, dar nu e acelasi lucru cu un televizor.
- **Daca un copil intelege din iconita L3** ca trebuie sa apese stick-ul, nu sa-l impinga.
- **Daca ○ in loc de □ ii incurca** pe copiii care au jucat deja cu □ pentru ajutor.

## T3 (19 noiembrie 2026): ce nu s-a putut verifica

- **Daca jocul devine prea usor** acum, cand fiecare erou are si scut, si aruncare. Mai ales mini-luptele si lupta cu George. Se regleaza din pauzele celor doua puteri (`cooldown`).
- **Daca cei doi copii isi dau seama singuri** ce face □, dupa indiciul de pe nivelul 1.
- **Daca oasele se vad destul** peste jungla de noapte (arcul turcoaz ajuta, dar ecranul e plin de culori).
- **Cum se simt cele trei batai de vibratie** pe un controller adevarat, fata de vibratia continua a ghearelor.
- **Daca manusile intinse acopera prea mult** din ce e in jurul lui Killer.
- Cum suna `bone`, `tock` si `gloves` pe boxele familiei.

## T4 (19 noiembrie 2026): ce nu s-a putut verifica

- **Daca 10 secunde sunt destule** pentru cei doi copii pe hartile de acum (3200 x 1800). Cu fuga (L3) drumul e de trei ori mai scurt, dar nu stim daca cel mic o foloseste cand e graba. Daca nu ajung, se creste `CONFIG.rescue.limit`.
- **Daca pierderea progresului supara.** La reincepere se pierd cristalele si stelele nivelului. Rezultatele nivelurilor dinainte raman.
- **Daca reincepe prea des in luptele mari**, unde eroii sunt loviti mai usor.
- **Daca "apasati amandoi ○ deodata" e inteles** ca o joaca in doi, nu ca o pedeapsa. Nivelul nu mai reincepe (2 decembrie 2026); copiii trebuie sa stie ca nu pierd nimic.
- Cum se simt vibratiile de fiecare secunda pe un controller adevarat, mai ales cele dese din ultimele 3 secunde: pot deveni suparatoare.
- Daca lumina de pe margini se vede destul pe televizorul familiei, peste jungla de noapte.

## T14.1 (22 noiembrie 2026)

- Nivelurile 7 - 12 nu exista inca; `perLevel` are deja cifrele lor.
- Nimic din joc nu se schimba pentru erou: luarea ouului cu cota e T14.2.
- Numarul de oua pe nivel difera cu 1 - 2 de tabelul din `27-cota-de-oua.md` (rotunjire pe val). Daca proprietara vrea cifre exacte, valurile trebuie sa imparta restul.

## T14.2 (22 noiembrie 2026)

- Balonul "Plin!" e un cartonas mic (`drawHints`), verificat doar prin test, nu cu ochii pe un ecran real. Nu e verificat pe un Mac cu controllere si copii.
- Nu exista inca modul de a da oua prietenului (L1, T14.4): un erou plin trebuie sa lase oul pe jos, iar celalalt sa vina dupa el.
- Nivelul inca se termina ca inainte (T14.5 muta sfarsitul pe cota).

## T6.1 (21 noiembrie 2026): ce nu s-a putut verifica

- **Cum arata `lit()` pe personaje adevarate.** A fost verificat pe trei forme rotunde de proba. Boon, Killer si George au forme compuse din multe bucati; abia la T6.4 se vede daca lumina sta bine pe ele.
- **Daca gradientul liniar e destul de ieftin** cand sunt zeci de obiecte pe ecran. `lit()` face un `createLinearGradient` la fiecare chemare. Masurat abia cand sunt pictori adevarati care il folosesc (T6.4 incolo); daca nu e, gradientele pot fi tinute intr-un sprite.
- **Daca umbra aruncata (mutata cu `0.35 x inaltime`) e prea lunga** pentru obiectele inalte si subtiri. Pe cele rotunde de proba arata bine.
- **Daca banda de lumina de margine (5 pixeli, taiata la jumatate)** se vede pe obiectele mici. Pe cele de proba, de 200 - 300 de unitati, da.
- Cum se vad toate astea pe televizorul familiei, peste jungla de noapte.

## T6.2 (21 noiembrie 2026): ce nu s-a putut verifica

- **Cum arata materialele pe eroi adevarati.** S-au vazut pe forme rotunde de 200 de unitati. Un os de Boon are 30 - 60, iar la acea marime porii (0.8 - 1.9 unitati) si cusaturile (1.5) pot iesi sub un pixel.
- **Cusaturile pe forme alungite.** Sunt conturul micsorat in jurul mijlocului, deci la o forma foarte lunga si subtire (o coada, o curea) nu sunt la 4 unitati de margine peste tot. Pe forme rotunde da.
- **Daca modelul ramane drept cand eroul se roteste.** Un pictor care roteste (`c.rotate`) roteste si textura. Nu e un defect, dar nu s-a vazut pe un erou.
- **Cat costa `fillRect` cu model** cand sunt zeci de obiecte pe ecran. Masurat abia cand pictori adevarati folosesc materialele (T6.4 incolo).
- **Tesatura de la `fabric`** (alpha 0.08, cum cere S7.2) se vede foarte slab: din ea se vad mai ales cusaturile. Daca nu e destul, se creste alpha-ul.
- Cum se vad toate pe televizorul familiei, peste jungla de noapte.

## T6.3 (21 noiembrie 2026): ce nu s-a putut verifica

- **Cum arata pe obiectele adevarate** (poduri, usi, robotii, vulcanul). S-au vazut pe forme rotunde de 200 de unitati. Nodurile si niturile sunt pe un cadru fix al cutiei: pe o scandura foarte lunga si subtire pot cadea prea aproape de margine.
- **Luminarea din jurul lavei** (spec: "lumineaza") nu exista inca: `lit()` taie la contur. Se rezolva cu un strat in afara formei, in pictorul vulcanului (T6.4).
- **`leaf`, nervurile** merg pe verticala (varful in sus). O frunza intinsa pe orizontala (nufar) cere un parametru de directie, neadaugat.
- **Piatra:** muschiul are aceeasi culoare peste orice piatra. Pe o piatra verzuie se pierde.
- **Costul** a zeci de obiecte cu material pe ecran, la fel ca la T6.2: masurat cand pictorii le folosesc.

## T6.4 (22 noiembrie 2026): ce nu s-a putut verifica

- **Daca un copil isi recunoaste desenul.** Foaia de personaje e alaturi de cea veche (`capturi/24-personaje-comparatie.jpg`). Formele si culorile sunt aceleasi, dar parerea copiilor nu o poate da un test.
- **Cum se vad in joc, pe televizor.** In jungla de noapte, la marimea din joc (scara 1), solzii si cusaturile se vad slab; umbra aruncata abia se vede pe fundalul inchis. S-au vazut doar pe capturi SwiftShader.
- **Costul pe un Mac real.** Masurat doar in SwiftShader: 4,6 ms pentru cei trei pictori singuri (2 ms inainte), un nivel intreg cam la fel ca inainte.
- **Umbrele din fuga** deseneaza tot eroul de trei ori (cu `lit()`). S7.7 cere cate 3 `drawImage` pe erou: se rezolva la T6.5, odata cu miscarea.
- **George cazand in arena** se roteste: lumina se roteste cu el. Dureaza o clipa.
- **Bubu si Leo** folosesc inca `drawEye` vechi (neschimbat). Nu se mai joaca.


## T6.5 (22 noiembrie 2026): ce nu s-a putut verifica

- **Cum se simte miscarea pe ecranul mare, la 60 de cadre reale.** S-a vazut pe GIF (15 cadre pe secunda) si pe capturi.
- **Coada cand eroul merge in sus sau in jos pe ecran:** se ridica dupa viteza, oricare ar fi directia. Nu s-a vazut daca arata ciudat la mers vertical.
- **George in arena:** arcul cozii e pas cu pas in desen; daca desenul se sare (pauza, alt ecran), primul pas e limitat la 0,05 s.
- **Urmele din fuga** au rezolutia 1,25: pe un ecran 4K pot parea putin moi. Sunt transparente si dureaza 0,12 s.
- Ecranele de meniu (start, final) nu dau coada: acolo coada sta, doar leganatul vechi o misca.

## T6.6, T6.7 (22 noiembrie 2026): ce nu s-a putut verifica

- **Cum arata pe nivelurile 7 - 12.** Nu exista inca. S-au vazut doar pe 1 - 6, cu `preview`, cu ambianta implicita a noptii (`#C4BCEE`). Fiecare nivel nou isi va avea `ambient` si, eventual, lucrurile lui din fata.
- **Lumina e "adaugata", nu "data inapoi"** (vezi `16-decizii.md`). Pe o ambianta foarte deschisa (zi), luminile se vad putin.
- **Pe un Mac real** marirea unui canvas mic ar fi probabil ieftina (placa video o face singura); masurat doar in SwiftShader. Daca vreodata se vrea harta din specificatie, se poate incerca acolo.
- **Planul din fata e subtil**: lucrurile sunt doar la margini (150 de unitati pe laturi, 100 jos), iar pe o noapte inchisa se vad mai ales prin margine.
- **Banda de cartonase** nu mai are hartia peste ea pe nivelurile cu harta: e putin mai alba.
- Ecranele dintre niveluri (intrare, final de nivel) pastreaza vinieta veche.

## T6.8 (22 noiembrie 2026): ce nu s-a putut verifica

- **Ochii robotilor, lava, cristalele din pereti**: nu exista inca (T9 - T11). Mecanismul exista (`L.lights` cu `glow`), dar nu s-a vazut pe ele. Halourile s-au vazut pe torte, felinare, stele si cristalele tronului.
- **Scanteile vulcanului si sporii pesterii** s-au verificat doar ca miscare (directie si viteza), nu pe nivelurile lor: `volcano` si `cave` nu exista.
- **Apa s-a vazut doar pe nivelurile 1 - 6** (lac, rau), cu `preview`. Lacul din T8 are alte forme si o pluta.
- **Costul e la limita**: tot cadrul nou (T6.6 - T6.8) e cam 20% peste cel vechi in SwiftShader, cu zgomot de 2 ms intre rulari. Pe un Mac cu placa video nu s-a masurat.
- **Oglindirea** se face din pictura de la incarcare: lucrurile care se misca (eroi, copaci care se leagana) nu se oglindesc.
- Apa veche (nivelurile 1 - 6 fara `preview`) a ramas cu clipirea veche, nemodificata.

## T14.3 (22 noiembrie 2026)

- L1 se aprinde la apasare (`gP`), dar nu face nimic inca: actiunea (ouul pentru prieten) e in T14.4.
- Desenul lui L1 in testerul de controller e o pastila simpla cu litere, nu o iconita pictata. Se poate schimba daca proprietara vrea.

## T14.4 si T14.5 (22 noiembrie 2026)

- Oul in zbor, balonul "Apropie-te de {0}!" si bannerul `need` nu au fost vazute pe un ecran real, nici cu controllere si copii.
- Numarul eroului nu se clatina inca (insigna e in T14.7); `h.numT` e pregatit.
- Nu exista ajutor automat: daca nimeni nu da oua, jocul asteapta in cuib pana intervine un copil (T14.6).
- Cand un jucator intra in mijlocul nivelului, oul in plus nu se muta inca (C14, T14.6).

## T14.6 (22 noiembrie 2026)

- **Greseala reparata din T14.4**: balonul "Apropie-te de {0}!" folosea `h.farT`, care era deja timerul "sunt departe unul de altul" din `updatePlay` (cel care face eroul sa-si strige prietenul). `updatePlay` il punea pe 0 la fiecare cadru cat eroii erau mai aproape de 1200 de unitati, deci balonul se stergea imediat si nu se vedea niciodata, iar strigatul "unde esti?" se amana. Campul nou se numeste `tooFarT`. Lectia pentru orice camp nou pe erou: `grep` intai, cum cere `CLAUDE.md`.
- Ajutorul automat n-a fost vazut la viteza adevarata (120 de secunde); testul a folosit 3 secunde.
- Bannerul `quota.auto` nu are inca o imagine langa text (celelalte bannere au).
- Nu s-a verificat nimic pe un Mac cu controllere si copii. In special: daca un copil de 6 ani intelege ca prietenul i-a trimis un ou.

## T14.7 - T14.9 (22 noiembrie 2026)

- Insigna, bannerele si ecranul de sfarsit nu au fost vazute pe un Mac, cu controllere si cu copii; doar in capturi de ecran.
- Butonul L1 al unui controller adevarat (butonul 4) a fost incercat doar cu controllere false.
- Interactia dintre oul dat cu L1 si mingile aruncate nu a fost incercata cu copii.
- Numarul de oua pe nivel urmeaza valurile (ex. 21 pe nivelul 1, nu 22): intrebare deschisa pentru proprietara.

## T14.10 (22 noiembrie 2026)

- Botii joaca, dar nu joaca *ca niste copii*: `balanseaza()` cheama `giveEgg` direct, nu apasa L1 la momentul potrivit. Daca butonul L1 al unui controller adevarat nu ajunge la joc, testele nu prind asta.
- `nivele-bot-mers.js` joaca singur, deci drumul in care doi copii isi impart diamantele pe un nivel intreg nu e mers cu adevarat de nimeni; `joc-complet-bot.js` il face, dar mutand eroii direct.
- Numarul de diamante pe nivel urmeaza valurile (21 pe nivelul 1, nu 22): intrebare deschisa pentru proprietara, vezi `28-t15-george-de-doua-ori.md`, G3.
- Nimic din cota nu a fost incercat pe un Mac, cu controllere, cu copii. Lucrurile pe care nu le poate spune niciun test sunt in `27-cota-de-oua.md`, C11: daca cel de 6 ani intelege ca a primit un diamant, daca cel de 8 ani da din proprie initiativa, si daca cele doua minute pana la ajutorul automat sunt prea multe.
## T15 (22 noiembrie 2026)

## T6.9 (22 noiembrie 2026): ce nu s-a putut verifica

- **Cum se simte pe controller.** Oprirea de 0.06 s si apropierea de 4% s-au masurat (cadre, zoom), dar daca "se simt" bine cu un DualShock in mana nu se poate sti de aici. Se regleaza din `look.freeze` si `look.kick`.
- **Mecanismele nu exista inca** (T7): `mechMove` si `mechClick` sunt verificate pe functii pure si pe un clic, nu pe un pod sau o poarta adevarata. Poarta care se deschide si bolovanul care cade nu cheama inca `bigHit` (nu exista).
- **Anticiparea lui George** e doar in lupta de pe arena (si in cea din copac); paznicii din mini-lupte nu se trag inapoi (S7.6 cere asta doar pentru George si pentru mecanisme).
- **Zguduirea** a ramas cum era, deci la o lovitura mare se aduna: oprire, zoom si zguduire. Daca pare prea mult, se opreste una din ele din `CONFIG.look`.

## T6.10 (22 noiembrie 2026): ce nu s-a putut verifica

- **Intrebarea 8 din S7.8** (copilul isi recunoaste desenul in Boon, Killer, George): numai copiii pot raspunde. De aratat lor `capturi/24-personaje-comparatie.jpg` si `capturi/24-final-ro-3.jpg`.
- **Timpul pe un Mac si pe televizorul familiei.** Bugetul de +20% e masurat sub SwiftShader (procesor, fara placa video), cu zgomot de ±2 ms. Valorile reale pe Chrome/macOS pot sa difere; raportul ar trebui sa fie mai mic acolo, dar nu s-a masurat.
- **Gradientii vechi.** Codul vechi de desen (nivelurile 1 - 6 fara `preview`, `drawBubu`, `drawLeo`) are inca in jur de 40 de `createRadialGradient` pe cadru. Lista din `stil-grafic.js` acopera doar functiile stilului nou.
- **Pixelii gri** se cauta doar cu R = G = B. Un gri cu o nuanta usoara de culoare nu e prins (vezi `17-testare.md`, "Limita cunoscuta").

- Toate cifrele din T15 (`fieldEnemies`, `midThrows`, `nestEnemies`, `enemyHp`, `chaseSpeed`, `minT`) sunt puncte de pornire. Nu au fost incercate cu copii.
- Botii au nevoie de 40 - 90 de secunde pe nivel ca sa invinga 30 de inamici; doi copii vor avea nevoie de mai mult. Nu stim daca 30 de inamici pe nivel se simt ca un joc sau ca o corvoada.
- In lupta de la cuib, George sta langa cuib si arunca inamicii langa eroi, oriunde ar fi ei. Daca eroii sunt departe, lucrurile zboara peste toata harta.
- Melcii din copaci folosesc desenul melcilor de pe benzi, care merg mereu in jos; un melc care urmareste un erou spre stanga sau dreapta tot "in jos" pare ca merge.
- Micul George e mic (0.42 din George). Pe un televizor mare poate fi greu de vazut; marimea se schimba in `drawMiniGeorge`.
- Pe primele 20 de secunde (`minT`), daca echipa are deja jumatate, bara de sus arata `× 0` pana vine George.
- Nimic nu a fost incercat pe un Mac, cu controllere, cu copii.

## T7 (26 - 27 noiembrie 2026): ce nu s-a putut verifica

- **Daca un copil de 6 ani intelege placile fara ajutor.** Botii stiu unde e placa lor (`mechSteps`). Un copil vede placa cu urma lui si, dupa 40 s, cercul "Al tău". Nu stim daca ajunge.
- **Daca 5 secunde la poarta B sunt destule fara fuga.** Botul trece in 5 s mergand, dar pe drumul cel mai scurt si fara sa se uite in jur. Pe "Ușor" sunt 8 s.
- **Cum se simt vibratiile** placii (`rumble(k, 0, 0.4, 60)`), ale cuștii si ale portii, in mana, pe un DualShock 4.
- **Cum suna clopotelul** placii si cele sapte note ale podului, pe difuzoarele unui Mac.
- **Daca balansoarul ii face sa rada** si daca nu ii tine prea mult pe loc.
- **Ordinea capitolelor**: lupta mare vine acum dupa nivelul 7 si se va muta singura dupa nivelul 12. Sala Tronului (T11 - T12) nu exista inca; pana atunci Arena lui George e lupta de la capat.

## Vocile eroilor (T13)

- Vocile sunt AI pentru adulti (ElevenLabs) sau voce de copil (Seed Audio) care "se joaca de-a dinozaurii": sunetul nu e un copil real.
- Taierea clipurilor a trecut verificarea de durata, dar nu a fost ascultata replica cu replica.
- Difuzorul controllerului functioneaza doar prin USB pe Mac.
- Replicile in romana apar si in modul englez (cuvantul spus ramane la fel, traducerea se schimba).

<!-- GENERAT AUTOMAT de tools/gen-docs.js. Nu edita de mana: ruleaza din nou scriptul. -->

# Anexa A. Toate functiile

Fiecare functie, functie sageata si metoda din cod, in ordinea din fisier. Coloana "Comentariul din cod" este textul scris chiar langa functie. Explicatiile pe larg sunt in capitolele din docs/.

Total: 897 intrari.

## 01-config.js

Nicio functie.

## 015-lang.js

| Linia | Nume si parametri | Tip | Comentariul din cod |
|---|---|---|---|
| 8 | `isLupta()` | functie sageata |  |
| 12 | `applyGameConfig()` | functie | Puts the chosen game's own heroes, villain and boss values into CONFIG. |
| 15 | `TG(id, k, ...a)` | functie | A text of one of the two games, whichever game is being played (for the screen where the game is chosen). |
| 29 | `playerOf(k)` | functie sageata | which player (0 or 1) plays hero k |
| 358 | `T(k, a, b)` | functie | T('key') gives the text in the chosen language. {0} and {1} are filled in from the extra arguments. In the second game a text with the key 'L:key' takes the place of 'key' (its own title, its own words for crystals...). |
| 366 | `lvlName(def)` | functie sageata |  |
| 368 | `lvlTalk(def)` | functie sageata | {0} = how many goals the boss needs |
| 369 | `eggWord(n)` | functie sageata |  |
| 371 | `keyName(code)` | functie | Readable name of a keyboard key, for the "choose the keys" screen. |

## 02-core.js

| Linia | Nume si parametri | Tip | Comentariul din cod |
|---|---|---|---|
| 8 | `clamp(v, a, b)` | functie sageata |  |
| 9 | `lerp(a, b, t)` | functie sageata |  |
| 10 | `dist(ax, ay, bx, by)` | functie sageata |  |
| 11 | `ease(t)` | functie sageata |  |
| 12 | `easeOut(t)` | functie sageata |  |
| 15 | `easeBack(t)` | functie sageata | easeBack (T6.9): goes to 1, goes past it by 8% and comes back. t in 0..1 -> 0..1.08..1. A bridge, a gate or a raft that stops "with weight" uses it instead of easeOut. (The overshoot of 1 + (c+1)(t-1)^3 + c(t-1)^2 is 1 + c*s^2/3 with s = 2c/(3(c+1)): 8% for c = 1.5.) |
| 19 | `mechMove(t, dur, pull)` | functie | The way of a mechanism (a bridge, a gate, a raft) as a fraction: first it pulls back by `pull` (6%) for CONFIG.look.anticipate seconds (0.15), then it goes to 1 in `dur` seconds with easeBack (it passes 1 by 8% and settles). t = seconds since it was told to move. 0 at the start, -pull at the end of the pull-back, 1 at the end. |
| 26 | `rng(seed)` | functie | small seeded random generator |
| 35 | `hash(s, i)` | functie sageata |  |
| 38 | `hex(h)` | functie |  |
| 43 | `rgba(h, a)` | functie |  |
| 44 | `mix(h1, h2, t)` | functie |  |
| 49 | `shade(h, t)` | functie sageata | darker = toward warm violet, lighter = toward cream. Never gray or black. |
| 60 | `blobPath(c, x, y, rx, ry, seed, wob, n)` | functie |  |
| 76 | `wash(c, x, y, rx, ry, col, o)` | functie | Watercolor wash: a few translucent layers plus a soft darker rim where pigment pools. |
| 95 | `puff(c, x, y, rx, ry, fill, seed, edge, wob)` | functie | Opaque painted shape for characters: solid fill with a soft colored rim. |
| 100 | `soft(c, x, y, rx, ry, col, alpha, seed)` | functie |  |
| 134 | `lit(c, path, col, o)` | functie | ---- One object with volume, in the new look (docs/24-sisteme-noi.md, S7.1) ---- Five layers, always in this order: the cast shadow that glues the object to the ground, the dark contact line under it, the shape itself with a gradient, the rim light that lifts it off the background, and a gloss spot on shiny materials. Every painter of the new look goes through here, so the one light (KEY from the upper left, FILL from the lower right) falls the same way on everything. c the context path a function (c) that builds the contour: one closed path. It is called a few times col the color of the object o x, y where the object stands on the ground: the middle of its base w, h how wide and how tall it is. The shadow and the gradient are built from these gloss 0 to 1, how shiny the material is. 0 = no gloss spot at all. Left out: the gloss of the material mat the name of a material (see MATERIALS below), or a painter (c, o, path) of your own. It is called inside the shape, over the gradient, and cut to the contour seed for the hand-painted wobble of the gloss spot shadow false = no cast shadow (things that do not stand on the ground: a thrown bone, a cloud, a part of a hero: the hero has one shadow of his own, castShadow()) rim how wide the rim light is (5 when left out). Small parts (a leg, a finger) need a thinner one, or the two rims cover the whole part rimA how strong the rim light is, 0 to 1 (1 when left out). The many parts of a hero take less, or every leg and finger gets a pale outline lite true = only the gradient (and the gloss): no clip, no material, no rim light. For the many small parts of a hero (a leg, an arm, a sleeve): the clip and the two rims cost more than the whole old painter, and on a part a few pixels wide they show nothing flip -1 when the painter has mirrored the drawing (c.scale(-1, 1)). Left out: read from the transform. The light must stay on the upper left of the screen, whichever way a hero looks The rim light is painted by stroking the same path a little moved, inside the clip of the shape: moved down-right it shows along the upper-left edge (KEY), moved up-left along the lower-right one (FILL). No createRadialGradient, no createPattern, no shadowBlur: this runs on every frame (S7.7). |
| 156 | `litGloss(c, x, y, w, h, gloss, seed, fl)` | functie |  |
| 171 | `castShadow(c, x, y, w, h, seed, k)` | functie | The two shadows of S7.1 for anything that stands on the ground (lit() uses them, and so does every hero, who is made of many parts but has one shadow). x, y = the middle of the base, w, h = how wide and tall the thing is. h only decides how far to the lower right the shadow falls: a hero passes less than his height, so his shadow starts at his feet instead of lying beside him. k (0 to 1) = how strong: a hero in the air has a smaller, paler shadow and no contact line. 1. cast shadow: pushed to the lower right because the light comes from the upper left, and flattened. 2. contact shadow: the short dark line right under the base, so the object does not float. |
| 196 | `matOf(m)` | functie |  |
| 204 | `matPattern(key, w, h, paint)` | functie | The pattern of a tile of w x h units. sprite() paints at double size, so the pattern is shrunk by half to be w x h again. |
| 217 | `matFill(c, pat, o, alpha, part)` | functie | Fills the box of the shape with a pattern. part 'back' = only its left half: the back of a hero, who faces right (the painters flip the whole hero, so "left" is always the back). |
| 225 | `paintScaleTile(c)` | functie | scale: little half circles in rows that are shifted by half a scale. The tile repeats without a seam (every scale is also drawn one tile away) |
| 234 | `paint(c, o)` | metoda |  |
| 242 | `paintWeaveTile(c)` | functie | fabric: a very fine weave (lines that cross) and, 4 units inside the edge, a line of stitches |
| 248 | `paint(c, o, path)` | metoda |  |
| 264 | `paint(c, o)` | metoda |  |
| 275 | `paintPoreTile(c)` | functie | bone: almost smooth. A few small pores, and one crack with a pale edge beside it. The tile is big (64 x 64) and the pores sit at random, in lone ones and in little groups: a small tile repeats like a grid |
| 286 | `paint(c, o)` | metoda |  |
| 302 | `paintGrainTile(c)` | functie | wood: long grain lines that wiggle a little, a couple of knots, and lighter plank ends |
| 313 | `paint(c, o)` | metoda |  |
| 330 | `paintScratchTile(c)` | functie | metal: bands of light (light, dark, light), little rivets with a shadow, and fine pale scratches |
| 339 | `paint(c, o)` | metoda |  |
| 356 | `paintBlotchTile(c)` | functie | stone: big irregular blotches in two tones, cracks, and moss low down |
| 366 | `paint(c, o)` | metoda |  |
| 386 | `paint(c, o)` | metoda |  |
| 388 | `pt(i)` | functie sageata |  |
| 404 | `paint(c, o, path)` | metoda |  |
| 422 | `paint(c, o)` | metoda |  |
| 443 | `paintWaveTile(c)` | functie | two thin wavy lines; each makes whole turns across the tile, so it repeats without a seam |
| 455 | `fillWaves(c, path, t, sa, sb)` | functie | The two rows of waves over the shape `path` (a Path2D in the same coordinates). The pattern is made once (matPattern); a frame only moves it (setTransform): no createPattern while drawing. |
| 465 | `paint(c, o, path)` | metoda |  |
| 476 | `brushLine(c, pts, width, col, alpha, seed)` | functie | A wobbly brush line through points. |
| 490 | `makeCanvas(w, h)` | functie |  |
| 493 | `topColor(cv)` | functie | The colour of the very first pixel of a painting: the sky at the top. Used to fill the strip above the world when the camera looks a little higher than the painting goes (docs/24-sisteme-noi.md, S6). |
| 500 | `makePaper()` | functie |  |
| 507 | `samp(arr, w, u, v)` | functie sageata |  |
| 532 | `makeOverlay(tint, tintA, vig, night)` | functie | Per-scene overlay = paper + warm light tint + soft violet-brown vignette. |
| 548 | `skyCols(t)` | functie |  |
| 556 | `paintSky(c, x, y, w, h, t, seed, o)` | functie |  |
| 582 | `paintNightSky(c, x, y, w, h, seed, o)` | functie | The sky of the second game: night, a big moon, stars and northern lights in the seven rainbow colors. |
| 607 | `paintMountains(c, x, yBase, w, hgt, seed)` | functie | Two rows of pointed mountains with pale snow on top, for George's arena. |
| 623 | `paintHills(c, x, yBase, w, hgt, t, seed, cols, night)` | functie | Layered distant hills along a horizon line. night = the colors are used as they are (no afternoon haze). |
| 642 | `setFont(c, size, title, weight)` | functie | Text. No black outlines: a soft cream halo and a warm shadow instead. |
| 645 | `text(c, str, x, y, size, col, o)` | functie |  |
| 658 | `wrapLines(c, str, maxW, size, title)` | functie |  |
| 670 | `iconX(c, x, y, r, pulse)` | functie | The ✕ button as a painted icon (blue cross on a cream disc). |
| 680 | `iconSq(c, x, y, r, pulse)` | functie | The □ button as a painted icon (pink square on a cream disc): help the friend. |
| 690 | `iconL1(c, x, y, r, pulse, label)` | functie | L1: give an egg to the friend. A cream disc with a lilac rim and the letters L1 (the shoulder button). label: another shoulder button (iconL2). |
| 700 | `iconL2(c, x, y, r, pulse)` | functie | L2: call the pet (I10). The same disc as L1. |
| 703 | `iconO(c, x, y, r, pulse)` | functie | ○: help the friend. Same shape as ✕ and □, in the warm coral of the ○ button. |
| 713 | `iconL3(c, x, y, r, t)` | functie | L3: the cap of the left stick with the letter L and a little arrow pressing it down. |
| 727 | `richText(c, str, x, y, size, col, o)` | functie |  |
| 741 | `starPath(c, x, y, r, rot)` | functie |  |
| 752 | `sprite(key, w, h, paint)` | functie | Things that never change are painted once and then stamped: much faster per frame. |
| 757 | `card(c, x, y, w, h, col, seed)` | functie |  |
| 762 | `paintCard(c, x, y, w, h, col, seed)` | functie |  |
| 765 | `p(dx, dy, sc, fill, a)` | functie sageata |  |
| 791 | `artOk(n)` | functie sageata |  |
| 792 | `artOn()` | functie sageata |  |
| 793 | `artReady()` | functie sageata |  |
| 796 | `drawArt(c, n, x, y, h, ax, flip)` | functie | A picture standing on (x, y): its bottom at y, ax = where its foot is across its width (0.5 = the middle). h = how tall it is drawn. flip = -1 mirrors it. |
| 804 | `drawArtFrame(c, name, i, cw, ch, x, y, h, stand, floor, flip, alpha)` | functie | One frame of a filmed movement (art/krea/anim_*): the picture is a sheet of cells cw x ch pixels, row after row; frame i has its ground point at (x, y). In a cell the standing animal is `stand` pixels tall and has `floor` pixels under its feet; h = how tall the standing animal is in the world. |
| 813 | `drawArtChar(c, n, x, y, o, h, ax)` | functie | A character as a Krea picture, with simple movement: a little hop and a sway while walking, breathing while still, squash and stretch, and a wobble when dizzy. o = the same options the painted heroes get (heroOpts). |

## 03-audio.js

| Linia | Nume si parametri | Tip | Comentariul din cod |
|---|---|---|---|
| 6 | `Snd(()` | functie sageata | SOUND: everything is generated with the Web Audio API. Sine and triangle waves, low-pass filters, a soft generated reverb. |
| 14 | `mtof(m)` | functie sageata |  |
| 18 | `toSpeaker(a, node)` | functie | The last thing before any speaker: a limiter. A loud word, a stomp and the music at the same moment would otherwise go over what a speaker can play and sound harsh (clipping). Measured by tests/sunete-limita.js. |
| 24 | `init()` | functie |  |
| 39 | `send(bus, g)` | functie sageata |  |
| 42 | `bed(type, f, q)` | functie sageata | two soft noise beds for the ambience: water and wind |
| 47 | `nbuf(c)` | functie |  |
| 52 | `impulse(sec)` | functie | soft room: decaying, low-passed noise |
| 60 | `applyVol()` | functie |  |
| 67 | `applyAmb()` | functie |  |
| 75 | `smallUp(bus, f)` | functie sageata | A controller's speaker is tiny: it cannot play low notes. On such a speaker (bus.small) anything low goes one or two octaves up. |
| 76 | `osc(bus, type, f, t, g, att, dec, o)` | functie |  |
| 94 | `noise(bus, t, g, att, dec, type, f, f2, q)` | functie |  |
| 105 | `voc(bus, t, f0, f1, dur, g, m0, m1)` | functie | A tiny cartoon voice: a buzzy tone through a moving "mouth" filter. f0 -> f1 is the melody of the syllable. |
| 119 | `growl(bus, t, f0, f1, dur, g, rate)` | functie | A soft roar or growl: a low triangle that slides down, with a quick tremble (the "rrr"). Warm, never harsh. |
| 132 | `kalimba(bus, f, t, g)` | functie sageata | Bubu speaks low and round, Leo higher and brighter. ---- instruments --------------------------------------------------------- |
| 133 | `marimba(bus, f, t, g)` | functie sageata |  |
| 134 | `chime(bus, f, t, g)` | functie sageata |  |
| 135 | `flute(bus, f, t, dur, g)` | functie |  |
| 173 | `setKey(key)` | functie sageata | the name of a tune or of an ambience in the game being played |
| 174 | `makeSong(p)` | functie |  |
| 176 | `motif()` | functie sageata |  |
| 188 | `deg(p, d)` | functie sageata |  |
| 189 | `schedule(st, t)` | functie |  |
| 206 | `tick()` | functie |  |
| 231 | `ambience(key)` | functie |  |
| 232 | `music(key)` | functie |  |
| 337 | `syl(b, t, k, s, V)` | functie | One syllable. Two triangle waves (the note and its octave) go through two "mouth" filters; a little of the plain note keeps the tune clear. Loud enough to be heard next to the other sounds, also in a controller's small speaker. |
| 360 | `voiceSet()` | functie sageata |  |
| 364 | `introHas(key)` | functie |  |
| 365 | `introStop()` | functie |  |
| 366 | `introSay(key)` | functie |  |
| 374 | `linesSay(L, st, delay)` | functie | Recorded lines said one after the other (the start card, George's arrival): each from its hero's controller when it has one. st holds which line is being said (st.idx, -1 = none) and stops them (st.run). |
| 378 | `next(i)` | functie sageata |  |
| 398 | `georgeHas(key)` | functie |  |
| 399 | `georgeStop()` | functie |  |
| 400 | `georgeSay(key)` | functie |  |
| 409 | `georgeLine()` | functie | What is being said now: { key, idx, w } (w: 0 Boon, 1 Killer), or null. Between the two lines (and while the clips are being decoded) the talk still counts as going on, so nothing else starts in the gap. |
| 418 | `loadPetSnd()` | functie |  |
| 432 | `petSample(name, pitch, k, vol, which)` | functie | One of the recorded sounds (which = that very one; else any, never the same twice in a row, a little higher or lower each time). Goes where the sounds of hero k go (his controller's speaker when one was chosen). pitch: 1 = as recorded. |
| 443 | `loadVoices()` | functie |  |
| 459 | `voiceBufFor(A, buf)` | functie |  |
| 474 | `padVoiceIn(b)` | functie | The speech chain of a small speaker: lift 1 - 4 kHz, where a tiny speaker is loud and words are understood, and make it louder. |
| 486 | `envOf(buf)` | functie |  |
| 493 | `mouth(k)` | functie |  |
| 501 | `voiceSay(k, id, quiet)` | functie |  |
| 511 | `talk(k, key)` | functie | Talk(k, key): hero k says a line for this moment. Routed like the hero's other sounds (own speaker when one was chosen). Returns the id of the line that was said (so the game can show the balloon and fill the dictionary), or -1. |
| 539 | `voiceInfo(k, id)` | functie sageata |  |
| 546 | `egg(b, t, n)` | metoda | --- the heroes' own sounds (volume "Sunete personaje"; they can play in the controller) --- |
| 547 | `give(b, t)` | metoda | an egg leaves: two warm marimba notes, going up |
| 548 | `star(b, t)` | metoda |  |
| 549 | `giant(b, t)` | metoda |  |
| 550 | `stomp(b, t)` | metoda |  |
| 551 | `kick(b, t, p)` | metoda |  |
| 552 | `bounce(b, t)` | metoda |  |
| 553 | `bonk(b, t)` | metoda |  |
| 554 | `drop(b, t)` | metoda |  |
| 555 | `squelch(b, t)` | metoda |  |
| 556 | `step(b, t, x)` | metoda | x = hero * 2 + (left or right foot) |
| 562 | `wake(b, t)` | metoda | --- the world (volume "Sunete ambientale") --- |
| 563 | `stun(b, t)` | metoda |  |
| 564 | `pop(b, t)` | metoda |  |
| 565 | `rustle(b, t)` | metoda |  |
| 566 | `butterfly(b, t)` | metoda |  |
| 567 | `wave(b, t)` | metoda |  |
| 568 | `win(b, t)` | metoda |  |
| 569 | `caw(b, t)` | metoda |  |
| 570 | `whoosh(b, t)` | metoda |  |
| 571 | `swish(b, t)` | metoda |  |
| 572 | `lantern(b, t)` | metoda |  |
| 573 | `firework(b, t)` | metoda |  |
| 574 | `ui(b, t)` | metoda |  |
| 575 | `no(b, t)` | metoda |  |
| 576 | `ok(b, t)` | metoda |  |
| 577 | `thud(b, t)` | metoda |  |
| 578 | `goal(b, t)` | metoda |  |
| 579 | `crack(b, t)` | metoda |  |
| 580 | `splash(b, t)` | metoda |  |
| 581 | `tonk(b, t)` | metoda | the ball bounces off a guardian that is not tired yet |
| 582 | `warn(b, t)` | metoda | a guardian gets ready to attack |
| 583 | `squeak(b, t, p)` | metoda | a guardian got hit |
| 584 | `tired(b, t)` | metoda |  |
| 585 | `duel(b, t)` | metoda |  |
| 586 | `flee(b, t)` | metoda |  |
| 587 | `heal(b, t)` | metoda | a friend helped a hero up |
| 588 | `grab(b, t)` | metoda | a bird picks a hero up |
| 589 | `poof(b, t)` | metoda | a small enemy disappears |
| 590 | `meow(b, t, p)` | metoda | Lola, or a kitten that is thrown (Lola and Câine, 1 December 2026) |
| 591 | `woof(b, t)` | metoda | Câine, a soft bark |
| 592 | `psst(b, t)` | metoda | Câine's little stream |
| 594 | `pee(b, t, v)` | metoda | I6: Câine's real stream (v = seconds): a soft steady trickle, a little higher and lower like water, and a few bright drops on top |
| 597 | `drip(b, t)` | metoda | a monster gets wet: two soft drops |
| 599 | `fire(b, t)` | metoda | a monster catches fire: a warm soft "fwoomp" that rises, then a few cosy crackles (like a campfire, nothing that frightens) |
| 602 | `fart(b, t)` | metoda | I5: Lola's fart: a soft low "pffrrt" - a warm triangle that wobbles and sinks, under a breath of filtered air. Funny, never rude-loud. |
| 605 | `ash(b, t, v)` | metoda | I5: monsters turn to ash (v = how many): a deep soft "whuum" in slow motion, then the dry trickle of ash falling, with a few tiny bright grains |
| 608 | `gift(b, t)` | metoda | a Christmas gift opens |
| 609 | `bird(b, t)` | metoda | a big bird is coming |
| 614 | `egg(b, t, n)` | metoda | a crystal rings like glass |
| 615 | `star(b, t)` | metoda |  |
| 616 | `giant(b, t)` | metoda |  |
| 617 | `stomp(b, t)` | metoda | Boon's claws: three quick swishes |
| 618 | `kick(b, t, p)` | metoda | Killer's kick: a springy "boing" |
| 619 | `plate(b, t)` | metoda | a stone plate clicks, a little bell rings (T7.2) |
| 621 | `snowStep(b, t, x)` | metoda | a foot in the snow: a soft crunch |
| 622 | `snowPuff(b, t)` | metoda | a snowball lands: "puf" |
| 623 | `slip(b, t)` | metoda | he slips: a soft whoosh down, then a soft bump |
| 624 | `slide(b, t)` | metoda | on the ice: a soft hiss |
| 625 | `bridge(b, t, n)` | metoda | a plank of light appears: one glass note of a scale (T7.4) |
| 626 | `crank(b, t, n)` | metoda | four soft wooden clicks, a little higher each turn (T8) |
| 627 | `raftGo(b, t)` | metoda | the raft moves: soft water |
| 628 | `boing(b, t)` | metoda | a lily pad springs (T8) |
| 629 | `plateOff(b, t)` | metoda | let go: the same bell, lower |
| 630 | `cage(b, t)` | metoda | the lock clicks twice, then a happy arpeggio (T7.2) |
| 631 | `bounce(b, t)` | metoda |  |
| 632 | `bonk(b, t)` | metoda | a hero shrinks |
| 633 | `heal(b, t)` | metoda | a hero grows back |
| 634 | `drop(b, t)` | metoda |  |
| 635 | `squelch(b, t)` | metoda |  |
| 636 | `step(b, t, x)` | metoda |  |
| 641 | `wake(b, t)` | metoda | a robot switches on: beep-beep |
| 642 | `stun(b, t)` | metoda | a robot runs down |
| 643 | `poof(b, t)` | metoda |  |
| 644 | `caw(b, t)` | metoda | George's roar: low and warm, never harsh |
| 645 | `pop(b, t)` | metoda |  |
| 646 | `rustle(b, t)` | metoda |  |
| 647 | `butterfly(b, t)` | metoda | the rocket |
| 648 | `wave(b, t)` | metoda |  |
| 649 | `win(b, t)` | metoda |  |
| 650 | `lantern(b, t)` | metoda | a torch catches fire |
| 651 | `warn(b, t)` | metoda |  |
| 652 | `tonk(b, t)` | metoda |  |
| 653 | `squeak(b, t, p)` | metoda | George got hit |
| 654 | `tired(b, t)` | metoda |  |
| 655 | `duel(b, t)` | metoda |  |
| 656 | `flee(b, t)` | metoda |  |
| 657 | `goal(b, t)` | metoda |  |
| 658 | `dash(b, t)` | metoda | starting to run: a short soft "whoosh" going up |
| 660 | `bone(b, t, v)` | metoda | Boon throws the bones: three low "fup-fup-fup" with a tremble, and the bones knocking on a wall: a warm wooden "tock" |
| 661 | `tock(b, t)` | metoda |  |
| 663 | `gloves(b, t)` | metoda | Killer's whirl gloves: two "fuip" going up and a soft rubbery squeak |
| 665 | `tick(b, t, v)` | metoda | The ten seconds: a soft wooden knock every second (higher in the last three), and the three kind notes of "Încă o dată!" |
| 667 | `click(b, t)` | metoda | a mechanism clicks before it moves (T6.9): a short soft wooden "tic" with a spark of air |
| 669 | `gateOpen(b, t)` | metoda | a gate opens for the first time (T7.1): a warm rising marimba arpeggio of four notes, a soft breath of air and one high bell |
| 670 | `retry(b, t)` | metoda |  |
| 680 | `heroOut(k)` | functie | Where hero k's own sounds go: his chosen speaker (his controller), or null = the computer. A player on the keyboard is always heard from the computer (I7), whatever speaker was chosen before for that hero. |
| 686 | `busFor(name, k)` | functie | Which bus a sound goes to (also for the tests): name = a sound of fx / fx2, or null for the voice of the hero (talk, words, intro). |
| 693 | `play(name, arg, k, vol)` | functie | play('egg', 3, k): k = the hero who made the sound. Their sounds go to their own speaker when one was chosen. |
| 705 | `canSink()` | functie sageata | ---- the controller's own speaker (only when the system shows it as an audio output) ---- |
| 710 | `readOutputs()` | functie | Chrome only tells the names of the speakers after a permission (ask = true asks for it). onAsk() runs just before a question appears, so the screen can say why. (2 December 2026) Nothing is asked when the names are already visible. A browser with a speaker chooser (selectAudioOutput) asks about speakers; otherwise Chrome asks about the microphone: any microphone is fine, the stream is stopped at once and nothing is recorded. picked = the speaker chosen in the chooser. |
| 723 | `release()` | functie |  |
| 724 | `keepHeld()` | functie |  |
| 725 | `listOutputs(ask, onAsk)` | functie |  |
| 755 | `keepMainOff(ds)` | functie |  |
| 768 | `setSink(k, dev)` | functie | dev = { id, label } or null for the computer's speakers |
| 789 | `swapOuts()` | functie |  |
| 796 | `setVol(k, v)` | metoda |  |
| 797 | `setDuck(d)` | metoda |  |
| 807 | `PadHid(()` | functie sageata | The DualShock 4 speaker (2 December 2026). On a Mac a DualShock 4 on a USB cable is a sound card, but what it gets goes to its headphone jack: its speaker stays silent (macOS itself cannot play anything in it). Over WebHID the game sends it what the console sends: the speaker volume (output report 0x05: flag 0x80 in byte 1, the volume in byte 22) and the route (feature report 0xE0: 00 03 = the right channel to the speaker). Found by a PadForge user on a wired second-model DS4 (054C:09CC); not tried here on real hardware. Chrome shows its controller chooser once (ask, after a click or a key); afterwards every time the controller comes back the command is sent again by itself (wakeAll, the 'connect' event). Over Bluetooth it does nothing: there the speaker cannot be reached. |
| 809 | `can()` | functie sageata |  |
| 810 | `isDs4(d)` | functie sageata |  |
| 811 | `onCable(d)` | functie sageata | over Bluetooth the output report has another number |
| 812 | `wake(d)` | functie |  |
| 824 | `wakeAll()` | functie |  |
| 831 | `ask()` | functie | Chrome's chooser of controllers. It opens only right after a click or a key (not a controller button). |
| 845 | `hook()` | functie |  |
| 855 | `init()` | metoda |  |
| 860 | `pick()` | metoda |  |
| 866 | `say(txt, keep)` | metoda |  |
| 881 | `stop()` | metoda |  |

## 04-input.js

| Linia | Nume si parametri | Tip | Comentariul din cod |
|---|---|---|---|
| 10 | `Input(()` | functie sageata | INPUT: two DualShock 4 controllers through the Gamepad API (standard mapping) or the keyboard. ✕ (button 0) = first power, ○ (button 1) = help the friend, □ (button 2) = second power, L3 (button 10, pressing the left stick) = run, L1 (button 4) = give a crystal, L2 (button 6) = call the pet. Each hero is played with what was chosen in Setări: a controller ('pad') or the keyboard ('kb') with its own keys. Menus listen to everything: every controller, the arrow keys, Enter, Space, Backspace and the players' own keys. |
| 12 | `kd(code)` | functie sageata |  |
| 13 | `mk()` | functie sageata |  |
| 37 | `pads()` | functie |  |
| 42 | `assigned(i)` | functie |  |
| 43 | `freeSlot()` | functie | the hero a newly pressed controller will play |
| 50 | `poll(dt)` | functie |  |
| 57 | `b(n)` | functie sageata |  |
| 78 | `b(n)` | functie sageata |  |
| 137 | `rumble(k, strong, weak, ms, force)` | functie | returns false when this controller cannot vibrate |
| 150 | `setCtrl(k, kind)` | functie | Settings: play hero k with a controller or with the keyboard. |
| 155 | `unbind(k)` | functie |  |
| 156 | `swap()` | functie | the two players trade heroes: controllers go with the players |
| 163 | `capture(f)` | metoda |  |
| 164 | `muteHeld()` | metoda |  |
| 165 | `any(f)` | metoda |  |
| 166 | `padCount()` | metoda |  |

## 05-chars.js

| Linia | Nume si parametri | Tip | Comentariul din cod |
|---|---|---|---|
| 6 | `drawEye(c, x, y, r, o, look)` | functie | CHARACTERS AND THINGS: all drawn with canvas shapes, picture-book style. Every draw function takes the feet position (x, y) in the current transform. |
| 28 | `drawBubu(c, x, y, o)` | functie | BUBU: round baby triceratops, orange with green spots and a tiny red scarf. |
| 59 | `horn(hx, hy, w, h, rot)` | functie sageata | horns |
| 72 | `drawLeo(c, x, y, o)` | functie | LEO: young footballer, yellow shirt, blue shorts, red headband. |
| 79 | `leg(lx, lift, fwd, seed)` | functie sageata | legs: sock + shoe |
| 90 | `arm(ax, sw, seed)` | functie sageata | arms |
| 119 | `drawBall(c, x, y, r, spin)` | functie | The football: cream with terracotta patches (Leo). In the second game Killer has his own ball: white with hexagons. |
| 133 | `drawCiori(c, x, y, o)` | functie | CIORI: a mischievous plum-colored crow. mood: cheeky \| dizzy \| sorry \| happy |
| 165 | `paintBeetleBody(c, b, t)` | functie | Grumpy sleepy beetle. state: sleep \| wake \| chase \| return \| stun \| knock |
| 185 | `drawBeetle(c, b, t)` | functie |  |
| 208 | `drawCone(c, x, y, rot, r, z)` | functie |  |
| 225 | `eggPath(c, r)` | functie |  |
| 234 | `drawEgg(c, x, y, r, t, seed, z, hue, big)` | functie | The thing the heroes gather: a golden egg in the first game, a rainbow crystal (or the secret star) in the second. |
| 239 | `itemPath(c, r)` | functie sageata | the small egg (or crystal) shape used by the HUD and the progress bar |
| 240 | `drawGoldEgg(c, x, y, r, t, seed, z)` | functie |  |
| 258 | `drawStar(c, x, y, r, t, z)` | functie |  |
| 275 | `drawButterfly(c, x, y, t, s)` | functie | The helper that makes both heroes fast for a moment: a butterfly in the first game, a little rocket in the second. |
| 292 | `drawNest(c, x, y, r, seed, glow)` | functie | A woven nest seen from above. |
| 309 | `iconArrow(c, x, y, ang, size, col)` | functie | Small painted icons for hints (no words needed). |
| 316 | `iconStick(c, x, y, r, t)` | functie | left stick: four little arrows and a wiggling cap |
| 322 | `drawDizzyStars(c, x, y, t)` | functie |  |
| 330 | `drawHero(c, k, x, y, o)` | functie | The two heroes of the game being played: Bubu and Leo, or Boon and Killer. |
| 335 | `drawSleeper(c, b, t)` | functie | The small enemy that sleeps and wakes up: a beetle, or one of George's robots. |
| 342 | `drawRoller(c, o, x, y, t)` | functie | The small enemy that comes down a lane: a rolling pinecone, or a sticky snail. |
| 349 | `drawRollGear(c, o, x, y)` | functie | A big gear that rolls down its lane (T8): painted tin, a ring of teeth that turns with the rolling, a bright hub. |

## 055-lupta.js

| Linia | Nume si parametri | Tip | Comentariul din cod |
|---|---|---|---|
| 12 | `tube(c, x0, y0, cx, cy, x1, y1, r0, r1, col, col2)` | functie | A soft tapered tube along a curve: tails, necks, arms, legs. |
| 19 | `clawTips(c, x, y, ang, len, n, col)` | functie | n little pointed claws fanning out from (x, y) |
| 38 | `tubeSamples(segs)` | functie |  |
| 56 | `tubePath(c)` | functie | the contour of the last tubeSamples(): one side, a round end, the other side, a round start |
| 66 | `partRim(r)` | functie sageata | a thin part gets a thin rim light, or the two rims would cover it |
| 73 | `litTube(c, segs, col, o)` | functie | A tube in the new look. o.col2: the tube turns into this colour toward its end. o.grad: [[stop, colour], ...] along the tube, for a tail that changes colour on the way (George's: green, then blue). |
| 89 | `litPuff(c, x, y, rx, ry, seed, col, o)` | functie | A round part (body, head, boot) in the new look: the same blob as puff(). |
| 95 | `litClaws(c, x, y, ang, len, n, col)` | functie | Claws: little pointed triangles, all in one contour. Long claws (the power is on) go through lit() in bone; the small ones get only the light's gradient: a rim and a texture on a claw of a few pixels cost a lot and show nothing. |
| 96 | `path(cc)` | functie sageata |  |
| 109 | `litTeeth(c, pts, col)` | functie | pts: [x0, base y, tip y, width] for every tooth |
| 110 | `path(cc)` | functie sageata |  |
| 120 | `tailStep(T, target, dt)` | functie | The tail: a spring with two joints (docs/24-sisteme-noi.md, S7.3). T = [a1, v1, a2, v2]: a1 = how much the whole tail is lifted (radians, + = up), a2 = how much its second half bends on top of that. a1 goes to the target with a little swing; a2 is pushed the other way by a1's speeding up, so the tip comes after the base. Small substeps keep it steady at 30 frames a second. When the target is 0 and everything is tiny, it is set to exactly 0: a hero standing still does not tremble. |
| 133 | `tailFollow(obj, x, t, speed)` | functie | The same spring for George, who has no update of his own for it: it is stepped while he is drawn, from how far he moved since the last frame. obj = the boss or the duel, where the spring is kept. |
| 141 | `rotPt(out, i, x, y, cx, cy, a)` | functie | Rotates the point (x, y) around (cx, cy) by a, into out[i], out[i + 1]. |
| 145 | `blinkOn(t, seed)` | functie | A blink every blinkMin to blinkMax seconds, at random, without keeping any state: time is cut into windows of (min + max) / 2 seconds and every window has its blink at a random moment of its first (max - min) / 2 seconds, so two blinks are always between min and max apart. seed: each character blinks on his own. |
| 152 | `eyeLit(c, x, y, r, o, look, seed)` | functie | An eye in the new look: two gleams that follow the light (a big one up-left, a small one down-right, on the screen, whichever way the hero looks) and a soft shadow under the upper lid. Closed, happy or dizzy: the old eye. |
| 172 | `sewNumber(c, str, x, y, size, ink, patch)` | functie | Killer's 10, "sewn on": a patch around the digits and a dotted cream stitch just outside them. |
| 184 | `drawBoon(c, x, y, o)` | functie | BOON: the little one's hero. Round teal body, a dome of blue spikes on the back, long tan neck, small blue head, lime legs and a long lime tail. o.claw (0 to 1) = the claws are out and spinning. |
| 199 | `leg(lx, lift, fwd, sd)` | functie sageata | legs with little claws |
| 235 | `drawKiller(c, x, y, o)` | functie | KILLER: the big one's hero. A footballer all in blue, number 10, big red boots, a round head with big eyes and a wide grin. |
| 244 | `leg(lx, lift, fwd, seed)` | functie sageata | legs in blue, big red rubber boots |
| 254 | `arm(sd, sw)` | functie sageata |  |
| 288 | `drawBallL(c, x, y, r, spin)` | functie | Killer's ball, like in the drawing: white, with hexagons. |
| 307 | `drawGeorge(c, x, y, o)` | functie | GEORGE CEL RĂU: a carnotaurus with a crown. Pink body, a head in rainbow colors with a blue snout full of teeth, a striped horn-crown, thin brown legs and arms, a tail that turns from green to blue. mood: calm \| angry \| dizzy \| scared |
| 367 | `drawGeorgeCrown(c, x, y, s, rot)` | functie |  |
| 379 | `paintRobotBody(c, b, t)` | functie | One of George's robots: asleep (a slow light), awake (!), chasing, dizzy. Same states as the beetle of the first game. |
| 397 | `drawRobot(c, b, t)` | functie |  |
| 431 | `drawKidEnemy(c, b, t)` | functie | An enemy drawn by the children (CONFIG.kids, art/krea/kid_*): the picture, a shadow, a little sleep or a "!" like the robots. Without the picture (art off or missing) it is drawn as a robot. |
| 454 | `drawMiniGeorge(c, b, t)` | functie | Little George (T15): George, small, in other colors (green and blue instead of pink and brown). He follows the nearest hero and never hits. Painted once per walk frame into a sprite (the colors come from a hue filter, applied only then), so a frame costs one drawImage. |
| 476 | `drawSnail(c, x, y, t, o)` | functie | A sticky snail that crawls down its lane and leaves a shiny trail. o.state 'stun' = it hides in its shell. |
| 508 | `drawBird(c, x, y, o)` | functie | A big jungle bird. It flies high: only its shadow touches the ground. o.grab = it carries a hero. o.spy = the small one that brings news to George. |
| 533 | `gemPath(c, r)` | functie | A rainbow crystal: a cut gem in one of the seven colors, with a soft glow. |
| 536 | `drawCrystal(c, x, y, r, t, seed, z, hue)` | functie |  |
| 557 | `drawSecretStar(c, x, y, r, t, z)` | functie | The secret star hidden behind the door: big, golden, with a ring in all the rainbow colors. |
| 570 | `drawPlate(c, p, t)` | functie | The stone plate (T7.2, 3.4): a painted print on a stone, sunk when a hero stands on it, a ring of light rising from it. who: -1 anyone (both prints cut in half), 0 Boon's green claw, 1 Killer's blue ice print. |
| 583 | `drawCage(c, cg, t)` | functie | The star cage (T7.2, 3.4): shut with the star inside, open when both heroes hit it. One hero alone only shakes it, and above it the two faces show up: the one who has not hit yet blinks. |
| 602 | `drawBridge(c, g, t)` | functie | The bridge of light of a chasm (T7.4): seven planks, one for every color of the rainbow. They appear one after the other from the bank of the plate that was pressed, and go out the same way (g.vis comes from mechMove). |
| 616 | `drawToy(c, toy)` | functie | The seesaw of level 7 (T7.4): the Krea picture, rocking around its log. |
| 646 | `drawLilyPath(c, g, t)` | functie | The stepping lilies that grow over a water crossing when it opens (a gate that opens by itself or for a hero who waits for help). |
| 659 | `drawCrank(c, p, g, t)` | functie | The crank: a wooden post with a wheel and a handle, and a rope that runs to the raft. It turns a third of a circle for each turn. |
| 677 | `drawRaft(c, r, t)` | functie | The raft: a giant lily leaf with a raised rim and a pink flower. It bobs a little on the water, and more when it moves. |
| 692 | `drawDoor(c, g, t)` | functie | The sliding door of a tin wall (T8): a panel with chevrons that goes up when the gate opens. Behind it the floor of the crossing. |
| 707 | `drawTarget(c, inp, g, t)` | functie | A target (T8): a round board on a stake, turquoise for Boon, blue for Killer. It flashes when it is hit and shakes when the wrong hero hits it. In a sequence a lamp above it tells whose turn it is. |
| 727 | `drawBelts(c, t)` | functie | The arrows that run on a conveyor belt (T8). |
| 743 | `drawOrb(c, o, x, y, h, t)` | functie |  |
| 748 | `drawOrbGround(c, o, t)` | functie |  |
| 755 | `drawCarriedOrb(c, h, t)` | functie | The crystal a hero carries: above his head, held up. |
| 756 | `drawPedestal(c, p, t)` | functie |  |
| 769 | `drawShroomLantern(c, ln, t)` | functie |  |
| 776 | `drawChimes(c, ch, t)` | functie |  |
| 791 | `stoneDoorSprites(w, hh)` | functie | The stone doors of the cave (T9; repainted 4 December 2026). Painted once per size (sprite): a slab of rounded violet blocks with a light top edge, and, when it is open, the floor of the doorway as a soft wash of the path colour. |
| 814 | `drawStoneDoor(c, g, t)` | functie |  |
| 832 | `drawMechs(c, t)` | functie |  |
| 848 | `drawRocket(c, x, y, t, s)` | functie | The helper of the second game: a little rocket. Whoever touches it makes both heroes fast. |
| 862 | `drawRockProj(c, x, y, rot, r)` | functie | Things thrown in the second game: a glowing rock (George) and a spear (his soldiers). |
| 867 | `drawSpear(c, x, y, ang, s)` | functie |  |
| 875 | `drawSoldier(c, so, t)` | functie | One of George's soldiers: a small lizard with a helmet and a spear. They stand around the arena. throwT > 0 = it just threw. |
| 902 | `drawGlove(c, x, y, r, sd, t)` | functie | One goalkeeper glove: red, white palm, a blue star in the palm. sd = which side it points to. |
| 915 | `drawBone(c, x, y, r, spin)` | functie | Boon's boomerang bone: two round ends and a shaft, cream amber, with a small crack. |
| 928 | `drawThrown(c, x, y, r, spin, look)` | functie | What a thrown thing looks like: Killer's and Leo's ball, or Boon's bone. |

## 06-level.js

| Linia | Nume si parametri | Tip | Comentariul din cod |
|---|---|---|---|
| 76 | `paintWall(c, L, P, r)` | functie | The tin wall of level 8 (T8): riveted panels with seams, a lit top edge and a violet shadow on its right side. The sliding door is drawn every frame (drawDoor). |
| 80 | `poly(k, off)` | functie sageata |  |
| 163 | `isWinter(def)` | functie sageata | The level that is in winter (CONFIG.winter.level). |
| 165 | `palOf(def)` | functie | The palette of a level: PALS, with the calm Krea colors over it when the new look is on (and the snowy ones in winter). |
| 172 | `levelCount(id)` | functie sageata |  |
| 173 | `levelDefs()` | functie sageata |  |
| 174 | `levelDef(idx)` | functie sageata |  |
| 179 | `skyTOf(idx)` | functie sageata | the sky goes from afternoon to dusk over the levels. In the second game it is always counted over 6 levels: Part Two has its own colors |
| 186 | `chapters(id)` | functie | The chapters of a game, in order: every level and every big fight. This is what "Continue", the Chapters screen and the save count in. Game.levelIdx is the index of a chapter; L.idx is still the number of the level (0-based) inside it. first game: levels 1 - 6, then the fight with Ciori (7 chapters) second game: levels 1 - 6, George's Arena, then the levels of Part Two (7 chapters now, 14 when Part Two is made) The Throne Hall, the last fight of Part Two, is added after the Part Two levels when it exists (task T11). |
| 198 | `chapterId(ch)` | functie sageata | A name for a chapter that does not change when chapters are added or moved: 'L0'... for the levels, 'boss' for the big fight. The save keeps the order of these names (sl.order), so the results find their chapter again (remapSave, 09-screens.js). |
| 200 | `oldChapterOrder(n)` | functie | The order of the second game before 27 November 2026: six levels, the big fight, then the levels of Part Two. |
| 202 | `chapterLabel(i, id)` | functie | how a chapter is named in "Continue: ...": "Level 3", or the name of the big fight |
| 207 | `levelsBefore(i, id)` | functie sageata | how many levels (not fights) come before chapter i: used for "stars found / stars there are" |
| 209 | `spline(pts, stepLen)` | functie | Catmull-Rom through points, resampled evenly |
| 232 | `quotaOf(idx)` | functie |  |
| 243 | `levelDurationOf(L)` | functie | How long a level lasts (seconds): the sun, the medal and the help in updatePlay read this, not CONFIG.levelDuration. |
| 248 | `genLevel(idx, seed)` | functie |  |
| 257 | `inW(cx, cy)` | functie sageata |  |
| 258 | `ci(x, y)` | functie sageata |  |
| 259 | `mark(x, y, rad, bits)` | functie sageata |  |
| 263 | `region(k)` | functie sageata |  |
| 264 | `dv(arr, k)` | functie sageata |  |
| 265 | `starRegion(i)` | functie sageata |  |
| 281 | `pathDist(x, y)` | functie sageata |  |
| 286 | `setWater(cx, cy)` | functie sageata | ---- water ---------------------------------------------------------------- |
| 308 | `crossing(by, list)` | functie sageata |  |
| 340 | `pathFar(x, y, d)` | functie sageata |  |
| 341 | `areaClear(x, y, rad)` | functie sageata |  |
| 348 | `addSolid(x, y, rad, kind, extra)` | functie sageata |  |
| 349 | `mudEllipse(x, y, rx, ry)` | functie sageata |  |
| 359 | `beltStrip(x, y)` | functie sageata |  |
| 499 | `spotFree(x, y, rad)` | functie sageata | ---- trees, rocks, haystacks ---------------------------------------------- |
| 507 | `scatter(count, rmin, rmax, kind, gap)` | functie sageata |  |
| 549 | `reachCells(x, y, r0, r1, bits)` | functie sageata |  |
| 565 | `shuffle(a)` | functie sageata |  |
| 569 | `addBeetle(x, y)` | functie sageata |  |
| 605 | `place(gap)` | functie sageata |  |
| 646 | `far(x, y, d)` | functie sageata |  |
| 681 | `paintChasm(c, L, P, r)` | functie | The chasms of a level with bands (T7.4, docs/25-niveluri-7-12.md, level 7). Painted once into the picture of the level: deep blue at the bottom (P.chasm[0]), a lighter middle (P.chasm[1]), mist (P.chasm[2]) and far little lights, the salmon rock lip on both edges. The crossings are painted as chasm too: their bridge of light is drawn every frame (drawBridge). |
| 684 | `band(g, k)` | functie sageata | the band as one smooth shape, k = how much of its width |
| 706 | `edge(off)` | functie sageata |  |
| 729 | `makeDecor(L, seed)` | functie |  |
| 732 | `pickType()` | functie sageata |  |
| 746 | `paintDecor(cc, type, v, seed)` | functie | One picture of a kind of decor, drawn once and cached. v = which of the 4 looks it has. |
| 792 | `paintDecorL(cc, type, v, r, pick)` | functie | The decor of the second game (the jungle at night). Glowing things get a soft halo of their own color. |
| 841 | `decorSprite(type, v)` | functie sageata |  |
| 842 | `paintDecorStill(c, L)` | functie | all the decor that stays put goes into the level picture, once |
| 856 | `treeArt(t, P)` | functie | Which Krea picture a tree of the calm look is, and how tall. |
| 861 | `drawArtStand(c, L, n, x, y, h)` | functie | drawArt, and the same picture noted in L.stand3d: in the 3D world it stands up (085-draw3d.js). |
| 862 | `paintTree(c, t, P, ox, oy)` | functie |  |
| 889 | `paintCrystalRock(c, x, y, R, col, seed)` | functie | Second game: a rock with little crystals growing on it, a big glowing mushroom, a torch, a totem with a rainbow pinwheel. |
| 894 | `paintShroom(c, x, y, R, seed)` | functie |  |
| 903 | `paintTorch(c, x, y)` | functie |  |
| 908 | `drawFlame(c, x, y, t, s, glow)` | functie | a torch flame that flickers (glow: 0 to 1). Not "lit": that is the painter in 02-core.js |
| 917 | `paintTotem(c, x, y)` | functie | x,y = base center. The totem rises about 200 px; the pinwheel turns on top. |
| 929 | `drawPinwheel(c, x, y, ang)` | functie | the rainbow pinwheel on top of a totem: it turns faster when the wind blows |
| 935 | `paintRock(c, x, y, R, col, seed)` | functie |  |
| 942 | `paintHay(c, x, y, R, seed)` | functie |  |
| 954 | `paintMillTower(c, x, y)` | functie | x,y = base center. Tower rises 250 px. |
| 956 | `body(inset, col, a)` | functie sageata |  |
| 965 | `drawMillBlades(c, x, y, ang)` | functie |  |
| 977 | `paintLantern(c, x, y)` | functie |  |
| 983 | `cellBlobs(c, L, type, rad, col, alpha, seed, jit)` | functie |  |
| 994 | `paintLevel(L)` | functie |  |
| 1001 | `typeAt(x, y)` | functie sageata |  |
| 1146 | `room(grow, col, al)` | functie sageata | rounded cave room plus the short tunnel to the waterfall |
| 1185 | `paintVines(c, x, y, w, len, seed, sway, P)` | functie | A bunch of hanging vines with leaves and a few glowing flowers. sway moves the lower ends (the bunch over the door is drawn every frame). |
| 1197 | `paintDoor(c, x, y)` | functie | The door of the hideout: an arched wooden door with a rainbow knob. x = middle, y = the ground line. |
| 1216 | `isDiorama(L)` | functie | ---------- The frame of the new levels (docs/24-sisteme-noi.md, S7.4 and S7.5) ---------- A level with look: 'diorama' (levels 7 - 12, or every level with CONFIG.look.preview) gets, once, at loading: - haze over its far part (the top of the picture): paler and bluer, like air between the eye and the far away; - the front plane (L.front): big dark blurred things at the edges of the screen; - the paper texture multiplied into the picture itself (L.paperBaked), when the light map is on: the light map then takes the place of the whole overlay (paper + night vignette). On the slow test machine every full-screen pass costs a few ms, and the light map is already one. Levels 1 - 6 stay as they are. |
| 1217 | `levelAmbient(L)` | functie |  |
| 1218 | `finishLook(L)` | functie |  |
| 1242 | `paintWater(L, c)` | functie | The water of the new levels (T6.8). Once, at loading: - L.water.path: the water cells as one Path2D (a rectangle for every run of cells on a row, a little smaller than the cells, so the waves stop before the bank); every frame fills it twice with the wave pattern (drawWater); - the reflection: the bank above every column of water, upside down, faint and out of focus, painted into the picture. It is made at a quarter of the size (that is what makes it soft), faded with depth, cut with a mask of soft discs (the shore of the water is not square), then laid over the water with a low alpha; - L.water.spark: the places where it sparkles. |
| 1279 | `frontSlots()` | functie | where the things can be: two tall corners at the top, the two sides, two places at the bottom |
| 1287 | `paintFront(L)` | functie |  |
| 1313 | `paintFrontThing(t, kind, at, x, y, w, h, r, base, base2)` | functie |  |
| 1354 | `frontLeaf(t, x, y, len, ang, col)` | functie | a long pointed leaf from (x, y) in the direction ang, with a pale midrib |
| 1360 | `finishPaint(c, w, h, skyT, r, night, calm)` | functie |  |
| 1373 | `genBoss()` | functie | The boss arena: one screen, the tallest tree in the valley. |
| 1415 | `genArena()` | functie | The last level of the second game: George's arena. A clearing with mountains behind it, torches of fire all around, soldiers with spears, and in the middle the stone throne on which George sits. |
| 1452 | `slab(w, y0, h, col)` | functie sageata |  |
| 1469 | `kidLook(was)` | functie |  |
| 1475 | `isKidLook(l)` | functie sageata |  |

## 065-mech.js

| Linia | Nume si parametri | Tip | Comentariul din cod |
|---|---|---|---|
| 39 | `bandX(g, y)` | functie | The band's middle at height y, and its left and right edges there. |
| 40 | `bandLeft(g, y)` | functie |  |
| 41 | `bandRight(g, y)` | functie |  |
| 45 | `placeMechInputs(L, r, mark)` | functie | Places the inputs of every gate (genLevel calls this after the reachability check, while every gate is still open). Returns false when an input finds no good place: genLevel then tries the next seed. |
| 47 | `ok(x, y, rad)` | functie sageata |  |
| 56 | `sideOk(g, x, y, side, rad)` | functie sageata |  |
| 102 | `placeOrbs(L, r, mark)` | functie | T9: the crystals of the gates that have them (recipe.orbs). The Sun Crystal (who -1) lies far before the first wall, off the path, further from the wall than its pedestal; the two small ones lie in the middle third, one in the upper half and one in the lower half. Returns false when one finds no place: genLevel then tries the next seed. |
| 104 | `ok(x, y)` | functie sageata |  |
| 133 | `closeGates(L)` | functie | startPlay: every gate is closed. The cells of the crossing get the code of the band back (2 or 3). |
| 155 | `mechEasy()` | functie | "Ușor": the easiest difficulty of the players who play. |
| 160 | `onGate(h, g)` | functie | A hero on the crossing of a gate (with his own size). |
| 164 | `onGateCells(h, g)` | functie | A hero standing on the cells of the crossing itself (over the band), not on the land next to it. |
| 172 | `nearGate(h, g, d)` | functie |  |
| 176 | `heroCrossing(h)` | functie | A hero who is crossing somewhere: on any crossing, or carried by a raft (T9). He cannot press anything. |
| 183 | `inputRaw(inp)` | functie | Whether an input is pressed right now, before the rule of its gate. Kinds without their own code yet ('test', and the ones of T8 - T12) keep the value someone else gave them in inp.raw. |
| 190 | `plateBy(inp)` | functie | The hero who presses a plate (-1 = nobody). Only the one who is pressing gets the vibration (T7.2). |
| 200 | `pedestalBy(inp)` | functie | T9: the hero who holds the Sun Crystal on its pedestal (-1 = nobody). Like a plate: the one who crosses cannot be the one who holds. |
| 212 | `orbMine(o, h)` | functie | ---------- the crystals of level 10 (T9, docs/25-niveluri-7-12.md, level 10) ---------- A hero who walks over a crystal he may carry picks it up; while he carries it he has no powers (07-play.js, updateHero). Near a free pedestal of the same gate that is his (or anyone's) he puts it on. A hero who is hit drops it where he stands. The wrong hero who walks over a small crystal only makes it shake. |
| 213 | `updateOrbs(dt)` | functie |  |
| 245 | `darkLights()` | functie |  |
| 255 | `inLight(x, y)` | functie |  |
| 257 | `lanternSwing(h, id)` | functie | T9: the mushroom lanterns of the cave light up when a power hits them (a spin close, or a thrown thing), and go out after a while. |
| 261 | `lanternLight(ln, k)` | functie |  |
| 265 | `updateLanterns(dt)` | functie |  |
| 276 | `chimeSwing(h, id)` | functie |  |
| 280 | `chimeRing(ch, b, k)` | functie |  |
| 291 | `updateChimes(dt)` | functie |  |
| 302 | `targetHit(inp, k)` | functie | ---------- the targets of level 8 (T8, docs/25-niveluri-7-12.md, 3.4) ---------- Turquoise ones listen only to Boon, blue ones only to Killer. Any power of the right hero counts: the claws spinning or a stomp close to it, a bone or a ball that flies into it. A hit of the wrong hero only shakes it. |
| 310 | `targetSwing(h, id)` | functie | A power of hero h (powerSweep: once per power id). |
| 319 | `updateTargets(dt)` | functie | Every frame: the flash runs down, and a bone or a ball in the air counts once when it reaches a target. |
| 333 | `raftEnds(r)` | functie |  |
| 334 | `raftPlace(r)` | functie |  |
| 336 | `crankSwing(h, id)` | functie | Boon's or Killer's spin close to a crank (powerSweep: once per power id). The one who rides turns nothing. |
| 343 | `raftTurn(r, inp, k)` | functie |  |
| 348 | `raftDismount(r, h, far)` | functie |  |
| 353 | `updateRafts(dt)` | functie |  |
| 405 | `bandSide(L, x, y)` | functie | How many bands lie left of (x, y): two places with the same number are on the same side of every band. |
| 407 | `soloK()` | functie | The hero who plays alone (0 or 1), or -1 when both play or nobody does. |
| 410 | `inputVirtual(inp, solo)` | functie | G6: with one player, the inputs of the hero nobody plays are always pressed. An input for anyone (who -1) counts too: alone, nobody could stand on it and cross at the same time. |
| 415 | `mechDuel()` | functie |  |
| 416 | `heroPast(h, g)` | functie |  |
| 418 | `gateHinting(g)` | functie | G8: the gate the players are stuck at: closed, and no progress for CONFIG.mech.hintAfter seconds. |
| 420 | `frontGate(L)` | functie | The gate in front of the heroes: the first one that is not fixed yet (G2 fixes every gate both have passed). |
| 423 | `updateMechs(dt)` | functie | Every frame, after the heroes and the thrown things (updatePlay). docs/25, 3.2 and 3.6. |
| 496 | `mechSteps(g)` | functie | What each hero has to do at gate g right now (3.7): [step of Boon, step of Killer], each { x, y, act, inp } or null (a hero nobody plays, or nothing to do). act: 'stand' (on a plate, or wait there), 'throw', 'spin', 'push', 'carry', 'ride', 'cross'. The arrow (guideTarget), the hints (drawHints) and the bots (T7.5) use it. |
| 500 | `far(h)` | functie sageata |  |
| 501 | `actOf(p)` | functie sageata |  |
| 503 | `spot(p)` | functie sageata | a target: stand a little way from it, where there is room (the nearest free place of a few), and aim at it |
| 511 | `at(p, h)` | functie sageata |  |
| 512 | `cross(h)` | functie sageata | wait by the crossing; once open, go |
| 513 | `go(h)` | functie sageata |  |
| 514 | `mine(h, p)` | functie sageata |  |
| 518 | `pick(h)` | functie sageata | the nearest free input of this hero, the next one of a sequence first |
| 527 | `crankAt(h)` | functie sageata |  |
| 585 | `mechGuide(h)` | functie | The step of hero h at the gate in front, for the arrow (guideTarget). |
| 590 | `openGate(L, g)` | functie |  |
| 602 | `stepGateOpen(L, g, dt, to)` | functie | g.open goes smoothly to 1 or 0 in CONFIG.mech.openTime. The cells are free once it is open above 0.9. When it closes, the cells close at once (the bridge fades in the drawing): a hero who left the plate cannot run over in the half second the bridge takes to fade. They never close under a hero (G1). |
| 615 | `cageEasy()` | functie | ---------- the star cage (T7.2, docs/25-niveluri-7-12.md, 3.4) ---------- Both heroes must hit it, with any power, within cageWindow of each other. One alone only shakes it. |
| 617 | `cageSwing(h, id)` | functie | A power of hero h (spin or stomp; powerSweep calls this once per power id, and the spin every frame). |
| 623 | `cageHitBy(cg, k)` | functie |  |
| 630 | `cageOpen(cg, k)` | functie |  |
| 644 | `updateCage(dt)` | functie | Every frame: the wobble runs down, and a ball thrown by a hero counts once when it passes the cage. |
| 657 | `updateToy(dt)` | functie |  |

## 07-play.js

| Linia | Nume si parametri | Tip | Comentariul din cod |
|---|---|---|---|
| 7 | `D(k)` | functie sageata |  |
| 8 | `rank(k)` | functie sageata | 0 Ușor, 1 Normal, 2 Greu |
| 13 | `abil(k, kind)` | functie | The two abilities of this game. Any hero can have any of them, on either button (CONFIG: power = ✕, power2 = □). - 'spin' turns around the hero: Boon's claws, Killer's gloves. Bubu's stomp is the same ability with time 0. - 'throw' sends things out in a circle: Leo's and Killer's balls, Boon's bones. abil gives the numbers of one ability for one hero: his own block if he has one, else the old names on the hero. |
| 18 | `hasAbil(k, kind)` | functie sageata |  |
| 20 | `abilSlot(k, kind)` | functie sageata | Which button an ability sits on for this hero: 1 = ✕ (the first power), 2 = □ (the second). Decides the word and the hint. |
| 24 | `buildLevel(idx)` | functie | Builds chapter idx: a level (its number inside the game is ch.n) or a big fight. L.ch remembers the chapter. |
| 31 | `makeHero(k, x, y)` | functie |  |
| 40 | `makeEgg(x, y, o)` | functie |  |
| 48 | `say(k, key)` | functie | A hero says a line for a moment (hurt, star, help...). The line is a recorded word; its meaning appears in a balloon by his head (when "Text la cuvinte" is on) and the word goes in the dictionary of this hero. |
| 53 | `wordSaid(k, id, key)` | functie |  |
| 59 | `updateWords(dt)` | functie |  |
| 63 | `isJoined(k)` | functie | ---------- the egg quota (docs/27-cota-de-oua.md) ---------- |
| 64 | `bothJoined()` | functie |  |
| 65 | `quotaOn()` | functie |  |
| 66 | `quotaOk(k)` | functie |  |
| 67 | `quotaState(k)` | functie | no upper limit (T15): extra = how many over the quota |
| 68 | `flying(to)` | functie | eggs on their way to a hero |
| 70 | `giveEgg(k)` | functie | L1: the hero gives one of his quota eggs to the friend. Returns true when an egg left. |
| 79 | `updateGifts(dt)` | functie |  |
| 93 | `updateQuotaMsg()` | functie | The first time a hero has found his whole quota: tell the friend how to help (quotaDone), or, when the second one finishes too, say "to the nest" (quotaBoth). Once per hero per level, and only with two players. |
| 103 | `updateAutoGive(dt)` | functie | C12: nobody stays stuck. After CONFIG.quota.autoGive seconds in the nest with a quota missing, the game itself moves one egg every autoEvery seconds, from the hero who is over his quota to the one who is short. 0 = off. |
| 115 | `updateJoinQuota()` | functie | C14: when a player joins in the middle of a level, what the friend holds over his quota goes to him, up to the newcomer's quota. |
| 125 | `sendEgg(from, to, auto)` | functie | one egg leaves `from` and flies to `to` (by hand with L1, or by the game itself) |
| 131 | `startPlay(L)` | functie |  |
| 158 | `startWave(k)` | functie |  |
| 171 | `part(x, y, o)` | functie | ---------- particles ---------- |
| 179 | `bigHit()` | functie | ---------- The weight of a hit (T6.9, S7.6) ---------- bigHit(): the game holds its breath for CONFIG.look.freeze seconds (updatePlay does not run, the drawing does) and the camera comes closer by look.kick in look.kickIn seconds and goes back in look.kickOut. Called when a guardian is hit and when George falls; a gate that opens or a boulder that falls (T7) calls it too. The shake (P.shake) is separate and unchanged. |
| 185 | `kickZoom()` | functie | The zoom of the camera at this moment: 1 + kick while it comes closer (easeOut) and while it goes back (easeOut the other way). |
| 193 | `holdBreath(dt)` | functie |  |
| 205 | `mechClick(x, y)` | functie | A mechanism clicks and sparks just before it moves (anticipation, S7.6). The pull-back itself is mechMove (02-core.js). |
| 209 | `burst(x, y, n, o)` | functie |  |
| 219 | `stepParts(dt)` | functie |  |
| 227 | `collide(L, e, r, isBall)` | functie | ---------- collisions ---------- |
| 252 | `collectEgg(e, k)` | functie | ---------- eggs and stars ---------- |
| 271 | `rainbowAdd(e, k)` | functie | Second game only: crystals come in seven colors. One of each color = a rainbow: a few bonus crystals for the team. |
| 279 | `collectStar(s, k)` | functie |  |
| 286 | `checkWave()` | functie | The order on a level: wave 1, wave 2, MIDDLE FIGHT (after the second-to-last wave), wave 3, NEST FIGHT, then the nest opens. With the quota (T15) the waves only light the next glowing trees, and George comes from the diamonds (updateGeorge). |
| 297 | `openNest()` | functie |  |
| 299 | `teamNeed()` | functie | alone, the friend's quota counts as found |
| 300 | `teamFound()` | functie | a diamond in the air still belongs to the team |
| 302 | `updateGeorge()` | functie | George comes when the team has half of what it needs (the middle fight) and again when it has all of it (the nest fight). |
| 310 | `dropGems(e)` | functie | A defeated small enemy leaves diamonds: the only place they come from. Thrown enemies too; nothing else. |
| 319 | `addSnail(x, y, i)` | functie | A snail crawls out of a glowing tree. It is a small enemy like the robots: it chases, it can be beaten, it comes back after a while. |
| 324 | `shakeTree(t, power, byStomp)` | functie |  |
| 342 | `rescueLimit()` | functie | How many seconds the friend has to help from anywhere (CONFIG.rescue.limit). |
| 345 | `countDown(h, dt)` | functie | The ten seconds of a hero who is down: a wooden tick and a short shake on BOTH controllers every second, twice a second and stronger in the last three. At zero nobody leaves the spot: the two press ○ together (goTogether). |
| 361 | `goTogether(h)` | functie | The ten seconds are over, or both heroes were hit at once: nobody can be helped from afar any more. The two press ○ together, as many times as it takes (CONFIG.rescue.together). No restart, no "Game Over". |
| 367 | `teamTogether()` | functie | Someone in the team is down and waits for the two presses together. |
| 369 | `ringFight()` | functie | Is this a fight with George (the middle one, the one at the nest, or the arena)? Then the ring around each hero counts the hits. |
| 374 | `hitHero(h, sx, sy)` | functie |  |
| 415 | `getUp(h, by)` | functie |  |
| 432 | `pressHelp(h)` | functie | ○ pressed. While the friend waits, the ten seconds are on: Boon sends a bone, Killer sends a ball, from ANYWHERE on the level (CONFIG.rescue.ballSpeed). Once the "together" rule is on (goTogether), ○ is only a press that must meet the other one's press. |
| 444 | `togetherPress(h)` | functie | Both presses of "together": the second press must come within CONFIG.rescue.together seconds of the first one. Then both get up. Until then the press is kept: nobody can lose it, and nothing restarts. |
| 456 | `updateRescue(dt)` | functie |  |
| 468 | `hurtSmall(e, quiet)` | functie | A small enemy loses one of its hits. true = that was the last one: it disappears, another one comes later. |
| 480 | `powerSweep(h, id)` | functie | What the first hero's power does to everything around him. id = this stomp (or this spin of the claws): every enemy, tree and guardian feels it once per id. |
| 504 | `doStomp(h)` | functie |  |
| 514 | `startSpin(h)` | functie | A hero starts his spin: Bubu jumps and stomps; Boon's claws and Killer's gloves grow and spin around him (a shield that also gathers crystals). Nothing starts while the other power of the same hero is running. |
| 526 | `spinBeat(h)` | functie | The gloves shake the controller in three short beats (0, 0.28 and 0.56 s), so they feel different in the hand. |
| 528 | `bossShake(h)` | functie | A stomp (or the claws) next to the big tree, or next to George's throne, shakes it. |
| 540 | `newBall(x, y, vx, vy, power, life, kick, size, hop, owner, look)` | functie |  |
| 544 | `throwReady(h)` | functie sageata | This hero can throw again: everything of his is home, or his cooldown is over. |
| 547 | `throwRing(h, power, ax, ay)` | functie | One throw sends n things out in a circle, so the power goes in every direction. Stick direction = the first one. Killer and Leo throw balls, Boon throws boomerang bones: the same rules, their own numbers and their own look. |
| 568 | `recallBalls(k)` | functie | A second press while his things are still out (inside the cooldown) calls back everything of HIS. The friend's stay out. |
| 578 | `heroMotion(h, v, dt)` | functie | The weight of a hero (docs/24-sisteme-noi.md, S7.3, second part): a squash or a stretch when he starts, stops and lands, and the tail that lifts with the speed and comes after the body with a lag. Only numbers here: the painters read them (heroOpts). |
| 586 | `canRun(h)` | functie |  |
| 591 | `startRun(h)` | functie |  |
| 600 | `stopRun(h)` | functie |  |
| 601 | `updateRun(h, s, ix, iy, dt)` | functie |  |
| 625 | `updateHero(h, dt)` | functie |  |
| 746 | `updateSpin(h, dt, pressed)` | functie | The spin (claws, gloves, or Bubu's stomp) of one hero, on its own button. |
| 771 | `updateThrow(h, dt, pressed, released, held)` | functie | The throw (balls or bones) of one hero, on its own button. |
| 791 | `updateBall(dt)` | functie |  |
| 806 | `stepFlyBall(b, dt)` | functie | One ball in the air. Returns false when the ball has come home to Leo and can go. |
| 856 | `updateEggs(dt)` | functie |  |
| 884 | `enemyMul(x, y)` | functie | enemies slow down near a player on "Ușor" |
| 889 | `updateEnemies(dt)` | functie |  |
| 958 | `bossGoal()` | functie | Where the ball must land. Ciori: the nest in the tree. George: George himself, while he lies dizzy on the ground. |
| 962 | `bossBall(b)` | functie |  |
| 977 | `updateBoss(dt)` | functie |  |
| 1032 | `rocketKill(e, quiet)` | functie | The rocket (butterflyTime seconds, both heroes): a hero who touches a small enemy turns it into a diamond on the spot, and a hero who touches George takes one heart from him (once in CONFIG.rocketGeorgeCd seconds). |
| 1033 | `updateRocketTouch(dt)` | functie |  |
| 1048 | `hitBird(bd)` | functie |  |
| 1053 | `dropHero(bd)` | functie |  |
| 1069 | `updateBirds(dt)` | functie |  |
| 1093 | `stepProj(list, dt, spare)` | functie | Thrown things (pinecones, mud balls) fly in an arc and land on a marked spot. |
| 1111 | `updateDecor(dt)` | functie | The reacting decor. Grass, clover, daisies, reeds, dandelions and leaves send up a little puff of leaves, petals or seeds and rustle when a hero walks past (a stomp makes the dandelions and leaves jump). Snails pull in and a ladybug flies off and comes back. Only what is near a hero or a ball reacts. |
| 1138 | `updatePlay(dt)` | functie |  |
| 1261 | `leashBox()` | functie | The leash (CONFIG.camera): how far apart two heroes may be, in world units, so both always fit on the screen of the fixed camera. |
| 1265 | `leashOn()` | functie |  |
| 1268 | `leashStep(h, L)` | functie | One small step of hero h: if it took him farther from his friend than the leash, that part of the step is taken back, as at a wall (only back to where he just was: never through a wall or across a band). |
| 1276 | `leashPush(h, ix, iy)` | functie | Is hero h at the edge of the leash, with his stick pointing away from his friend? |
| 1281 | `onMechInput(h)` | functie | Is hero h standing where his friend needs him (a plate, a pedestal, a crank)? Then he is never walked away from it. |
| 1289 | `camTarget(L, a, b)` | functie | Where the camera wants to be for two heroes: no side effects, so a test can ask the game itself. Rules: both heroes on screen; nothing of a hero (name included) above the band at the top (HUD_TOP, 08-draw.js); the camera may look up to HUD_TOP + 20 screen pixels above the top edge of the world, and that strip is painted sky. |

## 075-duel.js

| Linia | Nume si parametri | Tip | Comentariul din cod |
|---|---|---|---|
| 29 | `duelDefs()` | functie sageata |  |
| 31 | `startDuel(kind = 'nest')` | functie | kind 'mid': the middle fight, the same as before. kind 'nest': the harder one at the nest, bigger and quicker. |
| 50 | `room(c)` | functie sageata | open ground: no trees or rocks between George and the heroes (T7.5) |
| 68 | `duelFighter()` | functie | Who the guardian goes after: the bravest player who is not hidden in the nest. |
| 78 | `duelWaiting()` | functie sageata | While a hero waits for the friend's help the fight rests: the guardian finishes what it was doing, hurts nobody and starts no new attack. |
| 80 | `duelSpares(h)` | functie sageata | Nothing touches a hero hidden in the nest. A player on "Ușor" who only helps (the guardian is after the friend) is spared too. |
| 82 | `duelCanHurt(k, how)` | functie sageata | A tired guardian can always be hit. On "Ușor" every hit counts at any time, except on a guardian that is only waiting for a hero to be helped up. |
| 83 | `duelEggs(n)` | functie |  |
| 91 | `duelHit(k)` | functie |  |
| 103 | `duelBall(b)` | functie |  |
| 113 | `duelStomp(h)` | functie |  |
| 122 | `duelLob(n, slow)` | functie | throws n pinecones: the first where the target is going, the rest around |
| 132 | `lvlOf(arr)` | functie | ---------- T15: what George throws (docs/28-t15-george-de-doua-ori.md, section 4) ---------- |
| 134 | `georgeBones(n)` | functie | n bones and balls, at the heroes: they land in a red circle and daze, like the pinecones. |
| 146 | `georgeEnemies(n, follow)` | functie | n small enemies, thrown near the heroes. follow = the ones of his last heart: they keep after Boon and Killer and never give up. |
| 162 | `updateGeorgeMid(d, dt)` | functie | The middle fight (T15): a few bones and balls, two at a time, every few seconds. |
| 170 | `georgeNestThrows(d)` | functie | The nest fight (T15): what he throws depends on the hearts he has left. Called after every heart he loses. |
| 178 | `georgeClearThrown()` | functie | George is beaten: his thrown enemies go with him (each one in a puff of dust, without diamonds). |
| 183 | `duelSnap(x, y, side)` | functie | nearest spot a guardian can stand on. side (T7.5): only on that side of the bands |
| 185 | `ok(cx, cy)` | functie sageata |  |
| 191 | `updateDuel(dt)` | functie |  |
| 213 | `go(st)` | functie sageata |  |
| 214 | `cycle()` | functie sageata | George takes turns with his tricks |
| 215 | `tire()` | functie sageata |  |
| 276 | `plan()` | functie sageata |  |
| 314 | `duelSwoop(tg)` | functie | fly in a straight line through the place where the target stands |
| 324 | `heartPath(c, x, y, s)` | functie | ---------- drawing the guardians ---------- |
| 330 | `beetle(c, d, t, mood)` | metoda | the Beetle King: a big grumpy beetle with a tiny crown |
| 337 | `owl(c, d, t, mood)` | metoda |  |
| 351 | `crab(c, d, t, mood)` | metoda |  |
| 368 | `whirl(c, d, t, mood)` | metoda | a little whirlwind with eyes |
| 379 | `frog(c, d, t, mood)` | metoda |  |
| 392 | `chick(c, d, t, mood)` | metoda | Ciorel, Ciori's little nephew |
| 395 | `george(c, d, t, mood)` | metoda | George cel Rău (second game): the same painter as the boss, the size comes from the level |
| 401 | `drawDuelBoss(c)` | functie |  |
| 415 | `drawDuelGround(c)` | functie | Things on the ground during a mini-fight: where the next attack will land, shadows. (The shelter ring is in drawNestShelter.) |
| 417 | `red(a)` | functie sageata |  |
| 429 | `drawDuelTop(c)` | functie | Things above everything: flying guardians, thrown pinecones, leaves, hearts. |

## 076-pets.js

| Linia | Nume si parametri | Tip | Comentariul din cod |
|---|---|---|---|
| 16 | `petsOn()` | functie |  |
| 17 | `petsSaved()` | functie |  |
| 18 | `petFree(L, x, y, r)` | functie |  |
| 29 | `petsStart()` | functie | At the start of a level (and again after "Încă o dată!"). |
| 46 | `petAnimOf(p)` | functie | Which move a pet shows: running or walking by its real speed, barking or meowing while it says something and stands, else standing and breathing. |
| 56 | `petAnimDef(kind, a)` | functie | The numbers of a move: frames, and stride or frames per second. 'say0', 'say1'... are the moves with the open mouth. |
| 58 | `petFrame(p, a)` | functie | The frame of the move it shows now. Walking and running go with the ground covered (p.phase), so the feet do not slide. |
| 72 | `petAnimStep(p, dt, ox, oy)` | functie |  |
| 83 | `petSay(p, pitch)` | functie | Câine barks, Lola meows: the recorded sound (or the soft made one), and the move with the open mouth while standing. |
| 89 | `addPet(k, x, y, pop)` | functie |  |
| 92 | `petOwner(p)` | functie sageata |  |
| 93 | `isBird(e)` | functie sageata |  |
| 95 | `petBuyLevel()` | functie | I10: a level where L2 calls a pet: from level 2 on (not the level with the gifts, not the big fight), with the crystal quota on. |
| 98 | `buyPet(k)` | functie | L2: hero k calls his pet (Boon: Lola, Killer: Câine) for buy.cost of his own crystals. Not while it is still with him. Returns true when the pet came. Too few crystals, or the pet is already here: the "no" sound and the number shakes (like L1). |
| 113 | `updatePetHint()` | functie | The first time on a level a hero holds enough crystals and has no pet: the card at the top tells him which button calls it. |
| 122 | `giftSwing(h, id)` | functie | A power close to a gift opens it (powerSweep). |
| 126 | `openGift(g)` | functie |  |
| 136 | `petAlive(e)` | functie | Everything that can hurt a hero on a level (2 December 2026): every small enemy (robots, snails, the children's monsters, George's thrown ones, Little George), asleep or awake, the rolling pinecones and the big birds. George himself is not one: he is the heroes' fight. |
| 142 | `petFoes()` | functie |  |
| 150 | `petClaimed(e, p)` | functie sageata | Already taken: another pet runs to it, or Lola's cloud is on its way to it. |
| 153 | `petTarget(p, h)` | functie | The closest foe inside the circle around the hero (guard), on the hero's side of every band (G4/G5). Lola picks the one closest to her hero (the first danger); Câine the one closest to himself (the shortest run). The diamonds stay on the ground. |
| 164 | `petKill(e, quiet)` | functie | One hit and it is gone: it leaves its diamonds (hurtSmall), for Boon and Killer to pick up. A bird lets go of a hero first. quiet: no puff of sparks (the ash makes its own dust). |
| 173 | `petSayCalm(p, pitch)` | functie | They do not meow or bark at every hit: at most once every quiet seconds. |
| 175 | `petMove(p, tx, ty, sp, dt, ease)` | functie | ease: he closes the gap softly (speed = distance x followGain, up to sp): walking behind a walking hero, not darting and stopping. |
| 188 | `petStep(p, dt)` | functie | One pet, one frame: out of the gift, behind his hero, or after a monster. |
| 245 | `peeSpotOk(x, b)` | functie | A spot for the pee: on ground he can walk on (grass or mud, no water, no wall), on the monster's side of every band (G4/G5). |
| 250 | `peeTotal()` | functie sageata |  |
| 252 | `peeParts(p)` | functie | Where the pee is: leg = how high the hind leg is (0 - 1), head / tail = how far the front and the end of the stream have flown (0 - 1). |
| 258 | `peeCurve(p, b)` | functie | The stream: from under his lifted leg to the middle of the monster, a curve (x, y at s = 0 - 1). |
| 264 | `curveAt(q, s, w)` | functie sageata |  |
| 265 | `peeStep(p, dt)` | functie |  |
| 281 | `peeDrop(x, y, vx, vy, gy, own)` | functie |  |
| 283 | `peeHit(b, p)` | functie | The monster is peed on: the first time it is wet (it drips), the hits-th time it catches fire. |
| 292 | `updateBurn(dt)` | functie | Each burning monster: it stands still and burns, sparks fly, then it is gone with its diamonds (petKill). A monster that went another way (a hero's hit) forgets that it was wet. |
| 322 | `hueHex(h, s, l)` | functie | A colour from hue (degrees), saturation and lightness (0 - 1), as #RRGGBB (rgba() and mix() read only that). |
| 324 | `f(n)` | functie sageata |  |
| 327 | `fireStyle(e)` | functie |  |
| 344 | `fireSheet(st)` | functie |  |
| 353 | `petLights()` | functie | The lights of the fires (on the levels with light, collectLights). |
| 358 | `updatePets(dt)` | functie |  |
| 385 | `petsSort(list)` | functie | ---------- drawing ---------- |
| 401 | `drawPetThing(c, o, t)` | functie |  |
| 476 | `drawPeeJet(c, p, b, t)` | functie | The stream: a soft golden glow, the body, a bright core, and a dashed shine that runs along it, so it is seen to flow. Beads fly off it. |
| 480 | `path()` | functie sageata |  |
| 502 | `drawDrops(c, e)` | functie | The drops that belong to one monster: the splashes of the stream, and the drips of a wet monster. |
| 511 | `drawWet(c, e, t)` | functie | A wet monster: shiny golden drops slide down it, one more pee and it burns. |
| 527 | `peeDropPath(c, x, y, s)` | functie | A drop: round at the bottom, pointed at the top. s = its height. |
| 528 | `peeBead(c, x, y, s, a)` | functie |  |
| 535 | `drawFire(c, e, t, back)` | functie | A burning monster: three Krea flames in its colour, flickering out of step, and the little things of its kind (bolts, bubbles, stars, confetti, embers). |
| 569 | `fartTotal()` | functie sageata | ---------- I5 (3 December 2026): Lola's fart, the green cloud and the ash ---------- |
| 571 | `fartParts(p)` | functie | Where she is: leg = how high the tail end is (0 - 1, as the dog's leg), cloud = how far the cloud has flown (0 - 1). |
| 577 | `fartAim(b)` | functie | The point the cloud flies to: the middle of the monster (a bird: up where it flies). |
| 578 | `fartStep(p, dt)` | functie |  |
| 592 | `updateClouds(dt)` | functie |  |
| 601 | `fartHit(q)` | functie | The cloud has arrived: every foe inside it (cloudR around the point on the ground, on the same side of every band) turns to ash. One slow motion for all of them. |
| 613 | `ashStyle(e)` | functie | The colours of the ash of one kind of monster: the hue of its fire (PET_FIRE), soft and pale, never grey. |
| 622 | `ashMake(e, bird, st)` | functie |  |
| 665 | `ashStart(e, q)` | functie | A foe starts to turn to ash. A monster or a pinecone stands still in the meantime (e.ashT) and is drawn only as its ash; a bird lets go of a hero, falls out of the sky at once (its diamonds too) and only its ash stays up there. |
| 673 | `updateAshes(dt)` | functie |  |
| 688 | `slowMo()` | functie | The whole game slows down for a moment: never more often than once every slow.gap real seconds. |
| 693 | `slowScale(dt)` | functie | Called every frame with the real time that passed; returns how fast the game runs now (1 = normal, slow.scale = slowest). |
| 701 | `slowEnv(t, S)` | functie sageata |  |
| 703 | `slowZoom()` | functie | The camera comes a little closer while the game is slow (worldView). |
| 708 | `fartPuff(c, x, y, r, a, n)` | functie | One soft puff, like a dab of watercolour: a darker belly, the body, a light top. With the Krea puffs (anim_fart): one of them. |
| 719 | `drawFartCloud(c, q, t)` | functie | The cloud: a trail of puffs that grows from her tail to the monster, then a big billow over it with wavy smell lines on top. |
| 745 | `drawAsh(c, a, t)` | functie | The ash of one foe, in four acts: its colour drains into ash (shivering a little), it stands still and cracks, it crumbles from the top down into the wind - grain by grain, with the little things of its kind - and a soft heap is left that fades. |
| 765 | `flush()` | functie sageata |  |

## 085-draw3d.js

| Linia | Nume si parametri | Tip | Comentariul din cod |
|---|---|---|---|
| 22 | `view3dLevel(L)` | functie | The levels drawn in 3D so far. The others stay 2D even with "Lume 3D" on, until their step (docs/29-plan-3d.md). |
| 24 | `view3dOn()` | functie | Is the 3D world drawn this frame? Only while playing a 3D level, with the option on and WebGL working. |
| 27 | `init3D()` | functie | The WebGL canvas, made once, the first time it is needed. Without WebGL the game stays in 2D (ok = false). |
| 49 | `size3D()` | functie | The 3D canvas has the same size and place as the 2D one. |
| 56 | `tex3D(src, mips)` | functie | A texture from a canvas or a picture, in the colors it was painted in. |
| 62 | `depth3D(map)` | functie | The shadow of an upright picture follows its shape, not its rectangle. |
| 64 | `upright3D(w, up, down)` | functie | An upright picture: its foot is at its origin, it is w wide and looks up + down tall on the screen ((up + down) * tan(tilt) in the world). |
| 68 | `artMat3D(n)` | functie | One material per Krea picture, and its faded twin: a hero (or a monster, Lola, Câine) behind it is drawn over it, as in 2D. |
| 75 | `screenQuad3D(map, order, multiply)` | functie | A full-screen layer that rides with the camera (the flat things, the paper). |
| 83 | `build3D(L)` | functie | A new level: the ground, the things that stand up, empty pools for the painted ones. |
| 121 | `box3D(it)` | functie | The box of a painted thing around its foot, in world units: [width, up, down]. Measured on level 1 (tests/lume-3d.js). |
| 128 | `foot3D(it)` | functie | Where a standing thing has its foot: where it is sorted (y), and its x. |
| 131 | `paintSlot3D(b)` | functie | A painted upright picture from the pool of its size. |
| 145 | `draw3D(v)` | functie | Draws the 3D world for this frame. v: the view of worldView (left, top, zoom). |
| 201 | `hide3D()` | functie | Hides the 3D canvas when the world is drawn in 2D (other screens, option off, a 2D level). |

## 08-draw.js

| Linia | Nume si parametri | Tip | Comentariul din cod |
|---|---|---|---|
| 6 | `heroOpts(h)` | functie |  |
| 13 | `heroTop(k)` | functie sageata | how tall each hero is: where the stars, the name and the ○ go |
| 20 | `heroInWay(x, y, w, h, only)` | functie | Is a hero standing where we want to write? Used by the few texts that stay in the world, so they never cover anybody. only: check just this hero. The box is the painted body, without the name above it. |
| 24 | `drawParts(c)` | functie |  |
| 47 | `drawDownRing(c, h, by)` | functie | The ten seconds of a hero who is down: ten beads around him, one going out every second, and the number over his head. It pops at every second and grows coral in the last three. Nothing dark: it is a countdown, not a threat. |
| 63 | `drawClawRing(c, h)` | functie |  |
| 78 | `drawGloveRing(c, h)` | functie | The ring of Killer's whirl gloves: two gloves chasing each other, each with a ribbon behind (one blue, one white), and a dotted white circle on the ground, like the line in the middle of a pitch. It turns the other way than the claws. |
| 97 | `ghostCanvas(h, g)` | functie |  |
| 104 | `drawRunTrail(c, h)` | functie |  |
| 126 | `drawHeroFull(c, h)` | functie |  |
| 186 | `drawHeroRing(c, h, cfg)` | functie | The ring under a hero (the new look): a disc in his color, a ring around it, then a cream edge and a violet one. In a fight with George (ringFight) the ring is cut in CONFIG.ring.hits pieces and every hit makes one red (h.ringHits). When they are all red it pulses: the next hit makes him dizzy. A short red flash shows the piece that just turned. |
| 204 | `drawSmallHp(c, e, x, y)` | functie | Small enemies show how many hits they still take, once they were hit. |
| 208 | `drawBossTargets(c)` | functie |  |
| 221 | `drawProjWarn(c, list)` | functie | the spot where a thrown pinecone will land |
| 228 | `drawProjs(c, list)` | functie |  |
| 241 | `worldView()` | functie | What part of the world the screen shows this frame: left, top and zoom. The 2D world and the 3D world (draw3D) use the same. |
| 249 | `drawWorld(c)` | functie |  |
| 264 | `drawWorldFlat(c, v)` | functie | What lies on the ground, under everything that stands: water, rings, the eggs and stars, the guides, the plates. c is already in world coordinates. The 3D world (085-draw3d.js) paints the same into a layer that lies on its ground. |
| 312 | `collectStanding()` | functie | Everything that stands up, sorted by depth, into _sorted: {y, k, o}. drawStanding draws one of them. |
| 326 | `drawStanding(c, it, t)` | functie |  |
| 392 | `drawWorldTop(c, v)` | functie | What flies over everything that stands: George's throws, the magic ball, the birds, the waterfall, the particles. |
| 443 | `drawWind(c, t)` | functie | Wind streaks, in screen space. |
| 457 | `hintTarget()` | functie |  |
| 467 | `nearestEgg(h, reqOnly, maxD)` | functie | The helper arrow: a soft arrow next to a hero that shows where to go and, in a small bubble, what waits there. |
| 472 | `guideTarget(h)` | functie |  |
| 496 | `drawGuides(c)` | functie |  |
| 529 | `drawMechAct(c, k, act, x, y, r, t)` | functie |  |
| 535 | `drawHints(c, v)` | functie |  |
| 591 | `pressLabel(k)` | functie sageata |  |
| 593 | `levelProgress()` | functie | How far the level is: eggs in groups, then the guardian, then the nest. |
| 608 | `seg(k)` | functie sageata |  |
| 617 | `drawProgress(c)` | functie |  |
| 647 | `drawPort(c, k, cx, cy, r, dizzy)` | functie | The round picture of a hero (the one painted after the children's drawings) in a ring of his color; r = the radius of the ring. |
| 659 | `drawTick(c, x, y, r)` | functie | A round green tick, painted: the quota is found. |
| 669 | `drawBadge(c, k, x, y)` | functie | The corner badge: portrait, name, difficulty and, when the level has a quota, "found / quota" in green (done) or red (still missing). 300 x 108, inside the band (16 to 124). |
| 692 | `downBanner()` | functie | "Ajută-l pe Boon! ○" while a friend is down and the seconds are running. It comes before any other banner. |
| 696 | `waitBanner()` | functie |  |
| 707 | `drawMidCard(c, ban)` | functie | The card in the middle, with what a banner says when there is one. A banner never comes down over the world. |
| 785 | `drawHUD(c)` | functie |  |
| 800 | `lightSprite(col)` | functie |  |
| 807 | `addLight(x, y, r, col, a, glow)` | functie |  |
| 812 | `drawStarSpark(c, x, y, r, a)` | functie | A little four-pointed sparkle (the rocket's shine). |
| 817 | `collectLights(L)` | functie |  |
| 845 | `drawLightMap(c, v)` | functie |  |
| 873 | `waterSpark()` | functie |  |
| 880 | `drawWater(c, L, t, l, tp, vw, vh)` | functie |  |
| 898 | `moteKind(L)` | functie |  |
| 900 | `moteSprite(col)` | functie |  |
| 906 | `moteInit(L)` | functie |  |
| 914 | `drawMotes(c, v)` | functie |  |
| 941 | `heroScreenBox(h, v)` | functie |  |
| 945 | `frontOffset(L, v)` | functie |  |
| 949 | `updateFront(L, v)` | functie | the alphas: called while drawing, from the time that passed in the game |
| 966 | `drawFront(c, v)` | functie |  |
| 979 | `drawWordBubbles(c, v)` | functie | The balloon with the meaning of the word a hero just said (T13): the word as he said it, and under it what it means. One balloon per hero. It sits over his head, in his color; if there is no room above (the band at the top), it goes under him. It never covers a hero and never goes over the band. |
| 1008 | `drawGeorgeTalk(c, v)` | functie | When George comes, Boon tells Killer and Killer answers (8 December 2026, Snd.georgeSay): the line being said, in a big balloon over the hero who says it, in the language of the game (STR gtalk.<level>.<mid\|nest>.b / .k). |
| 1031 | `drawPlay(c)` | functie |  |
| 1052 | `drawEdgePulse(c)` | functie | The last three seconds: the edge of the screen breathes in the fallen hero's own color. Never red-dark, never black. |
| 1062 | `drawNestShelter(c)` | functie | The shelter ring around the nest. It is there on every level: lighter when a hero stands inside, stronger during a mini-fight. |
| 1070 | `drawDecor(c, l, tp, vw, vh)` | functie | The moving decor on screen (snails, ladybugs), every frame. All other decor is already in the level picture. |
| 1086 | `drawArenaBack(c)` | functie | the torches of fire around the arena |
| 1090 | `drawThrone(c)` | functie |  |
| 1097 | `drawGeorgeBoss(c, o, t)` | functie |  |

## 09-screens.js

| Linia | Nume si parametri | Tip | Comentariul din cod |
|---|---|---|---|
| 11 | `heroOf(p)` | functie sageata | which hero (0 Bubu, 1 Leo) player p plays |
| 20 | `emptyResult()` | functie sageata | One save for everything. The settings are shared by the two games. Each game keeps its own progress: the first game at the top of the save (as before), the second one in g2. Progress of a game (a "slot"): level the chapter "Continue" starts (see chapters() in 06-level.js) max how far the players have ever got: chapters 0 .. max are open on the Chapters screen results the best result of every chapter played: { eggs, stars, med: [3 medals] } eggs, stars the team total = the sum of results. Still written, so that an older version of the game can read the file. |
| 21 | `sumResults(res)` | functie |  |
| 23 | `migrateSave(d)` | functie | A save from before chapters (version 3 or older) becomes version 4. It changes only what is missing, so it can run again. |
| 38 | `remapSave(sl)` | functie | The chapters of the second game in the order of the save (sl.order, or the old order when there is none) are put in today's order: each result goes with its chapter, "Continue" points at the first chapter not finished yet, and nothing that was open closes. |
| 51 | `load()` | metoda |  |
| 52 | `slot(id)` | metoda | the progress of one game |
| 54 | `own()` | metoda | the progress of the chosen game, made if it is not there yet |
| 56 | `lexOf(k)` | metoda | The dictionary (T13): the words each hero has said, by id. Lives in the slot of the game, in the field lex: { '0': [ids], '1': [ids] }. A save without it has no words yet. |
| 57 | `lexCount()` | metoda |  |
| 58 | `lexAdd(k, id)` | metoda |  |
| 60 | `newGame()` | metoda | "New game": the progress of the chosen game is erased. The other game and the settings stay. |
| 63 | `finish(i, r)` | metoda | Chapter i is over with result r. The chapter keeps its best result, "Continue" moves on only if this was the chapter it pointed at, and the chapters up to the next one open. |
| 74 | `write()` | metoda |  |
| 82 | `apply()` | metoda | Puts the saved settings back: language, volumes, difficulty, keys, who plays whom. |
| 103 | `hasProgress(id)` | metoda |  |
| 105 | `maxOpen(id)` | metoda | the furthest chapter open on the Chapters screen (-1: no chapter was ever finished, the button is not shown) |
| 110 | `hitAdd(x, y, w, h, id, v, act, val)` | functie | Mouse: every clickable thing adds a rectangle while it is drawn. |
| 111 | `hitFind(p)` | functie |  |
| 117 | `pressedGo()` | functie sageata | Any "go on" press: ✕ on any controller, Enter, Space, a player's power key or a mouse click. |
| 119 | `pressText()` | functie | What to press to go on: ✕ when a controller plays, otherwise the power key of a keyboard player. |
| 125 | `fitText(c, str, x, y, size, maxW, col, o)` | functie |  |
| 131 | `swapHeroes()` | functie | The two players trade heroes. Controllers, keys, difficulty and the helper arrow stay with the players. |
| 136 | `cycleDiff(k, d)` | functie |  |
| 137 | `setLanguage(l)` | functie |  |
| 143 | `paintMeadowScene(skyT, horizon, seed)` | functie |  |
| 162 | `paintJungleScene(horizon, seed)` | functie | The backdrop of the second game: the jungle at night, under the moon and the northern lights. |
| 180 | `titleBackdrop(id)` | functie | The start-screen backdrop of each game is painted once, the first time it is needed. |
| 185 | `setGame(id)` | functie | Sets up the game (the second game is the only one now): its heroes, villain and boss values, its texts, pictures, music and progress. |
| 192 | `initScreens()` | functie |  |
| 195 | `drawBackdrop(c, cv)` | functie |  |
| 196 | `prompt(c, str, x, y, size, t)` | functie |  |
| 200 | `drawBoot(c, t)` | functie | ---------- boot + title ---------- |
| 209 | `titleMenu()` | functie | The buttons under the heroes: "Continue: ...", "Chapters", "New game". At the very first start only one, and it says "Start!". |
| 218 | `titleGo()` | functie | What the chosen button does, once every player who joined is "Ready!". |
| 228 | `askYesNo(title, sub, yes, ok)` | functie | A small yes / no question over the start screen or the pause. "No" is the one shown first, so a child who keeps pressing ✕ cannot erase anything by chance. ○ or Backspace also say no. |
| 229 | `askRows()` | functie |  |
| 230 | `updateAsk()` | functie |  |
| 231 | `drawAsk(c, t)` | functie |  |
| 232 | `updateTitle(dt)` | functie |  |
| 259 | `drawGear(c, x, y, r, col, t)` | functie |  |
| 266 | `drawTitle(c, t)` | functie |  |
| 330 | `chapterLayout()` | functie |  |
| 340 | `Game.toChapters()` | functie |  |
| 347 | `updateChapters(dt)` | functie |  |
| 352 | `move(row, col)` | functie sageata |  |
| 365 | `chapterPic(i, ch)` | functie | the little picture at the top of a card: the level's sky and ground and the three pictures of its story card. Painted once. |
| 378 | `drawCrownIcon(c, x, y, s)` | functie |  |
| 387 | `drawPadlock(c, x, y, s)` | functie |  |
| 396 | `drawChapterCard(c, i, ch, p, t, open)` | functie |  |
| 426 | `drawChapters(c, t)` | functie |  |
| 438 | `drawIntroIcon(c, kind, x, y, t, Lx)` | functie | ---------- level story card ---------- |
| 459 | `drawIntroIconL(c, kind, x, y, t, Lx)` | functie | The pictures on the story card of the second game. Returns false for a picture that is the same in both games. |
| 488 | `drawDim(c, a)` | functie |  |
| 489 | `drawIntro(c, t)` | functie |  |
| 506 | `drawIntroTalk(c, talk, def, x, y, cw, t)` | functie | The start card as a talk: the three pictures, smaller, then the heroes' lines, each with the hero's name in his color. The line the heroes are saying now (Snd.introLine) is full; the others are a little paler. |
| 523 | `drawLoading(c, t)` | functie |  |
| 530 | `levelMedals()` | functie | Three little medals give the bigger player something extra to aim for. |
| 531 | `drawMedal(c, i, x, y, got, t)` | functie |  |
| 546 | `drawLevelEnd(c, t)` | functie |  |
| 585 | `menuNav(o, key, rows)` | functie | ---------- menus: pause and settings ---------- A menu is a list of rows. A row is one of: go { label, ok() } a button opt { label, value, chg(dir) } a choice, changed with left / right (or OK) slide { label, v, chg(dir), set(v) } a volume slider, 0 to 1 text { label } a line of text, cannot be chosen |
| 600 | `drawMenu(c, t, title, rows, sel, o)` | functie |  |
| 640 | `pauseRows()` | functie | ---------- pause ---------- |
| 641 | `leave(go)` | functie sageata |  |
| 651 | `resumeGame()` | functie |  |
| 652 | `updatePause()` | functie |  |
| 658 | `drawPause(c, t)` | functie |  |
| 665 | `openSettings()` | functie | ---------- settings ---------- |
| 669 | `closeSettings()` | functie |  |
| 673 | `setMsg(m)` | functie |  |
| 674 | `setPage(page, p)` | functie |  |
| 675 | `settingsBack()` | functie |  |
| 679 | `toggleFullscreen()` | functie |  |
| 687 | `findSpeakers(k)` | functie |  |
| 706 | `isPadSpeaker(label)` | functie sageata | The list of speakers is known. A speaker that calls itself a controller is chosen at once (unless the hero's speaker is already one in the list): the first one for the first hero, the second one for the second hero. Left / right still changes it (two controllers have the same name: only the ear can tell which is which). No controller: the screen says what was found, and that the controller speaker needs a USB cable (over Bluetooth the Mac does not show it). |
| 707 | `speakersFound(k)` | functie |  |
| 726 | `spkWhere()` | functie | 8 December 2026: where everything plays now, in one sentence: the music (the computer's speakers, never a controller: keepMainOff), Boon's sounds and Killer's sounds. So the owner can see it without guessing by ear. |
| 727 | `out(k)` | functie sageata |  |
| 732 | `sinkOf(list, k, skip)` | functie | I7: the speaker of hero k in a list: by its id first, else by its name (an old save, or Chrome gave it a new id), but never the one of the other hero (skip) - two controllers have the same name. null = the computer. |
| 740 | `padSpeakerOn(k)` | functie | "Pornește difuzorul din controller": Chrome's chooser of controllers (WebHID), then the command that turns the DualShock 4 speaker on. The chooser opens only after a click or a key: a controller button is not enough for Chrome. |
| 754 | `hookSpeakerChanges()` | functie |  |
| 763 | `pickSpeaker(k, d)` | functie |  |
| 779 | `captureKey(k, f)` | functie |  |
| 792 | `settingsRows()` | functie |  |
| 794 | `vol(label, id, test)` | functie sageata |  |
| 837 | `updateSettings(dt)` | functie |  |
| 850 | `drawPadTester(c, x, y, g, t)` | functie |  |
| 852 | `b(n)` | functie sageata |  |
| 880 | `drawPadBody(c, x, y, cw, k, t)` | functie |  |
| 882 | `step(n, yy, done, label, w)` | functie sageata |  |
| 887 | `small(str, yy, col)` | functie sageata |  |
| 900 | `drawSettings(c, t)` | functie |  |
| 913 | `restoreSpeakers(ask, quiet)` | functie | quiet: a controller was plugged in or out. Nothing is asked: a lost speaker sends its sounds to the computer until it is back |
| 933 | `startEnding()` | functie | ---------- the Sunset Festival ---------- |
| 962 | `updateEnding(dt)` | functie |  |
| 981 | `drawEndingL(c, t)` | functie | The end of the second game: the Rainbow Party. The crystals are the present, the heroes get medals, and little stars fly in and hug them. |
| 986 | `bob(k)` | functie sageata |  |
| 1040 | `drawEnding(c, t)` | functie |  |
| 1046 | `bob(k)` | functie sageata |  |
| 1080 | `dictList(k)` | functie |  |
| 1081 | `openDict()` | functie |  |
| 1085 | `closeDict()` | functie |  |
| 1086 | `dictSay(k, i)` | functie |  |
| 1090 | `updateDict(dt)` | functie |  |
| 1094 | `setK(k)` | functie sageata |  |
| 1110 | `drawDict(c, t)` | functie |  |

## 10-main.js

| Linia | Nume si parametri | Tip | Comentariul din cod |
|---|---|---|---|
| 7 | `resize()` | functie |  |
| 15 | `goFullscreen()` | functie |  |
| 16 | `mousePos(e)` | functie |  |
| 30 | `Game.toTitle()` | functie |  |
| 36 | `Game.startGame(cont)` | functie | cont: from the chapter "Continue" points at. Otherwise a new game from the first chapter (the progress of this game is erased). |
| 42 | `Game.startChapter(i)` | functie | One chapter chosen on the Chapters screen. Nothing is erased. |
| 49 | `Game.goLevel(idx)` | functie | A player joins with the keyboard only on the start screen. In a level, Enter or Space in the pause menu must not make the second hero join (a child playing alone would suddenly have a friend nobody plays). Controllers can still join any time. |
| 51 | `finishChapter()` | functie | The chapter that is being played is over: its best result is kept and the team total becomes the sum of all results. |
| 56 | `Game.levelEnd()` | functie |  |
| 57 | `Game.toEnding()` | functie |  |
| 59 | `update(dt)` | functie |  |
| 100 | `levelOverlay(L)` | functie | the 3D world has no paper yet (step 5 of docs/29-plan-3d.md) |
| 102 | `draw()` | functie |  |
| 124 | `frame(ts)` | functie |  |

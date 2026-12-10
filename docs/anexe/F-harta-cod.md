<!-- GENERAT AUTOMAT de tools/gen-docs.js. Nu edita de mana: ruleaza din nou scriptul. -->

# Anexa F. Harta codului, sectiune cu sectiune

Fiecare fisier este impartit in sectiuni. O sectiune incepe la un comentariu-titlu (`// ---- ... ----`, `/* ---- ... ---- */` sau un bloc `/* ... */`) si tine pana la urmatoarea. Asa fiecare linie de cod are un loc numit, iar capitolul din docs/ cu acelasi nume o explica.

## 00-head.html (16 linii)

| Liniile | Sectiunea |
|---|---|
| 1-16 | tot fisierul |

## 01-config.js (616 linii)

| Liniile | Sectiunea |
|---|---|
| 2-7 | BUBU ȘI LEO: OUĂLE DE AUR |
| 8-11 | Names (all other texts, Romanian and English, are in the STR table below CONFIG) |
| 12-43 | Heroes (index 0 = Player 1, index 1 = Player 2) |
| 44-62 | Game length |
| 63-71 | Difficulty, chosen per player on the start screen |
| 72-76 | Nest: a hero in it is hidden on every level, the wind does not move it, nothing can hit it |
| 77-86 | Rescue: a hero who was hit cannot walk until the friend comes and presses □ (both games) |
| 87-125 | Co-op mechanisms of levels 7 - 12 (T7): bands cut the map, each crossing opens only when both heroes do their part. |
| 126-130 | The help comes from ANYWHERE on the level (2 December 2026): Boon sends a bone, Killer sends a ball. Nobody has to come close. |
| 131-136 | The ten seconds, then "together": nobody leaves the spot and there is no restart. After the ten seconds, or when both |
| 137-225 | Winter on level 1 (5 December 2026, src/079-winter.js, docs/10-gameplay.md "Iarna"): snow, ice that slides, George's |
| 226-299 | Small enemies: beetles and pinecones (robots, snails and birds in the second game) |
| 300-308 | Obstacles |
| 309-315 | Helpers |
| 316-323 | Boss |
| 324-342 | Two mini-fights per level: one in the middle of the path, one at the nest |
| 343-351 | Controls (keys and controller/keyboard are chosen in Setări). |
| 352-368 | Run: press the left stick (L3) |
| 369-373 | Sound |
| 374-383 | The DualShock 4 speaker over a USB cable (2 December 2026, docs/06-sunet.md). On a Mac the controller's sound goes to its headphone |
| 384-404 | The voices of Boon and Killer (T13): short recorded lines of two children playing dinosaurs (docs/26-limba-personajelor.md) |
| 405-410 | Look |
| 411-539 | The look of levels 7 - 12 and of the heroes (docs/24-sisteme-noi.md, S7) |
| 540-616 | The second game, "Cea mai grea luptă" (invented by the children) |

## 015-lang.js (378 linii)

| Liniile | Sectiunea |
|---|---|
| 2-10 | SETTINGS chosen in the game's "Setări" menu (saved on this computer) and |
| 11-13 | Puts the chosen game's own heroes, villain and boss values into CONFIG. |
| 14-110 | A text of one of the two games, whichever game is being played (for the screen where the game is chosen). |
| 111-366 | the second game, "Cea mai grea luptă". A key that starts with L: takes the place of the same key without it. |
| 367-369 | The start card as a talk between the heroes (tools/voci/intro.py): [{ w: 0 Boon / 1 Killer, text }], or null for a chapter without one. |
| 370-378 | Readable name of a keyboard key, for the "choose the keys" screen. |

## 02-core.js (824 linii)

| Liniile | Sectiunea |
|---|---|
| 2-57 | CORE: math, colors, watercolor painting helpers, paper texture, text |
| 58-74 | A closed blob with slightly irregular, hand-painted edges. |
| 75-93 | Watercolor wash: a few translucent layers plus a soft darker rim where pigment pools. |
| 94-202 | Opaque painted shape for characters: solid fill with a soft colored rim. |
| 203-298 | The pattern of a tile of w x h units. sprite() paints at double size, so the pattern is shrunk by half to be w x h again. |
| 299-474 | The materials of the world (T6.3): wood, metal, stone, crystal, leaf, lava |
| 475-497 | A wobbly brush line through points. |
| 498-530 | Paper: noise-generated grain, soft blotches and a few fibers. Multiplied over the whole screen. |
| 531-542 | Per-scene overlay = paper + warm light tint + soft violet-brown vignette. |
| 543-580 | Sky colors drift from afternoon (t=0) to sunset (t=1) to dusk (t=1.3). |
| 581-605 | The sky of the second game: night, a big moon, stars and northern lights in the seven rainbow colors. |
| 606-621 | Two rows of pointed mountains with pale snow on top, for George's arena. |
| 622-640 | Layered distant hills along a horizon line. night = the colors are used as they are (no afternoon haze). |
| 641-668 | Text. No black outlines: a soft cream halo and a warm shadow instead. |
| 669-678 | The ✕ button as a painted icon (blue cross on a cream disc). |
| 679-688 | The □ button as a painted icon (pink square on a cream disc): help the friend. |
| 689-698 | L1: give an egg to the friend. A cream disc with a lilac rim and the letters L1 (the shoulder button). label: another shoulder button (iconL2). |
| 699-700 | L2: call the pet (I10). The same disc as L1. |
| 701-701 | Text that may contain ✕ or □, drawn with the painted icons. Returns nothing. |
| 702-711 | ○: help the friend. Same shape as ✕ and □, in the warm coral of the ○ button. |
| 712-724 | L3: the cap of the left stick with the letter L and a little arrow pressing it down. |
| 725-748 | The four button signs that can stand inside a text: ✕ □ ○ and ◉ (= L3, pressing the left stick). |
| 749-750 | A painted card (panel) used by menus and story screens. |
| 751-824 | Things that never change are painted once and then stamped: much faster per frame. |

## 03-audio.js (883 linii)

| Liniile | Sectiunea |
|---|---|
| 2-72 | SOUND: everything is generated with the Web Audio API. |
| 73-73 | building blocks: every sound is made on the bus it is given |
| 74-103 | A controller's speaker is tiny: it cannot play low notes. On such a speaker (bus.small) anything low goes one or two octaves up. |
| 104-117 | A tiny cartoon voice: a buzzy tone through a moving "mouth" filter. f0 -> f1 is the melody of the syllable. |
| 118-130 | A soft roar or growl: a low triangle that slides down, with a quick tremble (the "rrr"). Warm, never harsh. |
| 131-145 | instruments |
| 146-239 | music: calm pentatonic patterns, a different one per level |
| 240-454 | the heroes' own language: 33 invented words each |
| 455-472 | A line of the voice. quiet = 0..1 (a hum or a puff is quieter). Returns the id of the line, or -1. |
| 473-540 | The speech chain of a small speaker: lift 1 - 4 kHz, where a tiny speaker is loud and words are understood, and make it louder. |
| 541-542 | sound effects |
| 543-544 | Every effect gets: b = the bus to play on, t = the time now on that bus, x = an optional value. |
| 545-560 | the heroes' own sounds (volume "Sunete personaje"; they can play in the controller) |
| 561-671 | the world (volume "Sunete ambientale") |
| 672-684 | Running (L3) in the first game too: the same short soft whoosh. |
| 685-691 | Which bus a sound goes to (also for the tests): name = a sound of fx / fx2, or null for the voice of the hero (talk, words, intro). |
| 692-703 | play('egg', 3, k): k = the hero who made the sound. Their sounds go to their own speaker when one was chosen. |
| 704-829 | the controller's own speaker (only when the system shows it as an audio output) |
| 830-851 | Chrome's chooser of controllers. It opens only right after a click or a key (not a controller button). |
| 852-883 | Voice-over with a system voice in the chosen language, when one is installed. |

## 04-input.js (169 linii)

| Liniile | Sectiunea |
|---|---|
| 2-148 | INPUT: two DualShock 4 controllers through the Gamepad API (standard mapping) |
| 149-169 | Settings: play hero k with a controller or with the keyboard. |

## 05-chars.js (361 linii)

| Liniile | Sectiunea |
|---|---|
| 2-26 | CHARACTERS AND THINGS: all drawn with canvas shapes, picture-book style. |
| 27-70 | BUBU: round baby triceratops, orange with green spots and a tiny red scarf. |
| 71-117 | LEO: young footballer, yellow shirt, blue shorts, red headband. |
| 118-131 | The football: cream with terracotta patches (Leo). In the second game Killer has his own ball: white with hexagons. |
| 132-163 | CIORI: a mischievous plum-colored crow. mood: cheeky \| dizzy \| sorry \| happy |
| 164-232 | Grumpy sleepy beetle. state: sleep \| wake \| chase \| return \| stun \| knock |
| 233-273 | The thing the heroes gather: a golden egg in the first game, a rainbow crystal (or the secret star) in the second. |
| 274-290 | The helper that makes both heroes fast for a moment: a butterfly in the first game, a little rocket in the second. |
| 291-307 | A woven nest seen from above. |
| 308-328 | Small painted icons for hints (no words needed). |
| 329-333 | The two heroes of the game being played: Bubu and Leo, or Boon and Killer. |
| 334-340 | The small enemy that sleeps and wakes up: a beetle, or one of George's robots. |
| 341-347 | The small enemy that comes down a lane: a rolling pinecone, or a sticky snail. |
| 348-361 | A big gear that rolls down its lane (T8): painted tin, a ring of teeth that turns with the rolling, a bright hub. |

## 055-lupta.js (931 linii)

| Liniile | Sectiunea |
|---|---|
| 2-10 | THE SECOND GAME, "CEA MAI GREA LUPTĂ": its characters and things. |
| 11-87 | A soft tapered tube along a curve: tails, necks, arms, legs. |
| 88-139 | A round part (body, head, boot) in the new look: the same blob as puff(). |
| 140-170 | Rotates the point (x, y) around (cx, cy) by a, into out[i], out[i + 1]. |
| 171-233 | Killer's 10, "sewn on": a patch around the digits and a dotted cream stitch just outside them. |
| 234-286 | KILLER: the big one's hero. A footballer all in blue, number 10, big red boots, a round head with big eyes and a wide grin. |
| 287-377 | Killer's ball, like in the drawing: white, with hexagons. |
| 378-474 | One of George's robots: asleep (a slow light), awake (!), chasing, dizzy. Same states as the beetle of the first game. |
| 475-506 | A sticky snail that crawls down its lane and leaves a shiny trail. o.state 'stun' = it hides in its shell. |
| 507-531 | A big jungle bird. It flies high: only its shadow touches the ground. o.grab = it carries a hero. o.spy = the small one that brings news to George. |
| 532-555 | A rainbow crystal: a cut gem in one of the seven colors, with a soft glow. |
| 556-614 | The secret star hidden behind the door: big, golden, with a ring in all the rainbow colors. |
| 615-644 | The seesaw of level 7 (T7.4): the Krea picture, rocking around its log. |
| 645-657 | The stepping lilies that grow over a water crossing when it opens (a gate that opens by itself or for a hero who waits for help). |
| 658-675 | The crank: a wooden post with a wheel and a handle, and a rope that runs to the raft. It turns a third of a circle for each turn. |
| 676-690 | The raft: a giant lily leaf with a raised rim and a pink flower. It bobs a little on the water, and more when it moves. |
| 691-725 | The sliding door of a tin wall (T8): a panel with chevrons that goes up when the gate opens. Behind it the floor of the crossing. |
| 726-753 | The arrows that run on a conveyor belt (T8). |
| 754-787 | The crystal a hero carries: above his head, held up. |
| 788-846 | The stone door of the cave: violet slabs with the sign of the crystal that opens it. It sinks into the ground when the gate opens. |
| 847-860 | The helper of the second game: a little rocket. Whoever touches it makes both heroes fast. |
| 861-873 | Things thrown in the second game: a glowing rock (George) and a spear (his soldiers). |
| 874-900 | One of George's soldiers: a small lizard with a helmet and a spear. They stand around the arena. throwT > 0 = it just threw. |
| 901-913 | One goalkeeper glove: red, white palm, a blue star in the palm. sd = which side it points to. |
| 914-926 | Boon's boomerang bone: two round ends and a shaft, cream amber, with a small crack. |
| 927-931 | What a thrown thing looks like: Killer's and Leo's ball, or Boon's bone. |

## 06-level.js (1476 linii)

| Liniile | Sectiunea |
|---|---|
| 2-74 | LEVELS: definitions, generator (with a reachability check so every egg can |
| 75-156 | The tin wall of level 8 (T8): riveted panels with seams, a lit top edge and a violet shadow on its right side. The sliding door is drawn every frame (drawDoor). |
| 157-161 | Winter (5 December 2026, 079-winter.js): the snowy colors and the snowy Krea pictures of level 1 (art/krea/l1w_*, tools/iarna/decor.py). |
| 162-163 | The level that is in winter (CONFIG.winter.level). |
| 164-174 | The palette of a level: PALS, with the calm Krea colors over it when the new look is on (and the snowy ones in winter). |
| 175-198 | What the slow ground looks like: mud in the first game; slime, quicksand or tangled vines in the second. [dark rim, body, light, blotch 1, blotch 2, shine] |
| 199-241 | The order of the second game before 27 November 2026: six levels, the big fight, then the levels of Part Two. |
| 242-267 | How long a level lasts (seconds): the sun, the medal and the help in updatePlay read this, not CONFIG.levelDuration. |
| 268-284 | the path from the start to the nest |
| 285-318 | water |
| 319-365 | bands (T7, levels 7 - 12): a chasm, water, lava or a wall from the top to the bottom |
| 366-440 | bonus stars: one per third of the map |
| 441-449 | the toy of the level (T7.4): a seesaw from a fallen trunk. Two heroes at its ends make it rock; it gives nothing |
| 450-458 | the toy of level 8 (T8): a big red button. Pressed, every robot on the screen dances for 5 seconds (once in 30 seconds) |
| 459-468 | the toy of level 9 (T8): three giant lily pads on a bank. Whoever steps on one jumps high (only how it looks) with a "boing" |
| 469-497 | mud, pinecone lanes, windmills |
| 498-523 | trees, rocks, haystacks |
| 524-566 | reachability (flood fill from the start) |
| 567-584 | beetles |
| 585-597 | sparkling trees (hide eggs) and the treetop star |
| 598-637 | T15: enough small enemies to give the diamonds (they are the only place diamonds come from) |
| 638-661 | golden eggs, in waves from left to right |
| 662-676 | lanterns along the path (sunset level) |
| 677-725 | painting |
| 726-744 | The decor of the second game: as many kinds, with the same ways of reacting, but the things of a jungle at night. |
| 745-790 | One picture of a kind of decor, drawn once and cached. v = which of the 4 looks it has. |
| 791-854 | The decor of the second game (the jungle at night). Glowing things get a soft halo of their own color. |
| 855-859 | Which Krea picture a tree of the calm look is, and how tall. |
| 860-887 | drawArt, and the same picture noted in L.stand3d: in the 3D world it stands up (085-draw3d.js). |
| 888-1183 | Second game: a rock with little crystals growing on it, a big glowing mushroom, a torch, a totem with a rainbow pinwheel. |
| 1184-1195 | A bunch of hanging vines with leaves and a few glowing flowers. sway moves the lower ends (the bunch over the door is drawn every frame). |
| 1196-1206 | The door of the hideout: an arched wooden door with a rainbow knob. x = middle, y = the ground line. |
| 1207-1371 | Granulation speckles, watercolor blooms and the warm afternoon light (at night: the cool light of the moon). |
| 1372-1476 | The boss arena: one screen, the tallest tree in the valley. |

## 065-mech.js (685 linii)

| Liniile | Sectiunea |
|---|---|
| 1-37 | MECHANISMS (T7): the bands that cut a new level from top to bottom, and the gates |
| 38-131 | The band's middle at height y, and its left and right edges there. |
| 132-153 | startPlay: every gate is closed. The cells of the crossing get the code of the band back (2 or 3). |
| 154-158 | "Ușor": the easiest difficulty of the players who play. |
| 159-162 | A hero on the crossing of a gate (with his own size). |
| 163-174 | A hero standing on the cells of the crossing itself (over the band), not on the land next to it. |
| 175-188 | A hero who is crossing somewhere: on any crossing, or carried by a raft (T9). He cannot press anything. |
| 189-198 | The hero who presses a plate (-1 = nobody). Only the one who is pressing gets the vibration (T7.2). |
| 199-255 | T9: the hero who holds the Sun Crystal on its pedestal (-1 = nobody). Like a plate: the one who crosses cannot be the one who holds. |
| 256-308 | T9: the mushroom lanterns of the cave light up when a power hits them (a spin close, or a thrown thing), and go out after a while. |
| 309-317 | A power of hero h (powerSweep: once per power id). |
| 318-334 | Every frame: the flash runs down, and a bone or a ball in the air counts once when it reaches a target. |
| 335-402 | Boon's or Killer's spin close to a crank (powerSweep: once per power id). The one who rides turns nothing. |
| 403-403 | helpers of the safety rules (T7.3, docs/25-niveluri-7-12.md, 3.6) |
| 404-405 | How many bands lie left of (x, y): two places with the same number are on the same side of every band. |
| 406-416 | The hero who plays alone (0 or 1), or -1 when both play or nobody does. |
| 417-418 | G8: the gate the players are stuck at: closed, and no progress for CONFIG.mech.hintAfter seconds. |
| 419-421 | The gate in front of the heroes: the first one that is not fixed yet (G2 fixes every gate both have passed). |
| 422-583 | Every frame, after the heroes and the thrown things (updatePlay). docs/25, 3.2 and 3.6. |
| 584-615 | The step of hero h at the gate in front, for the arrow (guideTarget). |
| 616-642 | A power of hero h (spin or stomp; powerSweep calls this once per power id, and the spin every frame). |
| 643-685 | Every frame: the wobble runs down, and a ball thrown by a hero counts once when it passes the cage. |

## 07-play.js (1292 linii)

| Liniile | Sectiunea |
|---|---|
| 2-18 | GAMEPLAY: heroes, powers, eggs, stars, enemies, wind, butterfly, boss |
| 19-22 | Which button an ability sits on for this hero: 1 = ✕ (the first power), 2 = □ (the second). Decides the word and the hint. |
| 23-44 | Builds chapter idx: a level (its number inside the game is ch.n) or a big fight. L.ch remembers the chapter. |
| 45-61 | the voices (T13, docs/26-limba-personajelor.md) |
| 62-68 | the egg quota (docs/27-cota-de-oua.md) |
| 69-113 | L1: the hero gives one of his quota eggs to the friend. Returns true when an egg left. |
| 114-169 | C14: when a player joins in the middle of a level, what the friend holds over his quota goes to him, up to the newcomer's quota. |
| 170-183 | particles |
| 184-203 | The zoom of the camera at this moment: 1 + kick while it comes closer (easeOut) and while it goes back (easeOut the other way). |
| 204-225 | A mechanism clicks and sparks just before it moves (anticipation, S7.6). The pull-back itself is mechMove (02-core.js). |
| 226-250 | collisions |
| 251-269 | eggs and stars |
| 270-297 | Second game only: crystals come in seven colors. One of each color = a rainbow: a few bonus crystals for the team. |
| 298-300 | T15: diamonds from enemies, George from diamonds (docs/28-t15-george-de-doua-ori.md) |
| 301-308 | George comes when the team has half of what it needs (the middle fight) and again when it has all of it (the nest fight). |
| 309-317 | A defeated small enemy leaves diamonds: the only place they come from. Thrown enemies too; nothing else. |
| 318-340 | A snail crawls out of a glowing tree. It is a small enemy like the robots: it chases, it can be beaten, it comes back after a while. |
| 341-365 | How many seconds the friend has to help from anywhere (CONFIG.rescue.limit). |
| 366-367 | Someone in the team is down and waits for the two presses together. |
| 368-412 | Is this a fight with George (the middle one, the one at the nest, or the arena)? Then the ring around each hero counts the hits. |
| 413-466 | rescue: the friend helps a hero who was hit |
| 467-476 | A small enemy loses one of its hits. true = that was the last one: it disappears, another one comes later. |
| 477-524 | powers |
| 525-526 | The gloves shake the controller in three short beats (0, 0.28 and 0.56 s), so they feel different in the hand. |
| 527-542 | A stomp (or the claws) next to the big tree, or next to George's throne, shakes it. |
| 543-566 | This hero can throw again: everything of his is home, or his cooldown is over. |
| 567-744 | A second press while his things are still out (inside the cooldown) calls back everything of HIS. The friend's stay out. |
| 745-765 | The spin (claws, gloves, or Bubu's stomp) of one hero, on its own button. |
| 766-794 | The throw (balls or bones) of one hero, on its own button. |
| 795-945 | One ball in the air. Returns false when the ball has come home to Leo and can go. |
| 946-946 | boss: Ciori in the tallest tree (first game), George on his stone throne (second game) |
| 947-1018 | Where the ball must land. Ciori: the nest in the tree. George: George himself, while he lies dizzy on the ground. |
| 1019-1081 | second game: big birds that pick a hero up and carry him a little way (it does not hurt) |
| 1082-1249 | Thrown things (pinecones, mud balls) fly in an arc and land on a marked spot. |
| 1250-1264 | The leash (CONFIG.camera): how far apart two heroes may be, in world units, so both always fit on the screen of the fixed camera. |
| 1265-1269 | Is hero h at the edge of the leash, with his stick pointing away from his friend? |
| 1270-1292 | Is hero h standing where his friend needs him (a plate, a pedestal, a crank)? Then he is never walked away from it. |

## 075-duel.js (451 linii)

| Liniile | Sectiunea |
|---|---|
| 2-29 | MINI-FIGHTS: when the last eggs of a level are collected, one of Ciori's |
| 30-66 | kind 'mid': the middle fight, the same as before. kind 'nest': the harder one at the nest, bigger and quicker. |
| 67-76 | Who the guardian goes after: the bravest player who is not hidden in the nest. |
| 77-78 | While a hero waits for the friend's help the fight rests: the guardian finishes what it was doing, hurts nobody and starts no new attack. |
| 79-80 | Nothing touches a hero hidden in the nest. A player on "Ușor" who only helps (the guardian is after the friend) is spared too. |
| 81-130 | A tired guardian can always be hit. On "Ușor" every hit counts at any time, except on a guardian that is only waiting for a hero to be helped up. |
| 131-132 | T15: what George throws (docs/28-t15-george-de-doua-ori.md, section 4) |
| 133-144 | n bones and balls, at the heroes: they land in a red circle and daze, like the pinecones. |
| 145-160 | n small enemies, thrown near the heroes. follow = the ones of his last heart: they keep after Boon and Killer and never give up. |
| 161-168 | The middle fight (T15): a few bones and balls, two at a time, every few seconds. |
| 169-176 | The nest fight (T15): what he throws depends on the hearts he has left. Called after every heart he loses. |
| 177-254 | George is beaten: his thrown enemies go with him (each one in a puff of dust, without diamonds). |
| 255-322 | the three attack patterns |
| 323-413 | drawing the guardians |
| 414-427 | Things on the ground during a mini-fight: where the next attack will land, shadows. (The shelter ring is in drawNestShelter.) |
| 428-451 | Things above everything: flying guardians, thrown pinecones, leaves, hearts. |

## 076-pets.js (797 linii)

| Liniile | Sectiunea |
|---|---|
| 28-43 | At the start of a level (and again after "Încă o dată!"). |
| 44-44 | the filmed movement (CONFIG.pets.anim, art/krea/anim_*) |
| 45-54 | Which move a pet shows: running or walking by its real speed, barking or meowing while it says something and stands, else standing and breathing. |
| 55-56 | The numbers of a move: frames, and stride or frames per second. 'say0', 'say1'... are the moves with the open mouth. |
| 57-81 | The frame of the move it shows now. Walking and running go with the ground covered (p.phase), so the feet do not slide. |
| 82-93 | Câine barks, Lola meows: the recorded sound (or the soft made one), and the move with the open mouth while standing. |
| 94-111 | I10: a level where L2 calls a pet: from level 2 on (not the level with the gifts, not the big fight), with the crystal quota on. |
| 112-120 | The first time on a level a hero holds enough crystals and has no pet: the card at the top tells him which button calls it. |
| 121-148 | A power close to a gift opens it (powerSweep). |
| 149-171 | Already taken: another pet runs to it, or Lola's cloud is on its way to it. |
| 172-173 | They do not meow or bark at every hit: at most once every quiet seconds. |
| 174-186 | ease: he closes the gap softly (speed = distance x followGain, up to sp): walking behind a walking hero, not darting and stopping. |
| 187-242 | One pet, one frame: out of the gift, behind his hero, or after a monster. |
| 243-243 | I6: the pee, the wet monster and the fire |
| 244-250 | A spot for the pee: on ground he can walk on (grass or mud, no water, no wall), on the monster's side of every band (G4/G5). |
| 251-256 | Where the pee is: leg = how high the hind leg is (0 - 1), head / tail = how far the front and the end of the stream have flown (0 - 1). |
| 257-281 | The stream: from under his lifted leg to the middle of the monster, a curve (x, y at s = 0 - 1). |
| 282-310 | The monster is peed on: the first time it is wet (it drips), the hits-th time it catches fire. |
| 311-320 | I6: the fire is different for every kind of monster: its colour (the Krea flames turned to that hue), its sparks and its smoke. |
| 321-341 | A colour from hue (degrees), saturation and lightness (0 - 1), as #RRGGBB (rgba() and mix() read only that). |
| 342-351 | The Krea flames (art/krea/anim_fire), turned to one hue: painted once into a canvas of its own, then only copied. |
| 352-383 | The lights of the fires (on the levels with light, collectLights). |
| 384-473 | drawing |
| 474-474 | I6: drawing the stream, the wet monster and the fire (no gradients, no shadows: tests/stil-grafic.js) |
| 475-500 | The stream: a soft golden glow, the body, a bright core, and a dashed shine that runs along it, so it is seen to flow. Beads fly off it. |
| 501-509 | The drops that belong to one monster: the splashes of the stream, and the drips of a wet monster. |
| 510-525 | A wet monster: shiny golden drops slide down it, one more pee and it burns. |
| 526-533 | A drop: round at the bottom, pointed at the top. s = its height. |
| 534-567 | A burning monster: three Krea flames in its colour, flickering out of step, and the little things of its kind (bolts, bubbles, stars, confetti, embers). |
| 568-569 | I5 (3 December 2026): Lola's fart, the green cloud and the ash |
| 570-575 | Where she is: leg = how high the tail end is (0 - 1, as the dog's leg), cloud = how far the cloud has flown (0 - 1). |
| 576-589 | The point the cloud flies to: the middle of the monster (a bird: up where it flies). |
| 590-610 | The clouds: they fly to the monster in dur seconds, then hang there, swell and fade (linger). |
| 611-611 | the ash: the monster goes the colour of its ash, cracks, and crumbles into the wind |
| 612-685 | The colours of the ash of one kind of monster: the hue of its fire (PET_FIRE), soft and pale, never grey. |
| 686-686 | the slow motion (I5) |
| 687-691 | The whole game slows down for a moment: never more often than once every slow.gap real seconds. |
| 692-701 | Called every frame with the real time that passed; returns how fast the game runs now (1 = normal, slow.scale = slowest). |
| 702-704 | The camera comes a little closer while the game is slow (worldView). |
| 705-706 | drawing the cloud and the ash (no gradients, no shadows: tests/stil-grafic.js) |
| 707-717 | One soft puff, like a dab of watercolour: a darker belly, the body, a light top. With the Krea puffs (anim_fart): one of them. |
| 718-797 | The cloud: a trail of puffs that grows from her tail to the monster, then a big billow over it with wavy smell lines on top. |

## 085-draw3d.js (202 linii)

| Liniile | Sectiunea |
|---|---|
| 1-20 | THE 3D WORLD (Three.js), steps 1 and 2 of docs/29-plan-3d.md |
| 21-22 | The levels drawn in 3D so far. The others stay 2D even with "Lume 3D" on, until their step (docs/29-plan-3d.md). |
| 23-25 | Is the 3D world drawn this frame? Only while playing a 3D level, with the option on and WebGL working. |
| 26-47 | The WebGL canvas, made once, the first time it is needed. Without WebGL the game stays in 2D (ok = false). |
| 48-54 | The 3D canvas has the same size and place as the 2D one. |
| 55-60 | A texture from a canvas or a picture, in the colors it was painted in. |
| 61-62 | The shadow of an upright picture follows its shape, not its rectangle. |
| 63-66 | An upright picture: its foot is at its origin, it is w wide and looks up + down tall on the screen ((up + down) * tan(tilt) in the world). |
| 67-73 | One material per Krea picture, and its faded twin: a hero (or a monster, Lola, Câine) behind it is drawn over it, as in 2D. |
| 74-81 | A full-screen layer that rides with the camera (the flat things, the paper). |
| 82-119 | A new level: the ground, the things that stand up, empty pools for the painted ones. |
| 120-126 | The box of a painted thing around its foot, in world units: [width, up, down]. Measured on level 1 (tests/lume-3d.js). |
| 127-129 | Where a standing thing has its foot: where it is sorted (y), and its x. |
| 130-143 | A painted upright picture from the pool of its size. |
| 144-199 | Draws the 3D world for this frame. v: the view of worldView (left, top, zoom). |
| 200-202 | Hides the 3D canvas when the world is drawn in 2D (other screens, option off, a 2D level). |

## 08-draw.js (1110 linii)

| Liniile | Sectiunea |
|---|---|
| 2-43 | DRAWING THE GAME: world, heroes, effects, HUD |
| 44-202 | Boon's claws while they spin: rainbow slashes that run around him, on a soft shield. |
| 203-239 | Small enemies show how many hits they still take, once they were hit. |
| 240-310 | What part of the world the screen shows this frame: left, top and zoom. The 2D world and the 3D world (draw3D) use the same. |
| 311-390 | Everything that stands up, sorted by depth, into _sorted: {y, k, o}. drawStanding draws one of them. |
| 391-441 | What flies over everything that stands: George's throws, the magic ball, the birds, the waterfall, the particles. |
| 442-465 | Wind streaks, in screen space. |
| 466-591 | The helper arrow: a soft arrow next to a hero that shows where to go and, in a small bubble, what waits there. |
| 592-645 | How far the level is: eggs in groups, then the guardian, then the nest. |
| 646-657 | The round picture of a hero (the one painted after the children's drawings) in a ring of his color; r = the radius of the ring. |
| 658-667 | A round green tick, painted: the quota is found. |
| 668-689 | The corner badge: portrait, name, difficulty and, when the level has a quota, "found / quota" in green (done) or red (still missing). 300 x 108, inside the band (16 to 124). |
| 690-690 | "We wait for X in the nest": it used to be written in the world, over the nest. Now it is a banner in the band. |
| 691-705 | "Ajută-l pe Boon! ○" while a friend is down and the seconds are running. It comes before any other banner. |
| 706-810 | The card in the middle, with what a banner says when there is one. A banner never comes down over the world. |
| 811-1050 | A little four-pointed sparkle (the rocket's shine). |
| 1051-1060 | The last three seconds: the edge of the screen breathes in the fallen hero's own color. Never red-dark, never black. |
| 1061-1068 | The shelter ring around the nest. It is there on every level: lighter when a hero stands inside, stronger during a mini-fight. |
| 1069-1084 | The moving decor on screen (snails, ladybugs), every frame. All other decor is already in the level picture. |
| 1085-1110 | George's arena (the last level of the second game) |

## 09-screens.js (1144 linii)

| Liniile | Sectiunea |
|---|---|
| 2-21 | SCREENS: start, level story card, level end, pause, settings, festival ending. |
| 22-52 | A save from before chapters (version 3 or older) becomes version 4. It changes only what is missing, so it can run again. |
| 53-54 | the progress of the chosen game, made if it is not there yet |
| 55-58 | The dictionary (T13): the words each hero has said, by id. Lives in the slot of the game, in the field lex: { '0': [ids], '1': [ids] }. A save without it has no words yet. |
| 59-80 | "New game": the progress of the chosen game is erased. The other game and the settings stay. |
| 81-103 | Puts the saved settings back: language, volumes, difficulty, keys, who plays whom. |
| 104-108 | the furthest chapter open on the Chapters screen (-1: no chapter was ever finished, the button is not shown) |
| 109-115 | Mouse: every clickable thing adds a rectangle while it is drawn. |
| 116-117 | Any "go on" press: ✕ on any controller, Enter, Space, a player's power key or a mouse click. |
| 118-129 | What to press to go on: ✕ when a controller plays, otherwise the power key of a keyboard player. |
| 130-160 | The two players trade heroes. Controllers, keys, difficulty and the helper arrow stay with the players. |
| 161-178 | The backdrop of the second game: the jungle at night, under the moon and the northern lights. |
| 179-183 | The start-screen backdrop of each game is painted once, the first time it is needed. |
| 184-198 | Sets up the game (the second game is the only one now): its heroes, villain and boss values, its texts, pictures, music and progress. |
| 199-207 | boot + title |
| 208-216 | The buttons under the heroes: "Continue: ...", "Chapters", "New game". At the very first start only one, and it says "Start!". |
| 217-363 | What the chosen button does, once every player who joined is "Ready!". |
| 364-436 | the little picture at the top of a card: the level's sky and ground and the three pictures of its story card. Painted once. |
| 437-457 | level story card |
| 458-527 | The pictures on the story card of the second game. Returns false for a picture that is the same in both games. |
| 528-528 | level end |
| 529-638 | Three little medals give the bigger player something extra to aim for. |
| 639-663 | pause |
| 664-751 | settings |
| 752-908 | A controller plugged in (or out) while the game is open: the Settings list is read again, and a hero whose speaker comes back gets it again. |
| 909-931 | After a restart: send each hero's sounds to the speaker chosen last time, if Chrome still shows it. |
| 932-1075 | the Sunset Festival |
| 1076-1144 | the dictionary (T13, docs/26-limba-personajelor.md) |

## 10-main.js (138 linii)

| Liniile | Sectiunea |
|---|---|
| 2-34 | MAIN: canvas, game states, main loop |
| 35-40 | cont: from the chapter "Continue" points at. Otherwise a new game from the first chapter (the progress of this game is erased). |
| 41-49 | One chapter chosen on the Chapters screen. Nothing is erased. |
| 50-138 | The chapter that is being played is over: its best result is kept and the team total becomes the sum of all results. |

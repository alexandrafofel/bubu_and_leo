'use strict';
/* ==========================================================================
   BUBU ȘI LEO: OUĂLE DE AUR
   Everything the kids might ask you to change lives in CONFIG.
   Edit a value, save the file, reload the page in Chrome.
   ========================================================================== */
const CONFIG = {
  // ---- Names (all other texts, Romanian and English, are in the STR table below CONFIG)
  villainName: 'Ciori',
  language: 'ro',              // starting language: 'ro' or 'en'. Changeable in Setări.

  // ---- Heroes (index 0 = Player 1, index 1 = Player 2) ---------------------
  heroes: [
    {
      name: 'Bubu',
      power: 'spin', power2: null,      // ✕: the stomp (a spin with time 0). □: nothing
      color: '#F08A3C',        // player color on screen (rings, badges)
      color2: '#6FA35E',       // spots
      scarf: '#D9463C',
      speed: 330,              // walking speed, pixels per second
      stompRadius: 280,        // enemies inside this circle get stunned
      pullRadius: 360,         // golden eggs inside this circle fly to Bubu
      stompCooldown: 0.7,      // seconds between stomps
      stunTime: 2.8            // how long stomped enemies stay stunned
    },
    {
      name: 'Leo',
      power: 'throw', power2: null,     // ✕: the balls. □: nothing
      color: '#F6C63C',        // shirt (yellow)
      color2: '#3F78C8',       // shorts (blue)
      headband: '#D9463C',
      speed: 350,
      kickSpeed: 760,          // quick tap on the button
      kickSpeedMax: 1400,      // fully charged kick (hold the button)
      chargeTime: 0.9,         // seconds to hold for a full kick
      ballsPerKick: 8,         // balls per tap, spread evenly around a circle (all directions)
      ballsPerKickMax: 12,     // balls per fully charged kick
      kickCooldown: 1.2,       // seconds before a new kick while the balls are still flying (pressing again then calls them back)
      ballLife: 2.3,           // seconds the balls fly after a tap
      ballLifeMax: 3.8         // seconds after a full kick
    }
  ],

  // ---- Game length ---------------------------------------------------------
  levels: 6,                   // levels before the boss (1 to 6)
  decorPerLevel: 1700,         // small meadow things per level (grass, daisies, pebbles...). 6 x 1700 = 10,200 with the rest
  levelDuration: 360,          // target seconds per level. Egg count scales with it.
  eggsPerMinute: 10,           // pace used for the level time: a level lasts max(levelDuration, eggs / eggsPerMinute * 60) seconds (levelDurationOf)
  // The diamond quota: every hero has to find `perLevel[level]` diamonds. There is no upper limit: a hero may take as many as he finds,
  // and gives the extra to the friend with L1 (docs/28-t15-george-de-doua-ori.md).
  quota: {
    on: true,                                              // false = the old rule (60 eggs, no quota)
    perLevel: [15, 15, 15, 15, 15, 15, 15, 15, 15, 15, 15, 15],   // diamonds each hero must find, level 1 .. 12: the same everywhere, the enemies make it harder
    extra: 2.2,                                            // diamonds on the map = quota * extra (at least 2: both heroes must be able to finish)
    giveRange: 420, giveEvery: 0.3, flyTime: 0.45,         // giving with L1 (later tasks): how near, how fast, how long an egg flies
    autoGive: 120,                                         // seconds in the nest after which the game moves eggs by itself (0 = never)
    autoEvery: 2                                           // seconds between two automatic moves
  },
  wavesPerLevel: 3,            // eggs appear in this many groups, left to right
  starsPerLevel: 3,
  giantEggValue: 20,           // the secret egg in the cave (level 5)

  // ---- Difficulty, chosen per player on the start screen -------------------
  difficulty: {
    easy:   { enemySpeed: 0.55, pickupRadius: 105, dizzyTime: 1.0, wakeRadius: 0.75, wind: 0.5, ballSize: 1.3, ballSpeed: 0.85 },
    normal: { enemySpeed: 1.0,  pickupRadius: 64,  dizzyTime: 2.0, wakeRadius: 1.0,  wind: 1.0, ballSize: 1.0, ballSpeed: 1.0  },
    hard:   { enemySpeed: 1.3,  pickupRadius: 54,  dizzyTime: 2.4, wakeRadius: 1.25, wind: 1.25, ballSize: 1.0, ballSpeed: 1.0  }
  },
  defaultDifficulty: ['easy', 'normal'],   // Bubu, Leo
  guideArrow: [true, false],   // the soft arrow that shows each player where to go (Bubu, Leo)

  // ---- Nest: a hero in it is hidden on every level, the wind does not move it, nothing can hit it
  nestSafe: true,
  nestSafeRadius: 150,         // how close to the nest (centre) a hero must stand to hide
  nestHideSoundGap: 3,         // seconds between two "ih-ih" sounds when heroes keep stepping in and out

  // ---- Rescue: a hero who was hit cannot walk until the friend comes and presses □ (both games)
  // The ring around each hero in the fights with George (mid, nest and the arena). Every hit makes one piece red;
  // when all are red, the next hit makes him dizzy until the friend helps him. docs/10-gameplay.md, "Inelul"
  ring: {
    on: true,                  // false = the old rule: every hit in a fight with George makes the hero wait for the friend
    hits: 10,                  // pieces of the ring = hits a hero takes in a fight before he gets dizzy
    inv: 1.1,                  // seconds a hero cannot be hit again after a hit that only reddens a piece
    red: '#E5484D',            // a warm red, not a bright one: it shows, but it does not scare
    push: 200                  // how hard such a hit pushes the hero away (units per second)
  },
  // ---- Co-op mechanisms of levels 7 - 12 (T7): bands cut the map, each crossing opens only when both heroes do their part.
  // docs/25-niveluri-7-12.md, 3.1 - 3.6; src/065-mech.js
  mech: {
    raftW: 170,                // the raft of level 9 (T8): its size
    raftBoard: 0.35,           // seconds a hero stands at the dock before he steps on the raft
    raftTurn: 0.8,             // seconds a turn of the crank takes to move the raft one step
    raftBack: 140,             // an empty raft comes back by itself, this many units a second ...
    raftBackDelay: 1.5,        // ... after this many seconds
    raftDrift: 0.05,           // the current of the second band pulls the raft back this much of the way each second when nobody turns
    raftGrace: 1.5,            // seconds after a turn before the current starts to pull
    raftSolo: 1.1,             // alone, the other hero's crank turns by itself this often (seconds)
    crankReach: 200,           // a spin this close to a crank is a turn
    orbTake: 60,               // level 10 (T9): a hero who walks this close to a crystal on the ground picks it up (the one who carries has no powers)
    orbPut: 80,                // ... and this close to his pedestal he puts it on
    orbHand: 90,               // the Sun Crystal opens the door only while a hero stands this close to its pedestal (whoever holds it cannot cross)
    orbLight: 360, orbLightPut: 500,   // the light of a carried crystal, and of a crystal on its pedestal
    lanternTime: 25,           // a mushroom lantern of the cave stays lit this many seconds after a power hit it ("Ușor": x easy)
    lanternLight: 240,         // ... and lights this far
    shadeSpeed: 90,            // the monsters of the cave walk after the nearest hero this fast. They never step into light
    chimeReach: 190,           // a power this close to a singing crystal of the cave makes it sing
    autoOpen: 180,             // seconds without progress before a gate opens by itself (T7.3). 0 = never
    hintAfter: 40,             // seconds without progress before both players get an arrow to their own switch (T7.3)
    easy: 1.6,                 // on "Ușor": time windows and "stays open" times are this much longer
    cageWindow: 4,           // both heroes must hit the star cage within this many seconds (T7.2)
    cageReach: 230,            // a power of a hero (or a ball he threw) this close to the cage counts as a hit on it (T7.2)
    cageWobble: 0.6,           // seconds the cage shakes, and the faces of both heroes show, after one hero alone hit it (T7.2)
    targetReach: 190,          // a power of a hero this close to a target of his color counts as a hit (T8)
    targetOn: 0.4,             // seconds a target stays "on" after a hit (T8)
    danceTime: 5, danceEvery: 30,   // the red button of level 8: the robots dance this many seconds, and the button rests this long (T8)
    beltPush: 140,             // the conveyor belts of level 8 push a hero this many units per second (T8)
    plateDown: 6,              // a plate that is stepped on sinks this many units; the ring of light rises from it (T7.2)
    openTime: 0.5,             // seconds a gate takes to open or close all the way
    plateGap: 560,             // (700 until 2 December 2026: the two plates of a gate must fit on the fixed camera screen, CONFIG.camera) a plate that opens a gate for anyone ('any') stays at least this far from the crossing: nobody can step off and run over alone
    nearGate: 150,             // 'any': the gate stays open after the plate is left only while a hero is on the crossing or this close to it
    orbSlow: 0.7, orbPass: 420, orbLight: 360,               // T9
    boulderSpeed: 85, boulderBack: 120                       // T9
  },
  rescue: {
    enabled: true,             // false = the old rule: a hit hero gets up alone after a moment
    // ---- The help comes from ANYWHERE on the level (2 December 2026): Boon sends a bone, Killer sends a ball. Nobody has to come close.
    ballSpeed: 900,            // how fast the bone or the ball flies to the hurt friend
    safeAfter: 2.6,            // seconds nothing can hit a hero who was just helped up
    autoAfter: 0,              // a hero gets up alone after this many seconds (0 = never: only the friend can help)
    callEvery: 5,              // seconds between two calls for help
    // ---- The ten seconds, then "together": nobody leaves the spot and there is no restart. After the ten seconds, or when both
    //      are hit at once, both press ○ at the same time, as many times as it takes. ----
    limit: 10,                 // seconds the friend has to help from anywhere. Then both heroes must press ○ together
    together: 1.2             // the two presses of "together" may be this far apart (seconds). Generous on purpose: no frustration
  },

  // ---- Winter on level 1 (5 December 2026, src/079-winter.js, docs/10-gameplay.md "Iarna"): snow, ice that slides, George's
  // snowballs that leave ice, monsters on skates and skis. Nothing here can end the game or block a hero. ----
  // The gift thief (21 December 2026, src/0795-thief.js, docs/10-gameplay.md "Hotul de cadouri"). An original character made with Krea.
  // On levels 1 and 2 the monsters drop gifts instead of crystals; the thief walks around and steals the gifts left on the ground.
  // Hit 3 times he has dropped everything he stole and runs away; he never hurts a hero. On level 2 his jackal fetches gifts for him.
  thief: {
    on: true,                  // false = no thief (the gifts stay)
    gifts: ['glade', 'robots'],      // the levels where the monsters drop gifts instead of crystals
    levels: ['glade', 'robots'],     // the levels with the thief
    h: 260,                    // how tall he is drawn (Boon 150, George 270)
    r: 60,                     // how close a power must come to his feet to hit him
    speed: 110,                // walking around (units per second)
    stealSpeed: 230,           // going for a gift
    fleeSpeed: 470,            // running away after the last hit
    wait: 4,                   // seconds a gift lies on the ground before he goes for it (time for the heroes to take it first)
    see: 1100,                 // he goes only for gifts this close to him
    near: 700,                 // he walks around this close to the heroes, so the children see him
    walkFor: [5, 9], restFor: [2, 3.5],     // he walks a while, then stops and breathes a while (seconds, from - to)
    hits: 3,                   // hits that empty his sack (each hit drops a part, the last one all that is left) and send him away
    hitCool: 0.6,              // seconds after a hit before the next one counts (one spin is one hit)
    back: 20,                  // seconds before he comes back after running away
    fleeFor: 2.4,              // seconds he runs before he is gone
    stride: 200,               // world units of one whole walking film (two steps), so the feet match the ground
    idleFps: 12, hitFps: 14,
    films: {                   // frame sheets cut from the Krea clips (tools/hot/magenta.py, tools/iarna/foaie.py)
      walk: { sheet: 'anim_thief_walk', n: 20, cell: [250, 454], floor: 8, stand: 419 },
      idle: { sheet: 'anim_thief_idle', n: 24, cell: [288, 450], floor: 8, stand: 418 },
      hit: { sheet: 'anim_thief_hit', n: 26, cell: [354, 479], floor: 8, stand: 418 },
      jhit: { sheet: 'anim_jackal_hit', n: 28, cell: [222, 254], floor: 8, stand: 218 }
    },
    jackal: {                  // level 2: he fetches the gifts on the ground and brings them to the thief
      levels: ['robots'],
      h: 132,                  // as tall as the thief's legs (the owner asked: he ends where the thief's legs end)
      r: 44,
      speed: 300, carrySpeed: 250, fleeSpeed: 520,
      wait: 2.5,               // seconds a gift lies on the ground before he runs for it
      see: 900,
      rest: 3,                 // seconds he stays with the thief after he brought a gift (or after a hit)
      petHit: 60               // Lola or Câine this close to him: he drops the gift and runs back (they chase him like a monster)
    }
  },
  winter: {
    on: true,                  // false = level 1 as before (summer)
    level: 'glade',            // the level that is in winter
    flakes: 150,               // snowflakes falling over the screen
    fall: [45, 110],           // how fast they fall (units per second, slowest and fastest)
    flake: [3, 8],             // how big (units, smallest and biggest)
    sway: 26,                  // how far a flake swings left and right
    prints: { life: 6, max: 160 },     // footprints in the snow: seconds they stay, and at most this many
    ice: {                     // the frozen puddles on the paths: a hero slides on them but does not fall
      n: 4,                    // how many on the level (the path between the start and the nest has room for 4)
      r: [100, 150],           // how big (radius, smallest and biggest)
      keep: 420,               // never this close to the start, the nest or the Christmas tree
      grip: 2.2,               // how fast a hero on ice can change his speed (12 on snow): smaller = more slippery
      gripRun: 1.3             // the same while running (L3): he slides farther
    },
    snowball: {                // what George throws on this level (instead of bones, balls and rocks)
      max: 10,                 // at most this many patches of fresh ice at once (the oldest melts away first)
      ice: 80,                 // a snowball that hits nobody leaves a round patch of fresh ice this big (radius)
      melt: 20,                // seconds until it melts
      meltEasy: 12             // on "Ușor"
    },
    slip: {                    // a hero who steps on fresh ice slides, falls and gets up by himself: he loses nothing
      time: 1.1,               // seconds on the ground (with the slide)
      timeEasy: 0.75,          // on "Ușor"
      slide: 0.35,             // the first part: he still slides
      safe: 2,                 // after he gets up he cannot fall (or be hit) for this long
      monster: 2               // a monster without skates or skis that steps on fresh ice is dazed this long
    },
    gear: {                    // the monsters on skates and on skis (their own Krea pictures and films)
      skate: 3,                // how many skaters
      ski: 3,                  // how many skiers
      skateLooks: ['kid_penguin', 'kid_bat'],
      skiLooks: ['kid_boy', 'kid_cyclops'],
      skateSpeed: 235,         // a skater is fast (a hero walks at about 330, a monster at 150)...
      skateTurn: 1.7,          // ...but turns slowly (radians per second): the children can step aside
      iceBoost: 1.35,          // on ice a skater goes this much faster
      crash: 170,              // a skater (or a sled) that bumps into a tree or a rock faster than this falls...
      crashStun: 1.6,          // ...and stays dazed this long: then he is easy to beat
      skiSpeed: 200,           // a skier zigzags towards the hero...
      skiZig: 0.9,             // ...changing side this often (seconds)...
      skiAngle: 0.6,           // ...this far from the straight line (radians)...
      skiSlow: 0.4,            // ...and at every turn he slows down to this part of his speed: the moment to hit him
      sledSpeed: 280,          // a snail on a sled gives a push and shoots off this fast...
      sledLow: 80,             // ...then glides and slows down to this...
      sledPush: 1.3,           // ...and pushes again after this many seconds
      sledTurn: 2.2            // it turns a little better than a skater
    },
    // 5 December 2026 (evening): the monsters on skates, skis and sleds never stand still. When no hero is close they swarm around
    // their place (and towards the heroes, if they are not far), each at its own pace, faster and slower in turn.
    laneSled: 1.5,             // the snails that come down the lanes ride sleds in winter: this much faster
    roam: {
      calm: 4,                 // the first seconds of the level they swarm at home and chase nobody
      r: 520,                  // how far from its place a monster swarms
      seek: 900,               // a hero closer than this pulls the swarm towards him (halfway)
      pace: [0.6, 1.45],       // its speed changes between these parts of its speed...
      paceEvery: [1, 2.6]      // ...every so many seconds (between these)
    },
    pets: {                    // Lola and Câine on the winter level: a little time for the monsters to skate, then they defend.
                               // 11 December 2026: they were too lazy (2 attacks a minute, 7 without winter): "nu sunt proactive"
      guard: 300,              // they defend this close to their hero (325 elsewhere; was 190)...
      grace: 0.6,              // ...a monster after the hero: once it has chased this long (was 2.5)...
      roamNear: 230,           // ...a monster that only skates around: once it is this close to the hero...
      startCalm: 6             // ...and nobody in the first seconds of the level (the children see the skaters first)
    },
    volley: {                  // George throws snowballs often, in both fights of the level (besides what he throws anyway)
      every: 2.6,              // seconds between two throws...
      everyEasy: 3.8,          // ...on "Ușor"
      n: 3,                    // snowballs in one throw
      aim: 0.6,                // how often the first one goes where a hero is going (the others make ice around the heroes)
      near: [160, 520]         // how far from a hero the others land
    },
    throwLead: 1.05,           // George's throwing film: the snowballs leave his hand this many seconds after it starts (he makes the snowball first)
    // The Krea films (tools/iarna/foaie.py writes each row): n frames in a row of cells cell[0] x cell[1] pixels, the feet floor pixels
    // above the bottom of a cell, at the scale of the game picture. stride = world units a skater or skier goes in one loop of
    // the film; dur = seconds the film of a fall or a throw lasts (a fall is played over the time the hero is down).
    films: {
      anim_skate_penguin: { n: 16, cell: [250, 268], floor: 8, stride: 380 },
      anim_skate_bat: { n: 16, cell: [282, 247], floor: 8, stride: 380 },
      anim_ski_boy: { n: 16, cell: [218, 310], floor: 8, stride: 320 },
      anim_ski_cyclops: { n: 16, cell: [262, 269], floor: 8, stride: 320 },
      fall_boon: { n: 20, cell: [534, 355], floor: 8 },
      fall_killer: { n: 20, cell: [324, 392], floor: 8 },
      anim_sled_melc: { n: 16, cell: [326, 324], floor: 8, stride: 420 },
      throw_george: { n: 20, cell: [696, 577], floor: 8, dur: 1.4 }
    }
  },

  // ---- Small enemies: beetles and pinecones (robots, snails and birds in the second game) ----
  pets: {                      // Lola (Boon's cat) and Câine (Killer's dog), 1 December 2026 (src/076-pets.js, art/krea/pet_*, docs/10-gameplay.md)
    on: true,
    bootSize: 96,              // how tall the boots under the tree are drawn (Killer's pair and each of Boon's boots: the same size)
    bootSee: 0.4,              // a hero or a pet just behind the boots sees through them: they are drawn this opaque (1 = never)
    giftLevel: 'glade',        // on this level a Christmas tree waits near the start, with a gift in each hero's boots. ✕ or □ on a gift opens it
    keep: false,               // true = once out, they come with the heroes on every level after (saved: g2.pets). I10 (3 December 2026): false, from level 2 they are bought with L2
    buy: {                     // I10 (3 December 2026): from level 2 a hero calls his pet with L2 (Boon: Lola, Killer: Câine). On level 1 they stay free, from the gifts
      on: true,
      cost: 2,                 // crystals the hero pays from his own (2 from 3 December 2026, asked by the owner; was 10). They are gone: George comes only when the team has 15 (and 30) it still holds
      time: 45,                // seconds the pet stays, then it goes. After that it can be called again. I12 (3 December 2026): 45, was 30 (too short)
      warn: 5,                 // the last seconds: the pet blinks and its ring is almost empty
      hint: true               // the first time on a level a hero has enough crystals and no pet, the card at the top tells him L2
    },
    follow: 120,               // they walk this close behind their hero
    runSpeed: 1050,            // when their hero runs (L3) they keep up with him, up to this fast, instead of falling behind and hopping back
    followGain: 5,             // how eagerly they close the gap to their place: speed = distance x this, up to `speed`. So they walk with a walking hero and stop softly, instead of darting and stopping
    sndGain: { woof: 0.8, meow: 0.9 },   // how loud the recorded bark and meow are (src/019-animale-sunet.js). They go where their hero's sounds go
    sayEvery: [14, 30],        // seconds: now and then, standing by their hero, Câine barks and Lola meows (a random time between the two)
    // The filmed movement (1 December 2026): each move is a strip of frames, art/krea/anim_<animal>_<move>.png, made from a Krea clip
    // (tools/animale/). n = frames in the strip (printed by tools/animale/banda.py). stride = world units covered in one cycle of
    // the legs: the feet follow the ground. fps = frames per second of the moves that do not travel. idle plays there and back.
    anim: {
      runAt: 400,              // faster than this (units per second) they run, slower they walk (a hero walks at 330 - 350)
      idleAt: 30,              // slower than this they stand and breathe
      fade: 0.12,              // seconds one move blends into the next
      maxHz: 3,                // the legs never go faster than this many cycles a second (at a full run the stride just gets longer)
      // cell = the pixels of one frame in the sheet, stand = how tall the standing animal is in a cell, floor = pixels under its feet (CELL in tools/animale/banda.py)
      // say = the moves with the open mouth (anim_<animal>_say0, say1...); each goes with the recorded sound of the same number (woof_0, meow_1...), cut from the same seconds of the same clip
      dog: { cell: [340, 236], stand: 168, floor: 10, idle: { n: 48, fps: 12 }, walk: { n: 19, stride: 150 }, run: { n: 13, stride: 270 }, say: [{ n: 20, fps: 12 }, { n: 8, fps: 12 }],
             pee: { n: 24, up: [0, 6], down: [16, 23], fps: 8 } },      // I6: the hind leg goes up (frames 0 - 6), stays up (6 - 15, there and back, fps), comes down (16 - 23)
      lola: { cell: [300, 200], stand: 140, floor: 8, idle: { n: 48, fps: 12 }, walk: { n: 23, stride: 120 }, run: { n: 20, stride: 200 }, say: [{ n: 13, fps: 12 }, { n: 12, fps: 12 }],
             fart: { n: 24, up: [0, 6], down: [16, 23], fps: 8 } }      // I5: the tail goes up (frames 0 - 6), stays up and she looks back (6 - 15, there and back), comes down (16 - 23); null = the idle frame, tilted
    },
    speed: 560,                // ... at most this fast (a hero runs about 420)
    far: 900,                  // further than this from their hero (or on the other side of a gate) they hop back next to him
    guard: 325,                // they guard a circle this big around their hero: everything dangerous in it (asleep or awake, pinecones, birds) is killed in one hit (2 December 2026). I3 (3 December 2026): halved, was 650
    quiet: 2.5,                // seconds: after a meow or a bark they attack in silence for this long (so they do not meow at every hit)
    // I5 (3 December 2026): Lola does not throw kittens any more. She walks to fartAt units from the monster with her back to it
    // (turn s), lifts her tail (lift s) and lets go: a green cloud flies to the monster (blast s). Every foe inside the cloud
    // (cloudR around the monster) turns to ash: it goes the colour of its ash (ashTint s), stands still as a little statue and
    // cracks (ashHold s), then crumbles into the wind (ashFall s) and its diamonds fall out. She looks back (hold s), puts the tail
    // down (lower s) and rests (rest s). The ash has the colour and the little things of each kind
    // of monster, like Câine's fire (PET_FIRE).
    // slow: when the cloud hits, the whole game slows down to scale for time real seconds (in to get there, out to come back) and
    // the camera comes zoom closer. Never more often than once every gap real seconds (otherwise just the ash).
    // range: when she cannot get to her spot (a wall, a tree in the way), she lets go from as far as this: the cloud flies over it.
    lola: { cool: 0.3, size: 66, fartAt: 120, range: 420, turn: 0.18, lift: 0.4, blast: 0.5, hold: 0.55, lower: 0.35, rest: 0.6,
            cloudR: 150, ashTint: 0.4, ashHold: 0.3, ashFall: 1.3,
            slow: { on: true, scale: 0.22, time: 1.5, in: 0.08, out: 0.45, gap: 4, zoom: 0.07 } },
    dog:  { reach: 40, cool: 0.25, run: 950, giveUp: 3, size: 104,   // Câine runs to a foe and pees on it. giveUp = seconds he chases before he lets it go. reach = how close to his spot he stops
            // I6 (3 December 2026): the pee is a little show. He stops peeAt units from the monster with his back to it (turn s),
            // lifts a hind leg (lift s), the stream flies to the monster in jet s and flows (flow s), runs dry (drain s), and he puts
            // the leg down (lower s). The monster stands still the whole time. The first pee only wets it (it drips); the hits-th
            // sets it on fire: it burns burn s, then it is gone and leaves its diamonds. A bird is still caught in one jump.
            peeAt: 150, turn: 0.2, lift: 0.5, jet: 0.4, flow: 1.9, drain: 0.35, lower: 0.5, hits: 2, burn: 2.4,
            rest: 1.0,                 // seconds he waits (and barks) after a pee before the next one
            jetFrom: [0.34, 0.5],      // where the stream starts, as parts of his size: behind his middle, and above the ground (the lifted leg)
            jetArc: 0.35 },            // how high the stream arcs, as a part of its length
  },
  kids: {                      // the enemies drawn by the children (27 - 28 November 2026, art/krea-ref/*desen*.jpg)
    on: true,
    every: 1,                  // every small enemy (robot, snail, George's thrown ones) is one of them, in turn; the total stays the same. 2 = every 2nd
    looks: ['kid_car', 'kid_dragon', 'kid_bird', 'kid_cyclops', 'kid_frog', 'kid_bat', 'kid_boy', 'kid_kite', 'kid_penguin', 'kid_king'],
    size: { kid_car: 76, kid_bird: 92, kid_frog: 62, kid_boy: 94, kid_penguin: 90,                   // how tall each picture is drawn, in world units (a robot is 74)
            kid_dragon: 98, kid_cyclops: 92, kid_bat: 86, kid_kite: 100, kid_king: 98 },
    face: { kid_car: -1, kid_bird: 1, kid_frog: -1, kid_boy: 1, kid_penguin: 1,                        // which way the picture looks (-1 = left)
            kid_dragon: -1, kid_cyclops: 1, kid_bat: 1, kid_kite: 1, kid_king: 1 }
  },
  smallEnemy: {
    hits: 2,                   // hits (stomp, claws or ball) before a small enemy disappears
    respawn: 22                // seconds until another one appears in its place
  },

  // ---- Obstacles -----------------------------------------------------------
  beetleSpeed: 150,
  beetleWakeRadius: 205,
  pineconeSpeed: 165,
  mudSlow: 0.45,               // speed multiplier in mud
  windEvery: 9,                // seconds between gusts on the windy hill
  windDuration: 2.6,
  windForce: 185,

  // ---- Helpers -------------------------------------------------------------
  butterflyEvery: [40, 70],    // a butterfly appears every 40 to 70 seconds
  butterflyBoost: 1.5,         // speed multiplier
  butterflyTime: 10,           // seconds of the rocket: both heroes are fast, shine, cannot be hurt, turn every small enemy they touch into a diamond and take a heart from George
  rocketGeorgeCd: 1.2,         // a hero with the rocket can take a heart from George once in this many seconds
  hintAfter: 10,               // seconds without an egg before a golden arrow appears

  // ---- Boss ----------------------------------------------------------------
  boss: {
    hits: 5,                   // balls in the nest needed to win (3 before the update, now a harder fight)
    shakes: [2, 2, 3, 3, 3],   // stomps needed to shake Ciori down, per round
    downTime: 5,               // seconds Ciori stays down
    throwEvery: [3, 2.5, 2.1, 1.8, 1.6]   // seconds between pinecones, per round
  },

  // ---- Two mini-fights per level: one in the middle of the path, one at the nest ----
  duel: {
    enabled: true,             // false = no mini-fights, the nest opens right after the last eggs
    hp: [3, 3, 4, 4, 4, 5],    // hits needed in the middle fight, per level (one less on Ușor, one more on Greu)
    tiredTime: 2.4,            // seconds the guardian stays tired (the moment to hit it)
    eggsPerHit: 4,             // golden eggs that fly out at every hit
    eggsAtEnd: 8,
    // the nest fight: the same guardian, bigger, harder
    finalHp: [5, 5, 6, 6, 7, 8],   // hits needed at the nest, per level
    finalSize: 1.3,            // guardian drawn and hit this many times bigger
    finalSpeed: 1.25,          // multiplier on how fast it moves and attacks
    finalPrep: 0.75,           // multiplier on the warning time before an attack (shorter warning)
    finalTired: 0.75,          // multiplier on how long it stays tired (shorter window to hit)
    finalExtra: 1,             // one more attack in every round
    angryAt: 0.5,              // below this share of hits left it gets angry: one more attack, and it shakes
    mercy: 0.06,               // every time a hero is hit in a fight the guardian gets this much slower and stays tired longer. 0 = off
    mercyMax: 10               // counted up to this many hits. From then on every hit on the guardian counts at any time, like on "Ușor"
  },

  // ---- Controls (keys and controller/keyboard are chosen in Setări).
  //      On a controller: ✕ = first power, ○ = help the friend, □ = second power, L3 (press the stick) = run ----
  deadzone: 0.25,              // stick deadzone (0.25 or more)
  vibration: true,
  keys: [                      // starting keys: player 1, player 2 (KeyboardEvent.code names)
    { up: 'KeyW', down: 'KeyS', left: 'KeyA', right: 'KeyD', a: 'Space', b: 'KeyE', c: 'KeyQ', r: 'ShiftLeft', g: 'KeyR', p: 'KeyT' },   // a = first power (✕), b = help the friend (○), c = second power (□), r = run (L3), g = give an egg (L1), p = call the pet (L2, I10)
    { up: 'ArrowUp', down: 'ArrowDown', left: 'ArrowLeft', right: 'ArrowRight', a: 'Enter', b: 'ShiftRight', c: 'Slash', r: 'AltRight', g: 'Period', p: 'Comma' }
  ],

  // ---- Run: press the left stick (L3) ----
  // 11 December 2026: "uneori eroii rămân fără puteri - nu funcționează nici x nici pătrat". A press was lost when it came a moment too
  // early (the spin still running, its cooldown, the other power charging): children pressed again and again and nothing happened.
  powers: {
    buffer: 0.9,               // a press that comes too early is kept this many seconds and runs as soon as the power can start
    otherFires: true,          // the other power pressed while a throw is charging: the throw flies at once (with its charge), then the spin starts
    holdRepeat: true           // the throw button held down: a new throw starts charging as soon as the last one is ready again
  },
  sprint: {
    enabled: true,
    mult: 3,                   // how many times faster
    maxSpeed: 1100,            // never faster than this, even with the rocket boost
    mode: 'click',             // 'click' = one press, runs until the stick is let go (a second press keeps it running). 'hold' = only while L3 is held
    stopAfter: 0.25,           // seconds with the stick in the middle before the run ends
    startTilt: 0.12,           // I9: how far the stick must be pushed (after the deadzone, 0 - 1) for a press to start the run. Was 0.5: a small push lost the press
    idleTilt: 0.02,            // I9: under this the stick counts as "in the middle" (stopAfter). Was 0.25: a hero still walking with a small push stopped running
    armFor: 0.6,               // I9: seconds a press is kept when it cannot start the run yet (stick in the middle, charging a throw): the run starts as soon as it can
    inDuel: true,              // false = no running during a mini-fight
    max: 0,                    // seconds of running before a rest is needed. 0 = no limit
    rest: 2,                   // the rest, when max is not 0
    step: 12,                  // the hero moves in steps of at most this many units, so it cannot jump through a wall
    wordGap: 6                 // at most one "run" word every this many seconds
  },

  // ---- Sound ---------------------------------------------------------------
  volume: { music: 0.5, ambient: 0.7, characters: 0.8 },   // starting values, 0 to 1. Changeable in Setări.
  footsteps: true,
  babble: true,                // the heroes talk in their own invented words (30 each). false = only the sound effects

  // ---- The DualShock 4 speaker over a USB cable (2 December 2026, docs/06-sunet.md). On a Mac the controller's sound goes to its headphone
  // jack. A command sent over WebHID turns its own speaker on: output report 0x05 sets the speaker volume, feature report 0xE0 picks the route.
  padSpeaker: {
    on: true,
    volume: 0x4F,               // the speaker volume, 0x00 - 0x4F (0x4F = all)
    route: 3,                   // 0 = both channels to the headphones, 2 = left to the headphones and right to the speaker, 3 = right channel to the speaker
    hold: 20,                   // seconds the microphone stream stays open after the speakers were listed or one was chosen (a page opened from a file loses them when it stops)
    keepMain: true              // 8 December 2026: when the Mac makes a controller its sound output (it does that when one is plugged in), the music
                                // and the world's sounds go to the computer's own speakers anyway (Snd.mainOut); false = they follow the Mac
  },
  // ---- The voices of Boon and Killer (T13): short recorded lines of two children playing dinosaurs (docs/26-limba-personajelor.md)
  words: {
    on: true,                   // false = the old synthesized words instead of the recorded lines
    gain: [1, 1],               // how loud each hero's voice is (Boon, Killer)
    introGain: 1.2,             // the heroes' start-card lines (INTRO_VOICE): a little louder than a word
    introGap: 0.45,             // seconds between two start-card lines
    introDelay: 0.7,            // seconds after the card appears before the first line
    georgeDelay: 1,             // seconds after George's roar before Boon starts telling Killer that George came (GEORGE_VOICE)
    padGain: 1.4,               // voices on a controller's small speaker: a little louder, with the speech band lifted and the low part lowered
    gap: 4,                     // seconds of quiet between two lines of the same hero (not for the loud moments: hurt, star, help...)
    softGap: 2.5,               // the same for the small noises (a hum, a puff, "ga!")
    humEvery: 10,               // seconds of walking before the hero hums a little tune
    puffEvery: 2.6,             // seconds of running between two puffs
    effortOdds: 0.34,           // how often a hit comes with a little "ga!" (1 in 3)
    humGain: 0.5, puffGain: 0.4, effortGain: 0.75,        // small noises are quieter
    bubble: true,               // the balloon with the meaning of the word (changeable in Setări: "Text la cuvinte")
    bubbleTime: 2.4             // seconds the balloon stays
  },
  voice: true,                 // read level intros aloud (needs a system voice for the chosen language)
  voiceRate: 0.9,

  // ---- Look ----------------------------------------------------------------
  fontTitle: 'Georgia, "Times New Roman", serif',
  fontUI: '"Avenir Next", "Trebuchet MS", "Helvetica Neue", Arial, sans-serif',
  maxRenderWidth: 1920,        // lower to 1600 or 1280 if the Mac struggles
  saveKey: 'bubu-leo-oua-de-aur-v1',

  // ---- The look of levels 7 - 12 and of the heroes (docs/24-sisteme-noi.md, S7) ----
  // Every switch here can be turned off on its own, so an older Mac can still play well.
  // The camera (2 December 2026): always the same size, the heroes never get smaller. It follows the two heroes together, and
  // they cannot walk apart past the edges of the screen (the leash). docs/10-gameplay.md, "Camera fixa".
  camera: {
    zoom: 1.15,            // how big everything is on the screen: 1 = as the old camera when the heroes were close, 1.15 = 15% bigger
    leash: true,           // two players: a hero stops at the edge of the screen instead of walking away from his friend. false = the old camera that zooms out
    edgeX: 90,             // world units always kept between a hero and the left or right edge of the screen
    edgeTop: 16,           // world units between the top of a hero's name and the band at the top
    edgeBottom: 46,        // world units between a hero's feet and the bottom of the screen
    tow: 3,                // seconds: a player who has not touched his stick while the friend pushes at the edge this long is gently walked after him (nobody stays stuck)
    towKeep: 140           // ...unless he stands on a plate, a pedestal or a crank (units): his friend needs him there
  },
  look: {
    lights: true,          // the moving light map (S7.5). false = the old night vignette
    front: true,           // big blurred things at the edges of the screen (S7.4)
    motes: 40,             // tiny specks floating in the light. 0 = none
    freeze: 0.06,          // seconds the game holds its breath at a big hit (S7.6). 0 = off
    maxLights: 24,         // lights drawn in one frame. The ones nearest the middle of the screen win
    lightGlow: 0.6,        // how strong the lights of the light map are over the ambient (the darker the ambient, the stronger)
    kick: 0.04,            // at a big hit the camera comes closer by this much (4%) in kickIn seconds and goes back in kickOut (S7.6). 0 = no zoom
    kickIn: 0.15,
    kickOut: 0.4,
    anticipate: 0.15,      // seconds a mechanism, or George before an attack, pulls back before it goes (S7.6). 0 = none
    halo: 0.5,             // glow over the things that give light (torches, crystals, lava): alpha 0.35 - 0.6 around this value (S7.5). 0 = none
    haloMax: 12,           // at most this many halos in one frame
    waves: true,           // the water of the new levels: two rows of waves, a reflection and sparkles. false = the old shimmer
    waveSpeedA: 14,        // units per second: the first row of waves goes right at this speed, the second goes left (waveSpeedB)
    waveSpeedB: 9,
    view3d: false,         // the 3D world with Three.js (docs/29-plan-3d.md). Also in Settings ("Lume 3D"). Only on the levels of view3dLevels
    view3dLevels: ['glade'],      // the levels made in 3D so far (step 2: level 1). The others stay 2D even with "Lume 3D" on
    view3dTilt: 55,        // degrees: how high the 3D camera looks from. 90 = straight from above. A point on the ground stays where it is in 2D
    view3dHills: 30,       // units: how high the low hills of the 3D ground are (only in the picture, the rules do not see them)
    view3dAA: false,       // smooth edges in 3D (antialias). Costs a lot without a graphics card; the watercolor of step 5 softens the edges anyway
    view3dSun: [-0.6, 2.4, -0.45],   // where the sun shines from: left, up, back (toward the top of the screen). The shadows fall right and toward the front
    view3dSunLight: 1.7,   // how strong the sun is; with view3dSky the ground in the sun has its painted colors
    view3dSky: 1.55,       // how strong the light from the sky is: it is what the shadows still get
    view3dShadows: true,   // real shadows of everything that stands up. false = none (a much slower computer)
    view3dShadowMap: 2048, // pixels of the shadow picture: higher = sharper shadows, slower
    view3dShadowStrength: 0.75,  // how dark a shadow is: 0 = none, 1 = only the sky light stays
    view3dFade: 0.6,       // how much of a tree (rock, bush) stays when a hero stands behind it
    view3dFlatRes: 1,      // sharpness of the layer with what lies on the ground (eggs, stars, guides), 1 = as the screen
    // the box of each painted thing around its foot, in world units: [width, up, down]. Too small cuts the picture; too big costs time
    view3dBox: { 0: [500, 330, 140], 1: [220, 240, 60], 2: [180, 160, 50], 4: [260, 220, 120], 5: [760, 880, 160], 6: [340, 400, 60], 7: [340, 440, 110],
      mill: [220, 340, 60], pet: [300, 260, 50], pet_tree: [230, 370, 60], pet_gift: [220, 300, 60], pet_puddle: [260, 90, 90], pet_cloud: [460, 300, 120], pet_ash: [260, 300, 80], pet_jet: [560, 300, 120], pet_fire: [260, 320, 70], pet_fireBack: [260, 320, 70], pet_wet: [160, 220, 60], pet_thief: [320, 340, 50], pet_jackal: [200, 190, 40], other: [500, 500, 140] },
    preview: false,        // true = the new frame (light map, front plane, haze) also on levels 1 - 6, to see it before 7 - 12 exist
    frontFade: 0.2,        // seconds a thing of the front plane takes to fade when a hero comes near it
    frontMin: 0.15,        // how much of it stays when it fades
    frontPar: 1.15,        // the front plane moves this many times more than the camera (parallax)
    frontNear: 220,        // a hero closer than this (on screen) to a thing of the front plane makes it fade, before he is under it
    // how the heroes and George move (S7.3, second part)
    tailLift: 0.18,        // how high the tail lifts at walking speed (radians). Running lifts it more, up to tailMax
    tailMax: 0.5,
    tailSpring: 70,        // how stiff the tail is: higher = it follows the body sooner, with less swing
    armSwing: 0.45,        // how far Killer's arms swing when he walks (radians); running: armSwingRun
    armSwingRun: 0.8,
    breath: 0.02,          // breathing while standing still: the body grows from 1 to 1 + breath
    blinkMin: 3,           // a blink every blinkMin to blinkMax seconds, at random
    blinkMax: 6,
    squashStart: -0.1,     // stretch when a hero starts to walk (negative = taller), squash when he stops
    squashStop: 0.12,
    squashLand: 0.18,      // landing after a jump or a drop
    squashRun: -0.16,      // stretch when the run (L3) starts
    // the Krea pictures (docs/05-pictura.md, "Imaginile Krea"; CLAUDE.md, rule 1)
    art: true,             // true = heroes, enemies and the things of levels 1 - 6 and the arena are the Krea pictures. false = the painted ones
    artSize: { boon: 150, killer: 132, george: 270, mini: 92, robot: 74, snail: 70, bird: 92, soldier: 120 },   // how tall each picture is drawn, in world units (George: at scale 1)
    calm: true,            // true = the ground of levels 1 - 6 is calm (few small things, the colors of the Krea maps)
    // The living cave (level 10, 4 December 2026, src/078-cave-live.js, docs/05-pictura.md): the crystals, the mushroom lanterns and
    // the Sun Crystal move, as short loops filmed with Krea (art/krea/anim_cave_*, tools/pestera/). A wave of light goes through the
    // crystals of the cave from left to right; each crystal gives light while it flares.
    caveLive: {
      on: true,            // false = the still pictures, as before
      period: 4,           // seconds of one loop (the length of the film)
      wave: 2400,          // world units the wave of light goes in one loop (the crystals to the right flare later)
      light: 0.35,         // how strong the light of a crystal at its brightest (light map)
      sparkle: 0.7,        // from this brightness up, little white stars sparkle on the crystal
      rays: 0.12,          // how strong the shafts of light from the roof of the cave (0 = none)
      // the films: written by tools/pestera/cadre.py. glow = how bright each frame is (0 - 1), col = the colour of its light
      items: {
        cave_tree1: { sheet: 'anim_cave_tree1', n: 32, cell: [238, 280], pad: [0, 0], col: '#BFF2FF', glow: [0.01, 0.02, 0.05, 0.13, 0.19, 0.27, 0.34, 0.42, 0.45, 0.46, 0.47, 0.64, 0.8, 0.91, 0.94, 1.0, 0.98, 0.97, 0.96, 0.96, 0.95, 0.93, 0.91, 0.88, 0.82, 0.63, 0.35, 0.13, 0.03, 0.0, 0.0, 0.01] },
        cave_spark: { sheet: 'anim_cave_spark', n: 32, cell: [210, 233], pad: [0, 0], col: '#F2C8FF', glow: [0.01, 0.04, 0.1, 0.19, 0.38, 0.47, 0.63, 0.72, 0.79, 0.8, 0.78, 0.84, 1.0, 1.0, 0.92, 0.86, 0.85, 0.83, 0.81, 0.79, 0.75, 0.72, 0.76, 0.8, 0.8, 0.72, 0.61, 0.47, 0.28, 0.18, 0.03, 0.0] },
        cave_shroom: { sheet: 'anim_cave_shroom', n: 32, cell: [121, 175], pad: [20, 29], col: '#FFE9A0', glow: [0.1, 0.11, 0.09, 0.07, 0.05, 0.03, 0.03, 0.03, 0.03, 0.02, 0.0, 0.01, 0.01, 0.01, 0.09, 0.44, 0.59, 0.88, 1.0, 1.0, 1.0, 1.0, 0.99, 0.99, 0.89, 0.77, 0.62, 0.45, 0.24, 0.13, 0.09, 0.12] },
        cave_sun: { sheet: 'anim_cave_sun', n: 32, cell: [168, 231], pad: [0, 0], col: '#FFE7A0', glow: [0.32, 0.28, 0.53, 0.79, 0.85, 0.64, 0.0, 0.48, 0.83, 0.84, 0.51, 0.09, 0.88, 0.99, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 0.99, 0.99, 0.94, 0.82, 0.72, 0.62, 0.52, 0.41, 0.32, 0.29, 0.27] },
      },
    },
    // I13 (4 December 2026): faces and living bodies for Boon, Killer and George (src/077-faces.js, docs/05-pictura.md).
    // The faces are Krea variants of each picture (art/krea/face_<name>.png, tools/expresii/): eyes and mouth are pasted on separately,
    // so any eyes go with any mouth. Standing, the chest breathes (the picture in horizontal strips). Walking, they are the frames of
    // a walk filmed with Krea (walk): legs one in front of the other, arms swinging (no more bending of the whole picture).
    face: {
      on: true,            // false = the pictures as they were (no faces, the old breathing)
      body: true,          // false = no strips: no breathing (the face still changes)
      blink: [2, 5.5],     // seconds between two blinks (at random in between); a blink lasts blinkTime; sometimes twice (double)
      blinkTime: 0.13, double: 0.2,
      lookHold: 0.3,       // the eyes go to a new place only after the wish lasted this long (no flicker) ...
      lookMin: 0.4,        // ... and stay there at least this long
      lookDead: 0.45,      // how clearly a direction must win (0 - 1) before the eyes turn to it
      lookAround: [1.4, 3.6],   // standing with nothing to look at: a glance somewhere every this many seconds, for lookAroundTime
      lookAroundTime: 0.7,
      lookFar: 520,        // standing still, a hero looks at an awake monster or at George closer than this, else at his friend
      talkClosed: 0.12,    // the loudness of the voice (0 - 1) under which the mouth is closed; under talkHalf half open; above wide (a, o)
      talkHalf: 0.4,
      breathPeriod: 3.4,   // seconds of one breath; the chest grows by breathAmp (moving: breathMove of it)
      breathAmp: 0.045, breathMove: 0.35,
      chest: { boon: [0.25, 0.6], killer: [0.3, 0.62], george: [0.2, 0.55] },   // the part that breathes (from the feet, 0, to the top, 1)
      strips: 16,          // how many strips the standing body is drawn in
      // walking: the filmed frames (tools/expresii/mers.py). sheet = the picture, n frames in a row of cells cell[0] x cell[1] pixels,
      // the feet floor pixels above the bottom of a cell; the middle of the body in the middle of the cell, which is drawn cx pixels right
      // of where the game puts the feet (the scale is the one of the game picture).
      // stride = world units walked in one whole cycle (two steps): the feet do not slide. walkPer = the same in h.walk (the phase of
      // the steps), for the ghosts of the run. Killer has a sheet for each way.
      walkPer: 6.283,
      walkMaxHz: 2.6,      // the legs never go faster than this many cycles a second (running, the steps just get longer)
      walk: {
        boon: { sheet: 'walk_boon', n: 12, cell: [410, 375], floor: 8, cx: -3.2, stride: 110 },
        killer_r: { sheet: 'walk_killer_r', n: 12, cell: [224, 378], floor: 8, cx: 1.5, stride: 110 },
        killer_l: { sheet: 'walk_killer_l', n: 12, cell: [220, 378], floor: 8, cx: 1.5, stride: 110 },
        george: { sheet: 'walk_george', n: 12, cell: [482, 677], floor: 8, cx: -36.3, stride: 200, tail: [323, 222] }      // tail: art/krea/george_tail.png (tools/expresii/coada.py) sits there on his picture
      },
      happyTime: 0.9,      // a diamond picked up, a gift received: a happy face this long
      hurtTime: 0.6,       // hit: scared (a hero), "ouch" (George), this long
      laughTime: 1.0,      // George laughs this long when he hits a hero
      scaredNear: 330,     // a hero who is not fighting looks scared when George is closer than this
      // which eye cell is "looking" which way, on the picture as it is drawn (for each, null = the plain eyes)
      looks: { boon: { left: 'back', right: null, up: 'up', down: 'down' }, killer: { left: 'left', right: 'right', up: 'up', down: 'down' },
               george: { left: null, right: null, up: 'up', down: 'down' } }
    }
  },

  // ---- The second game, "Cea mai grea luptă" (invented by the children) ---------------------
  // villainName, heroes and boss take the place of the values with the same name above while that game is played.
  // Everything else in CONFIG (difficulty, nest, rescue, mini-fights, sound...) is shared by the two games.
  lupta: {
    villainName: 'George cel Rău',
    heroes: [
      {
        name: 'Boon',
        power: 'spin', power2: 'throw',   // ✕: the claws. □: the boomerang bones
        color: '#2FBFA8',      // player color on screen (rings, badges)
        color2: '#B7D645',
        speed: 330,
        stompRadius: 220,      // the circle of the spinning claws: enemies inside are hit, and nothing can hit Boon
        pullRadius: 300,       // rainbow crystals inside this circle fly to Boon
        stompCooldown: 1.25,   // seconds from the start of one spin to the next
        stunTime: 2.8,
        spinTime: 0.85,        // how long the claws spin
        throw: {               // □: the boomerang bones. The same rules as Killer's balls, his own numbers
          look: 'bone',
          speed: 700, speedMax: 1250,   // a little slower than the balls (760, 1400): easier for the younger player to follow
          charge: 0.9,
          n: 8, nMax: 12,
          cooldown: 1.2,
          life: 2.3, lifeMax: 3.8
        }
      },
      {
        name: 'Killer',
        power: 'throw', power2: 'spin',   // ✕: the balls. □: the whirl gloves
        color: '#3B6FE0',      // shirt (blue)
        color2: '#E4583C',     // boots (red)
        speed: 350,
        kickSpeed: 760, kickSpeedMax: 1400, chargeTime: 0.9, ballsPerKick: 8, ballsPerKickMax: 12, kickCooldown: 1.2, ballLife: 2.3, ballLifeMax: 3.8,     // the same as Leo
        spin: {                // □: the whirl gloves. The same rules as Boon's claws, his own numbers
          look: 'gloves',
          radius: 220, pull: 300,
          time: 0.85,
          cooldown: 1.6,       // Boon: 1.25. A little longer: the older player is shielded a little less often
          stun: 2.8
        }
      }
    ],
    boss: {
      hits: 6,                 // balls that must hit George while he lies on the ground (one more than for Ciori)
      shakes: [2, 2, 3, 3, 3, 4],   // claw spins needed to shake George off his throne, per round
      downTime: 5,
      throwEvery: [3, 2.5, 2.1, 1.8, 1.6, 1.4],
      roarRadius: 520,         // back on the throne George roars: heroes closer than this are pushed away (it does not hurt)
      roarPush: 1500
    },
    levels: 10,                        // levels of the second game that exist. Part Two (levels 7 - 12) raises it as each new level is made
    duelHp: [3, 3, 4, 5, 5, 6, 6, 7, 7, 7],        // hits George takes in the middle fight, per level (the first game: CONFIG.duel.hp)
    duelFinalHp: [5, 6, 6, 7, 8, 9, 9, 10, 10, 10],   // hits George takes at the nest, per level (the first game: CONFIG.duel.finalHp)
    // T15 (docs/28-t15-george-de-doua-ori.md): diamonds come only from defeated small enemies, George comes at half and at all of the team's quota.
    // The numbers per level are starting points, to be tuned while the children play.
    fieldEnemies: [12, 14, 15, 15, 17, 18, 18, 20, 20, 20],   // small enemies on a level: robots, snails from the glowing trees and pinecones. Robots fill up the rest
    treeSnails: 2,             // snails that crawl out of a glowing tree when it is shaken; like every small enemy they come back after a while
    enemyDrop: 1,              // diamonds a defeated small enemy leaves on the ground
    miniGeorge: { hp: 3, perLevel: [1, 1, 1, 2, 2, 2, 2, 2, 2, 2], speed: 110, near: 640, drop: 1 },   // Little George: follows the nearest hero (within `near`), never hits
    george: {
      minT: 20,                                // the middle fight never starts in the first seconds of a level
      midThrows: [2, 3, 3, 4, 4, 5, 5, 5, 5, 5],           // bones and balls George throws in the middle fight, per level: they daze, like pinecones
      nestEnemies: [2, 4, 5, 6, 8, 10, 10, 11, 11, 11],        // small enemies he throws in the nest fight, in all, per level (half at half his hearts, the rest at his last heart)
      enemyHp: [2, 2, 3, 3, 3, 3, 3, 3, 3, 3],             // hearts of a thrown enemy, per level
      chaseSpeed: 120,                         // how fast the enemies thrown at his last heart follow the heroes (a hero walks at about 150)
      boneEvery: 2,                            // in the nest fight, above half his hearts: bones and balls thrown each time he loses a heart
      flight: 0.9                              // seconds a thrown thing flies before it lands
    },
    bossSize: 1.5,             // how big George is in his arena (in the mini-fights he grows from level to level, see DUEL_DEFS_L)
    shrink: 0.5,               // a hero who was hit is this small until the friend helps
    rainbowBonus: 5,           // crystals for the team when all seven colors were gathered
    birdSpeed: 250,            // big birds: how fast they fly
    birdCarry: 1.7,            // seconds a bird carries a hero before it lets go
    birdEvery: [7, 13]         // a bird comes every 7 to 13 seconds (per bird of the level)
  }
};

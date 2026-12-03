<!-- GENERAT AUTOMAT de tools/gen-docs.js. Nu edita de mana: ruleaza din nou scriptul. -->

# Anexa D. Valorile din CONFIG

Valorile asa cum sunt acum in src/01-config.js. Explicatia fiecarei valori si motivul alegerii sunt in docs/03-config.md.

| Cheie | Valoare | Comentariul din cod |
|---|---|---|
| `villainName` | `"George cel Rău"` |  |
| `language` | `"ro"` | starting language: 'ro' or 'en'. Changeable in Setări. |
| `heroes.0.name` | `"Boon"` |  |
| `heroes.0.power` | `"spin"` | ✕: the stomp (a spin with time 0). □: nothing |
| `heroes.0.power2` | `"throw"` | ✕: the stomp (a spin with time 0). □: nothing |
| `heroes.0.color` | `"#2FBFA8"` | player color on screen (rings, badges) |
| `heroes.0.color2` | `"#B7D645"` | spots |
| `heroes.0.speed` | `330` | walking speed, pixels per second |
| `heroes.0.stompRadius` | `220` | enemies inside this circle get stunned |
| `heroes.0.pullRadius` | `300` | golden eggs inside this circle fly to Bubu |
| `heroes.0.stompCooldown` | `1.25` | seconds between stomps |
| `heroes.0.stunTime` | `2.8` | how long stomped enemies stay stunned |
| `heroes.0.spinTime` | `0.85` | how long the claws spin |
| `heroes.0.throw.look` | `"bone"` |  |
| `heroes.0.throw.speed` | `700` | a little slower than the balls (760, 1400): easier for the younger player to follow |
| `heroes.0.throw.speedMax` | `1250` | a little slower than the balls (760, 1400): easier for the younger player to follow |
| `heroes.0.throw.charge` | `0.9` |  |
| `heroes.0.throw.n` | `8` |  |
| `heroes.0.throw.nMax` | `12` |  |
| `heroes.0.throw.cooldown` | `1.2` |  |
| `heroes.0.throw.life` | `2.3` |  |
| `heroes.0.throw.lifeMax` | `3.8` |  |
| `heroes.1.name` | `"Killer"` |  |
| `heroes.1.power` | `"throw"` | ✕: the balls. □: the whirl gloves |
| `heroes.1.power2` | `"spin"` | ✕: the balls. □: the whirl gloves |
| `heroes.1.color` | `"#3B6FE0"` | shirt (blue) |
| `heroes.1.color2` | `"#E4583C"` | boots (red) |
| `heroes.1.speed` | `350` |  |
| `heroes.1.kickSpeed` | `760` | the same as Leo |
| `heroes.1.kickSpeedMax` | `1400` | the same as Leo |
| `heroes.1.chargeTime` | `0.9` | the same as Leo |
| `heroes.1.ballsPerKick` | `8` | the same as Leo |
| `heroes.1.ballsPerKickMax` | `12` | the same as Leo |
| `heroes.1.kickCooldown` | `1.2` | the same as Leo |
| `heroes.1.ballLife` | `2.3` | the same as Leo |
| `heroes.1.ballLifeMax` | `3.8` | the same as Leo |
| `heroes.1.spin.look` | `"gloves"` |  |
| `heroes.1.spin.radius` | `220` |  |
| `heroes.1.spin.pull` | `300` |  |
| `heroes.1.spin.time` | `0.85` |  |
| `heroes.1.spin.cooldown` | `1.6` | Boon: 1.25. A little longer: the older player is shielded a little less often |
| `heroes.1.spin.stun` | `2.8` |  |
| `levels` | `6` | levels of the second game that exist. Part Two (levels 7 - 12) raises it as each new level is made |
| `decorPerLevel` | `1700` |  |
| `levelDuration` | `360` |  |
| `eggsPerMinute` | `10` |  |
| `quota.on` | `true` |  |
| `quota.perLevel` | `[15,15,15,15,15,15,15,15,15,15,15,15]` | Little George: follows the nearest hero (within `near`), never hits |
| `quota.extra` | `2.2` |  |
| `quota.giveRange` | `420` |  |
| `quota.giveEvery` | `0.3` |  |
| `quota.flyTime` | `0.45` |  |
| `quota.autoGive` | `120` |  |
| `quota.autoEvery` | `2` |  |
| `wavesPerLevel` | `3` |  |
| `starsPerLevel` | `3` |  |
| `giantEggValue` | `20` |  |
| `difficulty.easy.enemySpeed` | `0.55` |  |
| `difficulty.easy.pickupRadius` | `105` |  |
| `difficulty.easy.dizzyTime` | `1` |  |
| `difficulty.easy.wakeRadius` | `0.75` |  |
| `difficulty.easy.wind` | `0.5` |  |
| `difficulty.easy.ballSize` | `1.3` |  |
| `difficulty.easy.ballSpeed` | `0.85` |  |
| `difficulty.normal.enemySpeed` | `1` |  |
| `difficulty.normal.pickupRadius` | `64` |  |
| `difficulty.normal.dizzyTime` | `2` |  |
| `difficulty.normal.wakeRadius` | `1` |  |
| `difficulty.normal.wind` | `1` |  |
| `difficulty.normal.ballSize` | `1` |  |
| `difficulty.normal.ballSpeed` | `1` |  |
| `difficulty.hard.enemySpeed` | `1.3` |  |
| `difficulty.hard.pickupRadius` | `54` |  |
| `difficulty.hard.dizzyTime` | `2.4` |  |
| `difficulty.hard.wakeRadius` | `1.25` |  |
| `difficulty.hard.wind` | `1.25` |  |
| `difficulty.hard.ballSize` | `1` |  |
| `difficulty.hard.ballSpeed` | `1` |  |
| `defaultDifficulty` | `["easy","normal"]` |  |
| `guideArrow` | `[true,false]` |  |
| `nestSafe` | `true` |  |
| `nestSafeRadius` | `150` |  |
| `nestHideSoundGap` | `3` |  |
| `ring.on` | `true` |  |
| `ring.hits` | `10` |  |
| `ring.inv` | `1.1` |  |
| `ring.red` | `"#E5484D"` |  |
| `ring.push` | `200` |  |
| `mech.raftW` | `170` |  |
| `mech.raftBoard` | `0.35` |  |
| `mech.raftTurn` | `0.8` |  |
| `mech.raftBack` | `140` |  |
| `mech.raftBackDelay` | `1.5` |  |
| `mech.raftDrift` | `0.05` |  |
| `mech.raftGrace` | `1.5` |  |
| `mech.raftSolo` | `1.1` |  |
| `mech.crankReach` | `200` |  |
| `mech.orbTake` | `60` |  |
| `mech.orbPut` | `80` |  |
| `mech.orbHand` | `90` |  |
| `mech.orbLight` | `360` |  |
| `mech.orbLightPut` | `500` |  |
| `mech.lanternTime` | `25` |  |
| `mech.lanternLight` | `240` |  |
| `mech.shadeSpeed` | `90` |  |
| `mech.chimeReach` | `190` |  |
| `mech.autoOpen` | `180` |  |
| `mech.hintAfter` | `40` |  |
| `mech.easy` | `1.6` |  |
| `mech.cageWindow` | `4` |  |
| `mech.cageReach` | `230` |  |
| `mech.cageWobble` | `0.6` |  |
| `mech.targetReach` | `190` |  |
| `mech.targetOn` | `0.4` |  |
| `mech.danceTime` | `5` |  |
| `mech.danceEvery` | `30` |  |
| `mech.beltPush` | `140` |  |
| `mech.plateDown` | `6` |  |
| `mech.openTime` | `0.5` |  |
| `mech.plateGap` | `560` |  |
| `mech.nearGate` | `150` |  |
| `mech.orbSlow` | `0.7` |  |
| `mech.orbPass` | `420` |  |
| `mech.boulderSpeed` | `85` |  |
| `mech.boulderBack` | `120` |  |
| `rescue.enabled` | `true` |  |
| `rescue.ballSpeed` | `900` |  |
| `rescue.safeAfter` | `2.6` |  |
| `rescue.autoAfter` | `0` |  |
| `rescue.callEvery` | `5` |  |
| `rescue.limit` | `10` |  |
| `rescue.together` | `1.2` |  |
| `pets.on` | `true` |  |
| `pets.bootSize` | `96` |  |
| `pets.bootSee` | `0.4` |  |
| `pets.giftLevel` | `"glade"` |  |
| `pets.keep` | `false` |  |
| `pets.buy.on` | `true` |  |
| `pets.buy.cost` | `10` |  |
| `pets.buy.time` | `45` |  |
| `pets.buy.warn` | `5` |  |
| `pets.buy.hint` | `true` |  |
| `pets.follow` | `120` |  |
| `pets.runSpeed` | `1050` |  |
| `pets.followGain` | `5` |  |
| `pets.sndGain.woof` | `0.8` |  |
| `pets.sndGain.meow` | `0.9` |  |
| `pets.sayEvery` | `[14,30]` |  |
| `pets.anim.runAt` | `400` |  |
| `pets.anim.idleAt` | `30` |  |
| `pets.anim.fade` | `0.12` |  |
| `pets.anim.maxHz` | `3` |  |
| `pets.anim.dog.cell` | `[340,236]` |  |
| `pets.anim.dog.stand` | `168` |  |
| `pets.anim.dog.floor` | `10` |  |
| `pets.anim.dog.idle.n` | `48` |  |
| `pets.anim.dog.idle.fps` | `12` |  |
| `pets.anim.dog.walk.n` | `19` |  |
| `pets.anim.dog.walk.stride` | `150` |  |
| `pets.anim.dog.run.n` | `13` |  |
| `pets.anim.dog.run.stride` | `270` |  |
| `pets.anim.dog.say.0.n` | `20` |  |
| `pets.anim.dog.say.0.fps` | `12` |  |
| `pets.anim.dog.say.1.n` | `8` |  |
| `pets.anim.dog.say.1.fps` | `12` |  |
| `pets.anim.dog.pee.n` | `24` |  |
| `pets.anim.dog.pee.up` | `[0,6]` |  |
| `pets.anim.dog.pee.down` | `[16,23]` |  |
| `pets.anim.dog.pee.fps` | `8` |  |
| `pets.anim.lola.cell` | `[300,200]` |  |
| `pets.anim.lola.stand` | `140` |  |
| `pets.anim.lola.floor` | `8` |  |
| `pets.anim.lola.idle.n` | `48` |  |
| `pets.anim.lola.idle.fps` | `12` |  |
| `pets.anim.lola.walk.n` | `23` |  |
| `pets.anim.lola.walk.stride` | `120` |  |
| `pets.anim.lola.run.n` | `20` |  |
| `pets.anim.lola.run.stride` | `200` |  |
| `pets.anim.lola.say.0.n` | `13` |  |
| `pets.anim.lola.say.0.fps` | `12` |  |
| `pets.anim.lola.say.1.n` | `12` |  |
| `pets.anim.lola.say.1.fps` | `12` |  |
| `pets.anim.lola.fart.n` | `24` |  |
| `pets.anim.lola.fart.up` | `[0,6]` |  |
| `pets.anim.lola.fart.down` | `[16,23]` |  |
| `pets.anim.lola.fart.fps` | `8` |  |
| `pets.speed` | `560` | Little George: follows the nearest hero (within `near`), never hits |
| `pets.far` | `900` |  |
| `pets.guard` | `325` |  |
| `pets.quiet` | `2.5` |  |
| `pets.lola.cool` | `0.3` |  |
| `pets.lola.size` | `66` |  |
| `pets.lola.fartAt` | `120` |  |
| `pets.lola.range` | `420` |  |
| `pets.lola.turn` | `0.18` |  |
| `pets.lola.lift` | `0.4` |  |
| `pets.lola.blast` | `0.5` |  |
| `pets.lola.hold` | `0.55` |  |
| `pets.lola.lower` | `0.35` |  |
| `pets.lola.rest` | `0.6` |  |
| `pets.lola.cloudR` | `150` |  |
| `pets.lola.ashTint` | `0.4` |  |
| `pets.lola.ashHold` | `0.3` |  |
| `pets.lola.ashFall` | `1.3` |  |
| `pets.lola.slow.on` | `true` |  |
| `pets.lola.slow.scale` | `0.22` |  |
| `pets.lola.slow.time` | `1.5` |  |
| `pets.lola.slow.in` | `0.08` |  |
| `pets.lola.slow.out` | `0.45` |  |
| `pets.lola.slow.gap` | `4` |  |
| `pets.lola.slow.zoom` | `0.07` |  |
| `pets.dog.reach` | `40` |  |
| `pets.dog.cool` | `0.25` |  |
| `pets.dog.run` | `950` |  |
| `pets.dog.giveUp` | `3` |  |
| `pets.dog.size` | `104` |  |
| `pets.dog.peeAt` | `150` |  |
| `pets.dog.turn` | `0.2` |  |
| `pets.dog.lift` | `0.5` |  |
| `pets.dog.jet` | `0.4` |  |
| `pets.dog.flow` | `1.9` |  |
| `pets.dog.drain` | `0.35` |  |
| `pets.dog.lower` | `0.5` |  |
| `pets.dog.hits` | `2` |  |
| `pets.dog.burn` | `2.4` |  |
| `pets.dog.rest` | `1` |  |
| `pets.dog.jetFrom` | `[0.34,0.5]` |  |
| `pets.dog.jetArc` | `0.35` |  |
| `kids.on` | `true` |  |
| `kids.every` | `1` |  |
| `kids.looks` | `["kid_car","kid_dragon","kid_bird","kid_cyclops","kid_frog","kid_bat","kid_boy","kid_kite","kid_penguin","kid_king"]` |  |
| `kids.size.kid_car` | `76` |  |
| `kids.size.kid_bird` | `92` |  |
| `kids.size.kid_frog` | `62` |  |
| `kids.size.kid_boy` | `94` |  |
| `kids.size.kid_penguin` | `90` |  |
| `kids.size.kid_dragon` | `98` |  |
| `kids.size.kid_cyclops` | `92` |  |
| `kids.size.kid_bat` | `86` |  |
| `kids.size.kid_kite` | `100` |  |
| `kids.size.kid_king` | `98` |  |
| `kids.face.kid_car` | `-1` |  |
| `kids.face.kid_bird` | `1` |  |
| `kids.face.kid_frog` | `-1` |  |
| `kids.face.kid_boy` | `1` |  |
| `kids.face.kid_penguin` | `1` |  |
| `kids.face.kid_dragon` | `-1` |  |
| `kids.face.kid_cyclops` | `1` |  |
| `kids.face.kid_bat` | `1` |  |
| `kids.face.kid_kite` | `1` |  |
| `kids.face.kid_king` | `1` |  |
| `smallEnemy.hits` | `2` |  |
| `smallEnemy.respawn` | `22` |  |
| `beetleSpeed` | `150` |  |
| `beetleWakeRadius` | `205` |  |
| `pineconeSpeed` | `165` |  |
| `mudSlow` | `0.45` |  |
| `windEvery` | `9` |  |
| `windDuration` | `2.6` |  |
| `windForce` | `185` |  |
| `butterflyEvery` | `[40,70]` |  |
| `butterflyBoost` | `1.5` |  |
| `butterflyTime` | `10` |  |
| `rocketGeorgeCd` | `1.2` |  |
| `hintAfter` | `10` |  |
| `boss.hits` | `6` |  |
| `boss.shakes` | `[2,2,3,3,3,4]` |  |
| `boss.downTime` | `5` |  |
| `boss.throwEvery` | `[3,2.5,2.1,1.8,1.6,1.4]` |  |
| `boss.roarRadius` | `520` |  |
| `boss.roarPush` | `1500` |  |
| `duel.enabled` | `true` |  |
| `duel.hp` | `[3,3,4,4,4,5]` | Little George: follows the nearest hero (within `near`), never hits |
| `duel.tiredTime` | `2.4` |  |
| `duel.eggsPerHit` | `4` |  |
| `duel.eggsAtEnd` | `8` |  |
| `duel.finalHp` | `[5,5,6,6,7,8]` |  |
| `duel.finalSize` | `1.3` |  |
| `duel.finalSpeed` | `1.25` |  |
| `duel.finalPrep` | `0.75` |  |
| `duel.finalTired` | `0.75` |  |
| `duel.finalExtra` | `1` |  |
| `duel.angryAt` | `0.5` |  |
| `duel.mercy` | `0.06` |  |
| `duel.mercyMax` | `10` |  |
| `deadzone` | `0.25` |  |
| `vibration` | `true` |  |
| `keys.0.up` | `"KeyW"` |  |
| `keys.0.down` | `"KeyS"` |  |
| `keys.0.left` | `"KeyA"` |  |
| `keys.0.right` | `"KeyD"` |  |
| `keys.0.a` | `"Space"` |  |
| `keys.0.b` | `"KeyE"` |  |
| `keys.0.c` | `"KeyQ"` |  |
| `keys.0.r` | `"ShiftLeft"` |  |
| `keys.0.g` | `"KeyR"` |  |
| `keys.0.p` | `"KeyT"` |  |
| `keys.1.up` | `"ArrowUp"` |  |
| `keys.1.down` | `"ArrowDown"` |  |
| `keys.1.left` | `"ArrowLeft"` |  |
| `keys.1.right` | `"ArrowRight"` |  |
| `keys.1.a` | `"Enter"` |  |
| `keys.1.b` | `"ShiftRight"` |  |
| `keys.1.c` | `"Slash"` |  |
| `keys.1.r` | `"AltRight"` |  |
| `keys.1.g` | `"Period"` |  |
| `keys.1.p` | `"Comma"` |  |
| `sprint.enabled` | `true` |  |
| `sprint.mult` | `3` |  |
| `sprint.maxSpeed` | `1100` |  |
| `sprint.mode` | `"click"` |  |
| `sprint.stopAfter` | `0.25` |  |
| `sprint.startTilt` | `0.12` |  |
| `sprint.idleTilt` | `0.02` |  |
| `sprint.armFor` | `0.6` |  |
| `sprint.inDuel` | `true` |  |
| `sprint.max` | `0` |  |
| `sprint.rest` | `2` |  |
| `sprint.step` | `12` |  |
| `sprint.wordGap` | `6` |  |
| `volume.music` | `0.5` |  |
| `volume.ambient` | `0.7` |  |
| `volume.characters` | `0.8` |  |
| `footsteps` | `true` |  |
| `babble` | `true` |  |
| `padSpeaker.on` | `true` |  |
| `padSpeaker.volume` | `79` |  |
| `padSpeaker.route` | `3` |  |
| `padSpeaker.hold` | `20` |  |
| `words.on` | `true` |  |
| `words.gain` | `[1,1]` |  |
| `words.introGain` | `1.2` |  |
| `words.introGap` | `0.45` |  |
| `words.introDelay` | `0.7` |  |
| `words.padGain` | `1.4` |  |
| `words.gap` | `4` |  |
| `words.softGap` | `2.5` |  |
| `words.humEvery` | `10` |  |
| `words.puffEvery` | `2.6` |  |
| `words.effortOdds` | `0.34` |  |
| `words.humGain` | `0.5` |  |
| `words.puffGain` | `0.4` |  |
| `words.effortGain` | `0.75` |  |
| `words.bubble` | `true` |  |
| `words.bubbleTime` | `2.4` |  |
| `voice` | `true` |  |
| `voiceRate` | `0.9` |  |
| `fontTitle` | `"Georgia, \"Times New Roman\", serif"` |  |
| `fontUI` | `"\"Avenir Next\", \"Trebuchet MS\", \"Helvetica Neue\", Arial, sans-serif"` |  |
| `maxRenderWidth` | `1920` |  |
| `saveKey` | `"bubu-leo-oua-de-aur-v1"` |  |
| `camera.zoom` | `1.15` |  |
| `camera.leash` | `true` |  |
| `camera.edgeX` | `90` |  |
| `camera.edgeTop` | `16` |  |
| `camera.edgeBottom` | `46` |  |
| `camera.tow` | `3` |  |
| `camera.towKeep` | `140` |  |
| `look.lights` | `true` |  |
| `look.front` | `true` |  |
| `look.motes` | `40` |  |
| `look.freeze` | `0.06` |  |
| `look.maxLights` | `24` |  |
| `look.lightGlow` | `0.6` |  |
| `look.kick` | `0.04` |  |
| `look.kickIn` | `0.15` |  |
| `look.kickOut` | `0.4` |  |
| `look.anticipate` | `0.15` |  |
| `look.halo` | `0.5` |  |
| `look.haloMax` | `12` |  |
| `look.waves` | `true` |  |
| `look.waveSpeedA` | `14` |  |
| `look.waveSpeedB` | `9` |  |
| `look.view3d` | `false` |  |
| `look.view3dLevels` | `["glade"]` |  |
| `look.view3dTilt` | `55` |  |
| `look.view3dHills` | `30` |  |
| `look.view3dAA` | `false` |  |
| `look.view3dSun` | `[-0.6,2.4,-0.45]` |  |
| `look.view3dSunLight` | `1.7` |  |
| `look.view3dSky` | `1.55` |  |
| `look.view3dShadows` | `true` |  |
| `look.view3dShadowMap` | `2048` |  |
| `look.view3dShadowStrength` | `0.75` |  |
| `look.view3dFade` | `0.6` |  |
| `look.view3dFlatRes` | `1` |  |
| `look.view3dBox.0` | `[500,330,140]` |  |
| `look.view3dBox.1` | `[220,240,60]` |  |
| `look.view3dBox.2` | `[180,160,50]` |  |
| `look.view3dBox.4` | `[260,220,120]` |  |
| `look.view3dBox.5` | `[760,880,160]` |  |
| `look.view3dBox.6` | `[340,400,60]` |  |
| `look.view3dBox.7` | `[340,440,110]` |  |
| `look.view3dBox.mill` | `[220,340,60]` |  |
| `look.view3dBox.pet` | `[300,260,50]` |  |
| `look.view3dBox.pet_tree` | `[230,370,60]` |  |
| `look.view3dBox.pet_gift` | `[220,300,60]` |  |
| `look.view3dBox.pet_puddle` | `[260,90,90]` |  |
| `look.view3dBox.pet_cloud` | `[460,300,120]` |  |
| `look.view3dBox.pet_ash` | `[260,300,80]` |  |
| `look.view3dBox.pet_jet` | `[560,300,120]` |  |
| `look.view3dBox.pet_fire` | `[260,320,70]` |  |
| `look.view3dBox.pet_fireBack` | `[260,320,70]` |  |
| `look.view3dBox.pet_wet` | `[160,220,60]` |  |
| `look.view3dBox.other` | `[500,500,140]` |  |
| `look.preview` | `false` |  |
| `look.frontFade` | `0.2` |  |
| `look.frontMin` | `0.15` |  |
| `look.frontPar` | `1.15` |  |
| `look.frontNear` | `220` |  |
| `look.tailLift` | `0.18` |  |
| `look.tailMax` | `0.5` |  |
| `look.tailSpring` | `70` |  |
| `look.armSwing` | `0.45` |  |
| `look.armSwingRun` | `0.8` |  |
| `look.breath` | `0.02` |  |
| `look.blinkMin` | `3` |  |
| `look.blinkMax` | `6` |  |
| `look.squashStart` | `-0.1` |  |
| `look.squashStop` | `0.12` |  |
| `look.squashLand` | `0.18` |  |
| `look.squashRun` | `-0.16` |  |
| `look.art` | `true` |  |
| `look.artSize.boon` | `150` |  |
| `look.artSize.killer` | `132` |  |
| `look.artSize.george` | `270` |  |
| `look.artSize.mini` | `92` |  |
| `look.artSize.robot` | `74` |  |
| `look.artSize.snail` | `70` |  |
| `look.artSize.bird` | `92` |  |
| `look.artSize.soldier` | `120` |  |
| `look.calm` | `true` |  |
| `lupta.villainName` | `"George cel Rău"` |  |
| `lupta.heroes.0.name` | `"Boon"` |  |
| `lupta.heroes.0.power` | `"spin"` |  |
| `lupta.heroes.0.power2` | `"throw"` |  |
| `lupta.heroes.0.color` | `"#2FBFA8"` |  |
| `lupta.heroes.0.color2` | `"#B7D645"` |  |
| `lupta.heroes.0.speed` | `330` |  |
| `lupta.heroes.0.stompRadius` | `220` |  |
| `lupta.heroes.0.pullRadius` | `300` |  |
| `lupta.heroes.0.stompCooldown` | `1.25` |  |
| `lupta.heroes.0.stunTime` | `2.8` |  |
| `lupta.heroes.0.spinTime` | `0.85` |  |
| `lupta.heroes.0.throw.look` | `"bone"` |  |
| `lupta.heroes.0.throw.speed` | `700` |  |
| `lupta.heroes.0.throw.speedMax` | `1250` |  |
| `lupta.heroes.0.throw.charge` | `0.9` |  |
| `lupta.heroes.0.throw.n` | `8` |  |
| `lupta.heroes.0.throw.nMax` | `12` |  |
| `lupta.heroes.0.throw.cooldown` | `1.2` |  |
| `lupta.heroes.0.throw.life` | `2.3` |  |
| `lupta.heroes.0.throw.lifeMax` | `3.8` |  |
| `lupta.heroes.1.name` | `"Killer"` |  |
| `lupta.heroes.1.power` | `"throw"` |  |
| `lupta.heroes.1.power2` | `"spin"` |  |
| `lupta.heroes.1.color` | `"#3B6FE0"` |  |
| `lupta.heroes.1.color2` | `"#E4583C"` |  |
| `lupta.heroes.1.speed` | `350` |  |
| `lupta.heroes.1.kickSpeed` | `760` |  |
| `lupta.heroes.1.kickSpeedMax` | `1400` |  |
| `lupta.heroes.1.chargeTime` | `0.9` |  |
| `lupta.heroes.1.ballsPerKick` | `8` |  |
| `lupta.heroes.1.ballsPerKickMax` | `12` |  |
| `lupta.heroes.1.kickCooldown` | `1.2` |  |
| `lupta.heroes.1.ballLife` | `2.3` |  |
| `lupta.heroes.1.ballLifeMax` | `3.8` |  |
| `lupta.heroes.1.spin.look` | `"gloves"` |  |
| `lupta.heroes.1.spin.radius` | `220` |  |
| `lupta.heroes.1.spin.pull` | `300` |  |
| `lupta.heroes.1.spin.time` | `0.85` |  |
| `lupta.heroes.1.spin.cooldown` | `1.6` |  |
| `lupta.heroes.1.spin.stun` | `2.8` |  |
| `lupta.boss.hits` | `6` |  |
| `lupta.boss.shakes` | `[2,2,3,3,3,4]` |  |
| `lupta.boss.downTime` | `5` |  |
| `lupta.boss.throwEvery` | `[3,2.5,2.1,1.8,1.6,1.4]` |  |
| `lupta.boss.roarRadius` | `520` |  |
| `lupta.boss.roarPush` | `1500` |  |
| `lupta.levels` | `10` |  |
| `lupta.duelHp` | `[3,3,4,5,5,6,6,7,7,7]` |  |
| `lupta.duelFinalHp` | `[5,6,6,7,8,9,9,10,10,10]` |  |
| `lupta.fieldEnemies` | `[12,14,15,15,17,18,18,20,20,20]` |  |
| `lupta.treeSnails` | `2` |  |
| `lupta.enemyDrop` | `1` |  |
| `lupta.miniGeorge.hp` | `3` |  |
| `lupta.miniGeorge.perLevel` | `[1,1,1,2,2,2,2,2,2,2]` |  |
| `lupta.miniGeorge.speed` | `110` |  |
| `lupta.miniGeorge.near` | `640` |  |
| `lupta.miniGeorge.drop` | `1` |  |
| `lupta.george.minT` | `20` | the middle fight never starts in the first seconds of a level |
| `lupta.george.midThrows` | `[2,3,3,4,4,5,5,5,5,5]` | bones and balls George throws in the middle fight, per level: they daze, like pinecones |
| `lupta.george.nestEnemies` | `[2,4,5,6,8,10,10,11,11,11]` | small enemies he throws in the nest fight, in all, per level (half at half his hearts, the rest at his last heart) |
| `lupta.george.enemyHp` | `[2,2,3,3,3,3,3,3,3,3]` | hearts of a thrown enemy, per level |
| `lupta.george.chaseSpeed` | `120` | how fast the enemies thrown at his last heart follow the heroes (a hero walks at about 150) |
| `lupta.george.boneEvery` | `2` | in the nest fight, above half his hearts: bones and balls thrown each time he loses a heart |
| `lupta.george.flight` | `0.9` | seconds a thrown thing flies before it lands |
| `lupta.bossSize` | `1.5` | how big George is in his arena (in the mini-fights he grows from level to level, see DUEL_DEFS_L) |
| `lupta.shrink` | `0.5` | a hero who was hit is this small until the friend helps |
| `lupta.rainbowBonus` | `5` | crystals for the team when all seven colors were gathered |
| `lupta.birdSpeed` | `250` | big birds: how fast they fly |
| `lupta.birdCarry` | `1.7` | seconds a bird carries a hero before it lets go |
| `lupta.birdEvery` | `[7,13]` | a bird comes every 7 to 13 seconds (per bird of the level) |

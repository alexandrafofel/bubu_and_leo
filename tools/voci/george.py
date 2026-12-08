# When George cel Rău comes (twice on every level: at half of the quota, "mid", and at the nest, "nest"), Boon tells Killer
# and Killer answers (8 December 2026). A different pair of lines every time.
# (level key, 'mid' / 'nest', Boon: (ro shown, ro spoken, en shown, en spoken), Killer: (the same))
# Shown = the bubble over the hero (STR 'gtalk.<key>.<mid|nest>.b' / '.k' in src/015-lang.js must hold the same lines,
# tests/george-voci.js checks it). Spoken = what the voice says (button symbols said as words); None = the same as shown.
# The order is the order of the recorded clips: do not reorder, only change a line and record it again.
GEORGE = [
 ('glade', 'mid',
  ('Killer, a venit George cel Rău! Haide să-l învingem!', None, "Killer, George the Bad is here! Let's beat him!", None),
  ('Da! Vezi că aruncă cu bulgări. Ne poate lovi sau putem aluneca pe gheață!', None, 'Yes! Watch out, he throws snowballs. They can hit us, or we can slip on the ice!', None)),
 ('glade', 'nest',
  ('Iar George! Ne așteaptă la cuib, în zăpadă.', None, "George again! He's waiting for us at the nest, in the snow.", None),
  ('Ocolim gheața nouă și, când obosește, îl lovim amândoi!', None, 'We go around the new ice, and when he gets tired, we both hit him!', None)),
 ('robots', 'mid',
  ('Killer, George s-a trezit odată cu monștrii lui!', None, 'Killer, George woke up with his monsters!', None),
  ('Aruncă oase și mingi. Fugi de cercurile de pe jos!', None, 'He throws bones and balls. Run away from the circles on the ground!', None)),
 ('robots', 'nest',
  ('George nu vrea să ne lase în cuib!', None, "George won't let us into the nest!", None),
  ('Când obosește, sărim pe el. Hai, Boon!', None, 'When he gets tired, we jump on him. Come on, Boon!', None)),
 ('snails', 'mid',
  ('Uite-l! George a sărit peste râu, chiar lângă noi!', None, 'Look! George jumped over the river, right next to us!', None),
  ('Nu stăm în urmele lipicioase, acolo ne prinde!', None, "We don't stand in the sticky trails, he catches us there!", None)),
 ('snails', 'nest',
  ('Killer, George a ajuns la cuib înaintea noastră!', None, 'Killer, George got to the nest before us!', None),
  ('Nu-i nimic. Îl obosim și apoi îl lovim din două părți!', None, 'No problem. We tire him out, then hit him from both sides!', None)),
 ('ridge', 'mid',
  ('Pe culme vine George, cu vântul în spate!', None, 'Here comes George over the ridge, with the wind behind him!', None),
  ('Vântul ne împinge. Ne ținem bine și ne ferim de ce aruncă!', None, 'The wind pushes us. We hold on tight and dodge what he throws!', None)),
 ('ridge', 'nest',
  ('George a urcat până la cuib! Hai după el!', None, 'George climbed up to the nest! After him!', None),
  ('Atenție și la păsări, nu doar la George! Stăm aproape!', None, 'Watch out for the birds too, not just George! We stay close!', None)),
 ('vines', 'mid',
  ('Șșt, se mișcă lianele... E George!', None, "Shh, the vines are moving... It's George!", None),
  ('L-am văzut! Fugim în zigzag, ca să nu ne nimerească!', None, "I see him! We run in zigzags, so he can't hit us!", None)),
 ('vines', 'nest',
  ('George stă în fața cuibului, ca un paznic!', None, 'George stands in front of the nest, like a guard!', None),
  ('Îl învingem și la sfârșit intrăm amândoi în cuib!', None, 'We beat him, and at the end we both go into the nest!', None)),
 ('road', 'mid',
  ('Pe drumul cu torțe vine George! Hai, Killer!', None, 'George is coming down the torch road! Come on, Killer!', None),
  ('Când ne ferim de el, avem grijă la gropi!', None, 'When we dodge him, we watch out for the pits!', None)),
 ('road', 'nest',
  ('E ultima luptă până la arena lui George!', None, "It's the last fight before George's arena!", None),
  ('Atunci luptăm din toate puterile. Împreună suntem cei mai tari!', None, "Then we fight with all our might. Together we're the strongest!", None)),
 ('canyon', 'mid',
  ('George a coborât în canion, cu steluțele noastre!', None, 'George came down into the canyon with our little stars!', None),
  ('Folosim puterile noi! Eu apăs □, tu arunci oasele-bumerang!', 'Folosim puterile noi! Eu apăs pătratul, tu arunci oasele-bumerang!',
   "Let's use our new powers! I press □, you throw the boomerang bones!", "Let's use our new powers! I press the square, you throw the boomerang bones!")),
 ('canyon', 'nest',
  ('Iar George! Stă lângă cuib, după prăpastie.', None, "George again! He's by the nest, past the chasm.", None),
  ('Nu stăm pe marginea prăpastiei. Ne ferim și lovim!', None, 'We keep away from the edge of the chasm. Dodge and hit!', None)),
 ('works', 'mid',
  ('Killer, George a ieșit din fabrica de monștri!', None, 'Killer, George came out of the monster factory!', None),
  ('Și vin și monștrii lui. Întâi monștrii, apoi George!', None, 'And his monsters are coming too. First the monsters, then George!', None)),
 ('works', 'nest',
  ('George apără cuibul fabricii!', None, 'George is guarding the factory nest!', None),
  ('Ferește-te de benzi, să nu ne ducă la el! Hai, că putem!', None, "Keep off the belts, so they don't carry us to him! Come on, we can do it!", None)),
 ('lake', 'mid',
  ('George a venit pe malul lacului!', None, 'George came to the lake shore!', None),
  ('Rămânem pe mal până îl învingem. Pluta mai așteaptă!', None, 'We stay on the shore until we beat him. The raft can wait!', None)),
 ('lake', 'nest',
  ('Ultimul mal, și George ne așteaptă!', None, 'The last shore, and George is waiting for us!', None),
  ('Dacă unul cade, celălalt apasă repede ○. Hai!', 'Dacă unul cade, celălalt apasă repede cercul. Hai!',
   'If one of us falls, the other quickly presses ○. Come on!', 'If one of us falls, the other quickly presses the circle. Come on!')),
 ('cave', 'mid',
  ('În întuneric se aude ceva... A venit George!', None, "Something's moving in the dark... George is here!", None),
  ('Stăm în lumina ciupercilor și îl lovim când obosește!', None, 'We stay in the mushroom light and hit him when he gets tired!', None)),
 ('cave', 'nest',
  ('George a ajuns lângă Cristalul-Soare!', None, 'George is next to the Sun Crystal!', None),
  ('Nu-l lăsăm să ne ia lumina. Ultima lovitură e a noastră!', None, "We won't let him take our light. The last hit is ours!", None)),
]

def lines(lang, who, kind):
    """[(level key, spoken text)] of one hero ('b' / 'k') in one language, for the 'mid' or the 'nest' fights, in order."""
    out = []
    for key, k, B, K in GEORGE:
        if k != kind: continue
        ro, ros, en, ens = B if who == 'b' else K
        out.append((key, (ros or ro) if lang == 'ro' else (ens or en)))
    return out

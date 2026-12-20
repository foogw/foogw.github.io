// The pets of the Zaishen Menagerie, in the order shown: an account's "pets" (common.js) are their ids, ours, frozen
// (1 to 37: the common ones by name, then the prestige ones by name). A pet is common or prestige, of a land (Tyria,
// Cantha, Elona, or Exotic): the Menagerie's own categories, which set what Helena asks to unlock it, in
// Balthazar faction (faction). Its areas are the explorable areas it is charmed in
// (game/ground.js ids; the Underworld's parts: the Underworld); a prestige pet's how is what it takes there, or in
// place of that (a common one: charmed in the wild and brought to Emryd the Tamer).
// The facts are the Guild Wars Wiki's.
const PETS = {
 "pets": [
  {"id": 1, "name": "Albino Rat", "prestige": false, "land": "Tyria", "areas": [584, 612, 615, 576, 573, 577, 604, 485], "faction": 1000},
  {"id": 2, "name": "Black Bear", "prestige": false, "land": "Tyria", "areas": [162, 161, 90, 96, 95, 93, 98, 26], "faction": 1000},
  {"id": 3, "name": "Black Wolf", "prestige": false, "land": "Tyria", "areas": [513, 553, 649, 651], "faction": 1000},
  {"id": 6, "name": "Dune Lizard", "prestige": false, "land": "Tyria", "areas": [110, 113, 114, 112, 108, 111], "faction": 1000},
  {"id": 9, "name": "Iguana", "prestige": false, "land": "Tyria", "areas": [485, 501, 569], "faction": 1000},
  {"id": 14, "name": "Lynx", "prestige": false, "land": "Tyria", "areas": [58, 63, 17, 61, 62], "faction": 1000},
  {"id": 15, "name": "Melandru's Stalker", "prestige": false, "land": "Tyria", "areas": [162, 33], "faction": 1000},
  {"id": 16, "name": "Moa Bird", "prestige": false, "land": "Tyria", "areas": [146, 160, 13, 107, 33, 104, 101, 566], "faction": 1000},
  {"id": 17, "name": "Mountain Eagle", "prestige": false, "land": "Tyria", "areas": [499, 513, 553], "faction": 1000},
  {"id": 18, "name": "Polar Bear", "prestige": false, "land": "Tyria", "areas": [482, 513, 499, 546, 548], "faction": 1000},
  {"id": 19, "name": "Raven", "prestige": false, "land": "Tyria", "areas": [651], "faction": 1000},
  {"id": 22, "name": "Warthog", "prestige": false, "land": "Tyria", "areas": [146, 147, 44, 45, 41, 43, 46, 48, 481, 484, 430, 649], "faction": 1000},
  {"id": 23, "name": "White Crab", "prestige": false, "land": "Tyria", "areas": [635, 630, 617, 485], "faction": 1000},
  {"id": 25, "name": "White Wolf", "prestige": false, "land": "Tyria", "areas": [513, 553], "faction": 1000},
  {"id": 26, "name": "Wolf", "prestige": false, "land": "Tyria", "areas": [146, 162, 161, 89, 88, 99, 90, 93], "faction": 1000},
  {"id": 4, "name": "Crane", "prestige": false, "land": "Cantha", "areas": [246, 245, 237, 265, 211, 244], "faction": 1000},
  {"id": 13, "name": "Lurker", "prestige": false, "land": "Cantha", "areas": [211, 197], "faction": 1000},
  {"id": 20, "name": "Reef Lurker", "prestige": false, "land": "Cantha", "areas": [198, 247, 199, 200, 144, 202, 203, 227], "faction": 1000},
  {"id": 21, "name": "Tiger", "prestige": false, "land": "Cantha", "areas": [245, 237, 196, 236, 235, 238, 211, 198, 199, 200], "faction": 1000},
  {"id": 24, "name": "White Tiger", "prestige": false, "land": "Cantha", "areas": [244, 195, 210, 201, 205, 209, 128], "faction": 1000},
  {"id": 5, "name": "Crocodile", "prestige": false, "land": "Elona", "areas": [484], "faction": 1000},
  {"id": 7, "name": "Flamingo", "prestige": false, "land": "Elona", "areas": [456, 486, 488, 430, 483], "faction": 1000},
  {"id": 8, "name": "Hyena", "prestige": false, "land": "Elona", "areas": [448, 443, 446, 439], "faction": 1000},
  {"id": 10, "name": "Jahai Rat", "prestige": false, "land": "Elona", "areas": [394, 413, 419, 406], "faction": 1000},
  {"id": 11, "name": "Lion", "prestige": false, "land": "Elona", "areas": [375, 369, 399, 395, 402, 397, 404, 392], "faction": 1000},
  {"id": 12, "name": "Lioness", "prestige": false, "land": "Elona", "areas": [375, 369, 399, 395, 402, 397, 404, 392], "faction": 1000},
  {"id": 30, "name": "Jingle Bear", "prestige": true, "land": "Tyria", "areas": [499], "how": "In Gwen's garden, once Snowball Dominance (Wintersday) is done.", "faction": 20000},
  {"id": 35, "name": "Rainbow Phoenix", "prestige": true, "land": "Tyria", "areas": [646], "how": "Enter alone, with four tapestries hung, A Time for Heroes done and People Know Me (10 maxed titles).", "faction": 80000},
  {"id": 37, "name": "White Moa", "prestige": true, "land": "Tyria", "areas": [513, 546, 553], "how": "Its flock spawns rarely: rezone until it does.", "faction": 10000},
  {"id": 27, "name": "Black Moa", "prestige": true, "land": "Cantha", "areas": [210], "how": "South-west of the Aspenwood Gate, once a party member has done The Beak of Darkness.", "faction": 30000},
  {"id": 33, "name": "Phoenix", "prestige": true, "land": "Cantha", "areas": [351], "how": "Reached only after the last Factions mission.", "faction": 30000},
  {"id": 28, "name": "Black Widow", "prestige": true, "land": "Exotic", "areas": [72], "how": "One spawns, level 20, as each of the Underworld's quests is done (three after The Nightman Cometh).", "faction": 50000},
  {"id": 29, "name": "Hound of Balthazar", "prestige": true, "land": "Exotic", "areas": [], "how": "Ceira, Sworn to Fire unlocks it during the Anniversary Celebration.", "faction": 100000},
  {"id": 31, "name": "Moss Spider", "prestige": true, "land": "Exotic", "areas": [], "how": "Bring Emryd the Tamer a Moss Spider Egg, from a Gift of the Traveler.", "faction": 50000},
  {"id": 32, "name": "Panda", "prestige": true, "land": "Exotic", "areas": [], "how": "Show Emryd the Tamer an Imperial Panda License.", "faction": 80000},
  {"id": 34, "name": "Racing Beetle", "prestige": true, "land": "Exotic", "areas": [], "how": "Kenichi unlocks it for 100 Racing Medals, from Rollerbeetle Racing.", "faction": 10000},
  {"id": 36, "name": "White Jingle Moa", "prestige": true, "land": "Exotic", "areas": [499], "how": "In Gwen's garden, once Snowball Dominance (Wintersday) is done.", "faction": 20000}
 ]
};

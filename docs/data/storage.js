// A character's containers, as a growth chart (grow.js): the storage guide's, and My Characters' Storage tab's.
// Its rows, in order: backpack, belt pouch, bag, second bag, equipment pack: the five of a character's "storage"
// (common.js), a kind's "kind" here being its type there (pouch 1; bag 1 Bag, 2 Charr Bag, 3 Zehtuka's Pack; pack 1 Small
// to 4 Heavy), type 0 the empty slot.
const STORAGE_CHART = {
 "head": [
  "Container",
  "Slots, and what each upgrade brings them to",
  "Slots at most"
 ],
 "rows": [
  {
   "icon": "img/items/backpack.png",
   "name": "Backpack",
   "cost": "Comes with the character",
   "start": "20",
   "end": "20"
  },
  {
   "variants": [
    {
     "icon": "img/items/belt-pouch.png",
     "name": "Belt Pouch",
     "cost": [
      [
       "g",
       "100"
      ]
     ],
     "start": "5",
     "steps": [
      {
       "icon": "img/items/rune-of-belt-holding.png",
       "with": "Rune of Belt Holding",
       "cost": [
        [
         "z",
         "10"
        ]
       ],
       "n": "10"
      }
     ],
     "end": "10",
     "lead": 1,
     "kind": 1
    },
    {
     "none": true,
     "icon": "img/items/belt-pouch.png",
     "name": "No belt pouch",
     "start": "0",
     "end": "0"
    }
   ]
  },
  {
   "variants": [
    {
     "icon": "img/items/bag.png",
     "name": "Bag",
     "cost": [
      [
       "g",
       "100"
      ]
     ],
     "start": "5",
     "steps": [
      {
       "icon": "img/items/rune-of-holding.png",
       "with": "Rune of Holding",
       "cost": [
        [
         "g",
         "500"
        ]
       ],
       "n": "10"
      },
      {
       "icon": "img/items/superior-rune-of-holding.png",
       "with": "Superior Rune of Holding",
       "cost": [
        [
         "z",
         "10"
        ]
       ],
       "n": "15"
      }
     ],
     "end": "15",
     "kind": 1
    },
    {
     "icon": "img/items/charr-bag.png",
     "name": "Charr Bag",
     "cost": "Found in pre-Searing",
     "start": "10",
     "lead": 1,
     "steps": [
      {
       "icon": "img/items/superior-rune-of-holding.png",
       "with": "Superior Rune of Holding",
       "cost": [
        [
         "z",
         "10"
        ]
       ],
       "n": "15"
      }
     ],
     "end": "15",
     "kind": 2
    },
    {
     "icon": "img/items/zehtukas-pack.png",
     "name": "Zehtuka's Pack",
     "cost": "Found in the Desolation",
     "start": "10",
     "lead": 1,
     "steps": [
      {
       "icon": "img/items/superior-rune-of-holding.png",
       "with": "Superior Rune of Holding",
       "cost": [
        [
         "z",
         "10"
        ]
       ],
       "n": "15"
      }
     ],
     "end": "15",
     "kind": 3
    },
    {
     "none": true,
     "icon": "img/items/bag.png",
     "name": "No bag",
     "start": "0",
     "end": "0"
    }
   ]
  },
  {
   "variants": [
    {
     "icon": "img/items/bag.png",
     "name": "Second bag",
     "cost": [
      [
       "g",
       "100"
      ]
     ],
     "start": "5",
     "steps": [
      {
       "icon": "img/items/rune-of-holding.png",
       "with": "Rune of Holding",
       "cost": [
        [
         "g",
         "500"
        ]
       ],
       "n": "10"
      },
      {
       "icon": "img/items/superior-rune-of-holding.png",
       "with": "Superior Rune of Holding",
       "cost": [
        [
         "z",
         "10"
        ]
       ],
       "n": "15"
      }
     ],
     "end": "15",
     "kind": 1
    },
    {
     "icon": "img/items/charr-bag.png",
     "name": "Charr Bag",
     "cost": "Found in pre-Searing",
     "start": "10",
     "lead": 1,
     "steps": [
      {
       "icon": "img/items/superior-rune-of-holding.png",
       "with": "Superior Rune of Holding",
       "cost": [
        [
         "z",
         "10"
        ]
       ],
       "n": "15"
      }
     ],
     "end": "15",
     "kind": 2
    },
    {
     "icon": "img/items/zehtukas-pack.png",
     "name": "Zehtuka's Pack",
     "cost": "Found in the Desolation",
     "start": "10",
     "lead": 1,
     "steps": [
      {
       "icon": "img/items/superior-rune-of-holding.png",
       "with": "Superior Rune of Holding",
       "cost": [
        [
         "z",
         "10"
        ]
       ],
       "n": "15"
      }
     ],
     "end": "15",
     "kind": 3
    },
    {
     "none": true,
     "icon": "img/items/bag.png",
     "name": "No second bag",
     "start": "0",
     "end": "0"
    }
   ]
  },
  {
   "variants": [
    {
     "kind": 4,
     "plus": true,
     "icon": "img/items/heavy-equipment-pack.png",
     "name": "Heavy Equipment Pack",
     "cost": [
      [
       "z",
       "15"
      ]
     ],
     "start": "20",
     "end": "20"
    },
    {
     "none": true,
     "plus": true,
     "icon": "img/items/small-equipment-pack.png",
     "name": "No equipment pack",
     "start": "0",
     "end": "0"
    },
    {
     "kind": 1,
     "plus": true,
     "icon": "img/items/small-equipment-pack.png",
     "name": "Small Equipment Pack",
     "cost": [
      [
       "g",
       "2,500"
      ]
     ],
     "start": "5",
     "end": "5"
    },
    {
     "kind": 2,
     "plus": true,
     "icon": "img/items/light-equipment-pack.png",
     "name": "Light Equipment Pack",
     "cost": [
      [
       "z",
       "1"
      ]
     ],
     "start": "10",
     "end": "10"
    },
    {
     "kind": 3,
     "plus": true,
     "icon": "img/items/large-equipment-pack.png",
     "name": "Large Equipment Pack",
     "cost": [
      [
       "z",
       "5"
      ]
     ],
     "start": "15",
     "end": "15"
    }
   ]
  }
 ],
 "sum": {
  "name": "All five",
  "note": [
   [
    "z",
    "45"
   ]
  ],
  "n": "60",
  "plus": "20",
  "unit": "inventory",
  "plusUnit": "{why:equipment|Slots in an equipment pack. They hold only weapons, armor and costumes, and none customized for another character.}",
  "at": 2
 },
 "prices": false
};
// the same for a character in pre-Searing, where only these are to be had: a collector's belt pouch, Charr Bags, the
// Small Equipment Pack; no runes
const STORAGE_CHART_PRE = {
 "head": [
  "Container",
  "Slots, and what each upgrade brings them to",
  "Slots at most"
 ],
 "rows": [
  {
   "icon": "img/items/backpack.png",
   "name": "Backpack",
   "cost": "Comes with the character",
   "start": "20",
   "end": "20"
  },
  {
   "variants": [
    {
     "icon": "img/items/belt-pouch.png",
     "name": "Belt Pouch",
     "cost": "From a collector",
     "start": "5",
     "end": "5",
     "kind": 1
    },
    {
     "none": true,
     "icon": "img/items/belt-pouch.png",
     "name": "No belt pouch",
     "start": "0",
     "end": "0"
    }
   ]
  },
  {
   "variants": [
    {
     "kind": 2,
     "icon": "img/items/charr-bag.png",
     "name": "Charr Bag",
     "cost": "From Charr bosses",
     "start": "10",
     "end": "10"
    },
    {
     "none": true,
     "icon": "img/items/charr-bag.png",
     "name": "No bag",
     "start": "0",
     "end": "0"
    }
   ]
  },
  {
   "variants": [
    {
     "kind": 2,
     "icon": "img/items/charr-bag.png",
     "name": "Charr Bag",
     "cost": "From Charr bosses",
     "start": "10",
     "end": "10"
    },
    {
     "none": true,
     "icon": "img/items/charr-bag.png",
     "name": "No second bag",
     "start": "0",
     "end": "0"
    }
   ]
  },
  {
   "variants": [
    {
     "kind": 1,
     "plus": true,
     "icon": "img/items/small-equipment-pack.png",
     "name": "Small Equipment Pack",
     "cost": "50 Red Iris Flowers",
     "start": "5",
     "end": "5"
    },
    {
     "none": true,
     "plus": true,
     "icon": "img/items/small-equipment-pack.png",
     "name": "No equipment pack",
     "start": "0",
     "end": "0"
    }
   ]
  }
 ],
 "sum": {
  "name": "All five",
  "note": "",
  "n": "45",
  "unit": "inventory",
  "plus": "5",
  "plusUnit": "{why:equipment|Slots in an equipment pack. They hold only weapons, armor and costumes, and none customized for another character.}"
 },
 "prices": false
};

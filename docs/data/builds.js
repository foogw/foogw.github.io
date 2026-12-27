const GW_BUILDS = {
  "builds_": "Curated builds, written by hand. id: the build's short name, its address (builds?100b); a team's likewise (builds?meta). code: the bar's template code (professions, attributes and skills come from it). runes: rune bonuses by attribute id, as players write them (\"3+1\": a superior rune and headgear). mode: a hero's behaviour (Fight, Guard, Avoid). heroes: hero ids who suit it.",
  "builds": [
    {
      "id": "100b",
      "name": "Hundred Blades",
      "code": "OQkSEZKTmYXFGW9F7gTN8V0kA",
      "runes": {"20": "3+1", "17": "1"},
      "summary": "Sword Warrior hitting everything adjacent with Hundred Blades, Whirlwind Attack and Sun and Moon Slash, kept fed by \"For Great Justice!\" and Enraging Charge, with Flail and \"I Am Unstoppable!\".",
      "gear": {
        "runes": "Superior Vigor, Rune of Clarity, Rune of Vitae",
        "insignias": "Survivor or Sentinel's",
        "weapons": ["Zealous and vampiric swords of fortitude (15%^50)", "Strength shield of fortitude"]
      },
      "notes": "PvX's W/P full example: Enduring Harmony keeps the shouts up longer. Best next to a Mark of Pain or Dark Fury Necromancer.",
      "source": {
        "name": "PvXwiki: W/any Hundred Blades (Great)",
        "url": "https://gwpvx.fandom.com/wiki/Build:W/any_Hundred_Blades"
      }
    },
    {
      "id": "dragon",
      "name": "Dragon Slash",
      "code": "OQASEZKTLO7gniTNGW8VXFxg",
      "runes": {"20": "3+1", "17": "1"},
      "summary": "Steady sword damage: spam Dragon Slash on \"For Great Justice!\" adrenaline, knock down with Brawling Headbutt and protect the party with \"Save Yourselves!\".",
      "gear": {
        "insignias": "Sentinel's or Sentry's",
        "weapons": ["Vampiric or zealous sword of fortitude (15>50)", "Shield of fortitude"]
      },
      "source": {
        "name": "PvXwiki: W/any Dragon Slash (Good)",
        "url": "https://gwpvx.fandom.com/wiki/Build:W/any_Dragon_Slash"
      }
    },
    {
      "id": "tao",
      "name": "Together as One Daggers",
      "code": "OgcTYt72Zyhhh5ghmE3hHcsm2A",
      "runes": {"23": "3+1", "22": "1"},
      "summary": "Ranger with daggers and a pet: \"Together as One!\" gives the whole party extra damage and health regeneration while you run the Jagged Strike, Fox Fangs, Death Blossom chain.",
      "gear": {
        "runes": "Superior Vigor, Rune of Restoration, Rune of Clarity",
        "insignias": "Beastmaster's",
        "weapons": ["Zealous \"Strength and Honor\" daggers of defense", "Shield set and any flatbow or longbow"]
      },
      "notes": "Use a Dire Racing Beetle as the pet.",
      "source": {
        "name": "PvXwiki: R/A Together as One Daggers (Great)",
        "url": "https://gwpvx.fandom.com/wiki/Build:R/A_Together_as_One_Daggers"
      }
    },
    {
      "id": "expertise",
      "name": "Expert's Dexterity Bow",
      "code": "OgASc5MT8a5ivlghnSOGzkrl",
      "runes": {"25": "3+1", "23": "1"},
      "summary": "Fast bow damage: Expert's Dexterity attack speed with Volley, Sundering Attack and Penetrating Attack, boosted by Ebon Battle Standard of Honor and \"I Am the Strongest!\".",
      "gear": {
        "runes": "Superior Vigor, Rune of Clarity, Rune of Vitae",
        "insignias": "Sentry's",
        "weapons": ["Zealous and vampiric shortbows of the necromancer with \"Strength and Honor!\""]
      },
      "source": {
        "name": "PvXwiki: R/any Expert's Dexterity Bow (Great)",
        "url": "https://gwpvx.fandom.com/wiki/Build:R/any_Expert%27s_Dexterity_Bow"
      }
    },
    {
      "id": "prot",
      "name": "Aura of Faith Prot",
      "code": "OwAS8YIPEEt4MZlcXbJbabC",
      "runes": {"15": "2+1", "16": "1"},
      "summary": "Protection Monk that catches spikes with Aura of Faith, Shielding Hands, Shield of Absorption and Spirit Bond, removes hexes and conditions, and saves allies with Reversal of Fortune.",
      "gear": {
        "runes": "Superior Vigor, 2 Runes of Vitae",
        "insignias": "Blessed",
        "weapons": ["40/20/20 Protection Prayers staff", "High energy set", "Shield set"]
      },
      "source": {
        "name": "PvXwiki: Mo/any PvE Aura of Faith Prot (Great)",
        "url": "https://gwpvx.fandom.com/wiki/Build:Mo/any_PvE_Aura_of_Faith_Prot"
      }
    },
    {
      "id": "ua",
      "name": "Unyielding Aura Healer",
      "code": "OwAS0YITMEbENg5gfPXEdRvg",
      "runes": {"16": "1+1", "13": "1"},
      "summary": "Healing Monk with Dwayna's Kiss, Patient Spirit and Divine Healing, Seed of Life and Heaven's Delight for party healing, and Unyielding Aura to raise allies with no death penalty.",
      "gear": {
        "runes": "Superior Vigor",
        "insignias": "Survivor",
        "weapons": ["Standard monk weapon sets, a 20/20 set for faster casting", "A Divine Favor headpiece"]
      },
      "source": {
        "name": "PvXwiki: Mo/any Unyielding Aura Healer (Good)",
        "url": "https://gwpvx.fandom.com/wiki/Build:Mo/any_Unyielding_Aura_Healer"
      }
    },
    {
      "id": "echoss",
      "name": "Echo Spiteful Spirit",
      "code": "OAVCY8x0SQewNodglgcZMZVF",
      "runes": {"7": "3+1", "6": "1"},
      "summary": "Arcane Echo copies Spiteful Spirit so two balls of foes take armor-ignoring damage every time they attack or use a skill; Necrosis and Mark of Pain finish them off.",
      "gear": {
        "runes": "Rune of Vitae",
        "insignias": "Survivor or Radiant",
        "weapons": ["40/40 Curses set", "High energy set"]
      },
      "notes": "PvXwiki archived this build in 2012 as outdated; it was rated Great before that.",
      "source": {
        "name": "PvXwiki: N/Me SS Nuker (archived, was Great)",
        "url": "https://gwpvx.fandom.com/wiki/Archive:N/Me_SS_Nuker"
      }
    },
    {
      "id": "playeresurge",
      "name": "ESurge",
      "code": "OQBDAqwDSLBnATPmO5A4U5Uwl",
      "runes": {"2": "3+1", "0": "1", "3": "1"},
      "summary": "Energy Surge doubled by Arcane Echo for big area damage, with Mistrust, Unnatural Signet, Cry of Frustration and Spiritual Pain; Drain Delusions and Air of Superiority keep it running.",
      "gear": {
        "insignias": "Prodigy's, Radiant or Survivor",
        "weapons": ["40/40 Domination set", "40/40 Inspiration set", "High energy Inspiration set"]
      },
      "source": {
        "name": "PvXwiki: Me/any PvE Energy Surge (Great)",
        "url": "https://gwpvx.fandom.com/wiki/Build:Me/any_PvE_Energy_Surge"
      }
    },
    {
      "id": "panic",
      "name": "Panic",
      "code": "OQZCAswEyANw0jNopzuYOAcJ",
      "runes": {"2": "3+1", "0": "1"},
      "summary": "Panic interrupts and damages whole groups of casters; Mistrust, Cry of Pain, Unnatural Signet and Cry of Frustration add damage, Glyph of Lesser Energy pays for it.",
      "gear": {
        "runes": "Superior Vigor, 2 Runes of Vitae",
        "insignias": "Prodigy's",
        "weapons": [
          "\"Aptitude not Attitude\" Domination wand of the necromancer with a 20/20 focus, or a 40/40 Domination set",
          "High energy set"
        ]
      },
      "source": {
        "name": "PvXwiki: Me/E PvE Panic (Good)",
        "url": "https://gwpvx.fandom.com/wiki/Build:Me/E_PvE_Panic"
      }
    },
    {
      "id": "ap",
      "name": "Assassin's Promise",
      "code": "OgdTwGPjYaX0mcBKm0b4bAZIcA",
      "runes": {"12": "1"},
      "summary": "Elementalist leaning on PvE-only skills: Ebon Vanguard Assassin Support, \"You Move Like a Dwarf!\" and \"Finish Him!\" kill the called target, and Assassin's Promise recharges everything and refunds energy when it dies.",
      "gear": {
        "runes": "Best Vigor rune you can afford, Runes of Vitae",
        "insignias": "Blessed",
        "weapons": ["Adept Air Magic staff of fortitude with \"Aptitude not Attitude\""]
      },
      "notes": "PvX's Air Magic variant (Lightning Strike, Chain Lightning, Air Attunement); its page also gives Earth and Fire versions.",
      "source": {
        "name": "PvXwiki: E/A Assassin's Promise (Great)",
        "url": "https://gwpvx.fandom.com/wiki/Build:E/A_Assassin%27s_Promise"
      }
    },
    {
      "id": "invoke",
      "name": "Invoke Lightning",
      "code": "OgBCgMzEOIg2CoSj3wuY4gLI",
      "insignia": "Survivor or Radiant",
      "runes": {"8": "3+1", "12": "1"},
      "summary": "Air Elementalist that cracks armor with Shell Shock and hits hard with Invoke Lightning, Arc Lightning and Lightning Strike, doubling a hit with Intensity.",
      "gear": {
        "runes": "Superior Vigor",
        "weapons": ["High energy Air Magic set", "Spear of defense with a Command shield of fortitude"]
      },
      "source": {
        "name": "PvXwiki: E/any PvE Invoke Lightning (Good)",
        "url": "https://gwpvx.fandom.com/wiki/Build:E/any_PvE_Invoke_Lightning"
      }
    },
    {
      "id": "daggers",
      "name": "Dagger Spammer",
      "code": "OwBi0xjM5wwwcwQT+Wi7o/EnB",
      "runes": {"29": "3+1", "35": "1"},
      "summary": "Assassin spamming the Jagged Strike, Fox Fangs, Death Blossom chain, with Way of the Assassin and Critical Eye turning critical hits into energy.",
      "gear": {
        "runes": "Superior Vigor, 2 Runes of Vitae or Attunement",
        "insignias": "Nightstalker's or Sentry's",
        "weapons": ["Zealous daggers of fortitude with \"Dance with Death\""]
      },
      "source": {
        "name": "PvXwiki: A/any Dagger Spammer (Great)",
        "url": "https://gwpvx.fandom.com/wiki/Build:A/any_Dagger_Spammer"
      }
    },
    {
      "id": "sos",
      "name": "Spirit Spammer",
      "code": "OACiIykMdNVO5DWNRDyMhxIXC",
      "insignia": "Shaman's",
      "runes": {"34": "3+1", "36": "1"},
      "summary": "Signet of Spirits Ritualist: Signet of Spirits, Bloodsong, Vampirism and Painful Bond spirits deal steady damage, Summon Spirits keeps them with the fight and Spirit Siphon pays for it.",
      "gear": {
        "runes": "Superior Vigor",
        "weapons": [
          "Adept Channeling staff of mastery with \"Aptitude not Attitude\"",
          "Spear of defense or fortitude with a shield of fortitude"
        ]
      },
      "source": {
        "name": "PvXwiki: Rt/any Spirit Spammer (Great)",
        "url": "https://gwpvx.fandom.com/wiki/Build:Rt/any_Spirit_Spammer"
      }
    },
    {
      "id": "hr",
      "name": "Heroic Refrain Daggers",
      "code": "OQej0xmDKTAh9YWYOMMMHMn1nYA",
      "runes": {"40": "3+1"},
      "summary": "Heroic Refrain gives you +3 to all attributes, kept up by your own shouts; you fight with the Jagged Strike, Fox Fangs, Death Blossom chain and support the party with \"There's Nothing to Fear!\", \"They're on Fire!\" and \"Go for the Eyes!\".",
      "gear": {
        "runes": "Superior Vigor, Rune of Clarity, 2 Runes of Vitae",
        "insignias": "Centurion's",
        "weapons": [
          "Zealous \"Strength and Honour\" daggers of defense or fortitude",
          "Insightful \"Hale and Hearty\" staff of defense",
          "Furious spear of defense with an \"I Can See Clearly Now\" shield of fortitude"
        ]
      },
      "source": {
        "name": "PvXwiki: P/A Heroic Refrain Daggers (Great)",
        "url": "https://gwpvx.fandom.com/wiki/Build:P/A_Heroic_Refrain_Daggers"
      }
    },
    {
      "id": "imbagon",
      "name": "Imbagon",
      "code": "OQGjUimKKTBZWYxgAh5iXFpbYF",
      "runes": {"37": "1", "38": "1", "40": "1+1"},
      "summary": "The party's defence: \"Save Yourselves!\" and \"There's Nothing to Fear!\" on near permanent recharge through Focused Anger, plus Ebon Battle Standard of Honor and \"For Great Justice!\".",
      "gear": {
        "insignias": "Centurion's or Survivor",
        "weapons": [
          "Furious spear of fortitude or defense",
          "Command shield of fortitude",
          "High energy set if death penalty drains your energy"
        ]
      },
      "notes": "This code uses the Kurzick \"Save Yourselves!\"; PvX also gives a Luxon one.",
      "source": {"name": "PvXwiki: P/W Imbagon (Great)", "url": "https://gwpvx.fandom.com/wiki/Build:P/W_Imbagon"}
    },
    {
      "id": "vos",
      "name": "Vow of Strength",
      "code": "OgCjkirMrSmXfb5iaXNX0lib0k",
      "insignia": "Windwalker",
      "runes": {"43": "3+1", "44": "2", "41": "1"},
      "summary": "Scythe Dervish hitting many foes at once with Vow of Strength's extra damage, Staggering Force and Eremite's Attack, with Sand Shards and Ebon Battle Standard of Honor.",
      "gear": {
        "runes": "Superior Vigor, Rune of Clarity, Restoration, Vitae or Attunement",
        "weapons": [
          "Zealous and vampiric scythes of enchanting with \"Guided by Fate\"",
          "Swift staff of enchanting with \"Don't Think Twice\"",
          "Shield set"
        ]
      },
      "source": {
        "name": "PvXwiki: D/any Vow of Strength (Great)",
        "url": "https://gwpvx.fandom.com/wiki/Build:D/any_Vow_of_Strength"
      }
    },
    {
      "id": "sws",
      "name": "\"Save Yourselves!\" Hammer",
      "code": "OQASE55QxghFJOCFGFi1vl0k",
      "runes": {"17": "3+1", "19": "1"},
      "summary": "Hammer Warrior on Seven Weapons Stance adrenaline: Crude Swing, Auspicious Blow, Power Attack and Protector's Strike, and \"Save Yourselves!\" to give the whole party +100 armor.",
      "gear": {
        "runes": "Superior Vigor, Rune of Restoration, Rune of Clarity",
        "insignias": "Sentinel's, Blessed or Sentry's",
        "weapons": ["Vampiric or zealous hammer of defense with \"Strength and Honor\"", "Shield set, a bow to pull"]
      },
      "notes": "PvX has no warrior build named after \"Save Yourselves!\"; this is its Seven Weapons Stance page with \"Save Yourselves!\" (Kurzick) in the free slot, as the page suggests.",
      "source": {
        "name": "PvXwiki: W/any Seven Weapons Stance (Great)",
        "url": "https://gwpvx.fandom.com/wiki/Build:W/any_Seven_Weapons_Stance"
      }
    },
    {
      "id": "barrage",
      "name": "Splinter Barrage",
      "code": "OgEScxMTLGxgaFVgPG5iXFvl",
      "runes": {"25": "1+1", "23": "1"},
      "summary": "Barrage hits up to seven foes per shot, so a Ritualist's Splinter Weapon spreads its damage over the whole group; the fast adrenaline also feeds \"Save Yourselves!\".",
      "gear": {
        "insignias": "Survivor, or Beastmaster's with a pet",
        "weapons": ["Vampiric or zealous flatbow, with Favorable Winds in the party"]
      },
      "notes": "Ask a hero Ritualist to keep Splinter Weapon on you.",
      "source": {"name": "PvXwiki: R/W Barrage (Good)", "url": "https://gwpvx.fandom.com/wiki/Build:R/W_Barrage"}
    },
    {
      "id": "wrun",
      "name": "Shadow Form Runner (running)",
      "code": "OQcTEnK/ZamkSUnBVkmE3hC6AC",
      "runes": {"21": "1+1"},
      "summary": "Running build: Soldier's Speed and \"I Am the Strongest!\" for speed, Shadow Form against spell snares, \"Don't Trip!\" and \"I Am Unstoppable!\" against knockdowns.",
      "gear": {
        "runes": "Attunement",
        "insignias": "Radiant",
        "weapons": [
          "+10 energy staff with 20% halved spell recharge",
          "Spear and shield of -2 damage / +45 health in stance, for when health runs low"
        ]
      },
      "source": {
        "name": "PvXwiki: W/A Shadow Form Runner (Great)",
        "url": "https://gwpvx.fandom.com/wiki/Build:W/A_Shadow_Form_Runner"
      }
    },
    {
      "id": "drun",
      "name": "Outpost Runner (running)",
      "code": "Ogej4NfMLTIQ0k6MHYjb3l4OUQ",
      "runes": {"44": "1+1"},
      "summary": "Running build to reach outposts: Pious Haste after Zealous Renewal for speed, Shadow Form against spells, Dwarven Stability and \"I Am Unstoppable!\" against knockdowns, and shadow steps to cover ground.",
      "gear": {
        "runes": "Attunement or Vitae",
        "insignias": "Radiant, Survivor or Sentry's",
        "weapons": [
          "Martial weapon and shield of -2 damage / +45 health while enchanted",
          "+10 energy staff with 20% halved spell recharge"
        ]
      },
      "source": {
        "name": "PvXwiki: D/A Outpost Runner (Great)",
        "url": "https://gwpvx.fandom.com/wiki/Build:D/A_Outpost_Runner"
      }
    },
    {
      "id": "arun",
      "name": "Shadow Form Runner (running)",
      "code": "OwJSg5PTTQ/a6M0k3lIQ4O8I",
      "runes": {"31": "3+1"},
      "summary": "Running build: chain Dash and Natural Stride, Shadow Form against spells, Dwarven Stability and \"I Am Unstoppable!\" against knockdowns, and Death's Charge with Heart of Shadow to jump ahead; Deadly Paradox keeps Shadow Form up.",
      "gear": {
        "runes": "Attunement or Vitae",
        "insignias": "Radiant, Survivor, Sentry's or Blessed",
        "weapons": ["+10 energy staff with 20% halved spell recharge", "Spear and shield of -2 damage / +45 health"]
      },
      "source": {
        "name": "PvXwiki: A/R Shadow Form Runner (Great)",
        "url": "https://gwpvx.fandom.com/wiki/Build:A/R_Shadow_Form_Runner"
      }
    },
    {
      "id": "rrun",
      "name": "Escape Runner (running)",
      "code": "OgARcZK1A4gVimEn8X74AVE",
      "runes": {"23": "1+1"},
      "summary": "Running build: Escape, Dodge, Zojun's Haste and Natural Stride for speed and blocking, \"I Am Unstoppable!\" and \"Don't Trip!\" against knockdowns, Storm Chaser and Feel No Pain to stay alive.",
      "gear": {
        "insignias": "Sentry's or Survivor",
        "weapons": ["+5 energy weapon with +5 armor or +30 health", "Shield of +30 health and -2 damage in stance"]
      },
      "notes": "The secondary depends on where you run: Assassin is faster, Monk brings hex removal.",
      "source": {
        "name": "PvXwiki: R/any Escape Runner (Good)",
        "url": "https://gwpvx.fandom.com/wiki/Build:R/any_Escape_Runner"
      }
    },
    {
      "id": "hero-e-air",
      "name": "Air Magic (Thunderclap)",
      "mode": "Fight",
      "heroes": [8],
      "code": "OgljgwMpZO0iwB54b4N0h74aM",
      "runes": {"12": "1", "8": "3+1"},
      "summary": "High Air damage in a small area: Thunderclap, Chain Lightning and Lightning Strike, with 25% armor penetration; works best with cracked armor and Blood is Power support.",
      "gear": {
        "runes": "Superior Vigor, 2 Runes of Vitae",
        "insignias": "Blessed on every piece",
        "weapons": ["40/40 Air Magic set"]
      },
      "source": {
        "name": "PvXwiki: E/any Air Magic Hero (Great)",
        "url": "https://gwpvx.fandom.com/wiki/Build:E/any_Air_Magic_Hero"
      }
    },
    {
      "id": "hero-e-orders",
      "name": "Ether Renewal Orders",
      "mode": "Guard",
      "heroes": [26],
      "code": "OgRCQMzStQLGykM0dy++G",
      "runes": {"12": "3+1"},
      "summary": "Supports physical attackers with Order of Pain and Dark Fury, using Ether Renewal to pay for the health sacrifice and energy.",
      "gear": {
        "runes": "Vigor rune",
        "insignias": "Blessed",
        "weapons": ["+20% enchantment Blood Magic staff with two half-casting mods"]
      },
      "source": {
        "name": "PvXwiki: E/N Ether Renewal Orders Hero (Good)",
        "url": "https://gwpvx.fandom.com/wiki/Build:E/N_Ether_Renewal_Orders_Hero"
      }
    },
    {
      "id": "hero-e-fire",
      "name": "Elemental Attunement Fire",
      "mode": "Fight",
      "heroes": [10],
      "code": "OgBCoMjTvYW000Fj1dBpAXA",
      "runes": {"10": "3+1", "12": "1"},
      "summary": "Spams Fire Magic (Liquid Flame, Fireball, Incendiary Bonds) on the energy from Elemental Attunement and Rodgort's Invocation.",
      "gear": {
        "runes": "Superior Vigor, 2 Runes of Vitae",
        "insignias": "Blessed on every piece",
        "weapons": ["40/40 Fire Magic set"]
      },
      "source": {
        "name": "PvXwiki: E/any Elemental Attunement Fire Magic Hero (Good)",
        "url": "https://gwpvx.fandom.com/wiki/Build:E/any_Elemental_Attunement_Fire_Magic_Hero"
      }
    },
    {
      "id": "hero-r-bm",
      "name": "Beast Master",
      "mode": "Fight",
      "heroes": [19],
      "code": "OgMT4ULfRa3g3A3wLk3aegzg2A",
      "runes": {"22": "3+1", "23": "1"},
      "summary": "High single-target damage from the pet, with Strike as One and Feral Aggression, while Comfort Animal keeps it alive; wants Blood is Power support.",
      "gear": {
        "runes": "Superior Vigor, 2 Runes of Vitae",
        "insignias": "Beastmaster's on every piece",
        "weapons": ["Smiting Prayers wand and any shield, or a Smiting Prayers staff"]
      },
      "notes": "Pet: a Dire Racing Beetle.",
      "source": {
        "name": "PvXwiki: R/Mo Beast Master Hero (Good)",
        "url": "https://gwpvx.fandom.com/wiki/Build:R/Mo_Beast_Master_Hero"
      }
    },
    {
      "id": "hero-p-spear",
      "name": "Singer of flames",
      "mode": "Guard",
      "heroes": [11],
      "code": "OQWiUyo8MhXwt4e8Juo6ul3A",
      "runes": {"37": "3+1", "40": "1"},
      "summary": "Spear Paragon that adds damage and cuts incoming damage: Mighty Throw, Blazing Finale and \"They're on Fire!\", with Defensive Anthem, Aggressive Refrain and Mirror of Disenchantment.",
      "gear": {
        "runes": "Superior Vigor, 2 Runes of Attunement",
        "insignias": "Centurion's on every piece",
        "weapons": ["Vampiric spear"]
      },
      "source": {
        "name": "PvXwiki: Team - 7 Hero Hybrid Paraway, its Singer of flames (testing)",
        "url": "https://gwpvx.fandom.com/wiki/Build:Team_-_7_Hero_Hybrid_Paraway"
      }
    },
    {
      "id": "hero-p-motivation",
      "name": "Singer of life",
      "mode": "Guard",
      "heroes": [22],
      "code": "OQWjUinL6OrbOcMuFni9wvY5N",
      "runes": {"39": "3+1", "40": "1", "37": "1"},
      "summary": "Motivation Paragon healer: Song, Ballad, Aria and Finale of Restoration, with Signet of Synergy and Leader's Zeal for energy.",
      "gear": {
        "runes": "Superior Vigor, Rune of Attunement",
        "insignias": "Centurion's on every piece",
        "weapons": ["A physical (not zealous) spear"]
      },
      "notes": "It keeps Finale of Restoration up even out of fights, which can drain its energy; that's what Leader's Zeal is for.",
      "source": {
        "name": "PvXwiki: Team - 7 Hero Hybrid Paraway, its Singer of life (testing)",
        "url": "https://gwpvx.fandom.com/wiki/Build:Team_-_7_Hero_Hybrid_Paraway"
      }
    },
    {
      "id": "hero-mo-prot",
      "name": "Aura of Faith Prot",
      "mode": "Guard",
      "heroes": [3],
      "code": "OwAS8YIPEEt4MZlcXrJbaZC",
      "runes": {"15": "2+1", "16": "1"},
      "summary": "Protection monk: Aura of Faith, Spirit Bond, Shielding Hands and Shield of Absorption, with Dismiss Condition.",
      "gear": {
        "runes": "Superior Vigor, 2 Runes of Vitae",
        "insignias": "Blessed on every piece",
        "weapons": ["40/20/20 Protection Prayers staff"]
      },
      "source": {
        "name": "PvXwiki: Mo/any PvE Aura of Faith Prot (Great)",
        "url": "https://gwpvx.fandom.com/wiki/Build:Mo/any_PvE_Aura_of_Faith_Prot"
      }
    },
    {
      "id": "hero-mo-heal",
      "name": "Healing Burst",
      "mode": "Guard",
      "heroes": [7],
      "code": "OwUUMw2+SIOexNydrecXn+b6MA",
      "runes": {"13": "1+1", "15": "1", "16": "1"},
      "summary": "Hybrid healer: single-target and party healing with Healing Burst and Dwayna's Kiss, plus Shield of Absorption and Cure Hex.",
      "gear": {
        "runes": "Superior Vigor, Rune of Vitae",
        "insignias": "Blessed or Survivor on every piece",
        "weapons": ["40/20/20 or 40/40 Healing Prayers"]
      },
      "source": {
        "name": "PvXwiki: Mo/Me Healing Burst Hero (Good)",
        "url": "https://gwpvx.fandom.com/wiki/Build:Mo/Me_Healing_Burst_Hero"
      }
    },
    {
      "id": "hero-p-runner",
      "name": "Speed boost runner",
      "mode": "Avoid",
      "heroes": [17],
      "code": "OQCiYyozwj3x3Y6tP2EXjxx",
      "runes": {"38": "3+1", "40": "1"},
      "summary": "Speeds the party up with \"Incoming!\" and \"Fall Back!\" for running to a farm spot; the other slots are free for whatever the run needs.",
      "gear": {
        "runes": "Runes of Attunement",
        "insignias": "Radiant on every piece",
        "weapons": ["Any high-energy staff"]
      },
      "notes": "Flag the hero past groups you run through, and out of compass range once you arrive so it doesn't take a share of the loot.",
      "source": {
        "name": "PvXwiki: P/any Farming Speed Boost Hero (Great)",
        "url": "https://gwpvx.fandom.com/wiki/Build:P/any_Farming_Speed_Boost_Hero"
      }
    },
    {
      "id": "hero-me-illusion",
      "name": "Illusion Magic",
      "mode": "Fight",
      "heroes": [39],
      "code": "OQBDAawDSvAIg5ZkArAZAFgLf",
      "runes": {"1": "3+1", "0": "1", "3": "1"},
      "summary": "Shuts down attackers and eases caster shutdown with Ineptitude, Wandering Eye, Signet of Clumsiness and Arcane Conundrum, dealing armor-ignoring damage.",
      "gear": {
        "runes": "Superior Vigor, Rune of Vitae",
        "insignias": "Prodigy's on every piece",
        "weapons": ["40/40 Illusion Magic set"]
      },
      "source": {
        "name": "PvXwiki: Me/any Illusion Magic Hero (Great)",
        "url": "https://gwpvx.fandom.com/wiki/Build:Me/any_Illusion_Magic_Hero"
      }
    },
    {
      "id": "hero-n-ss",
      "name": "Spiteful Spirit Restoration",
      "mode": "Guard",
      "heroes": [4],
      "code": "OAhjYYHbIT5BICciSTUbMTVPXMA",
      "runes": {"7": "3+1", "6": "1"},
      "summary": "Punishes mobs that attack or cast with Spiteful Spirit and Shadow of Fear, and heals with Restoration: Rejuvenation, Mend Body and Soul, Recovery and Spirit Siphon.",
      "gear": {
        "runes": "Superior Vigor, 2 Runes of Vitae",
        "insignias": "Tormentor's on every piece",
        "weapons": ["Hale \"Aptitude Not Attitude\" Restoration Magic staff of enchanting"]
      },
      "notes": "Best when the party tanks a large mob and kills it quickly with area damage.",
      "source": {
        "name": "PvXwiki: Team - 7 Hero Deep, its Spiteful Spirit hero (testing)",
        "url": "https://gwpvx.fandom.com/wiki/Build:Team_-_7_Hero_Deep"
      }
    },
    {
      "id": "hero-w-devona",
      "name": "Pre-Searing Devona",
      "mode": "Guard",
      "heroes": [38],
      "code": "OQgiEyi8cNLnWTm5wUa2svYA",
      "insignia": "Survivor",
      "summary": "Warrior/Ritualist spirit spammer and healer: Signet of Spirits and Bloodsong, Spirit Siphon for energy, Protective Was Kaolai, Mend Body and Soul and Ghostmirror Light to heal, Flesh of My Flesh to resurrect."
    },
    {
      "id": "hero-a-daggers",
      "name": "Dagger Spammer",
      "mode": "Fight",
      "heroes": [20],
      "code": "OwBj0xfzIPOMG2Bz/h70fx5wM",
      "runes": {"29": "3+1", "35": "1"},
      "summary": "Assassin dagger chains (Jagged Strike, Fox Fangs, Death Blossom, Wild Strike, Malicious Strike) kept up by Critical Eye and Way of the Assassin, with Death's Charge to close in.",
      "gear": {
        "runes": "Vigor and Vitae runes",
        "insignias": "Nightstalker's on every piece",
        "weapons": ["Zealous daggers of defense or fortitude"]
      },
      "source": {
        "name": "PvXwiki: A/any Dagger Spammer Hero (Good)",
        "url": "https://gwpvx.fandom.com/wiki/Build:A/any_Dagger_Spammer_Hero"
      }
    },
    {
      "id": "hero-d-wounding",
      "name": "Wounding Strike",
      "mode": "Fight",
      "heroes": [9],
      "code": "Ogej8NpMLPA4nL3fcjdHvibcH",
      "runes": {"41": "3+1", "44": "1"},
      "summary": "Scythe Dervish that keeps foes bleeding and deep-wounded with Wounding Strike, Twin Moon Sweep and Radiant Scythe, under Balthazar's Rage and Heart of Fury.",
      "gear": {
        "runes": "Superior Vigor, 2 Runes of Vitae",
        "insignias": "Blessed on every piece",
        "weapons": ["Vampiric \"Strength and Honour\" scythe of defense"]
      },
      "source": {
        "name": "PvXwiki: D/A Wounding Strike Hero (Good)",
        "url": "https://gwpvx.fandom.com/wiki/Build:D/A_Wounding_Strike_Hero"
      }
    },
    {
      "id": "hero-d-vow",
      "name": "Vow of Strength",
      "mode": "Fight",
      "heroes": [23],
      "code": "OgCjkqrMLOfb2L0l7Lu72jbzL",
      "runes": {"43": "3+1", "44": "1", "41": "1"},
      "summary": "Scythe Dervish whose attacks hit everything adjacent under Vow of Strength, with Victorious Sweep, Radiant Scythe and Sand Shards, healing through Mystic Regeneration.",
      "gear": {
        "insignias": "Blessed, Windwalker or Survivor on every piece",
        "weapons": ["Zealous scythe of fortitude or enchanting"]
      },
      "notes": "Works best when you play a melee profession too, so it hits the same balled-up foes you do.",
      "source": {
        "name": "PvXwiki: D/any Vow of Strength Hero (Good)",
        "url": "https://gwpvx.fandom.com/wiki/Build:D/any_Vow_of_Strength_Hero"
      }
    },
    {
      "id": "hero-r-volley",
      "name": "Volley Pet",
      "mode": "Fight",
      "heroes": [5],
      "code": "OgATY5LmVaVC3434zAMk2A7A6A",
      "runes": {"22": "3+1", "23": "1", "25": "1"},
      "summary": "Ranger with a strong pet and bow damage: Volley, Favorable Winds and Otyugh's Cry, with Heal as One, Comfort Animal and Edge of Extinction.",
      "gear": {
        "runes": "Rune of Vigor, Runes of Vitae",
        "insignias": "Beastmaster's on every piece",
        "weapons": ["Zealous flatbow of fortitude or defense with \"Strength and Honor\""]
      },
      "source": {
        "name": "PvXwiki: R/any Volley Pet Hero (Good)",
        "url": "https://gwpvx.fandom.com/wiki/Build:R/any_Volley_Pet_Hero"
      }
    },
    {
      "id": "hero-r-daggerpet",
      "name": "Dagger Spam Pet",
      "mode": "Fight",
      "heroes": [12],
      "code": "OgcTY5L21xhxwOY7GeDuh2krB",
      "runes": {"22": "3+1", "23": "1"},
      "summary": "Ranger/Assassin dagger chains plus a fighting pet: Jagged Strike, Fox Fangs and Death Blossom, Rampage as One, with Predator's Pounce, Brutal Strike and Scavenger Strike.",
      "gear": {
        "insignias": "Beastmaster's on every piece",
        "weapons": ["Zealous daggers of defense with \"Strength and Honor\""]
      },
      "notes": "Pet: a Dire Racing Beetle.",
      "source": {
        "name": "PvXwiki: R/A Dagger Spam Pet Hero (Good)",
        "url": "https://gwpvx.fandom.com/wiki/Build:R/A_Dagger_Spam_Pet_Hero"
      }
    },
    {
      "id": "hero-w-hundred",
      "name": "Hundred Blades",
      "mode": "Fight",
      "heroes": [6],
      "code": "OQcUERKX1vMXFeSfBwM14K8VcH",
      "runes": {"20": "3+1", "17": "1", "21": "1"},
      "summary": "Sword Warrior hitting groups with Hundred Blades and Sun and Moon Slash, kept fed by \"For Great Justice!\" and \"To the Limit!\", with Gash, Flail and \"Watch Yourself!\".",
      "gear": {
        "runes": "Superior Vigor, Rune of Vitae",
        "insignias": "Brawler's on every piece",
        "weapons": ["Vampiric \"Strength and Honour\" sword of defense with a Tactics shield of fortitude"]
      },
      "source": {
        "name": "PvXwiki: W/any Hundred Blades Hero (Good)",
        "url": "https://gwpvx.fandom.com/wiki/Build:W/any_Hundred_Blades_Hero"
      }
    },
    {
      "id": "hero-w-endurance",
      "name": "Warrior's Endurance Daggers",
      "mode": "Fight",
      "heroes": [18],
      "code": "OQcTE5O/nB35wYYHsnXh1uIAA",
      "runes": {"17": "3+1"},
      "summary": "Warrior/Assassin dagger chains (Jagged Strike, Fox Fangs, Death Blossom) on Warrior's Endurance energy, with Exhausting Assault, Burst of Aggression and Resurrection Signet.",
      "gear": {
        "runes": "Rune of Superior Absorption, Superior Vigor, 2 Runes of Vitae",
        "insignias": "Sentinel's on every piece",
        "weapons": ["Vampiric daggers of fortitude or defense"]
      },
      "source": {
        "name": "PvXwiki: W/A Warrior's Endurance Daggers Hero (testing)",
        "url": "https://gwpvx.fandom.com/wiki/Build:W/A_Warrior%27s_Endurance_Daggers_Hero"
      }
    },
    {
      "id": "hero-w-stance",
      "name": "Soldier's Stance",
      "mode": "Fight",
      "heroes": [2],
      "code": "OQATEHKX5xvAYmaGG3CPRUzVA",
      "runes": {"20": "3+1", "21": "1", "17": "1"},
      "summary": "Durable sword frontliner with constant attack speed and block from Soldier's Stance, \"Fear Me!\" and \"To the Limit!\", hitting with Sever Artery, Gash, Savage Slash and Sun and Moon Slash.",
      "gear": {
        "runes": "The best Vigor rune you can spare, Runes of Vitae, at most one Rune of Clarity",
        "insignias": "Sentry's on every piece",
        "weapons": [
          "Vampiric \"Strength and Honor\" or \"Dance with Death\" sword of defense or fortitude",
          "Tactics shield of fortitude"
        ]
      },
      "notes": "Rated low on PvXwiki and removed there in 2023; kept here because no other Warrior hero build is free.",
      "source": {
        "name": "PvXwiki: W/any Soldier's Stance Hero (low rated, removed)",
        "url": "https://web.archive.org/web/20230508195304/https://gwpvx.fandom.com/wiki/Build:W/any_Soldier%27s_Stance_Hero"
      }
    },
    {
      "id": "luxsogm",
      "name": "Signet of Ghostly Might",
      "mode": "Guard",
      "code": "OAOj0MgMJPO7o938st5ecOz3JA",
      "runes": {"32": "3+1", "36": "1"},
      "summary": "Communing spirits, sped up by Signet of Ghostly Might.",
      "gear": {"insignias": "Blessed", "weapons": ["20/40 focus and wand of the Necromancer"]}
    },
    {
      "id": "luxsos",
      "heroes": [15],
      "name": "Signet of Spirits",
      "mode": "Guard",
      "code": "OACjEyiM5QXTlTdiMTSTTOjTDTA",
      "runes": {"34": "3+1", "33": "1", "36": "1"},
      "summary": "Channeling spirits and Restoration healing.",
      "gear": {"insignias": "Shaman's", "weapons": ["20/40 focus and wand of the Necromancer"]}
    },
    {
      "id": "luxbip",
      "name": "BiP",
      "mode": "Guard",
      "code": "OAhjQkGZIP3hq6QT4JNncVvhJA",
      "runes": {"4": "3+1", "6": "1"},
      "summary": "Blood is Power energy and Restoration healing.",
      "gear": {"insignias": "Tormentor's", "weapons": ["20/40 focus and wand of the Elementalist"]}
    },
    {
      "id": "luxmm",
      "name": "MM",
      "mode": "Guard",
      "code": "OABDQTxGTIVVVlMUBKg4BbhKCA",
      "runes": {"5": "3+1", "6": "1", "4": "1"},
      "summary": "Minion master holding the middle of the hill.",
      "gear": {"insignias": "Tormentor's", "weapons": ["20/40 focus and wand of the Ritualist"]}
    },
    {
      "id": "luxesurge",
      "name": "ESurge",
      "mode": "Fight",
      "code": "OQNEArwj1ycCyBTPT3QAnmBaCA",
      "runes": {"2": "3+1", "0": "1", "3": "1"},
      "summary": "Energy Surge damage and energy denial.",
      "gear": {"insignias": "Prodigy's", "weapons": ["20/40 focus and wand of the Necromancer"]}
    },
    {
      "id": "luxrez",
      "name": "ESurge (resurrect)",
      "mode": "Fight",
      "code": "OQNEArwj1ycCyBTPT3QAnmBQjA",
      "runes": {"2": "3+1", "0": "1", "3": "1"},
      "summary": "The same bar with Resurrection Chant in place of Chaos Storm.",
      "gear": {"insignias": "Prodigy's", "weapons": ["20/40 focus and wand of the Necromancer"]}
    },
    {
      "id": "gomplayer",
      "name": "Heroic Refrain",
      "role": "You",
      "code": "OAlAQAAAAAAAAAAAAAAn1",
      "summary": "Your bar holds only Heroic Refrain."
    },
    {
      "id": "gomkeystone",
      "name": "Keystone",
      "mode": "Fight",
      "code": "OQNDA8w+M80HwPIPb6qnWfUC",
      "insignia": "Prodigy's",
      "runes": {"0": "3+1", "3": "3"},
      "summary": "Signet damage through Keystone Signet: Symbolic Celerity and Mantra of Inscriptions, with Signet of Clumsiness, Unnatural Signet, Signet of Rage, Castigation Signet and Bane Signet."
    },
    {
      "id": "gombonder1",
      "name": "Prot Bonder",
      "mode": "Avoid",
      "code": "OwUTMyHDz5gc91H0kUCAAAAAAA",
      "insignia": "Radiant",
      "summary": "Protective Bond, Essence Bond, Purifying Veil and Succor, with Blessed Signet for energy."
    },
    {
      "id": "gombonder2",
      "name": "Heal Bonder",
      "mode": "Avoid",
      "code": "OwAT04HCz4giUf/LlAAAAAA",
      "insignia": "Radiant",
      "summary": "Protective Bond, Essence Bond, Mending and Watchful Spirit, with Blessed Signet for energy."
    },
    {
      "id": "st",
      "heroes": [25],
      "name": "ST",
      "mode": "Avoid",
      "code": "OAmjAykrpNYTr3jLc6MhmI3mJA",
      "runes": {"32": "3+1", "36": "1"},
      "insignia": "Shaman's",
      "summary": "Soul Twisting protective spirits (Shelter, Union, Displacement) with Armor of Unfeeling, Boon of Creation, Spirit's Gift and Explosive Growth."
    },
    {
      "id": "bip",
      "heroes": [21],
      "name": "BiP",
      "mode": "Guard",
      "code": "OAhjQkGZIP3hhWVV4JNncDzxJA",
      "runes": {"4": "3+1", "6": "1"},
      "insignia": "Tormentor's",
      "summary": "Energy support with Blood is Power, healing with Spirit Transfer, Spirit Light, Mend Body and Soul, Protective Was Kaolai and Life."
    },
    {
      "id": "mm",
      "heroes": [14],
      "name": "MM Command",
      "mode": "Guard",
      "code": "OAljUwGopSKgUB4BVVbh8Y7Y1YA",
      "runes": {"5": "3+1", "6": "1"},
      "insignia": "1 Bloodstained + Tormentor's",
      "summary": "Minion master with Putrid Bile, and the Paragon shouts \"Incoming!\", \"Fall Back!\" and \"Stand Your Ground!\"."
    },
    {
      "id": "esurge",
      "heroes": [24, 1],
      "name": "ESurge",
      "mode": "Fight",
      "code": "OQhjAwCcoMngpXOw0hTHCXMXAA",
      "runes": {"2": "3+1", "0": "1"},
      "insignia": "Prodigy's",
      "summary": "Energy denial and damage with Energy Surge, Mistrust and Spiritual Pain, plus Shatter Hex, Guilt and Flesh of My Flesh."
    },
    {
      "id": "chovor",
      "name": "Visions of Regret",
      "mode": "Fight",
      "code": "OQhkAoC8AGKjbTDwBMd40MAR4iB",
      "runes": {"2": "3+1", "0": "3", "3": "2"},
      "summary": "Visions of Regret, Empathy and Backfire on the casters, Spiritual Pain on their spirits, Power Drain and Drain Enchantment.",
      "gear": {"insignias": "Prodigy's", "weapons": ["Adept Domination Magic staff of the Necromancer, \"Aptitude not Attitude\""]}
    },
    {
      "id": "chobip",
      "name": "BiP Healer",
      "mode": "Guard",
      "code": "OAhjQoGYIP3hq61TaO5EeDzxJ",
      "runes": {"4": "2+1", "6": "2"},
      "summary": "Blood is Power energy and Restoration healing, with Weapon of Shadow against attackers.",
      "gear": {"insignias": "Tormentor's", "weapons": ["40/20/20 Restoration Magic set"]}
    },
    {
      "id": "chost",
      "name": "ST Prot",
      "mode": "Avoid",
      "code": "OAOjAykc4MYTnp17xFOhmtkLG",
      "runes": {"32": "3+1", "36": "1"},
      "summary": "Soul Twisting protective spirits (Shelter, Union, Displacement) with Armor of Unfeeling, Remove Hex and Flesh of My Flesh.",
      "gear": {"insignias": "Blessed", "weapons": ["Communing or Spawning Power staff of the Necromancer"]}
    }
  ],
  "teams_": "Team builds: their builds in party order (a build may appear more than once); area and mission: map ids; guide: the guide that explains it.",
  "teams": [
    {
      "id": "meta",
      "name": "Meta hero team",
      "summary": "A general-purpose 7-hero team: Soul Twisting, Blood is Power, a minion master and four Energy Surge Mesmers.",
      "tags": ["General PvE", "7 heroes"],
      "builds": ["st", "bip", "mm", "esurge", "esurge", "esurge", "esurge"]
    },
    {
      "id": "luxafk",
      "name": "7 Hero AFK Luxon Faction Farm",
      "summary": "An all-day AFK farm of Luxon faction in Zos Shivros Channel: start it, stand in place, then go AFK.",
      "tags": ["Farm", "Luxon faction", "AFK", "7 heroes"],
      "area": 273,
      "mission": 273,
      "mode": "Normal mode",
      "yields": "About 300 faction for the 7 waves, 600 for the 6 Luxon Adepts, then 50 a minute for as long as you stay, plus a bonus when you resign.",
      "builds": ["luxsogm", "luxsos", "luxbip", "luxmm", "luxesurge", "luxesurge", "luxrez"],
      "usage": [
        "Start the Zos Shivros Channel challenge mission in Normal mode.",
        "Walk to the spot just behind Battle Priest Calibos and stand there.",
        "Go AFK. If you worry, check once at 31 minutes that the team is alive: wave 7 is over by then, and nothing comes after it."
      ],
      "guide": "zos",
      "source": {
        "name": "PvXwiki: Team - 7 Hero AFK Luxon Faction Farm",
        "url": "https://gwpvx.fandom.com/wiki/Build:Team_-_7_Hero_AFK_Luxon_Faction_Farm",
        "note": "Bars updated; usage, modes and gear adapted from"
      }
    },
    {
      "id": "gomafk",
      "name": "GoM AFK experience farm",
      "summary": "You and three heroes: your bar holds only Heroic Refrain, a signet Mesmer deals the damage and two Monks keep you alive.",
      "tags": ["AFK", "3 heroes"],
      "builds": ["gomplayer", "gomkeystone", "gombonder1", "gombonder2"],
      "guide": "gom"
    },
    {
      "id": "cho",
      "name": "3 Hero Rescue at Minister Cho's Estate",
      "summary": "Three heroes for the Winds of Change quest with a party of 4: a hex Mesmer, a Blood is Power healer and Soul Twisting.",
      "tags": ["Winds of Change", "Hard mode", "3 heroes"],
      "area": 245,
      "mode": "Normal or hard mode",
      "builds": ["chovor", "chobip", "chost"],
      "usage": [
        "Bring your own damage. Open each fight with Ebon Vanguard Assassin Support, so it takes the first hits.",
        "A group with a level 28 Afflicted Ritualist: lure it away from where it stands, so its spirits are left behind. They go about 30 seconds after it dies.",
        "Kill the Afflicted Mesmer first, then the Elementalist, then the Monk."
      ],
      "guide": "woc",
      "source": {
        "name": "PvXwiki: Team - 3 Hero Rescue at Minister Cho's Estate",
        "url": "https://gwpvx.fandom.com/wiki/Build:Team_-_3_Hero_Rescue_at_Minister_Cho%27s_Estate"
      }
    }
  ],
  "singles_": "Single hero builds listed on their own.",
  "singles": [
    "hero-e-air",
    "hero-e-orders",
    "hero-e-fire",
    "hero-r-bm",
    "hero-p-spear",
    "hero-mo-prot",
    "hero-mo-heal",
    "hero-p-runner",
    "hero-p-motivation",
    "hero-me-illusion",
    "hero-n-ss",
    "hero-w-devona",
    "hero-a-daggers",
    "hero-d-wounding",
    "hero-d-vow",
    "hero-r-volley",
    "hero-r-daggerpet",
    "hero-w-hundred",
    "hero-w-endurance",
    "hero-w-stance"
  ],
  "players_": "Single player builds listed on their own.",
  "players": [
    "100b",
    "dragon",
    "tao",
    "expertise",
    "prot",
    "ua",
    "echoss",
    "playeresurge",
    "panic",
    "ap",
    "invoke",
    "daggers",
    "sos",
    "hr",
    "imbagon",
    "vos",
    "sws",
    "barrage",
    "wrun",
    "drun",
    "arun",
    "rrun"
  ]
};

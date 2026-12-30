// What came out when, for the Events page's history: the campaigns, the expansions and the updates that added to the
// game, by the Guild Wars Wiki's update notes (War in Kryta: the day war was declared). Ours, kept by hand.
// Each: [the day, its kind, its name on the flag, what it brought]. A kind is "release" (a campaign, an expansion or
// new areas to go to) or "content" (the rest). What it brought is its lines; a line with lines under it is
// [the line, [those]]; one that came on several days is [[a day, its lines], …] in place of the lines.
// {p:N} in a line is profession N's icon.
const GW_RELEASES = [
 ["2005-04-28", "release", "Prophecies", ["The first campaign: Tyria", "Six core professions {p:1}{p:2}{p:3}{p:4}{p:5}{p:6}"]],
 ["2005-09-07", "release", "Sorrow's Furnace", ["A new elite area: Sorrow's Furnace", "A new area and outpost: Grenth's Footprint and Deldrimor War Camp", "The first green (unique) weapons"]],
 ["2006-01-19", "release", "Tomb of the Primeval Kings", ["A new elite area, with green weapons as rewards"]],
 ["2006-04-28", "release", "Factions", ["The second campaign: Cantha", "New professions: Assassin and Ritualist", "Titles"]],
 ["2006-10-27", "release", "Nightfall", ["The third campaign: Elona", "New professions: Dervish and Paragon", "Heroes", "Insignias and inscriptions"]],
 ["2006-12-01", "release", "Domain of Anguish", ["A new elite area: the Domain of Anguish"]],
 ["2007-04-19", "content", "Hard mode", ["Hard mode", "Vanquishing", "Vanquisher and Guardian titles", "Skill tomes and elite skill tomes", "Lockpicks"]],
 ["2007-06-15", "content", "PvE-only skills", [["New PvE-only skills", ["Ten Sunspear skills", "Ten Factions skills, each in a Kurzick and a Luxon version"]]]],
 ["2007-08-31", "release", "Eye of the North", ["A new expansion", "Dungeons", "Ten new heroes", "New PvE-only skills, tied to the reputation titles", "The Hall of Monuments", "Hard mode from October 12, 2007"]],
 ["2007-11-29", "content", "Bonus Mission Pack", ["Four solo missions, each played as a figure from history", "A week later, December 6: the Zaishen Chest and its keys"]],
 ["2008-09-04", "content", "M.O.X.", ["M.O.X., a new Dervish hero {p:10}"]],
 ["2009-04-23", "content", "4th anniversary", ["The Zaishen Menagerie", "Zaishen Challenge Quests", "Nicholas the Traveler", "Equipment Packs", "Xunlai storage panes", "The Hall of Monuments account-wide"]],
 ["2009-10-22", "content", "Skeletons", ["A new foe in the Underworld: the Skeletons of Dhuum"]],
 ["2009-11-19", "content", "Dhuum", ["Dhuum, the Underworld's end boss"]],
 ["2010-04-22", "content", "War in Kryta", ["New story in Kryta: the Shining Blade against the White Mantle", "New quests, released in weekly parts until July", "Wanted by the Shining Blade bounties"]],
 ["2010-11-18", "content", "Hearts of the North", ["New story, after War in Kryta: Keiran Thackeray and Gwen", "Missions played as Keiran, and new quests"]],
 ["2011-03-03", "content", "Daily quests, Embark, 7 heroes, mercenaries", [["Daily quests", ["Zaishen Vanquish quests", "Lieutenant Langmar's Vanguard quests, in pre-Searing"]], "Embark Beach", "Hero limit in a party raised from three to seven", "Mercenary heroes"]],
 ["2011-07-07", "content", "Winds of Change", ["New quest chain in Cantha, act 1", "Also in hard mode"]],
 ["2011-09-29", "content", "Winds of Change, act 2", ["New quest chain in Cantha, act 2"]],
 ["2012-02-09", "content", "Winds of Change, act 3", ["New quest chain in Cantha, act 3", "New heroes: Miku {p:7} (normal mode), Zei Ri {p:8} (hard mode)"]],
 ["2012-08-18", "content", "Wayfarer's Reverie", ["The first Wayfarer's Reverie", "Four quests to landmarks around the world", "Reward: a Tormented weapon, once for each account", "The Legionnaire Summoning Crystal was added in the 2013 Reverie"]],
 ["2015-04-22", "content", "10th anniversary", ["Proofs of Legend from missions", "Decade weapons", "The Anniversary storage pane", "The celebration is two weeks long from here on"]],
 ["2020-04-22", "content", "15th anniversary", ["Ten PvE-only elite skills, one for each profession", "Anniversary weapons"]],
 ["2025-04-15", "content", "20th anniversary", ["Once-limited weapons as rare drops", "'of the Profession' weapon mods", "Merrise's hard mode quests on Embark Beach, for miniatures", "New Decade weapons", "Combat consumables last 30 minutes"]],
 ["2025-12-18", "content", "Reforged", ["Reforged Mode", "Dhuum's Covenant", "Piken Square in pre-Searing", "Parties of four in pre-Searing"]],
 ["2026-01-28", "content", "Melandru", ["Melandru's Accord"]],
 ["2026-02-25", "content", "Shrines", ["Shrines to Godly Accoutrements: change modes after creation", "Reforged Mode for Factions and Nightfall characters", "A new quest, A Bastion In the North: retake Piken Square"]],
 ["2026-04-01", "release", "Forsaken dungeons", [["2026-04-01", ["Forsaken Tunnels: a new pre-Searing dungeon, for Reforged Mode", "New hero: Devona {p:1}"]], ["2026-04-22", ["Single-word character names"]], ["2026-04-28", ["Tunnels of the Forsaken: a new post-Searing dungeon, for Reforged Mode", "New hero: the Ghost of Althea {p:5}"]]]],
 ["2026-06-24", "content", "Mobile", ["Guild Wars on iOS and Android"]],
 ["2026-08-26", "content", "Soul Ignition", ["A new PvE-only Elementalist skill"]],
 ["2027-01-20", "content", "Afterlife", ["A new expansion"]]
];

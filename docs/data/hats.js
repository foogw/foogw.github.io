// The festival hats, in the order shown: an account's "hats" (common.js) are their ids, ours, frozen. A group is a
// festival and where its hats are had (how), of an event (events; none: on its own); an event's tokens are the hats
// a year of it gives an account, of any of its groups, one for each of its quests (game/quests.js; its event the
// calendar's, game/calendar.js), and its rank the order to get them in, best first (ours); a hat's year is the festival it first came with (0: every year's).
// The pictures (img/hats) are the Guild Wars Wiki's.
const HATS = {
 "events": [
  { "name": "Dragon Festival", "event": 6, "quests": [100688], "tokens": 1, "rank": [8, 2, 3, 4, 5, 6, 7] },
  { "name": "Halloween", "event": 11, "quests": [101121, 100868], "tokens": 2, "rank": [9, 16, 15, 21, 10, 11, 12, 13, 14, 17, 18, 19, 20] },
  { "name": "Wintersday", "event": 13, "quests": [101087, 101289], "tokens": 2, "rank": [22, 30, 31, 23, 24, 25, 26, 27, 28, 29, 32, 33, 34, 35, 36, 37] }
 ],
 "groups": [
  { "name": "Canthan New Year", "how": "In Shing Jea Monastery when the celestial animal arrives at the finale" },
  { "name": "Dragon Festival", "event": 0, "how": "An Imperial Mask Token, traded at Imperial Supply Master Kagno (Shing Jea Monastery)" },
  { "name": "Halloween: Lion's Arch", "event": 1, "how": "A Ghoulish Accessory Token, traded at Erulis (Lion's Arch)" },
  { "name": "Halloween: Kamadan", "event": 1, "how": "A Ghoulish Accessory Token, traded at Aahtan (Kamadan)" },
  { "name": "Wintersday: Dwayna", "event": 2, "how": "A Frozen Accessory Token, traded at Brrrtie (Lion's Arch, Kamadan)" },
  { "name": "Wintersday: Grenth", "event": 2, "how": "A Frozen Accessory Token, traded at Krisp (Lion's Arch, Kamadan)" }
 ],
 "hats": [
  { "id": 1, "name": "Lion Mask", "group": 0, "year": 0, "icon": "img/hats/lion-mask.png" },
  { "id": 2, "name": "Tengu Mask", "group": 1, "year": 0, "icon": "img/hats/tengu-mask.png" },
  { "id": 3, "name": "Dragon Mask", "group": 1, "year": 2006, "icon": "img/hats/dragon-mask.png" },
  { "id": 4, "name": "Demon Mask", "group": 1, "year": 2007, "icon": "img/hats/demon-mask.png" },
  { "id": 5, "name": "Grasping Mask", "group": 1, "year": 2008, "icon": "img/hats/grasping-mask.png" },
  { "id": 6, "name": "Imperial Dragon Mask", "group": 1, "year": 2009, "icon": "img/hats/imperial-dragon-mask.png" },
  { "id": 7, "name": "Sinister Dragon Mask", "group": 1, "year": 2010, "icon": "img/hats/sinister-dragon-mask.png" },
  { "id": 8, "name": "Mirthful Dragon Mask", "group": 1, "year": 2011, "icon": "img/hats/mirthful-dragon-mask.png" },
  { "id": 9, "name": "Pumpkin Crown", "group": 2, "year": 2005, "icon": "img/hats/pumpkin-crown.png" },
  { "id": 10, "name": "Furious Pumpkin Crown", "group": 2, "year": 2006, "icon": "img/hats/furious-pumpkin-crown.png" },
  { "id": 11, "name": "Scarecrow Mask", "group": 2, "year": 2007, "icon": "img/hats/scarecrow-mask.png" },
  { "id": 12, "name": "Zombie Face Paint", "group": 2, "year": 2008, "icon": "img/hats/zombie-face-paint.png" },
  { "id": 13, "name": "Charr Hat", "group": 2, "year": 2009, "icon": "img/hats/charr-hat.png" },
  { "id": 14, "name": "Furrocious Ears", "group": 2, "year": 2010, "icon": "img/hats/furrocious-ears.png" },
  { "id": 15, "name": "Tricorne", "group": 2, "year": 2011, "icon": "img/hats/tricorne.png" },
  { "id": 16, "name": "Wicked Hat", "group": 3, "year": 2006, "icon": "img/hats/wicked-hat.png" },
  { "id": 17, "name": "Mummy Mask", "group": 3, "year": 2007, "icon": "img/hats/mummy-mask.png" },
  { "id": 18, "name": "Lupine Mask", "group": 3, "year": 2008, "icon": "img/hats/lupine-mask.png" },
  { "id": 19, "name": "Skeleton Face Paint", "group": 3, "year": 2009, "icon": "img/hats/skeleton-face-paint.png" },
  { "id": 20, "name": "Spectercles", "group": 3, "year": 2010, "icon": "img/hats/spectercles.png" },
  { "id": 21, "name": "Reaper's Hood", "group": 3, "year": 2011, "icon": "img/hats/reapers-hood.png" },
  { "id": 22, "name": "Yule Cap", "group": 4, "year": 2005, "icon": "img/hats/yule-cap.png" },
  { "id": 23, "name": "Freezie Crown", "group": 4, "year": 2006, "icon": "img/hats/freezie-crown.png" },
  { "id": 24, "name": "Stylish Yule Cap", "group": 4, "year": 2006, "icon": "img/hats/stylish-yule-cap.png" },
  { "id": 25, "name": "Wreath Crown", "group": 4, "year": 2007, "icon": "img/hats/wreath-crown.png" },
  { "id": 26, "name": "Rudi Mask", "group": 4, "year": 2008, "icon": "img/hats/rudi-mask.png" },
  { "id": 27, "name": "Snow Crystal Crest", "group": 4, "year": 2009, "icon": "img/hats/snow-crystal-crest.png" },
  { "id": 28, "name": "Divine Halo", "group": 4, "year": 2010, "icon": "img/hats/divine-halo.png" },
  { "id": 29, "name": "Festive Winter Hood", "group": 4, "year": 2011, "icon": "img/hats/festive-winter-hood.png" },
  { "id": 30, "name": "Horns of Grenth", "group": 5, "year": 2005, "icon": "img/hats/horns-of-grenth.png" },
  { "id": 31, "name": "Jester's Cap", "group": 5, "year": 2006, "icon": "img/hats/jesters-cap.png" },
  { "id": 32, "name": "Great Horns of Grenth", "group": 5, "year": 2006, "icon": "img/hats/great-horns-of-grenth.png" },
  { "id": 33, "name": "Ice Crown", "group": 5, "year": 2007, "icon": "img/hats/ice-crown.png" },
  { "id": 34, "name": "Grentch Cap", "group": 5, "year": 2008, "icon": "img/hats/grentch-cap.png" },
  { "id": 35, "name": "Ice Shard Crest", "group": 5, "year": 2009, "icon": "img/hats/ice-shard-crest.png" },
  { "id": 36, "name": "Demonic Horns", "group": 5, "year": 2010, "icon": "img/hats/demonic-horns.png" },
  { "id": 37, "name": "Stylish Scarves", "group": 5, "year": 2011, "icon": "img/hats/stylish-scarves.png" }
 ]
};

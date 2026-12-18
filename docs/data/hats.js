// The festival hats, by group, the groups in the order shown: an account's "hats" (common.js) are their ids, ours,
// frozen (1 to 37, in the order they were first listed in, not this one). A group is a
// festival and where its hats are had (how), of an event (events; none: on its own); an event's tokens are the hats
// a year of it gives an account, of any of its groups, one for each of its quests (game/quests.js; its event the
// calendar's, game/calendar.js; token: what each quest gives; collectors: who exchanges it (and where, an area id, when not
// where the quests are given); needs: what each quest asks for, who gives it, where (area ids);
// task: how its hat is had, where no quest gives it (hand-written text, as common.js's text reads), and its finales (the first, UTC, minutes between, how many); bag: what a token buys once every hat of the event is had), and its rank the order to get them in, best first (ours); a hat's year is the one it first came in.
// key: its name in an account's "hatsDone" (common.js: USER_HAT_EVENTS, frozen); hat: the hat that stands for it, by Today on the front page.
// The pictures (img/hats) are the Guild Wars Wiki's.
const HATS = {
 "events": [
  { "name": "Dragon Festival", "key": "dragon", "hat": 3, "event": 6, "token": "Imperial Mask Token", "collectors": [["Imperial Supply Master Kagno"]], "quests": [100688], "needs": { "100688": ["250 Victory Tokens", "Noblewoman Sun Li", [242]] }, "tokens": 1, "rank": [8, 2, 3, 4, 5, 6, 7],
    "bag": { "name": "Dragon Festival Grab Bag", "icon": "img/hats/dragon-festival-grab-bag.png", "what": "5 Battle Isle Iced Teas, 5 Delicious Cakes or 5 Party Beacons: 250 points of Drunkard, Sweet Tooth or Party Animal" } },
  { "name": "Halloween", "key": "halloween", "hat": 9, "event": 11, "token": "Ghoulish Accessory Token", "collectors": [["Erulis", 55], ["Aahtan", 449]], "quests": [101121, 100868], "needs": { "101121": ["50 Candy Corn", "Gul Terror", [55]], "100868": ["50 Pumpkin Cookies", "Malavaka", [449]] }, "tokens": 2, "rank": [9, 16, 15, 21, 10, 11, 12, 13, 14, 17, 18, 19, 20],
    "bag": { "name": "Ghoulish Grab Bag", "icon": "img/hats/ghoulish-grab-bag.png", "what": "10 Spooky Tonics: 250 Party Animal points" } },
  { "name": "Wintersday", "key": "wintersday", "hat": 22, "event": 13, "token": "Frozen Accessory Token", "collectors": [["Brrrtie"], ["Krisp"]], "quests": [101087, 101289], "needs": { "101087": ["100 Candy Cane Shards", "Krunch", [55, 449]], "101289": ["99 Candy Cane Shards", "Brrrnadette", [55, 449]] }, "tokens": 2, "rank": [22, 30, 31, 23, 24, 25, 26, 27, 28, 29, 32, 33, 34, 35, 36, 37],
    "bag": { "name": "Wintersday Grab Bag", "icon": "img/hats/wintersday-grab-bag.png", "what": "5 Battle Isle Iced Teas, 5 Delicious Cakes or 5 Party Beacons (250 points of Drunkard, Sweet Tooth or Party Animal), or, rarely, a Miniature Polar Bear: the one worth the most by far, so never skip these two quests" } },
  { "name": "Canthan New Year", "key": "canthan", "hat": 1, "event": 1, "quests": [], "task": "The Lion Mask: be in {area:242} (or its Boardwalk) when the celestial animal arrives at a finale. Everyone there gets one, however the feast went.",
    "finales": { "first": [2, 6, "08:01"], "every": 180, "count": 9 }, "tokens": 1, "rank": [1] }
 ],
 "groups": [
  { "name": "Halloween: Lion's Arch", "event": 1, "how": "A Ghoulish Accessory Token, traded at Erulis (Lion's Arch)" },
  { "name": "Halloween: Kamadan", "event": 1, "how": "A Ghoulish Accessory Token, traded at Aahtan (Kamadan)" },
  { "name": "Wintersday: Dwayna", "event": 2, "how": "A Frozen Accessory Token, traded at Brrrtie (Lion's Arch, Kamadan)" },
  { "name": "Wintersday: Grenth", "event": 2, "how": "A Frozen Accessory Token, traded at Krisp (Lion's Arch, Kamadan)" },
  { "name": "Dragon Festival", "event": 0, "how": "An Imperial Mask Token, traded at Imperial Supply Master Kagno (Shing Jea Monastery)" },
  { "name": "Canthan New Year", "event": 3, "how": "In Shing Jea Monastery when the celestial animal arrives at the finale" }
 ],
 "hats": [
  { "id": 9, "name": "Pumpkin Crown", "group": 0, "year": 2005, "icon": "img/hats/pumpkin-crown.png" },
  { "id": 10, "name": "Furious Pumpkin Crown", "group": 0, "year": 2006, "icon": "img/hats/furious-pumpkin-crown.png" },
  { "id": 11, "name": "Scarecrow Mask", "group": 0, "year": 2007, "icon": "img/hats/scarecrow-mask.png" },
  { "id": 12, "name": "Zombie Face Paint", "group": 0, "year": 2008, "icon": "img/hats/zombie-face-paint.png" },
  { "id": 13, "name": "Charr Hat", "group": 0, "year": 2009, "icon": "img/hats/charr-hat.png" },
  { "id": 14, "name": "Furrocious Ears", "group": 0, "year": 2010, "icon": "img/hats/furrocious-ears.png" },
  { "id": 15, "name": "Tricorne", "group": 0, "year": 2011, "icon": "img/hats/tricorne.png" },
  { "id": 16, "name": "Wicked Hat", "group": 1, "year": 2006, "icon": "img/hats/wicked-hat.png" },
  { "id": 17, "name": "Mummy Mask", "group": 1, "year": 2007, "icon": "img/hats/mummy-mask.png" },
  { "id": 18, "name": "Lupine Mask", "group": 1, "year": 2008, "icon": "img/hats/lupine-mask.png" },
  { "id": 19, "name": "Skeleton Face Paint", "group": 1, "year": 2009, "icon": "img/hats/skeleton-face-paint.png" },
  { "id": 20, "name": "Spectercles", "group": 1, "year": 2010, "icon": "img/hats/spectercles.png" },
  { "id": 21, "name": "Reaper's Hood", "group": 1, "year": 2011, "icon": "img/hats/reapers-hood.png" },
  { "id": 22, "name": "Yule Cap", "group": 2, "year": 2005, "icon": "img/hats/yule-cap.png" },
  { "id": 23, "name": "Freezie Crown", "group": 2, "year": 2006, "icon": "img/hats/freezie-crown.png" },
  { "id": 24, "name": "Stylish Yule Cap", "group": 2, "year": 2006, "icon": "img/hats/stylish-yule-cap.png" },
  { "id": 25, "name": "Wreath Crown", "group": 2, "year": 2007, "icon": "img/hats/wreath-crown.png" },
  { "id": 26, "name": "Rudi Mask", "group": 2, "year": 2008, "icon": "img/hats/rudi-mask.png" },
  { "id": 27, "name": "Snow Crystal Crest", "group": 2, "year": 2009, "icon": "img/hats/snow-crystal-crest.png" },
  { "id": 28, "name": "Divine Halo", "group": 2, "year": 2010, "icon": "img/hats/divine-halo.png" },
  { "id": 29, "name": "Festive Winter Hood", "group": 2, "year": 2011, "icon": "img/hats/festive-winter-hood.png" },
  { "id": 30, "name": "Horns of Grenth", "group": 3, "year": 2005, "icon": "img/hats/horns-of-grenth.png" },
  { "id": 31, "name": "Jester's Cap", "group": 3, "year": 2006, "icon": "img/hats/jesters-cap.png" },
  { "id": 32, "name": "Great Horns of Grenth", "group": 3, "year": 2006, "icon": "img/hats/great-horns-of-grenth.png" },
  { "id": 33, "name": "Ice Crown", "group": 3, "year": 2007, "icon": "img/hats/ice-crown.png" },
  { "id": 34, "name": "Grentch Cap", "group": 3, "year": 2008, "icon": "img/hats/grentch-cap.png" },
  { "id": 35, "name": "Ice Shard Crest", "group": 3, "year": 2009, "icon": "img/hats/ice-shard-crest.png" },
  { "id": 36, "name": "Demonic Horns", "group": 3, "year": 2010, "icon": "img/hats/demonic-horns.png" },
  { "id": 37, "name": "Stylish Scarves", "group": 3, "year": 2011, "icon": "img/hats/stylish-scarves.png" },
  { "id": 2, "name": "Tengu Mask", "group": 4, "year": 2006, "icon": "img/hats/tengu-mask.png" },
  { "id": 3, "name": "Dragon Mask", "group": 4, "year": 2006, "icon": "img/hats/dragon-mask.png" },
  { "id": 4, "name": "Demon Mask", "group": 4, "year": 2007, "icon": "img/hats/demon-mask.png" },
  { "id": 5, "name": "Grasping Mask", "group": 4, "year": 2008, "icon": "img/hats/grasping-mask.png" },
  { "id": 6, "name": "Imperial Dragon Mask", "group": 4, "year": 2009, "icon": "img/hats/imperial-dragon-mask.png" },
  { "id": 7, "name": "Sinister Dragon Mask", "group": 4, "year": 2010, "icon": "img/hats/sinister-dragon-mask.png" },
  { "id": 8, "name": "Mirthful Dragon Mask", "group": 4, "year": 2011, "icon": "img/hats/mirthful-dragon-mask.png" },
  { "id": 1, "name": "Lion Mask", "group": 5, "year": 2007, "icon": "img/hats/lion-mask.png" }
 ]
};

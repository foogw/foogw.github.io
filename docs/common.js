"use strict";
/* Helpers shared by every page, and lookups into the game data (game/*.js) and the site's own (data/*.js). A page
   loads only the data files it needs; a lookup into one it didn't load gives nothing. */

const $ = id => document.getElementById(id);
const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const fold = s => String(s ?? "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[“”"!]/g, "");
const cmpStr = (a, b) => String(a ?? "").localeCompare(String(b ?? ""));
const terms = input => fold(input.value).split(/\s+/).filter(Boolean);
const listText = items => (items.length < 2 ? items.join("") : `${items.slice(0, -1).join(", ")} and ${items.at(-1)}`);

/* ---------- the data ---------- */
const data = name => { try { return eval(name); } catch { return null; } };  // a data file's constant, if the page loaded it
const GROUND = data("GW_GROUND"), SKILLDATA = data("GW_SKILLS"), QUESTDATA = data("GW_QUESTS"), CREATUREDATA = data("GW_CREATURES");
const MISSIONS = data("GW_MISSIONS")?.missions || {}, HEROES = data("GW_HEROES")?.heroes || {}, TITLES = data("GW_TITLES")?.titles || {};
const AREAS = GROUND?.areas || {}, REGIONS = GROUND?.regions || {}, SKILLS = SKILLDATA?.skills || {};
const QUESTS = QUESTDATA?.quests || {}, CREATURES = CREATUREDATA?.creatures || {}, NPCS = CREATUREDATA?.npcs || {};
const CALENDAR = data("GW_CALENDAR"), BUILDDATA = data("GW_BUILDS"), ALIASES = data("GW_ALIASES")?.aliases || {};
// each table's records with their id, as a list
const list = table => Object.entries(table).map(([id, r]) => Object.assign(r, { id: +id }));
for (const t of [AREAS, REGIONS, SKILLS, QUESTS, CREATURES, NPCS, MISSIONS, HEROES, TITLES, data("GW_CALENDAR")?.bonuses || {}]) list(t);

const CAMPAIGNS = ["Core", "Prophecies", "Factions", "Nightfall", "Eye of the North"];
// any campaign's name, the game's others too (the Bonus Mission Pack, the unknown one of the dev areas)
const campaignName = c => CAMPAIGNS[c] ?? GROUND?.campaigns?.[c]?.name ?? "";
const CAMP_SHORT = ["Core", "Prof", "Fa", "NF", "EotN"];
const CAMP_COLOR = ["--accent", "--p-paragon", "--p-ritualist", "--p-elementalist", "--p-monk"];
// professions by the game's number; 0 is no profession ("Common" for skills)
const PROFS = ["None", "Warrior", "Ranger", "Monk", "Necromancer", "Mesmer", "Elementalist", "Assassin", "Ritualist", "Paragon", "Dervish"];
const PROF_ABBR = ["X", "W", "R", "Mo", "N", "Me", "E", "A", "Rt", "P", "D"];
// a character's profession as kept in its progress: its short name, "rt" (in any case), or, from before, its number; 0: neither
const profOfKept = p => (typeof p === "string" ? Math.max(0, PROF_ABBR.findIndex((a, i) => i && a.toLowerCase() === p.toLowerCase())) : Number.isInteger(p) && p >= 1 && p <= 10 ? p : 0);
const profVar = p => `var(--p-${(PROFS[p] || "none").toLowerCase()})`;
const profImg = p => `img/prof/${p ? PROFS[p] : "Any"}.png`;  // a hero of any profession has the "Any" picture (96px, sized by CSS where shown)
const profIcon = (p, cls = "qp") => (p ? `<img class="${cls}" src="img/prof/${PROFS[p]}.png" alt="${PROFS[p]}" title="${PROFS[p]}">` : "");
const ATTRIBUTES = Object.fromEntries(Object.entries(SKILLDATA?.attributes || {}).map(([k, a]) => [k, a.name]));

/* ---------- areas ---------- */
// an area's kind: the game's own name for its area type (Outpost, City, Mission outpost, Challenge, ...)
const TYPE_LABEL = Object.fromEntries(Object.entries(GROUND?.types || {}).map(([t, x]) => [t, x.name[0].toUpperCase() + x.name.slice(1)]));
// the areas you stand in between fights: towns, and the areas a mission starts from, which in the game are the same
// area as the mission (mission outposts 5, elite missions 8, challenges 9)
const OUTPOST_TYPES = new Set([0, 1, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 15, 16, 19]);
const PVP_TYPES = new Set([0, 1, 3, 7, 11, 12, 15, 16]);
const isOutpost = l => OUTPOST_TYPES.has(l?.type);
// (a PvP event with no game area of its own, e.g. the Snowball Tournament, counts as PvP too)
const isPvP = l => PVP_TYPES.has(l?.type) || (!!l && l.type == null && MISSIONS[l.id]?.kind === "pvp");
// an area's colour group: towns and mission outposts (out), mission areas and explorables (exp), dungeons, PvP
const areaGroup = l => (isPvP(l) ? "pvp" : l?.type === 18 ? "dgn" : isOutpost(l) ? "out" : "exp");
// a dungeon (not one of its later levels, nor a quest area the game also counts as a dungeon); with data/depths.js
// loaded, the ones it lists count too
const isDungeon = l => l?.type === 18 && !!(data("GW_DEPTHS")?.dungeons?.[l.id] || l.exits?.length && !/: Level \d+$/.test(l.name));
const regionOf = l => REGIONS[l?.region];
// a region's name, a link to its view on the Maps page where one carries the same name (Kryta, Vabbi...; not the Mists,
// the Realm of Torment or the pre-Searing Ascalon, which are no one view): maps?<tab>&<view>
const regionLink = r => { const v = r && data("GW_MAPS")?.views.find(v => v.name === r.name), s = t => t.toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "");
  return v ? `<a href="maps?${s(v.group)}&${s(v.name)}">${esc(r.name)}</a>` : esc(r?.name || ""); };
// an area's campaign: the game's own for it (ours, 100000 and up, have their region's)
const campaignOf = l => l?.campaign ?? regionOf(l)?.campaign;
const areaName = id => AREAS[id]?.name ?? MISSIONS[id]?.name ?? "";

/* ---------- where things are: npcs, quests ---------- */
const npcArea = n => AREAS[n?.area];
const npcRegion = n => REGIONS[n?.region ?? npcArea(n)?.region];
const questGivers = q => (q.givers || []).map(i => NPCS[i]).filter(Boolean);
const questAreas = q => [...new Set(questGivers(q).map(n => n.area).filter(Boolean))].map(i => AREAS[i]);
const questRegion = q => REGIONS[q.region] || questGivers(q).map(npcRegion).find(Boolean);
// a quest's campaign: its own, else its giver's area's, else its giver's region's (an NPC known only by region)
const questCampaign = q => q.campaign ?? questAreas(q)[0]?.campaign ?? questRegion(q)?.campaign ?? 0;
let QUESTS_AT;  // area id -> the quests given there
function questsAt(id) {
  if (!QUESTS_AT) {
    QUESTS_AT = new Map();
    for (const q of Object.values(QUESTS)) for (const p of questAreas(q)) (QUESTS_AT.get(p.id) || QUESTS_AT.set(p.id, []).get(p.id)).push(q);
  }
  return QUESTS_AT.get(+id) || [];
}
const missionCampaign = m => campaignOf(AREAS[m.outpost] || AREAS[m.id]);
const missionRegion = m => regionOf(AREAS[m.outpost] || AREAS[m.id]);

/* ---------- the wikis: a thing's page on each, {en, de}, by its title there (a picture by its file name) ---------- */
const WIKI_LANGUAGE = "en";  // the wiki links go to; another language's wiki where this one has no page
const WIKIS = { en: { name: "Guild Wars Wiki", url: "https://wiki.guildwars.com/wiki/" }, de: { name: "GuildWiki.de", url: "https://www.guildwiki.de/wiki/" } };
function wikiHref(w, file = false) {
  const lang = w?.[WIKI_LANGUAGE] ? WIKI_LANGUAGE : Object.keys(WIKIS).find(l => w?.[l]);
  if (!lang) return null;
  const title = encodeURIComponent(w[lang].replace(/ /g, "_")).replace(/%2F/g, "/").replace(/%3A/g, ":");
  return { href: WIKIS[lang].url + (file ? "Special:FilePath/" : "") + title, name: WIKIS[lang].name };
}
// a link to the thing's wiki page, "Guild Wars Wiki ↗", or nothing
const wikiLink = w => { const p = wikiHref(w); return p ? `<a href="${esc(p.href)}" target="_blank" rel="noopener">${p.name} ↗</a>` : ""; };

/* ---------- addresses: a page's settings are after ? (missions?c=1&sort=name) ---------- */
const query = o => "?" + new URLSearchParams(o);
const args = () => new URLSearchParams(location.search);
// a moment's day in your own time: "2026-11-10"
const ymd = (t = Date.now()) => { const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
// a page that redraws from its address calls onRoute(draw): links to its own address then change it in place, and go()
// moves to one (replace: without a step back)
let routed = false;
function onRoute(f) { routed = true; addEventListener("route", f); addEventListener("popstate", f); }
function go(q, replace = false) {
  history[replace ? "replaceState" : "pushState"](null, "", q && q !== "?" ? q : location.pathname);
  dispatchEvent(new Event("route"));
}
document.addEventListener("click", e => {
  const a = e.target.closest("a[href]");
  if (!routed || !a || a.target || e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
  const u = new URL(a.href), path = p => p.replace(/(\.html)?$/, "").replace(/\/index$/, "/");
  if (u.origin !== location.origin || path(u.pathname) !== path(location.pathname) || u.hash) return;
  e.preventDefault();
  go(u.search || "?");
});
// an old address kept its settings after # (missions#mission=28): they move to ?, and the things that now open on the
// front page (a mission, a quest, a skill, a hero, a boss) go there
{
  // (a doubled slash in the path, as in site//: taken out, or a path built from it later reads as another origin)
  if (/\/\//.test(location.pathname)) history.replaceState(null, "", location.pathname.replace(/\/{2,}/g, "/") + location.search + location.hash);
  if (/^#[\w-]+=/.test(location.hash) && !location.search) history.replaceState(null, "", location.pathname + "?" + location.hash.slice(1));
  const page = location.pathname.match(/([\w-]*?)(\.html)?$/)[1];
  const key = { missions: "mission", quests: "quest", skills: "skill", heroes: "hero", bosses: "boss" }[page];
  const id = key && args().get(key);
  if (id) location.replace("./" + query({ [key]: id }));
}
// the pages of the game's own things are on the front page: ./?area=146
const HREF = Object.fromEntries(["area", "mission", "dungeon", "quest", "skill", "hero", "boss", "title"].map(k => [k, id => "./" + query({ [k]: id })]));
// a dungeon is a page of its own, not an area (but not its later levels, nor the quest areas the game types as dungeons)
{ const area = HREF.area; HREF.area = id => (isDungeon(AREAS[id]) ? HREF.dungeon(id) : area(id)); }
// our own pages name what they show: builds?meta, storylines?prophecies&m=28
const buildHref = id => "builds?" + encodeURIComponent(id);
const STORYLINE = { 1: "prophecies", 2: "factions", 3: "nightfall", 4: "eotn" };  // campaign -> its storyline's name
const storylineHref = (c, more) => `storylines?${STORYLINE[c]}${more ? "&" + new URLSearchParams(more) : ""}`;
// a thing's page there: VIEWS[key] = { find(id), title(x), html(x), after(el, x) }, from area.js, mission.js and the rest
const VIEWS = {};
const skillIcon = (id, cls = "sk-ic") => `<img class="${cls}" src="img/skills/${id}.jpg" alt="" loading="lazy" onerror="this.remove()">`;
// a hero as players call it in running text: its short name where it has one (MoW, Keiran), else its name
const heroShort = h => h.short || h.name;
// a mission as links and buttons name it: the name it's known by where the name runs too long for a line
// (G.O.L.E.M.), else its name; and as players call it where room is tight: its short name (Vizunah, THK), else that
const missionKnown = m => m.known || m.name;
const missionShort = m => m.short || missionKnown(m);
const LINK = {
  area: (id, label) => (AREAS[id] ? `<a href="${HREF.area(id)}">${esc(label ?? AREAS[id].name)}</a>` : esc(label ?? "")),
  mission: (id, label) => (MISSIONS[id] ? `<a href="${HREF.mission(id)}"${MISSIONS[id].known && label == null ? ` title="${esc(MISSIONS[id].name)}"` : ""}>${esc(label ?? missionKnown(MISSIONS[id]))}</a>` : LINK.area(id, label)),
  quest: (id, label) => (QUESTS[id] ? `<a href="${HREF.quest(id)}">${esc(label ?? QUESTS[id].name)}</a>` : esc(label ?? "")),
  // (a hero in running text goes by its short name; label for the full one)
  hero: (id, label) => (HEROES[id] ? `<a href="${HREF.hero(id)}">${esc(label ?? heroShort(HEROES[id]))}</a>` : esc(label ?? "")),
  boss: (id, label) => (CREATURES[id] ? `<a href="${HREF.boss(id)}">${esc(label ?? CREATURES[id].name)}</a>` : esc(label ?? "")),
  skill: (id, icon = true, label) => {
    const s = SKILLS[id];
    return s ? `<a class="skill-link${s.elite ? " elite" : ""}" href="${HREF.skill(id)}" style="--pc:${profVar(s.profession)}">${icon ? skillIcon(id, "sk-ic sm") : ""}${esc(label ?? s.name)}</a>` : esc(label ?? "");
  },
};
// an area or mission, linked to whichever page it has
const whereLink = id => (MISSIONS[id] ? LINK.mission(id) : LINK.area(id));
// A storyline's steps, missions ("m28") and quests ("q100023") alike, and what stands before and after each: its edges,
// or (a storyline in parts, Eye of the North) the rows of its part: a row leads to the next, the start's last row to
// each parallel part's first, each of those's last to the first of "All together". "Leads to" on a mission's and a
// quest's page is this, so following it step by step reaches the storyline's end.
const storyKey = n => (n.mission != null ? `m${n.mission}` : `q${n.quest}`);
const storySteps = s => [...(s.nodes || []), ...(s.parts || []).flatMap(p => p.steps)];
const storyEdges = s => {
  if (s.edges_) return s.edges_;
  const es = (s.edges || []).map(([a, b, inferred]) => ({ from: storyKey(a), to: storyKey(b), inferred }));
  const rows = p => p.steps.reduce((r, n) => (r.length && r.at(-1)[0].row === n.row ? r.at(-1).push(n) : r.push([n]), r), []);
  const join = (a, b) => { for (const x of a || []) for (const y of b || []) es.push({ from: storyKey(x), to: storyKey(y) }); };
  const parts = (s.parts || []).map(p => ({ part: p.part, rows: rows(p) }));
  const start = parts.find(p => p.part === "Start"), end = parts.find(p => p.part === "All together");
  for (const p of parts) { p.rows.forEach((r, i) => i && join(p.rows[i - 1], r));
    if (p !== start && p !== end) { join(start?.rows.at(-1), p.rows[0]); join(p.rows.at(-1), end?.rows[0]); } }
  return Object.defineProperty(s, "edges_", { value: es }).edges_;
};
// the storyline a step is in, and the steps before and after it there (null when it's in none)
const storyNear = k => {
  const s = (QUESTDATA?.storylines || []).find(s => storySteps(s).some(n => storyKey(n) === k)); if (!s) return null;
  const es = storyEdges(s);
  return { story: s, prev: es.filter(e => e.to === k).map(e => e.from), next: es.filter(e => e.from === k).map(e => e.to) };
};
const storyLink = k => (k[0] === "m" ? whereLink(+k.slice(1)) : LINK.quest(+k.slice(1)));
// The strip under a mission's and a quest's title: the steps before it on the left, the steps after it on the right,
// and its place in the storyline between them. The same on both pages and above their columns, so stepping through a
// story finds the next link where the last one was. (prev, next: links as HTML; href: the storyline, at this step)
const storyStripHTML = (prev, next, href) => (prev.length || next.length || href ? `<nav class="stp" aria-label="Before and after">
  <div class="stp-side">${prev.length ? `<small>After</small><span>${prev.join(", ")}</span>` : ""}</div>
  ${href ? `<a class="stp-in" href="${href}">In the storyline →</a>` : "<span></span>"}
  <div class="stp-side stp-next">${next.length ? `<small>Leads to</small><span>${next.join(", ")}</span>` : ""}</div></nav>` : "");
// What a quest leads to: its next steps (the storyline's, or its own next quests), then the missions it belongs to or
// opens that aren't among them; a quest named as one of those missions gives way to it (the same thing, said once).
const questLeads = (q, next) => {
  const ms = [...new Set([...(q.missions || []), ...(q.next_missions || [])])].map(i => `m${i}`).filter(k => !next.includes(k));
  return [...next.filter(k => k[0] === "m" || !ms.some(m => MISSIONS[m.slice(1)]?.name === QUESTS[k.slice(1)]?.name)), ...ms];
};
const heroChip = h => `<a href="${HREF.hero(h.id)}"><img class="ip" src="${profImg(h.profession)}" alt=""> ${esc(h.name)}</a>`;

/* Hand-written text: {skill:id} (with icon), {skillname:id}, {area:id}, {mission:id}, {quest:id}, {hero:id},
   {page:href|text}, {ext:href|text}, and {why:phrase|explanation}: the phrase marked, with a small "?", the explanation
   (the theory behind it) shown on hover. html: the text is HTML already (the events'), not plain. */
const text = (t, html = false) => (html ? String(t ?? "") : esc(t))
  .replace(/\{skill:(\d+)\}/g, (_, i) => LINK.skill(i))
  .replace(/\{skillname:(\d+)\}/g, (_, i) => LINK.skill(i, false))
  .replace(/\{area:(\d+)\}/g, (_, i) => LINK.area(i))
  .replace(/\{mission:(\d+)\}/g, (_, i) => LINK.mission(i))
  .replace(/\{quest:(\d+)\}/g, (_, i) => LINK.quest(i))
  .replace(/\{hero:(\d+)\}/g, (_, i) => LINK.hero(i))
  .replace(/\{page:([^|}]+)\|([^}]+)\}/g, (_, href, t) => `<a href="${href}">${t}</a>`)
  .replace(/\{ext:([^|}]+)\|([^}]+)\}/g, (_, href, t) => `<a href="${href}" target="_blank" rel="noopener">${t}</a>`)
  .replace(/\{why:([^|}]+)\|([^}]+)\}/g, (_, t, w) => `<span class="why" tabindex="0" data-tip="${w}">${t}<sup>?</sup></span>`);

/* A skill description, its <gray> parts (values at other ranks) dimmed. */
const richText = s => esc(s).replace(/&lt;gray&gt;(.*?)&lt;\/gray&gt;/g, '<span class="gray">$1</span>');

/* The abbreviations players search with ("fow", "sos"), for a thing of a kind: skills, areas, regions, ... */
const aliasText = (kind, id) => (ALIASES[kind]?.[id] || []).join(" ");

/* ---------- search boxes and highlighting ---------- */
function highlight(t, ts) {
  const html = esc(t);
  if (!ts.length) return html;
  const folded = fold(t), marks = [];
  for (const w of ts) for (let i = folded.indexOf(w); i >= 0; i = folded.indexOf(w, i + w.length)) marks.push([i, i + w.length]);
  if (!marks.length || folded.length !== t.length) return html;
  marks.sort((a, b) => a[0] - b[0]);
  let out = "", pos = 0;
  for (const [a, b] of marks) {
    if (a < pos) continue;
    out += esc(t.slice(pos, a)) + "<mark>" + esc(t.slice(a, b)) + "</mark>";
    pos = b;
  }
  return out + esc(t.slice(pos));
}
// the browser's Back and Forward keys (Cmd-arrow on a Mac, Alt-arrow elsewhere) work in an empty search box too: focused on
// arriving, the box would otherwise swallow them as "to the start of the line" (with text in it, they do that)
document.addEventListener("keydown", e => {
  if ((e.key !== "ArrowLeft" && e.key !== "ArrowRight") || !(e.metaKey || e.altKey) || e.ctrlKey || e.shiftKey) return;
  const el = document.activeElement;
  if (el?.tagName !== "INPUT" || !/^(search|text)$/.test(el.type) || el.value) return;
  e.preventDefault(); if (e.key === "ArrowLeft") history.back(); else history.forward();
});
// "/" focuses the box, Escape clears it
function searchKeys(input, onChange) {
  document.addEventListener("keydown", e => {
    if (e.key === "/" && !/INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName)) { e.preventDefault(); input.focus(); input.select(); }
    else if (e.key === "Escape" && document.activeElement === input && input.value) { input.value = ""; onChange(); }
  });
}
// a row of toggle chips: a click picks one, Ctrl/Cmd/Shift-click adds to the pick
function chipToggle(el, set, onChange) {
  el.addEventListener("click", e => {
    const b = e.target.closest("[data-v]");
    if (!b) return;
    const v = b.dataset.v;
    if (e.metaKey || e.ctrlKey || e.shiftKey) set.has(v) ? set.delete(v) : set.add(v);
    else if (set.size === 1 && set.has(v)) set.clear();
    else { set.clear(); set.add(v); }
    syncChips(el, set);
    onChange();
  });
}
const syncChips = (el, set) => { for (const b of el.children) b.setAttribute("aria-pressed", set.has(b.dataset.v)); };

/* ---------- the page frame ---------- */
function headerHeight() { return document.querySelector("header.top")?.offsetHeight || 0; }
/* Keeps a sticky column header right below the sticky filter bar. */
function stickHeadBelowFilters() {
  const area = () => { $("head").style.top = headerHeight() + $("filters").offsetHeight + "px"; };
  area();
  window.addEventListener("resize", area);
}
function onReady(f) { if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", f); else f(); }
onReady(() => {
  // sticky bars below the top bar read its height from --hdr-h
  const set = () => document.documentElement.style.setProperty("--hdr-h", headerHeight() + "px");
  set();
  window.addEventListener("resize", set);
  // on narrow screens the top bar's links scroll sideways: bring the current page's link into view
  const cur = document.querySelector('nav.pages a[aria-current="page"]'), nav = cur?.parentElement;
  if (cur && nav.scrollWidth > nav.clientWidth) nav.scrollLeft = cur.offsetLeft - (nav.clientWidth - cur.offsetWidth) / 2;
  // pages are linked without ".html"; an old ".html" address drops it from the address bar
  const m = location.protocol.startsWith("http") && location.pathname.match(/^(.*\/)([\w-]+)\.html$/);
  if (m) history.replaceState(history.state, "", m[1] + (m[2] === "index" ? "" : m[2]) + location.search + location.hash);
});
// a copy button: data-copy holds the text; the label says "Copied" for a moment
document.addEventListener("click", e => {
  const b = e.target.closest("[data-copy]");
  if (!b) return;
  navigator.clipboard?.writeText(b.dataset.copy).then(() => {
    // (an icon button: lit for a moment instead)
    if (b.classList.contains("bd-copyp")) { b.classList.add("copied"); setTimeout(() => b.classList.remove("copied"), 1500); return; }
    const was = b.innerHTML;
    b.textContent = "Copied";
    setTimeout(() => { b.innerHTML = was; }, 1500);
  });
});

// the elites a boss carries at a place: a boss with several versions (creatures.js bars: {level, elites, areas}) has
// the elites of the version in that area; else (one version, or the area not in any bar) all its elites. A mission
// is asked by the map id it is played on (missions.js keys), as its bars list it
const barAt = (c, areaId) => (areaId == null ? undefined : (c?.bars || []).find(b => b.areas?.includes(+areaId)));
const eliteAt = (creatureId, areaId) => { const c = CREATURES[creatureId]; return c ? (barAt(c, areaId)?.elites ?? c.elites ?? []) : []; };

/* Every boss: a creature a mission or an area names as a boss, one an elite is captured from, or one whose spots we
   know (data/bosses.js), with where it is;
   made the first time it's asked for */
let BOSS;
function bossTable() {
  if (BOSS) return BOSS;
  BOSS = new Map();
  const bossOf = id => BOSS.get(id) || BOSS.set(id, Object.assign(CREATURES[id], { id, where: new Set(), levels: new Set(), _eliteIds: new Set(CREATURES[id].elites || []) })).get(id);
  for (const s of Object.values(SKILLS)) for (const a of s.acquisition || []) if (a.capture && CREATURES[a.capture]) {
    const b = bossOf(a.capture);
    if (s.elite) b._eliteIds.add(s.id);
    if (a.area != null) b.where.add(a.area);
  }
  for (const l of Object.values(AREAS)) for (const id of l.bosses || []) if (CREATURES[id]) bossOf(id).where.add(l.id);
  // the Zaishen bounties' and the Wanted targets, where the bounty sends you (a dungeon: the boss at its end)
  for (const r of CALENDAR?.rotations || []) if (["zaishen-bounty", "wanted"].includes(r.key)) for (const e of r.entries) if (CREATURES[e.creature]) {
    // (a target standing for others, creatures.js of: they too)
    for (const b of [e.creature, ...(CREATURES[e.creature].of || []).filter(i => CREATURES[i])].map(bossOf)) if (e.area != null && (AREAS[e.area] || MISSIONS[e.area])) b.where.add(e.area);
  }
  // ours: the bosses whose spots we know (data/bosses.js), in the areas the spots are in
  for (const [id, ss] of Object.entries(data("GW_BOSS_SPOTS")?.spots || {})) if (CREATURES[id]) for (const [a] of ss) bossOf(+id).where.add(a);
  for (const m of Object.values(MISSIONS)) for (const x of m.bosses || []) if (CREATURES[x.creature]) {
    const b = bossOf(x.creature);
    b.where.add(m.id);
    if (x.level) b.levels.add(x.level[1] ? `${x.level[0]} (${x.level[1]})` : String(x.level[0]));
  }
  // a bounty's joint target (creatures.js of: the bosses it is made of): their elites, places and levels are its own
  for (const b of [...BOSS.values()]) for (const m of (b.of || []).map(i => BOSS.get(i)).filter(Boolean))
    for (const k of ["_eliteIds", "where", "levels"]) m[k].forEach(v => b[k].add(v));
  for (const b of BOSS.values()) {
    // without a profession of its own, a boss is taken to be of its elite's (a joint target: of none, unless they agree)
    const ps = [...new Set([...(b.of || []).map(i => BOSS.get(i)?.profession), ...[...b._eliteIds].map(id => SKILLS[id]?.profession)].filter(Boolean))];
    b.prof = b.profession || (b.of && ps.length > 1 ? 0 : ps[0]) || 0;
    b._elites = [...b._eliteIds].map(id => SKILLS[id]).filter(s => s?.elite).sort((x, y) => cmpStr(x.name, y.name));
    b._where = [...b.where].filter(i => AREAS[i] || MISSIONS[i]).sort((x, y) => cmpStr(areaName(x), areaName(y)));
    b.camps = new Set(b._where.map(i => campaignOf(AREAS[i]) ?? missionCampaign(MISSIONS[i])).filter(c => c != null));
    b._k = fold([b.name, ...b._elites.map(s => s.name), ...b._where.map(areaName)].join(" | "));
  }
  return BOSS;
}

/* ---------- rotations: entry k of a cycle is active from start + k * period (unix seconds) ---------- */
const ROTATIONS = Object.fromEntries((CALENDAR?.rotations || []).map(r => [r.key, r]));
const BONUSES = CALENDAR?.bonuses || {}, EVENTS = CALENDAR?.events || {};
// our own write-up of the bonuses and events (what they do, tips, what not to miss) from data/calendar.js, where loaded
for (const [part, all] of [["bonuses", BONUSES], ["events", EVENTS]])
  for (const [i, n] of Object.entries(data("GW_CALENDAR_NOTES")?.[part] || {})) Object.assign(all[i] || {}, n);
// Nicholas the Traveler's weeks get their spot and starting outposts (at, from) from our own data/nicholas.js, where loaded
for (const [i, s] of Object.entries(data("GW_NICHOLAS")?.spots || {})) Object.assign(ROTATIONS["nicholas-traveler"]?.entries[i] || {}, s);
const Rotation = {
  period(r, t = Date.now()) { return Math.floor((t / 1000 - r.start) / r.period); },
  entry(r, k) { const n = r.entries.length; return r.entries[((k % n) + n) % n]; },
  startsAt(r, k) { return (r.start + k * r.period) * 1000; },
  current(r, t = Date.now()) { return Rotation.entry(r, Rotation.period(r, t)); },
  endsAt(r, t = Date.now()) { return Rotation.startsAt(r, Rotation.period(r, t) + 1); },
};
// what a rotation entry names, as text and as a link
const entryName = e => (e.item || (e.creature && CREATURES[e.creature]?.name) || (e.quest && QUESTS[e.quest]?.name)
  || (e.bonus && BONUSES[e.bonus]?.name) || (e.mission && (MISSIONS[e.mission]?.name || areaName(e.mission))) || (e.area && areaName(e.area)) || e.name || "");
// the dungeons ticked done: the Eye of the North's (Secret Lair of the Snowmen too; not Destruction's Depths, a mission,
// nor the Piken Square ones)
const isTickedDungeon = id => USER_ALL_V3.dungeons.includes(+id);
// a mission or dungeon ("missions" or "dungeons") the picked character hasn't completed: † in normal mode, ‡ in hard mode
/* A thing a character's goals still need (mytitles.js goalNeed: a mission or dungeon not done in NM or HM, an area not
   vanquished, a bonus week's titles not maxed): its link styled so (class todo), with who needs it and what on hover.
   Nothing when no character has a goal that needs it. need(kind, id) gives the rows, [character, what]. */
function need(kind, id) {
  const cs = goalChars(); if (!cs?.length) return [];
  // (a bonus week: the titles it doubles that a character's goals are after; and, first, the accounts whose own goals
  // are after one of its account titles: a row for the account, not for each of its characters)
  if (kind === "bonus") { const o = User.data(); if (typeof goalsLeft !== "function") return [];
    return [...o.accounts.map(a => [{ name: accountName(a), acctRow: true }, bonusAcctNeeds(id, a).join("; ")]),
      ...cs.map(c => [c, bonusNeeds(id, c, o).map(x => x.replace(/^.* hasn't maxed the /, "").replace(/ titles?$/, "")).join("; ")])].filter(([, x]) => x); }
  // (a need said short: "NM, HM" for a mission or dungeon; vanquish and elite needs have no words, " ")
  return cs.map(c => [c, NEEDS[kind](c, id)]).filter(([, x]) => x).map(([c, x]) => [c, x.trim()]);
}
// the hover card's rows: each character with its profession and what it still needs, kept on the link (data-todo); its
// account's name too, the rows grouped under it (with more than one account); and the modes shown after its name
const acctOf = c => { const o = User.broken() ? null : User.data(); return o && o.accounts.length > 1 ? accountName(o.accounts.find(a => a.id === c.account) || { id: c.account }) : ""; };
// (an account's own row, a bonus week's: its name alone, no profession, under no account)
const todoRows = rows => esc(JSON.stringify(rows.map(([c, x]) => (c.acctRow ? [c.name, null, x, "", []] : [c.name, c.profession || 0, x, acctOf(c), nameModes(c)]))));
// a link, styled as a thing to do when any character's goals need it (the picked character or another: one green), with the
// card naming them on hover
const todoClass = () => "todo";
const todoLink = (html, kind, id) => { const rows = need(kind, id); return rows.length ? html.replace(/^<a /, `<a class="${todoClass(rows)}" data-todo="${todoRows(rows)}" `) : html; };
// the Character column's head, in the lists of characters (Characters, Birthdays): the no-profession icon over the
// rows' profession icons, sorting by profession (in the game's order; none last), then "Character" over the names
const charHeadHTML = (t, sortBy, sortDir) => { const ar = k => `<span class="sort-ar"${sortBy === k ? "" : " hidden"}>${sortDir > 0 || sortBy !== k ? "▴" : "▾"}</span>`;
  return `<th class="tb-char"><button type="button" class="tb-char-prof" data-sort="prof" data-tip="Sort by profession" aria-label="Sort by profession"><img src="${profImg(0)}" alt="">${ar("prof")}</button><button type="button" data-sort="name">${t}${ar("name")}</button></th>`; };
/* Congratulations: a card when a change to a character (a tick, or a title of its own marked by hand) maxes a title
   that comes from its ticks (TITLE_CARDS: the Skill Hunter, Protector, Guardian and Vanquisher ones and their three
   Legendary ones; not Master of the North, its points only near the game's) or lifts its Kind of a Big Deal rank. One
   card, for the character: what was maxed, the new rank if any, and how many of the 30 titles to God Walking Amongst
   Mere Mortals it now has. Nothing where the titles can't be worked out (mytitles.js or one of the game's lists it
   needs not loaded). Ticked off and on again, it comes again. Gone after a while, or on a click. */
const TITLE_CARDS = [24, 26, 28, 13, 14, 19, 35, 36, 37, 25, 27, 29, 32, 31, 33];
// what the card compares, before and after: the titles of TITLE_CARDS maxed, the Kind of a Big Deal rank, the titles maxed
const titleMarks = (c, o) => (typeof titleMaxed === "function" && data("GW_TITLES") && SKILLDATA && GROUND && data("GW_MISSIONS")
  ? { maxed: TITLE_CARDS.filter(id => titleMaxed(id, c, o)), rank: titleRankOf(TITLES[10], c, o), n: titlesMaxed(c, o) } : null);
let titleCardEl = null, titleCardOff = 0;
function titleCard(was, c, o) {
  const now = was && titleMarks(c, o); if (!now) return;
  const got = now.maxed.filter(id => !was.maxed.includes(id)), up = now.rank > was.rank;
  if (!got.length && !up) return;
  const all = titleMax(TITLES[10]) * 5, names = TITLES[10].rank_names || [];
  titleCardEl ??= Object.assign(document.createElement("button"), { type: "button", className: "ttl-card", onclick: () => { titleCardEl.hidden = true; } });
  titleCardEl.setAttribute("aria-live", "polite");
  if (!titleCardEl.isConnected) document.body.append(titleCardEl);
  titleCardEl.innerHTML = `<span class="ttl-card-who">${esc(c.name)}</span>`
    + (got.length ? `<b>${got.map(id => esc(TITLES[id].name)).join(" · ")}</b><span class="ttl-card-said">${got.length === 1 ? "Title" : "Titles"} maxed</span>` : "")
    + (up ? `<b class="ttl-card-rank">${esc(names[now.rank - 1] || TITLES[10].name)}</b><span class="ttl-card-said">Kind of a Big Deal, rank ${now.rank}</span>` : "")
    + `<span class="ttl-card-count">${now.n >= all ? `${all} of ${all} titles: ${esc(names[names.length - 1] || "")}` : `${now.n} of ${all} to ${esc(names[names.length - 1] || "the last rank")}`}</span>`;
  titleCardEl.hidden = false;
  clearTimeout(titleCardOff); titleCardOff = setTimeout(() => { titleCardEl.hidden = true; }, 9000);
}
// a page's note as a list item
const noteLi = n => `<li>${n}</li>`;
// [data-todo] (or [data-note], [data-list], [data-reward]): a card below the pointer, "Still needed by", a row per
// character with its profession; the note (a quick star's, QUICK, in the star's colour); a titled list of characters
// (QUICK_LIST: who Augury Rock is available for, the Canthan characters), one a line; with data-plain, the note alone,
// small and plain; a Zaishen quest's reward (data-reward, common.js coinLines) first, a star's total (data-after) last. The card never goes past the window: cut off at its foot when the list is that long
{
  let card = null;
  const show = (el, e) => {
    card ??= Object.assign(document.createElement("div"), { className: "todo-card", role: "tooltip" });
    if (!card.isConnected) document.body.append(card);
    let rows = []; try { rows = JSON.parse(el.dataset.todo); } catch { /* none */ }
    const note = el.dataset.note || "";
    let list = null; try { list = JSON.parse(el.dataset.list); } catch { /* none */ }
    // (what a row needs: hard mode set apart from normal mode, in red)
    const modes = x => esc(x).split(", ").map(t => (t === "HM" ? '<i class="todo-hm">HM</i>' : t)).join(", ");
    // (the rows by account, each set under its account's name, when the rows carry one)
    const chars = rows => { let last = null; return rows.map(([n, p, x, a, m]) => `${a && a !== last ? `<div class="acct">${esc(last = a)}</div>` : ""}<div>${p == null ? "" : `<img src="${profImg(p)}" alt="">`}<span class="ch-name">${esc(n)}${modeIcons(m || [])}</span>${x ? `<span class="dim">${modes(x)}</span>` : ""}</div>`).join(""); };
    card.classList.toggle("plain", el.dataset.plain != null);
    card.classList.toggle("qcard", el.classList.contains("qstar"));
    card.classList.toggle("noneed", !rows.length && !note);
    card.innerHTML = (el.dataset.reward ? `<b class="reward">Reward</b>${el.dataset.reward}` : "")
      + (rows.length ? `<b class="need">Still needed by</b>${chars(rows)}` : "")
      + (note ? `<b class="free">${esc(note)}</b>` : "")
      + (list?.rows?.length ? `<b class="list">${esc(list.t)}</b>${chars(list.rows)}` : "")
      + (el.dataset.after || "");
    card.hidden = false;
    // (a Zaishen reward's coins: the bonus week that doubles them, lit where the page lists it)
    if ((el.dataset.reward || el.dataset.after) && el.dataset.bonus) for (const a of document.querySelectorAll(`a[data-bonus="${el.dataset.bonus}"]`)) a.classList.add("lit");
    const r = el.getBoundingClientRect(), w = card.offsetWidth, h = card.offsetHeight, x = e?.clientX ?? r.left + r.width / 2;
    card.style.left = `${Math.max(4, Math.min(innerWidth - w - 4, x - 16))}px`;
    card.style.top = `${Math.max(4, r.bottom + 8 + h > innerHeight ? r.top - h - 8 : r.bottom + 8)}px`;
  };
  const hide = () => { if (card) card.hidden = true; for (const a of document.querySelectorAll("a.lit")) a.classList.remove("lit"); };
  addEventListener("mouseover", e => { const el = e.target.closest?.("[data-todo], [data-note], [data-list], [data-reward]"); if (el) show(el, e); });
  addEventListener("focusin", e => { const el = e.target.closest?.("[data-todo], [data-note], [data-list], [data-reward]"); if (el) show(el); });
  addEventListener("mouseout", e => { if (e.target.closest?.("[data-todo], [data-note], [data-list], [data-reward]")) hide(); });
  addEventListener("focusout", e => { if (e.target.closest?.("[data-todo], [data-note], [data-list], [data-reward]")) hide(); });
  addEventListener("scroll", hide, true);
}
// [data-tip]: its text in a tooltip at once, above it (below near the top of the window), on hover or keyboard focus
// ([data-tip-html]: markup instead, our own: the coins' lines with their icon; [data-tip-wide]: as wide as its lines, none broken)
{
  let tip = null;
  const show = el => {
    tip ??= Object.assign(document.createElement("div"), { className: "tip", role: "tooltip" });
    if (!tip.isConnected) document.body.append(tip);
    if (el.dataset.tipHtml !== undefined) tip.innerHTML = el.dataset.tipHtml; else tip.textContent = el.dataset.tip;
    tip.classList.toggle("wide", el.dataset.tipWide !== undefined);
    tip.hidden = false;
    const r = el.getBoundingClientRect(), w = tip.offsetWidth, h = tip.offsetHeight;
    tip.style.left = `${Math.max(4, Math.min(innerWidth - w - 4, r.left + r.width / 2 - w / 2))}px`;
    tip.style.top = `${r.top - h - 6 < 4 ? r.bottom + 6 : r.top - h - 6}px`;
  };
  const hide = () => { if (tip) tip.hidden = true; };
  // (a click hides it too: a link that redraws the page in place takes what it was on away, with no leaving it)
  addEventListener("click", hide, true);
  for (const [on, off] of [["mouseover", "mouseout"], ["focusin", "focusout"]]) {
    addEventListener(on, e => { const el = e.target.closest?.("[data-tip], [data-tip-html]"); if (el) show(el); });
    addEventListener(off, e => { if (e.target.closest?.("[data-tip], [data-tip-html]")) hide(); });
  }
  addEventListener("scroll", hide, true);
}
// the weekly PvE bonuses that double a title's points, and those titles (Faction Support: Luxon's only, the one
// farmed; not Extra Luck's); the titles the picked character, or its account, hasn't maxed, said of a bonus
// (titleKept, mytitles.js)
const BONUS_TITLES = { 2: [17, 20], 5: [38, 39, 40, 41], 8: [6] };
const andList = xs => (xs.length < 2 ? xs.join("") : `${xs.slice(0, -1).join(", ")} and ${xs.at(-1)}`);
// (the character's own titles, while a goal of its is after them; several bonuses at once, as a list of ids)
function bonusNeeds(id, c, o) {
  if (typeof titleKept !== "function") return [];
  const left = [id].flat().flatMap(b => BONUS_TITLES[b] || []).map(t => TITLES[t]).filter(t => t && t.scope === "character" && titleKept(t, c, o) < titleMax(t)
    && goalsLeft(c, o).some(g => (g.titles || []).includes(t.id)));
  return left.length ? [`${c.name} hasn't maxed the ${andList(left.map(t => t.own_name || t.name))} title${left.length > 1 ? "s" : ""}`] : [];
}
// (an account's: the titles of the bonus that a goal it has picked (ACCT_GOALS) is still after. A goal after one of a
// pair, Kurzick or Luxon: while neither is maxed, the side it is further along on, with its rank; even: the bonus's own)
function bonusAcctNeeds(id, a) {
  if (typeof titleMax !== "function") return [];
  const ts = [id].flat().flatMap(b => BONUS_TITLES[b] || []), rank = t => a.titles?.[t] || 0, maxed = t => rank(t) >= titleMax(TITLES[t]), said = t => TITLES[t].own_name || TITLES[t].name;
  return ACCT_GOALS.filter(g => (a.goals || []).includes(g.id)).flatMap(g => {
    const own = (g.titles || []).filter(t => ts.includes(t) && TITLES[t]?.scope === "account" && !maxed(t)).map(said);
    if (!g.any?.some(t => ts.includes(t)) || g.any.some(maxed)) return own;
    const best = [...g.any].sort((x, y) => rank(y) - rank(x) || ts.includes(y) - ts.includes(x))[0];
    return [...own, `${said(best)}: rank ${rank(best)} of ${titleMax(TITLES[best])}`]; });
}
// a character as a pill linking to Characters (with it picked: data-go, handled below), a note inside it
// a character's name for a page, with the icons of the modes it plays by after it (pre-Searing, Melandru's Accord, Dhuum's Covenant)
const NAME_MODES = { presearing: "Pre-Searing", melandru: "Melandru's Accord", dhuum: "Dhuum's Covenant" };  // (header.js has a copy)
const nameModes = c => Object.keys(NAME_MODES).filter(m => (c.modes || []).includes(m));
const modeIcons = ms => ms.map((m, i) => `${i ? "" : " "}<img class="ch-mel" src="img/modes/${m}.png" alt="${esc(NAME_MODES[m])}" title="${esc(NAME_MODES[m])}">`).join("");
const nameIcons = c => modeIcons(nameModes(c));
// (one piece, so a flex row keeps the space between the name and the icons)
const charLabel = c => `<span class="ch-name">${esc(c.name)}${nameIcons(c)}</span>`;
const charPill = (c, x = "") => `<a class="c-pill" href="characters?char=${encodeURIComponent(c.name)}" data-go="${c.id}"><img src="${profImg(c.profession || 0)}" alt="">${charLabel(c)}${x ? `<span class="dim">${esc(x)}</span>` : ""}</a>`;
document.addEventListener("click", e => { const a = e.target.closest?.("[data-go]"); if (a && typeof User !== "undefined") User.pick(+a.dataset.go); });
// what a character's goals still need of a thing, said short ("" when nothing: done, or no goal of its is after it):
// a mission or dungeon not done in NM or HM (said which), an area not vanquished, an elite not captured, a Checklist
// item (an elite area not cleared), by its id (goalNeed, mytitles.js; nothing where that isn't loaded)
const modesLeft = (c, part, id) => { const d = c[part][id] || 0; return [!(d & 1) && "NM", !(d & 2) && "HM"].filter(Boolean).join(", "); };
const NEEDS = Object.fromEntries(["mission", "dungeon", "vanquish", "elite", "check"].map(k => [k, (c, id) => (typeof goalNeed === "function" ? goalNeed(k, c, id) : "")]));
// the characters whose needs the site lists (the to-do links, their hover cards, the pills on the pages): each
// asked by its goals; null with no progress kept
const goalChars = () => (User.broken() ? null : User.data().chars);
// any character picked from a list (a dialog: a search box over every character, by account):
// each account in a box of its own, the boxes side by side; a promise of its id, or null (Escape, Cancel, a click outside). cur: the one marked in the list
function pickChar(title, cur = null) {
  if (asking || User.broken()) return Promise.resolve(null);
  const o = User.data(), back = document.activeElement, d = document.createElement("dialog");
  d.className = "ask pc"; d.setAttribute("aria-labelledby", "ask-t");
  d.innerHTML = `<b id="ask-t">${esc(title)}</b><input type="search" class="ask-input" placeholder="Search by name, profession or account…" aria-label="Search the characters" autocomplete="off"><div class="pc-list"></div><div class="ask-btns"><button type="button" class="u-btn" data-ask="0">Cancel</button></div>`;
  const inp = d.querySelector("input"), list = d.querySelector(".pc-list");
  // an account's box is one column of its characters; the dialog as wide as the boxes side by side, four at most (more
  // accounts: the short ones one under another)
  const wide = Math.min(4, o.accounts.length);
  d.style.width = `${Math.max(2, wide) * 212 + 72}px`;
  const draw = () => { const q = inp.value.trim().toLowerCase();
    // (each box to the column standing shortest so far, by its lines: a long account alone, the short ones stacked)
    const cols = Array.from({ length: wide }, () => ({ h: 0, html: "" }));
    for (const a of o.accounts) { const an = accountName(a), all = o.chars.filter(c => c.account === a.id);
      const cs = all.filter(c => !q || `${c.name} ${PROFS[c.profession] || ""} ${an}`.toLowerCase().includes(q));
      if (!cs.length) continue;
      const head = `<div class="pc-acct">${esc(an)}</div>`;
      const col = cols.reduce((m, c) => (c.h < m.h ? c : m));
      col.h += cs.length + 1.6;
      col.html += `<div class="pc-box">${head}<div class="pc-grp">${cs.map(c => `<button type="button" class="gchar${c.id === cur ? " cur" : ""}" data-pc="${c.id}"><img src="${profImg(c.profession)}" alt=""><span class="ch-name">${esc(c.name)}${nameIcons(c)}</span></button>`).join("")}</div></div>`; }
    list.innerHTML = cols.some(c => c.html) ? `<div class="pc-cols">${cols.map(c => `<div class="pc-col">${c.html}</div>`).join("")}</div>` : '<p class="dim pc-none">No character by that.</p>'; };
  draw(); document.body.append(d);
  const val = b => +b.dataset.pc;
  return asking = new Promise(res => {
    const done = v => { d.close(); d.remove(); asking = null; back?.focus?.(); res(v); };
    inp.addEventListener("input", draw);
    // (Enter: the first character listed; the arrows walk the list)
    d.addEventListener("keydown", e => { const bs = [...list.querySelectorAll("[data-pc]")], at = bs.indexOf(document.activeElement), first = list.querySelector(".gchar[data-pc]");
      if (e.key === "Enter" && e.target === inp && first) { e.preventDefault(); done(val(first)); }
      else if (e.key === "ArrowDown" && bs.length) { e.preventDefault(); bs[Math.min(at + 1, bs.length - 1)].focus(); }
      else if (e.key === "ArrowUp" && at >= 0) { e.preventDefault(); (bs[at - 1] || inp).focus(); } });
    d.addEventListener("click", e => { const b = e.target.closest("[data-pc]"), r = d.getBoundingClientRect();
      if (b) done(val(b));
      else if (e.target.closest("[data-ask]") || (e.target === d && (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom))) done(null); });
    d.addEventListener("cancel", e => { e.preventDefault(); done(null); });
    d.showModal(); inp.focus();
    // (as tall as all of them, up to its most: a search leaves it that tall)
    list.style.height = `${list.offsetHeight}px`;
  });
}
globalThis.pickChar = pickChar;
// on a mission's, area's, dungeon's or boss's page: the characters whose goals still need it (kind: of NEEDS), as pills, in
// a slot drawn again as the progress changes (a tick there, or in another tab)
const needPills = (kind, id) => { const who = (goalChars() || []).map(c => [c, NEEDS[kind](c, id)]).filter(([, x]) => x);
  return who.length ? `<span class="dim">Still needed by:</span> ${who.map(([c, x]) => charPill(c, x.trim())).join("")}` : ""; };
const needsLine = (kind, id) => `<p class="wb-needs" data-needs="${kind}:${id}">${needPills(kind, id)}</p>`;
addEventListener("userchange", () => { for (const p of document.querySelectorAll("[data-needs]")) { const [k, id] = p.dataset.needs.split(":"); p.innerHTML = needPills(k, k === "check" ? id : +id); }
});
// a daily that's quick or cheap, marked with a star after its name, the why on the star's hover; apart from whether a
// character's goals need it, which is the link's own colour: Augury Rock, the Doppelganger alone; Zen Daijun (the explorable
// area, 246), where a party of Canthan characters alone (An Unwelcome Guest done, Winds of Change not under way)
// vanquishes by killing or charming one animal, so your Canthan characters (not pre-Searing, whatever they
// aim at, vanquished it or not) are listed (QUICK_LIST); Nicholas Sandford's Charr Carving days, the chance to get rid of them
const QUICK = {
  mission: { 38: () => "Quick Zaishen mission: the Doppelganger" },
  sandford: { "Charr Carving": () => (preAccounts().length ? "Don't miss the chance to get rid of your Carvings" : "") },  // (no pre-Searing character: no star)
  vanquish: { 246: () => "1-kill Zaishen vanquish for a party of Canthan characters" },
  // (the Vanguard bounties: one boss; the annihilations are the slow ones, SLOW below)
  vanguard: { 101343: () => "Quick Vanguard quest: one boss", 101341: () => "Quick Vanguard quest: one boss", 101342: () => "Quick Vanguard quest: one boss" },
  // (the bounties with a name: the elite runs' ends, Rotscale)
  bounty: { 101916: () => "The baddest bounty ever", 101911: () => "Deldrimor heavy metal", 101380: () => "The Echovald wants you dead",
    101924: () => "12 go down, 420 come up", 101926: () => "A quarter of Anguish", 101903: () => "A quarter of Anguish", 101914: () => "A quarter of Anguish",
    101910: () => "A quarter of Anguish", 101899: () => "Frozen Soil, cold corpses", 101912: () => "The slaver gets what's coming" },
};
const quickNote = (kind, id) => QUICK[kind]?.[id]?.() || "";
// the slow ones, their link dimmed, the reason on hover: the Vanguard annihilations, six groups spread over the area
const SLOW = { vanguard: { 101338: "The slow Vanguard quest\nsix groups spread over the area", 101340: "The slow Vanguard quest\nsix groups spread over the area", 101339: "The slow Vanguard quest\nsix groups spread over the area" } };
const slowLink = (html, kind, id) => { const n = SLOW[kind]?.[id]; return n ? html.replace(/^<a /, `<a class="slow" data-note="${esc(n)}" data-plain `) : html; };
// a Vanguard quest's spots' colour, by its kind: a bounty red (a boss), a rescue blue (a person), an annihilation violet
// (gold is lost on the map's own outlines)
const VANGUARD_COLOR = { Bounty: "#e0564a", Rescue: "#5ab0f0", Annihilation: "#c878ff" };
const questSpots = q => q.spots?.map(s => ({ x: s.at[0], y: s.at[1], name: s.name, color: VANGUARD_COLOR[(q.name.match(/^Vanguard (\w+):/) || [])[1]] }));
// a Vanguard quest's link (text: its name, or a shorter one), starred or dimmed by which it is
const vanguardLink = (id, text) => slowLink(LINK.quest(id, text), "vanguard", id) + quickStar(quickNote("vanguard", id));
// the star's titled list of characters for its card (not pre-Searing): Augury Rock's Available for, the
// characters that did it in NM or HM, so can enter it; Zen Daijun's Canthan characters; the Charr Carvings' accounts
// with a pre-Searing character (no profession icon); nothing with none
const shownCharsOf = () => (User.broken() ? [] : User.data().chars.filter(c => !isPreSearing(c)));
const listAttr = l => (l?.rows.length ? ` data-list="${esc(JSON.stringify(l))}"` : "");
const charRows = cs => cs.map(c => [c.name, c.profession || 0, "", acctOf(c), nameModes(c)]);
const preAccounts = () => (User.broken() ? [] : User.data().accounts.filter(a => User.data().chars.some(c => c.account === a.id && isPreSearing(c))).map(a => [accountName(a), null]));
const QUICK_LIST = {
  mission: { 38: () => ({ t: "Available for", rows: charRows(shownCharsOf().filter(c => (c.missions[38] || 0) & 3)) }) },
  vanquish: { 246: () => ({ t: "Canthan characters", rows: charRows(shownCharsOf().filter(c => madeIn(c) === 2)) }) },
  sandford: { "Charr Carving": () => ({ t: "Accounts with a pre-Searing character", rows: preAccounts() }) },
};
const quickList = (kind, id) => QUICK_LIST[kind]?.[id]?.();
const quickStar = (note, list = "", after = "") => (note ? `<span class="qstar" data-note="${esc(note)}"${list}${after} tabindex="0" role="img" aria-label="${esc(note)}">&nbsp;✦</span>` : "");
// a to-do link (when a character's goals need it), the star after it (when it's quick), with its list and (a Zaishen quest's)
// total at its foot: the two apart
const quickLink = (html, kind, id, after = () => "") => { const l = quickList(kind, id); return todoLink(html, kind, id) + quickStar(quickNote(kind, id), listAttr(l), after(l?.rows.length || 0)); };
// a Zaishen vanquish of an area in one of the Vanquish Caravans (the guide, data/guides/caravans.json, fetched once): a
// wagon after its name, a link to the caravan's section, "In the ToA East caravan, step 7 of 18" on its hover (the steps
// vanquished, not walked). Marks laid before the guide has loaded are filled in then (CARAVANS: area id → {t, i, n, href})
let CARAVANS = null;
const caravanMark = id => { const c = CARAVANS?.[id]; if (!c) return CARAVANS ? "" : `<span class="cvn" data-area="${id}"></span>`;
  const note = `In the ${c.t} caravan\nstep ${c.i} of ${c.n}`;
  return `<a class="cvn" href="${c.href}" data-note="${esc(note)}" data-plain aria-label="${esc(note)}">&nbsp;</a>`; };
fetch("data/guides/caravans.json").then(r => r.json()).then(d => { CARAVANS = {};
  for (const s of d.sections) { const rows = s.blocks.find(b => b.rows)?.rows; if (!rows) continue;
    // (the caravan's tab: by its short label, as the guide's tabs are)
    const t = s.title.replace(/:.*| from .*/, "").replace(/^The /, ""), href = `guides?caravans&tab=${(s.tab || s.title).toLowerCase().replace(/[^a-z0-9]+/g, "-")}`, vs = rows.filter(r => !r.walk);
    vs.forEach((r, i) => { CARAVANS[r.area] ??= { t, i: i + 1, n: vs.length, href }; }); }
  for (const el of document.querySelectorAll("span.cvn[data-area]")) el.outerHTML = caravanMark(+el.dataset.area);
}, () => { CARAVANS = {}; });
// a Zaishen vanquish whose reputation a weekly bonus doubles (Elonian Support in Istan, Kourna, Vabbi and the Desolation:
// Sunspear and Lightbringer; Northern Support in the Eye of the North's four regions): a mark after its name, by when
// that week comes round, from the entry's day (at): a lightning bolt when it's that week ("do it now"), an hourglass
// otherwise ("take the quest now, do it then": the quest keeps); the bonus's row on the Rotations page on click. The
// note names the title the region feeds (REP_TITLE: region → [bonus, title id])
const REP_TITLE = { 12: [2, 17], 15: [2, 17], 13: [2, 20], 14: [2, 20], 17: [5, 38], 18: [5, 39], 19: [5, 41], 20: [5, 40] };
const repMark = (id, at = Date.now()) => { const [b, t] = REP_TITLE[AREAS[id]?.region] || [], r = ROTATIONS["weekly-pve"]; if (!b || !r) return "";
  const k = Rotation.period(r, at); let i = 0; while (Rotation.entry(r, k + i).bonus !== b) i++;
  const name = BONUSES[b]?.name || "", from = fmtMonDay.format(Rotation.startsAt(r, k + i)), what = `double ${TITLES[t]?.name || ""} reputation`;
  const note = i ? `Take now, vanquish ${weeksWord(i)} (${from})\n${what}` : `${name} this week\n${what}`;
  return `<a class="rep${i ? "" : " now"}" href="rotations${query({ bonus: b })}" data-note="${esc(note)}" data-plain aria-label="${esc(note)}">&nbsp;</a>`; };
// the party an explorable area is walked into with: the party size is the outpost's you leave from, and it stays
// through every portal (the game's and those we placed, data/routing.js, the Forgotten Guardian's crossing among
// them). So an area's own party is the biggest among the outposts it opens on to (the game's number for it where
// that's bigger), and bigger parties still come to it through other areas: {party, ups: [{party, from: [outpost
// ids]}, ...], a step up each, the nearest outposts of that size}. Outposts: their own number, no ups
let PARTY_REACH = null;
function partyReach(l) {
  if (!PARTY_REACH) { PARTY_REACH = {};  // area id → {party, best: {party → {d, from}}}
    const links = i => [...(AREAS[i]?.exits || []).map(e => e.to), ...Object.keys(data("GW_ROUTING")?.portals?.[i] || {}).map(Number)];
    for (const o of Object.values(AREAS)) if (isOutpost(o) && o.party) {
      const seen = new Set([o.id]), q = [[o.id, 0]];
      while (q.length) { const [i, d] = q.shift();
        for (const n of links(i)) { if (seen.has(n) || !AREAS[n] || isOutpost(AREAS[n])) continue; seen.add(n); q.push([n, d + 1]);
          const r = PARTY_REACH[n] ??= { party: AREAS[n].party || 0, best: {} };
          if (d === 0) r.party = Math.max(r.party, o.party);
          const b = r.best[o.party]; if (!b || d + 1 < b.d) r.best[o.party] = { d: d + 1, from: [o.id] }; else if (d + 1 === b.d) b.from.push(o.id); } } } }
  if (isOutpost(l) || !PARTY_REACH[l.id]) return { party: l.party, ups: [] };
  // (a step up only where its outposts are nearer than a bigger size's: party 6 from across the continent says nothing
  // when party 8 is two portals off)
  const r = PARTY_REACH[l.id], ps = Object.keys(r.best).map(Number).filter(p => p > r.party).sort((a, b) => a - b);
  return { party: r.party, ups: ps.filter(p => ps.every(q => q <= p || r.best[q].d > r.best[p].d)).map(p => ({ party: p, from: r.best[p].from })) };
}
/* A character's age, from what /age says. /age gives the age in whole days while the character is under two months
   old (two twelfths of the game's 365-day year: 60 days 20 hours), then in whole months: a reading of N at time t puts
   its making in [t − (N+1) units, t − N units], clipped to the ages that unit is used for. Only the range it can have
   been made in is kept ("bornBetween", to the second), each reading narrowing it to the piece it names. Its birthdays:
   every 365 days. */
const AGE_DAY = 864e5, AGE_MO = 365 / 12 * AGE_DAY, AGE_TWO = 2 * AGE_MO, AGE_YEAR = 365 * AGE_DAY;
// an age as said, of something made between lo and hi: "4 years" when the range leaves no doubt, "~4 years" when it
// may be 3 or 4 (by the middle); years from a year, months from a month, days below
const ageSaid = (lo, hi, now) => {
  const young = now - hi, old = now - lo, mid = (young + old) / 2;
  const [unit, word] = mid >= AGE_YEAR ? [AGE_YEAR, "year"] : mid >= AGE_MO ? [AGE_MO, "month"] : [AGE_DAY, "day"];
  const n = Math.floor(mid / unit), sure = Math.floor(young / unit) === Math.floor(old / unit);
  return `${sure ? "" : "~"}${n} ${word}${n === 1 ? "" : "s"}`;
};
// what /age can say at t for a character made somewhere in [lo, hi]: each reading (n in unit u: d days, m months) with
// the piece of the range it would leave (over a second: the ends are kept to the second), the youngest first. A range
// across the two-month mark gives both kinds, "60 days" and "2 months"
function ageReadings(lo, hi, t) {
  const out = [], add = (n, u, a, b) => { a = Math.max(a, lo); b = Math.min(b, hi); if (b - a > 1000) out.push({ n, u, lo: a, hi: b }); };
  const dLo = Math.max(lo, t - AGE_TWO);
  if (hi > dLo) for (let n = Math.floor((t - hi) / AGE_DAY); n <= Math.floor((t - dLo) / AGE_DAY); n++) add(n, "d", Math.max(t - (n + 1) * AGE_DAY, t - AGE_TWO), t - n * AGE_DAY);
  const mHi = Math.min(hi, t - AGE_TWO);
  if (mHi > lo) for (let n = Math.floor((t - mHi) / AGE_MO); n <= Math.floor((t - lo) / AGE_MO); n++) add(n, "m", t - (n + 1) * AGE_MO, Math.min(t - n * AGE_MO, t - AGE_TWO));
  return out.sort((a, b) => b.lo - a.lo);
}
const ageReadingSaid = r => `${r.n} ${r.u === "d" ? "day" : "month"}${r.n === 1 ? "" : "s"}`;
// the readings' boundaries move with time: one is at a character made X before now, X a whole day (under two months),
// the two-month mark, or a whole month. The next X past an age a: when a boundary reaches a character of that age
const ageNextX = a => (a < AGE_TWO ? Math.min((Math.floor(a / AGE_DAY) + 1) * AGE_DAY, AGE_TWO) : (Math.floor(a / AGE_MO) + 1) * AGE_MO);
// (the earliest a character can have been made: the game's release, 28 April 2005, with two months to spare)
const AGE_FIRST = Date.UTC(2005, 1, 28);
// a reading of n in unit u at t, on a range (none: any time from AGE_FIRST up to t): the range it leaves, [lo, hi] to the second (the
// earliest end down, the latest up), or null when /age couldn't say that now
function ageNarrow(made, n, u, t = Date.now()) {
  const [lo, hi] = made ? made.map(Date.parse) : [AGE_FIRST, t];
  const v = ageReadings(lo, hi, t).find(v => v.n === n && v.u === u);
  return v && [Math.floor(v.lo / 1000) * 1000, Math.ceil(v.hi / 1000) * 1000];
}
const ageIso = t => new Date(t).toISOString().slice(0, 19) + "Z";
// which third of its window an open one is in (a: ageAt's): 0 the first (too early: a reading most likely cuts little),
// 1 the middle (the time to ask: a reading cuts off a third at least), 2 the last (past it: to ask before it closes).
// (A boundary always inside, which no reading leaves: the middle)
const ageThird = (a, now) => (a.end === Infinity ? 1 : Math.min(2, Math.floor(3 * (1 - (a.end - now) / (a.hi - a.lo)))));
// how pressing asking /age is for a character now (the front page's present, a colour each): 3 a window open and in
// its last third; 2 one in its middle third; 1 a short window's middle third coming within AGE_SOON (one that lasts
// less than that: it could come and go unseen; a longer one needs no warning); 0 nothing
const AGE_SOON = 36e5;
function ageUrgency(c, now = Date.now()) {
  if (!c.bornBetween || Date.parse(c.bornBetween[1]) - Date.parse(c.bornBetween[0]) <= 6e4) return 0;
  const a = ageAt(c.bornBetween, now), W = a.hi - a.lo, third = a.inside ? ageThird(a, now) : 0;
  if (third) return third + 1;
  return W / 3 < AGE_SOON && (a.inside ? a.end - W : a.start) + W / 3 - now <= AGE_SOON ? 1 : 0;
}
// a character's range at a moment: its readings now; inside: a boundary within it, so a reading narrows it now, by side at least
// (the range less the largest piece); next: when a boundary is at its middle (the best check; past, when one inside
// has gone by it); start: when a reading starts to help (now, while inside); end: till when the one inside helps
// (never, with more than one); rising: the boundary nearest the middle still short of it; done: known to the minute
function ageAt(made, t = Date.now()) {
  const [lo, hi] = made.map(Date.parse), mid = (lo + hi) / 2;
  const readings = ageReadings(lo, hi, t), inside = readings.length > 1;
  const side = inside ? hi - lo - Math.max(...readings.map(v => v.hi - v.lo)) : 0;
  const near = readings.slice(1).map(v => v.hi).sort((a, b) => Math.abs(a - mid) - Math.abs(b - mid))[0];
  // (a boundary within a second of the latest-made end is reaching it now: the second the ends are kept to)
  const start = inside ? t : lo + ageNextX(t - lo - 1000);
  return { lo, hi, mid, readings, inside, side, done: hi - lo <= 6e4, rising: inside && near < mid,
    next: inside ? t + (mid - near) : start + (mid - lo), start,
    end: readings.length > 2 ? Infinity : inside ? t + (hi - near) : t };
}
/* The /age reading controls for a character (the Birthdays page's last column, the Edit tab's age box): what /age can
   say now, a button each when a few (held for a moment to set it, so a stray click does nothing), a box to type in
   when many (a wide range, or none yet); "nothing to learn yet" with one; "Known to the minute" once there. A reading
   set can be undone for five minutes (this page only, not kept). Watching a window, /age asked each minute: only
   the first reading and the one it turns into need setting; the second then offers "Just turned <the second>"
   (while its undo lasts), which narrows the range as the first reading set a minute before the second would have.
   The handlers below serve every page. */
const AGE_UNDO_FOR = 5 * 6e4, ageUndo = new Map();  // by character id: { made: the range before, until, said, ago: the reading offered as a minute before, at, saw: the reading set before it }
const ageSaw = new Map();  // by character id: the reading last set in this page load
// the range the offered reading leaves, when it fits and narrows it (else null); the full minute it leaves kept to
// 60 s (not the second or two more the ends' rounding adds), so it's known to the minute
const ageAgoRange = (c, u) => { const r = u?.ago && ageNarrow(c.bornBetween, u.ago.n, u.ago.u, u.at - 6e4);
  if (r && r[1] - r[0] > 6e4 && r[1] - r[0] <= 62e3) r[0] = r[1] - 6e4;
  return r && r[1] - r[0] < Date.parse(c.bornBetween[1]) - Date.parse(c.bornBetween[0]) ? r : null; };
function ageAddHTML(c, t = Date.now(), said = true) {  // (said: the readings led by "/age says"; off under a header saying so)
  const u = ageUndo.get(c.id); if (u && u.until <= t) ageUndo.delete(c.id);
  const box = ph => `<input type="text" class="age-box" data-age="${c.id}" maxlength="12" placeholder="${ph}" title="Type what /age says in the game for ${esc(c.name)}" aria-label="What /age says for ${esc(c.name)}"><button type="button" class="u-btn" data-age-add="${c.id}" title="Narrow when it was made by what you typed">Add</button>`;
  let main;
  if (!c.bornBetween) main = box("79 months");
  else {
    const [lo, hi] = c.bornBetween.map(Date.parse), vals = ageReadings(lo, hi, t);
    main = hi - lo <= 6e4 ? `<span class="dim age-known">Known to the minute</span>`
      // (just set, Undo beside it: the reading alone, so the cell keeps its width)
      : vals.length === 1 ? `<span class="dim age-known age-lone" title="Whenever it was made in the time still open, /age says this now: check again when its window opens">${said ? "/age says " : ""}${ageReadingSaid(vals[0])}${u && u.until > t ? "" : ": nothing to learn yet"}</span>`
      : vals.length <= 4 ? `${said ? `<span class="dim">/age says</span> ` : ""}${vals.map(v => `<button type="button" class="u-btn age-hold" data-age-set="${c.id}:${v.n}:${v.u}" title="Hold to set it, if /age says this in the game now: it narrows when it was made">${ageReadingSaid(v)}</button>`).join(` <span class="dim age-or">or</span> `)}`
      : box(`X ${t - (lo + hi) / 2 < AGE_TWO ? "days" : "months"}`);
  }
  const ago = u && u.until > t && ageAgoRange(c, u) ? ` <button type="button" class="u-btn age-hold" data-age-ago="${c.id}" title="Hold to set it: it still said ${ageReadingSaid(u.ago)} within the minute before you set ${esc(u.said)}">Just turned ${esc(u.said)}</button>` : "";
  // (the offer in place of "nothing to learn yet", so the cell keeps to a line)
  if (ago && main.includes("age-lone")) main = "";
  return main + ago.slice(main ? 0 : 1) + (u && u.until > t ? ` <button type="button" class="u-btn age-undo" data-age-undo="${c.id}" title="Back to the range before ${esc(u.said)}: for ${Math.ceil((u.until - t) / 6e4)} min">Undo</button>` : "");
}
// a reading of n in unit u for character id: the range narrowed (the one before kept, to undo); one /age couldn't say
// now refused (the box told). The pages redraw on userchange
function ageSet(id, n, u, box) {
  if (User.broken()) return;
  const t = Date.now(), o = User.data(), c = o.chars.find(x => x.id === id), r = ageNarrow(c.bornBetween, n, u, t);
  if (!r) { if (box) { box.value = ""; box.placeholder = !c.bornBetween && t - n * (u === "d" ? AGE_DAY : AGE_MO) < AGE_FIRST ? "Too old" : "Doesn't fit: check again"; } return; }
  // (another reading than the one set before in this page load: that one offered as a minute ago)
  const saw = ageSaw.get(id);
  ageUndo.set(id, { made: c.bornBetween, until: t + AGE_UNDO_FOR, said: ageReadingSaid({ n, u }), at: t, saw,
    ago: saw && (saw.n !== n || saw.u !== u) ? saw : null });
  ageSaw.set(id, { n, u });
  c.bornBetween = r.map(ageIso);
  if (User.save(o)) dispatchEvent(new Event("userchange"));
}
// the reading offered as a minute before the last one, taken: the range narrowed by it (the undo still back to before both)
function ageAgo(id) {
  if (User.broken()) return;
  const o = User.data(), c = o.chars.find(x => x.id === id), u = ageUndo.get(id), r = c && ageAgoRange(c, u);
  if (!r) return;
  u.ago = null; c.bornBetween = r.map(ageIso);
  if (User.save(o)) dispatchEvent(new Event("userchange"));
}
// (a reading's button is held for a moment: a fill shows the wait; let go early, or move off, and nothing happens. The
// keyboard holds Enter or Space the same way. ageHolding: for a page refreshing in place, to leave the button be)
let ageHold = null;
const ageHolding = () => !!ageHold;
const ageHoldEnd = () => { if (!ageHold) return; clearTimeout(ageHold.timer); ageHold.btn.classList.remove("holding"); ageHold = null; };
const ageHoldStart = btn => {
  if (ageHold || User.broken()) return;
  const [id, n, u] = (btn.dataset.ageSet || "").split(":"), ago = btn.dataset.ageAgo;
  btn.classList.add("holding");
  ageHold = { btn, timer: setTimeout(() => { ageHoldEnd(); if (ago) ageAgo(+ago); else ageSet(+id, +n, u); }, 800) };
};
document.addEventListener("pointerdown", e => { const btn = e.target.closest?.("[data-age-set], [data-age-ago]"); if (btn && e.button === 0) { e.preventDefault(); ageHoldStart(btn); } });
for (const ev of ["pointerup", "pointercancel"]) document.addEventListener(ev, ageHoldEnd);
document.addEventListener("pointerout", e => { if (ageHold && e.target === ageHold.btn) ageHoldEnd(); });
document.addEventListener("keydown", e => {
  const btn = e.target.closest?.("[data-age-set], [data-age-ago]");
  if (btn && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); if (!e.repeat) ageHoldStart(btn); }
  else if (e.target.matches?.("[data-age]") && e.key === "Enter") (e.target.nextElementSibling?.matches("[data-age-add]") ? e.target.nextElementSibling : document.querySelector(`[data-age-add="${e.target.dataset.age}"]`))?.click();
});
document.addEventListener("keyup", e => { if (ageHold && (e.key === "Enter" || e.key === " ")) ageHoldEnd(); });
addEventListener("blur", ageHoldEnd);
// a reading typed ("79", "79 months", "12 days"), and an undo
document.addEventListener("click", e => {
  const add = e.target.closest?.("[data-age-add]"), un = e.target.closest?.("[data-age-undo]");
  if (add) {
    // (its own box, the one before it: a page can hold two for a character, Characters' Edit tab and its Birthdays)
    const box = add.previousElementSibling?.matches("[data-age]") ? add.previousElementSibling : document.querySelector(`[data-age="${add.dataset.ageAdd}"]`), m = box?.value.trim().toLowerCase().match(/^(\d+)\s*(d|days?|m|mo|months?)?$/);
    if (!m) return box?.focus();
    ageSet(+add.dataset.ageAdd, +m[1], m[2]?.startsWith("d") ? "d" : "m", box);
  } else if (un && !User.broken()) {
    const id = +un.dataset.ageUndo, u = ageUndo.get(id); if (!u) return;
    const o = User.data(), c = o.chars.find(x => x.id === id);
    c.bornBetween = u.made; ageUndo.delete(id);
    if (u.saw) ageSaw.set(id, u.saw); else ageSaw.delete(id);  // (the reading set before it remembered again)
    if (User.save(o)) dispatchEvent(new Event("userchange"));
  }
});
// (a weekly bonus's link carries its bonus and week (at), so a Zaishen reward's hover can light the week that doubles it)
function entryLink(e, at) {
  if (e.mission) return hasModes(MISSIONS[e.mission]) ? quickLink(LINK.mission(e.mission), "mission", e.mission, n => coinAfter(e, at, n)) : LINK.mission(e.mission);
  if (e.area && !e.creature && !e.item) return AREAS[e.area]?.foes ? quickLink(LINK.area(e.area), "vanquish", e.area, n => coinAfter(e, at, n)) + caravanMark(e.area) + repMark(e.area, at) : LINK.area(e.area);
  // (a Zaishen bonus week: no star; its note (hand in the quests you kept) on the link's own hover card)
  if (e.bonus) { const note = quickNote("bonus", e.bonus);
    return todoLink(`<a href="rotations${query({ bonus: e.bonus })}" data-bonus="${e.bonus}"${note ? ` data-note="${esc(note)}"` : ""}>${esc(entryName(e))}</a>`, "bonus", e.bonus); }
  // a bounty's boss: a link to its page, a thing to do while a character's goals lack its dungeon or (an elite area) the
  // Checklist's clear (not its elite: those are captured on the way)
  if (e.creature && bossTable().has(+e.creature)) { const dgn = e.area && isTickedDungeon(e.area);
    const chk = e.area && typeof CHECK_AREAS !== "undefined" ? CHECK_AREAS[e.area] : null;
    const by = new Map(); for (const [c, x] of [...(dgn ? need("dungeon", e.area) : []), ...(chk ? need("check", chk).map(([c]) => [c, "clear"]) : [])]) by.set(c, [...(by.get(c) || []), x].filter(Boolean).join(", "));
    const rows = [...by].map(([c, x]) => [c, x]);
    return (rows.length ? LINK.boss(e.creature, entryName(e)).replace(/^<a /, `<a class="${todoClass(rows)}" data-todo="${todoRows(rows)}" `) : LINK.boss(e.creature, entryName(e)))
      + quickStar(quickNote("bounty", e.creature)); }  // (a bounty worth a word: its star)
  if (e.creature && e.area && isTickedDungeon(e.area)) return todoLink(`<a href="${HREF.dungeon(e.area)}" title="${esc(areaName(e.area))}">${esc(entryName(e))}</a>`, "dungeon", e.area);
  if (e.quest) return QUESTS[e.quest]?.name.startsWith("Vanguard ") ? vanguardLink(e.quest) : LINK.quest(e.quest);
  // Nicholas the Traveler's item: that week on his page (his map, where his spot is known)
  if (e.item) return `<a href="nicholas${query({ nick: ROTATIONS["nicholas-traveler"].entries.indexOf(e) })}">${esc(e.item)}</a> x${e.count}`;
  // (Nicholas Sandford's item: a name alone, starred when it's plentiful)
  if (e.name) return esc(e.name) + quickStar(quickNote("sandford", e.name), listAttr(quickList("sandford", e.name)));
  return esc(entryName(e));
}
// the copper Zaishen Coins a Zaishen quest pays (game/calendar.js copper): the parts on one line, added up (a mission's
// for the mission, its bonus or Master's reward and Hard Mode; a bounty's for the kill and Hard Mode; a vanquish's one)
const COIN_IMG = '<img src="img/items/copper-zaishen-coin.png" alt="copper Zaishen Coins">', SILVER_IMG = '<img src="img/items/silver-zaishen-coin.png" alt="silver Zaishen Coins">',
  GOLD_IMG = '<img src="img/items/gold-zaishen-coin.png" alt="gold Zaishen Coins">';  // (a silver is 50 copper, a gold 10 silver)
// (the last lines: the total as coins, a silver being 50 copper: "4 [silver] 10 [copper]", its first number in the
// numbers' column so its coin sits under the lines' coins; then the double, with when its kind's PvE bonus week comes)
const asCoins = (n, cls = "") => { const cs = [[Math.floor(n / 500), GOLD_IMG], [Math.floor(n / 50) % 10, SILVER_IMG], [n % 50, COIN_IMG]].filter(([k]) => k);
  return `<span class="zc-n${cls}">${cs[0][0]}</span><span class="zc-sum${cls}">${cs.map(([k, img], i) => `${i ? k : ""}${img}`).join(" ")}`; };
// the week of its kind's PvE bonus (Zaishen Bounty 3, Mission 6, Vanquishing 9), counted from the entry's day (at):
// 0 this week, 1 next week...
const DOUBLE_BONUS = { mission: 6, creature: 3, area: 9 };
const coinKind = e => (e.mission ? "mission" : e.creature ? "creature" : "area");
function doubleWeek(e, at = Date.now()) { const r = ROTATIONS["weekly-pve"]; if (!r) return null; const k = Rotation.period(r, at);
  for (let i = 0; i < r.entries.length; i++) if (Rotation.entry(r, k + i).bonus === DOUBLE_BONUS[coinKind(e)]) return i; return null; }
const weeksWord = i => (i === 0 ? "this week" : i === 1 ? "next week" : `in ${i} weeks`);
const coinSum = e => e.copper.reduce((a, n) => a + n, 0);
// a total in silver (50 copper each; ten of them a gold) for the lists and notes, ~ when it does not come out round:
// 150 "3 [s]", 140 "~3 [s]", 500 "1 [g]"
const inSilver = n => { const k = Math.round(n / 50), g = Math.floor(k / 10);
  return `${k * 50 === n ? "" : "~"}${g ? `${g}${GOLD_IMG}${k % 10 ? " " : ""}` : ""}${k % 10 || !g ? `${k % 10}${SILVER_IMG}` : ""}`; };
// the total's rows: the coins, "or" the double and when (lab: a word in a column before the first row; times: for
// that many characters)
const coinRows = (e, at, lab = "", times = 1) => { const w = doubleWeek(e, at), sum = coinSum(e) * times;
  const row = (n, when, cls = "", l = "") => `${lab ? `<span class="zc-lab">${l}</span>` : ""}${asCoins(n, cls)}${when ? ` <span class="zc-when">${when}</span>` : ""}</span>`;
  return w == null ? row(sum, "", "", lab) : row(sum, "or", "", lab) + row(sum * 2, weeksWord(w), w === 0 ? " zc-on" : ""); };
// (one line: "20 [c] + 30 [c] + 50 [c] =" (the mission, its bonus, Hard Mode: known), the coins' rows under it)
const coinLines = (e, at) => `<span class="zc-tip"><span class="zc-line">${e.copper.filter(Boolean).map(n => `${n}${COIN_IMG}`).join(" + ")} =</span>${coinRows(e, at)}</span>`;
// the foot of a quick star's card: "Total" and the coins' rows for all the characters its list has (n; one with none),
// data-after, lighting the doubling week like the reward
const coinAfter = (e, at, n) => (e.copper ? ` data-after="${esc(`<span class="zc-tip zc-total">${coinRows(e, at, "Total", n || 1)}</span>`)}" data-bonus="${DOUBLE_BONUS[coinKind(e)]}"` : "");
// the total in silver, the copper lines in its tooltip (a page's note: "Reward: ~3 [s]")
function coinsHTML(e, at) {
  if (!e.copper) return "";
  return ` <span class="zc" data-tip-html="${esc(coinLines(e, at))}">${inSilver(coinSum(e))}</span>`;
}
// an entry in a list: its link, then a Zaishen quest's total in silver ("~3 [s]"), green with the double in its double
// week (at: when the entry runs), so the higher reward shows; its hover card (data-reward) has the parts and says why
// (the coins name the bonus that doubles them: hovering them lights that bonus's week links on the page, every week
// of it shown)
function entryHTML(e, at) {
  if (!e.copper) return entryLink(e, at);
  const w = doubleWeek(e, at), on = w === 0;
  const bonus = w == null ? "" : ` data-bonus="${DOUBLE_BONUS[coinKind(e)]}"`;
  return `${entryLink(e, at)} <span class="zpill${on ? " on" : ""}" data-reward="${esc(coinLines(e, at))}"${bonus}>${inSilver(coinSum(e) * (on ? 2 : 1))}</span>`;
}
// where an entry takes you: a bounty's area and the campaign; else the region and campaign
function entryWhere(e) {
  const l = AREAS[e.area || e.mission];
  if (!l) return "";
  const at = (e.creature || e.item) && l.name !== entryName(e) && l.name;
  const parts = [at, !at && regionOf(l)?.name, CAMPAIGNS[campaignOf(l)]].filter(Boolean);
  return ` <span class="dim">· ${parts.map(esc).join(" · ")}</span>`;
}
// when a daily rotation (Zaishen Mission, Zaishen Vanquish, Zaishen Bounty) is next on what is(entry) picks, or how
// long the current one still runs: a sentence ("here", or where: "for this boss"), or "" when it never comes
const fmtZDay = new Intl.DateTimeFormat(undefined, { weekday: "short", month: "short", day: "numeric" });
const fmtMonDay = new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric" });  // (a bonus week's Monday: the day alone)
function zaishenNote(key, is, where = "here") {
  const r = ROTATIONS[key];
  if (!r?.entries.some(is)) return "";
  const now = Date.now(), k = Rotation.period(r, now);
  let i = 0;
  while (!is(Rotation.entry(r, k + i))) i++;
  const coins = coinsHTML(Rotation.entry(r, k + i), Rotation.startsAt(r, k + i)), reward = coins ? ` Reward:${coins}` : "";  // (its copper coins, as in the lists)
  return (i ? `The next <a href="rotations">${esc(r.title)}</a> ${where} is on ${fmtZDay.format(Rotation.startsAt(r, k + i))}, ${inDays(i)}.`
    : `This is today's <a href="rotations">${esc(r.title)}</a>, for another ${timeLeft(Rotation.endsAt(r, now) - now)}.`) + reward;
}
// the next Zaishen Bounty at an area: {days} from today (0: today), or null
function bountyAt(id, now = Date.now()) {
  const r = ROTATIONS["zaishen-bounty"], n = r?.entries.length, k0 = n && Rotation.period(r, now);
  for (let k = k0; n && k < k0 + n; k++) if (Rotation.entry(r, k).area === id) return { days: k - k0, entry: Rotation.entry(r, k), every: n };
  return null;
}
// "cr" after a length walked, the short for compass ranges, saying on hover what one is; a link to the Ranges page
const CR = '<a class="walk-cr" href="ranges" data-tip="Compass ranges: one is the radius of your compass, 5,000 game units. Click for all the ranges">cr</a>';
// when the Zaishen day d days after the running one starts (the day turns at 16:00 UTC, not at midnight)
const zaishenStart = (d, now = Date.now()) => { const r = typeof ROTATIONS !== "undefined" && ROTATIONS["zaishen-bounty"];
  return r ? Rotation.startsAt(r, Rotation.period(r, now) + d) : now + d * 864e5; };
// a Zaishen day d days after the running one (0: "today"), said by the day it starts on in your own time: one starting
// later today "in 5h 20m", then "tomorrow", "in 3 days"
// (three weeks off and more: in weeks, "about" where it isn't a whole number of them)
const inDays = (d, now = Date.now()) => { if (d === 0) return "today";
  const at = zaishenStart(d, now), day = t => { const x = new Date(t); return Date.UTC(x.getFullYear(), x.getMonth(), x.getDate()) / 864e5; }, n = day(at) - day(now);
  return n <= 0 ? `in ${timeLeft(at - now)}` : n === 1 ? "tomorrow" : n < 21 ? `in ${n} days` : `in ${n % 7 ? "about " : ""}${Math.round(n / 7)} weeks`; };
function timeLeft(ms) {  // (minutes rounded up: never "0m" while time is left)
  const m = Math.max(0, Math.ceil(ms / 60000)), d = Math.floor(m / 1440), h = Math.floor((m % 1440) / 60), mm = m % 60;
  return d ? `${d}d ${h}h` : h ? `${h}h ${mm}m` : `${mm}m`;
}
/* Compact "label · current · time left" rows (the front page; the name alone, no region or campaign); a null row draws
   the daily/weekly divider. */
function rotationListHTML(rows, now = Date.now()) {
  return rows.map(row => {
    if (!row) return '<div class="t-sep"></div>';
    const [key, title] = row, r = ROTATIONS[key], k = Rotation.period(r, now), e = Rotation.entry(r, k);
    return `<div class="t-row"><span class="t-k">${title}</span><span class="t-v">${entryHTML(e, now)}</span>`
      + `<span class="t-l">${timeLeft(Rotation.endsAt(r, now) - now)}</span><span class="t-n">Then: ${entryHTML(Rotation.entry(r, k + 1), Rotation.startsAt(r, k + 1))}</span></div>`;
  }).join("");
}

/* ---------- save to calendar: an icon, and a dialog of choices that ends in Google Calendar's new-event page ---------- */
// calIcon: the icon (attrs: what the page's click handler finds it by). calLink: the address of Google's new-event page
// filled in: title, start and end (ms), details, the site's page it came from (every event names the site), and a
// repeat rule (recur: an RRULE's body). A repeating event is made in UTC (ctz): a calendar repeats on its zone's
// clock, and the game's is UTC, so one made in a zone with summer time would be an hour off for half the year
const calIcon = attrs => `<a class="cal-add" role="button" tabindex="0" aria-label="Save to calendar" data-tip="Save to calendar" ${attrs}><svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><path d="M4 6.5h16V20H4zM4 10.5h16M8 3.5v4M16 3.5v4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></a>`;
const calStamp = t => new Date(t).toISOString().replace(/[-:]|\.\d{3}/g, "");
const calLink = ({ title, start, end, details = "", page = "", recur }) => "https://calendar.google.com/calendar/render?action=TEMPLATE&" + new URLSearchParams({ text: title, dates: `${calStamp(start)}/${calStamp(end)}`,
  details: [details, recur && "Game times are UTC: this event's time zone should be UTC (GMT+0), so it stays right when clocks change.", `https://foogw.github.io/${page}`].filter(Boolean).join("\n\n"),
  ...(recur ? { recur: `RRULE:${recur}`, ctz: "Etc/UTC" } : {}) });
// the dialog: choices [{ said (HTML), event (calLink's) }], the one picked first, and a footnote (HTML)
function calDialog(title, choices, picked = 0, foot = "") {
  if (document.querySelector("dialog.cal-dlg[open]")) return;
  const back = document.activeElement, d = document.createElement("dialog");
  d.className = "ask cal-dlg"; d.setAttribute("aria-labelledby", "ask-t");
  d.innerHTML = `<b id="ask-t">${esc(title)}</b><div class="cal-dlg-list">${choices.map((c, i) => (c.event
      ? `<label class="cal-dlg-row"><input type="radio" name="cal" value="${i}"${i === picked ? " checked" : ""}><span>${c.said}</span></label>` : "")).join("")}</div>
    ${foot ? `<p class="dim cal-dlg-note">${foot}</p>` : ""}
    <div class="ask-btns"><button type="button" class="u-btn" data-close>Close</button><a class="u-btn cal-dlg-go" target="_blank" rel="noopener">Add to Google Calendar</a></div>`;
  const fill = () => { const c = choices[d.querySelector("input:checked")?.value], go = d.querySelector(".cal-dlg-go");
    go.hidden = !c; if (c) go.href = calLink(c.event); };
  d.addEventListener("change", fill); fill();
  document.body.append(d);
  d.addEventListener("click", e => { const r = d.getBoundingClientRect();
    if (e.target.closest(".cal-dlg-go")) { setTimeout(() => d.close()); return; }  // (on its way to the calendar: done here)
    if (e.target.closest("[data-close]") || (e.target === d && (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom))) d.close(); });
  d.addEventListener("close", () => { d.remove(); back?.focus?.(); });
  d.showModal();
}
document.addEventListener("keydown", e => { if ((e.key === "Enter" || e.key === " ") && e.target.matches?.(".cal-add")) { e.preventDefault(); e.target.click(); } });

/* ---------- yearly events: the running or next window, [start, end, collectors leave] ---------- */
function eventWindow(e, now = new Date()) {
  const at = (y, [m, d, t]) => new Date(Date.UTC(y, m - 1, d, ...t.split(":").map(Number)));
  const later = (y, md) => at(md[0] < e.start[0] ? y + 1 : y, md);
  for (let y = now.getUTCFullYear() - 1; ; y++) {
    const w = [at(y, e.start), later(y, e.end), e.stay && later(y, e.stay)];
    if (now < w[1]) return w;
  }
}
// an account's festival hats (data/hats.js, where it is read): is one of a festival's still to get; and is the festival,
// in its window w, still to do this year: one to get, and the account not marked done for the year it starts in
const hatsMissing = (a, ev) => ev.rank.some(id => !(a.hats || []).includes(id));
const hatsDue = (a, ev, w) => hatsMissing(a, ev) && a.hatsDone?.[ev.key] !== w[0].getUTCFullYear();
// the time to an event's start or end, of "now" (a picked day's, on the front page): under two days counted down,
// "in 41:07:30" (each second, by the ticker below; reached: "eventreached", for the page to draw again), else in words
const eventClock = ms => { const p = n => String(Math.floor(n)).padStart(2, "0"); return `${p(ms / 36e5)}:${p(ms % 36e5 / 6e4)}:${p(ms % 6e4 / 1e3)}`; };
const eventAwayHTML = (at, now) => (at - now < 2 * 864e5 ? `in <span class="ev-count" data-ev-at="${Date.now() + (at - now)}">${eventClock(Math.max(0, at - now))}</span>` : eventAway(at - now));
setInterval(() => { for (const c of document.querySelectorAll("[data-ev-at]")) { const left = c.dataset.evAt - Date.now();
  if (left <= 0) return dispatchEvent(new Event("eventreached"));
  c.textContent = eventClock(left); } }, 1000);
// an event's finales (data/calendar.js: finale), in its window w: the one on at "now" or the next one. A finale is
// one round of its towns, each in its turn (Lion's Arch, then Kamadan): its number, its start and end, whether it is
// on, and each town's part. Nothing until a day before the first one, and nothing once the last has ended
function eventFinale(e, w, now) {
  const all = eventFinaleRounds(e, w); if (!all || now < all[0].start - 864e5) return null;
  const r = all.find(x => x.end > now);
  return r ? { ...r, on: r.start <= now, all } : null;
}
// (all of them, in order)
function eventFinaleRounds(e, w) {
  const f = e.finale; if (!f) return null;
  const [h, m] = f.first[2].split(":").map(Number), first = Date.UTC(w[1].getUTCFullYear(), f.first[0] - 1, f.first[1], h, m);
  return Array.from({ length: f.count }, (_, i) => { const parts = f.towns.map(([name, late, short]) => ({ name, short: short || name, start: first + (i * f.every + late) * 6e4, end: first + (i * f.every + late + f.lasts) * 6e4 }));
    return { n: i + 1, count: f.count, start: parts[0].start, end: parts[parts.length - 1].end, parts }; });
}
// an event's finales, from a day before the first till the last has ended: a band at the top of the front page: the one on
// or next with its countdown, then all of them in a row, each with its towns' times; those over faded, that one lit
function eventFinaleBandHTML(e, now) {
  const fin = eventFinale(e, eventWindow(e, new Date(now)), now); if (!fin) return "";
  const hm = ms => new Date(ms).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  const i = fin.parts.findIndex(p => p.end > now), part = fin.parts[i], next = fin.parts[i + 1];
  const chips = fin.all.map(r => { const st = r.end <= now ? "past" : r.n === fin.n ? (fin.on ? "on" : "next") : "";
    return `<li class="${st ? `xcal-fin-${st}` : ""}"><b>${r.n}</b>${r.parts.map(p => `<span>${hm(p.start)}</span>`).join("")}</li>`; }).join("");
  return `<section class="xcal-fin${fin.on ? " xcal-fin-live" : ""}"><div class="xcal-fin-box"><b>${esc(e.name)} finale ${fin.n} of ${fin.count}</b>
    <span class="xcal-fin-count">${fin.on ? `On now in ${esc(part.name)}` : eventAwayHTML(fin.start, now)}</span>
    <span>${fin.on ? (next ? `then ${esc(next.name)} ${eventAwayHTML(next.start, now)}` : `ends ${eventAwayHTML(fin.end, now)}`) : fin.parts.map(p => `${esc(p.name)} ${hm(p.start)}`).join(", then ")}</span></div>
    <div class="xcal-fin-all"><div class="xcal-fin-towns"><b>&nbsp;</b>${fin.parts.map(p => `<span>${esc(p.short)}</span>`).join("")}</div><ol>${chips}</ol></div></section>`;
}
// the same in a line: "Finale 4 of 9 in 02:01:00: Lion's Arch, then Kamadan"; one on: "Finale 4 of 9 on now in
// Lion's Arch, then Kamadan in 00:11:00" (head: what goes round "Finale 4 of 9")
function eventFinaleHTML(e, w, now, head = s => s) {
  const r = eventFinale(e, w, now); if (!r) return "";
  const said = head(`Finale ${r.n} of ${r.count}`), names = r.parts.map(p => esc(p.name));
  if (!r.on) return `${said} ${eventAwayHTML(r.start, now)}: ${names.join(", then ")}`;
  // (the town whose part is on, and the one to come; a countdown to the last part's end, so the line is drawn again then)
  const i = Math.max(0, r.parts.findIndex(p => p.end > now)), next = r.parts[i + 1];
  return `${said} on now in ${names[i]}${next ? `, then ${names[i + 1]} ${eventAwayHTML(next.start, now)}` : `<span data-ev-at="${Date.now() + (r.end - now)}" hidden></span>`}`;
}
// "in 20 days", "in 2 months"
function eventAway(ms) {
  const h = ms / 3600000, d = h / 24, n = (v, u) => `${v} ${u}${v === 1 ? "" : "s"}`;
  if (h < 1) return `in ${n(Math.max(1, Math.round(ms / 60000)), "minute")}`;
  if (h < 24) return `in ${n(Math.round(h), "hour")}`;
  if (d < 45) return `in ${n(Math.round(d), "day")}`;
  return `in ${n(Math.round(d / 30.4), "month")}`;
}

/* ---------- skills and builds ---------- */
const FRACTIONS = { 0.25: "¼", 0.5: "½", 0.75: "¾", 1.5: "1½" };
const secs = v => (v ? FRACTIONS[v] ?? String(v) : "");
/* Skill type filter: "All attacks" / "All spells" / "All rituals" groups, then every type (the wiki's label) the
   given skills have. */
const TYPE_GROUPS = [["~Attack", "All attacks", /Attack/], ["~Spell", "All spells", /Spell|Hex|Enchantment/], ["~Ritual", "All rituals", /Ritual/]];
function typeOptionsHTML(skills, { groups: withGroups = true, any = "Any type" } = {}) {
  const types = [...new Set(skills.map(s => s.label).filter(Boolean))].sort();
  const groups = withGroups ? TYPE_GROUPS.filter(([, , re]) => types.some(t => re.test(t))) : [];
  return `<option value="">${any}</option>` + groups.map(([v, l]) => `<option value="${v}">${l}</option>`).join("")
    + (groups.length ? `<option disabled>──────────</option>` : "") + types.map(t => `<option>${esc(t)}</option>`).join("");
}
const typeMatches = (s, type) => !type || (type.startsWith("~") ? TYPE_GROUPS.find(g => g[0] === type)[2].test(s.label || "") : s.label === type);

/* A bar's attributes, highest first: by the total with runes ("12+3+1" counts 16), then by base rank */
const runeBonus = r => String(r || "").split("+").reduce((s, x) => s + (+x || 0), 0);
const byRank = (attrs, runes = {}) => [...attrs].sort((a, b) =>
  (b.rank + runeBonus(runes[b.id])) - (a.rank + runeBonus(runes[a.id])) || b.rank - a.rank);
/* A build's link into the builder, with its runes and headgear as attribute bonuses (?code=…&bonus=13:4,15:1) */
function builderHref(b) {
  const bonus = Object.entries(b.runes || {}).map(([id, r]) => [id, runeBonus(r)]).filter(([, v]) => v).map(([id, v]) => `${id}:${v}`).join(",");
  return "builder?" + new URLSearchParams(bonus ? { code: b.code, bonus } : { code: b.code }).toString().replace(/%3A/g, ":").replace(/%2C/g, ",");
}
const BUILDS = new Map((BUILDDATA?.builds || []).map(b => [b.id, b]));
// the builds suggested for each hero (the "heroes" of each build on the Builds page)
const HERO_BUILDS = new Map();
for (const b of BUILDS.values()) for (const id of b.heroes || []) (HERO_BUILDS.get(id) || HERO_BUILDS.set(id, []).get(id)).push(b);
// a bar's skill icons: the whole bar opens in the builder; the code can also be copied straight away
function barIcons(code) {
  let skills = [];
  try { skills = TemplateCode.decode(code).skills; } catch { /* an unreadable code shows no icons */ }
  return skills.map(id => (id ? `<img src="img/skills/${id}.jpg" alt="" loading="lazy">` : '<i class="hb-none">?</i>')).join("");
}
const COPY_ICON = '<svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><rect x="5" y="5" width="9" height="9" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M11 5V3.5A1.5 1.5 0 0 0 9.5 2h-6A1.5 1.5 0 0 0 2 3.5v6A1.5 1.5 0 0 0 3.5 11H5" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>';
const profName = h => (h.profession ? PROFS[h.profession] : "Any");
// how to recruit a hero, each step linked to its quest's or mission's page
function recruitHTML(h) {
  let t = esc(h.recruit);
  for (const st of h.recruit_steps || []) {
    const name = st.quest ? QUESTS[st.quest]?.name : areaName(st.mission);
    if (name) t = t.replace(esc(name), st.quest ? LINK.quest(st.quest) : whereLink(st.mission));
  }
  return t;
}

/* ---------- the visitor's progress, per character, kept in this browser only (the Backup page backs it up) ----------
   Kept as {v: 3, accounts: [{id, name, titles: its account titles, reforgedCoinClock: (with the bell) 0 or the day (from 8:00 UTC) the
   Purveyor's coins were last taken, hats: [the festival hats it has, ids of data/hats.js; "all" for every one, left out when none],
   pets: [the Zaishen Menagerie pets it has unlocked, ids of data/pets.js; left out when none],
   hatsDone: {a festival with hats (USER_HAT_EVENTS): the year the account last had what it gives; another year: not yet},
   has: [what the account has bought, of USER_ACCT_HAS; always kept, empty too: one with none, from before
   it was kept, is read as having Eye of the North], panes, materials, mercs: the
   storage panes, material storage expansions and mercenary hero slots bought (each a whole number, left out at 0), mercHeroes: {the slot (1 to mercs) of a
   mercenary hero the account has made: [its profession (by its short name, as a character's), its name ("" when not set)]; an empty slot is not there, and
   the whole left out when none}, note: the
   player's one line about it, goals: [the ids of the goals it is after or has reached, of ACCT_GOALS; left out when none], chars: [its characters, in the order shown: {id,
   name, profession: its primary, by its short name ("w", "r", "mo", "n", "me", "e", "a", "rt", "p", "d"; from before: 1 Warrior ... 10 Dervish), elites: [skill ids captured], vanquished: [area ids],
   missionsNM, missionsHM, dungeonsNM, dungeonsHM: [ids done in that mode], titles: {title id: rank}, modes: the optional game modes
   the character is bound to (and our pre-Searing mark), of USER_MODES, gender: "m" or "f" (for how the site speaks of it,
   left out when not set), (hidden: from before 2026-12-18, when a character could be hidden from the lists: read, and dropped), inMenu: true when listed in the top bar's character menu, to pick from (left out otherwise), mercs: true when it has unlocked its account's mercenary heroes (left out otherwise), razah: the profession its Razah has been given, by its short name (left out while not set: he is of none), (example, and "mock" before it: from before 2026-12-19, when a made-up character could be tried: read, and dropped), heroes: [hero ids
   recruited] (or "all"), builds: [skill template codes saved, in the order shown], storage: its containers (see storageOk), campaign: the one it was made in (1 Prophecies, 2 Factions, 3
   Nightfall), note: the player's one line about it, gearNote: the player's free lines about its gear, goals: [the ids of the goals it is after or has reached, of GOALS] (or "all": every one
   it can have; the pages list what its goals still need; from before goals, still read: aim "gwamm", as all of them,
   aim "retired" or retired: true, as none, neither, as the usual two), bornBetween: [the earliest, the latest]
   time it can have been made, narrowed by the ages /age gave (Characters' Edit), eotnMap: the percent of the Eye of the North map
   explored, as worked out on Characters from Master of the North's points, xp, played, playedOutside: its experience,
   hours played and hours played outside, each the last typed in (Characters' Edit), a whole number, and when: [amount, "2026-11-10T13:16Z"],
   checks: [the Checklist tab's items marked done by hand, of USER_CHECKS; left out when none]}]}]}, the accounts in the order shown.
   A list may be "all": every id in USER_ALL_V3 (frozen: should the game ever have more, they'd come with a
   new version; the one change, 2026-11-18: the elites are the 300 there are to capture, the Eye of the North's three
   blessings no longer among them nor kept). An empty list, or a title not reached, is left out. Version 1 (from before), still read: no "all", and
   missions and dungeons as {<id>: done}, done 1 normal mode, 2 hard mode, 3 both; with no "account": account 1.
   Version 2 (from before), still read: "all" as USER_ALL, the same characters in one list, {v: 2, chars: [{..., account: its account's
   id}], accounts: [{id, name, titles}]}.
   In memory, the pages see every character as {id, name, account, elites: [], vanquished: [], missions: {<id>: done},
   dungeons: {<id>: done}, titles}, the lists in full: it's turned into what's kept only when saved.
   Everything is by the game's own ids, so it outlasts the site's updates, and ids the site doesn't know are kept. Which
   character is shown (its id) is kept apart, as it's no progress. */
const USER_KEY = "gw-user", USER_CHAR_KEY = "gw-user-char";
/* Read-only mode, for a copy of the progress brought from another machine or browser (set on the Backup page, kept in
   this browser only, not in a backup): every change is refused with a notice, but loading a backup over it. */
const READ_ONLY_KEY = "gw-read-only";
const readOnly = () => { try { return localStorage.getItem(READ_ONLY_KEY) === "1"; } catch { return false; } };
/* The site's question (in place of the browser's confirm and alert): a title, its details (text, its lines kept; or
   html), Cancel and the action's own button (danger: in red), the one focused at first doing it on Enter; Escape is
   Cancel, a click outside does nothing. A promise of true (the action) or false; one at a time (another asked meanwhile:
   false). With no cancel, it's a notice: its one button, and a click outside closes it too (false). With input
   ({placeholder, maxlength, value}), a text box, focused, Enter doing the action: a promise of what was typed, trimmed
   (or null for Cancel). With hold (milliseconds), the action's button does it only once held that long: a click does
   nothing. */
let asking = null;
function ask({ title, body = "", html = "", ok = "OK", cancel = "Cancel", danger = false, focus = "ok", tone = "", input = null, hold = 0 }) {
  if (asking) return Promise.resolve(input ? null : false);
  const back = document.activeElement, d = document.createElement("dialog");
  d.className = `ask${tone ? ` ${tone}` : ""}`;
  d.setAttribute("aria-labelledby", "ask-t");
  const box = input ? `<input type="text" class="ask-input" maxlength="${input.maxlength || 40}" placeholder="${esc(input.placeholder || "")}" value="${esc(input.value || "")}" aria-label="${esc(input.placeholder || title)}">` : "";
  d.innerHTML = `<b id="ask-t">${esc(title)}</b>${body ? `<p class="ask-body">${esc(body)}</p>` : ""}${html}${box}<div class="ask-btns">${cancel ? `<button type="button" class="u-btn" data-ask="0">${esc(cancel)}</button>` : ""}<button type="button" class="u-btn${danger ? " ask-danger" : ""}${hold ? ` u-hold${danger ? " danger" : ""}` : ""}" ${hold ? "data-ask-hold" : 'data-ask="1"'}>${esc(ok)}</button></div>`;
  document.body.append(d);
  return asking = new Promise(res => {
    const done = v => { const typed = input ? d.querySelector(".ask-input").value.trim() : null; d.close(); d.remove(); asking = null; back?.focus?.(); res(input ? (v ? typed : null) : v); };
    d.addEventListener("click", e => {
      const b = e.target.closest("[data-ask]"), r = d.getBoundingClientRect();
      if (b) done(b.dataset.ask === "1");
      // (outside it: the backdrop, which is the dialog's own)
      else if (!cancel && e.target === d && (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)) done(false);
    });
    d.addEventListener("cancel", e => { e.preventDefault(); done(false); });
    // (hold: its button acts only once held that long, by the pointer or by Enter or Space, the fill creeping across it
    // meanwhile; let go sooner, nothing happens)
    if (hold) { const b = d.querySelector("[data-ask-hold]"); let timer = null;
      const stop = () => { clearTimeout(timer); timer = null; b.style.setProperty("--t", "0s"); b.style.setProperty("--hold", "0%"); };
      const start = () => { if (timer) return; b.style.setProperty("--t", `${hold}ms`); b.style.setProperty("--hold", "100%"); timer = setTimeout(() => { stop(); done(true); }, hold); };
      b.addEventListener("pointerdown", e => { if (e.button) return; try { b.setPointerCapture(e.pointerId); } catch { /* no such pointer */ } start(); });
      for (const ev of ["pointerup", "pointercancel", "lostpointercapture", "blur"]) b.addEventListener(ev, stop);
      b.addEventListener("contextmenu", e => e.preventDefault());
      b.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); if (!e.repeat) start(); } });
      b.addEventListener("keyup", e => { if (e.key === "Enter" || e.key === " ") stop(); }); }
    if (input) d.querySelector(".ask-input").addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); done(true); } });
    d.showModal();
    (input ? d.querySelector(".ask-input") : d.querySelector(focus === "cancel" && cancel ? '[data-ask="0"]' : '[data-ask="1"]')).focus();
  });
}
// saved progress that can't be read: said, with the way to the Backup page
// the browser wouldn't keep the progress (storage blocked, private window, or full): told once per page
let saveFailedSaid = false;
function saveFailed() {
  if (saveFailedSaid) return; saveFailedSaid = true;
  ask({ title: "This change couldn't be saved.", tone: "ro", cancel: "", html: `<p>The browser refused to keep it: storage may be blocked (a private window, or site data turned off) or full.</p>
    <p class="dim">Nothing you tick here will be kept until that changes. Your earlier progress is untouched; the <a href="backup">Backup</a> page can copy it out.</p>` });
}
const askBroken = async () => { if (await ask({ title: "Your saved progress can't be read", body: "So it can't be changed here. Open the Backup page to see it?", ok: "Open Backup" })) location.href = "backup"; };
// the notice, once at a time; true when read-only (the change to be dropped)
function readOnlyBlocks() {
  if (!readOnly()) return false;
  ask({ title: "This is read-only mode.", tone: "ro", cancel: "", html: `<p>You probably want to edit the source, which is on another
    machine or browser.</p><p class="dim">To change things here anyway, turn read-only off on the <a href="backup">Backup</a> page.</p>` });
  return true;
}
/* In read-only mode, the fields that change what a backup keeps (names, the Edit tab, readings, ages, titles, a
   character's builds, the guides' steps and cap rows) can't be entered: a click says it's read-only, the cursor
   never gets in (tabbing in moves on), and they look it. The buttons say so themselves, when clicked; the ones that
   would ask first (Reforged Coins taken, a delete) say it before asking. */
const RO_LOCKED = ".u-name input, .u-acct-row input, #ch-edit input, #ch-edit select, #build-code, #motn-points, .my-tick input, input[data-age], input[data-step], input[data-cap-row]";
const RO_ASKING = "[data-reward], [data-build-delete], [data-delete], [data-delete-account]";
const roLocked = e => readOnly() && e.target.closest?.(RO_LOCKED);
document.addEventListener("pointerdown", e => { if (roLocked(e)) e.preventDefault(); }, true);
document.addEventListener("click", e => { if (!roLocked(e) && !(readOnly() && e.target.closest?.(RO_ASKING))) return;
  e.preventDefault(); e.stopImmediatePropagation(); readOnlyBlocks(); }, true);
document.addEventListener("focusin", e => { if (roLocked(e)) e.target.blur(); }, true);
// (how they look: set again when read-only is turned on or off, here or in another tab)
const roLook = () => { let s = document.getElementById("ro-look");
  if (!readOnly()) return s?.remove();
  if (!s) { s = document.createElement("style"); s.id = "ro-look"; document.head.append(s); }
  s.textContent = `:is(${RO_LOCKED}) { cursor: not-allowed; opacity: .6; }`; };
roLook();
addEventListener("storage", roLook);
// a character's containers, "storage": four of [type, rows] and a number, rows of 5 slots: the backpack, always [1, 4]; the belt
// pouch (type 1; rows 1 or 2); the two bags (type 1 Bag, rows 1 to 3; 2 Charr Bag or 3 Zehtuka's Pack, rows 2 or 3); the
// equipment pack, a number alone, its rows: 0 none, 1 Small to 4 Heavy (its slots are counted apart from the rest). Type
// 0 is an empty slot, [0, 0]; one that held a thing with more rows than it comes with keeps them, to come back to:
// [0, 3] is no bag, one that had both runes. Left out when nothing is held nor remembered.
const STORAGE_NONE = [[1, 4], [0, 0], [0, 0], [0, 0], 0];
const storageOk = s => Array.isArray(s) && s.length === 5 && s.slice(0, 4).every(x => Array.isArray(x) && x.length === 2 && x.every(Number.isInteger))
  && s[0][0] === 1 && s[0][1] === 4
  && [0, 1].includes(s[1][0]) && s[1][1] >= s[1][0] && s[1][1] <= 2
  && [s[2], s[3]].every(([t, r]) => t >= 0 && t <= 3 && r >= [0, 1, 2, 2][t] && r <= 3)
  && [0, 1, 2, 3, 4].includes(s[4]);
// (a copy of it; null when it isn't one)
const storageNew = s => (storageOk(s) ? [...s.slice(0, 4).map(x => [...x]), s[4]] : null);
// (as it is kept: the five, or null when all of it is as a character starts)
const storageKept = s => { const n = storageNew(s); return n && JSON.stringify(n) !== JSON.stringify(STORAGE_NONE) ? n : null; };
// (made up for the example progress (data/example.js), done: how far along it is, 0 to 1: the further, the more it holds; null: none set)
const exampleStorage = (done, rand = Math.random) => { const at = n => Math.min(n - 1, Math.floor((done + rand() * 0.6) * n));
  const bag = () => [[0, 0], [1, 1], [1, 2], [rand() < 0.5 ? 2 : 3, 2], [1, 3], [rand() < 0.5 ? 2 : 3, 3]][at(6)];
  return storageKept([[1, 4], [[0, 0], [1, 1], [1, 2]][at(3)], bag(), bag(), at(5)]); };
const USER_NOTE_MAX = 100;  // a character's note, at most
/* Kept in this browser apart from the characters, and in a backup with them (the Backup page): the Builder's saved
   builds, the guides' steps ticked and faction cap calculators, and the Rotations page's UTC switch. In a backup, each
   part is optional: {builderBuilds: [the Builder's template codes, newest first], guides: {<guide id>: {steps: "1-5,7", cap: {rows: [the
   raises ticked, by their row], rank}}}, settings: {eventsUtc: true | false, annivMissions: [mission ids] (the Anniversary planner's
   list, when it isn't ours)}}. */
const BUILDER_SAVED_KEY = "gw-builder-saved-v2", GUIDE_STEPS_KEY = id => `gw-guide-${id}`, GUIDE_CAP_KEY = id => `gw-cap-${id}`, ANNIV_KEY = "gw-anniv-missions";
// the Anniversary planner's list of easy Zaishen Missions: ours (The Great Northern Wall, Augury Rock, Zen Daijun,
// Unwaking Waters, Imperial Sanctum, Chahbek Village, Ruins of Morah, A Time for Heroes), or the visitor's own
const ANNIV_DEFAULT = [28, 38, 258, 204, 271, 556, 525, 673];
const isAnnivDefault = ids => ids.length === ANNIV_DEFAULT.length && ANNIV_DEFAULT.every(id => ids.includes(id));  // (as a set: the order is the visitor's)
const annivMissions = () => { const v = lsGet(ANNIV_KEY); return Array.isArray(v) && v.every(Number.isInteger) ? v : ANNIV_DEFAULT; };
const setAnnivMissions = ids => lsSet(ANNIV_KEY, ids && !isAnnivDefault(ids) ? [...new Set(ids)] : null);
const lsGet = k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
const lsSet = (k, v) => { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch { /* storage blocked */ } };
// the guides' ids before they were short names: what this browser kept under them moved to the new ones, once (kept
// there when the new one has its own), and the old ones gone
const GUIDE_OLD_IDS = {"gom-afk-xp": "gom", "pre-searing-quests": "pre", "wayfarers-reverie": "reverie", "fow-quests": "fow", "uw-quests": "uw", "chaos-axe-farm": "drakes", "fow-spider-cave": "spidercave", "zos-afk-luxon": "zos"};
for (const [old, id] of Object.entries(GUIDE_OLD_IDS)) for (const key of [GUIDE_STEPS_KEY, GUIDE_CAP_KEY]) try {
  const v = localStorage.getItem(key(old));
  if (v == null) continue;
  if (localStorage.getItem(key(id)) == null) localStorage.setItem(key(id), v);
  localStorage.removeItem(key(old));
} catch { /* storage blocked */ }
// the Builder's saved builds (from before, {name, code} each: the codes, once, the names dropped)
function builderSaved() {
  let codes = lsGet(BUILDER_SAVED_KEY);
  if (!Array.isArray(codes)) {
    const old = lsGet("gw-builder-saved-v1");
    codes = Array.isArray(old) ? [...new Set(old.map(b => b?.code).filter(c => typeof c === "string"))] : [];
    if (old) { lsSet(BUILDER_SAVED_KEY, codes); lsSet("gw-builder-saved-v1", null); }
  }
  return codes.filter(c => typeof c === "string");
}
// numbers as ranges, "1-5,7,12-30", and back
const toRanges = ns => [...new Set(ns)].sort((a, b) => a - b).reduce((rs, n) => { const r = rs.at(-1); if (r && n === r[1] + 1) r[1] = n; else rs.push([n, n]); return rs; }, [])
  .map(([a, b]) => (a === b ? `${a}` : `${a}-${b}`)).join(",");
const fromRanges = t => t.split(",").filter(Boolean).flatMap(r => { const [a, b = a] = r.split("-").map(Number); return Array.from({ length: b - a + 1 }, (_, i) => a + i); });
const RANGES = /^(\d+(-\d+)?)(,\d+(-\d+)?)*$/;
// what's kept in this browser of them, as it goes in a backup (a part with nothing in it left out)
function extrasKept() {
  const x = {}, builds = builderSaved(), guides = {};
  if (builds.length) x.builderBuilds = builds;
  let keys = []; try { keys = Object.keys(localStorage); } catch { /* storage blocked */ }
  for (const k of keys) {
    const m = k.match(/^gw-(guide|cap)-([a-z0-9-]+)$/);
    if (!m) continue;
    const v = lsGet(k), g = guides[m[2]] ||= {};
    if (m[1] === "guide" && Array.isArray(v) && v.length) g.steps = toRanges(v.filter(Number.isInteger));
    if (m[1] === "cap" && v && typeof v === "object" && (v.rows?.length || v.rank)) g.cap = { rows: v.rows || [], rank: v.rank || 0 };
  }
  for (const [id, g] of Object.entries(guides)) if (!Object.keys(g).length) delete guides[id];
  if (Object.keys(guides).length) x.guides = Object.fromEntries(Object.entries(guides).sort(([a], [b]) => cmpStr(a, b)));
  let utc = null; try { utc = localStorage.getItem("events-utc"); } catch { /* storage blocked */ }
  if (utc != null) (x.settings ||= {}).eventsUtc = utc === "1";
  const anniv = lsGet(ANNIV_KEY);
  if (Array.isArray(anniv)) (x.settings ||= {}).annivMissions = anniv;  // (an empty list too: the visitor's "none")
  return x;
}
// a backup's parts put in this browser: each part in it replaces what's here, a part left out leaves it as it is
function extrasApply(o) {
  if (o.builderBuilds) lsSet(BUILDER_SAVED_KEY, [...new Set(o.builderBuilds)]);
  if (o.guides) {
    let keys = []; try { keys = Object.keys(localStorage); } catch { /* storage blocked */ }
    for (const k of keys) if (/^gw-(guide|cap)-/.test(k)) lsSet(k, null);
    for (const [id, g] of Object.entries(o.guides)) {
      if (g.steps) lsSet(GUIDE_STEPS_KEY(id), fromRanges(g.steps));
      if (g.cap) lsSet(GUIDE_CAP_KEY(id), { rows: g.cap.rows, rank: g.cap.rank });
    }
  }
  if (o.settings && "eventsUtc" in o.settings) try { localStorage.setItem("events-utc", o.settings.eventsUtc ? "1" : "0"); } catch { /* storage blocked */ }
  if (o.settings && "annivMissions" in o.settings) setAnnivMissions(o.settings.annivMissions);
}
// what's wrong with them in a backup, or ""
function extrasCheck(o) {
  const isObj = x => x && typeof x === "object" && !Array.isArray(x);
  if (o.builderBuilds !== undefined && !(Array.isArray(o.builderBuilds) && o.builderBuilds.every(b => typeof b === "string" && /^[A-Za-z0-9+/]{1,200}$/.test(b)))) return '"builderBuilds" should be a list of skill template codes.';
  if (o.guides !== undefined) {
    if (!isObj(o.guides)) return '"guides" should map guide ids to what\'s kept of them.';
    for (const [id, g] of Object.entries(o.guides)) {
      if (!/^[a-z0-9-]+$/.test(id) || !isObj(g) || Object.keys(g).some(k => !["steps", "cap"].includes(k))) return `Guide "${id}": it should have "steps" and/or "cap".`;
      if (g.steps !== undefined && !(typeof g.steps === "string" && RANGES.test(g.steps))) return `Guide "${id}": "steps" should be step numbers and ranges, as "1-5,7".`;
      if (g.cap !== undefined && !(isObj(g.cap) && Array.isArray(g.cap.rows) && g.cap.rows.every(r => Number.isInteger(r) && r >= 0) && Number.isInteger(g.cap.rank) && g.cap.rank >= 0))
        return `Guide "${id}": "cap" should be {rows: [row numbers], rank}.`;
    }
  }
  if (o.settings !== undefined && !(isObj(o.settings) && Object.entries(o.settings).every(([k, v]) => k === "eventsUtc" ? typeof v === "boolean" : k === "annivMissions" && Array.isArray(v) && v.every(x => Number.isInteger(x) && x > 0))))
    return '"settings" should be {"eventsUtc": true or false, "annivMissions": [mission ids]}, either or both.';
  return "";
}
// what "all" stands for, version 2: every elite (but PvP versions), every area with foes to vanquish, every mission with
// modes, every dungeon
const USER_ALL = {
  elites: [5,13,33,39,47,52,53,54,55,58,63,74,79,82,86,91,107,113,114,119,121,125,126,128,132,142,146,148,151,164,178,181,185,199,203,205,209,218,226,227,228,236,237,239,259,260,261,262,265,266,268,269,270,273,276,282,285,294,298,317,318,329,335,338,354,355,358,364,365,372,374,375,379,381,389,393,395,397,404,405,409,428,429,430,442,448,449,451,461,465,570,764,771,781,789,790,799,801,803,804,806,808,809,812,813,817,819,820,821,822,826,827,830,831,832,836,837,843,847,853,862,863,867,869,878,880,884,888,889,892,900,901,907,913,914,928,933,937,939,941,942,946,953,954,961,987,988,992,993,997,1029,1030,1034,1035,1042,1045,1053,1055,1057,1066,1083,1088,1091,1095,1098,1115,1118,1123,1126,1129,1142,1146,1195,1198,1199,1200,1202,1212,1215,1217,1220,1231,1239,1240,1250,1255,1257,1268,1333,1339,1342,1345,1346,1348,1350,1352,1355,1356,1359,1362,1364,1367,1372,1373,1377,1378,1380,1393,1394,1395,1397,1405,1406,1408,1412,1415,1465,1466,1468,1471,1473,1479,1482,1499,1502,1517,1518,1519,1520,1521,1522,1536,1548,1553,1554,1555,1568,1570,1587,1588,1596,1599,1602,1634,1635,1640,1642,1643,1644,1649,1652,1654,1656,1659,1662,1664,1684,1686,1687,1688,1690,1692,1694,1696,1697,1698,1701,1721,1724,1726,1729,1730,1732,1736,1737,1742,1744,1749,1750,1752,1754,1756,1759,1760,1761,1767,1769,1771,1773,1782,2374,2379,2384,3422,3423,3424,3425,3426,3427,3428,3429,3430,3431],
  vanquished: [13,17,18,26,27,31,33,41,42,43,44,45,46,47,48,53,54,56,58,59,60,61,62,63,64,87,88,89,90,91,92,93,94,95,96,97,98,99,100,101,102,103,104,105,106,107,108,110,111,112,113,114,115,121,128,144,191,195,196,197,198,199,200,201,202,203,205,209,210,211,227,232,233,235,236,237,238,239,240,244,245,246,247,256,265,269,313,369,371,373,375,377,379,380,382,384,386,392,394,395,397,399,402,404,406,413,419,430,432,437,439,441,443,444,446,448,481,482,483,484,485,486,488,499,501,513,546,548,553,558,566,569,572,647,649,651],
  missions: [10,11,12,14,15,16,19,21,22,23,24,25,28,29,30,32,38,73,116,117,118,120,122,123,124,204,215,257,258,260,261,262,263,264,266,267,268,270,271,307,427,453,458,459,460,515,516,517,518,519,520,521,522,523,524,525,526,527,528,556,653,654,655,658,661,664,665,666,669,670,673],
  dungeons: [560,570,573,576,577,578,581,584,604,607,612,615,617,628,630,635,670,704,780,879],
};
const USER_KEYS = { 1: ["id", "name", "elites", "missions", "dungeons", "titles", "account", "vanquished"],
  2: ["id", "name", "account", "profession", "elites", "vanquished", "missionsNM", "missionsHM", "dungeonsNM", "dungeonsHM", "titles", "modes", "gender", "hidden", "inMenu", "example", "mock", "heroes", "mercs", "razah", "builds", "storage", "campaign", "note", "bornBetween", "retired", "eotnMap", "xp", "played", "playedOutside", "aim", "checks", "goals", "gearNote"] };
// the Checklist tab's items a character marks done by hand (the others it works out from the ticks): their ids
const USER_CHECKS = ["skills", "outposts", "wik", "uw", "fow", "sf", "deep", "urgoz", "doa", "attr", "ports", "prophecies", "factions", "nightfall", "eotn",
  // (a pre-Searing character's: mytitles.js PRE_CHECKLIST; its All outposts is its own item, preoutposts, so leaving pre-Searing
  // doesn't bring the mark along)
  "preoutposts", "headgear", "vigor", "runes", "stone", "anni", "infused"];
// (marks from before, now read off the storage: still read in a save, and dropped)
const USER_CHECKS_OLD = ["pouch", "charrbags", "eqpack"];
// a character's gear, ticked on its Gear tab (ids, frozen, kept among its "checks"): what each is, where it is had, its
// picture; and the free lines beside them, at most this long
const USER_GEAR_NOTE_MAX = 250;
// (the anniversary weapons, by profession: its name, kind, the primary attribute it asks 9 of, its skin's picture)
const ANNI_WEAPONS = { 1: ["Arbalest", "spear", "Strength", "guardian-spear"], 2: ["Prominence", "sword", "Expertise", "highlander-blade"], 3: ["Verdict", "hammer", "Divine Favor", "clouded-maul"],
  4: ["Sufferer", "scythe", "Soul Reaping", "steelhead-scythe"], 5: ["Curtain", "shield", "Fast Casting", "embossed-aegis"], 6: ["Engrave", "axe", "Energy Storage", "runic-axe"],
  7: ["Whisper", "shortbow", "Critical Strikes", "naga-shortbow"], 8: ["Oracle", "flatbow", "Spawning Power", "naga-longbow"], 9: ["Vengeance", "daggers", "Leadership", "arrowblade-daggers"],
  10: ["Unveil", "staff", "Mysticism", "portal-staff"] };
// (a character's three: [id, name, picture, how it is had]; the weapon its profession's, once that is set. A
// pre-Searing character's are its own, what pre-Searing has: the collector headgear, the Rune of Vigor, the minor
// runes of its profession (mytitles.js PRE_RUNES); all are kept among its "checks")
const PRE_GEAR_RUNE = ["all", "warrior", "ranger", "monk", "necromancer", "mesmer", "elementalist"];
const gearOf = c => { const w = ANNI_WEAPONS[c.profession];
  if (isPreSearing(c)) { const runes = (typeof PRE_RUNES !== "undefined" && PRE_RUNES[c.profession]) || [];
    return [["headgear", "Collector headgear", "img/gear/headgear.png", "The headpiece a pre-Searing collector trades for."],
      ["vigor", "Rune of Vigor", "img/gear/rune-all-minor.png", "A Rune of Vigor on its armor."],
      ["runes", "Profession runes", `img/gear/rune-${PRE_GEAR_RUNE[c.profession] || "all"}-minor.png`, runes.length ? `A minor rune of each attribute: ${runes.join(", ")}.` : "A minor rune of each of its profession's attributes."]]; }
  return [["infused", "Infused armor set", "img/gear/mursaat-token.png", "All five pieces infused by a Seer against Spectral Agony, for a Spectral Essence each time."],
    ["anni", w ? `Anniversary ${w[1]} "${w[0]}"` : "Anniversary weapon", `img/gear/${w ? w[3] : "guardian-spear"}.png`, `Asks 9 ${w ? w[2] : "of the primary attribute"}. 5 Proofs of Legend at the Ancient Anniversary Weaponsmith in Embark Beach.`],
    ["stone", "Legionnaire Summoning Crystal", "img/gear/legionnaire-summoning-crystal.png", "Never used up. Fylinn, Sworn to Winds gives it for the four Proofs during Wayfarer's Reverie."]]; };
const gearHad = c => { const had = c.checks || []; return gearOf(c).map(g => g[0]).filter(k => had.includes(k)); };
// a character's readings typed in on its Edit tab, each kept with when: [amount, time]
const USER_READINGS = ["xp", "played", "playedOutside"];
// an amount said back: round ones short (12.5m, 340k, 1b: to a tenth of the unit), the others in full with commas (12,345)
const amountSaid = v => { for (const [u, x] of [[1e9, "b"], [1e6, "m"], [1e3, "k"]]) if (v >= u && v % (u / 10) === 0) return `${v / u}${x}`; return v.toLocaleString("en-US", { maximumFractionDigits: 1 }); };
// (version 3's characters: version 2's, their account the one they're in)
USER_KEYS[3] = USER_KEYS[2].filter(k => k !== "account");
// version 3 as version 2: each account's characters in one list, each with its account's id
const userFlat = o => (o.v !== 3 ? o : { v: 2, chars: o.accounts.flatMap(a => a.chars.map(c => ({ ...c, account: a.id }))),
  accounts: o.accounts.map(({ chars, ...a }) => a) });
// the optional game modes (Guild Wars Reforged): a character bound to one wears its badge beside its name; and our own
// "pre-Searing", a character that stays in pre-Searing Ascalon, with the Tapestry Shred as its badge
const USER_MODES = { presearing: "Pre-Searing: stays in pre-Searing Ascalon", melandru: "Melandru's Accord", dhuum: "Dhuum's Covenant" };
// a pre-Searing character's own titles: the only ones it can work on there (Kind of a Big Deal, Drunkard, Sweet Tooth,
// Party Animal, Survivor, Legendary Defender of Ascalon); its account's all the same
// the campaign a character was made in: an Assassin or Ritualist, Factions, a Paragon or Dervish, Nightfall, a
// pre-Searing one, Prophecies, whatever is kept; the others, as picked in Characters' Edit tab (or none)
const PROF_CAMPAIGN = { 7: 2, 8: 2, 9: 3, 10: 3 };
const fixedCampaign = c => PROF_CAMPAIGN[c.profession] || ((c.modes || []).includes("presearing") ? 1 : 0);
const madeIn = c => fixedCampaign(c) || c.campaign || 0;
// the heroes a character can recruit (game/heroes.js): a pre-Searing one, only Devona
const PRE_HEROES = ["Devona"];
// (and not the Eye of the North's, Keiran among them, for a character whose account hasn't it: its Upgrades tab; an
// account from before that was kept has it)
const charHasEotn = (c, o = User.data()) => (o.accounts.find(a => a.id === c.account)?.has || ["eotn"]).includes("eotn");
// (a page without the heroes' table, game/heroes.js: none known to need it, so nothing breaks there)
const heroNeedsEotn = h => (h?.campaigns || []).includes(4);
const canRecruit = c => { const eotn = User.broken() || charHasEotn(c);
  return ((c.modes || []).includes("presearing") ? PRE_HEROES.map(n => Object.values(HEROES).find(h => h.name === n)).filter(Boolean) : Object.values(HEROES)).filter(h => eotn || !heroNeedsEotn(h)); };
const PRE_TITLES = new Set([10, 7, 34, 43, 9, 21]);
const isPreSearing = c => (c.modes || []).includes("presearing");
/* A character's goals: what it is after, picked on Characters' Goals tab; the pages list what the goals still need,
   and the Checklist holds their items. Each: id, group, name, titles: the titles it stands for (all of them maxed: the
   goal reached), checks: its Checklist items (mytitles.js CHECKLIST; preChecks: a pre-Searing character's, of
   PRE_CHECKLIST), pre: true for one a pre-Searing character can have too, "only" for one only it can, preGroup: its
   group there, where another (Advanced after the Searing, a basic before it). An item can be several goals': it
   shows for any of them (the follow-up stories' lines are hero ticks, so All heroes' too). A goal is the whole
   group: no single title where there is a Legendary one over it. No account titles: an account has no goals. */
const GOALS = [
  { id: "attr", group: "Basics", name: "200 attribute points", checks: ["attr"] },
  { id: "ports", group: "Basics", name: "Port towns", checks: ["ports"] },
  { id: "storage", group: "Basics", name: "Storage maxed", checks: ["storage"], pre: true },
  { id: "campaigns", group: "Stories", name: "Campaigns completed", checks: ["prophecies", "factions", "nightfall", "eotn"] },
  { id: "wik", group: "Stories", name: "War in Kryta and Hearts of the North", checks: ["wik", "hotn"] },
  { id: "woc", group: "Stories", name: "Winds of Change", checks: ["woc", "wochm"] },
  { id: "elite", group: "Stories", name: "Elite areas completed", checks: ["uw", "fow", "sf", "deep", "urgoz", "doa"] },
  { id: "gear", group: "Advanced", preGroup: "Basics", name: "Gear", checks: ["gear"], preChecks: ["gear"], pre: true },
  { id: "outposts", group: "Advanced", preGroup: "Basics", name: "All outposts", checks: ["outposts"], preChecks: ["preoutposts"], pre: true },
  { id: "skills", group: "Advanced", name: "All skills", checks: ["skills"], eotn: true },  // (Eye of the North's skills among them)
  { id: "heroes", group: "Advanced", preGroup: "Basics", name: "All heroes", checks: ["heroes", "wik", "hotn", "woc", "wochm"], preChecks: ["devona"], pre: true, eotn: true },  // (Eye of the North's heroes among them; not in pre-Searing)
  { id: "ldoa", group: "Titles", name: "Legendary Defender of Ascalon", titles: [21], preChecks: ["ldoa"], pre: "only" },
  { id: "lcarto", group: "Titles", name: "Legendary Cartographer", titles: [1, 2, 18, 30] },
  { id: "lguardian", group: "Titles", name: "Legendary Guardian", titles: [13, 14, 19, 35, 36, 37, 31] },
  { id: "lsh", group: "Titles", name: "Legendary Skill Hunter", titles: [24, 26, 28, 32] },
  { id: "lvanq", group: "Titles", name: "Legendary Vanquisher", titles: [25, 27, 29, 33] },
  { id: "sunspear", group: "Titles", name: "Sunspear", titles: [17] },
  { id: "lightbringer", group: "Titles", name: "Lightbringer", titles: [20] },
  { id: "eotnrep", group: "Titles", name: "Eye of the North reputation", titles: [38, 39, 40, 41], eotn: true },
  { id: "motn", group: "Titles", name: "Master of the North", titles: [42], eotn: true },
  { id: "consumables", group: "Titles", name: "Consumable titles", titles: [7, 34, 43], pre: true },
  { id: "survivor", group: "Titles", name: "Legendary Survivor", titles: [9], pre: true },
];
// the goals a character can have: a pre-Searing one's, or the others'; and the group one of them is in
const goalGroup = (g, c) => (isPreSearing(c) && g.preGroup) || g.group;
// (Travel, until 2026-12-29, was the port towns and the outposts in one: a kept "travel" stands for both)
const GOAL_WAS = { ports: "travel", outposts: "travel" };
const goalsFor = c => GOALS.filter(g => (isPreSearing(c) ? g.pre : g.pre !== "only"));
// the ones a character starts with (a new one, or one from before goals that wasn't a wannabe GWAMM nor retired)
const GOAL_DEFAULT = ["attr", "campaigns"], goalDefault = c => (isPreSearing(c) ? ["ldoa"] : [...GOAL_DEFAULT]);
const USER_LISTS = ["elites", "vanquished", "missionsNM", "missionsHM", "dungeonsNM", "dungeonsHM"];
// what "all" stands for in version 3: the same, but the elites are the 300 there are to capture (not the Eye of the
// North's blessings, Ursan, Volfen and Raven: title skills, taken from no boss, counted by no Skill Hunter title; kept
// before 2026-11-18, dropped when read), the dungeons are the 18 ticked (the Eye of the North's with Secret
// Lair of the Snowmen; not Destruction's Depths, a mission, nor the Piken Square ones), the missions are the 69 story
// ones (not Urgoz's Warren and The Deep), and the heroes are every one;
// frozen, as USER_ALL is
const USER_ALL_V3 = { ...USER_ALL, elites: USER_ALL.elites.filter(id => ![2374, 2379, 2384].includes(id)), missions: USER_ALL.missions.filter(id => id !== 266 && id !== 307), dungeons: [560, 570, 573, 576, 577, 578, 581, 584, 604, 607, 612, 615, 617, 628, 630, 635, 701, 704],
  heroes: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 36, 37, 38, 39] };
const allOf = (k, v = 3) => (v < 3 ? USER_ALL : USER_ALL_V3)[k.replace(/[NH]M$/, "")];
const newUserChar = (id, account = 1) => ({ id, name: `Char${id}`, account, elites: [], vanquished: [], missions: {}, dungeons: {}, goals: [...GOAL_DEFAULT] });
// what's kept (version 1, 2 or 3, checked) as the pages see it
// In the top bar's menu by default: while the record names no one (progress from before the flag, or every tick taken
// off), the first three characters shown, in their order; once anyone is marked, only those. A new character is marked
// on creation while under three are (characters.js)
function menuDefault(o) {
  if (o.chars.some(c => c.inMenu)) return o;
  let n = 0;
  for (const c of o.chars) if (n < 3) { c.inMenu = true; n++; }
  return o;
}
function userFromKept(o) {
  const v = o.v;
  o = userFlat(o);
  const chars = o.chars.map(k => {
    const c = { id: k.id, name: k.name, account: k.account ?? 1 };
    if (k.profession) c.profession = profOfKept(k.profession);
    if (k.modes?.length) c.modes = [...k.modes];
    if (k.gender) c.gender = k.gender;
    if (k.inMenu) c.inMenu = true;
    if (k.mercs) c.mercs = true;
    if (k.razah) c.razah = profOfKept(k.razah);
    if (o.v === 1) Object.assign(c, { elites: k.elites.filter(id => USER_ALL_V3.elites.includes(id)), vanquished: k.vanquished || [], missions: k.missions, dungeons: k.dungeons });
    else {
      const list = key => (k[key] === "all" ? [...allOf(key, v)] : k[key] || []);
      // (elites not in "all" any more, the blessings: dropped)
      Object.assign(c, { elites: list("elites").filter(id => USER_ALL_V3.elites.includes(id)), vanquished: list("vanquished") });
      for (const part of ["missions", "dungeons"]) {
        c[part] = {};
        for (const [m, b] of [["NM", 1], ["HM", 2]]) for (const id of list(part + m)) c[part][id] = (c[part][id] || 0) | b;
      }
    }
    if (k.titles) c.titles = { ...k.titles };
    if (k.heroes) c.heroes = k.heroes === "all" ? [...USER_ALL_V3.heroes] : [...k.heroes];
    if (k.builds) c.builds = [...k.builds];
    { const st = storageKept(k.storage); if (st) c.storage = st; }
    if (k.campaign) c.campaign = k.campaign;
    if (k.note) c.note = k.note;
    if (k.gearNote) c.gearNote = k.gearNote;
    if (k.bornBetween) c.bornBetween = [...k.bornBetween];
    // (its goals, those it can have; from before goals, 2026-12-14: a wannabe GWAMM's are all of them, a retired
    // character's none, another's the usual ones)
    { const can = goalsFor(c).map(g => g.id);
      c.goals = k.goals === "all" || (k.goals === undefined && k.aim === "gwamm") ? can : Array.isArray(k.goals) ? can.filter(id => k.goals.includes(id) || k.goals.includes(GOAL_WAS[id]))
        : k.aim === "retired" || k.retired ? [] : goalDefault(c); }
    if (k.eotnMap !== undefined) c.eotnMap = k.eotnMap;
    for (const r of USER_READINGS) if (k[r]) c[r] = [...k[r]];
    // (a pre-Searing character's All outposts mark from before it had its own id, 2026-11-27: moved to it)
    if (k.checks) c.checks = k.checks.map(x => (x === "outposts" && isPreSearing(c) ? "preoutposts" : x)).filter(x => USER_CHECKS.includes(x));
    return c;
  });
  // (an account's hats kept as "all": every one of them)
  return menuDefault(userNormalize({ v: 2, chars, accounts: (o.accounts || []).map(a => ({ ...a, ...(a.hats === "all" ? { hats: Array.from({ length: USER_HATS }, (_, i) => i + 1) } : {}) })) }));
}
// the pages' progress as it's kept (version 3): each list sorted, "all" when it holds every id, left out when empty;
// the characters under their accounts
function userToKept(o) {
  const chars = o.chars.map(c => {
    const k = { id: c.id, name: c.name };
    if (c.profession) k.profession = PROF_ABBR[c.profession].toLowerCase();
    if (c.modes?.length) k.modes = Object.keys(USER_MODES).filter(m => c.modes.includes(m));
    if (c.gender) k.gender = c.gender;
    if (c.inMenu) k.inMenu = true;
    if (c.mercs) k.mercs = true;
    if (c.razah && (c.heroes || []).includes(15)) k.razah = PROF_ABBR[c.razah].toLowerCase();
    const lists = { elites: c.elites.filter(id => USER_ALL_V3.elites.includes(id)), vanquished: c.vanquished || [] };
    // (a mission or dungeon with no ticks, as Urgoz's Warren, Destruction's Depths or the Piken Square ones, isn't kept)
    for (const part of ["missions", "dungeons"]) for (const [m, b] of [["NM", 1], ["HM", 2]])
      lists[part + m] = Object.entries(c[part]).filter(([id, v]) => v & b && USER_ALL_V3[part].includes(+id)).map(([id]) => +id);
    for (const [key, ids] of Object.entries(lists)) {
      const sorted = [...new Set(ids)].sort((a, b) => a - b), set = new Set(sorted);
      if (allOf(key).every(id => set.has(id)) && sorted.length === allOf(key).length) k[key] = "all";
      else if (sorted.length) k[key] = sorted;
    }
    if (c.titles && Object.keys(c.titles).length) k.titles = c.titles;
    if (c.heroes?.length) { const hs = [...new Set(c.heroes)].sort((a, b) => a - b);
      k.heroes = hs.length === USER_ALL_V3.heroes.length && USER_ALL_V3.heroes.every(id => hs.includes(id)) ? "all" : hs; }
    if (c.builds?.length) k.builds = [...c.builds];
    { const st = storageKept(c.storage); if (st) k.storage = st; }
    if (c.campaign) k.campaign = c.campaign;
    if (c.note?.trim()) k.note = c.note.trim();
    if (c.gearNote?.trim()) k.gearNote = c.gearNote.trim();
    if (c.bornBetween) k.bornBetween = c.bornBetween;
    // (always kept, an empty list too: a character with none is not one from before goals. A goal it has reached is
    // its goal, picked or not: what it got is among what it was after; worked out where mytitles.js is loaded)
    { const can = goalsFor(c), has = can.filter(g => (c.goals || []).includes(g.id) || (typeof goalDone === "function" && goalDone(g, c, o))).map(g => g.id);
      k.goals = can.length && has.length === can.length ? "all" : has; }
    if (c.eotnMap !== undefined) k.eotnMap = c.eotnMap;
    for (const r of USER_READINGS) if (c[r]) k[r] = c[r];
    if (c.checks?.length) k.checks = USER_CHECKS.filter(x => c.checks.includes(x));
    return k;
  });
  return { v: 3, accounts: o.accounts.map(a => ({ ...a, ...(a.hats?.length === USER_HATS ? { hats: "all" } : {}), chars: chars.filter((k, i) => (o.chars[i].account ?? 1) === a.id) })) };
}
// progress as the site keeps it: every character on an account (one kept without, from before accounts: account 1),
// every account a character is on listed (one not listed is added last); the lists' order is the order shown
function userNormalize(o) {
  o.accounts = o.accounts || [];
  // (an account's hat quests ticked done, kept for a few days in 2026-12: read, and dropped)
  for (const a of o.accounts) delete a.hatQuests;
  // (the coins' clock from before, a time: kept as its day)
  for (const a of o.accounts) if (typeof a.reforgedCoinClock === "string" && !/^\d{4}-\d{2}-\d{2}$/.test(a.reforgedCoinClock)) a.reforgedCoinClock = coinDate(Date.parse(a.reforgedCoinClock));
  for (const c of o.chars) {
    c.account = c.account ?? 1;
    if (!o.accounts.some(a => a.id === c.account)) o.accounts.push({ id: c.account });
  }
  // (an account with no "has", one from before it was kept, or a new one: it has Eye of the North, as most do; from
  // then on the list is kept even when empty, so unticking it lasts)
  for (const a of o.accounts) if (a.has === undefined) a.has = ["eotn"];
  return o;
}
const accountName = a => a.name || `Account ${a.id}`;
// the festival hats there are (data/hats.js: ids 1 to this), and the pets (data/pets.js, likewise); what an account can have bought, ticked (has) and
// counted (at most); an account's keys
const USER_HATS = 37, USER_PETS = 37, USER_ACCT_HAS = ["eotn", "bmp", "kits", "rations", "anniversary"], USER_ACCT_COUNTS = { panes: 9, materials: 9, mercs: 8 };
const USER_HAT_EVENTS = ["dragon", "halloween", "wintersday", "canthan"];  // (the festivals with hats: data/hats.js, their keys)
const USER_ACCT_KEYS = ["id", "name", "titles", "reforgedCoinClock", "hats", "hatsDone", "hatQuests", "pets", "has", "panes", "materials", "mercs", "mercHeroes", "note", "goals"];
// an account's mercenary heroes, by their slot: [{ n: the slot, profession, name }]
const acctMercs = a => Object.entries(a?.mercHeroes || {}).map(([n, [p, name]]) => ({ n: +n, profession: profOfKept(p), name })).sort((x, y) => x.n - y.n);
// an account's goals, to pick from (its Goals tab, characters.js): each worked out from what is kept: its account
// titles (titles: all of them maxed; any: one of them), its festival hats, its pets, its chest's panes
const ACCT_GOALS = [
  { id: "salvage", group: "Titles", name: "Max salvage", titles: [45, 46] },
  { id: "lockpicks", group: "Titles", name: "Max lockpick retention", titles: [15, 45] },
  { id: "faction", group: "Titles", name: "Kurzick or Luxon maxed", any: [5, 6] },
  { id: "hats", group: "Account", name: "All festival hats" },
  { id: "pets", group: "Account", name: "All Menagerie pets" },
  { id: "panes", group: "Account", name: "Storage maxed" },
];
/* An account's Reforged Coins, kept by the Purveyor for an account with the bell (its "reforgedCoinClock": 0 never
   taken, else the day they last were, "2026-12-18": the coins' day, from 8:00 UTC to the next; one from before, a
   time, is read as its day; left out without the bell): one a day from 8:00 UTC, at most 3 */
const COINS = { DAY: 864e5, RESET: 8 * 36e5, HOLD: 3 };
const coinDay = t => Math.floor((t - COINS.RESET) / COINS.DAY);
// (the coins' day a moment is in, as kept; and a kept day, or a time from before, as that day's number)
const coinDate = (t = Date.now()) => new Date(coinDay(t) * COINS.DAY).toISOString().slice(0, 10);
const coinDayOf = s => (/^\d{4}-\d{2}-\d{2}$/.test(s) ? Date.parse(s) / COINS.DAY : coinDay(Date.parse(s)));
const coinsWaiting = a => (a.reforgedCoinClock === 0 ? COINS.HOLD : Math.max(0, Math.min(COINS.HOLD, coinDay(Date.now()) - coinDayOf(a.reforgedCoinClock))));
const coinsNext = () => (coinDay(Date.now()) + 1) * COINS.DAY + COINS.RESET;
// what's wrong with an object as progress, or "" when it's fine
function userCheck(o) {
  const isObj = x => x && typeof x === "object" && !Array.isArray(x), isId = x => Number.isInteger(x) && x > 0;
  if (!isObj(o)) return "It isn't an object: it should start with {.";
  if (![1, 2, 3].includes(o.v)) return 'It needs "v": 3 (or 2 or 1, from before).';
  // version 3: its accounts, each with its characters (no "account" of their own), then checked as version 2
  if (o.v === 3) {
    const extra = Object.keys(o).find(k => !["v", "accounts", "builderBuilds", "guides", "settings"].includes(k));
    if (extra) return `Unknown key "${extra}".`;
    const bad = extrasCheck(o);
    if (bad) return bad;
    if (!Array.isArray(o.accounts) || !o.accounts.length) return 'It needs "accounts": a list of at least one account.';
    let n = 0;
    for (const [i, a] of o.accounts.entries()) {
      if (!isObj(a)) return `Account ${i + 1} isn't an object.`;
      const k = Object.keys(a).find(k => ![...USER_ACCT_KEYS, "chars"].includes(k));
      if (k) return `Account ${i + 1}: unknown key "${k}".`;
      if (!Array.isArray(a.chars)) return `Account ${i + 1}: "chars" should be a list of its characters.`;
      for (const c of a.chars) {
        n++;
        if (!isObj(c)) return `Character ${n} isn't an object.`;
        const ck = Object.keys(c).find(k => !USER_KEYS[3].includes(k));
        if (ck) return `Character ${n}: unknown key "${ck}".`;
      }
    }
    o = userFlat(o);
  }
  const extra = Object.keys(o).find(k => !["v", "chars", "accounts"].includes(k));
  if (extra) return `Unknown key "${extra}".`;
  if (!Array.isArray(o.chars)) return 'It needs "chars": a list of characters.';
  // titles reached, character or account: {title id: rank}, a title not reached is left out
  const badTitles = t => t !== undefined && !(isObj(t) && Object.entries(t).every(([id, r]) => /^\d+$/.test(id) && Number.isInteger(r) && r > 0 && r < 100));
  if (o.accounts !== undefined) {
    if (!Array.isArray(o.accounts)) return '"accounts" should be a list.';
    for (const [i, a] of o.accounts.entries()) {
      const at = `Account ${i + 1}`;
      if (!isObj(a)) return `${at} isn't an object.`;
      const k = Object.keys(a).find(k => !USER_ACCT_KEYS.includes(k));
      if (a.reforgedCoinClock !== undefined && a.reforgedCoinClock !== 0 && !(typeof a.reforgedCoinClock === "string" && !isNaN(Date.parse(a.reforgedCoinClock))))
        return `${at}: "reforgedCoinClock" should be 0 (never) or the day they were taken, as "2026-12-18".`;
      if (k) return `${at}: unknown key "${k}".`;
      if (!isId(a.id)) return `${at}: "id" should be a whole number above 0.`;
      if (o.accounts.findIndex(x => x?.id === a.id) !== i) return `${at}: id ${a.id} is used twice.`;
      if (a.name !== undefined && (typeof a.name !== "string" || !a.name.trim() || a.name.length > 40)) return `${at}: "name" should be 1 to 40 characters.`;
      if (badTitles(a.titles)) return `${at}: "titles" should map title ids to the rank reached (a whole number from 1).`;
      if (a.hats !== undefined && a.hats !== "all" && !(Array.isArray(a.hats) && a.hats.length && a.hats.every((h, j) => Number.isInteger(h) && h > 0 && h <= USER_HATS && a.hats.indexOf(h) === j)))
        return `${at}: "hats" should be "all" or list festival hat ids (1 to ${USER_HATS}), each once.`;
      if (a.pets !== undefined && !(Array.isArray(a.pets) && a.pets.length && a.pets.every((p, j) => Number.isInteger(p) && p > 0 && p <= USER_PETS && a.pets.indexOf(p) === j)))
        return `${at}: "pets" should list pet ids (1 to ${USER_PETS}), each once.`;
      if (a.hatsDone !== undefined && !(isObj(a.hatsDone) && Object.keys(a.hatsDone).length && Object.entries(a.hatsDone).every(([k, y]) => USER_HAT_EVENTS.includes(k) && Number.isInteger(y) && y >= 2005 && y <= 9999)))
        return `${at}: "hatsDone" should map a festival (${USER_HAT_EVENTS.join(", ")}) to the year its hats were last had.`;
      if (a.hatQuests !== undefined && !Array.isArray(a.hatQuests) && !isObj(a.hatQuests)) return `${at}: "hatQuests" (from before, no longer kept) should be a list.`;
      if (a.has !== undefined && !(Array.isArray(a.has) && a.has.every((h, j) => USER_ACCT_HAS.includes(h) && a.has.indexOf(h) === j)))
        return `${at}: "has" should list what it has, of ${USER_ACCT_HAS.join(", ")}, each once.`;
      for (const [key, max] of Object.entries(USER_ACCT_COUNTS)) if (a[key] !== undefined && !(Number.isInteger(a[key]) && a[key] > 0 && a[key] <= max))
        return `${at}: "${key}" should be a whole number from 1 to ${max}.`;
      if (a.mercHeroes !== undefined && !(isObj(a.mercHeroes) && Object.keys(a.mercHeroes).length && Object.entries(a.mercHeroes).every(([n, m]) => /^[1-8]$/.test(n) && +n <= (a.mercs || 0)
        && Array.isArray(m) && m.length === 2 && typeof m[0] === "string" && profOfKept(m[0]) && typeof m[1] === "string" && m[1].length <= 40 && !/\n/.test(m[1]))))
        return `${at}: "mercHeroes" should map a mercenary slot the account has bought (1 to "mercs") to [its profession, its name].`;
      if (a.goals !== undefined && !(Array.isArray(a.goals) && a.goals.length && a.goals.every((g, j) => ACCT_GOALS.some(x => x.id === g) && a.goals.indexOf(g) === j)))
        return `${at}: "goals" should list the account's goals, of ${ACCT_GOALS.map(g => g.id).join(", ")}, each once.`;
      if (a.note !== undefined && !(typeof a.note === "string" && a.note && a.note.length <= USER_NOTE_MAX && !/\n/.test(a.note))) return `${at}: "note" should be one line, at most ${USER_NOTE_MAX} characters.`;
    }
  }
  for (const [i, c] of o.chars.entries()) {
    const at = `Character ${i + 1}`;
    if (!isObj(c)) return `${at} isn't an object.`;
    const k = Object.keys(c).find(k => !USER_KEYS[o.v].includes(k));
    if (k) return `${at}: unknown key "${k}".`;
    if (!isId(c.id)) return `${at}: "id" should be a whole number above 0.`;
    if (o.chars.findIndex(x => x?.id === c.id) !== i) return `${at}: id ${c.id} is used twice.`;
    if (typeof c.name !== "string" || !c.name.trim() || c.name.length > 40) return `${at}: "name" should be 1 to 40 characters.`;
    const idList = x => Array.isArray(x) && x.every(isId) && new Set(x).size === x.length;
    if (o.v === 1) {
      if (!idList(c.elites)) return `${at}: "elites" should be a list of skill ids, each once.`;
      for (const part of ["missions", "dungeons"])
        if (!isObj(c[part]) || !Object.entries(c[part]).every(([id, v]) => /^[1-9]\d*$/.test(id) && [1, 2, 3].includes(v))) return `${at}: "${part}" should map ids to 1 (NM), 2 (HM) or 3 (both).`;
      if (c.vanquished !== undefined && !idList(c.vanquished)) return `${at}: "vanquished" should be a list of area ids, each once.`;
      if (c.account !== undefined && !isId(c.account)) return `${at}: "account" should be an account's id.`;
    } else {
      if (!isId(c.account)) return `${at}: "account" should be an account's id.`;
      if (c.profession !== undefined && !profOfKept(c.profession)) return `${at}: "profession" should be one of ${PROF_ABBR.slice(1).map(a => `"${a.toLowerCase()}"`).join(", ")} (or, as before, 1 for Warrior to 10 for Dervish).`;
      if (c.modes !== undefined && !(Array.isArray(c.modes) && c.modes.every(m => USER_MODES[m]) && new Set(c.modes).size === c.modes.length)) return `${at}: "modes" should list game modes of ${Object.keys(USER_MODES).join(", ")}, each once.`;
      if (c.gender !== undefined && !["m", "f"].includes(c.gender)) return `${at}: "gender" should be "m" or "f".`;
      if (c.hidden !== undefined && c.hidden !== true) return `${at}: "hidden" should be true (or left out).`;
      if (c.inMenu !== undefined && c.inMenu !== true) return `${at}: "inMenu" should be true (or left out).`;
      if (c.mercs !== undefined && c.mercs !== true) return `${at}: "mercs" should be true (or left out).`;
      if (c.razah !== undefined && !(typeof c.razah === "string" && profOfKept(c.razah))) return `${at}: "razah" should be one of ${PROF_ABBR.slice(1).map(a => `"${a.toLowerCase()}"`).join(", ")} (or left out).`;
      if (c.example !== undefined && c.example !== true) return `${at}: "example" should be true (or left out).`;
      if (c.mock !== undefined && c.mock !== true) return `${at}: "mock" should be true (or left out).`;
      if (c.heroes !== undefined && c.heroes !== "all" && !idList(c.heroes)) return `${at}: "heroes" should be "all" or a list of hero ids, each once.`;
      if (c.note !== undefined && !(typeof c.note === "string" && c.note.length <= USER_NOTE_MAX && !/\n/.test(c.note))) return `${at}: "note" should be one line, at most ${USER_NOTE_MAX} characters.`;
      if (c.gearNote !== undefined && !(typeof c.gearNote === "string" && c.gearNote.trim() && c.gearNote.length <= USER_GEAR_NOTE_MAX)) return `${at}: "gearNote" should be text, at most ${USER_GEAR_NOTE_MAX} characters.`;
      if (c.retired !== undefined && c.retired !== true) return `${at}: "retired" should be true (or left out).`;
      if (c.aim !== undefined && !["gwamm", "retired"].includes(c.aim)) return `${at}: "aim" should be "gwamm" or "retired" (or left out).`;
      if (c.goals !== undefined && c.goals !== "all" && !(Array.isArray(c.goals) && c.goals.every(g => GOALS.some(x => x.id === g) || Object.values(GOAL_WAS).includes(g)) && new Set(c.goals).size === c.goals.length))
        return `${at}: "goals" should be "all" or a list of goal ids, each once (${GOALS.map(g => g.id).join(", ")}).`;
      const r = c.bornBetween;
      if (r !== undefined && !(Array.isArray(r) && r.length === 2 && r.every(t => typeof t === "string" && !isNaN(Date.parse(t))) && Date.parse(r[0]) <= Date.parse(r[1])))
        return `${at}: "bornBetween" should be [the earliest, the latest] time it can have been made.`;
      if (c.campaign !== undefined && ![1, 2, 3].includes(c.campaign)) return `${at}: "campaign" should be 1 (Prophecies), 2 (Factions) or 3 (Nightfall).`;
      if (c.storage !== undefined && !storageOk(c.storage)) return `${at}: "storage" should be [backpack [1, 4], belt pouch, bag, second bag, each [type, rows], then the equipment pack's rows].`;
      if (c.builds !== undefined && !(Array.isArray(c.builds) && c.builds.every(b => typeof b === "string" && /^[A-Za-z0-9+/]{1,200}$/.test(b)))) return `${at}: "builds" should be a list of skill template codes.`;
      const badR = USER_READINGS.find(r => c[r] !== undefined && !(Array.isArray(c[r]) && c[r].length === 2 && Number.isInteger(c[r][0]) && c[r][0] >= 1
        && typeof c[r][1] === "string" && !isNaN(Date.parse(c[r][1]))));
      if (badR) return `${at}: "${badR}" should be [the amount (a whole number from 1), when it was typed in].`;
      if (c.played && c.playedOutside && c.playedOutside[0] > c.played[0]) return `${at}: "playedOutside" should be no more hours than "played".`;
      if (c.eotnMap !== undefined && !(Number.isInteger(c.eotnMap) && c.eotnMap >= 0)) return `${at}: "eotnMap" should be the Eye of the North map's Master of the North points (a whole number from 0).`;
      if (c.checks !== undefined && !(Array.isArray(c.checks) && c.checks.every(x => USER_CHECKS.includes(x) || USER_CHECKS_OLD.includes(x)) && new Set(c.checks).size === c.checks.length)) return `${at}: "checks" should list Checklist items of ${USER_CHECKS.join(", ")}, each once.`;
      const bad = USER_LISTS.find(k => c[k] !== undefined && c[k] !== "all" && !idList(c[k]));
      if (bad) return `${at}: "${bad}" should be "all" or a list of ids, each once.`;
    }
    if (badTitles(c.titles)) return `${at}: "titles" should map title ids to the rank reached (a whole number from 1).`;
  }
  return "";
}
// (said where a page is about a character and there is none yet: the way to add one, the Characters page's About)
const ADD_CHAR = '<a href="characters?view=about">Add a character</a>';
const userRaw = () => { try { return `${localStorage.getItem(USER_KEY)}|${localStorage.getItem(USER_CHAR_KEY)}`; } catch { return ""; } };
/* The starter: what a newcomer has before anything is saved: one account, with no characters (the Characters page
   then opens on its About, with the form to add one). In the backup's shape (v3). */
const starterProgress = () => ({ v: 3, accounts: [{ id: 1, chars: [] }] });
/* The progress downloaded as a backup file, as the Backup page's Download makes it (the same name: the day, in your own
   time, and the count of characters and accounts; broken progress, as it is kept, by the day alone). False when
   nothing is saved. A [data-user-download] anywhere does it on a click, and says so. */
function userDownload() {
  const raw = User.stored();
  if (raw == null) return false;
  let text = raw, size = "";
  if (!User.broken()) { const o = User.data(); text = JSON.stringify({ ...userToKept(o), ...extrasKept() }); size = `-${o.chars.length}c${o.accounts.length}a`; }
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([text], { type: "application/json" }));
  a.download = `guild-wars-today-data-${ymd()}${size}.json`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  return true;
}
document.addEventListener("click", e => { const b = e.target.closest?.("[data-user-download]"); if (b) b.textContent = userDownload() ? "Downloaded" : "Nothing saved yet"; });
/* A button held for a moment to act (its data-hold: the milliseconds), so nothing goes by a stray click: the fill creeps
   across it while held (class u-hold); let go sooner, nothing happens. From the keyboard (Enter or Space), the site's
   question instead, with the button's text as the action. On a touch screen the long press is the hold: the browser's
   own long-press menu is kept off. */
function holdToAct(btn, f) {
  let timer = null, hint = null;
  const stop = () => { clearTimeout(timer); timer = null; btn.style.setProperty("--t", "0s"); btn.style.setProperty("--hold", "0%"); };
  // (a click, let go before the time: the button shakes and a note under it says to hold, for a couple of seconds;
  // a click looked like a button that did nothing)
  const explain = () => { btn.classList.remove("u-shake"); void btn.offsetWidth; btn.classList.add("u-shake");
    hint?.remove(); hint = document.createElement("div"); hint.className = "tip u-hold-hint"; hint.textContent = `Hold the button ${+btn.dataset.hold >= 1500 ? `for ${Math.round(+btn.dataset.hold / 1000)} seconds ` : ""}to ${btn.textContent.trim().replace(/^\w/, m => m.toLowerCase())}`;
    document.body.append(hint); const r = btn.getBoundingClientRect(), w = hint.offsetWidth; hint.style.left = `${Math.max(4, Math.min(innerWidth - w - 4, r.left + r.width / 2 - w / 2))}px`; hint.style.top = `${r.bottom + 6}px`;
    const h = hint; setTimeout(() => { h.remove(); if (hint === h) hint = null; }, 2200); };
  btn.addEventListener("pointerdown", e => { if (e.button) return; try { btn.setPointerCapture(e.pointerId); } catch { /* no such pointer: a key, a script */ }
    btn.style.setProperty("--t", `${btn.dataset.hold}ms`); btn.style.setProperty("--hold", "100%"); timer = setTimeout(() => { stop(); f(); }, +btn.dataset.hold); });
  btn.addEventListener("pointerup", () => { if (timer) explain(); stop(); });
  for (const ev of ["pointercancel", "lostpointercapture"]) btn.addEventListener(ev, stop);
  btn.addEventListener("contextmenu", e => e.preventDefault());
  btn.addEventListener("keydown", async e => { if (e.key !== "Enter" && e.key !== " ") return; e.preventDefault();
    if (await ask({ title: `${btn.textContent.trim()}?`, body: btn.title || "", ok: btn.textContent.trim(), danger: btn.classList.contains("danger"), focus: "cancel" })) f(); });
}
let userSeen = userRaw();  // what this page last drew from
let starterCache = null;  // the starter, as kept, while nothing is saved
const User = {
  // what's kept, as text: null when nothing is
  stored() { try { return localStorage.getItem(USER_KEY); } catch { return null; } },
  // kept progress that can't be read (broken, or by a newer site): the pages go without it, and nothing writes over it
  // but the Backup page's reset, once it's been copied
  broken() { const t = User.stored(); if (t == null) return false; try { return !!userCheck(JSON.parse(t)); } catch { return true; } },
  // (nothing saved yet: the starter, unsaved until something is changed; made once per page, since the pages
  // ask for the data many times a draw, and handed out as a fresh copy each time, as the saved data is, so a change a
  // refused save left behind doesn't linger)
  data() {
    if (!User.broken()) try { const o = JSON.parse(User.stored()); if (o) return userFromKept(o); } catch { /* none yet */ }
    return userFromKept(starterCache ??= starterProgress());
  },
  // (read-only: refused, with the notice; force: loading a backup, which a read-only copy is made by)
  // (storage blocked or full: nothing kept, said once, and false back so no page says it saved)
  save(o, force = false) {
    if (User.broken() || (!force && readOnlyBlocks())) return false;
    try { localStorage.setItem(USER_KEY, JSON.stringify(userToKept(userNormalize(o)))); }
    catch { saveFailed(); return false; }
    userSeen = userRaw();
    markPre();  // (the first character added, or the last deleted: the ticks show, or go)
    globalThis.goalsChanged?.();
    globalThis.headerChar?.();
    return true;
  },
  // the Backup page's way out of broken progress: all of it gone, a fresh start
  reset() { try { localStorage.removeItem(USER_KEY); localStorage.removeItem(USER_CHAR_KEY); } catch { /* storage blocked */ } userSeen = userRaw(); globalThis.headerChar?.(); },
  // the character shown: the one picked on Characters, else the first
  // (no characters yet: a blank one, of no list, so the pages read it as nothing done; User.none says so, and nothing
  // is changed on it)
  char(o = User.data()) {
    let id = null; try { id = +localStorage.getItem(USER_CHAR_KEY); } catch { /* storage blocked */ }
    return o.chars.find(c => c.id === id) || o.chars[0] || { ...newUserChar(0, o.accounts[0]?.id ?? 1), name: "" };
  },
  none(o = User.data()) { return !o.chars.length; },
  // (the ticks on the page follow the character picked; userchange tells the pages drawing more from it)
  pick(id) { try { localStorage.setItem(USER_CHAR_KEY, id); } catch { /* storage blocked */ } userSeen = null; userSync(); globalThis.headerChar?.(); },
  captured(id) { return User.char().elites.includes(+id); },
  vanquished(id) { return (User.char().vanquished || []).includes(+id); },
  recruited(id) { return (User.char().heroes || []).includes(+id); },
  setRecruited(id, on) { User.change(c => { const hs = new Set(c.heroes || []); if (on) hs.add(+id); else hs.delete(+id); if (hs.size) c.heroes = [...hs].sort((a, b) => a - b); else delete c.heroes; if (!hs.has(15)) delete c.razah; }); },
  // the shown character's account
  account(o = User.data()) { return o.accounts.find(a => a.id === User.char(o).account); },
  // the rank reached in a title, kept on the character or on its account (by the title's scope); 0: not reached
  titleRank(id, scope) { return ((scope === "account" ? User.account()?.titles : User.char().titles) || {})[id] || 0; },
  // set a title's rank (0: not reached, and left out; a titles list only while it holds one)
  setTitle(id, scope, rank) {
    const o = User.data(), c = User.char(o), holder = scope === "account" ? User.account(o) : c;
    if (scope !== "account" && User.none(o)) return false;
    // (a character's title marked by hand: no card of its own, but Kind of a Big Deal's when it lifts its rank; an
    // account's: none)
    const was = scope === "account" ? null : titleMarks(c, o);
    holder.titles = holder.titles || {};
    if (rank) holder.titles[id] = rank; else delete holder.titles[id];
    if (!Object.keys(holder.titles).length) delete holder.titles;
    const ok = User.save(o);
    if (ok) titleCard(was, c, o);
    return ok;
  },
  // the percent of the Eye of the North map explored (undefined: not worked out, and left out)
  setEotnMap(map) { User.change(c => { if (map === undefined) delete c.eotnMap; else c.eotnMap = map; }); },
  done(part, id) { return User.char()[part][id] || 0; },
  // change the shown character's progress
  // (a title maxed by it: the congratulations card, titleCard)
  change(f) { const o = User.data(); if (User.none(o)) return; const was = titleMarks(User.char(o), o); f(User.char(o)); if (User.save(o)) titleCard(was, User.char(o), o); },
  setCaptured(id, on) { User.change(c => { c.elites = c.elites.filter(x => x !== +id); if (on) c.elites.push(+id); c.elites.sort((a, b) => a - b); }); },
  setDone(part, id, v) { User.change(c => { if (v) c[part][id] = v; else delete c[part][id]; }); },
  // many at once, saved once
  setCapturedMany(ids, on) {
    User.change(c => { const s = new Set(c.elites); for (const id of ids) if (on) s.add(+id); else s.delete(+id); c.elites = [...s].sort((a, b) => a - b); });
  },
  // areas vanquished
  setVanquishedMany(ids, on) {
    User.change(c => {
      const s = new Set(c.vanquished); for (const id of ids) if (on) s.add(+id); else s.delete(+id);
      c.vanquished = [...s].sort((a, b) => a - b);
    });
  },
};
// a pre-Searing character picked: no missions, vanquishes or elite captures there, so the ticks and the filters by
// progress are hidden (the page's u-pre class, style.css; its ticks kept), and a line says why (a .u-pre-note)
const prePicked = () => !User.broken() && isPreSearing(User.char());
function markPre() {
  const pre = prePicked();
  // (no characters yet: nothing to tick for, the ticks hidden likewise, the page's u-nochar class)
  document.documentElement.classList.toggle("u-nochar", !User.broken() && User.none());
  document.documentElement.classList.toggle("u-pre", pre);
  if (pre) for (const p of document.querySelectorAll(".u-pre-note")) p.innerHTML = `${charLabel(User.char())} stays in pre-Searing: nothing here to tick.`;
}
markPre();
addEventListener("userchange", markPre);
// back on a tab after the progress or the character changed in another: its ticks show the new state, and a page that
// lists by progress draws again (on "userchange")
// (also when the page is shown again from the browser's back/forward cache, or its tab comes back into view)
function userSync() {
  if (userRaw() === userSeen) return;
  userSeen = userRaw();
  const c = User.char();
  for (const b of document.querySelectorAll(".utick[data-elite]")) b.setAttribute("aria-pressed", c.elites.includes(+b.dataset.elite));
  for (const b of document.querySelectorAll(".utick[data-vanq]")) b.setAttribute("aria-pressed", (c.vanquished || []).includes(+b.dataset.vanq));
  for (const b of document.querySelectorAll(".utick[data-hero]")) b.setAttribute("aria-pressed", (c.heroes || []).includes(+b.dataset.hero));
  for (const g of document.querySelectorAll(".uticks")) for (const b of g.querySelectorAll(".utick")) b.setAttribute("aria-pressed", !!((c[g.dataset.part][g.dataset.id] || 0) & +b.dataset.mode));
  dispatchEvent(new Event("userchange"));
}
// (as soon as another tab saves, while this one is in the background; and on coming back, as a safety net)
addEventListener("storage", e => { if (e.key === USER_KEY || e.key === USER_CHAR_KEY || e.key === null) userSync(); });
addEventListener("focus", userSync);
addEventListener("pageshow", userSync);
document.addEventListener("visibilitychange", () => { if (!document.hidden) userSync(); });
// (the top bar drew its character menu before this script: again now)
globalThis.headerChar?.();
// an elite there is to capture: not a PvP version, nor the Eye of the North's blessings (Ursan, Volfen, Raven: title
// skills, taken from no boss, counted by no Skill Hunter title). The 300 the elite pages, the captures and the counts go by
const isCapturable = s => !!s && !!s.elite && !s.pvp_only && s.campaign !== 4;
let CAPTURABLE = null; const capturableElites = () => (CAPTURABLE ??= Object.keys(SKILLS).filter(id => isCapturable(SKILLS[id])).map(Number));
// the ticks: an elite captured, a mission or dungeon done in normal and hard mode
// (a list passes what it knows already: reading the progress for each row is slow)
const eliteTick = (id, on = User.captured(id), label = "") => `<button type="button" class="utick${label ? "" : " ck"}" data-elite="${id}" aria-pressed="${on}" title="Captured">${label ? `<span class="ubox"></span>${label}` : "✓"}</button>`;
// a hero recruited (the hero's page; Characters' Heroes tab has its own pills)
const heroTick = (id, on = User.recruited(id), label = "") => `<button type="button" class="utick${label ? "" : " ck"}" data-hero="${id}" aria-pressed="${on}" title="Recruited">${label ? `<span class="ubox"></span>${label}` : "✓"}</button>`;
// an area vanquished (one with foes to vanquish)
const vanqTick = (id, on = User.vanquished(id), label = "") => `<button type="button" class="utick${label ? "" : " ck"}" data-vanq="${id}" aria-pressed="${on}" title="Vanquished">${label ? `<span class="ubox"></span>${label}` : "✓"}</button>`;
// the missions with normal and hard mode to tick: the story ones (not the elite ones, Urgoz's Warren and The Deep, nor
// challenge, competitive or PvP ones)
const hasModes = m => m?.kind === "story";
// the progress kept for them (a tick from before a kind lost its modes is kept, not counted)
const modeProgress = (c, part) => Object.entries(c[part]).filter(([id]) => part !== "missions" || hasModes(MISSIONS[id])).map(([, v]) => v);
// the done filter: "1" not done in NM, "2" not done in HM, "a" not done in one of them or both
const missing = (v = 0, mode) => (mode === "a" ? (v & 3) !== 3 : !(v & +mode));
const doneTicks = (part, id, v = User.done(part, id), label = "") => { return `<span class="uticks" data-part="${part}" data-id="${id}">${label ? `<span class="ulabel">${label}</span>` : ""}${[[1, "NM", "Normal mode"], [2, "HM", "Hard mode"]].map(([b, l, t]) =>
  `<button type="button" class="utick" data-mode="${b}" aria-pressed="${!!(v & b)}" title="Done in ${t}: click to change">${label ? '<span class="ubox"></span>' : ""}${l}</button>`).join("")}</span>`; };
// a tick column's title: on hover (or focus), Check all and Uncheck all (for NM and HM each, where it has both), for
// the ticks in the rows shown (the list named by its data-bulk-list), after an are-you-sure
const bulkMenu = (list, modes = false) => ` <span class="bulk-menu" data-bulk-list="${list}">${(modes
  ? [[1, 1, "Check all NM"], [1, 2, "Check all HM"], [0, 1, "Uncheck all NM"], [0, 2, "Uncheck all HM"]]
  : [[1, 0, "Check all"], [0, 0, "Uncheck all"]]).map(([on, m, label]) => `<button type="button" data-bulk="${on}"${m ? ` data-mode="${m}"` : ""}>${label}</button>`).join("")}</span>`;
for (const s of document.querySelectorAll(".bulk-slot")) s.outerHTML = bulkMenu(s.dataset.list, s.dataset.modes === "1");
document.addEventListener("click", async e => {
  const b = e.target.closest("[data-bulk]");
  if (!b) return;
  e.preventDefault(); e.stopPropagation();
  const list = document.querySelector(b.closest("[data-bulk-list]").dataset.bulkList), on = b.dataset.bulk === "1";
  if (User.broken()) return askBroken();
  if (readOnlyBlocks()) return;
  const elites = [...new Set([...list.querySelectorAll(".utick[data-elite]")].map(x => x.dataset.elite))];
  const vanqs = [...new Set([...list.querySelectorAll(".utick[data-vanq]")].map(x => x.dataset.vanq))];
  const done = [...list.querySelectorAll(".uticks[data-part]")].map(g => [g.dataset.part, g.dataset.id]);
  const n = elites.length + vanqs.length + done.length, who = User.char().name, m = +b.dataset.mode || 0, mode = ["", "NM", "HM"][m];
  if (!n) return;
  const many = (k, w) => `${k} ${w}${k === 1 ? "" : "s"}`;
  const what = elites.length ? `${many(elites.length, "elite")} as captured` : vanqs.length ? `${many(vanqs.length, "area")} as vanquished` : `${many(done.length, done[0][0] === "dungeons" ? "dungeon" : "mission")} as done in ${mode}`;
  if (!await ask({ title: on ? `Mark the ${what}, all shown, for ${who}?` : `Clear the ${mode ? `${mode} ` : ""}ticks of all ${n} shown for ${who}?`,
    ok: on ? "Check all" : "Uncheck all", danger: !on, focus: on ? "ok" : "cancel" })) return;
  if (elites.length) User.setCapturedMany(elites, on);
  if (vanqs.length) User.setVanquishedMany(vanqs, on);
  // NM and HM are bits of one number: set or clear the one asked for, keep the other
  if (done.length) User.change(c => { for (const [part, id] of done) { const v = on ? (c[part][id] || 0) | m : (c[part][id] || 0) & ~m; if (v) c[part][id] = v; else delete c[part][id]; } });
  b.blur();
  dispatchEvent(new Event("userchange"));
}, true);
// a tick is clicked: before the row it may sit in (a link, or a row that opens) sees the click
document.addEventListener("click", e => {
  const b = e.target.closest(".utick");
  if (!b || b.closest(".ck-list")) return;  // (the Checklist tab's ticks are its own)
  e.preventDefault(); e.stopPropagation();
  if (User.broken()) return askBroken();
  if (readOnlyBlocks()) return;
  const on = b.getAttribute("aria-pressed") !== "true";
  if (b.dataset.elite) {
    User.setCaptured(b.dataset.elite, on);
    for (const x of document.querySelectorAll(`.utick[data-elite="${b.dataset.elite}"]`)) x.setAttribute("aria-pressed", on);
  } else if (b.dataset.vanq) {
    User.setVanquishedMany([b.dataset.vanq], on);
    for (const x of document.querySelectorAll(`.utick[data-vanq="${b.dataset.vanq}"]`)) x.setAttribute("aria-pressed", on);
  } else if (b.dataset.hero) {
    User.setRecruited(b.dataset.hero, on);
    for (const x of document.querySelectorAll(`.utick[data-hero="${b.dataset.hero}"]`)) x.setAttribute("aria-pressed", on);
  } else {
    const g = b.parentElement, v = User.done(g.dataset.part, g.dataset.id) ^ +b.dataset.mode;
    User.setDone(g.dataset.part, g.dataset.id, v);
    b.setAttribute("aria-pressed", on);
  }
  // a list filtered by progress draws again, so a row the tick takes out of it goes
  dispatchEvent(new Event("userchange"));
}, true);

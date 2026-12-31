"use strict";
// the Accounts table's stats (Characters' Accounts, under the table): the player, over every
// account: how long, how much, and what they like, each by its name
function playerStatsHTML(o) {
  const DAY = 864e5, YEAR = 365.2425 * DAY, now = Date.now(), nf = v => Math.round(v).toLocaleString("en"), n = (v, u) => `${nf(v)} ${u}${Math.round(v) === 1 ? "" : "s"}`, b = t => `<b>${t}</b>`;
  const long = ms => { const m = Math.floor(ms / (YEAR / 12)), y = Math.floor(m / 12); return y ? `${n(y, "year")}${m % 12 ? ` and ${n(m % 12, "month")}` : ""}` : m ? n(m, "month") : n(ms / DAY, "day"); };
  const cs = o.chars.map(c => ({ c, p: profOfKept(c.profession), h: c.played?.[0] || 0, out: c.playedOutside?.[0] || 0, xp: c.xp?.[0] || 0, lo: c.bornBetween ? Date.parse(c.bornBetween[0]) : null, hi: c.bornBetween ? Date.parse(c.bornBetween[1]) : null }));
  const found = [], add = (name, text) => found.push(`<b class="xac-name">${name}</b>: ${text}`), sum = (vs, f) => vs.reduce((s, v) => s + f(v), 0);
  const hours = sum(cs, v => v.h), out = sum(cs.filter(v => v.h), v => v.out), dated = cs.filter(v => v.lo != null), first = dated.length ? Math.min(...dated.map(v => v.hi)) : null;
  if (first != null) add("Playing for", `${b(now - first >= YEAR ? n(Math.floor((now - first) / YEAR), "year") : long(now - first))}, since ${new Date(first).toLocaleDateString("en", { month: "long", year: "numeric", timeZone: "UTC" })}`);
  if (hours) add("Time played", `${b(n(hours, "hour"))}: ${b(long(hours * 36e5))} of play without a break`);
  if (hours && first != null) add("On average", `${b(`${(hours / ((now - first) / DAY)).toFixed(1)} hours a day`)}: ${(100 * hours * 36e5 / (now - first)).toFixed(0)}% of all the time since you started playing`);
  if (hours && out) add("Out and about", `${b(`${Math.round(100 * out / hours)}%`)} of the hours, the rest in towns and outposts`);
  // the favourite professions: the five best placed over five lists together, each a list of the professions from most
  // to least: by time played, own titles maxed, missions done, experience, characters made (places added up, a list a
  // profession is not on counting as last). The lists themselves are in the Stats tab's numbers
  { const sc = charScores(o), img = p => `<img class="xan-p" src="img/prof/${PROFS[p]}.png" alt="">`, tally = f => { const m = new Map(); for (const v of cs) if (v.p) m.set(v.p, (m.get(v.p) || 0) + f(v)); return m; };
    const made = tally(() => 1), time = tally(v => v.h), titles = tally(v => sc.get(v.c.id).did[2]), missions = tally(v => sc.get(v.c.id).did[0] + sc.get(v.c.id).did[1]), exp = tally(v => v.xp);
    const lists = [time, titles, missions, exp, made].map(m => [...m].filter(x => x[1]).sort((x, y) => y[1] - x[1]).map(x => x[0])).filter(l => l.length);
    const place = p => lists.reduce((s, l) => s + (l.includes(p) ? l.indexOf(p) : 10), 0);
    const favs = [...made.keys()].sort((x, y) => place(x) - place(y)).slice(0, 5);
    if (favs.length) add(favs.length > 1 ? "Favourite professions" : "Favourite profession", favs.map(i => `${img(i)}${b(PROFS[i])}`).join(", ")); }
  return found.length ? `<div class="xan-kind"><h3>Stats</h3><ul>${found.map(t => `<li>${t}</li>`).join("")}</ul></div>` : "";
}
// Characters' Stats tab (All, and each account's): the characters' data, counted and read closely. Every character saved
// is held against the game's history (what existed when it was made) and against itself (numbers that can't both be
// true): what can't be true is listed first. Then the numbers; and, for all the accounts, the trivia, each by its name.
// A character's time of making is a range (bornBetween): "before a day" means the whole range is before it.
// In an account's tab: what is said of its characters only, and the numbers its own
(() => {
  const DAY = 864e5, HOUR = 36e5, YEAR = 365.2425 * DAY;
  const D = s => Date.parse(`${s}T00:00:00Z`);
  // the days the checks turn on (Guild Wars Wiki: the campaigns' releases, the preview events, the updates)
  const AT = { release: D("2005-04-28"), fpe: D("2006-03-24"), factions: D("2006-04-28"), npe: D("2006-09-22"), nightfall: D("2006-10-27"),
    dhuum: D("2025-12-18"), melandru: D("2026-01-28") };
  // the releases that opened a way to make a character (data/releases.js, by name): the campaigns, and the modes
  const OPENED = ["Prophecies", "Factions", "Nightfall", "Reforged", "Melandru"];
  const SLOTS_MAX = 35;
  const day = t => new Date(t).toLocaleDateString("en", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });
  const n = (v, u) => `${Math.round(v).toLocaleString("en")} ${u}${Math.round(v) === 1 ? "" : "s"}`;
  const long = ms => { const m = Math.floor(ms / (YEAR / 12)), y = Math.floor(m / 12); return y ? `${n(y, "year")}${m % 12 ? ` ${n(m % 12, "month")}` : ""}` : m ? n(m, "month") : n(ms / DAY, "day"); };
  const list = x => (Array.isArray(x) ? x : []);
  const windows = (e, y) => { const at = (yy, [m, d, t]) => Date.UTC(yy, m - 1, d, ...t.split(":").map(Number)); return [at(y, e.start), at(e.end[0] < e.start[0] ? y + 1 : y, e.end)]; };

  let el = null;
  function draw() { el = document.getElementById("xan");
    if (User.stored() == null || User.broken()) { el.innerHTML = `<p class="dim">Nothing to read yet: this looks at your own characters. Add them on <a href="characters">Characters</a>, with what /age says for each.</p>`; return; }
    const o = User.data(), now = Date.now(), many = o.accounts.length > 1;
    // (only: the account whose tab this is, by its place; null: All)
    const onlyId = globalThis.acctOnly?.() ?? null, only = onlyId == null ? null : o.accounts.findIndex(a => a.id === onlyId), mine = v => only == null || v.ai === only;
    const cs = o.chars.map(c => { const [lo, hi] = c.bornBetween ? c.bornBetween.map(Date.parse) : [null, null], ai = o.accounts.findIndex(a => a.id === c.account);
      return { c, p: profOfKept(c.profession), lo, hi, mid: lo == null ? null : (lo + hi) / 2, w: lo == null ? null : hi - lo, ai, a: o.accounts[ai], name: String(c.name || "").trim(),
        xp: c.xp?.[0], played: c.played?.[0], out: c.playedOutside?.[0] }; });
    { const sc = charScores(o); for (const [i, v] of cs.entries()) Object.assign(v, { at: i }, sc.get(v.c.id)); }
    const matters = (a, b) => b.pts - a.pts || (b.out || 0) - (a.out || 0) || (a.hi ?? Infinity) - (b.hi ?? Infinity) || a.at - b.at;
    const dated = cs.filter(v => v.lo != null).sort((a, b) => a.lo - b.lo), scope = cs.filter(mine), datedS = dated.filter(mine);
    const who = (v, icon = true) => `<b class="xan-n">${icon && v.p ? `<img class="xan-p" src="img/prof/${PROFS[v.p]}.png" alt="">` : ""}${esc(v.name)}${many && v.ai !== only ? `<span class="xan-a">#${v.ai + 1}</span>` : ""}</b>`;
    const whos = vs => vs.map(who).join(", ");
    const before = (v, t) => v.hi != null && v.hi < t;
    // the findings, by kind; those saying the same of several characters are told once, of them all
    const found = { wrong: [], together: [], alike: [] };
    // (v: the character it is said of; without one, inv: those it involves, characters or { ai: an account's place };
    // neither: said of the characters in scope as a whole)
    const add = (kind, v, text, name, inv = null) => { const f = found[kind].find(x => x.text === text && x.name === name); if (f) f.vs.push(v); else found[kind].push({ vs: v ? [v] : null, text, name, inv }); };

    // ---- odd: at odds with the game's history, and what explains it
    for (const v of cs) {
      const camp = madeIn(v.c);
      if ((v.p === 7 || v.p === 8 || camp === 2) && before(v, AT.factions - DAY)) { const what = v.p === 7 ? "an Assassin" : v.p === 8 ? "a Ritualist" : "from Cantha";
        if (v.lo >= AT.fpe) add("together", v, `${what} from before Factions came out: made in the Factions Preview Event, March 24–26, 2006, whose characters were kept`, "Factions preview");
        else add("wrong", v, `${what}, yet made before Factions came out (April 28, 2006), and before its preview event too`, undefined); }
      if ((v.p === 9 || v.p === 10 || camp === 3) && before(v, AT.nightfall)) { const what = v.p === 9 || v.p === 10 ? `a ${PROFS[v.p]}` : "from Elona";
        if (v.lo >= AT.npe) add("together", v, `${what} from before Nightfall came out: made in the Nightfall Preview Event, September 22–24, 2006`, "Nightfall preview");
        else add("wrong", v, `${what}, yet made before Nightfall came out (October 27, 2006), and before its preview event too`, undefined); }
      if (before(v, AT.release - DAY)) add("wrong", v, "made before the game came out (April 28, 2005)", undefined);
      if (list(v.c.modes).includes("dhuum") && before(v, AT.dhuum)) add("wrong", v, "under Dhuum's Covenant, yet made before it existed (December 18, 2025): a mode is chosen when the character is made", undefined);
      if (list(v.c.modes).includes("melandru") && before(v, AT.melandru)) add("wrong", v, "under Melandru's Accord, yet made before it existed (January 28, 2026): a mode is chosen when the character is made", undefined);
      // (hard mode ticked where normal mode isn't: usual here and there, told only of a character that mostly does it)
      { const all = Object.values(v.c.missions || {}).filter(b => b & 2), hm = all.filter(b => !(b & 1)).length;  // (a mission's marks: 1 normal mode, 2 hard mode)
        if (all.length >= 5 && hm >= all.length / 2) add("together", v, hm === all.length ? `none of its ${n(hm, "hard mode mission")} is ticked in normal mode` : `${hm} of its ${n(all.length, "hard mode mission")} aren't ticked in normal mode`, hm === all.length ? "Hard mode only" : "Hard mode first"); }
    }

    // ---- wrong: can't be true as saved
    const razah = +Object.keys(HEROES).find(id => HEROES[id].name === "Razah"), devona = +Object.keys(HEROES).find(id => HEROES[id].name === "Devona");
    const names = new Map();
    for (const v of cs) { const k = v.name.toLowerCase(); if (k) names.set(k, [...(names.get(k) || []), v]); }
    for (const [, vs] of names) if (vs.length > 1) for (const v of vs) add("wrong", v, "share one name: the game gives a name to one character only", undefined);
    for (const v of cs) {
      const c = v.c, pre = isPreSearing(c);
      if (v.lo != null && v.lo > v.hi) add("wrong", v, "made between two times that are the wrong way round", undefined);
      if (v.hi != null && v.hi > now + DAY) add("wrong", v, "made in the future", undefined);
      if (v.out != null && v.played != null && v.out > v.played && !(Date.parse(c.playedOutside[1]) - Date.parse(c.played[1]) > HOUR)) add("wrong", v, `${n(v.out, "hour")} played outside towns, of only ${n(v.played, "hour")} played`, undefined);
      if (v.played != null && v.lo != null && v.played * HOUR > Date.parse(c.played[1]) - v.lo) add("wrong", v, `${n(v.played, "hour")} played, more than the hours since it was made`, undefined);
      if (v.name.length > 19) add("wrong", v, "a name longer than the 19 letters the game allows", undefined);
      else if (v.name && v.name.length < 3) add("wrong", v, "a name shorter than the 3 letters the game asks for", undefined);
      if (/[^\p{L} ]/u.test(v.name)) add("wrong", v, "a name with something other than letters and spaces", undefined);
      else if (v.name.split(/\s+/).some(w => !/^\p{Lu}\p{Ll}*$/u.test(w))) add("wrong", v, "a name not written as the game writes it, each word capitalised and the rest small: mistyped?", undefined);
      if (c.mercs && !v.a?.mercs) add("wrong", v, "has unlocked the mercenary heroes, on an account with no mercenary slots", undefined);
      if (c.razah && Array.isArray(c.heroes) && !c.heroes.includes(razah)) add("wrong", v, "Razah has been given a profession, but isn't among its heroes", undefined);
      if (pre && (v.p >= 7 || list(c.heroes).some(h => h !== devona) || c.heroes === "all" || list(c.vanquished).length || Object.keys(c.missions || {}).length || Object.keys(c.dungeons || {}).length || list(c.elites).length || c.eotnMap))
        add("wrong", v, "marked as staying in pre-Searing, yet has what can't be had there", undefined);
      if (c.eotnMap && !charHasEotn(c, o)) add("wrong", v, "has Eye of the North's map explored, on an account without Eye of the North", undefined);
      for (const [id, r] of Object.entries(c.titles && typeof c.titles === "object" ? c.titles : {})) { const t = TITLES[id]; if (!t) add("wrong", v, "holds a title the game doesn't have", undefined); else if (r > titleMax(t)) add("wrong", v, `${t.name} at a rank above its highest`, undefined); }
    }
    for (const [ai, a] of o.accounts.entries()) { const mine = cs.filter(v => v.ai === ai);
      if (mine.length > SLOTS_MAX) add("wrong", null, `Account #${ai + 1} ${esc(accountName(a))}: ${mine.length} characters, more than the ${SLOTS_MAX} slots an account can have`, undefined, [{ ai }]);
      for (const [slot, [mp, mn]] of Object.entries(a.mercHeroes || {})) { if (+slot > (a.mercs || 0)) add("wrong", null, `Account #${ai + 1} ${esc(accountName(a))}: a mercenary in slot ${slot}, of ${a.mercs || 0} bought`, undefined, [{ ai }]);
        const of = mn && mine.find(v => v.name.toLowerCase() === mn.toLowerCase());
        if (of && profOfKept(mp) !== of.p) add("wrong", of, `its mercenary is ${PROFS[profOfKept(mp)]}, itself ${PROFS[of.p]}`, undefined); }
    }

    // ---- twins: characters of one profession on different accounts that resemble each other. How alike two are, 0 to 1,
    // is what they share, weighed: their names 2 (a number at the end left out: "Mursaat I", "Mursaat Il"; then the
    // letters that differ, or the words shared, whichever says more), made in one sitting 2, the missions and dungeons
    // ticked 2, the titles and their ranks 2, the heroes 1, the goals 1, the storage 1, and 1 for the campaign, gender
    // and modes together. A part neither has anything of (no missions, no titles) says nothing and is left out.
    // What is told: twins, a pair that is tight; triplets and more, where every two are alike
    { const near = (a, b) => a.lo != null && b.lo != null && Math.min(a.hi, b.hi) > Math.max(a.lo, b.lo) && ((a.w <= 2 * DAY && b.w <= 2 * DAY) || (Math.abs(a.lo - b.lo) < 3e5 && Math.abs(a.hi - b.hi) < 3e5));
      const stem = v => { const ws = v.name.toLowerCase().split(/\s+/).filter(Boolean); if (ws.length > 1 && /^([ivxl]+|\d+)$/.test(ws[ws.length - 1])) ws.pop(); return ws; };
      const lev = (s, u) => { let row = [...Array(u.length + 1).keys()]; for (let i = 1; i <= s.length; i++) { const next = [i]; for (let j = 1; j <= u.length; j++) next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (s[i - 1] !== u[j - 1])); row = next; } return row[u.length]; };
      const named = (a, b) => { const x = stem(a), y = stem(b), s = x.join(" "), u = y.join(" "); if (!s || !u) return 0;
        return Math.max(1 - lev(s, u) / Math.max(s.length, u.length), x.filter(w => y.includes(w)).length / new Set([...x, ...y]).size); };
      const same = (x, y) => JSON.stringify(x) === JSON.stringify(y), modes = v => [...list(v.c.modes)].sort();
      const ticks = c => [["m", c.missions], ["d", c.dungeons]].flatMap(([k, m]) => Object.entries(m || {}).flatMap(([id, bits]) => [bits & 1 ? `${k}${id}n` : "", bits & 2 ? `${k}${id}h` : ""].filter(Boolean)));
      const goals = c => (c.goals === "all" ? goalsFor(c).map(g => g.id) : list(c.goals));
      // (what two lists share, of all that is in either: 0 to 1; both empty: nothing to say)
      const shared = (x, y) => { const all = new Set([...x, ...y]); return all.size ? x.filter(i => y.includes(i)).length / all.size : null; };
      const alike = (a, b) => { const parts = [[2, named(a, b)], [2, +near(a, b)], [2, shared(ticks(a.c), ticks(b.c))], [2, shared(Object.entries(a.c.titles || {}).map(e => e.join(":")), Object.entries(b.c.titles || {}).map(e => e.join(":")))],
        [1, shared(list(a.c.heroes), list(b.c.heroes))], [1, shared(goals(a.c), goals(b.c))], [1, a.c.storage && b.c.storage ? +same(a.c.storage, b.c.storage) : null],
        [1, ((madeIn(a.c) === madeIn(b.c)) + (!!a.c.gender && a.c.gender === b.c.gender) + same(modes(a), modes(b))) / 3]].filter(x => x[1] != null);
        return parts.reduce((s, [w, x]) => s + w * x, 0) / parts.reduce((s, [w]) => s + w, 0); };
      // (a set of three or more, an account each: every two of them 0.55 alike or more; a pair alone: 0.7 or more. The
      // most alike pair first, each taking in whoever is alike to all it has; a character is in one set only)
      const TIGHT = 0.7, LOOSE = 0.55, sets = [], used = new Set(), vs = cs.filter(v => v.p), score = new Map();
      const of = (a, b) => { const k = a.at < b.at ? `${a.at}:${b.at}` : `${b.at}:${a.at}`; if (!score.has(k)) score.set(k, alike(a, b)); return score.get(k); };
      const pairs = vs.flatMap((a, i) => vs.slice(i + 1).filter(b => a.p === b.p && a.ai !== b.ai).map(b => [of(a, b), a, b])).filter(x => x[0] >= LOOSE).sort((x, y) => y[0] - x[0]);
      for (const [s, a, b] of pairs) { if (used.has(a) || used.has(b)) continue; const g = [a, b];
        for (;;) { const next = vs.filter(v => v.p === a.p && !used.has(v) && g.every(x => x.ai !== v.ai && of(x, v) >= LOOSE)).sort((x, y) => Math.min(...g.map(m => of(m, y))) - Math.min(...g.map(m => of(m, x))))[0]; if (!next) break; g.push(next); }
        if (g.length > 2 || s >= TIGHT) { sets.push(g); for (const v of g) used.add(v); } }
      // (told by how much their characters matter, their scores' points added up; a set is of one profession, so its icon is shown once)
      { const pts = g => g.reduce((s, v) => s + v.pts, 0); sets.sort((x, y) => pts(y) - pts(x)); }
      for (const g of sets) { g.sort((x, y) => x.ai - y.ai || x.at - y.at); const k = new Set(g.map(v => v.ai)).size;
        add("alike", null, `<img class="xan-p" src="img/prof/${PROFS[g[0].p]}.png" alt="${PROFS[g[0].p]}">${g.map(v => who(v, false)).join(", ")}`, k === 2 ? "Twins" : k === 3 ? "Triplets" : "Alike", g); } }
    { const flags = (typeof GW_RELEASES === "undefined" ? [] : GW_RELEASES).filter(x => OPENED.includes(x[2])).map(([d, , name]) => [D(d), name]), by = new Map();
      for (const v of datedS) { const f = flags.filter(([t]) => t <= v.hi && v.lo - t < 7 * DAY && v.lo >= t - DAY).pop(); if (f) by.set(f, [...(by.get(f) || []), v]); }
      for (const [[, name], vs] of by) add("together", null, `<b>${esc(name)}</b>: ${whos(vs)}`, "Born at a release"); }
    { const by = new Map();
      for (const v of datedS) for (const e of Object.values(EVENTS).filter(e => /^(Wintersday|Halloween|Anniversary Celebration)$/.test(e.name))) for (const y of [new Date(v.lo).getUTCFullYear() - 1, new Date(v.lo).getUTCFullYear()]) { const [a, b] = windows(e, y);
        if (v.lo >= a && v.hi <= b) { const k = e.name; if (!by.get(k)?.includes(v)) by.set(k, [...(by.get(k) || []), v]); } }
      for (const [k, vs] of by) add("together", null, `<b>${esc(k)}</b>: ${whos(vs)}`, "Born on a festival"); }
    // (a name that is, letter for letter, a hero's, or something else of the game's: a creature, a
    // crafting material, a pet; one that is both is told as a hero's only)
    { const low = x => String(x || "").toLowerCase(), heroes = new Set(Object.values(HEROES).map(h => low(h.name)).filter(Boolean));
      const game = new Set([...Object.values(CREATURES), ...Object.values(NPCS), ...Object.values((typeof GW_ARMOR === "undefined" ? {} : GW_ARMOR).materials || {}), ...((typeof PETS === "undefined" ? {} : PETS).pets || [])].map(x => low(x.name)).filter(Boolean));
      const h = scope.filter(v => heroes.has(low(v.name))), f = scope.filter(v => !heroes.has(low(v.name)) && game.has(low(v.name)));
      if (h.length) add("together", null, whos(h), "Names of heroes");
      if (f.length) add("together", null, whos(f), "Names from the game"); }

    // ---- the numbers: of every account, or of the tab's own
    const numbers = () => { const on = v => only == null || v.ai === only; return `<div class="xan-head"><h3>The numbers</h3></div>${count(cs.filter(on), dated.filter(on))}`; };
    const count = (cs, dated) => {
    const y0 = 2005, y1 = new Date(now).getUTCFullYear(), perYear = [];
    for (let y = y0; y <= y1; y++) perYear.push([y, dated.filter(v => new Date(v.mid).getUTCFullYear() === y).length]);
    const top = Math.max(1, ...perYear.map(x => x[1]));
    const years = `<div class="xan-box"><h4>Made each year</h4><div class="xan-years">${perYear.map(([y, k]) => `<div data-tip="${y}: ${n(k, "character")}">${k ? `<b>${k}</b>` : ""}<i style="height:${(78 * k / top).toFixed(0)}px"></i>${String(y).slice(2)}</div>`).join("")}</div></div>`;
    // (the professions by one thing after another: a box each, a bar for every profession in its colour, as tall as its
    // share of the tallest, from most to least; its number over it, its icon under it, the rest in its hover)
    const ptally = f => { const m = new Map(); for (const v of cs) if (v.p) m.set(v.p, (m.get(v.p) || 0) + (f(v) || 0)); return m; }, share = (v, all) => `${100 * v / all >= 1 ? Math.round(100 * v / all) : "<1"}%`;
    // (a rate for a profession: one thing over another, each added up over its characters that have both)
    const rate = (f, g) => { const up = new Map(), down = new Map(); for (const v of cs) if (v.p && f(v) && g(v)) { up.set(v.p, (up.get(v.p) || 0) + f(v)); down.set(v.p, (down.get(v.p) || 0) + g(v)); } return new Map([...up].map(([k, x]) => [k, x / down.get(k)])); };
    const by = (name, m, said, tip) => { const xs = [...m].filter(x => x[1]).sort((x, y) => y[1] - x[1]), all = xs.reduce((s, x) => s + x[1], 0), top = xs.length ? xs[0][1] : 1;
      return `<div class="xan-box"><h4>${name}</h4><div class="xan-bars">${!xs.length ? `<span class="dim xan-none">Nothing yet</span>` : xs.map(([i, v]) => `<div data-tip="${PROFS[i]}: ${tip(v)}"><b>${said(v, all)}</b><i style="height:${Math.max(1, Math.round(70 * v / top))}px;background:var(--p-${PROFS[i].toLowerCase()})"></i><img class="xan-p" src="img/prof/${PROFS[i]}.png" alt="${PROFS[i]}"></div>`).join("")}</div></div>`; };  // (nothing to count: the box stays, saying so)
    const profs = `${by("Characters made", ptally(() => 1), v => v, v => n(v, "character"))}${by("Time played", ptally(v => v.played), share, v => n(v, "hour"))}${
      by("Cumulative age", ptally(v => (v.hi != null ? (now - v.hi) / YEAR : 0)), v => (v >= 1 ? `${Math.round(v)}y` : "<1y"), v => `${n(v, "year")}, its characters' ages added up`)}${
      by("Average age", rate(v => (v.hi != null ? (now - v.hi) / YEAR : 0), () => 1), v => (v >= 1 ? `${Math.round(v)}y` : "<1y"), v => `${v.toFixed(1)} years, a character`)}${
      by("Titles maxed", ptally(v => v.did[2]), v => v, v => n(v, "title"))}${by("Missions done", ptally(v => v.did[0] + v.did[1]), v => v, v => `${n(v, "mission")}, hard mode counted too`)}${
      by("Hard mode missions done", ptally(v => v.did[1]), v => v, v => `${n(v, "mission")} in hard mode`)}${
      by("Experience", ptally(v => v.xp), share, v => `${Math.round(v).toLocaleString("en")} XP`)}`;
    const withH = cs.filter(v => v.played >= 20 && v.xp != null);
    // (the characters by where they were made, their gender and their modes: a box each, as the professions' are, a
    // bar for each with its name under it; "not set" only when some aren't)
    const chart = (name, rows) => { const xs = rows.filter(([l, k]) => k || l !== "not set"), top = Math.max(1, ...xs.map(x => x[1]));
      return `<div class="xan-box"><h4>${name}</h4><div class="xan-bars xan-bars-said">${xs.map(([l, k, c, full]) => `<div data-tip="${full || l}: ${n(k, "character")}"><b>${k || ""}</b><i style="height:${Math.round(70 * k / top)}px;background:var(--${c})"></i><span>${l}</span></div>`).join("")}</div></div>`; };
    // (each bar in a colour of its own, from the site's: a campaign's, a gender's, a mode's; "not set" grey)
    const sum = f => cs.filter(f).length;
    const charts = chart("Made in", [["Prophecies", sum(v => madeIn(v.c) === 1), "elite"], ["Factions", sum(v => madeIn(v.c) === 2), "sac"], ["Nightfall", sum(v => madeIn(v.c) === 3), "loc-dgn"], ["not set", sum(v => !madeIn(v.c)), "gray"]])
      + chart("Gender", [["female", sum(v => v.c.gender === "f"), "p-assassin"], ["male", sum(v => v.c.gender === "m"), "energy"], ["not set", sum(v => !v.c.gender), "gray"]])
      + chart("Modes", [["pre-Searing", sum(v => list(v.c.modes).includes("presearing")), "adren"], ["Melandru", sum(v => list(v.c.modes).includes("melandru")), "p-ranger", "Melandru's Accord"], ["Dhuum", sum(v => list(v.c.modes).includes("dhuum")), "q-skill", "Dhuum's Covenant"]]);
    // the records, by the character that holds them: "Madam Foo is the oldest (21 years), most played (7,298 hours)".
    // Each is the one with the most of something (equal: the one that matters more); the characters that matter most first
    const records = [
      ["oldest", dated, v => -v.hi, (x, v) => long(now - v.hi)],
      ["youngest", dated, v => v.lo, (x, v) => day(v.lo)],
      ["most played", cs, v => v.played, x => n(x, "hour")],
      ["most experienced", cs, v => v.xp, x => `${x.toLocaleString("en")} XP`],
      ["fastest to gain experience", withH, v => v.xp / v.played, x => `${Math.round(x).toLocaleString("en")} XP an hour`],
      ["most played for its age", dated.filter(v => v.played >= 20), v => v.played / ((Date.parse(v.c.played[1]) - v.mid) / DAY), x => `${x.toFixed(1)} hours a day`],
      ["most at home", cs.filter(v => v.played >= 20 && v.out != null), v => 1 - v.out / v.played, x => `${Math.round(100 * x)}% in towns`],
      ["most in the field", cs.filter(v => v.played >= 20 && v.out != null), v => v.out / v.played, x => `${Math.round(100 * x)}% outside`],
    ].map(([what, vs, f, said]) => { const v = vs.filter(x => f(x) != null && isFinite(f(x))).sort((a, b) => f(b) - f(a) || matters(a, b))[0]; return v && [v, `${what} <span class="dim">(${said(f(v), v)})</span>`]; }).filter(Boolean);
    const holders = [...new Set(records.map(r => r[0]))].map(v => [v, records.filter(r => r[0] === v).map(r => r[1])]).sort((x, y) => matters(x[0], y[0]));
    const most = cs.length < 2 || !holders.length ? "" : `<ul class="xan-most">${holders.map(([v, rs]) => `<li>${who(v)} is the ${rs.length > 1 ? `${rs.slice(0, -1).join(", ")} and ${rs[rs.length - 1]}` : rs[0]}</li>`).join("")}</ul>`;
      return `<div class="xan-cols xan-boxes">${years}${charts}</div><h4 class="xan-h">By profession</h4><div class="xan-cols xan-boxes">${profs}</div>${most}`; };

    // (the trivia's names, in the order they are told: how accounts relate, when it was made, its name, how it is played)
    const ORDER = ["Twins", "Triplets", "Alike", "Factions preview", "Nightfall preview", "Born at a release", "Born on a festival", "Names of heroes", "Names from the game", "Hard mode only", "Hard mode first"];
    const kind = (key, title, about, none) => { const fs = found[key].map(f => ({ ...f, vs: f.vs ? f.vs.filter(mine) : [] })).filter(f => (f.vs.length || (!found[key].find(x => x.text === f.text && x.name === f.name).vs && (!f.inv || f.inv.some(mine)))));
      if (!fs.length) return "";  // (nothing of its kind: not shown at all)
      fs.sort((x, y) => (ORDER.indexOf(x.name) + 1 || 99) - (ORDER.indexOf(y.name) + 1 || 99));  // (those of one name together, the names in their order)
      return `<div class="xan-kind"><h3>${title}<span>${fs.length || "none"}</span></h3><p>${about}</p>${fs.length ? `<ul>${fs.map(f => `<li>${f.name ? `<b class="xac-name">${f.name}</b>: ` : ""}${f.vs.length ? `${whos(f.vs)}: ` : ""}${f.text}</li>`).join("")}</ul>` : `<p>${none}</p>`}</div>`; };
    el.innerHTML = kind("wrong", "Can't be true", "What is saved contradicts itself or the game's rules: one of the two is mistyped.", "Nothing contradicts itself.")
      + `<div class="xan-kind" id="xan-num">${numbers()}</div>`
      + (only != null ? "" : kind("together", "Trivia", "What characters were born around, and names taken from the game.", "No trivia.")
        + kind("alike", "Lookalikes", "Characters of one profession on different accounts that resemble each other: in name, in when they were made and in what they have done.", "No lookalikes."));
  }
  globalThis.statsDraw = draw;  // (characters.js draws it with the tab)
})();

"use strict";
/* Characters: the accounts and characters whose progress the site keeps in this browser (User, in common.js). At the
   left, the characters to pick from (the one picked is the one the whole site shows the ticks of); at the right, the one
   picked: its card, its progress and its titles (titles.js), and its Edit tab: its name, profession, game modes, gender,
   campaign, order, deleted, its note, age and readings. That is the Characters tab;
   the page's other views (view, in the code, from the address: characters?view=accounts) are About, what characters give
   and a form to add one, where a newcomer lands, and Accounts: each named, with the bell, in order, deleted once
   empty, new ones. */
const els = { accts: $("u-accts") };
// a part of the page drawn only when it has changed: drawn again as it was, its pictures would blink (the bar's
// icons, at every tick of a hero)
const put = (el, html) => { if (el.putWas !== html) { el.innerHTML = html; el.putWas = html; } };
const plural = (n, w) => `${n} ${w}${n === 1 ? "" : "s"}`;
const modes = vs => `${vs.filter(v => v & 1).length} NM, ${vs.filter(v => v & 2).length} HM`;
const charCounts = c => `${plural(c.elites.length, "elite")} captured · missions ${modes(modeProgress(c, "missions"))} · dungeons ${modes(modeProgress(c, "dungeons"))}`;
// the picked character's tabs, [key, label, its panel]: the one shown, the same from character to
// character (first Goals; in the address)
// (what it is after: Goals, with their Checklist beside them; what it has: Titles; what it brings: Heroes, Storage, Gear; then Builds and Edit)
const TABS = [["goals", "Goals", "ch-goalwrap"], ["titles", "Titles", "title"], ["heroes", "Heroes", "ch-heroes"], ["storage", "Storage", "ch-storage"], ["gear", "Gear", "ch-gear"], ["builds", "Builds", "ch-builds"], ["edit", "Edit", "ch-edit"]];
// (the Checklist had a tab of its own until 2026-12-14: asked for, or kept, it is the Goals tab)
const tabNamed = t => (t === "check" ? "goals" : t);
let tab = "goals";
// the page's view: About (what characters are for, a form to add one; characters?view=about), else the accounts
// and their characters (no characters yet, and nothing else asked for: About)
// (the accounts and their characters are one view, "accounts": a character shows in it, picked in the left bar; the Characters
// view it had until 2026-12-18, "chars" in an old address, is that)
// (what shows is what the address says: readAddress, below, sets it)
const PAGE_VIEWS = ["about", "accounts"];
let view = "accounts";
// the tabs, and the one shown drawn (only it: the others are drawn when picked)
const drawTabs = (o = User.data(), cur = User.char(o)) => {
  put($("ch-tabs"), TABS.map(([k, label]) => `<button type="button" role="tab" data-tab="${k}" aria-selected="${k === tab}">${label}</button>`).join(""));
  for (const [k, , id] of TABS) $(id).hidden = k !== tab;
  drawTab(tab, o, cur);
};
// the tabs' panels kept as tall as the tallest of them, the window's height at most (wrap: the box they share), so that
// picking a shorter tab doesn't scroll the page, without a long blank under it: each other tab drawn and measured,
// unseen (draw: a tab's own)
const fitPanels = (wrap, tabs, cur, draw) => {
  let h = 0;
  for (const [k, , id] of tabs) {
    const p = $(id);
    if (k !== cur) { p.hidden = false; draw(k); }
    h = Math.max(h, p.offsetHeight);
    p.hidden = k !== cur;
  }
  wrap.style.minHeight = h ? `${Math.min(h, innerHeight)}px` : "";
};
const fitTabs = (o, cur) => fitPanels($("ch-panels"), TABS, tab, k => drawTab(k, o, cur));
const drawTab = (tab, o, cur) => {
  if (tab === "titles") redrawTitles();
  else if (tab === "heroes") $("ch-heroes").innerHTML = heroesHTML(cur);
  else if (tab === "builds") $("ch-builds").innerHTML = buildsHTML(cur);
  else if (tab === "storage") drawStorage(cur);
  else if (tab === "gear") $("ch-gear").innerHTML = gearHTML(cur);
  else if (tab === "goals") { $("ch-goals").innerHTML = goalsHTML(o, cur); $("ch-check").innerHTML = checklistHTML(cur); }
  else $("ch-edit").innerHTML = `${questionsHTML(cur)}<table class="u-chars ch-edit-row"><tbody>${charRow(o, cur, null)}</tbody></table>
    <label class="ch-edit-note">Note <input type="text" id="edit-note" maxlength="${USER_NOTE_MAX}" value="${esc(cur.note || "")}"
      placeholder="A line about ${esc(cur.name)}: its role, what it's farming…" autocomplete="off"><span class="dim" id="edit-note-n">${(cur.note || "").length} / ${USER_NOTE_MAX}</span></label>
    ${ageHTML(cur)}${readingsHTML(cur)}`;
};
// the Storage tab: the character's containers on the storage guide's chart (data/storage.js, grow.js), each change kept
// as the character's "storage" (common.js): [type, rows] for the chart's first four rows, the pack's rows alone
// (a pre-Searing character's chart has only what pre-Searing gives: what it holds beyond that is shown cut down to it;
// drawn in the full chart's shape, its columns as wide)
const storageChart = c => (isPreSearing(c) ? STORAGE_CHART_PRE : STORAGE_CHART);
const storageOf = c => storageNew(c.storage) || storageNew(STORAGE_NONE);
function drawStorage(c) {
  const st = storageOf(c), slot = ([t, r]) => (t ? { id: t, n: r * 5 } : { none: true, n: r * 5 });
  $("ch-storage").innerHTML = `<p class="dim ch-storage-said">Click a container to change it, an upgrade to add it or take it off.</p>${growHTML(storageChart(c), STORAGE_CHART)}`;
  growApply($("ch-storage").querySelector(".gd-grow"), [, slot(st[1]), slot(st[2]), slot(st[3]), st[4] ? { id: st[4] } : { none: true }]);
}
const setStorage = (c, st) => { const kept = storageKept(st); if (kept) c.storage = kept; else delete c.storage; };
$("ch-storage").addEventListener("growchange", e => {
  // (a slot: its type and rows; an empty one: type 0, and the rows it last held when more than the thing comes with)
  const r = growRead(e.target), slot = x => (x.none ? [0, x.was && x.was.n > x.was.base ? x.was.n / 5 : 0] : [x.id, x.n / 5]);
  const o = User.data(), c = User.char(o), was = storageMaxed(c);
  setStorage(c, [[1, 4], slot(r[1]), slot(r[2]), slot(r[3]), r[4].none ? 0 : r[4].id]);
  // (refused, read-only or broken: the chart back to what is kept; maxed, or no longer: the Checklist's count follows)
  if (!User.save(o)) drawStorage(User.char()); else if (storageMaxed(c) !== was) dispatchEvent(new Event("userchange"));
});
// the titles below draw again (titles.js, once it's in): the character picked, its account, may have changed
const redrawTitles = () => typeof draw === "function" && draw();

// Kind of a Big Deal, on the card's second line, before the modes: its rank said of the character ("Very Important", "People Know Her"), the
// titles maxed on hover; none for no rank yet (People Know Him or Her by its gender, set in Edit)
// a character spoken of by its gender (set in Edit): him, her, or them when not set
const objPronoun = c => ({ m: "him", f: "her" })[c.gender] || "them";
const cap = t => t[0].toUpperCase() + t.slice(1);
const BIG_DEAL_SAYS = ["", "Kind of a Big Deal", c => `People Know ${cap(objPronoun(c))}`, "Very Important",
  "Has Many Leather-Bound Books", "Smells of Rich Mahogany", "A God Walking Amongst Mere Mortals"];
function bigDeal(c, o) {
  const t = TITLES[10], r = titleRankOf(t, c, o), says = [BIG_DEAL_SAYS[r]].map(x => (typeof x === "function" ? x(c) : x))[0];
  return !r ? "" : `<span class="ch-says" title="Kind of a Big Deal: ${titlesMaxed(c, o)} of ${titleMax(t) * 5} titles maxed">${says}</span>`;
}
// a character's profession: its icon, a button that opens the ten to pick from (or none)
// a pre-Searing character can't be an Assassin, Ritualist, Paragon or Dervish (made in Factions or Nightfall), nor one
// made in a campaign be a profession of another (a Factions one, a Paragon): those aren't offered, nor pre-Searing to
// them
const PRE_NOT = { 7: 1, 8: 1, 9: 1, 10: 1 };
const PROF_CAMP = { 7: 2, 8: 2, 9: 3, 10: 3 };
const noPre = (c, p) => !!PROF_CAMP[p] && ((c.modes || []).includes("presearing") || (!!c.campaign && c.campaign !== PROF_CAMP[p]));
const profPick = c => `<span class="u-prof"><button type="button" class="u-prof-btn" data-prof-open aria-haspopup="true" title="${c.profession ? PROFS[c.profession] : "Profession"}">
  <img src="${profImg(c.profession || 0)}" alt="${c.profession ? PROFS[c.profession] : "No profession"}"></button>
  <span class="u-prof-menu" hidden>${[...Array(11).keys()].slice(1).concat(0).filter(p => !noPre(c, p)).map(p => `<button type="button" data-prof="${p}" title="${p ? PROFS[p] : "None"}"${(c.profession || 0) === p ? ' aria-current="true"' : ""}><img src="${profImg(p)}" alt="${p ? PROFS[p] : "None"}"></button>`).join("")}</span></span>`;
// up and down chevrons to move a character within its account, or an account among the accounts (the saved order)
const CHEV = d => `<svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="${d}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const moveBtns = (first, last) => `<span class="u-move"><button type="button" data-move="-1" aria-label="Move up"${first ? " disabled" : ""}>${CHEV("M3 10l5-5 5 5")}</button><button type="button" data-move="1" aria-label="Move down"${last ? " disabled" : ""}>${CHEV("M3 6l5 5 5-5")}</button></span>`;
// the optional game modes, each a badge: lit when the character is bound to it, greyed when not; click to set or clear
// a character's gender, for how the site speaks of it: not set, he or she, each click the next
const GENDERS = { "": ["He / She", "Not set"], m: ["He", "Male"], f: ["She", "Female"] };
const genderBtn = c => { const [label, name] = GENDERS[c.gender || ""];
  return `<button type="button" class="u-gender${c.gender ? "" : " unset"}" data-gender title="Gender: ${name}">${label}</button>`; };
// (pre-Searing not offered to a profession that can't be, nor to a character made in Factions or Nightfall, its place
// kept so the badges stay lined up)
const modeBadges = c => `<span class="u-modes">${Object.entries(USER_MODES).map(([m, name]) =>
  m === "presearing" && (PRE_NOT[c.profession] || madeIn(c) > 1) && !(c.modes || []).includes(m) ? '<span class="u-mode-gap"></span>' :
  `<button type="button" class="u-mode" data-mode="${m}" aria-pressed="${(c.modes || []).includes(m)}" title="${esc(name)}"><img src="img/modes/${m}.png" alt="${esc(name)}"></button>`).join("")}</span>`;
const closeProfs = () => { for (const m of document.querySelectorAll(".u-prof-menu")) m.hidden = true; };
document.addEventListener("click", e => { if (!e.target.closest(".u-prof")) closeProfs(); });
document.addEventListener("keydown", e => { if (e.key === "Escape") closeProfs(); });
// the counts under the card, a row by subject: [subject, [label, have, of, the page listing what's left]]; the three
// campaigns' (with the Core elites), and the Eye of the North's (the subject not shown)
const DONE_DUNGEONS = USER_ALL_V3.dungeons;
const eotn = id => AREAS[id]?.campaign === 4;
function progress(c) {
  const el = new Set(c.elites), vq = new Set(c.vanquished), has = (ids, got) => ids.filter(id => got.has(id)).length;
  const mode = (part, ids, b) => ids.filter(id => (c[part][id] || 0) & b).length;
  const ticked = USER_ALL.missions.filter(id => hasModes(MISSIONS[id]));
  const ms = ticked.filter(id => !eotn(id)), ems = ticked.filter(eotn);
  const vs = USER_ALL.vanquished.filter(id => !eotn(id)), evs = USER_ALL.vanquished.filter(eotn);
  return [["Prophecies, Factions, Nightfall", [
      ["Elites captured", has(capturableElites(), el), capturableElites().length, "skills?cap=1"],
      ["Missions in NM", mode("missions", ms, 1), ms.length, "missions?c=1,2,3&d=1"],
      ["Missions in HM", mode("missions", ms, 2), ms.length, "missions?c=1,2,3&d=2"],
      ["Areas vanquished", has(vs, vq), vs.length, "areas?c=1,2,3&v=n"]]],
    ["Eye of the North", [
      ["EoTN missions in NM", mode("missions", ems, 1), ems.length, "missions?c=4&d=1"],
      ["EoTN missions in HM", mode("missions", ems, 2), ems.length, "missions?c=4&d=2"],
      ["EoTN dungeons in NM", mode("dungeons", DONE_DUNGEONS, 1), DONE_DUNGEONS.length, "dungeons?d=1"],
      ["EoTN dungeons in HM", mode("dungeons", DONE_DUNGEONS, 2), DONE_DUNGEONS.length, "dungeons?d=2"],
      ["EoTN areas vanquished", has(evs, vq), evs.length, "areas?c=4&v=n"]]]];
}
const unnamed = c => c.name === `Char${c.id}`;
const lit = c => (c.modes || []).map(m => `<img class="ch-mode" src="img/modes/${m}.png" alt="${esc(USER_MODES[m])}" title="${esc(USER_MODES[m])}">`).join("");
// an account's Reforged Coins waiting (with the bell): a coin each, "Got them" held once they're taken (the game's icons, in img/items)
const COIN = '<img src="img/items/reforged-coin.png" alt="">', COIN_OFF = '<img class="off" src="img/items/reforged-coin.png" alt="">';
function coinsPill(a) {
  if (!a || a.reforgedCoinClock === undefined) return "";
  const n = coinsWaiting(a), left = timeLeft(coinsNext() - Date.now());
  // (at once, in the site's tooltip: how many, and the time to the next round, at any count)
  const tip = n ? `${n} coin${n === 1 ? "" : "s"} waiting. Next round in ${left}. Hold once they're taken` : `New coins in ${left}`;
  // (always three coins: the ones waiting in colour, at the right, the rest dark; with coins waiting, under the pointer: "Got them",
  // held for a moment to say they were taken)
  return `<button type="button" class="ch-coins${n >= COINS.HOLD ? " full" : n ? "" : " none"}" data-coins="${a.id}"${n ? "" : " data-coins-none"} data-tip="${esc(tip)}" aria-label="${esc(tip)}">${COIN_OFF.repeat(COINS.HOLD - n)}${COIN.repeat(n)}${n ? '<span class="ch-coins-got">Got them</span>' : ""}</button>`;
}
// (the campaign a character was made in: madeIn, common.js)
// the Gear tab: the three things a character has or hasn't (gearOf, common.js; a pre-Searing one's: its own), a row
// each, ticked by a click on it, and free lines about the rest of its gear, saved once left, their length counted
function gearHTML(c) {
  const has = new Set(gearHad(c));
  return `<div class="gear-list">${gearOf(c).map(([k, name, img, how]) => `<div class="gear-one${has.has(k) ? " got" : ""}" data-gear="${k}">
      <button type="button" class="gear-tick" aria-pressed="${has.has(k)}" aria-label="${esc(name)}: had">${has.has(k) ? "✓" : ""}</button>
      <img src="${img}" alt=""><div><b>${esc(name)}</b><div class="gear-how">${esc(how)}</div></div></div>`).join("")}</div>
    <label class="gear-note">Other gear <span class="dim" id="gear-note-n">${(c.gearNote || "").length} / ${USER_GEAR_NOTE_MAX}</span>
      <textarea id="gear-note" maxlength="${USER_GEAR_NOTE_MAX}" rows="4" placeholder="q9 Chaos Axe, 40/40 Curses set, +15e staff…">${esc(c.gearNote || "")}</textarea></label>`;
}
// (a pre-Searing character's three are among its Checklist marks, "checks", the others' in its "gear")
$("ch-gear").addEventListener("click", e => {
  const g = e.target.closest("[data-gear]"); if (!g) return;
  const tick = e.target.closest(".gear-tick"), k = g.dataset.gear;
  editChar(c => { const s = new Set(c.checks || []);
    if (s.has(k)) s.delete(k); else s.add(k);
    c.checks = USER_CHECKS.filter(x => s.has(x)); if (!c.checks.length) delete c.checks; });
  if (tick) $("ch-gear").querySelector(`[data-gear="${k}"] .gear-tick`)?.focus();
});
$("ch-gear").addEventListener("change", e => { if (e.target.id === "gear-note") editChar(c => { const v = e.target.value.trim(); if (v) c.gearNote = v; else delete c.gearNote; }); });
$("ch-gear").addEventListener("input", e => { if (e.target.id === "gear-note") $("gear-note-n").textContent = `${e.target.value.length} / ${USER_GEAR_NOTE_MAX}`; });
/* ---------- its age: when it was made, from what /age says ----------
   /age gives whole months (whole days for a young one), a month a twelfth of the game's 365-day year; a reading of N months at time t puts its making
   after t − (N+1) months and no later than t − N months. Only that range is kept ("bornBetween"), each reading narrowing it;
   a reading helps only while a month could tick over within it (the window: the range moved on by whole months), so
   the tab says when to check next, best halfway through, till it's down to a day. Its birthdays: every 365 days. */
// (dates as the game's servers count them, UTC: one it can have been made on, a whole UTC day)
const fmtAgeDay = new Intl.DateTimeFormat(undefined, { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
const ageDates = (lo, hi) => Math.floor(hi / 864e5) - Math.floor(lo / 864e5) + 1;
const fmtAgeTime = new Intl.DateTimeFormat(undefined, { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });
const isoMin = t => new Date(t).toISOString().slice(0, 16) + "Z";
function ageHTML(c) {
  // first what's known of it, then how to know more
  const now = Date.now();
  let known = `We have no idea of ${esc(c.name)}'s age yet.`, next = "Type in how old /age says it is: \"79 months\", or \"12 days\" for a young one.";
  if (c.bornBetween) {
    const [lo, hi] = c.bornBetween.map(Date.parse);
    if (ageDates(lo, hi) === 1) {
      const mid = (lo + hi) / 2, years = Math.floor((now - mid) / AGE_YEAR), bday = mid + (years + 1) * AGE_YEAR;
      known = `${esc(c.name)} was created on ${fmtAgeDay.format(lo)}: ${years} year${years === 1 ? "" : "s"} old, next birthday ${fmtAgeDay.format(bday)} (${(years + 1) * 12} months).`;
      next = "";
    } else {
      const a = ageAt(c.bornBetween, now);
      known = `${esc(c.name)} was created between ${fmtAgeDay.format(lo)} and ${fmtAgeDay.format(hi)}.`;
      // (a boundary inside the range: a reading narrows it now, best when the boundary is at the middle; else from when
      // the next one reaches it)
      next = a.inside ? `<b>Check now</b>: a reading ${Number.isFinite(a.end) ? `till ${fmtAgeTime.format(a.end)}` : "any time"} narrows it${now < a.next ? `, best ${fmtAgeTime.format(a.next)}` : ""}.`
        : `<b>Next check</b>: from ${fmtAgeTime.format(a.start)}, best ${fmtAgeTime.format(a.next)}.`;
    }
  }
  // (the reading controls as on the Birthdays page: buttons held to set, or a box; undo. Refreshed each second below:
  // what /age can say moves with time)
  return `<hr class="ch-edit-hr"><div class="ch-edit-age"><p class="ch-age-known">${known}</p>
    ${next ? `<span class="ch-age-add">${ageAddHTML(c, now)}</span>` : ""}
    <span class="dim ch-age-say" id="age-say">${next}</span></div>`;
}
// (the age box's readings refreshed in place each second, as on the Birthdays page; not while one is held or typed in)
setInterval(() => {
  const el = document.querySelector(".ch-age-add"); if (!el || ageHolding() || el.querySelector(".age-box") === document.activeElement) return;
  const h = ageAddHTML(User.char()); if (el.innerHTML !== h) el.innerHTML = h;
}, 1000);

/* The questions above the row: the row's own details not answered yet (its profession; where it was made), each with
   its answers as buttons ([label, write, disabled]); gone once answered. */
function questions(c) {
  const q = [];
  if (!c.profession) q.push(["prof", "Its profession?", Object.entries(PROFS).filter(([p]) => +p).map(([p, n]) => [n, x => { x.profession = +p; }])]);
  // (asked until answered, even where the profession or pre-Searing fixes it: then only that answer can be given)
  if (!c.campaign) { const fixed = fixedCampaign(c); q.push(["camp", "Where was it made?", [1, 2, 3].map(k => [CAMPAIGNS[k], x => { x.campaign = k; }, fixed && fixed !== k])]); }
  return q;
}
const questionsHTML = c => { const qs = questions(c); return qs.length ? `<ul class="ch-qs ch-qs-top">${qs.map(([id, text, answers]) =>
  `<li><span>${text}</span><span class="ch-qa">${answers.map(([label, , off], i) => `<button type="button" class="u-btn" data-q="${id}" data-answer="${i}"${off ? " disabled" : ""}>${esc(label)}</button>`).join("")}</span></li>`).join("")}</ul>` : ""; };
$("ch-edit").addEventListener("click", e => {
  const b = e.target.closest("[data-q]"); if (!b) return;
  const q = questions(User.char()).find(x => x[0] === b.dataset.q); if (!q) return render();
  editChar(q[2][+b.dataset.answer][1]);
});
// the campaign it was made in, picked in the Edit tab; and its note, saved once it's left (or Enter), its length counted
$("ch-edit").addEventListener("change", e => {
  if (e.target.id === "edit-inmenu") editChar(c => { if (e.target.checked) c.inMenu = true; else delete c.inMenu; });
  if (e.target.id === "edit-campaign") editChar(c => { const v = +e.target.value; if (v) c.campaign = v; else delete c.campaign; });
  if (e.target.id === "edit-note") editChar(c => { const v = e.target.value.trim(); if (v) c.note = v; else delete c.note; });
});
$("ch-edit").addEventListener("input", e => { if (e.target.id === "edit-note") $("edit-note-n").textContent = `${e.target.value.length} / ${USER_NOTE_MAX}`; });
$("ch-edit").addEventListener("keydown", e => { if (e.target.id === "edit-note" && e.key === "Enter") e.target.blur(); });

// its experience, hours played and hours played outside: typed in ("12.5m", "340k", "1b": thousands, millions,
// billions; whole numbers, anything after the point dropped), each kept with when: the last in its box, and beside it with when
const READINGS = [["xp", "Experience"], ["played", "Hours played"], ["playedOutside", "Hours played outside"]];
const fmtReadDay = new Intl.DateTimeFormat(undefined, { day: "numeric", month: "short", year: "numeric" });
const amountOf = s => { const m = s.trim().toLowerCase().replace(/,/g, "").match(/^(\d+(?:\.\d+)?)\s*([kmb])?$/);
  return m ? Math.floor(+m[1] * ({ k: 1e3, m: 1e6, b: 1e9 }[m[2]] || 1)) : null; };
// (an amount said back: amountSaid, common.js)
// beside its box: the amount, its unit, and when
const readingSaid = (k, r) => (r ? `${amountSaid(r[0])} ${k === "xp" ? "XP" : r[0] === 1 ? "hour" : "hours"}, as of ${fmtReadDay.format(Date.parse(r[1]))}` : "");
const readingsHTML = c => `<hr class="ch-edit-hr"><div class="ch-edit-read">${READINGS.map(([k, label]) => `<label>${label}
  <input type="text" data-reading="${k}" maxlength="16" autocomplete="off" value="${c[k] ? amountSaid(c[k][0]) : ""}"></label><span class="dim" data-reading-at="${k}">${readingSaid(k, c[k])}</span>`).join("")}</div>`;
// a reading typed in (Enter, or leaving the box): kept with now (0: taken off); one that doesn't read as an amount, said so
$("ch-edit").addEventListener("change", e => {
  const k = e.target.dataset?.reading;
  if (!k || !e.target.value.trim()) return;
  // (one refused: the box back to what's kept)
  const was = User.char()[k] ? amountSaid(User.char()[k][0]) : "";
  // (one refused: said in red, the box emptied, what was kept left as it was)
  // (said a couple of seconds, then faded back to what was beside it)
  const say = t => { const el = document.querySelector(`[data-reading-at="${k}"]`), back = el.dataset.was ??= el.textContent;
    clearTimeout(el.fade); el.textContent = `Not saved: ${t}`; el.className = "bad"; e.target.value = was;
    el.fade = setTimeout(() => { el.classList.add("gone"); el.fade = setTimeout(() => { el.textContent = back; el.className = "dim"; delete el.dataset.was; }, 400); }, 2500); };
  const v = amountOf(e.target.value);
  if (v === null) return say(`"${e.target.value.trim()}" isn't an amount (a number, or with k, m or b)`);
  // (hours played outside no more than hours played, either typed in)
  const cur = User.char();
  if (v && k === "playedOutside" && cur.played && v > cur.played[0]) return say(`more than the ${cur.played[0].toLocaleString()} hours played`);
  if (v && k === "played" && cur.playedOutside && v < cur.playedOutside[0]) return say(`fewer than the ${cur.playedOutside[0].toLocaleString()} hours played outside`);
  // (refused, read-only or what's kept unreadable: said, the box back to what's kept)
  if (User.broken()) { e.target.value = was; return askBroken(); }
  if (readOnlyBlocks()) { e.target.value = was; return; }
  // (0, or under 1: the reading taken off; saved without drawing the tab again, so a click into the next box isn't lost:
  // its box and what's beside it said again in place)
  const o = User.data(), c = User.char(o);
  if (!v) delete c[k]; else c[k] = [v, isoMin(Date.now())];
  if (!User.save(o)) return;
  const el = document.querySelector(`[data-reading-at="${k}"]`);
  clearTimeout(el.fade); delete el.dataset.was; el.className = "dim";
  el.textContent = readingSaid(k, c[k]);
  e.target.value = c[k] ? amountSaid(c[k][0]) : "";
});
$("ch-edit").addEventListener("keydown", e => { if (e.target.dataset?.reading && e.key === "Enter") e.target.blur(); });

/* ---------- checklist tab ----------
   The character's milestones. Some are known from its ticks (a campaign done, every hero recruited); some are marked by
   hand once the ticks allow it, or known from a hero recruited at the end of the storyline (War in Kryta, Winds of
   Change); some are simply marked by hand (the elite areas cleared, the 200 attribute points). The marks are kept on
   the character (checks, common.js). */
function checklistHTML(c) {
  // (with the ones out of its reach, its account without Eye of the North: locked, in their places, not counted)
  const list = isPreSearing(c) ? PRE_CHECKLIST : CHECKLIST, off = new Set(checklistLocked(c)), count = checklistFor(c).length;
  // (in the goals' order, an item with the first goal that has it, as that goal lists them, the locked ones in their
  // places: nothing to keep in step)
  const order = [...new Set(goalsFor(c).flatMap(g => (isPreSearing(c) ? g.preChecks : g.checks) || []))], at = i => (order.indexOf(i.id) + 1 || order.length + 1 + list.indexOf(i));
  const items = [...checklistFor(c), ...off].sort((a, b) => at(a) - at(b)), done = checklistDone(c);
  // one line each: its tick (a fact from the ticks, a mark to make, or locked until the ticks allow), its name, and where
  // the answer comes from
  if (!items.length) return `<h3 class="gl-group gl-head">Checklist</h3><p class="dim">Nothing to tick: the items here are those of its goals.</p>`;
  return `<h3 class="gl-group gl-head">Checklist</h3><p class="ck-who dim">${done} of ${count} done${isPreSearing(c) ? ", in pre-Searing" : ""}: the items of its goals, and of those reached</p><ul class="ck-list">${items.map(i => {
    const fact = !off.has(i) && i.known && i.known(c), need = off.has(i) ? "Eye of the North" : !fact && i.needs ? i.needs(c) : "", on = !off.has(i) && checkDone(c, i);
    const tick = fact ? `<span class="utick ck-fact" aria-pressed="true" title="${TICKS}">✓</span>`
      : !i.mark ? `<span class="utick ck-fact" aria-pressed="false" title="${TICKS}"></span>`
      : need ? `<span class="utick ck-locked" aria-disabled="true" title="${esc(need)}">·</span>`
      : `<button type="button" class="utick ck" aria-pressed="${on}" title="${MARK}">✓</button>`;
    // (a mark to make: the whole line takes the click, but a link in it)
    const markable = i.mark && !fact && !need;
    return `<li class="${on ? "on" : ""}${need ? " locked" : ""}${markable ? " ck-mark" : ""}"${markable ? ` data-check="${i.id}"` : ""}>${tick}<span class="ck-name">${esc(i.name)}</span><span class="dim ck-how" data-tip="${esc((need ? `needs ${need}` : i.how(c)).replace(/<[^>]*>/g, ""))}">${need ? `needs ${esc(need)}` : i.how(c)}</span></li>`; }).join("")}</ul>`;
}
// a mark: on or off, kept on the character
$("ch-check").addEventListener("click", e => {
  // (not a link, nor text being selected to copy)
  const b = e.target.closest("[data-check]");
  if (!b || e.target.closest("a") || getSelection().toString()) return;
  const id = b.dataset.check;
  editChar(c => {
    // (a hero's: the hero ticked or unticked, as on the Heroes tab)
    const item = checklistFor(c).find(i => i.id === id), hero = item?.hero;
    // (a title's: the title's rank, as on the Titles tab)
    if (item?.title) { const t = TITLES[item.title]; c.titles = c.titles || {}; if (c.titles[t.id] >= titleMax(t)) delete c.titles[t.id]; else c.titles[t.id] = titleMax(t); if (!Object.keys(c.titles).length) delete c.titles; return; }
    if (hero) { const hs = new Set(c.heroes || []); if (hs.has(hero)) hs.delete(hero); else hs.add(hero); if (hs.size) c.heroes = [...hs]; else delete c.heroes; if (!hs.has(15)) delete c.razah; return; }
    const s = new Set(c.checks || []); if (s.has(id)) s.delete(id); else s.add(id); c.checks = USER_CHECKS.filter(x => s.has(x)); if (!c.checks.length) delete c.checks; });
});

/* ---------- goals tab ----------
   What the character is after (common.js GOALS): the goals it can have and hasn't reached, by group, each ticked or
   not, with how far along it is; one reached is gone from the list. The goals are kept on the character; the pages
   list what they still need, and the Checklist holds their items. */
// what its goals do to its count of maxed titles, and the Kind of a Big Deal rank that reaches, said in the Titles
// group's heading: the title goals are all in that group (nothing where they add none)
function goalNoteHTML(o, c) {
  const now = titlesMaxed(c, o), after = titlesAfterGoals(c, o);
  const kind = n => TITLES[10].rank_names[TITLES[10].ranks.filter(r => n >= r.points).length - 1] || "";
  return after > now ? `<span class="gl-raise" tabindex="0" data-tip="Titles maxed now, and once its goals are reached">${now} → <b>${after}</b>${kind(after) !== kind(now) ? `, ${esc(kind(after))}` : ""}</span>` : "";
}
function goalsHTML(o, c) {
  const has = new Set(c.goals || []), open = goalsFor(c).filter(g => !goalDone(g, c, o));
  // how far along a goal is: its titles maxed (one title: its rank), its Checklist items done
  const far = g => { const ts = g.titles || [], ids = goalItems(g, c), list = isPreSearing(c) ? PRE_CHECKLIST : CHECKLIST;
    const t = ts.length > 1 ? `${ts.filter(x => titleMaxed(x, c, o)).length} of ${ts.length} titles` : ts.length ? `rank ${titleRankOf(TITLES[ts[0]], c, o)} of ${titleMax(TITLES[ts[0]])}` : "";
    const k = ids.length && !ts.length ? `${ids.filter(id => { const i = list.find(x => x.id === id); return i && checkDone(c, i); }).length} of ${ids.length} done` : "";
    return t ? `<button type="button" class="link" data-tab="titles">${t}</button>` : k; };
  // (one out of the character's reach, its account without Eye of the North: dimmed, not to be picked)
  const row = g => goalLocked(g, c) ? `<li class="gl-off" tabindex="0" data-tip="${EOTN_NEED}"><button type="button" class="utick ck" disabled aria-pressed="false" aria-label="Not to be had">✓</button><span class="ck-name">${esc(g.name)}</span><span class="dim ck-how">needs Eye of the North</span></li>`
    : `<li class="ck-mark${has.has(g.id) ? " on" : ""}" data-goal="${g.id}"><button type="button" class="utick ck" aria-pressed="${has.has(g.id)}" title="A goal of its, or not">✓</button><span class="ck-name">${esc(g.name)}</span><span class="dim ck-how">${far(g)}</span></li>`;
  const groups = [...new Set(open.map(g => goalGroup(g, c)))].map(name => `<h3 class="gl-group">${esc(name)}${name === "Titles" ? goalNoteHTML(o, c) : ""}</h3><ul class="ck-list">${open.filter(g => goalGroup(g, c) === name).map(row).join("")}</ul>`).join("");
  return `<h3 class="gl-group gl-head">Goals</h3>
    ${open.length ? groups
      : '<p class="dim">Every goal it can have is reached.</p>'}`;
}
// a goal: on or off, kept on the character in the goals' own order; All and None: every one it can have, or none
$("ch-goals").addEventListener("click", e => {
  if (e.target.closest("[data-tab]") || getSelection().toString()) return;
  const b = e.target.closest("[data-goal]");
  if (b) editChar(c => { const s = new Set(c.goals || []); if (s.has(b.dataset.goal)) s.delete(b.dataset.goal); else s.add(b.dataset.goal); c.goals = GOALS.map(g => g.id).filter(id => s.has(id)); });
});

/* ---------- heroes and builds tabs ---------- */
// every hero recruited
// the heroes it has recruited, each a button to tick, by profession (Razah, of none, last); all ticked or none at once
// the heroes a character can recruit: a pre-Searing one, only Devona (the others shown, but not to tick; what's saved
// is left as it is)
// (a profession's pills are in the order of the game's hero window: by the game's hero ids, the mercenary heroes,
// ids 28 to 35, among them: after Ogden, before Miku, Zei Ri, Devona and the Ghost of Althea)
const MERC_ID = 27;
function heroesHTML(c) {
  const got = new Set(c.heroes || []), all = Object.values(HEROES), open = canRecruit(c), may = new Set(open.map(h => h.id));
  const n = open.filter(h => got.has(h.id)).length;
  // (one it can't recruit: a pill barely there, saying why on hover)
  // (Razah: of no profession until the character gives him one, by the icon in his pill, before his name, once he is recruited (the
  // characters' picker); he then stands in that profession's line, in his place by his id, after Nightfall's heroes;
  // unticked, he loses it)
  const RAZAH = 15, profOf = h => (h.id === RAZAH ? (got.has(RAZAH) && may.has(RAZAH) && c.razah) || 0 : h.profession || 0);
  const razahPill = h => `<span class="ch-hero got ch-razah u-prof"><button type="button" class="ch-razah-prof" data-razah-open aria-haspopup="true" data-tip="Razah's profession on this character: ${c.razah ? PROFS[c.razah] : "not set"}. Click to set it"><img src="${profImg(c.razah || 0)}" alt="${c.razah ? PROFS[c.razah] : "No profession"}"></button><button type="button" class="ch-razah-name" data-hero="${h.id}" aria-pressed="true">${esc(h.name)}</button>
    <span class="u-prof-menu" hidden>${[...Array(11).keys()].slice(1).concat(0).map(x => `<button type="button" data-razah="${x}" title="${x ? PROFS[x] : "None"}"${(c.razah || 0) === x ? ' aria-current="true"' : ""}><img src="${profImg(x)}" alt="${x ? PROFS[x] : "None"}"></button>`).join("")}</span></span>`;
  const btn = h => (may.has(h.id) ? h.id === RAZAH && got.has(h.id) ? razahPill(h) : `<button type="button" class="ch-hero${got.has(h.id) ? " got" : ""}" data-hero="${h.id}" aria-pressed="${got.has(h.id)}">${esc(h.name)}</button>`
    : `<span class="ch-hero ch-hero-off" tabindex="0" data-tip="${heroNeedsEotn(h) && eotnLocked(c) ? EOTN_NEED : "Not for a pre-Searing character"}">${esc(h.name)}</span>`);
  const profs = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 0];
  // (its account's mercenary heroes, among its profession's heroes: not for a pre-Searing character, nor one under Melandru's Accord)
  const mercs = isPreSearing(c) || (c.modes || []).includes("melandru") ? [] : acctMercs(User.data().accounts.find(a => a.id === c.account));
  // (unlocked on this character or not, all of them at once: a click on any turns them on or off; off, they look
  // as heroes not recruited; where they are set, its account's Upgrades tab: the head's "edit")
  const merc = m => `<button type="button" class="ch-hero ch-hero-merc${c.mercs ? " got" : ""}" data-mercs aria-pressed="${!!c.mercs}" data-tip="Mercenary hero ${m.n}.\n${c.mercs ? "Unlocked on this character: click to unmark them all" : "Mercenary heroes are not unlocked on this character: click to mark them unlocked"}">${esc(m.name || `Mercenary ${m.n}`)}</button>`;
  const mercSaid = mercs.length ? ` · ${mercs.length} ${mercs.length === 1 ? "mercenary" : "mercenaries"}${c.mercs ? "" : " not unlocked"} (<a href="characters?acct=${User.data().accounts.findIndex(a => a.id === c.account) + 1}&tab=upgrades">edit</a>)` : "";
  return `<div class="ch-tab-head"><span><b>${n}</b> <span class="dim">/ ${open.length} ${open.length === 1 ? "hero" : "heroes"} recruited${isPreSearing(c) ? " (pre-Searing)" : ""}${mercSaid}</span></span>
      <span><button type="button" class="u-btn" data-heroes="all"${n === open.length ? " disabled" : ""}>Tick all</button>
      <button type="button" class="u-btn" data-heroes="none"${n ? "" : " disabled"}>Untick all</button></span></div>
    <div class="ch-hgrid"><div class="ch-hprofs">${profs.map(p => { const hs = all.filter(h => profOf(h) === p);
      const pills = [...hs.map(h => [h.id, btn(h)]), ...mercs.filter(m => m.profession === p).map(m => [MERC_ID + m.n, merc(m)])].sort((a, b) => a[0] - b[0]);
      return hs.length ? `<div class="ch-hprof" style="--pc:${profVar(p)}"><img src="${profImg(p)}" alt="${p ? PROFS[p] : "Any profession"}" title="${p ? PROFS[p] : "Any profession"}"><div>${pills.map(x => x[1]).join("")}</div></div>` : ""; }).join("")}</div>${toRecruit(open, got)}</div>`;
}
// the heroes still to recruit, each linked to its page, in the pills' order: by profession (Razah last), then by
// id (in two columns when more than 8)
const PROF_ORDER = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 0], profRank = h => PROF_ORDER.indexOf(h.profession || 0);
const toRecruit = (all, got) => { const left = all.filter(h => !got.has(h.id)).sort((a, b) => profRank(a) - profRank(b) || a.id - b.id);
  return left.length ? `<aside class="ch-hleft"><h3 class="ch-tab-h">To recruit <span class="dim">${left.length}</span></h3><ol${left.length > 8 ? ' class="two"' : ""}>${left.map(h =>
    `<li><a href="${HREF.hero(h.id)}"><img src="${profImg(h.profession || 0)}" alt="">${esc(h.name)}</a></li>`).join("")}</ol></aside>` : ""; };
// its saved skill templates, in its order: each one's bar (opening it in the builder), its code to copy, chevrons and
// a delete; a code pasted in adds one by itself
function buildsHTML(c) {
  const bs = c.builds || [];
  const row = (code, i) => `<li class="ch-build" data-build="${i}"><a class="hb-bar" href="${esc(builderHref({ code }))}" title="Open in the builder">${barIcons(code)}</a>
    <code class="ch-code">${esc(code)}</code><button type="button" class="u-btn" data-copy="${esc(code)}">Copy</button>
    ${moveBtns(i === 0, i === bs.length - 1)}<button type="button" class="u-btn danger" data-build-delete>Delete</button></li>`;
  return `<form class="ch-build-add" id="build-add"><input type="text" id="build-code" placeholder="Paste a skill template code" aria-label="Skill template code" autocomplete="off" spellcheck="false">
    <span class="dim" id="build-err" role="alert"></span></form>
    ${bs.length ? `<ol class="ch-builds">${bs.map(row).join("")}</ol>` : `<p class="dim">No builds saved yet.</p>`}`;
}
// a change to the picked character's heroes or builds, saved and drawn again
const editChar = f => { if (User.broken()) return; const o = User.data(), c = User.char(o); f(c); User.save(o); render(); };
$("ch-heroes").addEventListener("click", e => {
  const all = e.target.closest("[data-heroes]");
  // (only the heroes it can recruit ticked or unticked; any other saved stays)
  if (all) return editChar(c => { const ids = canRecruit(c).map(h => h.id), hs = new Set(c.heroes || []);
    for (const id of ids) if (all.dataset.heroes === "all") hs.add(id); else hs.delete(id);
    if (hs.size) c.heroes = [...hs]; else delete c.heroes;
    if (!hs.has(15)) delete c.razah; });
  // (Razah's profession picker: open it, or pick one)
  const ro = e.target.closest("[data-razah-open]");
  if (ro) { const m = ro.parentElement.querySelector(".u-prof-menu"), was = m.hidden; closeProfs(); m.hidden = !was;
    // (kept inside the window: his pill may be the last of a full line)
    m.style.left = ""; const over = m.getBoundingClientRect().right - document.documentElement.clientWidth + 8; if (!m.hidden && over > 0) m.style.left = `${-over}px`; return; }
  const rz = e.target.closest("[data-razah]");
  if (rz) { editChar(c => { if (+rz.dataset.razah) c.razah = +rz.dataset.razah; else delete c.razah; }); $("ch-heroes").querySelector("[data-razah-open]")?.focus(); return; }
  if (e.target.closest("[data-mercs]")) return editChar(c => { if (c.mercs) delete c.mercs; else c.mercs = true; });
  const b = e.target.closest("[data-hero]");
  if (!b) return;
  editChar(c => { const id = +b.dataset.hero, hs = new Set(c.heroes || []); if (hs.has(id)) hs.delete(id); else hs.add(id);
    if (hs.size) c.heroes = [...hs]; else delete c.heroes;
    if (!hs.has(15)) delete c.razah; });
});
// (no Add button: a code put in whole is added at once (pasted, dropped, filled in by the keyboard: the field grows
// by several letters in one go); one typed letter by letter on Enter, as a code can read as one a letter short; a
// whole code or Enter on anything else says so, and a build the character already has isn't added twice)
const buildCode = () => { const code = $("build-code").value.trim().replace(/\s+/g, "");
  try { return code && TemplateCode.decode(code).skills.some(id => SKILLS[id]) ? code : null; } catch { return null; } };
const addBuild = () => {
  const code = buildCode();
  if (!code) { if ($("build-code").value.trim()) $("build-err").textContent = "That isn't a skill template code."; return; }
  let twice = false;
  editChar(c => { if ((c.builds || []).includes(code)) twice = true; else c.builds = [...(c.builds || []), code]; });
  if (twice) $("build-err").textContent = "That build is already here.";
};
$("ch-builds").addEventListener("input", e => {
  if (e.target.id !== "build-code") return;
  // (the field's length before this input is kept on the field: a redrawn tab has a new, empty one)
  const grew = e.target.value.length - (e.target.lenWas || 0); e.target.lenWas = e.target.value.length;
  $("build-err").textContent = "";
  if (grew >= 4 || /^insertFrom(Paste|Drop)$/.test(e.inputType)) { addBuild(); }
});
$("ch-builds").addEventListener("submit", e => { e.preventDefault(); addBuild(); });
$("ch-builds").addEventListener("click", async e => {
  const li = e.target.closest("[data-build]");
  if (!li) return;
  const i = +li.dataset.build, mv = e.target.closest("[data-move]");
  if (mv) editChar(c => { const j = i + +mv.dataset.move; [c.builds[i], c.builds[j]] = [c.builds[j], c.builds[i]]; });
  else if (e.target.closest("[data-build-delete]") && await ask({ title: "Delete this build?", ok: "Delete", danger: true, focus: "cancel" })) editChar(c => { c.builds.splice(i, 1); if (!c.builds.length) delete c.builds; });
});

// the character picked: its card (its Kind of a Big Deal, then its modes, under its name), and how far it is, each count a link to what's left
// a character's or an account's note, in its header: typed there, kept once it's left (Enter leaves it, Escape puts
// back what it was)
const hdNote = (of, note, ph) => `<input type="text" class="hd-note" data-hd-note="${of}" maxlength="${USER_NOTE_MAX}" value="${esc(note || "")}" placeholder="${ph}" autocomplete="off" aria-label="Note">`;
document.addEventListener("change", e => { const of = e.target.dataset?.hdNote; if (!of) return;
  const v = e.target.value.trim(), set = x => { if (v) x.note = v; else delete x.note; };
  if (of === "char") editChar(set); else editAcct(set);
  // (not kept as typed (read-only), so not drawn again: the box back to what is kept)
  if (e.target.isConnected) e.target.value = e.target.defaultValue; });
document.addEventListener("keydown", e => { if (!e.target.dataset?.hdNote) return;
  if (e.key === "Enter") e.target.blur();
  if (e.key === "Escape") { e.target.value = e.target.defaultValue; e.target.blur(); } });
function cardHTML(o, c) {
  return `<section class="ch-card">
      <img class="ch-prof" src="${profImg(c.profession || 0)}" alt="${c.profession ? PROFS[c.profession] : "No profession"}">
      <div class="ch-who"><h2>${esc(c.name)}</h2><div class="dim">${[["", "Tyrian", "Canthan", "Elonian"][madeIn(c)] || "", bigDeal(c, o), lit(c)].filter(Boolean).join(" · ")}</div>${hdNote("char", c.note, `A line about ${esc(c.name)}…`)}</div>
    </section>`;
}
// (under the tabs, so they stay where an account's are: the way to name a new one)
function cardHintHTML(o, c) {
  return `${unnamed(c) ? `<p class="ch-hint">Give this character its name and profession: <button type="button" class="link" data-tab="edit" data-focus-name>Edit</button>.</p>` : ""}
`;
}
// its progress by subject, each count a link to what's left (under the titles' heading, titles.js)
function statsHTML(c) {
  // (the Eye of the North's row, the character's account without it: grayed out, saying why)
  const off = typeof eotnLocked === "function" && eotnLocked(c);
  return progress(c).map(([name, tiles]) => `<div class="ch-stats${off && name === "Eye of the North" ? ` ch-stats-off" data-tip="${EOTN_NEED}` : ""}">${tiles.map(([k, have, of, href]) => `<a class="ch-stat ${have >= of ? "done" : have ? "some" : "none"}" href="${href}" title="${have >= of ? "All done" : "See what's left"}">
      <span class="ch-sk">${k}</span><span><b>${have}</b> <span class="dim">/ ${of}</span></span></a>`).join("")}</div>`).join("");
}
// the campaign it was made in, to pick (on the Edit tab's row, after its gender)
const campPick = c => `<label class="ch-edit-camp">Made in <select id="edit-campaign"${fixedCampaign(c) ? ` disabled title="${PROF_CAMPAIGN[c.profession] ? `A ${PROFS[c.profession]} can only be made in ${CAMPAIGNS[PROF_CAMPAIGN[c.profession]]}` : "A pre-Searing character is a Prophecies one"}"` : ""}>${[[0, "Not set"], [1, "Prophecies"], [2, "Factions"], [3, "Nightfall"]].map(([v, n]) =>
  `<option value="${v}"${(madeIn(c) || 0) === v ? " selected" : ""}>${n}</option>`).join("")}</select></label>`;
// listed in the top bar's character menu, to pick from there (after the campaign)
const menuPick = c => `<label class="ch-edit-menu" title="Listed in the top bar's character menu, to pick it from any page"><input type="checkbox" id="edit-inmenu"${c.inMenu ? " checked" : ""}> In the menu</label>`;
// the character's row on its Edit tab: its profession, name, mode badges, He / She, where it was made, the menu;
// then its order among its account's, and Delete
const charRow = (o, c, cur) => { const sib = o.chars.filter(x => x.account === c.account), lone = sib.length < 2;
  return `<tr${c === cur ? ' class="cur"' : ""} data-id="${c.id}">
    <td><div class="u-name">${profPick(c)}<input type="text" maxlength="40" value="${esc(c.name)}" aria-label="Name">${modeBadges(c)}${genderBtn(c)}${campPick(c)}${menuPick(c)}</div></td>
    <td>${moveBtns(lone, lone)}<span class="u-slot"><button type="button" class="u-btn danger" data-delete>Delete</button></span></td></tr>`; };
/* ---------- the accounts: picked in the left bar (one, or all of them), shown beside it with its tabs ---------- */
// the account picked (kept in this browser; none yet, or gone: the picked character's), and its tab: its characters
// (the All character stats table, its own only), their birthdays (the All birthdays table, likewise), its account titles, its goals, its
// festival hats, its pets, what it has bought, Edit
const ATABS = [["accts", "Accounts", "ac-over"], ["chars", "Characters", "ac-chars"], ["bdays", "Birthdays", "ac-bdays"], ["stats", "Stats", "ac-ins"], ["goals", "Goals", "ac-goals"], ["titles", "Titles", "ac-titles"], ["hats", "Hats", "ac-hats"], ["pets", "Pets", "ac-pets"], ["upgrades", "Upgrades", "ac-upgrades"], ["edit", "Edit", "ac-edit"]];
let acctId = 0;
let atab = "chars";
// (every account picked, the bar's first line: ALL for its id; and what shows beside the bar: the account
// (or all of them), or the picked character)
// (OVER: the bar's top line, Accounts: the accounts' table alone; no one account picked then either)
const ALL = -1, OVER = -2, acctAll = () => acctId === ALL || acctId === OVER;
let acctMode = "acct";
// (a tab lasts among its own kind: from account to account, All among them, and from character to character. Come to
// from elsewhere, an account opens on Characters and a character on Goals; keep: a tab was asked for)
const setTab = t => { tab = t; }, setAtab = t => { atab = t; };
const setAcctMode = (m, keep = false) => { if (m !== acctMode && !keep) { if (m === "char") setTab("goals"); else setAtab("chars"); }
  acctMode = m; };
const acctPicked = (o, cur) => o.accounts.find(a => a.id === acctId) || o.accounts.find(a => a.id === cur.account) || o.accounts[0];
// (from Accounts, the table alone, to an account or All: its Characters tab)
const acctPick = id => { if (acctId === OVER && id !== OVER) setAtab("chars"); acctId = id; };
/* What shows is in the address, so a reload, Back and a link land on it:
     characters                    every account's characters (All); ?tab=bdays its Birthdays
     characters?accounts           the accounts' table (the bar's Accounts)
     characters?acct=2             an account, by its place among them, the #2 the page shows; &tab=hats one of its tabs
                                   (Characters when left out)
     characters?char=Ember+Vale    a character, by its name, beside every account's characters; &tab=heroes one of its
                                   tabs (Goals when left out)
     characters?acct=2&char=Ember+Vale   the same, beside its account's characters alone
   (not their ids: those are this browser's own, and say nothing; a name no character has, or a place no account is at:
   the picked character, or All)
     characters?view=about         About
   Read here (at the start, and on Back or Forward), and written by render as things are picked: a new entry in the
   history when the place changes (an account, a character, About), the same entry for a tab.
   From before, still read: all, over (accounts), view=accounts, a bare char (the picked character), and a
   character's tab alone (characters?tab=edit: the picked character's). new: the new character's dialog, at the end. */
// (ASKED: the address as it was asked for, before it is written again: the Birthdays list reads its sort from it;
// what was kept in this browser before 2026-12-23, when the address took over, is taken off it)
const ASKED = new URLSearchParams(location.search);
try { for (const k of ["chars.tab", "chars.acct", "chars.atab", "chars.amode"]) localStorage.removeItem(k); } catch { /* storage blocked */ }
let askedNew = false, addressRead = false;
function readAddress() {
  const q = new URLSearchParams(location.search), o = User.broken() ? null : User.data(), t = tabNamed(q.get("tab"));
  const over = q.has("accounts") || q.has("over"), id = o?.accounts[+q.get("acct") - 1]?.id, ofAcct = over || q.has("acct") || q.has("all") || q.get("view") === "accounts";
  const char = q.has("char") || (!ofAcct && TABS.some(x => x[0] === t));
  askedNew = q.has("new");
  view = q.get("view") === "about" || (!q.has("view") && !ofAcct && !q.has("char") && o && User.none(o)) ? "about" : "accounts";
  if (char) { const name = (q.get("char") || "").trim().toLowerCase(), c = name && o?.chars.find(x => x.name.trim().toLowerCase() === name);
    // (a name two share: the picked one, if it is one of them)
    if (c && User.char(o).name.trim().toLowerCase() !== name) User.pick(c.id);
    // (with its account in the address, and it is on it: beside that account's characters; else beside all of them)
    acctMode = "char"; acctId = o && id === User.char(o).account ? id : ALL; tab = TABS.some(x => x[0] === t) ? t : "goals"; }
  else { acctMode = "acct"; acctId = over ? OVER : id ?? ALL;
    atab = ATABS.some(x => x[0] === t) ? t : "chars"; }
}
// (the address of what shows)
function address(o) {
  if (view === "about") return "?view=about";
  if (acctMode === "char" && !User.none(o)) return `?${acctId === ALL ? "" : `acct=${o.accounts.findIndex(a => a.id === acctId) + 1}&`}${new URLSearchParams({ char: User.char(o).name })}${tab === "goals" ? "" : `&tab=${tab}`}`;
  if (acctId === OVER) return "?accounts";
  return acctId === ALL ? (atab === "chars" ? "" : `?tab=${atab}`) : `?acct=${o.accounts.findIndex(a => a.id === acctId) + 1}${atab === "chars" ? "" : `&tab=${atab}`}`;
}
// (the place: the account or character itself, not how the address names it, so a rename or a new order is no new entry)
let placeWas = null;
function writeAddress(o) {
  const want = location.pathname + address(o), have = location.pathname + location.search;
  const place = view === "about" ? "about" : acctMode === "char" && !User.none(o) ? `c${User.char(o).id}` : `a${acctId}`;
  if (want !== have) history[addressRead && place !== placeWas ? "pushState" : "replaceState"](null, "", want);
  addressRead = true; placeWas = place;
}
readAddress();
addEventListener("popstate", () => { readAddress(); addressRead = false; globalThis.headerView?.(view); render(); });
// (the All character stats and All birthdays tables, drawn here in the account's tabs: its characters only)
globalThis.acctOnly = () => (view === "accounts" && !User.broken() && !acctAll() ? acctPicked(User.data(), User.char()).id : null);
// a festival with hats and its window: the one on, or the next
const hatWindow = (ev, now = new Date()) => eventWindow(CALENDAR.events[ev.event], now);
// the festival whose hats are to get now: from a week before it to a week after (its collectors' last day), or none
const WEEK = 7 * 864e5;
// (a week after: for one with tokens, its hat collectors staying on; its quest givers don't)
const hatSpan = ev => hatWindow(ev, new Date(Date.now() - (ev.token ? WEEK : 0)));
const hatCurrent = () => HATS.events.find(ev => Date.now() >= hatSpan(ev)[0] - WEEK);
// a town, linked, by its short name
const townLink = id => LINK.area(id, AREAS[id]?.name.split(",")[0]);
// the time to a festival: under two days, counted down, "41:07:30" hours, minutes and seconds
const hatAway = ms => { const p = n => String(Math.floor(n)).padStart(2, "0");
  return ms >= 2 * 864e5 ? eventAway(ms).replace(/^in /, "") : `${p(ms / 36e5)}:${p(ms % 36e5 / 6e4)}:${p(ms % 6e4 / 1e3)}`; };
// the hats an account still has to get at a festival, as many as a year of it gives (the rest of its tokens: the bag)
const hatsNextOf = (a, ev) => { const got = new Set(a.hats || []); return ev.rank.filter(id => !got.has(id)).slice(0, ev.tokens); };
const hatBagSaid = ev => `${ev.bag.name}: every ${ev.name} hat had, a token buys the bag. ${ev.bag.what}`;
// an account's age: its oldest character's (by the middle of the time it was made in), or none known
const acctOldest = cs => cs.filter(c => c.bornBetween).map(c => { const [lo, hi] = c.bornBetween.map(Date.parse); return { c, lo, hi, mid: (lo + hi) / 2 }; }).sort((x, y) => x.mid - y.mid)[0];
const acctAge = cs => { const old = acctOldest(cs); return old ? `<span title="${esc(old.c.name)}, its oldest character">${ageSaid(old.lo, old.hi, Date.now())}</span>` : ""; };
// the accounts, a row each (all of them picked: its first tab; a row clicked picks that account): its characters counted, its
// age, its own maxed titles, its goals left, its festival hats, its pets, its coins (with the bell), what it has bought (a column each)
// (what an account has, a column each: its key, the column's title, its name)
const ACCT_COLS = [["eotn", "EotN", "Eye of the North"]];
// (and its infinite things, one column, a picture each: in colour once it has it, else faint: [key, picture, name])
const ACCT_INF = [["bell", "purveyors-bell", "Purveyor's Bell"], ["kits", "infinite-identification-kit", "Infinite Identification Kit"], ["kits", "infinite-superior-salvage-kit", "Infinite Superior Salvage Kit"],
  ["rations", "infinite-stalkers-ration", "Infinite Stalker's Ration"], ["rations", "infinite-birds-eye-compass", "Infinite Bird's Eye Compass"]];
function acctOverHTML(o) {
  const ts = Object.values(TITLES).filter(t => t.scope === "account" && !t.pvp);
  // the last row, all of them: what adds up (the accounts, their characters), the rest left blank
  const sum = () => `<tr class="ao-sum"><th>${o.accounts.length} account${o.accounts.length === 1 ? "" : "s"}</th>
      <td class="num">${o.chars.length}</td><td></td><td class="num">${hrs(allHours)}</td><td class="num">${allXp ? big(allXp) : ""}</td><td colspan="${7 + ACCT_COLS.length}"></td></tr>`;
  const yes = (has, name) => (has ? `<span class="hat-yes" title="${esc(name)}">✓</span>` : "");
  // (its characters' hours played and experience, as last typed in, added up; its share of every account's hours; and
  // its main character: the one with the highest score (charScores, mytitles.js), then the most hours outside)
  const add = (cs, k) => cs.reduce((n, c) => n + (c[k]?.[0] || 0), 0), big = v => (v >= 1e9 ? `${+(v / 1e9).toFixed(2)}b` : v >= 1e6 ? `${+(v / 1e6).toFixed(1)}m` : v >= 1e3 ? `${Math.round(v / 1e3)}k` : `${v}`), hrs = v => (v >= 1000 ? `${+(v / 1000).toFixed(1)}k` : v ? v.toLocaleString("en-US") : "");
  const allHours = add(o.chars, "played"), allXp = add(o.chars, "xp"), scores = charScores(o);
  const row = a => { const has = new Set(a.has || []), cs = o.chars.filter(c => c.account === a.id);
    const hours = add(cs, "played"), xp = add(cs, "xp"), main = [...cs].sort((x, y) => scores.get(y.id).pts - scores.get(x.id).pts || (y.playedOutside?.[0] || 0) - (x.playedOutside?.[0] || 0))[0];
    const left = acctGoalsLeft(a, o);
    return `<tr data-ac-pick="${a.id}"><th><button type="button" class="link">${esc(accountName(a))}</button></th>
      <td class="num">${cs.length}</td>
      <td>${acctAge(cs)}</td>
      <td class="num">${hours ? `${hrs(hours)} <span class="dim">(${Math.round(100 * hours / allHours)}%)</span>` : '<span class="dim">–</span>'}</td>
      <td class="num">${xp ? big(xp) : '<span class="dim">–</span>'}</td>
      <td>${main ? `<span class="ao-main"><img src="${profImg(profOfKept(main.profession))}" alt="">${esc(main.name)}</span>` : ""}</td>
      <td class="num">${ts.filter(t => (a.titles?.[t.id] || 0) >= titleMax(t)).length} <span class="dim ao-of">/ ${ts.length}</span></td>
      <td class="num" data-ao-tab="goals" title="${left.length ? esc(left.map(g => g.name).join("\n")) : (a.goals || []).length ? "Every goal reached" : "No goals picked"}">${left.length || '<span class="dim">–</span>'}</td>
      <td class="num" data-ao-tab="hats" title="Its Hats tab">${(a.hats || []).length} <span class="dim">/ ${HATS.hats.length}</span></td>
      <td class="num" data-ao-tab="pets" title="Its Pets tab">${(a.pets || []).length} <span class="dim">/ ${PETS.pets.length}</span></td>
      <td>${coinsPill(a)}</td>
      ${ACCT_COLS.map(([k, , name]) => `<td class="ao-c">${yes(has.has(k), name)}</td>`).join("")}
      <td class="ao-inf">${ACCT_INF.map(([k, img, name]) => { const on = k === "bell" ? a.reforgedCoinClock !== undefined : has.has(k);
        return `<img src="img/items/${img}.png" alt="${esc(name)}${on ? "" : " (not had)"}" title="${esc(name)}${on ? "" : ": not had"}"${on ? "" : ' class="off"'}>`; }).join("")}</td></tr>`; };
  return `<div class="ao-wrap"><table class="ao-table"><thead><tr><th>Account</th><th>Characters</th><th title="Its oldest character's">Age</th><th title="Hours played by its characters, as last typed in, and its share of every account's">Hours</th><th title="Its characters' experience, as last typed in">Exp</th><th title="Its character that has done the most">Main</th><th title="Account titles maxed, the PvP ones aside">Maxed titles</th><th title="The goals it is after and hasn't reached: picked on its Goals tab">Goals left</th><th title="Festival hats">Hats</th><th title="Pets unlocked in the Zaishen Menagerie">Pets</th><th>Reforged Coins</th>${ACCT_COLS.map(([, short, name]) => `<th title="${esc(name)}">${esc(short)}</th>`).join("")}<th title="The Purveyor's Bell, the infinite kits, the infinite Stalker's Ration and Bird's Eye Compass: in colour once the account has it">Infinites</th></tr></thead>
    <tbody>${o.accounts.map(row).join("")}${sum()}</tbody></table></div>
    <p class="ao-add"><button type="button" class="u-btn" data-new-account>+ New account</button></p>${playerStatsHTML(o)}`;
}
// the Hats tab: the festival hats (data/hats.js) the account has, a line a festival's group, a column a year, a picture each (its name
// on hover); a click ticks one. Under them, how to get the current festival's.
function hatsHTML(a) {
  const got = new Set(a.hats || []), cur = hatCurrent();
  const btn = h => `<button type="button" class="hat-one${got.has(h.id) ? " got" : ""}" data-hat="${h.id}" aria-pressed="${got.has(h.id)}" aria-label="${esc(h.name)}" data-tip="${esc(h.name)}${h.year ? ` (${h.year})` : ""}"><img src="${h.icon}" alt=""></button>`;
  const w = cur && hatSpan(cur), now = Date.now();
  // (after the last year, across a festival's lines, once every hat of the festival is had: its grab bag, what a token
  // buys from then on)
  const bagTile = (g, i) => { const ev = HATS.events[g.event], mine = HATS.groups.filter(x => x.event === g.event);
    if (ev && mine[0] !== g) return "";  // (the festival's first line holds the cell for all of them)
    return `<div class="hat-row" style="grid-row: span ${ev ? mine.length : 1}">${ev?.bag && ev.rank.every(id => got.has(id)) ? `<span class="hat-bagtile" tabindex="0" data-tip="${esc(`${ev.bag.name}: every ${ev.name} hat had, a token buys the bag.\n${ev.bag.what}`)}"><img src="${ev.bag.icon}" alt="${esc(ev.bag.name)}"></span>` : ""}</div>`; };
  // (a column a year, the hats under the year they first came in)
  const picks = cur ? hatsNextOf(a, cur) : [];
  const years = [...new Set(HATS.hats.map(h => h.year))].sort();
  // (how to get them: a line a quest of the current festival: what its token should buy, a hat while the account
  // lacks one, then the festival's bag, and what it asks for, of whom, where; the time to its start counted down)
  const count = at => `<span class="hat-count" data-hat-at="${+at}">${hatAway(at - now)}</span>`;
  const when = now < w?.[0] ? `starts in ${count(w[0])}` : now < w?.[1] ? "is on" : "is over, its collectors still there";
  const what = n => (n < picks.length ? `a <b>missing ${esc(cur.name)} hat</b>` : `a <b tabindex="0" data-tip="${esc(hatBagSaid(cur))}">${esc(cur.bag.name)}</b>`), an = cur && /^[AEIOU]/.test(cur.token || "") ? "an" : "a";
  const who = (cur?.collectors || []).map(([n, at]) => `${esc(n)}${at ? ` (${townLink(at)})` : ""}`).join(" or ");
  // (its finales, where it has them: the next one, of how many, counted down; after the last: over)
  const finale = () => { const f = cur.finales, [h, m] = f.first[2].split(":").map(Number), first = Date.UTC(w[1].getUTCFullYear(), f.first[0] - 1, f.first[1], h, m);
    const n = Math.max(0, Math.ceil((now - first) / (f.every * 6e4)));
    return n < f.count ? ` Finale ${n + 1} / ${f.count} starts in ${count(first + n * f.every * 6e4)}.` : " The finales are over."; };
  // (the week after it: the quest givers gone, a token still held can be exchanged)
  const lines = !cur ? "" : now >= w[1] ? `<div>Exchange ${an} ${esc(cur.token)} you still hold with ${who} for ${what(0)}.</div>`
    : `${cur.task ? `<div>${text(cur.task)}${cur.finales ? finale() : ""}</div>` : ""}${cur.quests.map((q, i) => { const [items, npc, towns] = cur.needs[q];
      return `<div>Trade ${esc(items)} with ${esc(npc)} in ${towns.map(townLink).join(" or ")} for ${an} ${esc(cur.token)}, and exchange it with ${who} for ${what(i)}. <a class="dim" href="${HREF.quest(q)}">${esc(QUESTS[q]?.name || `Quest ${q}`)}</a></div>`; }).join("")}`;
  // (this year's had, marked: the front page's reminder of the festival stops for the account; a click takes it back)
  const year = cur && w[0].getUTCFullYear(), isDone = cur && a.hatsDone?.[cur.key] === year;
  const done = cur && hatsMissing(a, cur) ? ` <button type="button" class="u-btn hat-done" data-hat-done="${cur.key}:${year}" aria-pressed="${isDone}" title="${isDone ? "Marked: this account has had this year's. Click to take it back" : "Mark it once this account has had this year's: the front page stops reminding you of it"}">${isDone ? "✓ " : ""}Done for ${year}</button>` : "";
  const quests = cur ? `<div class="hat-quests"><div class="hat-head"><span><a href="events">${esc(cur.name)}</a> ${when}:</span>${done}</div>${lines}</div>` : "";
  return `<div class="ch-tab-head"><span><b class="hat-n">${got.size}</b> <span class="dim">/ ${HATS.hats.length} festival hats, shared by the account's characters. Click one it has.</span></span></div>
    <div class="hat-wrap"><div class="hat-grid" style="--hat-years: ${years.length + 1}"><div></div>${years.map(y => `<div class="hat-y dim">${y}</div>`).join("")}<div></div>${HATS.groups.map((g, i) => { const hs = HATS.hats.filter(h => h.group === i);
      return `<div class="hat-g" tabindex="0" data-tip="${esc(g.how)}">${esc(g.name).replace(/^[^:]+/, n => `<a href="events">${n}</a>`)} <span class="dim">${hs.filter(h => got.has(h.id)).length} / ${hs.length}</span></div>${years.map(y => `<div class="hat-row">${hs.filter(h => h.year === y).map(btn).join("")}</div>`).join("")}${bagTile(g, i)}`; }).join("")}</div></div>${quests}`;
}
// the Pets tab, a guide to tick: how the Zaishen Menagerie unlocks pets, then its pets (data/pets.js) by the way they are
// had, a section each, in its own colour: the common ones by land, the prestige ones that are charmed, and those with
// no wild animal. A section says how, how many the account has, and what Helena asks for the rest, then its pets in a
// table, a row each: ticked or not (a click on it), where it is charmed, and, a prestige one, what it takes and its price
const PET_SECS = [
  ["tyria", "Common pets of Tyria", p => !p.prestige && p.land === "Tyria", "Charm one in any of its areas, then talk to Emryd the Tamer."],
  ["cantha", "Common pets of Cantha", p => !p.prestige && p.land === "Cantha", "Charm one in any of its areas, then talk to Emryd the Tamer."],
  ["elona", "Common pets of Elona", p => !p.prestige && p.land === "Elona", "Charm one in any of its areas, then talk to Emryd the Tamer."],
  ["prestige", "Prestige pets you can charm", p => p.prestige && p.areas.length, "Each needs something done first. Then the same: charm it, and talk to Emryd the Tamer."],
  ["special", "Prestige pets with no wild animal", p => p.prestige && !p.areas.length, "Unlocked by an item or at an event, or bought from Helena."]];
const petPrice = f => `${f.toLocaleString("en-US")} Balthazar faction`;
function petsHTML(a) {
  const got = new Set(a.pets || []);
  // (an area of pre-Searing Ascalon said so: its name is also a later area's)
  const area = id => LINK.area(id, `${AREAS[id].name}${REGIONS[AREAS[id].region]?.continent === 1 ? " (pre-Searing)" : ""}`);
  // (a row a pet; the columns its section has: where, for those charmed; what it takes and Helena's price, the prestige ones)
  const row = (p, wild, pr) => `<tr class="${got.has(p.id) ? "got" : ""}" data-pet="${p.id}">
    <td class="pet-got"><button type="button" class="pet-tick" aria-pressed="${got.has(p.id)}" aria-label="${esc(p.name)}: unlocked">${got.has(p.id) ? "✓" : ""}</button></td>
    <td class="pet-name">${esc(p.name)}</td>${wild ? `<td class="pet-where">${p.areas.map(area).join(", ")}</td>` : ""}
    ${pr ? `<td class="pet-how">${esc(p.how)}</td><td class="num">${p.faction.toLocaleString("en-US")}</td>` : ""}</tr>`;
  const sec = ([k, name, of, how]) => { const ps = PETS.pets.filter(of), wild = ps.some(p => p.areas.length), pr = ps[0].prestige, miss = ps.filter(p => !got.has(p.id)), sum = f => miss.reduce((n, p) => n + f(p), 0);
    return `<section class="pet-sec" data-pet-kind="${k}"><h3 class="pet-h"><span class="pet-dot"></span>${name} <span class="pet-count${miss.length ? "" : " done"}">${ps.length - miss.length} / ${ps.length}</span></h3>
      <p class="pet-said">${how} ${!miss.length ? "" : `<span class="dim">Helena, for ${miss.length === 1 ? "the one missing" : `the ${miss.length} missing`}: ${petPrice(sum(p => p.faction))}.</span>`}</p>
      <div class="pet-wrap"><table class="pet-table"><thead><tr><th></th><th>Pet</th>${wild ? "<th>Where to charm it</th>" : ""}${pr ? '<th>What it takes</th><th class="num" title="Helena\'s price, in Balthazar faction">Helena</th>' : ""}</tr></thead>
        <tbody>${ps.map(p => row(p, wild, pr)).join("")}</tbody></table></div></section>`; };
  return `<div class="ch-tab-head"><span><b class="pet-n">${got.size}</b> <span class="dim">/ ${PETS.pets.length} pets unlocked in the Zaishen Menagerie, shared by the account's characters. Click one it has.</span></span></div>
    <div class="pet-intro"><b>How it works</b><ol>
      <li><b>Get in:</b> the Zaishen Menagerie outpost on the Battle Isles; Gate Guard Hirvela opens the Grounds.</li>
      <li><b>Free:</b> charm an animal anywhere, yourself or a hero, bring it to the Grounds and talk to <b>Emryd the Tamer</b>. It is unlocked for the account.</li>
      <li><b>Paid:</b> <b>Helena</b> unlocks any animal for Balthazar faction.</li>
      <li><b>What you have:</b> walk the Grounds. Only unlocked animals roam there.</li></ol></div>
    ${PET_SECS.map(sec).join("")}`;
}
// the Titles tab: the account's titles, as on a character's Titles tab: the rank, and its stepper (down, as there,
// only in Correction mode, for the page's life)
let acctFixing = false;
function acctTitlesHTML(a) {
  if (typeof myOrder !== "function") return "";  // (titles.js, read after this file: drawn once it is, below, as the table's birthdays to check are)
  const maxed = ts => ts.filter(t => (a.titles?.[t.id] || 0) >= titleMax(t)).length, folded = titleFolds();
  const row = t => { const r = a.titles?.[t.id] || 0, max = titleMax(t), page = t.id === 6 ? 5 : t.id, rn = r && t.rank_names?.[r - 1], tip = rn ? ` tabindex="0" data-tip="${esc(rn)}"` : "";
    const status = r >= max ? `<b class="my-max"${tip}>Max</b>` : r ? `<span${tip}>Rank ${r} of ${max}</span>` : `<span class="dim">—</span>`;
    const how = GUIDE_ROW[t.id] && r < max ? `<a href="guides?${GUIDE_ROW[t.id][0]}">${GUIDE_ROW[t.id][1]}</a>` : t.pvp ? "PvP" : luckHow(t.id, a);
    const name = VIEWS.title.hasPage(page) ? `<a href="${esc(HREF.title(page))}">${esc(nameOf(t))}</a>` : esc(nameOf(t));
    return `<tr><td class="my-name">${name}</td><td class="my-rank">${status}</td><td class="my-how dim">${how}</td><td class="my-in"><span class="my-step"${acctFixing ? "" : ` tabindex="0" data-tip="${FIX_TIP}"`}><button type="button" data-ac-step="-1" data-ac-title="${t.id}" aria-label="Rank down"${acctFixing && r ? "" : ' class="my-gone" disabled'}>▼</button>`
      + `<span class="my-num">${r}</span><button type="button" data-ac-step="1" data-ac-title="${t.id}" aria-label="Rank up"${r < max ? "" : ' class="my-gone" disabled'}>▲</button></span></td></tr>`; };
  // (its groups, as there: the account's titles, then the PvP ones, each folded by its heading, the same fold kept)
  const fix = `<label class="my-fix" title="Titles only go up in the game. Ticked, a slip can be fixed: ▼, on every title of this tab, until the page is left"><input type="checkbox" id="ac-fix"${acctFixing ? " checked" : ""}> Correction mode</label>`;
  const block = ([key, label, ids], i) => { const ts = ids.map(id => TITLES[id]).filter(t => t?.scope === "account"), open = !folded.includes(key);
    return `<h3 class="my-h"><button type="button" class="my-fold" data-titles-fold="${key}" aria-expanded="${open}">${esc(label)}</button> <span class="my-fold-n">${maxed(ts)} / ${ts.length} maxed</span>${i ? "" : fix}</h3>${open ? `<table class="my-titles"><tbody>${ts.map(row).join("")}</tbody></table>` : ""}`; };
  return `<section class="t-panel my" style="--c:var(--accent)">${myGroups(accountName(a)).filter(g => g[0] === "account" || g[0] === "pvp").map(block).join("")}</section>`;
}
// an account's goal (ACCT_GOALS, common.js): how far it is, [done, of how many, of what, the tab that is its matter]
function acctGoalFar(g, a, o) {
  const rank = id => a.titles?.[id] || 0, maxed = id => rank(id) >= titleMax(TITLES[id]);
  if (g.id === "hats") return [(a.hats || []).length, HATS.hats.length, "hats", "hats"];
  if (g.id === "pets") return [(a.pets || []).length, PETS.pets.length, "pets", "pets"];
  if (g.id === "panes") return [(a.panes || 0) + (a.has || []).includes("anniversary"), USER_ACCT_COUNTS.panes + 1, "panes", "upgrades"];
  // (titles: each one maxed; and one of a pair, the further one counted)
  const ts = g.titles || [], best = g.any && [...g.any].sort((x, y) => rank(y) - rank(x))[0], anyDone = g.any?.some(maxed);
  if (!ts.length) return [rank(best), titleMax(TITLES[best]), "ranks", "titles"];
  return [ts.filter(maxed).length + (g.any ? +anyDone : 0), ts.length + (g.any ? 1 : 0), "titles", "titles"];
}
const acctGoalDone = (g, a, o) => { const [n, of] = acctGoalFar(g, a, o); return n >= of; };
// the Checklist's items, every goal's: [its goals, its name, done or not, where it stands, the tab that is its matter]
function acctChecks(a, o) {
  const rank = id => a.titles?.[id] || 0, got = new Set(a.hats || []), has = new Set(a.has || []);
  const title = (id, goals) => ({ goals, name: `${nameOf(TITLES[id])} maxed`, done: rank(id) >= titleMax(TITLES[id]), how: `rank ${rank(id)} of ${titleMax(TITLES[id])}`, tab: "titles" });
  const side = [5, 6].sort((x, y) => rank(y) - rank(x))[0];
  return [title(45, ["salvage", "lockpicks"]), title(46, ["salvage"]), title(15, ["lockpicks"]),
    { goals: ["faction"], name: "Kurzick or Luxon maxed", done: rank(side) >= titleMax(TITLES[side]), how: `${nameOf(TITLES[side])}: rank ${rank(side)} of ${titleMax(TITLES[side])}`, tab: "titles" },
    // (one item each for the hats, the pets and the chest's panes: what is missing said beside it)
    (() => { const miss = HATS.events.map(ev => [ev, ev.rank.filter(id => !got.has(id)).length]).filter(x => x[1]);
      return { goals: ["hats"], name: "All festival hats", done: !miss.length, how: miss.length ? `missing ${miss.map(([ev, n]) => (ev.rank.length > 1 ? `${n} ${ev.name}` : HATS.hats.find(h => h.id === ev.rank[0]).name)).join(", ")}` : `all ${HATS.hats.length}`, tab: "hats" }; })(),
    (() => { const pets = new Set(a.pets || []), miss = [["common", false], ["prestige", true]].map(([w, pr]) => [w, PETS.pets.filter(p => p.prestige === pr && !pets.has(p.id)).length]).filter(x => x[1]);
      return { goals: ["pets"], name: "All Menagerie pets", done: !miss.length, how: miss.length ? `missing ${miss.map(([w, n]) => `${n} ${w}`).join(", ")}` : `all ${PETS.pets.length}`, tab: "pets" }; })(),
    (() => { const n = a.panes || 0, anny = has.has("anniversary"), miss = [n < USER_ACCT_COUNTS.panes && `${USER_ACCT_COUNTS.panes - n} to buy`, !anny && "the anniversary pane"].filter(Boolean);
      return { goals: ["panes"], name: "Every storage pane", done: !miss.length, how: miss.length ? `missing ${miss.join(", ")}` : "all of them", tab: "upgrades" }; })()];
}
// the goals an account is after and hasn't reached
const acctGoalsLeft = (a, o) => (typeof nameOf !== "function" ? [] : ACCT_GOALS.filter(g => (a.goals || []).includes(g.id) && !acctGoalDone(g, a, o)));
// the Goals tab, as a character's: the goals not reached, each to pick (a tick), with how far it is, a link to the tab
// that is its matter (one reached is no longer listed, as a character's); beside them, the Checklist: the items of
// the goals picked, and of those reached
function acctGoalsHTML(a, o) {
  if (typeof nameOf !== "function") return "";  // (titles.js, read after this file: drawn once it is)
  const has = new Set(a.goals || []), open = ACCT_GOALS.filter(g => !acctGoalDone(g, a, o)), reached = ACCT_GOALS.filter(g => acctGoalDone(g, a, o));
  const row = g => { const [n, of, what, tab] = acctGoalFar(g, a, o);
    return `<li class="ck-mark${has.has(g.id) ? " on" : ""}" data-ac-goal="${g.id}"><button type="button" class="utick ck" aria-pressed="${has.has(g.id)}" title="A goal of its, or not">✓</button><span class="ck-name">${esc(g.name)}</span><span class="dim ck-how"><button type="button" class="link" data-atab="${tab}">${what === "ranks" ? `rank ${n} of ${of}` : `${n} of ${of} ${what}`}</button></span></li>`; };
  // (the Checklist, as a character's: the items of its goals, and of those reached, each a fact worked out from what
  // is kept: ticked or not, its name, where it stands, a link to the tab that is its matter)
  const mine = new Set([...has, ...reached.map(g => g.id)]);
  const items = acctChecks(a, o).filter(i => i.goals.some(g => mine.has(g))), done = items.filter(i => i.done).length;
  const list = items.length ? `<p class="ck-who dim">${done} of ${items.length} done: the items of its goals, and of those reached</p><ul class="ck-list">${items.map(i =>
    `<li class="${i.done ? "on" : ""}"><span class="utick ck-fact" aria-pressed="${i.done}" title="Worked out from what is kept: not to tick here">${i.done ? "✓" : ""}</span><span class="ck-name">${esc(i.name)}</span><span class="dim ck-how" data-tip="${esc(i.how)}"><button type="button" class="link" data-atab="${i.tab}">${esc(i.how)}</button></span></li>`).join("")}</ul>`
    : `<p class="dim">Nothing yet: the items here are those of its goals.</p>`;
  return `<div class="gl-cols"><div><h3 class="gl-group gl-head">Goals</h3>
    ${open.length ? `<p class="gl-all dim">${open.filter(g => has.has(g.id)).length} of ${open.length} picked · <button type="button" class="link" data-ac-goals="all">All</button> · <button type="button" class="link" data-ac-goals="none">None</button></p>${[...new Set(open.map(g => g.group))].map(name => `<h3 class="gl-group">${esc(name)}</h3><ul class="ck-list">${open.filter(g => g.group === name).map(row).join("")}</ul>`).join("")}` : '<p class="dim">Every goal it can have is reached.</p>'}</div>
    <div><h3 class="gl-group gl-head">Checklist</h3>${list}</div></div>`;
}
$("ac-goals").addEventListener("click", e => {
  if (e.target.closest("[data-atab]") || getSelection().toString()) return;
  const all = e.target.closest("[data-ac-goals]"), b = e.target.closest("[data-ac-goal]");
  const keep = (a, s) => { const list = ACCT_GOALS.map(g => g.id).filter(id => s.has(id)); if (list.length) a.goals = list; else delete a.goals; };
  if (all) editAcct(a => keep(a, new Set(all.dataset.acGoals === "all" ? ACCT_GOALS.map(g => g.id) : [])));
  else if (b) editAcct(a => { const s = new Set(a.goals || []); if (s.has(b.dataset.acGoal)) s.delete(b.dataset.acGoal); else s.add(b.dataset.acGoal); keep(a, s); });
});
// the Upgrades tab: what the account has bought (the store's), a row each, ticked or stepped, as the titles are
// [key, name, what it is; a count: the most there is]
const ACCT_UPS = [["eotn", "Eye of the North", "The expansion: its areas, heroes, dungeons and titles"], ["bmp", "Bonus Mission Pack", "The four missions of Durmand's book, and their weapons"],
  ["panes", "Storage panes", "Bought, 25 slots each, on top of the four every account has", 9], ["anniversary", "Anniversary storage pane", "The chest's extra pane, from the voucher"],
  ["materials", "Material storage expansions", "250 more of each material, each", 9],
  ["bell", "Purveyor's Bell", "Summons the Purveyor; its Reforged Coins are counted"],
  ["kits", "Infinite Identification and Salvage Kits", "Kits that never run out"], ["rations", "Infinite Stalker's Ration and Bird's Eye Compass", "For vanquishing and cartography"]];
// the account's mercenary heroes: a line for each slot bought (a slot keeps its number: an empty one stays a gap), its
// profession and name; they show on the Heroes tab of its characters
function mercsHTML(a) {
  const line = n => { const [p, name] = a.mercHeroes?.[n] || ["", ""], prof = profOfKept(p);
    // (its profession: the characters' picker, the icon opening a box of them)
    return `<div class="ac-merc"><span class="dim ac-merc-n">${n}</span><span class="u-prof"><button type="button" class="u-prof-btn" data-merc-open="${n}" aria-haspopup="true" title="${prof ? PROFS[prof] : "Profession"}">
        <img src="${profImg(prof)}" alt="${prof ? PROFS[prof] : "No profession"}"></button>
        <span class="u-prof-menu" hidden>${[...Array(11).keys()].slice(1).concat(0).map(x => `<button type="button" data-merc-prof="${n}" data-p="${x ? PROF_ABBR[x].toLowerCase() : ""}" title="${x ? PROFS[x] : "None"}"${prof === x ? ' aria-current="true"' : ""}><img src="${profImg(x)}" alt="${x ? PROFS[x] : "None"}"></button>`).join("")}</span></span>
      <input type="text" maxlength="40" data-merc-name="${n}" value="${esc(prof ? name : "")}" placeholder="${prof ? "Name" : "← Pick its profession first"}" autocomplete="off" aria-label="Name of mercenary ${n}"${prof ? "" : " disabled"}></div>`; };
  // (the slots bought, stepped here: not below a slot that is filled)
  const n = a.mercs || 0, max = USER_ACCT_COUNTS.mercs, step = (d, label, off, tip = "") => `<button type="button" data-ac-count="mercs" data-ac-step="${d}" aria-label="${label}"${off ? ` ${tip ? "" : 'class="my-gone" '}disabled` : ""}${tip ? ` data-tip="${tip}"` : ""}>${d < 0 ? "▼" : "▲"}</button>`;
  return `<h3 class="my-h">Mercenary heroes</h3>
    <p class="ac-merc-slots">Slots bought <span class="dim">(of ${max})</span> <span class="my-step">${step(-1, "One fewer", !n || a.mercHeroes?.[n], n && a.mercHeroes?.[n] ? "Its last slot has a mercenary: clear it first" : "")}<span class="my-num">${n}</span>${step(1, "One more", n >= max)}</span></p>
    ${n ? `<p class="dim ac-merc-say">Each slot's hero shows on the Heroes tab of the account's characters.</p>` : ""}
    <div class="ac-mercs">${Array.from({ length: n }, (_, i) => line(i + 1)).join("")}</div>`;
}
function upgradesHTML(a) {
  const has = new Set(a.has || []), panes = 4 + (a.panes || 0) + has.has("anniversary");
  const row = ([k, name, what, max]) => { const n = max ? a[k] || 0 : 0, on = max ? n > 0 : k === "bell" ? a.reforgedCoinClock !== undefined : has.has(k);
    return `<tr><td class="my-name">${esc(name)}</td><td class="my-rank">${max ? (n ? `${n} of ${max}` : '<span class="dim">—</span>') : on ? '<b class="my-max">Has it</b>' : '<span class="dim">—</span>'}</td><td class="my-how dim">${esc(what)}</td>
      <td class="my-in">${max ? `<span class="my-step"><button type="button" data-ac-count="${k}" data-ac-step="-1" aria-label="One fewer"${n ? "" : ' class="my-gone" disabled'}>▼</button><span class="my-num">${n}</span><button type="button" data-ac-count="${k}" data-ac-step="1" aria-label="One more"${n < max ? "" : ' class="my-gone" disabled'}>▲</button></span>`
        : `<label class="my-tick"><input type="checkbox" ${k === "bell" ? "data-ac-bell" : `data-ac-has="${k}"`}${on ? " checked" : ""}> Has it</label>`}</td></tr>`; };
  // (in three groups: the game's expansions, the chest's room (its sum under it), and the items)
  const group = (name, keys) => `<h3 class="my-h">${name}</h3><table class="my-titles"><tbody>${ACCT_UPS.filter(u => keys.includes(u[0])).map(row).join("")}</tbody></table>`;
  return `<section class="t-panel my ac-ups" style="--c:var(--accent)">${group("Expansions", ["eotn", "bmp"])}
    ${group("Storage", ["panes", "anniversary", "materials"])}
    <p class="dim ac-chest">Its Xunlai chest: <b>${panes}</b> panes (${panes * 25} slots), ${(250 * (1 + (a.materials || 0))).toLocaleString("en")} of each material.</p>
    ${group("Items", ["bell", "kits", "rations"])}
    ${mercsHTML(a)}</section>`;
}
// a change to the picked account, saved and drawn again
const editAcct = f => { if (User.broken() || readOnlyBlocks()) return render(); const o = User.data(); f(acctPicked(o, User.char(o))); User.save(o); render(); };
$("ac-titles").addEventListener("click", e => {
  // (a group folded or opened: titles.js keeps it, at the document; drawn again after)
  if (e.target.closest("[data-titles-fold]")) return void setTimeout(render);
  const b = e.target.closest("[data-ac-step]");
  if (b) editAcct(a => { const t = TITLES[b.dataset.acTitle], r = Math.max(0, Math.min(titleMax(t), (a.titles?.[t.id] || 0) + +b.dataset.acStep));
    a.titles = { ...a.titles }; if (r) a.titles[t.id] = r; else delete a.titles[t.id];
    if (!Object.keys(a.titles).length) delete a.titles; });
});
addEventListener("DOMContentLoaded", () => { if (view === "accounts") render(); });
$("ac-titles").addEventListener("change", e => { if (e.target.id === "ac-fix") { acctFixing = e.target.checked; render(); } });
$("ac-upgrades").addEventListener("change", e => {
  const h = e.target.closest("[data-ac-has]");
  if (h) editAcct(a => { const s = new Set(a.has || []); if (h.checked) s.add(h.dataset.acHas); else s.delete(h.dataset.acHas);
    a.has = USER_ACCT_HAS.filter(k => s.has(k)); });  // (kept even when empty: none at all is read as Eye of the North)
  else if (e.target.closest("[data-ac-bell]")) editAcct(a => { if (a.reforgedCoinClock === undefined) a.reforgedCoinClock = 0; else delete a.reforgedCoinClock; });
  // (a mercenary's name: kept at once, the panel drawn again a moment later, when the focus has moved on (a Tab to the
  // next box), and the focus put back where it went)
  const m = e.target.closest("[data-merc-name]");
  if (m) { mercSet(m.dataset.mercName, 1, m.value.trim());
    setTimeout(() => { const d = document.activeElement?.dataset || {}, at = d.mercOpen ? `[data-merc-open="${d.mercOpen}"]` : d.mercName ? `[data-merc-name="${d.mercName}"]` : "";
      render(); if (at) $("ac-upgrades").querySelector(at)?.focus(); }); }
});
// a mercenary's profession (i 0) or name (1) set, in its slot: one without a profession is no longer kept
function mercSet(n, i, v) {
  if (User.broken() || readOnlyBlocks()) return;
  const o = User.data(), a = acctPicked(o, User.char(o)), all = { ...(a.mercHeroes || {}) }, cur = [...(all[n] || ["", ""])];
  cur[i] = v;
  if (cur[0]) all[n] = cur; else delete all[n];  // (no profession: the slot is empty, its name gone too)
  if (Object.keys(all).length) a.mercHeroes = all; else delete a.mercHeroes;
  User.save(o);
}
$("ac-upgrades").addEventListener("click", e => {
  // (a mercenary's profession picker: open it, or pick one)
  const open = e.target.closest("[data-merc-open]");
  if (open) { const m = open.nextElementSibling, was = m.hidden; closeProfs(); m.hidden = !was; return; }
  const pick = e.target.closest("[data-merc-prof]");
  if (pick) { mercSet(pick.dataset.mercProf, 0, pick.dataset.p); render(); $("ac-upgrades").querySelector(`[data-merc-open="${pick.dataset.mercProf}"]`)?.focus(); return; }
  const c = e.target.closest("[data-ac-count]");
  if (c) editAcct(a => { const k = c.dataset.acCount; if (k === "mercs" && +c.dataset.acStep < 0 && a.mercHeroes?.[a.mercs]) return;  // (its last slot is filled)
    const n = Math.max(0, Math.min(USER_ACCT_COUNTS[k], (a[k] || 0) + +c.dataset.acStep)); if (n) a[k] = n; else delete a[k]; });
});
$("ac-pets").addEventListener("click", e => {
  const b = !e.target.closest("a") && e.target.closest("[data-pet]");
  if (!b) return;
  const tick = e.target.closest(".pet-tick");
  editAcct(a => { const id = +b.dataset.pet, ps = new Set(a.pets || []); if (ps.has(id)) ps.delete(id); else ps.add(id);
    if (ps.size) a.pets = [...ps].sort((x, y) => x - y); else delete a.pets; });
  // (drawn again: the tick clicked keeps the focus, for the keyboard)
  if (tick) $("ac-pets").querySelector(`[data-pet="${b.dataset.pet}"] .pet-tick`)?.focus();
});
$("ac-hats").addEventListener("click", e => {
  const b = e.target.closest("[data-hat]");
  if (b) editAcct(a => { const id = +b.dataset.hat, hs = new Set(a.hats || []); if (hs.has(id)) hs.delete(id); else hs.add(id);
    if (hs.size) a.hats = [...hs].sort((x, y) => x - y); else delete a.hats; });
  const d = e.target.closest("[data-hat-done]");
  if (d) editAcct(a => { const [k, y] = d.dataset.hatDone.split(":"), m = { ...a.hatsDone };
    if (m[k] === +y) delete m[k]; else m[k] = +y;
    if (Object.keys(m).length) a.hatsDone = m; else delete a.hatsDone; });
});
// (the time to the festival's start, on the Hats tab: counted down each second)
setInterval(() => { if ($("ac-hats").hidden) return;
  for (const c of $("ac-hats").querySelectorAll("[data-hat-at]")) { const left = c.dataset.hatAt - Date.now(); if (left <= 0) return render(); c.textContent = hatAway(left); } }, 1000);
// the view drawn: the bar, the picked account's name (its age, its note), its tab
// the left bar: Accounts, a line of its own (the accounts' table), then two boxes: the accounts (All first, every
// character's two tables; the picked one marked), then the
// characters of the picked account (every account's, under its name, with all picked; the one shown marked, a + for a
// new one)
// (the box the arrow keys walk, "acct" or "char": the one last clicked in, till a click anywhere else; see below)
let sideKeys = null;
function sideHTML(o, a, cur, charOn) {
  const over = acctId === OVER;
  const of = x => o.chars.filter(c => c.account === x.id);
  // (before an account's name: its place among them, #1, #2, as the characters' lists say it; beside it: its coins waiting, as in the accounts' table: held once they're taken)
  const acct = (id, name, on, more = "", after = "", n = 0) => `<li class="my-row${on ? ` cur${charOn ? " my-back" : ""}` : ""}"><button type="button" class="my-item${on ? " cur" : ""}" data-side-acct="${id}"${on ? ' aria-current="true"' : ""}>${n ? `<span class="my-num">#${n}</span>` : ""}<span class="my-iname" data-cut="${name}">${name}</span>${more}</button>${after}</li>`;
  const chr = c => { const on = charOn && c.id === cur.id;
    return `<li><button type="button" class="my-item${on ? " cur" : ""}" data-pick="${c.id}" data-side-char${on ? ' aria-current="true"' : ""}><img src="${profImg(c.profession || 0)}" alt=""><span class="my-iname" data-cut="${esc(c.name)}">${charLabel(c)}</span></button></li>`; };
  const plus = x => `<button type="button" class="ch-plus" data-new-on="${x.id}" title="New character on ${esc(accountName(x))}" aria-label="New character on ${esc(accountName(x))}">+</button>`;
  // (a phone: the two lists as drop-downs; the characters' first line: the account itself, or all of them)
  const opt = c => `<option value="${c.id}"${charOn && c.id === cur.id ? " selected" : ""}>${esc(c.name)}</option>`;
  const selA = `<select class="my-sel" id="my-sel-acct" aria-label="Account"><option value="${OVER}"${over ? " selected" : ""}>Accounts</option><option value="${ALL}"${a || over ? "" : " selected"}>All</option>${o.accounts.map((x, i) => `<option value="${x.id}"${x === a ? " selected" : ""}>#${i + 1} ${esc(accountName(x))}</option>`).join("")}</select>`;
  const selC = `<select class="my-sel" id="my-sel-char" aria-label="Character"><option value=""${charOn ? "" : " selected"}>No character</option>${a ? of(a).map(opt).join("") : o.accounts.map(x => `<optgroup label="${esc(accountName(x))}">${of(x).map(opt).join("")}</optgroup>`).join("")}</select>`;
  // (a new character: the list's last line; a phone: a + by the drop-down)
  const add = (attr, text) => `<li><button type="button" class="my-item my-add" ${attr}>+ ${text}</button></li>`;
  return `<button type="button" class="my-item my-all${over ? ` cur${charOn ? " my-back" : ""}` : ""}" data-side-acct="${OVER}"${over ? ' aria-current="true"' : ""}>Accounts</button>
    <div class="my-box${sideKeys === "acct" ? " my-keys" : ""}"><div class="my-selrow">${selA}</div>
      <ul class="my-list">${acct(ALL, "All", !a && !over, "", `<button type="button" class="ch-plus" data-new-on="" title="New character" aria-label="New character">+</button>`)}${o.accounts.map((x, i) => acct(x.id, esc(accountName(x)), x === a, "", coinsPill(x), i + 1)).join("")}</ul></div>
    <div class="my-box${sideKeys === "char" ? " my-keys" : ""}"><div class="my-selrow">${selC}${plus(a || o.accounts.find(x => x.id === cur.account) || o.accounts[0])}</div>
      ${a ? `<ul class="my-list">${of(a).map(chr).join("")}${add(`data-new-on="${a.id}"`, "New character")}</ul>` : o.accounts.map(x => `<div class="my-sub"><button type="button" class="my-subname" data-side-acct="${x.id}" data-cut="${esc(accountName(x))}">${esc(accountName(x))}</button>${plus(x)}</div><ul class="my-list">${of(x).map(chr).join("")}</ul>`).join("")}</div>`;
}
/* What shows, settled from what was picked, before anything is drawn (the bar, the address and the top bar's menu all
   read it after): charOn: the picked character (no characters: the account shows); a: the account picked, or none (all
   of them); over: the accounts' table; tabs: the account's tabs (the table alone has none; All: the two tables of every
   character; an account's are its own), and at: the one shown */
function settle(o, cur) {
  const charOn = acctMode === "char" && !User.none(o);
  // (a character shown, come to from all of them (or the accounts' table, which lists them all too): All stays picked,
  // every character listed; else its account is the one picked, whatever was)
  if (charOn) acctId = acctAll() ? ALL : cur.account;
  const a = acctAll() ? null : acctPicked(o, cur);
  if (a) acctId = a.id;  // (the one shown stays the one picked, whatever changes: its place, the picked character)
  const over = acctId === OVER;
  const tabs = ATABS.filter(x => (over ? x[0] === "accts" : a ? x[0] !== "accts" : ["chars", "bdays", "stats"].includes(x[0]))), at = tabs.some(x => x[0] === atab) ? atab : tabs[0][0];
  // (All, a tab picked that it lacks: its Characters, which is then the tab kept)
  if (!over && !charOn && at !== atab) setAtab(at);
  return { charOn, a, over, tabs, at };
}
// the bar and the account beside it, as settled (a character showing: the bar alone)
function drawAccounts(o, cur, { charOn, a, over, tabs, at }) {
  const cs = o.chars.filter(c => !a || c.account === a.id), age = acctAge(cs);
  // (the characters' box scrolls on its own when it is long: where it was, kept over the redraw)
  const sideAt = $("my-side").querySelector(".my-box:last-child")?.scrollTop || 0;
  put($("my-side"), sideHTML(o, a, cur, charOn));
  if (sideAt) { const box = $("my-side").querySelector(".my-box:last-child"); if (box) box.scrollTop = sideAt; }
  sideFit();
  // (a name cut short by the bar's width: whole in a tooltip, at once)
  for (const el of $("my-side").querySelectorAll("[data-cut]")) if (el.scrollWidth > el.clientWidth) el.dataset.tip = el.dataset.cut;
  $("ch-accounts").classList.toggle("ac-is-all", !a);
  $("ch-accounts").hidden = charOn;
  for (const [k, , id] of ATABS) $(id).hidden = charOn || k !== at;
  if (charOn) { $("ac-panels").style.minHeight = ""; return; }
  put($("ac-card"), `<div class="ac-head${over ? " ac-head-over" : ""}"><h2>${a ? esc(accountName(a)) : over ? "Accounts" : "All accounts"}</h2><span class="dim">${[over && `${o.accounts.length} account${o.accounts.length === 1 ? "" : "s"}`, `${cs.length} character${cs.length === 1 ? "" : "s"}`, !over && age && `${age} old`].filter(Boolean).join(" · ")}</span>${a ? hdNote("acct", a.note, "A line about it…") : ""}</div>`);
  $("ac-tabs").hidden = over;
  $("ac-tabs").innerHTML = tabs.map(([k, label]) => `<button type="button" role="tab" data-atab="${k}" aria-selected="${k === at}">${label}</button>`).join("");
  const draw = k => {
    if (k === "accts") $("ac-over").innerHTML = acctOverHTML(o);
    else if (k === "chars") globalThis.ovDraw?.();
    else if (k === "bdays") globalThis.bdDraw?.();
    else if (k === "stats") globalThis.statsDraw?.();
    else if (k === "titles") $("ac-titles").innerHTML = acctTitlesHTML(a);
    else if (k === "goals") $("ac-goals").innerHTML = acctGoalsHTML(a, o);
    else if (k === "hats") $("ac-hats").innerHTML = hatsHTML(a);
    else if (k === "pets") $("ac-pets").innerHTML = petsHTML(a);
    else if (k === "upgrades") $("ac-upgrades").innerHTML = upgradesHTML(a);
    else els.accts.innerHTML = accountsHTML(o, a);
  };
  draw(at);
  fitPanels($("ac-panels"), tabs, at, draw);
}
$("ch-accounts").addEventListener("click", e => {
  const t = e.target.closest("[data-atab]"), p = !e.target.closest("[data-coins]") && e.target.closest("[data-ac-pick]");
  // (a row's cell that is a tab's matter, its hats: the account picked, on that tab)
  const to = e.target.closest("[data-ao-tab]");
  if (p) { acctPick(+p.dataset.acPick); setAcctMode("acct"); if (to) setAtab(to.dataset.aoTab); render(); }
  else if (t || to) { if (!t) acctPick(ALL); setAtab((t || to).dataset.atab || to.dataset.aoTab); render(); }
});
// the page's title: every character, All's Characters tab
$("pt-home").addEventListener("click", e => { if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) return; e.preventDefault();
  acctPick(ALL); setAcctMode("acct"); setAtab("chars");
  if (view === "accounts") render(); else setView("accounts"); });
// the bar: an account picked (or all of them): it shows; a character: it does (picked by the page's own click, below,
// which draws again); a phone's drop-downs likewise
$("my-side").addEventListener("click", e => {
  sideKeys = e.target.closest(".my-box") === $("my-side").querySelector(".my-box:last-child") ? "char" : "acct";
  const ac = e.target.closest("[data-side-acct]");
  if (ac) { acctPick(+ac.dataset.sideAcct); setAcctMode("acct"); return render(); }
  if (e.target.closest("[data-side-char]")) setAcctMode("char");
});
// the arrow keys, once a box of the bar was clicked in (or a first Enter took the accounts' one): up and down walk its lines, the accounts (All first) or the
// characters listed, the page showing each; left and right walk the tabs of what shows. Enter goes from the accounts
// to the characters (the one open, or the first), Escape back to the account, and from the accounts out of the boxes. Page Up and Down, in the
// characters' box with one open: the account above or below, its character in the same place down the list (its last, when it has fewer: the place
// first paged from is kept, and come back to at a longer one; an account with none is passed over). A click anywhere else gives the keys
// back to the page; so do a field being typed in, a menu or a window open, and a phone, where the lists are drop-downs
const sideKeysMark = () => $("my-side").querySelectorAll(".my-box").forEach((b, i) => b.classList.toggle("my-keys", sideKeys === (i ? "char" : "acct")));
// (the click's own path: what was clicked may have been drawn again by now, and be off the page)
// (nor does a tab the keys themselves pressed take them away)
let sideKeysOwn = false;
// (the place paging began at, while the character it last landed on is still the one open)
let sidePlace = null;
document.addEventListener("click", e => { if (!sideKeys) return; if (!sideKeysOwn && !e.composedPath().includes($("my-side"))) sideKeys = null; sideKeysMark(); });
document.addEventListener("keydown", e => {
  // (no box yet: a first Enter, on nothing in particular, takes the accounts' box)
  if (!sideKeys && e.key === "Enter" && !e.metaKey && !e.ctrlKey && !e.altKey && !e.shiftKey && !e.repeat && e.target.closest?.("body") && !e.target.closest("button, a, summary, input, textarea, select, [contenteditable]")
    && !document.querySelector("dialog[open]") && $("my-side").querySelector(".my-list")?.offsetParent) { e.preventDefault(); sideKeys = "acct"; return sideKeysMark(); }
  if (!sideKeys || !["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Enter", "Escape", "PageUp", "PageDown"].includes(e.key) || e.metaKey || e.ctrlKey || e.altKey || e.shiftKey) return;
  if (e.target.closest?.("input, textarea, select, [contenteditable]") || document.querySelector("dialog[open], .u-prof-menu:not([hidden])")) return;
  const [accts, chars] = [...$("my-side").querySelectorAll(".my-box")].map((b, i) => [...b.querySelectorAll(i ? "[data-side-char]" : ".my-list [data-side-acct]")]);
  if (!accts?.length || !accts[0].offsetParent) return;
  const page = e.key === "PageDown" ? 1 : e.key === "PageUp" ? -1 : 0;
  if (page) { if (sideKeys !== "char" || acctMode !== "char") return;
    const o = User.data(), cur = User.char(o), of = x => o.chars.filter(c => c.account === x.id);
    let i = o.accounts.findIndex(x => x.id === cur.account); if (i < 0) return;
    e.preventDefault();
    if (sidePlace?.id !== cur.id) sidePlace = { at: of(o.accounts[i]).findIndex(c => c.id === cur.id) };
    do i += page; while (o.accounts[i] && !of(o.accounts[i]).length);
    const list = o.accounts[i] && of(o.accounts[i]); if (!list) return;
    const to = list[Math.min(sidePlace.at, list.length - 1)];
    sidePlace.id = to.id; User.pick(to.id); render();
    return $("my-side").querySelector(".my-box.my-keys .my-item.cur")?.scrollIntoView({ block: "nearest" }); }
  const side = e.key === "ArrowLeft" ? -1 : e.key === "ArrowRight" ? 1 : 0;
  if (side) { const tabs = [...([$("ac-tabs"), $("ch-tabs")].find(x => x.offsetParent)?.querySelectorAll('[role="tab"]') || [])], to = tabs[tabs.findIndex(b => b.getAttribute("aria-selected") === "true") + side];
    e.preventDefault(); if (to && tabs.some(b => b.getAttribute("aria-selected") === "true")) { sideKeysOwn = true; try { to.click(); } finally { sideKeysOwn = false; } }
    return; }
  // (Enter on a button of the page that has the focus is the button's own, the bar's lines aside)
  if (e.key === "Enter" && (sideKeys !== "acct" || (e.target.closest?.("button, a, summary") && !e.target.closest("#my-side")))) return;
  // (Escape in the accounts' box: out of the boxes, the keys the page's again)
  if (e.key === "Escape" && sideKeys !== "char") { e.preventDefault(); sideKeys = null; return sideKeysMark(); }
  const list = sideKeys === "char" ? chars : accts, at = list.findIndex(b => b.classList.contains("cur")), step = e.key === "ArrowDown" ? 1 : e.key === "ArrowUp" ? -1 : 0;
  const to = step ? list[at < 0 ? (step > 0 ? 0 : -1) : at + step]
    : e.key === "Enter" ? chars.find(b => b.classList.contains("cur")) || chars.find(b => +b.dataset.pick === User.char()?.id) || chars[0]
    : accts.find(b => b.classList.contains("cur")) || accts[0];
  e.preventDefault();
  if (!to) return;
  to.click();
  $("my-side").querySelector(".my-box.my-keys .my-item.cur")?.scrollIntoView({ block: "nearest" });
});
$("my-side").addEventListener("change", e => {
  if (e.target.id === "my-sel-acct") { acctPick(+e.target.value); setAcctMode("acct"); render(); }
  if (e.target.id === "my-sel-char") { if (e.target.value) { User.pick(+e.target.value); setAcctMode("char"); } else setAcctMode("acct"); render(); }
});
// the account's note: kept once it's left
$("ac-edit").addEventListener("change", e => { if (e.target.id === "ac-note-in") editAcct(a => { const v = e.target.value.trim(); if (v) a.note = v; else delete a.note; }); });
$("ac-edit").addEventListener("input", e => { if (e.target.id === "ac-note-in") $("ac-note-n").textContent = `${e.target.value.length} / ${USER_NOTE_MAX}`; });
// the Edit tab: the account's form, a line a thing: its name (none: its number), its note, its place among the
// accounts, a new character on it, and Delete (off, and saying why, while it has characters, or is the only account)
function accountsHTML(o, a) {
  const n = o.chars.filter(c => c.account === a.id).length, i = o.accounts.indexOf(a), only = o.accounts.length < 2;
  const line = (label, body) => `<div class="ae-line"><span class="ae-k">${label}</span><span class="ae-v">${body}</span></div>`;
  return `<tr class="u-acct" data-account="${a.id}"><td><div class="ae">
    ${line("Name", `<input type="text" maxlength="40" value="${esc(a.name || "")}" placeholder="${esc(accountName(a))}" aria-label="Account name">`)}
    ${line("Note", `<input type="text" id="ac-note-in" maxlength="${USER_NOTE_MAX}" value="${esc(a.note || "")}" placeholder="A line about it: what it's for…" autocomplete="off" aria-label="Note"><span class="dim" id="ac-note-n">${(a.note || "").length} / ${USER_NOTE_MAX}</span>`)}
    ${line("Order", `${moveBtns(!i, i === o.accounts.length - 1)}<span class="dim">${i + 1} of ${o.accounts.length}</span>`)}
    ${line("Characters", `<button type="button" class="u-btn" data-new-on="${a.id}">New character</button><span class="dim">${n ? `It has ${n}` : "None yet"}</span>`)}
    ${line("Delete", `<button type="button" class="u-btn danger" data-delete-account${n || only ? " disabled" : ""}>Delete account</button>${n ? `<span class="dim">Move or delete its ${n === 1 ? "character" : `${n} characters`} first</span>` : only ? '<span class="dim">The only account stays</span>' : ""}`)}
  </div></td></tr>`;
}
/* ---------- the About tab ---------- */
// what characters give, in short, and a form to add one
function aboutHTML() {
  const o = User.data(), cur = User.char(o);
  return `<div class="ch-about-text">
    <p>Adding your characters lets you:</p>
    <ul>
      <li><b>Track progress</b>
        <ul>
          <li>toward <a href="gwamm">GWAMM</a>: titles maxed, and what each one still needs</li>
          <li>elites, missions and dungeons in NM and HM, vanquishes</li>
          <li>heroes, storage, builds</li>
        </ul></li>
      <li><b>Pick goals, and get pointed to them</b>
        <ul>
          <li>on the <a href="./">front page</a> and <a href="rotations">Rotations</a>: the dailies, Zaishen quests and bonus weeks worth doing, per character</li>
          <li>on skill, boss, mission and area pages: who still needs it</li>
        </ul></li>
      <li><b>Keep what an account shares</b>
        <ul>
          <li>account titles, upgrades, Reforged Coins</li>
          <li>festival hats, with how to get the missing ones when a festival comes</li>
          <li>the pets unlocked in the Zaishen Menagerie, with where to charm the missing ones</li>
        </ul></li>
      <li><b>Know when to ask /age</b>: each character's <a href="characters?tab=bdays">birthday</a>, narrowed with every reading</li>
      <li><b>See it side by side</b>: <a href="characters">every character</a> and every account in one table</li>
      <li><b>Switch characters</b> from any page, in the top bar</li>
    </ul>
    <p>Kept in this browser only (<a href="backup">Backup</a> moves it).</p>
  </div>
  ${addFormHTML(o, cur.account)}`;
}
// a new character's basics, to fill in and save: its name, its account (with more than one), its profession, where it
// was made, its profession (those of that campaign's), its gender, the game modes it's bound to, a line each. In About, and in a dialog from any + (there with Cancel).
// Unpicked is not set: a pick clicked again is dropped.
const ADD_GENDER = { f: ["\u2640\uFE0E", "Female"], m: ["\u2642\uFE0E", "Male"] };
function addFormHTML(o, account, dlg = false) {
  const grp = (label, cls, inner) => `<div class="ch-add-f" role="group" aria-label="${label}"><div class="ch-add-pick ${cls}">${inner}</div></div>`;
  return `<form class="ch-add${dlg ? "" : " ch-about-try"}" autocomplete="off">
    ${dlg ? '<b id="ask-t">Add a character</b>' : '<h3 class="r-h">Add a character</h3>'}
    <div class="ch-add-row">
      <label class="ch-add-f"><input type="text" name="name" maxlength="40" required placeholder="Name" aria-label="Name"></label>
      ${o.accounts.length > 1 ? `<label class="ch-add-f"><select name="account" aria-label="Account">${o.accounts.map(a => `<option value="${a.id}"${a.id === account ? " selected" : ""}>${esc(accountName(a))}</option>`).join("")}</select></label>` : ""}
    </div>
    <div class="ch-add-row">
      ${grp("Made in", "", [1, 2, 3].map(v => `<label><input type="radio" name="camp" value="${v}">${CAMPAIGNS[v]}</label>`).join(""))}
    </div>
    <div class="ch-add-row">
      ${grp("Profession", "ch-add-ico", [...Array(11).keys()].slice(1).map(p => `<label title="${PROFS[p]}${PROF_CAMPAIGN[p] ? ` (${CAMPAIGNS[PROF_CAMPAIGN[p]]} only)` : ""}"><input type="radio" name="prof" value="${p}"><img src="${profImg(p)}" alt="${PROFS[p]}"></label>`).join(""))}
    </div>
    <div class="ch-add-row">
      ${grp("Gender", "ch-add-sym", Object.entries(ADD_GENDER).map(([v, [sym, name]]) => `<label title="${name}"><input type="radio" name="gender" value="${v}" aria-label="${name}">${sym}</label>`).join(""))}
      ${grp("Bound to", "ch-add-ico ch-add-modes", ["melandru", "dhuum"].map(m => `<label title="${esc(USER_MODES[m])}"><input type="checkbox" name="mode" value="${m}"><img src="img/modes/${m}.png" alt="${esc(USER_MODES[m])}"></label>`).join(""))}
    </div>
    <div class="ask-btns">${dlg ? '<button type="button" class="u-btn" data-add-cancel>Cancel</button>' : ""}<button type="submit" class="u-btn" disabled>Save</button></div>
  </form>`;
}
// (a profession of one campaign only, Assassin to Dervish: off while another campaign is picked, and dropped when one
// is; picked with no campaign yet, its campaign is)
function addSync(f, from) {
  const camp = () => +f.elements.camp.value, fixed = PROF_CAMPAIGN[+f.elements.prof.value];
  if (from === "prof" && fixed && !camp()) for (const r of f.elements.camp) { r.checked = +r.value === fixed; if (r.checked) r.dataset.on = "1"; else delete r.dataset.on; }
  for (const r of f.elements.prof) { const off = !!camp() && !!PROF_CAMPAIGN[+r.value] && PROF_CAMPAIGN[+r.value] !== camp();
    r.disabled = off; if (off && r.checked) { r.checked = false; delete r.dataset.on; } }
}
// (Save: only with a name typed)
document.addEventListener("input", e => { const f = e.target.form; if (e.target.name === "name" && f?.classList.contains("ch-add")) f.querySelector("[type=submit]").disabled = !e.target.value.trim(); });
// (a radio clicked while picked: dropped, back to not set)
document.addEventListener("click", e => { const r = e.target; if (r.type !== "radio" || !r.closest?.(".ch-add")) return;
  if (r.dataset.on) { r.checked = false; delete r.dataset.on; }
  else { for (const x of r.form.elements[r.name]) delete x.dataset.on; r.dataset.on = "1"; }
  if (r.name === "prof" || r.name === "camp") addSync(r.form, r.name); });
document.addEventListener("submit", e => { const f = e.target; if (!f.classList?.contains("ch-add")) return; e.preventDefault();
  if (User.broken()) return askBroken();
  const name = f.elements.name.value.trim(); if (!name) return;
  const o = User.data(), account = f.elements.account ? +f.elements.account.value : (o.accounts.length === 1 ? o.accounts[0].id : User.char(o).account);
  const c = newUserChar(Math.max(0, ...o.chars.map(x => x.id)) + 1, account);
  c.name = name;
  if (+f.elements.prof.value) c.profession = +f.elements.prof.value;
  if (+f.elements.camp.value && !fixedCampaign(c)) c.campaign = +f.elements.camp.value;
  if (f.elements.gender.value) c.gender = f.elements.gender.value;
  const modes = [...f.elements.mode].filter(x => x.checked).map(x => x.value); if (modes.length) c.modes = modes;
  if (o.chars.filter(x => x.inMenu).length < 3) c.inMenu = true;  // (in the top bar's menu by default, while under three are)
  o.chars.push(c);
  if (!User.save(o)) return;  // (read-only)
  f.closest("dialog")?.close();
  User.pick(c.id); acctPick(account); setAcctMode("char"); if (view === "accounts") render(); else setView("accounts");
});
// the form in a dialog (any +): on the account given, or the shown character's
function addDialog(account) {
  if (document.querySelector("dialog.ch-add-dlg")) return;
  const o = User.data(), back = document.activeElement, d = document.createElement("dialog");
  d.className = "ask ch-add-dlg"; d.setAttribute("aria-labelledby", "ask-t");
  d.innerHTML = addFormHTML(o, account ?? User.char(o).account, true);
  document.body.append(d);
  // (Cancel, or a click outside it: the backdrop, which is the dialog's own)
  d.addEventListener("click", e => { const r = d.getBoundingClientRect();
    if (e.target.closest("[data-add-cancel]") || (e.target === d && (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom))) d.close(); });
  d.addEventListener("close", () => { d.remove(); back?.focus?.(); });
  d.showModal(); d.querySelector("input[name=name]").focus();
}
function render() {
  const broken = User.broken(), o = User.data(), cur = User.char(o);
  $("u-broken").hidden = !broken;
  $("ch-about").hidden = view !== "about";
  $("my-page").hidden = broken || view !== "accounts";
  // (a character picked in the bar: it shows beside it; else its account, or all of them)
  const shown = view === "accounts" && !broken, to = shown && settle(o, cur), solo = shown && to.charOn;
  if (shown) drawAccounts(o, cur, to);
  // (the tab's title: the place: the character, the account, the table)
  document.title = [view === "about" ? "About" : !shown ? "" : solo ? cur.name : to.a ? accountName(to.a) : to.over ? "Accounts" : to.at === "bdays" ? "Birthdays" : to.at === "stats" ? "Stats" : "", "GW Characters"].filter(Boolean).join(" · ");
  $("ch-view").hidden = broken || !solo;
  // (the top bar's Characters menu: the entry for what shows marked: the accounts' table, a list of all, an account; for a character, its account)
  globalThis.headerWhere?.(broken || view !== "accounts" ? null : acctId === OVER ? "over" : acctId === ALL ? (["chars", "bdays"].includes(atab) ? `all-${atab}` : null) : `acct-${acctId}`);
  if (!broken) writeAddress(o);
  // (the title's link: to About, and from it back)
  $("pt-about").innerHTML = view === "about" ? '<a href="characters?view=accounts">← Back to your data</a>' : '<a href="characters?view=about">About</a>';
  if (view === "about") $("ch-about").innerHTML = aboutHTML();
  else if (solo) {
    put($("ch-card"), cardHTML(o, cur));
    put($("ch-ex"), cardHintHTML(o, cur));
    drawTabs(o, cur);
    fitTabs(o, cur);
  }
}
// a view picked by code (a character added): shown, and the address says so
const setView = v => { view = v; globalThis.headerView?.(v); render(); scrollTo(0, 0); };
// a character's name in the lists here: shown at once, beside the list it was in (All's, or its account's), with no
// reload. Taken on the way down, before the site's own click for such a link (common.js: it picks the character, and
// the list is drawn again under the click)
document.addEventListener("click", e => {
  const go = !(e.metaKey || e.ctrlKey || e.shiftKey || e.button) && e.target.closest("#ch-accounts a.n[data-go]");
  if (go) { e.preventDefault(); e.stopPropagation(); User.pick(+go.dataset.go); setAcctMode("char"); render(); scrollTo(0, 0); }
}, true);
// picking a character (its name at the left, or the menu), a tab, an account folded
document.addEventListener("click", e => {
  const tb = e.target.closest("[data-tab]");
  if (tb) { setTab(tb.dataset.tab); drawTabs(); writeAddress(User.data());
    // (the card's hint: the Edit tab open, and the name box focused and selected, already there or not)
    if (tb.dataset.focusName != null) { const i = $("ch-edit").querySelector("tr[data-id] input[type=text]"); i?.focus(); i?.select(); }
    return; }
  const p = e.target.closest("[data-pick]");
  if (p) { User.pick(+p.dataset.pick); return render(); }
  // (a +: a new character, its basics asked in a dialog, on that account or, by All, the shown one's)
  const np = e.target.closest("[data-new-on]");
  if (np) { addDialog(np.dataset.newOn ? +np.dataset.newOn : undefined);
    return;
  }
});
// coins taken: counted again from now, once "Got them" is held for a moment (a fill shows the wait; let go early, or
// move off, and nothing happens; the keyboard holds Enter or Space the same way)
let coinsHold = null;
const coinsHoldEnd = () => { if (!coinsHold) return; clearTimeout(coinsHold.timer); coinsHold.btn.classList.remove("holding"); coinsHold = null; };
const coinsHoldStart = btn => {
  if (coinsHold || btn.dataset.coinsNone != null) return;
  if (User.broken()) return askBroken();
  if (readOnlyBlocks()) return;
  btn.classList.add("holding");
  coinsHold = { btn, timer: setTimeout(() => { coinsHoldEnd();
    const o = User.data(), a = o.accounts.find(x => x.id === +btn.dataset.coins);
    if (a) { a.reforgedCoinClock = coinDate(); User.save(o); }
    render(); }, 800) };
};
document.addEventListener("pointerdown", e => { const btn = e.target.closest?.("[data-coins]"); if (btn && e.button === 0) { e.preventDefault(); coinsHoldStart(btn); } });
for (const ev of ["pointerup", "pointercancel"]) document.addEventListener(ev, coinsHoldEnd);
document.addEventListener("pointerout", e => { if (coinsHold && !coinsHold.btn.contains(e.relatedTarget)) coinsHoldEnd(); });
document.addEventListener("keydown", e => { const btn = e.target.closest?.("[data-coins]"); if (btn && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); if (!e.repeat) coinsHoldStart(btn); } });
document.addEventListener("keyup", e => { if (coinsHold && (e.key === "Enter" || e.key === " ")) coinsHoldEnd(); });
/* ---------- characters ---------- */
const rowChar = (o, el) => o.chars.find(c => c.id === +el.closest("tr").dataset.id);
const rowAccount = (o, el) => o.accounts.find(a => a.id === +el.closest("tr").dataset.account);
// the Edit list's handlers, and the Edit tab's (its one row)
const onEdit = (type, f) => { els.accts.addEventListener(type, f); $("ch-edit").addEventListener(type, f); };
onEdit("change", e => {
  if (!e.target.closest("tr") || ["edit-campaign", "edit-inmenu", "ac-note-in"].includes(e.target.id)) return;  // (not a row's name: the Edit tab's campaign, an account's note)
  const o = User.data();
  // an account's new name (none: its number)
  if (e.target.closest(".u-acct")) {
    const a = rowAccount(o, e.target), n = e.target.value.trim();
    if (n) a.name = n; else delete a.name;
    User.save(o); return render();
  }
  const c = rowChar(o, e.target);
  // a new name, once it's left
  const n = e.target.value.trim();
  if (!n || n === c.name) { e.target.value = c.name; return; }
  c.name = n;
  User.save(o); render();
});
onEdit("keydown", e => {
  if (e.target.type !== "text") return;
  if (e.key === "Enter") e.target.blur();
  // Escape: the name as it was
  if (e.key === "Escape") { const o = User.data(); e.target.value = e.target.id === "ac-note-in" ? rowAccount(o, e.target).note || "" : e.target.closest(".u-acct") ? rowAccount(o, e.target).name || "" : rowChar(o, e.target).name; e.target.blur(); }
});
onEdit("click", async e => {
  // the profession picker: open it, or pick one
  const open = e.target.closest("[data-prof-open]");
  if (open) { const m = open.nextElementSibling, was = m.hidden; closeProfs(); m.hidden = !was; return; }
  const pick = e.target.closest("[data-prof]");
  if (pick) {
    const o = User.data(), c = rowChar(o, pick), p = +pick.dataset.prof;
    if (p) c.profession = p; else delete c.profession;
    User.save(o); return render();
  }
  const mv = e.target.closest("[data-move]");
  if (mv) {
    const o = User.data(), d = +mv.dataset.move, tr = mv.closest("tr");
    if (tr.dataset.account) {  // an account among the accounts
      const i = o.accounts.findIndex(a => a.id === +tr.dataset.account), j = i + d;
      if (j < 0 || j >= o.accounts.length) return;
      [o.accounts[i], o.accounts[j]] = [o.accounts[j], o.accounts[i]];
    } else {  // a character among its account's: swap with the next one of the same account in the saved order, or,
      // past the first or the last, round to the other end
      const c = rowChar(o, mv), i = o.chars.indexOf(c);
      const near = x => x.account === c.account, sib = o.chars.filter(near);
      if (sib.length < 2) return;
      let j = i + d;
      while (j >= 0 && j < o.chars.length && !near(o.chars[j])) j += d;
      if (j >= 0 && j < o.chars.length) [o.chars[i], o.chars[j]] = [o.chars[j], o.chars[i]];
      else { o.chars.splice(i, 1); const end = o.chars.indexOf(d < 0 ? sib.at(-1) : sib[0]); o.chars.splice(d < 0 ? end + 1 : end, 0, c); }
    }
    User.save(o); return render();
  }
  // an account with the bell (its coins counted, never taken yet) or without
  const bell = e.target.closest("[data-bell]");
  if (bell) {
    const o = User.data(), a = rowAccount(o, bell);
    if (a.reforgedCoinClock === undefined) a.reforgedCoinClock = 0; else delete a.reforgedCoinClock;
    User.save(o); return render();
  }
  const g = e.target.closest("[data-gender]");
  if (g) {
    const o = User.data(), c = rowChar(o, g), next = { "": "m", m: "f", f: "" }[c.gender || ""];
    if (next) c.gender = next; else delete c.gender;
    User.save(o); return render();
  }
  const mode = e.target.closest("[data-mode]");
  if (mode) {
    const o = User.data(), c = rowChar(o, mode), m = mode.dataset.mode, set = new Set(c.modes || []);
    if (set.has(m)) set.delete(m); else set.add(m);
    if (set.size) c.modes = [...set]; else delete c.modes;
    // (into pre-Searing or out of it: the goals it can no longer have dropped, the usual ones of where it now is added)
    if (m === "presearing") { const can = goalsFor(c).map(x => x.id); c.goals = can.filter(id => (c.goals || []).includes(id) || goalDefault(c).includes(id)); }
    User.save(o); return render();
  }
  if (e.target.closest("[data-delete-account]")) {
    const a0 = rowAccount(User.data(), e.target);
    if (!a0 || User.data().accounts.length < 2 || User.data().chars.some(c => c.account === a0.id) || !await ask({ title: `Delete the account "${accountName(a0)}"?`, body: "And its account titles. This can't be undone.", ok: "Delete", danger: true, focus: "cancel" })) return;
    const o = User.data();  // (read again after the dialog)
    if (o.chars.some(c => c.account === a0.id)) return render();
    o.accounts = o.accounts.filter(x => x.id !== a0.id);
    User.save(o); return render();
  }
  if (!e.target.closest("[data-delete]")) return;
  const c0 = rowChar(User.data(), e.target);
  if (!c0 || !await ask({ title: `Delete "${c0.name}"?`, body: `And all its progress (${charCounts(c0)}). This can't be undone.`, html: User.stored() == null ? "" : '<p class="ask-body"><button type="button" class="link" data-user-download>Download all your data first</button></p>', ok: "Hold to delete", hold: 2000, danger: true, focus: "cancel" })) return;
  removeChar(c0.id);
});
// a character deleted (asked first, with a held button, on its Edit tab): the last one too, its account staying
function removeChar(id) {
  const o = User.data(), c = o.chars.find(x => x.id === id);
  if (!c) return render();
  const shown = User.char(o) === c;
  o.chars = o.chars.filter(x => x !== c);
  if (!User.save(o)) return render();
  if (shown && o.chars.length) User.pick(o.chars[0].id);
  render();
}
// a new account, with no characters yet (the button under the accounts' table)
$("ch-accounts").addEventListener("click", e => {
  if (!e.target.closest("[data-new-account]")) return;
  const o = User.data(), id = Math.max(...o.accounts.map(a => a.id)) + 1;
  o.accounts.push({ id });  // (with Eye of the North, as any account with no "has" yet: common.js)
  if (!User.save(o)) return;  // (read-only)
  // (picked, on its Edit tab, its name to type)
  acctPick(id);
  setAcctMode("acct"); atab = "edit";
  render();
  els.accts.querySelector(`tr[data-account="${id}"] input[type=text]`)?.focus();
});

// the left bar ends at the window's foot, wherever the page is scrolled (its top under the title at first, then stuck
// at the window's top), so its characters' box scrolls only for what the window can't hold
const sideFit = () => { const s = $("my-side"); if (s.offsetParent) s.style.setProperty("--my-top", `${Math.max(12, Math.round(s.getBoundingClientRect().top))}px`); };
addEventListener("scroll", sideFit, { passive: true }); addEventListener("resize", sideFit);
// changed in another tab (all of it taken off there, Backup's reset: About again, as for nothing saved)
addEventListener("userchange", render);
render();
// (characters?new, the top bar's "+ Add character": the new character's dialog, at once)
if (askedNew && !User.broken()) addDialog();

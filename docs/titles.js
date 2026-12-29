"use strict";

/* Characters' titles (beside its list, characters.js): every title of the character picked and its account. A
   title's own page is on the front page (title.js). */

/* ---------- my titles ---------- */
// every title, for the character picked and its account: the ones worked out from its ticks (or from
// other titles) shown as they stand, the others ticked when maxed (kept as the max rank: a title not reached isn't kept)
// the Protectors and Guardians named like the set's other titles (Tyrian Skill Hunter: Tyrian Protector), on this tab only
const MY_NAME = { 13: "Tyrian Protector", 14: "Canthan Protector", 19: "Elonian Protector", 35: "Tyrian Guardian", 36: "Canthan Guardian", 37: "Elonian Guardian" };
const nameOf = t => MY_NAME[t.id] || t.own_name || t.name;
// the order: the max titles' title first, Legendary Defender of Ascalon (all a pre-Searing character has), then the other
// character titles, Master of the North (the long one) last, then account titles (PvE, then PvP). The campaign sets go
// by title (the Skill Hunters, Protectors, Guardians, Vanquishers, Cartographers, each Tyria, Cantha, Elona, Legendary);
// or, by the toggle in Tyrian Skill Hunter's row, by campaign, Tyria's then Cantha's then Elona's, each set in that
// order, then the Legendary ones.
const SETS = [[24, 26, 28, 32], [13, 14, 19], [35, 36, 37, 31], [25, 27, 29, 33], [1, 2, 18, 30]];  // a title: T, C, E, Legendary
const GROUP = "titles.group";
const byTitle = () => { try { return localStorage.getItem(GROUP) !== "campaign"; } catch { return true; } };
const setsOrder = () => {
  if (byTitle()) return SETS.flat();
  const out = [];
  for (let i = 0; i < 4; i++) for (const set of SETS) if (set[i] !== undefined) out.push(set[i]);
  return out;
};
// the tab's groups, in order, [key, heading, title ids]: Kind of a Big Deal, Legendary Defender of Ascalon and Survivor
// first, in no group; the consumable titles; the reputation ones; the campaign sets; Master of the North, alone; the
// account's, PvE then PvP. A group with a key folds; the folded ones (their keys) are the site's, kept in this browser
const myGroups = acct => [[null, "", [10, 21, 9]], ["consumable", "Consumable titles", [7, 34, 43]], ["reputation", "Reputation titles", [17, 20, 38, 39, 40, 41]],
  ["campaign", "Campaign titles", setsOrder()], [null, "", [42]],
  ["account", `Account titles: ${acct}, shared by its characters`, [45, 46, 15, 16, 5, 6, 44]], ["pvp", "Account titles, PvP", [0, 3, 4, 22, 23, 47]]];
const FOLDS = "titles.folded";
const titleFolds = () => { try { const v = JSON.parse(localStorage.getItem(FOLDS)); return Array.isArray(v) ? v : []; } catch { return []; } };
const myOrder = () => [10, 21, 7, 34, 43, 9, 17, 20, 38, 39, 40, 41, ...setsOrder(), 42, 45, 46, 15, 16, 5, 6, 44, 0, 3, 4, 22, 23, 47];
// a title links to its page (Luxon to Kurzick / Luxon's), where it has one
// the titles set rank by rank (▼ rank ▲), not just ticked maxed
const STEPPED = new Set([45, 46, 15, 16, 5, 6, 44, 17, 20, 38, 39, 40, 41, 1, 2, 18, 7, 34, 43, 9, 0, 3, 4, 22, 23, 47]);  // (the last six: the PvP titles)
// a count worked out from the ticks links to the list of what it still needs: the elites not yet captured (Skill
// Hunter), the story missions not yet done in NM (Protector) or HM (Guardian), the areas not yet vanquished (Vanquisher)
const LEFT_LIST = { 24: "skills?c=1c&cap=1", 26: "skills?c=2c&cap=1", 28: "skills?c=3c&cap=1",
  13: "missions?c=1&ty=story&d=1", 14: "missions?c=2&ty=story&d=1", 19: "missions?c=3&ty=story&d=1",
  35: "missions?c=1&ty=story&d=2", 36: "missions?c=2&ty=story&d=2", 37: "missions?c=3&ty=story&d=2",
  25: "areas?c=1&v=n", 27: "areas?c=2&v=n", 29: "areas?c=3&v=n",
  // the Legendary ones: the three campaigns' lists together (Guardian's: missing in NM or HM)
  32: "skills?cap=1", 31: "missions?c=1,2,3&ty=story&d=a", 33: "areas?c=1,2,3&v=n" };
// a Cartographer's, a consumable title's or Survivor's row says what its rank stands for: the rank's threshold (60%+ explored,
// 1,000+ drunk points, 140,600+ XP; under the first rank's below rank 1)
const STEPS_SAID = new Set([1, 2, 18, 7, 34, 43, 9]);
const stepHow = (t, r) => {
  // ("% explored": 90%+ explored; "Drunk points": 1,000+ drunk points)
  const pct = t.points_name.startsWith("%"), unit = pct ? t.points_name.slice(1) : ` ${t.points_name.replace(/^[A-Z](?![A-Z])/, m => m.toLowerCase())}`;
  const at = (i, more) => `${t.ranks[i].points.toLocaleString("en")}${pct ? "%" : ""}${more ? "+" : ""}${unit}`;
  return r ? at(r - 1, r < titleMax(t)) : `under ${at(0)}`;
};
// a title's guide, said in its row
const GUIDE_ROW = { 9: ["gom", "GoM AFK guide"], 6: ["zos", "Luxon AFK guide"] };

// what the account's Treasure Hunter, Lucky and Wisdom ranks give, for a level 20 character, in the wiki's terms, said in
// their rows (the account's Titles tab, characters.js): the lockpick retention bonus, added to a chest's base rate (10%, half the level, + 3% a Treasure Hunter rank
// + 2% a Lucky rank), and the chance of retaining the item when salvaging an upgrade (50% + 3% a Treasure Hunter and
// Wisdom rank, at most 92%)
function luckHow(id, a) {
  const r = x => a.titles?.[x] || 0, th = r(45), lucky = r(15), wis = r(46);
  const pick = `lockpicks kept +${Math.min(100, 10 + 3 * th + 2 * lucky)}%`, keep = `upgrades kept ${Math.min(92, 50 + 3 * (th + wis))}% when salvaging`;
  return id === 45 ? `${pick}, ${keep}` : id === 15 ? pick : id === 46 ? keep : "";
}
// Master of the North's row: its points from the ticks, and the points the game shows typed in, from which the Eye of
// the North map explored is worked out (mytitles.js) and its rank
const MOTN_MAP_MAX = 104;
const motnHow = c => {
  const map = c.eotnMap ?? null, t = motnTicked(c);
  if (map === null) return `${t}/${motnTickMax()} ticks + EotN map 0%: check the game's points`;
  if (map < 0) return `that's ${-map} fewer than your ticks give (${t}): check them`;
  // the map gives at most 104 (100%, and up to 4 more past it): more is missions, dungeons or vanquishes not ticked
  return map > MOTN_MAP_MAX ? `${t}/${motnTickMax()} ticks: ${map - MOTN_MAP_MAX} points more than the map gives, tick your dungeons/missions/vanqs`
    : `${t}/${motnTickMax()} ticks + EotN map ${map}%`;
};
// the game's Master of the North points typed in (or cleared): the map explored is kept, and the titles drawn again
document.addEventListener("change", e => {
  if (e.target.id !== "motn-points") return;
  const c = User.char(), v = e.target.value, map = v === "" || isNaN(+v) ? null : Math.round(+v) - motnTicked(c);
  if (lockedOut()) { e.target.value = motnTicked(c) + Math.max(0, c.eotnMap ?? 0); return; }
  // (kept at most 1034, every Master of the North point there is, as the progress check wants)
  User.setEotnMap(map === null || map < 0 ? undefined : Math.min(map, 1034));
  refresh();
  if (map !== null && map < 0) $("motn-how").textContent = motnHow({ ...User.char(), eotnMap: map });
});
// titles only go up: ▼ and unticking are off until Correction mode (by the first heading) is ticked, for the page's life
// (a correction is a one-off: nothing kept, off again on the next load)
let fixing = false;
const FIX_TIP = "Titles only go up in the game. To lower a rank or untick a title, tick Correction mode, by the Character titles heading";
function mineHTML() {
  const o = User.data(), c = User.char(o), pre = (c.modes || []).includes("presearing"), mel = isMelandru(c);
  // (its own titles only: the account's are on the account's Titles tab, a line here saying how many are maxed)
  const list = myOrder().map(id => TITLES[id]).filter(t => t && t.scope !== "account" && (!pre || PRE_TITLES.has(t.id)));
  const fix = `<label class="my-fix" title="Titles only go up in the game. Ticked, a slip can be fixed: ▼ and unticking, on every title of this tab, until the page is left"><input type="checkbox" id="my-fix"${fixing ? " checked" : ""}> Correction mode</label>`;
  // (the goals it has yet to reach: their titles not maxed are named in the still-needed colour, the goals on hover;
  // Kind of a Big Deal too, while those titles would raise its rank)
  const left = typeof goalsLeft === "function" ? goalsLeft(c, o) : [], after = left.length ? titlesAfterGoals(c, o) : 0;
  const row = t => {
    const r = titleRankOf(t, c, o), max = titleMax(t), d = DERIVED_TITLES.get(t.id)?.(c, o), big = t.id === 10;
    const goals = r < max ? left.filter(g => (g.titles || []).includes(t.id)).map(g => g.name) : [], up = big && left.length ? Math.min(max, Math.floor(after / 5)) : 0;
    const wanted = goals.length ? `For your goal${goals.length > 1 ? "s" : ""}: ${goals.join(", ")}`
      : up > r ? `Your goals would take it to rank ${up}${t.rank_names?.[up - 1] ? `, ${t.rank_names[up - 1]}` : ""}: ${titlesMaxed(c, o)} titles maxed now, ${after - titlesMaxed(c, o)} more from your goals` : "";
    // Legendary Defender of Ascalon, for a character made in Factions or Nightfall: not to be had (N/A, no tick)
    const na = t.id === 21 && typeof madeIn === "function" && madeIn(c) > 1;
    // (the rank's name, where the game gives ranks names, on hover)
    const rn = r && t.rank_names?.[r - 1], tip = rn ? ` tabindex="0" data-tip="${esc(rn)}"` : "";
    // (and a post-Searing one without it: N/A too, the title being earned in pre-Searing only)
    const gone = t.id === 21 && !na && !pre && r < max;
    // (an Eye of the North title, the account without it: N/A, dimmed, nothing to set)
    const off = !r && EOTN_TITLES.includes(t.id) && eotnLocked(c);
    const status = off ? `<span class="dim" tabindex="0" data-tip="${EOTN_NEED}">N/A</span>` : na || gone ? `<span class="dim" tabindex="0" data-tip="${na ? "Only a character made in Prophecies can be a Legendary Defender of Ascalon" : "Earned in pre-Searing only, and this character has left it. If it has the title, set its mode to pre-Searing on its Edit tab, tick it, and set the mode back"}">N/A</span>` : r >= max ? `<b class="my-max"${tip}>Max</b>` : r ? `<span${tip}>Rank ${r} of ${max}</span>` : `<span class="dim">—</span>`;
    // (more than needed, as a campaign's Skill Hunter counting the Core elites, said as x / x)
    const count = d && `${d[0]} / ${Math.max(d[0], d[1])} ${d[2]}`;
    // (the count a link to the list of what's left while that holds something, even past the title's max: a campaign's
    // Skill Hunter needs fewer elites than there are; the guide said while the title isn't maxed)
    const how = off ? "needs Eye of the North" : d ? (LEFT_LIST[t.id] && (d[3] ?? d[1] - d[0]) > 0 ? `<a href="${LEFT_LIST[t.id]}">${count}</a>` : count) : big ? `${titlesMaxed(c, o)} titles maxed${melMaxedNote(c, o) ? ` <span class="my-ast" tabindex="0" data-tip="${esc(melMaxedNote(c, o))}">*</span>` : ""}` : t.id === 42 ? motnHow(c) : STEPS_SAID.has(t.id) ? stepHow(t, r) : GUIDE_ROW[t.id] && !pre && r < max ? `<a href="guides?${GUIDE_ROW[t.id][0]}">${GUIDE_ROW[t.id][1]}</a>` : "";
    const input = off ? "" : t.id === 42 ? `<input type="number" class="calc-in my-pts" id="motn-points" min="0" placeholder="Points" aria-label="Master of the North points the game shows" value="${motnTicked(c) + Math.max(0, c.eotnMap ?? 0)}">`
      : d || big || na ? ""
      // (Legendary Defender of Ascalon: ticked, or unticked, on a pre-Searing character only)
      : gone ? ""
      : t.id === 21 && !pre ? `<label class="my-tick" tabindex="0" data-tip="Changed on a pre-Searing character only: set its mode to pre-Searing on its Edit tab, untick it, and set the mode back"><input type="checkbox" checked disabled> Maxed</label>`
      : STEPPED.has(t.id) ? `<span class="my-step"${fixing ? "" : ` tabindex="0" data-tip="${FIX_TIP}"`}><button type="button" data-step="-1" data-title="${t.id}" aria-label="Rank down"${fixing && r ? "" : ' class="my-gone" disabled'}>▼</button>`
        + `<span class="my-num">${r}</span><button type="button" data-step="1" data-title="${t.id}" aria-label="Rank up"${r < max ? "" : ' class="my-gone" disabled'}>▲</button></span>`
      : r >= max && !fixing ? `<label class="my-tick" tabindex="0" data-tip="${FIX_TIP}"><input type="checkbox" checked disabled> Maxed</label>`
      : `<label class="my-tick"><input type="checkbox" data-title="${t.id}"${r >= max ? " checked" : ""}> Maxed</label>`;
    // Luxon shares Kurzick / Luxon's ranks, and its page
    const page = t.id === 6 ? 5 : t.id, href = VIEWS.title.hasPage(page) ? HREF.title(page) : "";
    // (Tyrian Skill Hunter's row, first of the sets either way: at its right, the toggle of how the sets are grouped)
    const group = t.id === 24 && !pre ? `<button type="button" class="link my-group" title="${byTitle() ? "Group the sets by campaign: Tyria's, Cantha's, Elona's, the Legendary" : "Group the sets by title: the Skill Hunters, the Protectors, ..."}">(toggle grouping)</button>` : "";
    const said = href ? `<a href="${esc(href)}">${esc(nameOf(t))}</a>` : esc(nameOf(t));
    const name = wanted && !off ? `<span class="my-goal"${href ? "" : ' tabindex="0"'} data-tip="${esc(wanted)}">${said}</span>` : said;
    return `<tr${off ? ' class="my-off"' : ""}><td class="my-name">${name}</td><td class="my-rank">${status}</td><td class="my-how dim"${t.id === 42 ? ' id="motn-how"' : ""}>${how}</td><td class="my-in">${input || group}</td></tr>`;
  };
  const table = ts => `<table class="my-titles"><tbody>${ts.map(row).join("")}</tbody></table>`;
  // the titles in their groups (MY_GROUPS): one with a name under its heading, which folds it (kept in this browser, the
  // same for every character), with how many of its titles are maxed; one without, always there, no heading
  const shown = new Set(list.map(t => t.id)), folded = titleFolds();
  const block = ([key, label, ids]) => { const ts = ids.map(id => TITLES[id]).filter(t => t && shown.has(t.id));
    if (!ts.length) return "";
    if (!key) return table(ts);
    const open = !folded.includes(key), maxed = ts.filter(t => titleRankOf(t, c, o) >= titleMax(t)).length;
    return `<h3 class="my-h"><button type="button" class="my-fold" data-titles-fold="${key}" aria-expanded="${open}">${esc(label)}</button> <span class="my-fold-n">${maxed} / ${ts.length - (eotnLocked(c) ? ts.filter(t => EOTN_TITLES.includes(t.id) && !titleRankOf(t, c, o)).length : 0)} maxed</span></h3>${open ? table(ts) : ""}`; };
  const acct = o.accounts.find(a => a.id === c.account);
  // the progress boxes (characters.js) first: not for a pre-Searing character
  return `${typeof statsHTML === "function" && !pre ? statsHTML(c) : ""}<section class="t-panel my" style="--c:var(--accent)">
    <h3 class="my-h">Character titles${fix}</h3>${myGroups(accountName(acct)).map(block).join("")}
    ${mel ? `<h3 class="my-h">Account titles</h3><p class="dim my-mel">Not for a Melandru's Accord character: it can't show or use them, and they don't count for Kind of a Big Deal.</p>` : `<p class="my-acct"><b>Account titles:</b> ${accountTitlesMaxed(c, o)} of ${Object.values(TITLES).filter(x => x.id !== 10 && x.scope === "account").length} maxed, kept on <a href="characters?acct=${o.accounts.indexOf(acct) + 1}&tab=titles">${esc(accountName(acct))} →</a></p>`}
  </section>`;
}
const lockedOut = () => User.broken() && (askBroken(), true);
// Correction mode, on or off
document.addEventListener("change", e => {
  if (e.target.id !== "my-fix") return;
  fixing = e.target.checked;
  refresh();
});
// a group folded, or opened
document.addEventListener("click", e => {
  const b = e.target.closest("[data-titles-fold]"); if (!b) return;
  const k = b.dataset.titlesFold, fs = titleFolds(), next = fs.includes(k) ? fs.filter(x => x !== k) : [...fs, k];
  try { localStorage.setItem(FOLDS, JSON.stringify(next)); } catch { /* storage blocked */ }
  draw();
});
// the sets grouped the other way
document.addEventListener("click", e => {
  if (!e.target.closest(".my-group")) return;
  try { localStorage.setItem(GROUP, byTitle() ? "campaign" : "title"); } catch { /* storage blocked */ }
  refresh();
});
// a rank up or down
document.addEventListener("click", e => {
  const b = e.target.closest("button[data-step]");
  if (!b || lockedOut()) return;
  const t = TITLES[b.dataset.title], o = User.data(), r = titleRankOf(t, User.char(o), o) + +b.dataset.step;
  User.setTitle(t.id, t.scope, Math.max(0, Math.min(titleMax(t), r)));
  refresh();
});
// ticking a title maxed (or not)
document.addEventListener("change", e => {
  const box = e.target.closest("input[data-title]");
  if (!box) return;
  const t = TITLES[box.dataset.title];
  if (lockedOut()) { box.checked = !box.checked; return; }
  User.setTitle(t.id, t.scope, box.checked ? titleMax(t) : 0);
  refresh();
});

const draw = () => { $("title").innerHTML = mineHTML(); };
// after a change here: the list above too (characters.js), which draws these again
const refresh = () => (typeof render === "function" ? render() : draw());
draw();
// back on the page after the progress changed elsewhere: it draws again
addEventListener("userchange", draw);

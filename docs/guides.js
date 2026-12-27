"use strict";
(() => {  // (a scope of its own: the page's names stay out of the other scripts' way; not indented)

// the list (data/guides.js); a guide's own content comes from its file when it's opened (loadGuide)
const GUIDES = data("GW_GUIDES").guides;
const MODE_HINT = { Fight: "Fight: attacks what you target and what attacks the party",
  Guard: "Guard: fights only to defend the party", Avoid: "Avoid: stays out of combat" };

// every block of a guide, including those inside boxes
const allBlocks = blocks => blocks.flatMap(x => [x, ...(x.box ? allBlocks(x.box.blocks) : [])]);
// a build given by id is the Builds page's, with its insignia and weapons; repeats of one bar show once, counted
const fromSite = id => {
  const b = BUILDS.get(id);
  return { name: b.name, code: b.code, mode: b.mode, runes: b.runes, insignia: b.gear?.insignias, gear: b.gear?.weapons };
};
function prepareBuilds(g) {
  for (const s of g.sections) for (const x of allBlocks(s.blocks)) if (x.builds) {
  const seen = new Map();
  x.builds = x.builds.map(b => (typeof b === "string" ? fromSite(b) : b)).filter(b => {
    const first = b.code && seen.get(b.code);
    if (first) first.count = (first.count || 1) + 1; else if (b.code) seen.set(b.code, b);
    return !first;
  });
  for (const b of x.builds) {
    // one bar for many professions (codes: a code each, its primary the one it's for): shown once, copied for any
    if (b.codes) { b.code = b.codes[0]; b._codes = b.codes.map(c => { try { return [TemplateCode.decode(c).professions[0], c]; } catch { return null; } }).filter(Boolean); }
    if (b.code) try { b._bar = TemplateCode.decode(b.code); } catch { b._bar = null; }
    b._skills = b._bar ? b._bar.skills : b.skills;
    b._profs = b._codes ? b._bar.professions.slice(1).filter(Boolean) : b._bar ? b._bar.professions.filter(Boolean) : (b.profs || []).map(p => PROFS.indexOf(p));
  }
  }
}
// a guide with its content, from data/guides/<id>.json (once)
const LOADED = new Map();
function loadGuide(g) {
  if (!LOADED.has(g.id)) LOADED.set(g.id, fetch(`data/guides/${g.id}.json`).then(r => r.json()).then(c => {
    Object.assign(g, c);
    prepareBuilds(g);
    return g;
  }));
  return LOADED.get(g.id);
}

/* ---------- builds ---------- */
const profIcons = b => `<span class="bd-pi">${b._profs.map(p => `<img class="bd-prof" src="${profImg(p)}" alt="" title="${PROFS[p]}">`).join("")}</span>`;
const modeHTML = b => (b.role === "You" ? '<span class="bd-mode you">You</span>'
  : b.mode ? `<span class="bd-mode ${b.mode.toLowerCase()}" title="${esc(MODE_HINT[b.mode])}">${esc(b.mode)}</span>` : "");

// one build per row: who, the bar, then its attributes, a note and the code
function buildHTML(b) {
  const attrs = byRank(b._bar?.attributes || [], b.runes).map(a => {
    const name = ATTRIBUTES[a.id] || "", runes = b.runes?.[a.id];
    return `<span>${esc(name)} ${a.rank}${runes ? `+${esc(runes)}` : ""}</span>`;
  }).join("") + (b.insignia ? `<span class="bd-ins">${esc(b.insignia)}</span>` : "") + (b.gear || []).map(g => `<span>${esc(g)}</span>`).join("");
  return `<div class="gd-build" style="--pc:${profVar(b._profs[0])}">
    <div class="gd-who">${profIcons(b)}<b>${esc(b.name)}</b>${b.count ? `<span class="bd-count">×${b.count}</span>` : ""}${modeHTML(b)}</div>
    <div class="bd-obar">${b._skills.map(id => {
      const s = SKILLS[id];
      return s ? `<a href="${HREF.skill(id)}" title="${esc(s.name)}" class="${s.elite ? "elite" : ""}" style="--pc:${profVar(s.profession)}"><img src="img/skills/${id}.jpg" alt="${esc(s.name)}" loading="lazy"></a>`
        : `<i class="bd-noskill" title="${!id ? "Free slot" : "Empty slot"}">${!id ? "" : "?"}</i>`;  // (a code's empty slot is 0)
    }).join("")}</div>
    <div class="gd-info">
      ${attrs ? `<div class="bd-attrs">${attrs}</div>` : ""}
      ${b.note ? `<p class="bd-note">${text(b.note)}</p>` : ""}
      ${b._codes ? `<div class="bd-actions bd-copies">Copy for${b._codes.map(([p, c]) => `<button class="bd-copyp" data-copy="${esc(c)}" title="Copy the ${PROFS[p]}'s code"><img class="bd-prof" src="${profImg(p)}" alt="${PROFS[p]}"></button>`).join("")}</div>`
        : b.code ? `<div class="bd-actions"><a href="${esc(builderHref(b))}">Builder →</a><button class="link" data-copy="${esc(b.code)}">Copy code</button></div>` : ""}
    </div>
  </div>`;
}

/* ---------- a route of numbered steps, and the quests it covers ---------- */
// each step numbered across the legs, and where every quest is taken and turned in
// (a guide may have several route blocks, one per tab or part: their legs are one route, the steps numbered through)
function routeOf(g) {
  const blocks = g.sections.flatMap(s => s.blocks).filter(x => x.route);
  if (!blocks.length) return null;
  const route = blocks.flatMap(x => x.route);
  const at = new Map();  // quest -> { take, done } step numbers
  // (_n: the step's number through the guide, what its tick is kept by; _d: the number shown, starting again in each
  // section, so a tabbed guide counts from 1 on every tab)
  let n = 0;
  for (const sec of g.sections) { let d = 0; for (const x of sec.blocks) if (x.route) for (const leg of x.route) for (const st of leg.steps) st._d = ++d; }
  for (const leg of route) for (const st of leg.steps) {
    st._n = ++n;
    for (const q of st.take || []) (at.get(q) || at.set(q, {}).get(q)).take ??= n;
    for (const q of st.done || []) (at.get(q) || at.set(q, {}).get(q)).done = n;
  }
  return { route, at, steps: n };
}

const STORE = id => `gw-guide-${id}`;
function ticked(id) {
  try { return new Set(JSON.parse(localStorage.getItem(STORE(id)) || "[]")); } catch { return new Set(); }
}

// the faction cap calculator: a checkbox per one-time raise and a rank stepper for the title
const num = n => n.toLocaleString("en-US");
const capKey = id => `gw-cap-${id}`;
function capSaved(id) {
  try { return JSON.parse(localStorage.getItem(capKey(id)) || "{}"); } catch { return {}; }
}
const CHEVRON = d => `<svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="${d}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const rankRaise = (r, rank) => (rank ? r.first + (rank - 1) * r.each : 0);
function capCalcHTML(c, g) {
  const saved = capSaved(g.id), on = new Set(saved.rows || []);
  // the control sits in its own column, so every checkbox lines up with the rank's number
  const rows = c.rows.map((r, i) => (r.rank
    ? `<tr><td class="gd-ctl"><span class="gd-rank" data-max="${r.max}"><button type="button" data-cap-step="-1" aria-label="Lower rank">${CHEVRON("M3 6l5 5 5-5")}</button><b data-cap-rank>${saved.rank || 0}</b><button type="button" data-cap-step="1" aria-label="Higher rank">${CHEVRON("M3 10l5-5 5 5")}</button></span></td>
        <td>${text(r.rank)} rank <span class="dim">(${num(r.first / 1000)}k for the first, ${num(r.each / 1000)}k for each after)</span></td><td data-cap-rankval></td></tr>`
    : `<tr><td class="gd-ctl"><input type="checkbox" id="cap-${i}" data-cap-row="${i}"${on.has(i) ? " checked" : ""}></td>
        <td><label for="cap-${i}">${text(r[0])}</label></td><td>${num(r[1])}</td></tr>`)).join("");
  return `<div class="gd-table gd-cap" data-cap="${esc(JSON.stringify(c))}"><table>
    <thead><tr><th></th><th>Raise the cap by</th><th>Faction</th></tr></thead>
    <tbody><tr><td class="gd-ctl"></td><td>Everyone starts with</td><td>${num(c.base)}</td></tr>${rows}</tbody>
    <tfoot><tr><td class="gd-ctl"></td><td>Your cap <span class="dim" data-cap-time></span></td><td data-cap-total></td></tr></tfoot></table></div>`;
}
function capUpdate(el) {
  const c = JSON.parse(el.dataset.cap);
  const rank = +(el.querySelector("[data-cap-rank]")?.textContent || 0), rr = c.rows.find(r => r.rank);
  const rows = [...el.querySelectorAll("[data-cap-row]")].filter(b => b.checked).map(b => +b.dataset.capRow);
  const cap = c.base + rows.reduce((t, i) => t + c.rows[i][1], 0) + (rr ? rankRaise(rr, rank) : 0);
  const mins = Math.round(cap / c.rate * 60);
  if (rr) el.querySelector("[data-cap-rankval]").textContent = num(rankRaise(rr, rank));
  el.querySelector("[data-cap-total]").textContent = num(cap);
  el.querySelector("[data-cap-time]").textContent =
    `– will max in ${Math.floor(mins / 60)}:${String(mins % 60).padStart(2, "0")}`;
  return { rows, rank };
}

/* ---------- the health calculator (hpCalc) ----------
   {base: a level 20's health, sup: a superior rune's cost, survivor: {head, chest, hands, legs, feet}: Survivor insignia's
   health by piece, focus: a −health focus's cut, cesta: a −health cesta's, dervChest: a Dervish chest piece's inherent
   health, morale: health from the +2% morale of the Torment rift, lbMax: the top Lightbringer rank, minHealth: the least
   health to wear, 2 damage a packet being safer than less}
   Under Protective Bond a Titan's hit does floor(health / 20) minus the LB rank; the farm wants exactly 1. The picked
   character gives its Lightbringer rank (set here too, saved to it) and whether it's a Dervish; the block says what to
   wear: every gear set that lands in the 1-damage window, with and without the rift's morale, and needs each of its
   pieces, the simplest first (an off-hand item last: it is the first thing to do without). */
const HP_PIECES = ["head", "chest", "hands", "legs", "feet"];
function hpChar() {
  if (User.broken()) return null;
  const c = User.char(); if (!c) return null;
  return { lb: User.titleRank(20, "character"), derv: c.profession === 10, name: c.name };
}
// health with this gear, and what a hit does then
const hpOf = (c, s) => c.base + (s.derv && s.chest ? c.dervChest : 0) - c.sup * s.sup - (c.major || 0) * (s.maj || 0) + s.pieces.reduce((t, p) => t + c.survivor[p], 0)
  - (s.off === "focus" ? c.focus : s.off === "cesta" ? c.cesta : 0) + (s.morale ? c.morale : 0);
const hpHit = (hp, lb) => Math.max(0, Math.floor(hp / 20) - lb);
const hpGear = (c, s) => [s.sup ? `${s.sup} superior rune${s.sup > 1 ? "s" : ""}` : "no superior runes", s.maj ? `${s.maj} major` : "",
  s.off === "focus" ? `−${c.focus} "Life is Pain" focus` : s.off === "cesta" ? `−${c.cesta} cesta` : "", s.pieces.length === 5 ? "full Survivor" : s.pieces.length ? `Survivor on ${listText(s.pieces)}` : "",
  s.derv && !s.chest ? "no chest piece" : ""].filter(Boolean).join(", ");
// want: [the hit before the morale, after it]: [1, 1] first; a rank with no such set falls back to [1, 2], then [2, 2]
function hpOptions(c, s, want = [1, 1]) {
  // (and never under c.minHealth: too little health to live on, 2 damage a packet is safer)
  const ok = t => hpOf(c, t) >= (c.minHealth || 0) && hpHit(hpOf(c, t), s.lb) === want[0] && hpHit(hpOf(c, t) + c.morale, s.lb) === want[1]; let out = [];
  for (let sup = 0; sup <= 5; sup++) for (let maj = 0; maj <= (c.major ? 5 - sup : 0); maj++) for (let m = 0; m < 32; m++) for (const off of ["none", "focus", "cesta"]) for (const chest of s.derv ? [true, false] : [true]) {
    const t = { lb: s.lb, derv: s.derv, morale: false, sup, maj, pieces: HP_PIECES.filter((p, i) => m & (1 << i)), off, chest };
    // (with no chest piece, no rune or insignia on it either)
    if ((!chest && (sup + maj > 4 || t.pieces.includes("chest"))) || !ok(t)) continue;
    const needed = t.pieces.every(p => !ok({ ...t, pieces: t.pieces.filter(q => q !== p) })) && (off === "none" || !ok({ ...t, off: "none" })) && (chest || !ok({ ...t, chest: true }))
      && (!maj || !ok({ ...t, maj: maj - 1 }));
    // (items: the things to find beyond superior runes; mixed: raising with Survivor and cutting with an off-hand at once)
    if (needed) out.push({ ...t, hp: hpOf(c, t), items: maj + t.pieces.length + (off !== "none") + (s.derv && !chest), mixed: +(t.pieces.length && off !== "none"), mid: Math.abs(hpOf(c, t) - (s.lb * 20 + 25)) });
  }
  // (without an off-hand item first: it's the thing to do without; mixed ways last; between, the fewest items, then the
  // health best placed in the window. The same runes, off-hand and chest with other Survivor pieces: the first only)
  out.sort((a, b) => (a.off !== "none") - (b.off !== "none") || a.mixed - b.mixed || a.items - b.items || a.mid - b.mid);
  // (only ways that are the cheapest at something: a way that needs no fewer superior runes, major runes, Survivor
  // insignia, focus or cesta than another is left out, since the other does with less of something and no more of the rest)
  const need = o => [o.sup, o.maj, o.pieces.length, +(o.off === "focus"), +(o.off === "cesta")];
  const dominated = (a, b) => { const x = need(a), y = need(b); return y.every((v, i) => v <= x[i]) && y.some((v, i) => v < x[i]); };
  out = out.filter(a => !out.some(b => dominated(a, b)));
  const seen = new Set();
  return out.filter(o => { const k = [o.sup, o.maj, o.off, o.chest].join(); if (seen.has(k)) return false; seen.add(k); return true; }).slice(0, 8);
}
// the characters to pick from (every one kept, by name), as a datalist; picking one makes it the site's character
const hpChars = () => (User.broken() ? [] : User.data().chars.filter(c => !isPreSearing(c)));
function hpCalcHTML(c, g) {
  const ch = hpChar(), lb = Math.min(c.lbMax, ch?.lb ?? 4), chars = hpChars();
  const ranks = []; for (let r = c.lbMax; r >= (c.lbMin ?? 0); r--) ranks.push(r);
  return `<div class="gd-table gd-hp" data-hp-calc="${esc(JSON.stringify(c))}"${ch?.derv ? " data-derv" : ""} data-char="${chars.length ? User.char().id : ""}">
    ${chars.length ? `<div class="gd-hp-char">For <img class="ip" src="${profImg(User.char().profession || 0)}" alt=""> <b>${charLabel(User.char())}</b>
        <span class="gd-pick"><input type="search" placeholder="Another character…" aria-label="Pick another character" data-hp-pick-char autocomplete="off" role="combobox" aria-expanded="false"><ul class="gd-pick-list" role="listbox" hidden></ul></span>
        <span class="gd-hp-rank">who has Lightbringer <span class="gd-rank" data-max="${c.lbMax}" data-hp-lb><button type="button" data-step="-1" aria-label="Lower rank">${CHEVRON("M3 6l5 5 5-5")}</button><b>${lb}</b><button type="button" data-step="1" aria-label="Higher rank">${CHEVRON("M3 10l5-5 5 5")}</button></span></span>
        <span class="dim why" data-hp-low hidden tabindex="0" data-tip="By Gate of Madness the story's Lightbringer points make it at least LB${c.lbMin ?? 0}: check the title, and the LB${c.lbMin ?? 0} row applies.">surely LB${c.lbMin ?? 0}<sup>?</sup></span>
        ${ch.derv ? `<span class="dim">A Dervish: the chest piece's +${c.dervChest} is counted.</span>` : ""}</div>`
      : `<div class="gd-hp-char dim">No character picked: <a href="characters">add one on Characters</a> to see your rank's row. <span class="gd-hp-rank" hidden><span class="gd-rank" data-max="${c.lbMax}" data-hp-lb><b>${lb}</b></span></span></div>`}
    <table><thead><tr><th>LB</th><th>${text(`{why:Target HP|Your maximum health in the low-health set.}`)}</th><th>${text(`{why:With morale|After closing the Torment rift (+2% morale): +10 health, 2% of the base 480 whatever you wear. The sets listed work either way: with the morale, or without it if a death on the way cost you it.}`)}</th><th>How${c.notes?.length ? "¹" : ""}</th>${c.safety ? "<th>Safety</th>" : ""}</tr></thead><tbody data-hp-rows></tbody></table>
    ${(c.notes || []).length ? `<ul class="gd-notes">${c.notes.map(n => `<li>${text(n)}</li>`).join("")}</ul>` : ""}</div>`;
}
function hpUpdate(el) {
  const c = JSON.parse(el.dataset.hpCalc), lb = +el.querySelector("[data-hp-lb] b").textContent, derv = "derv" in el.dataset, mine = !!hpChar();
  const min = c.lbMin ?? 0, ranks = []; for (let r = c.lbMax; r >= min; r--) ranks.push(r);
  const cur = r => mine && (r === lb || (r === min && lb < min)), label = r => String(r);
  // (a rank under the table's lowest: said by the rank setter; the lowest row is the one highlighted)
  const low = el.querySelector("[data-hp-low]"); if (low) low.hidden = !(mine && lb < min);
  // (safety: {rank: [[a measure required, what it is], ...]}: each in the row, explained on hover, the guide's box of that measure (id gd-safety-<measure>) lit meanwhile)
  const safe = r => (c.safety ? `<td>${c.safety[r] ? c.safety[r].map(([k, w]) => `<span class="gd-hp-safe" tabindex="0" data-lit="gd-safety-${esc(k)}" data-tip="${esc(w)}" data-tip-wide>${esc(k)}</span>`).join(" + ") : '<span class="dim">—</span>'}</td>` : "");
  el.querySelector("[data-hp-rows]").innerHTML = ranks.map(r => {
    let want, opts = [];
    for (want of [[1, 1], [1, 2], [2, 2]]) { opts = hpOptions(c, { lb: r, derv }, want); if (opts.length) break; }
    const best = opts[0], rest = opts.slice(1);
    if (!best) return `<tr${cur(r) ? ' class="cur"' : ""}><td>${label(r)}</td><td colspan="${c.safety ? 4 : 3}" class="dim">No gear gets near the window.</td></tr>`;
    const m = best.hp + c.morale, dmg = n => (n === 1 ? "" : ` <span class="dim">(${n} damage)</span>`);
    // (the other ways on hover: the same health from other Survivor pieces, and the other gear sets)
    const tips = rest.map(o => `${hpGear(c, o)} — ${o.hp}/${o.hp + c.morale}`);
    const n = rest.length, or = n ? ` <span class="dim gd-hp-or" data-tip="${esc(tips.join("\n"))}" data-tip-wide>or ${n} other way${n > 1 ? "s" : ""}</span>` : "";
    return `<tr${cur(r) ? ' class="cur"' : ""}><td>${label(r)}</td><td>${best.hp}${dmg(want[0])}</td><td>${m}${dmg(want[1])}</td><td>${esc(hpGear(c, best))}${or}</td>${safe(r)}</tr>`;
  }).join("");
}
// the picker: a fuzzy finder over the other characters' names (the typed letters in order; a name starting with them
// first, then one containing them, then the rest), arrows and Enter or a click to pick
const fuzzyRank = (q, name) => { const n = fold(name); if (!q) return 2; if (n.startsWith(q)) return 0; if (n.includes(q)) return 1;
  let i = 0; for (const ch of n) if (ch === q[i]) i++; return i === q.length ? 2 : -1; };
function hpPickList(inp) {
  const list = inp.nextElementSibling, q = fold(inp.value).trim(), me = User.char();
  const hits = hpChars().filter(x => x !== me).map(x => [fuzzyRank(q, x.name), x]).filter(([r]) => r >= 0).sort((a, b) => a[0] - b[0] || cmpStr(a[1].name, b[1].name)).slice(0, 8);
  list.innerHTML = hits.map(([, x], i) => `<li role="option" data-pick-id="${x.id}"${i ? "" : ' class="on"'}><img src="${profImg(x.profession || 0)}" alt="">${highlight(x.name, q ? [q] : [])}</li>`).join("")
    || `<li class="dim none">No character matches</li>`;
  list.hidden = false; inp.setAttribute("aria-expanded", "true");
}
// [data-lit]: the element with that id lit while this one is hovered or focused
for (const [on, off] of [["mouseover", "mouseout"], ["focusin", "focusout"]]) {
  document.addEventListener(on, e => { const el = e.target.closest?.("[data-lit]"); if (el) $(el.dataset.lit)?.classList.add("lit"); });
  document.addEventListener(off, e => { const el = e.target.closest?.("[data-lit]"); if (el) $(el.dataset.lit)?.classList.remove("lit"); });
}
const hpPickClose = inp => { const list = inp.nextElementSibling; list.hidden = true; inp.setAttribute("aria-expanded", "false"); };
document.addEventListener("input", e => { const inp = e.target.closest("[data-hp-pick-char]"); if (inp) hpPickList(inp); });
document.addEventListener("focusin", e => { const inp = e.target.closest("[data-hp-pick-char]"); if (inp) hpPickList(inp); });
document.addEventListener("focusout", e => { const inp = e.target.closest("[data-hp-pick-char]"); if (inp) setTimeout(() => hpPickClose(inp), 150); });  // (after a click on the list)
document.addEventListener("keydown", e => {
  const inp = e.target.closest("[data-hp-pick-char]"); if (!inp) return;
  const list = inp.nextElementSibling, items = [...list.querySelectorAll("[data-pick-id]")], on = items.findIndex(li => li.classList.contains("on"));
  if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); if (list.hidden) return hpPickList(inp); items[on]?.classList.remove("on"); items[(on + (e.key === "ArrowDown" ? 1 : items.length - 1)) % items.length]?.classList.add("on"); }
  else if (e.key === "Enter") { e.preventDefault(); const li = items[on] || items[0]; if (li) { User.pick(+li.dataset.pickId); inp.value = ""; } }
  else if (e.key === "Escape") { inp.value = ""; hpPickClose(inp); }
});
document.addEventListener("mousedown", e => { const li = e.target.closest(".gd-pick-list [data-pick-id]"); if (li) { e.preventDefault(); User.pick(+li.dataset.pickId); } });
document.addEventListener("click", e => {
  const st = e.target.closest("[data-hp-lb]"), b = e.target.closest("[data-step]");
  if (!st || !b) return;
  const el = st.closest(".gd-hp"), v = st.querySelector("b"), rank = Math.min(+st.dataset.max, Math.max(0, +v.textContent + +b.dataset.step));
  v.textContent = rank; hpUpdate(el);
  if (hpChar()) { if (readOnlyBlocks()) return; User.setTitle(20, "character", rank); }  // (saved to the character; userchange refreshes the figures)
});
const CHIP = { take: ["+", "Take"], go: ["›", "Progress"], done: ["✓", "Turn in"] };
const questChip = (id, kind) => `<a class="gd-qchip ${kind}" href="${HREF.quest(id)}" title="${CHIP[kind][1]}">${CHIP[kind][0]} ${esc(QUESTS[id]?.name)}</a>`;
// turned in, taken, moved on; a quest taken and finished in the same step shows both, taken first
function chipsHTML(st) {
  const take = st.take || [], done = st.done || [];
  const chips = [...done.filter(q => !take.includes(q)).map(q => questChip(q, "done")), ...take.map(q => questChip(q, "take")),
    ...(st.go || []).map(q => questChip(q, "go")), ...done.filter(q => take.includes(q)).map(q => questChip(q, "done"))];
  return chips.length ? `<div class="gd-qchips">${chips.join("")}</div>` : "";
}
// (map: a map block drawn inside the step, for the places its text names)
// a step that is one quest (q: its id, or the ids of its variants, named once when they share a name, or with to: true of its first and last): titled with the quest, linked, and the icons of
// the skills it teaches; no chips then, the title says it all (take and done still count for the stats)
const stepTitle = st => { const qs = [st.q].flat().filter((q, i, a) => a.findIndex(x => QUESTS[x]?.name === QUESTS[q]?.name) === i), skills = [...new Set(qs.flatMap(q => QUESTS[q]?.skills || []))].filter(id => SKILLS[id]);
  return `<h4 class="gd-step-q">${qs.map(q => LINK.quest(q)).join(` <span class="dim">${st.to ? "to" : "or"}</span> `)}${skills.map(id => `<a class="gd-step-sk" href="${HREF.skill(id)}" title="${esc(SKILLS[id].name)}">${skillIcon(id, "sk-ic sm")}</a>`).join("")}</h4>`; };
// a leg's header (none for a leg that names no place: a plain list of steps); a leg with no steps of its own runs into the next one's ("Map to X and step to Y"):
// stepping into an outpost, out of one into an area, or across from one area into the next
const legArea = leg => leg.start ?? leg.map ?? leg.step ?? leg.area;
const legName = leg => (typeof legArea(leg) === "number" ? LINK.area(legArea(leg)) : esc(legArea(leg)));  // an area may be a named part of a zone
const outpostAt = id => isOutpost(AREAS[id]);
const UNDERGROUND = new Set([145]);  // you go down into these (the Catacombs), not out to them
const legVerb = (leg, prev) => (leg.start ? "Start in" : leg.map ? "Map to" : leg.area ? "Head to" : UNDERGROUND.has(leg.step) ? "Go down into" : outpostAt(leg.step) ? "Step into"
  : prev && outpostAt(legArea(prev)) ? "Step out to" : "Cross into");
const legHead = (leg, prev) => `<span class="dim">${legVerb(leg, prev)}</span> ${legName(leg)}`;
// the steps ticked, of all, and Uncheck all while any is
const stepsHead = (n, all) => `<div class="gd-route-head"><span class="dim" data-steps-count data-all="${all}">${n} of ${all} steps ticked</span>
  <button type="button" class="link" data-steps-clear${n ? "" : " hidden"}>Uncheck all</button></div>`;
function routeHTML(g, route) {
  const done = ticked(g.id), all = route.reduce((t, leg) => t + leg.steps.length, 0);
  return `<div class="gd-route">${stepsHead(route.flatMap(leg => leg.steps).filter(st => done.has(st._n)).length, all)}${route.map((leg, i) => {
    if (!leg.steps.length && route[i + 1]) return "";
    const prev = route[i - 1] && !route[i - 1].steps.length ? `${legHead(route[i - 1], route[i - 2])} <span class="dim">and ${legVerb(leg, route[i - 1]).toLowerCase()}</span> ${legName(leg)}` : legHead(leg, route[i - 1]);
    return `<section class="gd-leg">${legArea(leg) == null ? "" : `<h3>${prev}</h3>`}<ol>${leg.steps.map(st =>
    `<li class="gd-step${done.has(st._n) ? " ticked" : ""}">
      <label class="gd-tick"><input type="checkbox" data-step="${st._n}"${done.has(st._n) ? " checked" : ""}><span>${st._d}</span></label>
      <div>${st.q ? stepTitle(st) : ""}<p>${text(st.t)}</p>${st.q ? "" : chipsHTML(st)}${st.map ? blockHTML(st.map, g) : ""}</div>
    </li>`).join("")}</ol></section>`;
  }).join("")}</div>`;
}

// the quests the route covers, by the step that first takes them, then the ones it leaves out, by why;
// repeatable ones and the dailies are left out of both
function questIndexHTML(g, x) {
  const at = routeOf(g)?.at || new Map();
  const qs = [...new Set(x.areas.flatMap(questsAt))];
  const first = q => at.get(q.id).take ?? at.get(q.id).done;
  const why = q => x.skip[q.id] || x.rest;
  const repeats = q => q.repeatable || (x.daily && q.name.startsWith(x.daily));
  const rewards = q => [q.xp && `${q.xp.toLocaleString("en")} XP`, q.gold && `${q.gold} gold`].filter(Boolean).map(esc)
    .concat((q.skills || []).filter(id => SKILLS[id]).map(id => LINK.skill(id, false)), (q.rewards || []).map(esc)).join(", ");
  const giver = q => esc(questGivers(q)[0]?.name || "");
  const steps = s => `${s.take ?? ""}${s.take && s.done && s.done !== s.take ? " → " : ""}${s.done && s.done !== s.take ? s.done : ""}` || s.done;
  const inRoute = qs.filter(q => at.has(q.id)).sort((a, b) => first(a) - first(b) || cmpStr(a.name, b.name));
  const out = qs.filter(q => !at.has(q.id) && !repeats(q)).sort((a, b) => cmpStr(why(a), why(b)) || cmpStr(a.name, b.name));
  return `<h3>In the route (${inRoute.length})</h3>
    <div class="gd-table"><table><thead><tr><th>Quest</th><th>Giver</th><th>Rewards</th><th>Steps</th></tr></thead><tbody>${inRoute.map(q =>
      `<tr><td>${LINK.quest(q.id)}</td><td>${giver(q)}</td><td>${rewards(q)}</td><td>${steps(at.get(q.id))}</td></tr>`).join("")}</tbody></table></div>
    ${out.length ? `<h3>Left out (${out.length})</h3>
    <div class="gd-table"><table><thead><tr><th>Quest</th><th class="gd-why">Why</th><th>Giver</th><th>Rewards</th></tr></thead><tbody>${out.map(q =>
      `<tr class="gd-skip"><td>${LINK.quest(q.id)}</td><td class="gd-why">${esc(why(q))}</td><td>${giver(q)}</td><td>${rewards(q)}</td></tr>`).join("")}</tbody></table></div>` : ""}`;
}

/* ---------- a chain of quests in two modes (chain) ----------
   The quests in order, by giver; each ticked in normal and in hard mode. A chain is done in order, so the ticks are two
   counts, the quests done in each mode, kept in this browser only: ticking one ticks all before it, unticking one
   unticks all after it, and hard mode never passes normal mode (a hard mode quest needs its normal mode one). */
// (protect: someone, or something, has to last, standing or on the move: the ones hard mode bites on)
const CHAIN_KINDS = { kill: "Kill", protect: "Keep alive", talk: "No fighting" };
const CHAIN_TINTS = ["#e0a43a", "#4fb3d9", "#d96a5a", "#9b7be0", "#5fc08a", "#e07ab8", "#b0b84a"];
const CHAIN_NEEDS = "Needs the normal mode quest first";
const chainKey = id => `gw-chain-${id}`;
function chainDone(id) {
  try { const d = JSON.parse(localStorage.getItem(chainKey(id)) || "{}"); return { nm: +d.nm || 0, hm: Math.min(+d.hm || 0, +d.nm || 0) }; } catch { return { nm: 0, hm: 0 }; }
}
const chainSaid = (c, d, all) => `Normal mode ${d.nm} of ${all}${d.nm >= all && HEROES[c.heroes?.[0]] ? `, ${esc(HEROES[c.heroes[0]].name)} joined` : ""} · Hard mode ${d.hm} of ${all}${d.hm >= all && HEROES[c.heroes?.[1]] ? `, ${esc(HEROES[c.heroes[1]].name)} joined` : ""}`;
function chainHTML(c, g) {
  const d = chainDone(g.id), all = c.groups.reduce((t, x) => t + x.quests.length, 0);
  // (a place the giver takes you to is an area of its own, named after the place it copies: said by that name)
  const zone = q => LINK.area(q.zone, q.from ? null : (AREAS[q.zone]?.name || "").replace(/ \(.*\)$/, ""));
  const party = q => q.party || Math.min(...[q.zone, ...(q.from || [])].map(id => AREAS[id]?.party).filter(Boolean));
  // (a colour per giver, in the order they first give a quest: the same giver's stretches are told at a glance)
  const givers = [...new Set(c.groups.map(x => x.giver))], tint = x => CHAIN_TINTS[givers.indexOf(x.giver) % CHAIN_TINTS.length];
  // (a stretch: quests in a row worth running together, in normal mode and then in hard mode: one party size, plain
  // kills; a keep-alive stands alone; another giver starts a new one only once the stretch is three long, so a long
  // run breaks by giver and short ones join. A thicker line starts each)
  let n = 0, last = null, run = 0;
  const row = (q, x) => { n++;
    const now = { giver: x.giver, party: party(q), kind: q.kind }, cut = last && ((now.giver !== last.giver && run >= 3) || now.party !== last.party || now.kind !== "kill" || last.kind !== "kill"); last = now; run = cut ? 1 : run + 1;
    return `<tr data-chain-row="${n}" class="${cut ? "gd-chain-cut" : ""}${n <= d.hm ? " gd-chain-on" : ""}">
      <td class="gd-chain-tick"><input type="checkbox" data-chain-nm="${n}" aria-label="Done in normal mode"${n <= d.nm ? " checked" : ""}></td>
      <td class="gd-chain-tick"><span${n > d.nm ? ` data-tip="${CHAIN_NEEDS}"` : ""}><input type="checkbox" data-chain-hm="${n}" aria-label="Done in hard mode"${n <= d.hm ? " checked" : ""}${n > d.nm ? " disabled" : ""}></span></td>
      <td class="num">${n}</td>
      <td class="gd-chain-q"><span data-tip="${esc(q.t)}">${LINK.quest(q.q)}</span></td>
      <td class="gd-chain-at gd-chain-giv" style="--gc:${tint(x)}"><b>${esc(NPCS[x.giver]?.name || "")}</b><span class="gd-chain-note">in ${LINK.area(x.at)}${x.via ? `,<br>from ${LINK.area(x.via)}` : ""}</span></td>
      <td class="gd-chain-at">${q.from ? q.from.map(id => LINK.area(id)).join('<span class="dim"> or</span><br>') : '<span class="dim">taken there</span>'}</td>
      <td class="gd-chain-at">${zone(q)}</td>
      <td class="gd-chain-party gd-chain-p${party(q)}">${party(q)}</td>
      <td><span class="gd-chain-kind${q.kind === "protect" ? " gd-chain-hard" : ""}">${esc(CHAIN_KINDS[q.kind] || "")}</span></td></tr>`; };
  const group = x => x.quests.map(q => row(q, x)).join("");
  return `<div class="gd-chain" data-chain="${esc(JSON.stringify({ heroes: c.heroes, all }))}">
    <div class="gd-route-head"><span class="dim" data-chain-count>${chainSaid(c, d, all)}</span><button type="button" class="link" data-chain-clear${d.nm ? "" : " hidden"}>Uncheck all</button></div>
    <div class="gd-table"><table><thead><tr><th data-tip="Done in normal mode">NM</th><th data-tip="Done in hard mode">HM</th><th></th><th>Quest</th><th>Given by</th><th>Start</th><th>Zone</th><th>Party</th><th>Kind</th></tr></thead>
    <tbody>${c.groups.map(group).join("")}</tbody></table></div></div>`;
}
// the two counts shown: the boxes, the rows grayed (done in both modes), the line above
function chainShow(el, d) {
  const c = JSON.parse(el.dataset.chain);
  for (const b of el.querySelectorAll("[data-chain-nm]")) b.checked = +b.dataset.chainNm <= d.nm;
  for (const b of el.querySelectorAll("[data-chain-hm]")) { b.checked = +b.dataset.chainHm <= d.hm; b.disabled = +b.dataset.chainHm > d.nm; b.disabled ? b.parentNode.setAttribute("data-tip", CHAIN_NEEDS) : b.parentNode.removeAttribute("data-tip"); }
  for (const r of el.querySelectorAll("[data-chain-row]")) r.classList.toggle("gd-chain-on", +r.dataset.chainRow <= d.hm);
  el.querySelector("[data-chain-count]").innerHTML = chainSaid(c, d, c.all);
  el.querySelector("[data-chain-clear]").hidden = !d.nm;
}
function chainSave(el, d) {
  try { localStorage.setItem(chainKey(guideId()), JSON.stringify(d)); } catch {}
  chainShow(el, d);
}
document.addEventListener("change", e => {
  const box = e.target.closest("[data-chain-nm], [data-chain-hm]");
  if (!box) return;
  if (readOnlyBlocks()) { box.checked = !box.checked; return; }
  const d = chainDone(guideId()), hm = "chainHm" in box.dataset, n = +(hm ? box.dataset.chainHm : box.dataset.chainNm), to = box.checked ? n : n - 1;
  if (hm) d.hm = Math.min(to, d.nm); else { d.nm = to; d.hm = Math.min(d.hm, to); }
  chainSave(box.closest(".gd-chain"), d);
});
document.addEventListener("click", async e => {
  const clear = e.target.closest("[data-chain-clear]");
  if (!clear || readOnlyBlocks()) return;
  if (!await ask({ title: "Uncheck every quest ticked in this guide?", ok: "Uncheck all", danger: true, focus: "cancel" })) return;
  chainSave(clear.closest(".gd-chain"), { nm: 0, hm: 0 });
});

/* ---------- one guide ---------- */
function blockHTML(x, g) {
  if (x.h) return `<h3>${esc(x.h)}</h3>`;
  if (x.p) return `<p>${text(x.p)}</p>`;
  // (tone: the colour of a box's left edge: energy (the default, blue), health (red) or optional (gray))
  if (x.box) return `<aside class="gd-box${x.box.tone ? ` ${esc(x.box.tone)}` : ""}"${x.box.id ? ` id="${esc(x.box.id)}"` : ""}><h3>${esc(x.box.title)}</h3>${x.box.blocks.map(y => blockHTML(y, g)).join("")}</aside>`;
  if (x.note) return `<p class="gd-aside">${text(x.note)}</p>`;
  // (an item: text, or {t, sub: [...]} with sub-bullets under it)
  const li = t => (typeof t === "string" ? `<li>${text(t)}</li>` : `<li>${text(t.t)}${t.sub ? `<ul>${t.sub.map(li).join("")}</ul>` : ""}</li>`);  // (a string has a .sub method of its own)
  if (x.ul) return `<ul>${x.ul.map(li).join("")}</ul>`;
  if (x.ol) return `<ol>${x.ol.map(li).join("")}</ol>`;
  if (x.imgs) return `<figure class="gd-fig"><div class="gd-row">${x.imgs.srcs.map(src => `<a href="${esc(src)}" target="_blank"><img src="${esc(src)}" alt="" loading="lazy"></a>`).join("")}</div>
    <figcaption>${text(x.imgs.caption)}</figcaption></figure>`;
  // (a side picture's width, when wider than the usual: width, in pixels; or centered on its own, center, 300px unless
  // a width says)
  // (size: [width, height] of the picture: its space held before it loads, so the page doesn't jump when it does)
  if (x.img) return `<figure class="gd-fig${x.img.side ? " side" : x.img.center ? " center" : ""}"${(x.img.side || x.img.center) && x.img.width ? ` style="width: min(${+x.img.width}px, ${x.img.side ? 55 : 100}%)"` : ""}><a href="${esc(x.img.src)}" target="_blank"><img src="${esc(x.img.src)}" alt="" loading="lazy"${x.img.size ? ` width="${+x.img.size[0]}" height="${+x.img.size[1]}"` : ""}></a>
    <figcaption>${text(x.img.caption)}</figcaption></figure>`;
  // a growth chart (grow.js): one given here, or the storage one (data/storage.js), which Characters' Storage tab shows too
  if (x.grow) return growHTML(x.grow);
  if (x.chart === "storage") return growHTML(STORAGE_CHART);
  // a row of small pictures, each with its word under it ({icons: [[src, word]]})
  if (x.icons) return `<div class="gd-icons">${x.icons.map(([src, w]) => `<span><img src="${esc(src)}" alt="" loading="lazy">${esc(w)}</span>`).join("")}</div>`;
  if (x.builds) return `<div class="gd-builds">${x.builds.map(buildHTML).join("")}</div>`;
  if (x.capCalc) return capCalcHTML(x.capCalc, g);
  if (x.hpCalc) return hpCalcHTML(x.hpCalc, g);
  if (x.weaponBuilder) return weaponBuilderHTML();  // (weaponbuilder.js)
  // a dungeon's level (data/depths.js): {level: [dungeon map id, its index], to: [x, y]}: the way through it as the
  // dungeon's page has it, or from where you arrive to that point
  if (x.level) {
    const [id, i] = x.level, d = VIEWS.dungeon?.find(id);
    if (!d?.levels[i]) return "";
    return `<div class="gd-map" data-level-way="${esc(JSON.stringify({ id, i, to: x.to }))}">${VIEWS.dungeon.levelMap(d, i, { height: x.height || 340 })}</div>`;
  }
  if (x.maps) return `<div class="gd-maps">${x.maps.map(y => blockHTML(y, g)).join("")}</div>`;
  if (x.mission) return `<div class="gd-map${x.side ? " side" : ""}${x.farm ? " gd-farm" : ""}"${x.farm ? ` data-farm="${esc(JSON.stringify(x.farm))}"` : ""}${x.way === false || x.farm ? "" : ` data-mission-way="${esc(JSON.stringify({ id: x.mission, spots: (x.spots || []).map(p => p.at) }))}"`}>${
    missionMapHTML(x.mission, MISSIONS[x.mission]?.name || "", { height: x.height || 340, crop: x.crop, aspect: x.aspect, spots: x.farm ? null : x.spots?.map(p => ({ x: p.at[0], y: p.at[1], name: p.name })) })}</div>`;
  // (legend: true: the areas in their order, each in its own colour on the map and in a list under it; no outpost
  // markers, the spots only for the way; the map the content's full width, wide: 2.2 to 1. pass: areas only walked
  // through, gray; an area the picked character has vanquished, gray too, said so in the list, with its tick there;
  // with progress that can't be read, every area in its colour and no ticks)
  if (x.areas && x.legend) { const pass = new Set(x.pass || []), kept = !User.broken();
    const vq = id => kept && User.vanquished(id), gray = id => pass.has(id) || vq(id);
    const tints = Object.fromEntries(x.areas.map((id, i) => [id, gray(id) ? GRAY : LEGEND[i % LEGEND.length]]));
    return `<div class="gd-map gd-keyed" data-keyed="${esc(JSON.stringify({ areas: x.areas, pass: [...pass] }))}"${x.spots ? ` data-way="${esc(JSON.stringify({ ids: x.areas, spots: x.spots.map(p => p.at), from: x.from }))}"` : ""}>${mapHTML(x.areas,
      { height: x.height || 500, crop: x.crop, aspect: x.aspect || 2.2, tints, nomarks: true, only: x.marks || (x.from ? [x.from] : null) })}
      ${x.rows ? caravanTable(x, tints, kept, vq) : `<ol class="gd-legend">${x.areas.map(id => `<li data-area="${id}"${pass.has(id) ? " data-walk" : ""}${gray(id) ? ' class="gray"' : ""}><i style="background:${tints[id]}"></i>${LINK.area(id)}${pass.has(id) ? '<small>walked</small>' : `<small class="vq">${vq(id) ? "vanquished" : ""}</small>`}${kept && !pass.has(id) && AREAS[id]?.foes ? vanqTick(id, vq(id)) : ""}${pass.has(id) ? "" : zaishenSoon(id)}</li>`).join("")}</ol>`}</div>`; }
  // (said: a line above the map says where the way starts and how long it is, as the capture pages do; filled once drawn)
  if (x.areas) return `<div class="gd-map${x.side ? " side" : ""}"${x.spots ? ` data-way="${esc(JSON.stringify({ ids: x.areas, spots: x.spots.map(p => p.at), from: x.from }))}"` : ""}>${x.said ? '<p class="gd-way-said"></p>' : ""}${mapHTML(x.areas,
    { height: x.height || MAP_MAX_H, crop: x.crop, aspect: x.aspect, spots: x.spots?.map(p => ({ x: p.at[0], y: p.at[1], name: p.name })) })}</div>`;
  // (a table: a null cell is taken by the cell before it, which spans both columns)
  if (x.table) return `<div class="gd-table"><table><thead><tr>${x.table.head.map(h => `<th>${esc(h)}</th>`).join("")}</tr></thead>
    <tbody>${x.table.rows.map(r => `<tr>${r.map((c, i) => c === null ? "" : `<td${r[i + 1] === null ? ' colspan="2" class="gd-both"' : ""}>${text(c)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>
    ${(x.table.notes || []).length ? `<ul class="gd-notes">${x.table.notes.map(n => `<li>${text(n)}</li>`).join("")}</ul>` : ""}`;
  if (x.route) { routeOf(g); return routeHTML(g, x.route); }
  if (x.routeTotal) {
    const r = routeOf(g), qs = [...r.at.keys()].filter(n => r.at.get(n).done).map(n => QUESTS[n]).filter(Boolean);
    const sum = k => qs.reduce((s, q) => s + (q[k] || 0), 0).toLocaleString("en");
    const loads = r.route.filter(leg => !leg.area).length;  // the start, and every map travel and portal, loads a zone; an area is a part of one
    return `<p class="gd-total">In all: <b>${sum("xp")} XP</b> from ${qs.length} quests${x.routeTotal.plus ? `, plus ${text(x.routeTotal.plus)}` : ""}${loads > 1 ? `, in <b>${loads} zone loads</b>` : ""}.</p>`;
  }
  if (x.questIndex) return questIndexHTML(g, x.questIndex);
  if (x.chain) return chainHTML(x.chain, g);
  if (x.qa) return `<dl class="gd-qa">${x.qa.map(([q, a]) => `<dt>${text(q)}</dt><dd>${text(a)}</dd>`).join("")}</dl>`;
  return "";
}

// a route's stats come from its steps: how many quests it finishes, their XP, and the steps
function statsOf(g) {
  const r = routeOf(g);
  if (!r) return g.stats || [];
  const names = [...r.at.keys()].filter(n => r.at.get(n).done);
  const xp = names.reduce((sum, n) => sum + (QUESTS[n]?.xp || 0), 0);
  return [["Quests", String(names.length)], ["XP", xp.toLocaleString("en")], ["Steps", String(r.steps)]];
}

const slug = t => t.toLowerCase().replace(/[^a-z0-9]+/g, "-");
// (tabs: true, in the list's entry: the titled sections as tabs, one shown at a time, the one the address names
// (guides?<id>&tab=<slug>) or the first; the untitled intro stays above them. A section's tab: a shorter label for
// its tab, the slug too; its title then heads the panel)
const tabLabel = s => s.tab || s.title, tabSlug = s => slug(tabLabel(s));
const tabOf = g => { const titled = g.sections.filter(s => s.title), want = args().get("tab"); return titled.find(s => tabSlug(s) === want) || titled[0]; };
function guidePageHTML(g) {
  const titled = g.sections.filter(s => s.title), tab = g.tabs ? tabOf(g) : null;
  // (a section; with tabs, a titled one is a panel, shown when it's the tab picked, and its title is the tab's)
  const section = s => `<section${s.title ? ` id="gd-${tabSlug(s)}"` : ""}${s.flow ? ` class="flow"` : ""}${g.tabs && s.title ? ` data-tab-panel="${tabSlug(s)}"${s === tab ? "" : " hidden"}` : ""}>
      ${s.title && (!g.tabs || s.tab) ? `<h2>${esc(s.title)}</h2>` : ""}${secStatsHTML(s)}${s.blocks.map(x => blockHTML(x, g)).join("")}</section>`;
  return `<p class="back"><a href="?">← All guides</a></p>
    <div class="sp-head" style="--pc:var(--accent)">
      <div class="sp-title"><h2>${esc(g.name)}</h2><div class="sp-sub">${[g.mission && LINK.mission(g.mission), g.source && `By ${esc(g.source.author)}`, g.sub && esc(g.sub)].filter(Boolean).join(" · ")}</div></div>
      <div class="lstats">${statsOf(g).map(([k, v]) => `<span class="lstat"><small>${esc(k)}</small><b>${esc(v)}</b></span>`).join("")}</div>
    </div>
    ${g.tabs ? `<article class="gd">${g.sections.filter(s => !s.title).map(section).join("")}</article>
      <div class="gd-tabs ch-tabs" role="tablist">${titled.map(s => `<button type="button" role="tab" data-tab="${tabSlug(s)}" aria-selected="${s === tab}">${esc(tabLabel(s))}</button>`).join("")}</div>
      <article class="gd">${titled.map(section).join("")}</article>`
      : `<nav class="gd-toc">${titled.map(s => `<a href="#" data-to="gd-${tabSlug(s)}">${esc(s.title)}</a>`).join("")}</nav>
    <article class="gd">${g.sections.map(section).join("")}</article>`}
    ${g.source && g.source.more !== false ? `<p class="gd-src">${g.source.full ? "Also on" : g.source.based ? "The original, plain-text guide is still at" : "See the full guide and more at"} <a href="${esc(g.source.href)}" target="_blank" rel="noopener">the Guild Wars Wiki</a> (<a href="${esc(g.source.archive)}" target="_blank" rel="noopener">archived copy</a>).</p>` : ""}`;
}

/* ---------- the list ---------- */
// the list, under the group titles in their order
const GROUPS = [["afk", "AFK guides"], ["solo", "Solo guides"], ["vanq", "Vanquish guides"], ["quests", "Quest guides"], ["items", "Item guides"]];
const guideEntryHTML = g => `<a class="bd-entry" href="guides?${esc(g.id)}">
    <h3>${esc(g.name)}</h3><p>${esc(g.summary)}</p>
    <div class="bd-tags">${(g.tags || []).map(x => `<span class="tag">${esc(x)}</span>`).join("")}</div>
  </a>`;
function indexHTML() {
  return GROUPS.map(([key, title]) => {
    const gs = GUIDES.filter(g => g.group === key && !g.wip);
    return gs.length ? `<h2 class="bd-section">${title}</h2><div class="bd-index">${gs.map(guideEntryHTML).join("")}</div>` : "";
  }).join("");
}

// the guides' ids before they were short names, as older links (guides#guide=gom-afk-xp) have them (GUIDE_OLD_IDS,
// common.js, which also moves this browser's saved ticks over)
const OLD_IDS = GUIDE_OLD_IDS;
// the guide the address names: guides?gom
const guideId = () => [...args().keys()][0];

// the list, or one guide when the address names one
async function render() {
  const old = OLD_IDS[args().get("guide")];
  if (old) { go("?" + old, true); return; }
  const want = GUIDES.find(x => x.id === guideId());
  const g = want && await loadGuide(want);
  if (g && g.id !== guideId()) return;  // another guide asked for meanwhile
  $("index").hidden = !!g;
  $("guide").hidden = !g;
  document.querySelector(".page-title").hidden = !!g;
  if (g) {
    $("guide").innerHTML = guidePageHTML(g);
    document.querySelectorAll(".gd-cap").forEach(capUpdate);
    hpFill();
    if (location.hash.length > 1) $(location.hash.slice(1))?.scrollIntoView();  // (a link into a section of an untabbed guide: guides?<id>#gd-<slug>)
    initMaps($("guide")).then(() => drawWays(g));
    document.title = `${g.name} · GW Guides`;
  } else {
    $("index").innerHTML = indexHTML();
    document.title = "GW Guides";
  }
}

// a map with spots: the way on foot from its first area (the outpost), or from each outpost it names (from), through
// the areas it shows, to the first spot, then on to each next one
// the ways from different starts on one map, each in its own colour
const WAYS = ["#4fd1ff", "#ff9f43", "#c56cf0", "#7bed9f"];
// a caravan section's own stats, under its heading: its areas cleared, the wiki's foes and the time (timed, or estimated)
const secStatsHTML = s => { const x = s.blocks.find(b => b.rows && b.total); if (!x) return "";
  const stat = (k, v, t = "") => `<span class="lstat"${t ? ` title="${esc(t)}"` : ""}><small>${k}</small><b>${v}</b></span>`;
  return `<div class="lstats gd-secstats">${stat("Areas", x.rows.filter(r => !r.walk).length)}${stat("Foes", num(x.total.foes), "The wiki's average kills in normal mode, added up")}${x.total.time ? stat("Time", esc(x.total.time), "About 4.5 foes a minute, walking included; a strong team with consumables manages about 7") : ""}</div>`; };
// a keyed map's rows (a caravan): one table under the map, the areas in walking order, each with its colour, the step's
// note, the area's party size, the wiki's foes and the time; the vanquish tick first; an area only walked through says "walk"; the
// picked character's vanquishes gray with their tick; the total last
// an area the Zaishen Vanquish comes to within the month (game/calendar.js, where loaded): when, and its coins
const zaishenSoon = id => { const r = typeof ROTATIONS !== "undefined" && ROTATIONS["zaishen-vanquish"]; if (!r) return ""; const k = Rotation.period(r);
  for (let i = 0; i < 30; i++) { const e = Rotation.entry(r, k + i); if (e.area === id) return `<small class="zsoon">Zaishen ${i ? `in ${i} day${i > 1 ? "s" : ""}` : "today"}${coinsHTML(e, Rotation.startsAt(r, k + i))}</small>`; }
  return ""; };
const caravanTable = (x, tints, kept, vq) => { const notes = x.notes || [];
  const row = (r, i) => { const v = vq(r.area), walk = r.walk;
    return `<tr data-area="${r.area}"${walk ? " data-walk" : ""}${walk || v ? ' class="gray"' : ""}><td class="tick">${kept && !walk && AREAS[r.area]?.foes ? vanqTick(r.area, v) : ""}</td><td class="n">${i + 1}</td><td class="a"><i style="background:${tints[r.area]}"></i>${LINK.area(r.area)}<small>${v && !walk ? "vanquished" : ""}</small>${walk ? "" : zaishenSoon(r.area)}</td><td class="note">${text(r.note || "")}</td>${walk ? `<td colspan="3" class="walk">walk</td>` : `<td class="num">${r.party}</td><td class="num">${num(r.foes)}</td><td class="num">${esc(r.time || "")}</td>`}</tr>`; };
  return `<div class="gd-table gd-caravan"><table><thead><tr><th></th><th></th><th>Area</th><th></th><th>Party</th><th>Foes</th><th>Time</th></tr></thead><tbody>${x.rows.map(row).join("")}</tbody>
    ${x.total ? `<tfoot><tr><td></td><td></td><td colspan="2">All</td><td></td><td class="num">${num(x.total.foes)}</td><td class="num">${esc(x.total.time || "")}</td></tr></tfoot>` : ""}</table>${notes.length ? `<p class="gd-notes dim">${notes.map(text).join(" ")}</p>` : ""}</div>`; };
// a keyed map's colours, one per area in its order (none the ways' cyan)
const GRAY = "#8a8f98";
const LEGEND = ["#ffd166", "#ef476f", "#06d6a0", "#f78c6b", "#c77dff", "#8ac926", "#ff9f1c", "#e0aaff", "#f9c74f", "#43aa8b", "#f94144", "#90be6d", "#f3722c", "#b5e48c"];
// a farm's picture over a mission map (the mission block's farm): the spots as labelled dots, rings about the first (the
// aggro bubble, Soul Reaping's reach, the compass), the way in as a dashed line with an arrow; all placed again as the map
// moves. Pixels are the map's; 96 game units to one
function farmOverlay(box, { spots = [], rings = [], way = [] }) {
  const fig = box.querySelector(".gmap"), mv = fig?.mapView; if (!mv) return;
  const win = mv.win; win.style.cursor = "default"; fig.querySelector("figcaption")?.remove();
  const px = win.style.width.match(/\d+px/)?.[0]; if (px) fig.style.maxWidth = `calc(${px} + 26px)`;  // (the figure's padding and border)
  const layer = document.createElement("div"); layer.className = "gd-farm-layer"; win.append(layer);
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg"), line = document.createElementNS("http://www.w3.org/2000/svg", "polyline"), head = document.createElementNS("http://www.w3.org/2000/svg", "polygon");
  svg.append(line, head); layer.append(svg);
  const ringEls = rings.map(([u, n, c]) => { const r = document.createElement("div"); r.className = "gd-farm-ring"; r.style.borderColor = c; r.dataset.r = u / WALK_UNITS;
    const l = document.createElement("span"); l.textContent = n; l.style.color = c; r.append(l); layer.append(r); return r; });
  const dots = spots.map(p => { const d = document.createElement("div"); d.className = `gd-farm-lab${p.left ? " left" : ""}${p.kind ? ` ${p.kind}` : ""}`; d.append(p.name);
    if (p.sub) { const l = document.createElement("small"); l.textContent = p.sub; d.append(l); }
    d.prepend(document.createElement("i")); layer.append(d); return d; });
  const toCss = (x, y) => { const b = mv.box, r = win.getBoundingClientRect(); return [(x - b[0]) / (b[2] - b[0]) * r.width, (y - b[1]) / (b[3] - b[1]) * r.height]; };
  const place = () => {
    const b = mv.box, k = win.getBoundingClientRect().width / (b[2] - b[0]);
    if (spots[0]) { const [yx, yy] = toCss(...spots[0].at); for (const r of ringEls) { const d = 2 * r.dataset.r * k; r.style.width = r.style.height = `${d}px`; r.style.left = `${yx}px`; r.style.top = `${yy}px`; } }
    if (way.length > 1) { const pts = way.map(p => toCss(...p)); line.setAttribute("points", pts.map(p => p.join(",")).join(" "));
      const [ax, ay] = pts.at(-2), [bx, by] = pts.at(-1), a = Math.atan2(by - ay, bx - ax), L = 10, w = 0.42;
      head.setAttribute("points", [[bx, by], [bx - L * Math.cos(a - w), by - L * Math.sin(a - w)], [bx - L * Math.cos(a + w), by - L * Math.sin(a + w)]].map(p => p.join(",")).join(" ")); }
    // (the dot inside the label sits 7px in from its edge, its centre on the spot, on the first line's middle)
    spots.forEach((p, i) => { const [cx, cy] = toCss(...p.at); dots[i].style.left = p.left ? `${cx + 7 - dots[i].offsetWidth}px` : `${cx - 7}px`; dots[i].style.top = `${cy - 9}px`; });
  };
  mv.onchange = place; place();
}
async function drawWays(g) {
  for (const box of $("guide").querySelectorAll(".gd-map[data-farm]")) farmOverlay(box, JSON.parse(box.dataset.farm));
  for (const box of $("guide").querySelectorAll(".gd-map[data-level-way]")) {
    const { id, i, to } = JSON.parse(box.dataset.levelWay), view = box.querySelector(".gmap")?.mapView;
    const pts = view && await VIEWS.dungeon.levelWay(VIEWS.dungeon.find(id).levels[i], i, { to });
    if (g.id !== guideId()) return;
    if (pts) { view.ways = [{ lines: walkLines(pts), color: WAYS[0] }]; view.draw(); }
  }
  for (const box of $("guide").querySelectorAll(".gd-map[data-mission-way]")) {
    const { id, spots } = JSON.parse(box.dataset.missionWay), view = box.querySelector(".gmap")?.mapView, start = data("GW_MISSION_MAPS")?.starts?.[id];
    if (!view || !start || !spots.length) continue;
    const grid = await walkGrid([data("GW_MISSION_MAPS")?.missions?.[id]?.walk ?? id]);
    if (g.id !== guideId()) return;
    const legs = [walkRoute(grid, { at: start, area: id }, spots[0]), ...spots.slice(1).map((at, i) => walkRoute(grid, spots[i], at))].filter(Boolean);
    view.ways = legs.map(pts => ({ lines: walkLines(pts), color: WAYS[0] })); view.draw();
  }
  for (const box of $("guide").querySelectorAll(".gd-map[data-way]")) {
    const { ids, spots, from = ids[0] } = JSON.parse(box.dataset.way), view = box.querySelector(".gmap")?.mapView, froms = from === null ? [] : [from].flat(), all = [...new Set([...froms, ...ids])];  // (from null: the way starts at the first spot)
    if (!view || all.length < 2) continue;
    // (the ground of the areas on this map only: a start on another map is reached through its portal here)
    const grid = await walkGrid(all.filter(i => walkable(i) && AREAS[i]?.set === view.set));
    // (a start the game counts as an explorable area, but walked out of as an outpost: from its portals into the areas shown)
    // (the portal's place in the area's own pixels first: the start's exit says where it is on the start's map, which
    // may be another one, as a Realm of Torment gate's)
    // (a portal we placed where the game lists none, data/routing.js, counts too)
    const placed = (id, to) => { const at = data("GW_ROUTING")?.portals?.[id]?.[to]; return at ? [{ at, area: id }] : []; };
    const portalsOut = f => [...ids.flatMap(id => [...(AREAS[id]?.exits || []).filter(e => e.to === f && e.at).map(e => ({ at: e.at, area: id })), ...placed(id, f)]),
      ...(AREAS[f]?.exits || []).filter(e => e.at && all.includes(e.to) && AREAS[f].set === view.set).map(e => ({ at: e.at, area: e.to }))]
      .map(st => walkRoute(grid, st, spots[0])).filter(Boolean).sort((a, b) => walkLength(a) - walkLength(b))[0];
    // each start's way in its own colour; the way on from spot to spot is one trip, in the first's
    // (a start on another map set has its portals' places in that map's pixels: it goes by the area's own portal)
    const legs = [...froms.map((f, i) => [(AREAS[f]?.set === view.set ? walkWay(grid, f, all, spots[0]) : null) || portalsOut(f), i]), ...spots.slice(1).map((at, i) => [walkRoute(grid, spots[i], at), 0])];
    if (g.id !== guideId()) return;  // another guide meanwhile
    view.ways = legs.filter(([pts]) => pts).map(([pts, i]) => ({ lines: walkLines(pts), color: WAYS[i % WAYS.length] }));
    view.draw();
    // the line above the map: each start, the shortest way first, and its way's length in compass ranges (the first
    // spot's way; a start whose way couldn't be found, its name alone, last)
    const said = box.querySelector(".gd-way-said"), order = froms.map((f, i) => i).sort((a, b) => (legs[a][0] ? walkLength(legs[a][0]) : Infinity) - (legs[b][0] ? walkLength(legs[b][0]) : Infinity));
    if (said) said.innerHTML = order.map((i, k) => { const f = froms[i]; return `${k ? "or " : "From "}${froms.length > 1 ? `<i class="gd-way-dot" style="background: ${WAYS[i % WAYS.length]}"></i>` : ""}${whereLink(f)}${legs[i][0] ? ` · ${compassRanges(walkLength(legs[i][0]))}${CR}` : ""}`; }).join(", ");
  }
}

// the calculator's choices are remembered in this browser only
function capChanged(el) {
  const id = guideId();
  const state = capUpdate(el);
  try { localStorage.setItem(capKey(id), JSON.stringify(state)); } catch {}
}
document.addEventListener("input", e => {
  const el = e.target.closest(".gd-cap");
  if (!el) return;
  // (read-only: put back as it was)
  if (readOnlyBlocks()) { e.target.checked = !e.target.checked; return; }
  capChanged(el);
});

// a ticked step is remembered in this browser only
document.addEventListener("change", e => {
  const box = e.target.closest("[data-step]");
  if (!box) return;
  if (readOnlyBlocks()) { box.checked = !box.checked; return; }
  const id = guideId();
  const done = ticked(id);
  box.checked ? done.add(+box.dataset.step) : done.delete(+box.dataset.step);
  box.closest(".gd-step").classList.toggle("ticked", box.checked);
  try { localStorage.setItem(STORE(id), JSON.stringify([...done])); } catch {}
  stepsCount();
});
// (each route block counts its own steps: a tabbed guide has one per tab)
const stepsCount = () => {
  for (const c of document.querySelectorAll("[data-steps-count]")) c.textContent = `${c.closest(".gd-route").querySelectorAll("[data-step]:checked").length} of ${c.dataset.all} steps ticked`;
  for (const b of document.querySelectorAll("[data-steps-clear]")) b.hidden = !b.closest(".gd-route").querySelector("[data-step]:checked");
};
// every step of this route unticked, after asking (a tabbed guide: the tab's own; the other tabs' ticks stay)
document.addEventListener("click", async e => {
  const clear = e.target.closest("[data-steps-clear]");
  if (!clear || readOnlyBlocks()) return;
  const route = clear.closest(".gd-route"), tabbed = !!document.querySelector(".gd-tabs");
  const boxes = [...route.querySelectorAll("[data-step]:checked")];
  if (!boxes.length || !await ask({ title: `Uncheck all ${boxes.length} steps ticked in this ${tabbed ? "tab" : "guide"}?`, ok: "Uncheck all", danger: true, focus: "cancel" })) return;
  const id = guideId(), done = ticked(id);
  for (const b of boxes) { b.checked = false; b.closest(".gd-step").classList.remove("ticked"); done.delete(+b.dataset.step); }
  try { if (done.size) localStorage.setItem(STORE(id), JSON.stringify([...done])); else localStorage.removeItem(STORE(id)); } catch {}
  stepsCount();
});

document.addEventListener("click", e => {
  const step = e.target.closest("[data-cap-step]");
  if (step) {
    if (readOnlyBlocks()) return;
    const box = step.parentElement, n = box.querySelector("[data-cap-rank]");
    n.textContent = Math.min(+box.dataset.max, Math.max(0, +n.textContent + +step.dataset.capStep));
    capChanged(step.closest(".gd-cap"));
    return;
  }
  const to = e.target.closest("[data-to]");
  if (to) {
    e.preventDefault();
    $(to.dataset.to)?.scrollIntoView({ behavior: "smooth" });
  }
  // a guide's tab: shown in place, the address keeping it (a reload or a shared link opens the same one)
  const tab = e.target.closest(".gd-tabs [data-tab]");
  if (tab) {
    for (const b of document.querySelectorAll(".gd-tabs [data-tab]")) b.setAttribute("aria-selected", b === tab);
    // (a shorter panel must not pull the page up under the pointer: it is padded to keep the scroll where it was)
    const y = window.scrollY;
    for (const p of document.querySelectorAll("[data-tab-panel]")) { p.hidden = p.dataset.tabPanel !== tab.dataset.tab; p.style.minHeight = ""; }
    const shown = document.querySelector("[data-tab-panel]:not([hidden])"), short = y + innerHeight - document.documentElement.scrollHeight;
    if (shown && short > 0) { shown.style.minHeight = `${shown.offsetHeight + short}px`; window.scrollTo(0, y); }
    const q = args(); q.set("tab", tab.dataset.tab);
    history.replaceState(null, "", `?${String(q).replace(/=(?=&|$)/g, "")}`);
  }
});
// a new guide starts at the top; a reload keeps the browser's scroll position
onRoute(() => render().then(() => window.scrollTo(0, 0)));
// (the health calculator's figures, once its block is on the page; and again when the picked character changes)
// (another character picked: the block is built afresh, name, picker and all; the same one changed, its rank: the
// figures only, so the page stays put under the pointer)
const hpFill = () => { for (const el of document.querySelectorAll(".gd-hp")) { const g = GUIDES.find(x => x.id === guideId()), ch = hpChar();
  if (g && el.dataset.char !== String(ch ? User.char().id : "")) { const fresh = document.createElement("div"); fresh.innerHTML = hpCalcHTML(JSON.parse(el.dataset.hpCalc), g); el.replaceWith(fresh.firstElementChild); }
  else if (ch) el.querySelector("[data-hp-lb] b").textContent = Math.min(+JSON.parse(el.dataset.hpCalc).lbMax, ch.lb); }
  for (const el of document.querySelectorAll(".gd-hp")) hpUpdate(el); };
addEventListener("userchange", hpFill);
// the progress changed (a vanquish ticked here or on another tab): the keyed maps show it
// a tick, or another tab's change: the keyed maps' colours and their rows follow, in place (the ticks themselves are
// common.js's; the maps and ways stay as drawn)
function refreshKeyed() {
  const kept = !User.broken();
  for (const box of document.querySelectorAll(".gd-keyed[data-keyed]")) {
    const { areas, pass } = JSON.parse(box.dataset.keyed), gray = id => pass.includes(id) || (kept && User.vanquished(id));
    const tints = Object.fromEntries(areas.map((id, i) => [id, gray(id) ? GRAY : LEGEND[i % LEGEND.length]]));
    for (const tr of box.querySelectorAll("tr[data-area]")) { const id = +tr.dataset.area, v = kept && User.vanquished(id), walk = "walk" in tr.dataset;
      tr.classList.toggle("gray", walk || v);
      tr.querySelector("td.a i").style.background = tints[id];
      tr.querySelector("td.a small").textContent = v && !walk ? "vanquished" : ""; }
    // (a legend list the same: its colour swatch and its "vanquished")
    for (const li of box.querySelectorAll("li[data-area]")) { const id = +li.dataset.area, v = kept && User.vanquished(id), walk = "walk" in li.dataset;
      li.classList.toggle("gray", walk || v);
      li.querySelector("i").style.background = tints[id];
      const sm = li.querySelector("small.vq"); if (sm) sm.textContent = v ? "vanquished" : ""; }
    const view = box.querySelector(".gmap")?.mapView;
    if (view) { view.tints = tints; view.draw(); }
  }
}
addEventListener("userchange", refreshKeyed);
render();
})();

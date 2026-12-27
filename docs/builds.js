"use strict";
(() => {  // (a scope of its own: the page's names stay out of the other scripts' way; not indented)

const { teams: TEAMS, singles: SINGLES = [], players: PLAYERS = [] } = BUILDDATA;
const BUILD = BUILDS;
const MODE_HINT = { Fight: "Fight: attacks what you target and what attacks the party",
  Guard: "Guard: fights only to defend the party", Avoid: "Avoid: stays out of combat" };
const attrProf = id => SKILLDATA.attributes[id]?.profession;

for (const b of BUILD.values()) {
  try { b._bar = TemplateCode.decode(b.code); } catch { b._bar = null; }
  b._profs = b._bar ? [...b._bar.professions] : [];
  // a bar with nothing of its primary profession (no skill, no attribute) fits any primary: "Any/Paragon"
  if (b._bar && !b._bar.skills.some(id => SKILLS[id]?.profession === b._profs[0])
    && !b._bar.attributes.some(a => attrProf(a.id) === b._profs[0])) b._profs[0] = 0;
}

// always two icon slots wide, so build names line up whether or not a build has a secondary profession;
// an "Any" primary shows the grey any-profession icon; a missing secondary shows nothing
const shownProfs = b => b._profs.filter((p, i) => p || i === 0);
const profIcons = b => `<span class="bd-pi">${shownProfs(b).map(p => `<img class="bd-prof" src="${profImg(p)}" alt="" title="${p ? PROFS[p] : "Any"}">`).join("")}</span>`;
// "Any" for an any-primary bar; no secondary is simply left out ("Monk", not "Monk / Any")
const profText = b => shownProfs(b).map(p => (p ? PROFS[p] : "Any")).join(" / ");

// the player's tag, or a hero's behaviour when the build sets one
const modeHTML = b => (b.role === "You" ? '<span class="bd-mode you">You</span>'
  : b.mode ? `<span class="bd-mode ${b.mode.toLowerCase()}" title="${esc(MODE_HINT[b.mode])}">${esc(b.mode)}</span>` : "");

// attributes with their rune bonuses ("Communing 12+3+1"), then the insignia
const attrsHTML = b => byRank(b._bar?.attributes || [], b.runes).map(a => {
  const name = ATTRIBUTES[a.id] || "", runes = b.runes?.[a.id];
  return `<span>${esc(name)} ${a.rank}${runes ? `+${esc(runes)}` : ""}</span>`;
}).join("") + (insignia(b) ? `<span class="bd-ins">${esc(insignia(b))}</span>` : "");
// the armor insignia, from the build or its gear notes ("Blessed on every piece" reads "Blessed")
const insignia = b => (b.insignia || b.gear?.insignias || "").replace(/ on every piece$/, "");

function barHTML(b) {
  if (!b._bar) return '<p class="dim">This template code could not be read.</p>';
  return `<div class="bd-bar">${b._bar.skills.map(id => {
    const s = SKILLS[id];
    return s ? `<a class="bd-skill${s.elite ? " elite" : ""}" href="${HREF.skill(id)}" title="${esc(s.name)}" style="--pc:${profVar(s.profession)}">
      <img src="img/skills/${id}.jpg" alt="" loading="lazy" onerror="this.remove()"><span>${esc(s.name)}</span></a>` : `<span class="bd-skill bd-none"><i class="bd-noskill">?</i><span>Empty</span></span>`;
  }).join("")}</div>`;
}

// a team's builds in party order, identical bars once with how many there are
function grouped(t) {
  const groups = new Map();
  for (const b of t.builds.map(id => BUILD.get(id)).filter(Boolean)) {
    const g = groups.get(b.code);
    if (g) g.n++; else groups.set(b.code, { b, n: 1 });
  }
  return [...groups.values()];
}
const countHTML = n => (n > 1 ? `<span class="bd-count" title="${n} heroes run this bar">×${n}</span>` : "");

function buildHTML({ b, n }, i) {
  const g = b.gear || {};
  const gear = [["Runes", g.runes], ["Weapons", (g.weapons || []).join("; ")]]
    .filter(([, v]) => v).map(([k, v]) => `<li><span class="dim">${k}</span> ${esc(v)}</li>`).join("");
  return `<section class="bd-card" id="card-${i + 1}" style="--pc:${profVar(b._profs[0])}">
    <header>
      ${i == null ? "" : `<span class="bd-num">${i + 1}</span>`}${profIcons(b)}
      <div class="bd-title"><h3>${esc(b.name)}${countHTML(n)}</h3><span class="dim">${esc(profText(b))}</span></div>
      ${modeHTML(b)}
    </header>
    <p class="bd-sum">${esc(b.summary)}</p>
    ${barHTML(b)}
    <div class="bd-attrs">${attrsHTML(b)}</div>
    ${gear ? `<ul class="bd-gear">${gear}</ul>` : ""}
    ${b.notes ? `<p class="bd-note dim">${esc(b.notes)}</p>` : ""}
    <div class="bd-actions">
      <a href="${esc(builderHref(b))}">Open in builder →</a>
      <button class="link" data-copy="${esc(b.code)}">Copy code</button>
      <code>${esc(b.code)}</code>
    </div>
  </section>`;
}

// every member's bar, one row each, linking to its build's card (identical bars share a card)
function overviewHTML(builds, groups) {
  const card = b => groups.findIndex(g => g.b.code === b.code) + 1;
  return `<section class="bd-overview">${builds.map((b, i) => `<div class="bd-orow" style="--pc:${profVar(b._profs[0])}">
    <span class="bd-num">${i + 1}</span>
    <a class="bd-oname" href="#card-${card(b)}" data-card="card-${card(b)}">${profIcons(b)}<span>${esc(b.name)}</span></a>
    ${modeHTML(b) || "<span></span>"}
    <div class="bd-obar">${(b._bar?.skills || []).map(id => {
      const s = SKILLS[id];
      return s ? `<a href="${HREF.skill(id)}" title="${esc(s.name)}" class="${s.elite ? "elite" : ""}"><img src="img/skills/${id}.jpg" alt="${esc(s.name)}" loading="lazy"></a>` : '<i class="bd-noskill" title="Empty slot">?</i>';
    }).join("")}</div>
    <a class="bd-obuilder" href="${esc(builderHref(b))}" title="Open in builder">Builder →</a>
  </div>`).join("")}</section>`;
}

function areaLink(t) {
  const parts = [];
  if (t.area) parts.push(LINK.area(t.area));
  if (t.mission && MISSIONS[t.mission]) parts.push(LINK.mission(t.mission, "mission details"));
  return parts.join(" · ");
}

function teamHTML(t) {
  const builds = t.builds.map(id => BUILD.get(id)).filter(Boolean);
  const groups = grouped(t);
  return `<p class="back"><a href="?">← All builds</a></p>
    <div class="bd-head">
      <h2>${esc(t.name)}</h2>
      <p>${esc(t.summary)}${t.guide && !t.usage ? ` <a href="guides?${esc(t.guide)}">The full guide →</a>` : ""}</p>
      <div class="bd-facts">
        ${t.area ? `<span><span class="dim">Where</span> ${areaLink(t)}</span>` : ""}
        ${t.mode ? `<span><span class="dim">Mode</span> ${esc(t.mode)}</span>` : ""}
        <span><span class="dim">Party</span> ${builds.length}</span>
      </div>
      ${t.yields ? `<p class="bd-yield"><span class="dim">Yields</span> ${esc(t.yields)}</p>` : ""}
      <div class="bd-tags">${(t.tags || []).map(x => `<span class="tag">${esc(x)}</span>`).join("")}</div>
    </div>
    ${overviewHTML(builds, groups)}
    <div class="bd-grid">${groups.map(buildHTML).join("")}</div>
    ${t.usage ? `<section class="lbox bd-usage"><h4>How to run it</h4><ol>${t.usage.map(u => `<li>${esc(u)}</li>`).join("")}</ol>
      ${t.guide ? `<p><a href="guides?${esc(t.guide)}">The full guide →</a></p>` : ""}</section>` : ""}
    ${t.source ? `<p class="dim bd-src">${esc(t.source.note || "From")} <a href="${esc(t.source.url)}" target="_blank" rel="noopener">${esc(t.source.name)}</a>, CC BY-NC-SA 2.5; shortened and reworded.</p>` : ""}`;
}

// a bar as a row of small icons, empty slots as "?"
const miniBar = b => (b._bar?.skills || []).map(id => (SKILLS[id]
  ? `<img src="img/skills/${id}.jpg" alt="" loading="lazy" title="${esc(SKILLS[id].name)}"${SKILLS[id].elite ? ' class="elite"' : ""}>`
  : '<i class="bd-noskill" title="Empty slot">?</i>')).join("");

// player and hero builds, each list narrowed to one profession (their primary) on its own
const listProf = { players: null, singles: null };
function singlesHTML(key, title, ids) {
  const all = ids.map(id => BUILD.get(id)).filter(Boolean);
  if (!all.length) return "";
  const profs = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 0].filter(p => all.some(b => b._profs[0] === p));
  const chips = `<div class="profs bd-sprofs">${profs.map(p => `<button class="prof-chip" data-list="${key}" data-sprof="${p}" aria-pressed="${p === listProf[key]}" style="--c:${profVar(p)}">${p ? PROFS[p] : "Any"}</button>`).join("")}</div>`;
  const rank = b => b._profs[0] || 99;
  const shown = all.filter(b => !listProf[key] || b._profs[0] === listProf[key])
    .sort((x, y) => rank(x) - rank(y) || cmpStr(x.name, y.name));
  return `<h2 class="bd-section">${title}</h2>${chips}<div class="bd-singles">${shown.map(b =>
    // (the row a link to the build, its code copied by the icon at its right)
    `<div class="bd-single" style="--pc:${profVar(b._profs[0])}"><a class="bd-slink" href="${buildHref(b.id)}">
      <span class="bd-sname">${profIcons(b)}<b>${esc(b.name)}</b></span>
      ${modeHTML(b) || "<span></span>"}
      <span class="bd-ebar">${miniBar(b)}</span>
    </a><button type="button" class="bd-copyp" data-copy="${esc(b.code)}" title="Copy its template code" aria-label="Copy ${esc(b.name)}'s template code">${COPY_ICON}</button></div>`).join("")}</div>`;
}

function singleHTML(b) {
  return `<p class="back"><a href="?">← All builds</a></p>
    <div class="bd-one">${buildHTML({ b, n: 1 }, null)}</div>
    ${b.source ? `<p class="dim bd-src">From <a href="${esc(b.source.url)}" target="_blank" rel="noopener">${esc(b.source.name)}</a>, CC BY-NC-SA 2.5; shortened and reworded.</p>` : ""}`;
}

function indexHTML() {
  return `<h2 class="bd-section">Team builds</h2><div class="bd-index bd-teams">${TEAMS.map(t => {
    return `<a class="bd-entry" href="${buildHref(t.id)}">
      <h3>${esc(t.name)}</h3><p>${esc(t.summary)}</p>
      <div class="bd-ebars">${t.builds.map(id => BUILD.get(id)).filter(Boolean).map(b => `<div class="bd-ebar" title="${esc(b.name)}"><span class="bd-eprofs">${profIcons(b)}</span>${miniBar(b)}</div>`).join("")}</div>
      <div class="bd-tags">${(t.tags || []).map(x => `<span class="tag">${esc(x)}</span>`).join("")}</div>
    </a>`;
  }).join("")}</div>${singlesHTML("players", "Player builds", PLAYERS)}${singlesHTML("singles", "Hero builds", SINGLES)}`;
}

// the builds' ids before they were short names, as older links have them (builds#team=gom-afk)
const OLD_IDS = {"pl-hundred": "100b", "pl-dragon": "dragon", "pl-tao": "tao", "pl-expertise": "expertise", "pl-prot": "prot", "pl-ua": "ua", "pl-echo-ss": "echoss", "pl-esurge": "playeresurge", "pl-panic": "panic", "pl-ap": "ap", "pl-invoke": "invoke", "pl-daggers": "daggers", "pl-sos": "sos", "pl-hr": "hr", "pl-imbagon": "imbagon", "pl-vos": "vos", "pl-sws": "sws", "pl-barrage": "barrage", "run-w": "wrun", "run-d": "drun", "run-a": "arun", "run-r": "rrun", "hero-air": "hero-e-air", "hero-orders": "hero-e-orders", "hero-fire": "hero-e-fire", "hero-bm": "hero-r-bm", "hero-spear": "hero-p-spear", "hero-motivation": "hero-p-motivation", "hero-prot": "hero-mo-prot", "hero-heal": "hero-mo-heal", "hero-runner": "hero-p-runner", "hero-illusion": "hero-me-illusion", "hero-ss": "hero-n-ss", "hero-devona": "hero-w-devona", "hero-daggers": "hero-a-daggers", "hero-wounding": "hero-d-wounding", "hero-vow": "hero-d-vow", "hero-volley": "hero-r-volley", "hero-daggerpet": "hero-r-daggerpet", "hero-hundred": "hero-w-hundred", "hero-endurance": "hero-w-endurance", "hero-stance": "hero-w-stance", "zos-sogm": "luxsogm", "zos-sos": "luxsos", "zos-bip": "luxbip", "zos-mm": "luxmm", "zos-esurge": "luxesurge", "zos-esurge-rez": "luxrez", "gom-player": "gomplayer", "gom-signets": "gomkeystone", "gom-bonder": "gombonder1", "gom-healer": "gombonder2", "meta-st": "st", "meta-bip": "bip", "meta-mm": "mm", "meta-esurge": "esurge", "afk-luxon-faction": "luxafk", "gom-afk": "gomafk"};
// the list, a team (builds?meta), or one build (builds?100b), as the address says
function render() {
  const h = args(), old = OLD_IDS[h.get("team") || h.get("build")];
  if (old) { go(buildHref(old), true); return; }
  const id = [...h.keys()][0];
  const t = TEAMS.find(x => x.id === id);
  const b = !t && [...SINGLES, ...PLAYERS].includes(id) ? BUILD.get(id) : null;
  $("index").hidden = !!(t || b);
  $("team").hidden = !(t || b);
  if (t || b) {
    $("team").innerHTML = t ? teamHTML(t) : singleHTML(b);
    document.title = `${(t || b).name} · GW Builds`;
    window.scrollTo(0, 0);
  } else {
    $("index").innerHTML = indexHTML();
    document.title = "GW Builds";
  }
}

document.addEventListener("click", e => {
  const chip = e.target.closest("[data-sprof]");
  if (chip) {
    const key = chip.dataset.list;
    listProf[key] = listProf[key] === +chip.dataset.sprof ? null : +chip.dataset.sprof;
    $("index").innerHTML = indexHTML();
    return;
  }
  // the address names the team, so a jump to a card scrolls instead of changing it
  const card = e.target.closest("[data-card]");
  if (card) { e.preventDefault(); $(card.dataset.card)?.scrollIntoView({ behavior: "smooth", block: "start" }); }
});
onRoute(render);
render();
})();

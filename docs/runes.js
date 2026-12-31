"use strict";
// Runes: a way to write a rune down, tried on a bag of them (a work in progress). A rune has a type; three types (attribute, vigor,
// absorption) have a tier, 1 minor, 2 major, 3 superior; an attribute rune names its attribute, by the game's id. Its
// health and its colour follow from the type and the tier. Two things can be off, each on its own: a major attribute
// rune from before the 2006 change still takes 50 health, not 35 (prenerf: true, on those only); and a rune can show
// a colour that isn't its tier's (wrongColor).
//   { type: "attribute", attribute: 6, tier: 2 }                                      a major rune of Soul Reaping
//   { type: "attribute", attribute: 6, tier: 2, prenerf: true, wrongColor: "blue" }   an old one, in blue
// The list is kept in this browser only, under its own key: it is no part of the progress, nor of a backup.
(() => {
  const KEY = "gw-xp-runes";
  const TYPES = { attribute: "Attribute", vigor: "Vigor", absorption: "Absorption", vitae: "Vitae", attunement: "Attunement", clarity: "Clarity", purity: "Purity", recovery: "Recovery", restoration: "Restoration" };
  const TIERED = ["attribute", "vigor", "absorption"], TIERS = ["", "Minor", "Major", "Superior"], COLORS = ["blue", "purple", "gold"];
  // (the attributes a rune can be of: a profession's own, by the game's ids; the title tracks aside)
  const ATTRS = Object.entries(SKILLDATA?.attributes || {}).filter(([, a]) => a.profession >= 1 && a.profession <= 10).map(([id, a]) => ({ id: +id, name: a.name, prof: a.profession }));
  const attr = id => ATTRS.find(a => a.id === id);
  // short names for the attributes, by attribute id (so far used only here)
  const SHORT = { 0: "FC", 1: "Illu", 2: "Dom", 3: "Insp", 4: "Blood", 5: "Death", 6: "SR", 7: "Curses", 8: "Air", 9: "Earth", 10: "Fire", 11: "Water", 12: "ES",
    13: "Heal", 14: "Smite", 15: "Prot", 16: "DF", 17: "Str", 18: "Axe", 19: "Hammer", 20: "Sword", 21: "Tactics", 22: "BM", 23: "Exp", 24: "WS", 25: "Marks",
    29: "Dagger", 30: "DA", 31: "SA", 32: "Comm", 33: "Resto", 34: "Chan", 35: "Crit", 36: "SP", 37: "Spear", 38: "Cmd", 39: "Motiv", 40: "Lead",
    41: "Scythe", 42: "Wind", 43: "EP", 44: "Myst" };
  // each profession's primary attribute, by attribute id
  const PRIMARY = [0, 6, 12, 16, 17, 23, 35, 36, 40, 44];
  const isPrimary = r => r.type === "attribute" && PRIMARY.includes(r.attribute);
  const short = id => SHORT[id] || attr(id)?.name || "?";
  // what follows from the type and the tier: the health it gives or takes, its colour, what it does
  // (a rune from before the change, worked out: one with the old health, or one in a colour that isn't its tier's)
  const isPrenerf = r => !!(r.prenerf || r.wrongColor);
  const canPrenerf = r => r.type === "attribute" && r.tier === 2;
  const usualHealth = r => (r.type === "attribute" ? [0, 0, -35, -75][r.tier] : r.type === "vigor" ? [0, 30, 41, 50][r.tier] : r.type === "vitae" ? 10 : 0);
  const healthOf = r => (r.prenerf ? -50 : usualHealth(r));
  const colorOf = r => (TIERED.includes(r.type) ? COLORS[r.tier - 1] : r.type === "vitae" || r.type === "attunement" ? "blue" : "purple");
  const profOf = r => (r.type === "attribute" ? attr(r.attribute)?.prof || 0 : r.type === "absorption" ? 1 : 0);
  const nameOf = r => `${profOf(r) ? `${PROFS[profOf(r)]} ` : ""}Rune of ${TIERED.includes(r.type) ? `${TIERS[r.tier]} ` : ""}${r.type === "attribute" ? attr(r.attribute)?.name || "?" : TYPES[r.type]}`;
  // the same without its profession (its picture says that) and with the attribute's short name
  const briefOf = r => `${TIERED.includes(r.type) ? `${TIERS[r.tier]} ` : ""}${r.type === "attribute" ? short(r.attribute) : TYPES[r.type]}`;
  const signed = v => (v > 0 ? `+${v}` : v < 0 ? `−${-v}` : "0");

  // (the form is always there, above the table. With no row picked it holds a draft, which Add puts in the table,
  // the form keeping what it says for the next one; with a row picked it holds that rune, changed as the fields are)
  let runes = [], cur = -1, draft = { type: "attribute", tier: 1 };
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify({ runes: runes.slice(0, runes.reduce((n, r, i) => (r ? i + 1 : n), 0)) })); } catch { /* storage blocked: kept for this visit only */ } };
  // (a rune as it is written: only the keys its type has; prenerf on a major attribute rune only, wrongColor only
  // when it isn't the usual one, unsalvaged only when it is still in its armor piece)
  const tidy = r => { const t = { type: TYPES[r.type] ? r.type : "attribute" };
    if (TIERED.includes(t.type)) t.tier = [1, 2, 3].includes(r.tier) ? r.tier : 1;
    if (t.type === "attribute") t.attribute = attr(r.attribute) ? r.attribute : ATTRS[0]?.id;
    if (r.prenerf && canPrenerf(t)) t.prenerf = true;
    if (COLORS.includes(r.wrongColor) && r.wrongColor !== colorOf(t)) t.wrongColor = r.wrongColor;
    if (r.unsalvaged) t.unsalvaged = true;
    return t; };
  draft = tidy(draft);
  // (the slots: a rune or nothing in each, eight to a row, eight rows; more rows only if the runes need them, under the last
  // rune; runes kept as a plain list, from before the slots, are read as the first ones)
  const ACROSS = 8;
  const fit = () => { let last = -1; runes.forEach((r, i) => { if (r) last = i; }); const rows = Math.max(8, Math.floor(last / ACROSS) + 1); runes.length = rows * ACROSS; for (let i = 0; i < runes.length; i++) runes[i] = runes[i] || null; };
  try { const o = JSON.parse(localStorage.getItem(KEY)); if (Array.isArray(o?.runes)) runes = o.runes.map(r => (r ? tidy({ ...r, prenerf: r.prenerf || r.health === -50, wrongColor: r.wrongColor || r.color }) : null)); } catch { /* nothing kept, or not ours */ }
  fit();

  const el = $("xr");
  // a rune's picture: its profession's (or the common one), by its tier, whatever colour it shows; an armor piece while it is unsalvaged (one with no tier:
  // the tier its usual colour is of)
  const shownColor = r => r.wrongColor || colorOf(r);
  const icon = r => r.unsalvaged ? "img/runes/salvage-armor.png" : `img/runes/${profOf(r) ? PROFS[profOf(r)].toLowerCase() : "all"}-${{ blue: "minor", purple: "major", gold: "superior" }[colorOf(r)]}.png`;
  // its hover, as the game shows an item: its name in its colour, then what it does, a line each
  const CONDS = { clarity: ["Blind", "Weakness"], purity: ["Disease", "Poison"], recovery: ["Dazed", "Deep Wound"], restoration: ["Bleeding", "Crippled"] };
  const lines = r => (r.type === "attribute" ? (healthOf(r) ? [`Health ${signed(healthOf(r))}`] : [])
    : r.type === "vigor" ? [`Health ${signed(healthOf(r))}`] : r.type === "absorption" ? [`Physical −${r.tier}`] : r.type === "attunement" ? ["Energy +2"] : r.type === "vitae" ? ["Health +10"]
    : [CONDS[r.type].join(", ")]);
  const pc = r => (profOf(r) ? `var(--p-${PROFS[profOf(r)].toLowerCase()})` : "var(--gray)");
  const hover = r => `<div class="xr-tt" style="--xr-pc:${pc(r)}"><b class="xr-${shownColor(r)}">${esc(briefOf(r))}</b>${lines(r).map(l => `<span>${esc(l)}</span>`).join("")}${isPrenerf(r) ? `<i>Pre-nerf</i>` : ""}${r.unsalvaged ? `<i>Unsalvaged</i>` : ""}</div>`;
  const slot = (r, i) => `<div class="xr-slot${r ? " xr-has" : ""}${i === cur ? " xr-cur" : ""}" data-xr="${i}"${r ? ` style="--xr-pc:var(${{ blue: "--energy", purple: "--q-skill", gold: "--elite" }[shownColor(r)]})"` : ""}>${r ? `<img src="${icon(r)}" alt="${esc(nameOf(r))}" draggable="true" data-tip-html="${esc(hover(r))}" data-tip-wide>${isPrimary(r) ? `<span class="xr-star" aria-label="Primary attribute">★</span>` : ""}` : ""}</div>`;
  // the same slot written out: what the hover says, in place of the picture
  const card = (r, i) => `<div class="xr-slot xr-card${i === cur ? " xr-cur" : ""}" data-xr="${i}"${r ? ' draggable="true"' : ""}>${r ? hover(r) : ""}</div>`;
  const pick = (id, label, opts, val) => `<label>${label} <select id="${id}">${opts.map(([v, t, g]) => (g ? `<optgroup label="${esc(t)}">${g.map(([v2, t2]) => `<option value="${v2}"${String(v2) === String(val) ? " selected" : ""}>${esc(t2)}</option>`).join("")}</optgroup>`
    : `<option value="${v}"${String(v) === String(val) ? " selected" : ""}>${esc(t)}</option>`)).join("")}</select></label>`;
  const editor = r => `<div class="xr-edit"><b class="xr-name xr-${shownColor(r)}"><img src="${icon(r)}" alt="">${esc(briefOf(r))}</b>
    <div class="xr-fields">${pick("xr-type", "Type", Object.entries(TYPES), r.type)}
      ${TIERED.includes(r.type) ? pick("xr-tier", "Tier", [[1, "1 Minor"], [2, "2 Major"], [3, "3 Superior"]], r.tier) : ""}
      ${r.type === "attribute" ? pick("xr-attr", "Attribute", PROFS.slice(1).map((name, i) => [0, name, ATTRS.filter(a => a.prof === i + 1).map(a => [a.id, a.name])]), r.attribute) : ""}
      ${canPrenerf(r) ? `<label>Pre-nerf health <span class="xr-check"><input type="checkbox" id="xr-prenerf"${r.prenerf ? " checked" : ""}> −50, not −35</span></label>` : ""}
      ${pick("xr-color", "Wrong colour", [["", `No (${colorOf(r)})`], ...COLORS.filter(c => c !== colorOf(r)).map(c => [c, c])], r.wrongColor || "")}
      <label>Unsalvaged <span class="xr-check"><input type="checkbox" id="xr-unsalv"${r.unsalvaged ? " checked" : ""}> still in its armor</span></label></div>
    <div class="xr-btns"><button type="button" class="u-btn" id="xr-add">+ Add</button><button type="button" class="u-btn danger" id="xr-del"${cur >= 0 ? "" : " disabled"}>Remove</button></div>
    <div class="xr-hint dim">${cur >= 0 ? "Changing the rune picked: click it again to let go. Add puts a copy in the next free slot." : "Click a rune to change it."}</div></div>`;
  const draw = () => { el.innerHTML = `${editor(runes[cur] || draft)}<div class="xr-bags"><div class="xr-bag" style="--xr-across:${ACROSS}">${runes.map(slot).join("")}</div>
    <div class="xr-bag xr-cards">${runes.map(card).join("")}</div></div>`; };

  el.addEventListener("click", e => {
    if (e.target.closest("#xr-add")) { draft = { ...(runes[cur] || draft) }; let at = runes.indexOf(null); if (at < 0) at = runes.length; runes[at] = { ...draft }; cur = -1; fit(); save(); return draw(); }
    if (e.target.closest("#xr-del")) { draft = { ...runes[cur] }; runes[cur] = null; cur = -1; fit(); save(); return draw(); }
    const s = e.target.closest("[data-xr]"); if (s && runes[+s.dataset.xr]) { if (cur === +s.dataset.xr) { draft = { ...runes[cur] }; cur = -1; } else cur = +s.dataset.xr; draw(); }
  });
  // (a field changed: the rune is written again from what the fields say)
  el.addEventListener("change", e => { const r = runes[cur] || draft; if (!e.target.closest(".xr-edit")) return;
    const v = id => $(id)?.value;
    const now = tidy({ type: v("xr-type"), tier: +v("xr-tier") || r.tier, attribute: v("xr-attr") != null ? +v("xr-attr") : r.attribute, prenerf: !!$("xr-prenerf")?.checked, wrongColor: v("xr-color"), unsalvaged: !!$("xr-unsalv")?.checked });
    if (cur >= 0) runes[cur] = now; else draft = now;
    save(); draw(); });
  // dragging: a rune dropped on a slot goes there; on a rune, the two change places. The one picked stays picked
  let from = -1;
  el.addEventListener("dragstart", e => { const s = e.target.closest("[data-xr]"); if (!s || !runes[+s.dataset.xr]) return; from = +s.dataset.xr; e.dataTransfer.effectAllowed = "move"; e.dataTransfer.setData("text/plain", String(from)); s.classList.add("xr-from"); });
  el.addEventListener("dragover", e => { const s = e.target.closest("[data-xr]"); if (s && from >= 0) { e.preventDefault(); e.dataTransfer.dropEffect = "move"; for (const x of el.querySelectorAll(".xr-over")) if (x !== s) x.classList.remove("xr-over"); s.classList.add("xr-over"); } });
  el.addEventListener("dragend", () => { from = -1; for (const x of el.querySelectorAll(".xr-over, .xr-from")) x.classList.remove("xr-over", "xr-from"); });
  el.addEventListener("drop", e => { const s = e.target.closest("[data-xr]"); if (!s || from < 0) return; e.preventDefault(); const to = +s.dataset.xr, a = from; from = -1;
    if (to !== a) { [runes[a], runes[to]] = [runes[to], runes[a]]; cur = cur === a ? to : cur === to ? a : cur; fit(); save(); } draw(); });
  draw();
})();

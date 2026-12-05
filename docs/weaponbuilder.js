/* ---------- the weapon builder ({weaponBuilder: true} in a guide; data/weaponmods.js) ----------
   Pick a kind of weapon, inscribable or OS, and what goes in each of its slots: the weapon is shown as the game
   describes it. Each slot lists what fits, and, folded under it, what doesn't and where that goes instead. A change of
   kind takes off what no longer fits, and says so. The weapon is kept in this browser; with none kept it starts from the first ready-made. */
const WB = data("GW_WEAPON_MODS");
// (a ready-made may ask for another attribute than its kind's usual one: attr)
const wbKind = s => ({ ...WB.kinds.find(k => k.id === s.kind), ...(s.attr ? { attr: s.attr } : {}) });
const wbFits = (list, k) => list.includes(k.id) || list.includes(k.group);
// the slots a weapon has, by its kind and whether it is OS: [key, its title, the list it picks from, which of them fit]
// (an OS wand, focus item or shield: no mod at all, and two built-in bonuses)
function wbSlots(s) {
  const k = wbKind(s), off = k.group !== "martial" && k.group !== "staff", out = [];
  if (!(s.os && off)) {
    if (k.parts[0]) out.push(["prefix", `Prefix: ${k.parts[0]}`, WB.prefixes, p => wbFits(p.fits, k)]);
    out.push(["suffix", `${k.parts[0] ? "Suffix" : "Mod"}: ${k.parts[1]}`, WB.suffixes, p => wbFits(p.fits, k)]);
  }
  if (!s.os) out.push(["b1", "Inscription", WB.bonuses, b => wbFits(b.insc, k)]);
  else if (!off) out.push(["b1", "Built-in bonus", WB.bonuses, b => wbFits(b.os, k)]);
  else out.push(["b1", "First built-in bonus", WB.bonuses, b => wbFits(b.os, k)], ["b2", "Second built-in bonus", WB.bonuses, b => wbFits(b.os, k)]);
  return out;
}
const wbFill = (t, k) => t.replace("{attr}", k.attr).replace("{vamp}", ["hammer", "bow", "scythe"].includes(k.id) ? 5 : 3);
// a pick's name, as its list shows it: a prefix or suffix by its name, an inscription in its quotes, a built-in bonus
// with no inscription by its first line
const wbName = (o, k) => (o.n ? `"${o.n}"` : wbFill(o.name || o.lines[0], k));
// where something goes, for what doesn't fit here
const WB_PLURAL = { martial: "martial weapons", staff: "staves", wand: "wands", focus: "focus items", shield: "shields", axe: "axes", sword: "swords", hammer: "hammers", bow: "bows", daggers: "daggers", scythe: "scythes", spear: "spears" };
const wbList = a => { const w = a.map(x => WB_PLURAL[x]); return w.length > 1 ? `${w.slice(0, -1).join(", ")} and ${w[w.length - 1]}` : w[0]; };
const wbWhere = o => (o.fits ? `Fits ${wbList(o.fits)}`
  : [o.insc.length ? `An inscription for ${wbList(o.insc)}` : "No inscription gives it", o.os.length ? `built in on OS ${wbList(o.os)}` : "never built in"].join("; "));

// the picks that no longer fit come off; what came off is told once
function wbClean(s) {
  const slots = wbSlots(s), k = wbKind(s), off = [];
  for (const key of ["prefix", "suffix", "b1", "b2"]) {
    if (s[key] == null) continue;
    const slot = slots.find(x => x[0] === key), list = key === "prefix" ? WB.prefixes : key === "suffix" ? WB.suffixes : WB.bonuses, o = list[s[key]];
    if (slot && slot[3](o) && !(key === "b2" && s.b1 === s.b2)) continue;
    const kn = k.name.toLowerCase();
    off.push(`${wbName(o, k)}: ${slot ? (key === "b2" && s.b1 === s.b2 ? "already the first bonus" : wbWhere(o).replace(/^./, c => c.toLowerCase()))
      : key === "b2" ? "one bonus only here" : key === "prefix" && !k.parts[0] ? `no prefix on a ${kn}` : `an OS ${kn} takes no mod`}`);
    s[key] = null;
  }
  s.off = off;
  return s;
}
// a ready-made, by the names it is written with
function wbReady(r) {
  const find = (list, name) => { const i = list.findIndex(o => (o.n || o.id || o.name) === name); return i < 0 ? null : i; };
  return { kind: r.kind, attr: r.attr, os: !!r.os, prefix: find(WB.prefixes, r.prefix), suffix: find(WB.suffixes, r.suffix), b1: find(WB.bonuses, r.b1), b2: find(WB.bonuses, r.b2), off: [], open: {} };
}
// a weapon by chance: any kind, OS or not, every slot filled (the prefix left empty now and then)
function wbRandom() {
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const s = { kind: pick(WB.kinds).id, os: Math.random() < 0.4, prefix: null, suffix: null, b1: null, b2: null, off: [], open: {} };
  for (const [key, , list, fits] of wbSlots(s)) {
    const can = list.map((o, i) => i).filter(i => fits(list[i]) && !(key === "b2" && i === s.b1));
    s[key] = key === "prefix" && Math.random() < 0.15 ? null : pick(can);
  }
  return s;
}

// the weapon as the game describes it: its name, its own lines, then each slot's lines with the slot named beside
function wbCard(s) {
  const k = wbKind(s), pre = s.prefix != null ? WB.prefixes[s.prefix] : null, suf = s.suffix != null ? WB.suffixes[s.suffix] : null;
  const b1 = s.b1 != null ? WB.bonuses[s.b1] : null, b2 = s.b2 != null ? WB.bonuses[s.b2] : null, slots = wbSlots(s);
  const name = [pre?.name, k.name, suf ? wbFill(suf.name, k) : ""].filter(Boolean).join(" ");
  const line = (t, from) => `<div class="wb-line">${esc(wbFill(t, k))}<small>${esc(from)}</small></div>`;
  const of = (o, from) => (o ? o.lines.filter(() => !o.dmg).map(t => line(t, from)).join("") : "");
  const req = `<span class="wb-req">(Requires 9 ${esc(k.attr)})</span>`;
  const base = [k.dmg ? `${pre?.dmg || k.type} Dmg: ${k.dmg} ${req}` : "", ...(k.base || []).map((t, i) => `${esc(t)}${!k.dmg && !i ? ` ${req}` : ""}`)].filter(Boolean);
  const has = key => slots.some(x => x[0] === key);
  return `<div class="wb-card">
    <div class="wb-name">${esc(name)}</div>
    ${base.map(t => `<div class="wb-line wb-base">${t}</div>`).join("")}
    ${s.os ? of(b1, "built in") + of(b2, "built in") : `<div class="wb-line wb-insc">Inscription: ${b1 ? esc(wbName(b1, k)) : "None"}</div>${of(b1, "inscription")}`}
    ${of(pre, k.parts[0] || "")}${of(suf, k.parts[1])}
    <div class="wb-kind">${s.os ? "OS" : "Inscribable"}${k.two ? ", two-handed" : ""}</div>
  </div>
  <p class="wb-rule">${esc(WB.rules[k.group][s.os ? "os" : "insc"])}</p>
  ${[!has("suffix") ? `No ${k.parts[1].toLowerCase()} goes on an OS one.` : ""].filter(Boolean).map(t => `<p class="wb-rule wb-no">${esc(t)}</p>`).join("")}
  ${s.off?.length ? `<div class="wb-off"><b>Came off</b>${s.off.map(t => `<div>${esc(t)}</div>`).join("")}</div>` : ""}`;
}
// a slot: what fits, each a button with its lines; folded under them, what doesn't fit and where it goes
function wbSlot(s, [key, title, list, fits]) {
  const k = wbKind(s), cur = s[key], other = key === "b1" ? s.b2 : key === "b2" ? s.b1 : null;
  // (in the list: the name and its lines in shorthand; one with no name of its own goes by the shorthand alone. The full
  // lines, and its note, on hover)
  const opt = (o, i) => { const sh = wbFill(o.s, { ...k, attr: k.attr.replace(/ (Magic|Mastery|Prayers)$/, "") }), named = o.n || o.name;
    const tip = [named ? "" : wbName(o, k), ...(named ? o.lines : o.lines.slice(1)).map(t => wbFill(t, k)), o.note || "", other === i ? "Already the other bonus" : ""].filter(Boolean).join("\n");
    return `<button type="button" class="wb-opt${cur === i ? " on" : ""}" data-wb-set="${key}:${i}"${other === i ? " disabled" : ""} data-tip="${esc(tip)}">
      <b>${esc(named ? wbName(o, k) : sh)}</b>${named ? `<span>${esc(sh)}</span>` : ""}</button>`; };
  const yes = list.map((o, i) => [o, i]).filter(([o]) => fits(o)), no = list.filter(o => !fits(o));
  return `<section class="wb-slot"><h4>${esc(title)} <span class="dim">${yes.length} fit</span></h4>
    <div class="wb-opts"><button type="button" class="wb-opt wb-none${cur == null ? " on" : ""}" data-wb-set="${key}:"><b>None</b></button>${yes.map(([o, i]) => opt(o, i)).join("")}</div>
    ${no.length ? `<details class="wb-unfit" data-wb-fold="${key}"${s.open?.[key] ? " open" : ""}><summary>${no.length} that can't go here</summary>
      <ul>${no.map(o => `<li><b>${esc(wbName(o, k))}</b> <span class="dim">${esc(wbWhere(o))}</span></li>`).join("")}</ul></details>` : ""}</section>`;
}
// three columns: the prefix on the left, the weapon in the middle with its inscription (or built-in bonus) under it, the
// suffix on the right. No prefix slot: the left says so. An OS wand, focus item or shield: its two bonuses on the sides
function wbBody(s) {
  const slots = wbSlots(s), get = key => { const x = slots.find(y => y[0] === key); return x ? wbSlot(s, x) : ""; };
  const two = slots.some(x => x[0] === "b2"), left = two ? get("b1") : get("prefix"), right = two ? get("b2") : get("suffix");
  const k = wbKind(s), none = `<section class="wb-slot wb-empty"><h4>Prefix</h4><p>No prefix slot: a ${esc(k.name.toLowerCase())} takes one mod, its ${esc(k.parts[1].toLowerCase())}.</p></section>`;
  return `<div class="wb-body"><div class="wb-col wb-left">${left || none}</div>
    <div class="wb-col wb-mid">${wbCard(s)}${two ? "" : get("b1")}</div><div class="wb-col wb-right">${right}</div></div>`;
}
// (inscribable or OS first, then the kinds: under OS the three that differ entirely, wand, focus item and shield, in
// another colour)
function wbInner(s) {
  return `<div class="wb-bar">
      <div class="wb-kinds"><button type="button" data-wb-os="0" aria-pressed="${!s.os}">Inscribable</button><button type="button" data-wb-os="1" aria-pressed="${!!s.os}">OS</button>
        <span class="wb-gap"></span><button type="button" class="wb-rand" data-wb-random>Random weapon</button></div>
      <div class="wb-kinds">${WB.kinds.map(k => { const odd = s.os && !["martial", "staff"].includes(k.group);
        return `<button type="button"${odd ? ' class="wb-odd" title="OS: up to two built-in bonuses, no mod"' : ""} data-wb-kind="${k.id}" aria-pressed="${k.id === s.kind}">${esc(k.name)}</button>`; }).join("")}</div>
      ${[["Ready-made, inscribable:", false], ["Ready-made, OS:", true]].map(([t, os]) => `<div class="wb-kinds wb-ready"><span class="dim">${t}</span>${
        WB.ready.map((r, i) => (!!r.os === os ? `<button type="button" data-wb-ready="${i}">${esc(r.name)}</button>` : "")).join("")}</div>`).join("")}
    </div>
    ${wbBody(s)}`;
}
// the weapon as built is kept in this browser (site memory, not the progress): its kind, attribute, OS and picks
const WB_KEY = "gw-weapon-builder";
function wbSaved() {
  try { const v = JSON.parse(localStorage.getItem(WB_KEY) || "null");
    if (!v || !WB.kinds.some(k => k.id === v.kind)) return null;
    const at = (list, i) => (Number.isInteger(i) && list[i] ? i : null);
    const s = wbClean({ kind: v.kind, attr: typeof v.attr === "string" ? v.attr : undefined, os: !!v.os, prefix: at(WB.prefixes, v.prefix), suffix: at(WB.suffixes, v.suffix), b1: at(WB.bonuses, v.b1), b2: at(WB.bonuses, v.b2), open: {} });
    s.off = []; return s;
  } catch { return null; }
}
function weaponBuilderHTML() {
  if (!WB) return "";
  const s = wbSaved() || wbReady(WB.ready.find(r => r.kind === "sword") || WB.ready[0]);
  return `<div class="wb" data-wb="${esc(JSON.stringify(s))}">${wbInner(s)}</div>`;
}
document.addEventListener("click", e => {
  const el = e.target.closest(".wb"), b = el && e.target.closest("button");
  if (!b) return;
  let s = JSON.parse(el.dataset.wb);
  for (const d of el.querySelectorAll("[data-wb-fold]")) (s.open ||= {})[d.dataset.wbFold] = d.open;
  if (b.dataset.wbKind) { s.kind = b.dataset.wbKind; delete s.attr; wbClean(s); }
  else if (b.dataset.wbOs) { s.os = b.dataset.wbOs === "1"; wbClean(s); }
  else if (b.dataset.wbSet) { const [key, i] = b.dataset.wbSet.split(":"); s[key] = i === "" ? null : +i; s.off = []; }
  else if ("wbRandom" in b.dataset) s = { ...wbRandom(), open: s.open };
  else if (b.dataset.wbReady) s = { ...wbReady(WB.ready[+b.dataset.wbReady]), open: s.open };
  else return;
  el.dataset.wb = JSON.stringify(s);
  try { const { kind, attr, os, prefix, suffix, b1, b2 } = s; localStorage.setItem(WB_KEY, JSON.stringify({ kind, attr, os, prefix, suffix, b1, b2 })); } catch { /* storage blocked */ }
  el.innerHTML = wbInner(s);
});

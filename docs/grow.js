"use strict";
/* A growth chart: a guide's (guides.js, its "grow" block) and My Characters' Storage tab (characters.js). Drawn by
   growHTML; every click on it handled here, the chart telling of it after ("growchange", on the chart, bubbling);
   growRead and growApply for a page that keeps what the chart shows. */
// a growth chart: one row a thing, its size at the start and after each step, the step's item and price on the arrow
// between; the last size of every row in one column, and a sum under them
// ({head: the three columns' headings, rows: [{icon | icons, name, cost, start, steps: [{icon, with, cost, n}], end,
//   lead: how many steps' room to leave empty before the start, so a later step stands under the same one in other rows,
//   (a step is said as what it adds, "+5", after its tick box: the row reads 5 + 5 + 5, its end the sum)
//   every step is a switch: off, its size and its price leave the row's end and the sum (a later step goes off with it, and
//   on brings the earlier ones back, unless the row is free: true, its steps each on their own); per: [n, word]: the line
//   under each size, n of that word for each one (a pane's 25 slots); nothing is kept: a reload shows every step on,
//   a row may be {variants: [row, row, ...]}: kinds of the same thing, the first shown, a click on its picture bringing the next,
//   (none: true on a kind: the slot left empty, its picture dimmed)
//   (plus: true on a row or a kind: its size is the sum's second part, as an options row's is)
//   (prices: false on the chart: no price shown but the sum's; sum.at: the step column its note stands under)
//   alt: true (another way to fill the row above: its end dimmed, and not in the sum),
//   options: [{icon, name, cost, n}] in place of start and steps (things to pick one of, not steps: the last one shown,
//   the arrows beside it step to the others, and the row's end and the sum follow; nothing is kept)}], sum: {name, note, n, plus: the pick's size, said apart after the rest: "60 + 20"; unit, plusUnit: a word under each}};
//  a size: a number, or [number, a line under it]; a cost: text, or parts [kind, amount]: "g" gold, "z" gold Zaishen
//  coins, "zs" silver ones, "$" the store's dollars, each in its own colour with its coin; any other kind is plain text)
function growHTML(grow) {
  const ic = src => (src ? `<img src="${esc(src)}" alt="" loading="lazy">` : "");
  const COIN = { g: ["gold", "Gold"], z: ["gold-zaishen-coin", "Gold Zaishen Coins"], zs: ["silver-zaishen-coin", "Silver Zaishen Coins"] };
  const part = ([k, n]) => (COIN[k] ? `<span class="gd-cost gd-cost-${k}" title="${COIN[k][1]}">${esc(n)}<img src="img/items/${COIN[k][0]}.png" alt=" ${COIN[k][1]}"></span>`
    : k === "$" ? `<span class="gd-cost gd-cost-usd" title="In the store">$${esc(n)}</span>` : text(n));
  const parts = c => (typeof c === "string" ? text(c) : c.map(part).join(" "));
  const cost = c => (c && grow.prices !== false ? `<small class="gd-grow-cost">${parts(c)}</small>` : ""), costData = c => ` data-cost="${esc(JSON.stringify(Array.isArray(c) ? c : []))}"`;
  const size = (n, cls) => `<b class="${cls}">${Array.isArray(n) ? `${esc(n[0])}<small>${esc(n[1])}</small>` : esc(n)}</b>`;
  const val = n => +String(Array.isArray(n) ? n[0] : n).replace(/,/g, "");
  const head = grow.head || ["", "", ""];
  // (a sum said in two, "60 + 20": two columns of ends, each row's in the one its size is summed in, the pick's in the second)
  const two = !!grow.sum?.plus, GAP = '<span class="gd-grow-gap"></span>';
  // (a step stands in a column of the chart: the row's lead, then its place among the row's steps)
  const stepHTML = (r, st, d, k) => `<button type="button" class="gd-grow-arrow" style="grid-column-start: ${(r.lead || 0) + k + 1}" data-grow-toggle data-with="${esc(st.with)}" data-d="${d}"${costData(st.cost)} aria-pressed="true" title="Click to leave this out, or to add it back"><b class="gd-grow-n gd-grow-add">+${d.toLocaleString("en")}</b>${ic(st.icon)}<span><b class="gd-grow-with">${esc(st.with)}</b>${cost(st.cost)}</span></button>`;
  const steps = r => { let at = val(r.start);
    return (r.steps || []).map((st, k) => { const d = val(st.n) - at; at = val(st.n); return stepHTML(r, st, d, k); }).join(""); };
  const box = (r, vi) => `${vi === undefined ? '<span class="gd-grow-box">' : '<button type="button" class="gd-grow-box" data-grow-kind title="Click for another kind, or none">'}${r.options ? "" : size(r.start, "gd-grow-n")}${(r.icons || [r.icon]).map(ic).join("")}<span><b>${esc(r.name)}</b>${cost(r.cost)}</span>${vi === undefined ? "</span>" : "</button>"}`;
  const row = (r, vi, gi) =>
    `<div class="gd-grow-row${r.alt ? " gd-grow-alt" : ""}${r.none ? " gd-grow-none" : ""}" data-grow-row="${gi}"${vi === undefined ? "" : ` data-grow-group="${gi}"`}${r.kind === undefined ? "" : ` data-grow-id="${+r.kind}"`}${r.plus || r.options ? " data-grow-plus" : ""}${vi > 0 ? " hidden" : ""}${r.options ? "" : ` data-start="${val(r.start)}"`}${r.per ? ` data-per="${esc(JSON.stringify(r.per))}"` : ""}${r.free ? " data-free" : ""}${costData(r.cost)}><span class="gd-grow-name">${box(r, vi)}</span>
      <span class="gd-grow-steps">${r.options ? `<span class="gd-grow-pick" style="grid-column: ${(r.lead || 0) + 1} / -1"><button type="button" data-grow-pick="-1" aria-label="A smaller one">‹</button><span class="gd-grow-opts">${r.options.map((o, i, all) =>
          `<span class="gd-grow-opt" data-n="${esc(o.n)}"${costData(o.cost)}${i === all.length - 1 ? "" : " hidden"}>${ic(o.icon)}<span>${esc(o.name)}${cost(o.cost)}</span>${size(o.n, "gd-grow-n")}</span>`).join("")}</span><button type="button" data-grow-pick="1" aria-label="A bigger one" disabled>›</button></span>`
        : steps(r)}</span>
      ${two && (r.options || r.plus) ? GAP : ""}${size(r.end, "gd-grow-end")}${two && !(r.options || r.plus) ? GAP : ""}</div>`;
  // the columns are as wide as the widest thing of any kind, shown or not, so nothing moves when a kind is swapped or a
  // slot emptied: a row of no height holds the longest name, the longest step of each column and the widest ends
  const all = grow.rows.flatMap(r => r.variants || [r]), cols = Math.max(1, ...all.map(r => (r.lead || 0) + (r.steps || []).length));
  const longest = (xs, f) => xs.reduce((a, b) => (!a || f(b).length > f(a).length ? b : a), null);
  const widest = longest(all, r => String(r.name)), stepAt = k => longest(all.filter(r => r.steps?.[k - (r.lead || 0)]), r => r.steps[k - (r.lead || 0)].with);
  const sizer = `<div class="gd-grow-row gd-grow-sizer" aria-hidden="true"><span class="gd-grow-name">${box({ ...widest, start: "20", cost: "" })}</span><span class="gd-grow-steps">${
    [...Array(cols).keys()].map(k => { const r = stepAt(k); return r ? stepHTML({ lead: k }, { ...r.steps[k - (r.lead || 0)], cost: "" }, 5, 0) : ""; }).join("")}</span>${size("20", "gd-grow-end")}${two ? size("20", "gd-grow-end") : ""}</div>`.replace(/ data-grow-(toggle|kind)\b/g, " tabindex=\"-1\" disabled");
  return `<div class="gd-grow${two ? " gd-grow-two" : ""}" style="--grow-cols: ${cols}"><div class="gd-grow-head">${head.map(h => `<span>${esc(h)}</span>`).join("")}</div>${sizer}${grow.rows.flatMap((r, gi) => (r.variants ? r.variants.map((v, vi) => row(v, vi, gi)) : [row(r, undefined, gi)])).join("")}${grow.sum ?
    `<div class="gd-grow-row gd-grow-sum"><span class="gd-grow-name"><span><b>${esc(grow.sum.name)}</b> <span class="gd-grow-all">(<button type="button" class="link" data-grow-all="min">min</button>, <button type="button" class="link" data-grow-all="max">max</button>, TODO REMOVE)</span></span></span><span class="gd-grow-steps"><span class="gd-grow-coins" style="grid-column: ${grow.sum.at || 1}">${parts(grow.sum.note || "")}</span></span><b class="gd-grow-end gd-grow-total"><span class="gd-grow-sum-n">${esc(grow.sum.n)}</span>${grow.sum.unit ? `<small>${text(grow.sum.unit)}</small>` : ""}</b>${two ?
      `<b class="gd-grow-end gd-grow-total gd-grow-total-plus"><span class="gd-grow-plus">${esc(grow.sum.plus)}</span>${grow.sum.plusUnit ? `<small>${text(grow.sum.plusUnit)}</small>` : ""}</b>` : ""}</div>` : ""}</div>`; }
// TODO: remove the sum's "(min, max, TODO REMOVE)" (and data-grow-all below): there to set characters up with
document.addEventListener("click", e => {
  // a growth chart's pick (the next or the one before) and its steps' switches: the row's end and the chart's sum (its size
  // and its prices) follow
  const pick = e.target.closest("[data-grow-pick]"), growStep = e.target.closest("[data-grow-toggle]"), kind = e.target.closest("[data-grow-kind]");
  if (kind) {
    const row = kind.closest(".gd-grow-row"), all = [...row.parentNode.querySelectorAll(`[data-grow-group="${row.dataset.growGroup}"]`)], next = all[(all.indexOf(row) + 1) % all.length];
    // (a step both kinds have keeps its state: a superior rune left out of a bag is left out of a Charr Bag too; then the
    // steps before one that is on are on, and those after one that is off are off)
    // (out of an empty slot: as the kind it last held was left)
    const from = row.classList.contains("gd-grow-none") ? all.find(r => r.hasAttribute("data-grow-last")) || row : row;
    const was = Object.fromEntries([...from.querySelectorAll("[data-grow-toggle]")].map(b => [b.dataset.with, b.getAttribute("aria-pressed")]));
    const mine = [...next.querySelectorAll("[data-grow-toggle]")];
    for (const b of mine) if (b.dataset.with in was) b.setAttribute("aria-pressed", was[b.dataset.with]);
    if (!("free" in next.dataset)) { const last = mine.map(b => b.getAttribute("aria-pressed")).lastIndexOf("true");
      mine.forEach((b, k) => b.setAttribute("aria-pressed", k <= last)); }
    for (const r of all) r.hidden = r !== next;
    // (the kind last shown, an empty slot aside: the one Max brings back)
    if (!next.classList.contains("gd-grow-none")) for (const r of all) r.toggleAttribute("data-grow-last", r === next);
    next.querySelector("[data-grow-kind]").focus();
  }
  if (pick) {
    const box = pick.closest(".gd-grow-pick"), opts = [...box.querySelectorAll(".gd-grow-opt")], was = opts.find(o => !o.hidden);
    const now = opts[Math.max(0, Math.min(opts.length - 1, opts.indexOf(was) + +pick.dataset.growPick))];
    for (const o of opts) o.hidden = o !== now;
    const [less, more] = box.querySelectorAll("[data-grow-pick]");
    less.disabled = now === opts[0]; more.disabled = now === opts.at(-1);
  }
  if (growStep) {
    const row = growStep.closest(".gd-grow-row"), all = [...row.querySelectorAll("[data-grow-toggle]")], i = all.indexOf(growStep), on = growStep.getAttribute("aria-pressed") !== "true";
    growStep.setAttribute("aria-pressed", on);
    if (!("free" in row.dataset)) all.forEach((b, k) => { if (on ? k < i : k > i) b.setAttribute("aria-pressed", on); });
  }
  // (Min, Max: every slot emptied where it can be, every step off, the smallest pick; or all of it back, each slot with the
  // kind it last had)
  const growAll = e.target.closest("[data-grow-all]");
  if (growAll) {
    const chart = growAll.closest(".gd-grow"), max = growAll.dataset.growAll === "max", groups = {};
    for (const r of chart.querySelectorAll("[data-grow-group]")) (groups[r.dataset.growGroup] ||= []).push(r);
    for (const rows of Object.values(groups)) { const keep = max ? rows.find(r => r.hasAttribute("data-grow-last")) || rows[0] : rows.find(r => r.classList.contains("gd-grow-none")) || rows[0];
      for (const r of rows) r.hidden = r !== keep; }
    for (const b of chart.querySelectorAll("[data-grow-toggle]")) b.setAttribute("aria-pressed", max);
    for (const box of chart.querySelectorAll(".gd-grow-pick")) { const opts = [...box.querySelectorAll(".gd-grow-opt")], now = max ? opts.at(-1) : opts[0];
      for (const o of opts) o.hidden = o !== now;
      const [less, more] = box.querySelectorAll("[data-grow-pick]"); less.disabled = !max; more.disabled = max; }
  }
  if (pick || growStep || kind || growAll) { const chart = (pick || growStep || kind || growAll).closest(".gd-grow");
    growUpdate(chart); chart.dispatchEvent(new CustomEvent("growchange", { bubbles: true })); }
});
// the sizes after each step, each row's end and the sum (its size and its prices), from what is shown and switched on
function growUpdate(chart) {
  const sum = chart.querySelector(".gd-grow-sum"), val = t => +String(t).replace(/,/g, ""), say = n => n.toLocaleString("en");
  const total = {}, add = el => { for (const [k, n] of JSON.parse(el.dataset.cost || "[]")) total[k] = (total[k] || 0) + val(n); };
  let n = 0, plus = 0;
  for (const row of chart.querySelectorAll(".gd-grow-row:not(.gd-grow-sum):not(.gd-grow-sizer):not([hidden])")) {
    const opt = row.querySelector(".gd-grow-opt:not([hidden])"), counts = !row.classList.contains("gd-grow-alt"), per = row.dataset.per && JSON.parse(row.dataset.per);
    const put = (el, v) => { el.innerHTML = say(v) + (per ? `<small>${say(v * per[0])} ${esc(per[1])}</small>` : ""); };
    let v = opt ? val(opt.dataset.n) : val(row.dataset.start);
    if (counts) add(row);
    if (opt) { if (counts) add(opt); }
    else {
      row.querySelectorAll("[data-grow-toggle]").forEach((b, k) => { const on = b.getAttribute("aria-pressed") === "true";
        if (on) { v += +b.dataset.d; if (counts) add(b); }
         }); }
    put(row.querySelector(".gd-grow-end"), v);
    if (counts) { if (row.hasAttribute("data-grow-plus") && sum?.querySelector(".gd-grow-plus")) plus += v; else n += v; }
  }
  if (sum) {
    sum.querySelector(".gd-grow-sum-n").textContent = say(n);
    const p = sum.querySelector(".gd-grow-plus"); if (p) p.textContent = say(plus);
    for (const c of sum.querySelectorAll(".gd-grow-steps .gd-cost")) { const k = [...c.classList].find(x => x.startsWith("gd-cost-"))?.slice(8);
      if (k && c.firstChild) c.firstChild.nodeValue = say(total[k] || 0); }
  }
}

// (a kind may have an id of its own, "kind" in the data: read as id, and found by it)
// what the chart shows, a thing for each of its rows in order: {v: which kind of the row's (0 the first), none: an empty
// slot, n: the row's size now, o: which of its options (0 the first), id: the kind's own id; an empty slot's was: {id, n,
// base}, the kind it last held, its size as it was left and the size it comes with}
function growRead(chart) {
  const val = t => +String(t).replace(/,/g, ""), out = [];
  const sized = r => [...r.querySelectorAll("[data-grow-toggle]")].reduce((n, b) => n + (b.getAttribute("aria-pressed") === "true" ? +b.dataset.d : 0), +r.dataset.start);
  for (const row of chart.querySelectorAll(".gd-grow-row[data-grow-row]")) {
    if (row.hidden) continue;
    const kinds = [...chart.querySelectorAll(`[data-grow-group="${row.dataset.growRow}"]`)], opts = [...row.querySelectorAll(".gd-grow-opt")];
    const none = row.classList.contains("gd-grow-none"), last = none && (kinds.find(r => r.hasAttribute("data-grow-last")) || kinds.find(r => !r.classList.contains("gd-grow-none")));
    out[row.dataset.growRow] = { v: Math.max(0, kinds.indexOf(row)), none,
      id: row.dataset.growId === undefined ? undefined : +row.dataset.growId, n: val(row.querySelector(".gd-grow-end").firstChild.nodeValue), ...(opts.length ? { o: opts.findIndex(o => !o.hidden) } : {}),
      ...(last ? { was: { id: last.dataset.growId === undefined ? undefined : +last.dataset.growId, n: sized(last), base: +last.dataset.start } } : {}) };
  }
  return out;
}
// the chart made to show that: for each row given, its kind (v, or id), its steps on up to the size n, its option o; an
// empty slot (none) with what it last held: the kind (last, an id) and the size n its kinds are left at
function growApply(chart, state) {
  state.forEach((st, gi) => {
    if (!st) return;
    const rows = [...chart.querySelectorAll(`[data-grow-row="${gi}"]`)], byId = id => rows.find(r => +r.dataset.growId === id);
    const row = (st.none ? rows.find(r => r.classList.contains("gd-grow-none")) : st.id !== undefined ? byId(st.id) : rows[st.v || 0]) || rows[0];
    const last = st.none ? (st.last !== undefined && byId(st.last)) || null : row;
    for (const r of rows) { r.hidden = r !== row; r.toggleAttribute("data-grow-last", r === last && rows.length > 1 && !r.classList.contains("gd-grow-none")); }
    for (const r of rows) { let at = +r.dataset.start;
      for (const b of r.querySelectorAll("[data-grow-toggle]")) { const on = st.n === undefined || at < st.n; b.setAttribute("aria-pressed", on); if (on) at += +b.dataset.d; } }
    const box = row.querySelector(".gd-grow-pick");
    if (box && st.o !== undefined) { const opts = [...box.querySelectorAll(".gd-grow-opt")], now = opts[st.o] || opts[0];
      for (const o of opts) o.hidden = o !== now;
      const [less, more] = box.querySelectorAll("[data-grow-pick]"); less.disabled = now === opts[0]; more.disabled = now === opts.at(-1); }
  });
  growUpdate(chart);
}

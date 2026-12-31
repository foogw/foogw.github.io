"use strict";
/* The All character stats page (and an account's Character stats tab, on Characters' Accounts: its own only): every character, a row each, by account in the saved order (or by a column, its header
   clicked: again, the other way): who it is, when it was made as far as it's known, the titles it has maxed,
   its storage (four icons), its gear (three), its Checklist, its experience and hours as last typed in. More columns to come. */
{
  const fmtDay = new Intl.DateTimeFormat(undefined, { day: "numeric", month: "short", year: "numeric" });
  const fmtMonth = new Intl.DateTimeFormat(undefined, { month: "short", year: "numeric" });
  // its birthday, as far as the range it was made in tells (your own time, as on the Birthdays page): the day, the month, the year, or not known; sorted by
  // the range's middle all the same (no range at all: last)
  const bday = c => {
    if (!c.bornBetween) return ["?", NaN];
    const [lo, hi] = c.bornBetween.map(Date.parse), a = new Date(lo), b = new Date(hi), mid = (lo + hi) / 2;
    const y = a.getFullYear() === b.getFullYear(), m = y && a.getMonth() === b.getMonth();
    return [m && a.getDate() === b.getDate() ? fmtDay.format(lo) : m ? fmtMonth.format(lo) : y ? String(a.getFullYear()) : "?", mid];
  };
  // a mode's badge (the column header too, as the mode's icon), or its empty place, so they line up down the column
  const badge = m => `<img class="ch-mode" src="img/modes/${m}.png" alt="${esc(USER_MODES[m])}">`;
  const lit = (c, m) => ((c.modes || []).includes(m) ? `<span title="${esc(USER_MODES[m])}">${badge(m)}</span>` : '<span class="ch-mode"></span>');
  // a cell as a plain link to a page of the character (picked on the way: data-go), with a tip
  const go = (c, href, tip, body) => `<a class="ov-go" href="${href}" data-go="${c.id}" title="${esc(tip)}">${body}</a>`;
  // (a mode's column: the mode's badge for a header, and the ones bound to it first)
  const COLS = [["acct", "#", "Account"], ["name", "Character"], ["bday", "Made on", "The day it was made (UTC), as far as its age tells"],
    ["made", "Made in", "The campaign it was made in"],
    ...Object.keys(USER_MODES).map(m => [m, badge(m), USER_MODES[m].split(":")[0], "mode"]),
    ["titles", "Titles", "Titles maxed: those Kind of a Big Deal counts", "num"],
    // (storage and gear in one column, side by side: each framed when it is all there, both in one frame when both are)
    ["kit", "Storage & Gear", "Belt pouch, two bags, equipment pack\nGray: can still grow\nGreen line: a Charr Bag\n\nInfused armor set, anniversary weapon, Legionnaire Summoning Crystal\nPre-Searing: collector headgear, Rune of Vigor, profession runes\nIn colour: had\n\nFramed: all of it"],
    ["checks", "Checklist", "Items done", "num"],
    ["xp", "Exp", "Experience, as last typed in", "num"],
    ["hours", "Hours", "Hours outside and played, as last typed in, and the share outside", "num"],
    ["score", "Score", SCORE_SAID, "num"]];
  // its bags, four icons: the belt pouch, the two bags, the equipment pack. One not held: a faint place. A pouch or bag
  // short of its runes of holding: gray (a plain bag with none: dark gray); as large as it gets: in color. A Charr Bag
  // has a green line under it (Zehtuka's Pack looks the same, without). The pack: the one held, gray short of the Heavy.
  // A pre-Searing character's: cut down to what pre-Searing gives (storageShown, mytitles.js), and all of that in color.
  // All of it as large as the character can have (a pre-Searing one: what pre-Searing gives): a frame around the four.
  const PACKS = ["", "Small", "Light", "Large", "Heavy"], BAGS = ["", "Bag", "Charr Bag", "Zehtuka's Pack"];
  // (one hover box for the four, the site's own: a line each, its slots first)
  // the gold Zaishen Coins a character's storage has cost, by the storage chart's prices (data/storage.js): the runes
  // on, the pack held (a pre-Searing character: none, it has nothing to spend them on)
  const zOf = cost => (Array.isArray(cost) ? cost : []).reduce((n, [k, v]) => n + (k === "z" ? +v : 0), 0);
  const kindOf = (row, kind) => (row.variants || [row]).find(v => v.kind === kind);
  const zSpent = st => [1, 2, 3].reduce((n, i) => n + (kindOf(STORAGE_CHART.rows[i], st[i][0])?.steps || []).filter(s => +s.n <= st[i][1] * 5).reduce((m, s) => m + zOf(s.cost), 0), 0)
    + zOf(kindOf(STORAGE_CHART.rows[4], st[4])?.cost);
  // the column's hover ends with all the characters' together: the Charr Bags, Zehtuka's Packs and Heavy Equipment
  // Packs held, then the coins all of it has cost
  const bagsAll = o => { const sts = o.chars.map(c => [storageShown(c), isPreSearing(c)]), n = f => sts.reduce((m, [st]) => m + f(st), 0), bagsOf = t => n(st => (st[2][0] === t) + (st[3][0] === t));
    const said = (k, one, many) => `${k} ${k === 1 ? one : many}`;
    return `${said(bagsOf(2), "Charr Bag", "Charr Bags")}, ${said(bagsOf(3), "Zehtuka's Pack", "Zehtuka's Packs")}, ${said(n(st => +(st[4] === 4)), "Heavy Equipment Pack", "Heavy Equipment Packs")}\n${sts.reduce((m, [st, pre]) => m + (pre ? 0 : zSpent(st)), 0)} gold Zaishen Coins spent in all`; };
  const bagIcon = (img, look, back) => `<span class="ov-bag ov-bag-${look}${back ? ` ov-bag-${back}` : ""}"><img src="img/items/${img}.png" alt=""></span>`;
  const bagsTip = c => { const st = storageShown(c);
    return [st[1][0] ? `${st[1][1] * 5}: Belt Pouch` : "0: (no belt pouch)", ...[st[2], st[3]].map(([t, r]) => (t ? `${r * 5}: ${BAGS[t]}` : "0: (no bag)")),
      st[4] ? `${st[4] * 5}: ${PACKS[st[4]]} Equipment Pack` : "0: (no equipment pack)"].join("\n"); };
  const bags = c => { const st = storageShown(c), [, [pt, pr], ...two] = st, pack = st[4], pre = isPreSearing(c);
    return `<span class="ov-bags${storageMaxed(c) ? " ov-bags-max" : ""}">${pt ? bagIcon("belt-pouch", pre || pr > 1 ? "full" : "gray") : bagIcon("belt-pouch", "none")}${
      two.slice(0, 2).map(([t, r]) => t ? bagIcon(["", "bag", "charr-bag", "zehtukas-pack"][t], pre || r > 2 ? "full" : r > 1 ? "gray" : "dark", t === 2 ? "charr" : "") : bagIcon("bag", "none")).join("")}${
      pack ? bagIcon(`${PACKS[pack].toLowerCase()}-equipment-pack`, pre || pack > 3 ? "full" : "gray") : bagIcon("small-equipment-pack", "none")}</span>`; };
  // the share of its hours played outside, once both are typed in
  const outsidePct = c => (c.played && c.playedOutside ? 100 * c.playedOutside[0] / c.played[0] : NaN);
  // a reading typed in on the Edit tab: its amount as there (amountSaid: 12.5m, 12,345), when in the tip
  const fmtAt = new Intl.DateTimeFormat(undefined, { day: "numeric", month: "short", year: "numeric" });
  // (hours: a thousand or more as 6.1k)
  const hrs = v => (v >= 1000 ? `${+(v / 1000).toFixed(1)}k` : amountSaid(v));
  // (the campaign it was made in, short, its name on hover)
  const CAMP_SHORT = ["", "Proph", "Factions", "NF"];
  const reading = (c, k, said = amountSaid) => !c[k] ? '<span class="dim" title="Not typed in yet: on its Edit tab">?</span>'
    : `<span title="${fmtAt.format(Date.parse(c[k][1]))}">${said(c[k][0])}</span>`;
  // the hours: outside / played (xx%), each ? until typed in
  const hours = c => `${reading(c, "playedOutside", hrs)} <span class="dim">/</span> ${reading(c, "played", hrs)}${Number.isNaN(outsidePct(c)) ? "" : ` <span class="dim">(${Math.round(outsidePct(c))}%)</span>`}`;
  // a birthday's colour: a gradient over the characters' known birthdays, oldest to newest
  const bdColor = (mid, lo, hi) => (Number.isNaN(mid) || hi === lo ? "" : ` style="color: color-mix(in oklab, var(--gw6) ${Math.round(100 * (mid - lo) / (hi - lo))}%, var(--gw3))"`);
  // an account's name: in the colour of its oldest character's birthday
  let sortBy = "acct", sortDir = 1, prev = [];
  function render() {
    if (User.broken()) { $("ov").innerHTML = `<p class="dim pg-empty">Your saved progress can't be read: see the <a href="backup">Backup</a> page to keep a copy of it and fix it.</p>`; return; }
    // (in an account's tab, on Characters' Accounts: its characters only; the account's column stays, its number, #1, #2,
    // as the bar says it, so both lists are laid out alike)
    const only = globalThis.acctOnly?.() ?? null, all = only == null;
    const o = User.data(), acctOf = c => o.accounts.find(a => a.id === c.account) || { id: c.account };
    const mids = o.chars.map(c => bday(c)[1]).filter(x => !Number.isNaN(x)), bdLo = Math.min(...mids), bdHi = Math.max(...mids);
    const oldest = {};
    for (const c of o.chars) { const m = bday(c)[1]; if (!Number.isNaN(m) && !(m >= oldest[c.account])) oldest[c.account] = m; }
    const shown = o.chars.filter(c => all || c.account === only), scores = charScores(o);  // (the scores: against every account's best, in an account's tab too)
    if (!shown.length) { $("ov").innerHTML = globalThis.addFormHTML?.(o, all ? User.char(o).account : only) ?? '<p class="dim pg-empty">No characters yet.</p>'; return; }  // (none: the form to add one, characters.js)
    const rows = shown.map(c => { const i = o.chars.indexOf(c);
      const [bd, bdKey] = bday(c), made = madeIn(c), maxed = titlesMaxed(c, o), kbd = titleRankOf(TITLES[10], c, o), done = checklistDone(c), total = checklistFor(c).length;
      const edit = (tip, body) => go(c, "characters?tab=edit", tip, body);
      // (its gear: the three it has of its own three, a pre-Searing character's being others)
      const gear = gearHad(c);
      const html = `<tr><td class="tb-acct${c.account in oldest ? "" : " dim"}"${c.account in oldest ? bdColor(oldest[c.account], bdLo, bdHi) : ""} title="${esc(accountName(acctOf(c)))}">#${o.accounts.indexOf(acctOf(c)) + 1}</td>
        <td><a class="n" href="characters?char=${encodeURIComponent(c.name)}" data-go="${c.id}"><img src="${profImg(c.profession || 0)}" alt="">${esc(c.name)}</a></td>
        <td${bd === "?" ? ' class="dim"' : bdColor(bdKey, bdLo, bdHi)}>${bd === "?" ? edit("Not known closely enough yet: add what /age says on its Edit tab", "?") : go(c, "characters-birthdays", "Its Birthdays row: the age, the range, when to check /age", bd)}</td>
        <td>${made ? `<span style="color: var(${CAMP_COLOR[made]})" title="${esc(CAMPAIGNS[made])}">${esc(CAMP_SHORT[made] || CAMPAIGNS[made])}</span>` : edit("Not set: pick it on its Edit tab", '<span class="dim">?</span>')}</td>${Object.keys(USER_MODES).map(m => `<td class="mode">${lit(c, m)}</td>`).join("")}
        <td class="num">${go(c, "characters?tab=titles", `Its Titles tab (Kind of a Big Deal rank ${kbd})`, `<span class="u-gwamm" data-rank="${kbd}" style="font-weight: 600">${maxed}</span>`)}</td>
        <td><span class="ov-kit${storageMaxed(c) && gear.length === gearOf(c).length ? " ov-kit-max" : ""}"><a class="ov-go" href="characters?tab=storage" data-go="${c.id}" data-tip="${esc(bagsTip(c))}">${bags(c)}</a><a class="ov-go ov-gear" href="characters?tab=gear" data-go="${c.id}" data-tip="${esc(gearOf(c).map(([k, name]) => `${gear.includes(k) ? "✓" : "–"} ${name}`).join("\n") + (c.gearNote ? `\n\n${c.gearNote}` : ""))}"><span class="ov-gearset${gear.length === gearOf(c).length ? " ov-gearset-max" : ""}">${gearOf(c).map(([k, , img]) => `<img src="${img}" alt=""${gear.includes(k) ? "" : ' class="off"'}>`).join("")}</span></a></span></td>
        <td class="num">${go(c, "characters?tab=goals", "Its Checklist, on its Goals tab", total ? `<span class="u-gwamm" data-rank="${Math.round(6 * done / total)}" style="font-weight: 600">${done}</span> <span class="dim">/ ${total}</span>` : '<span class="dim">–</span>')}</td>
        <td class="num">${edit("Typed in on its Edit tab", reading(c, "xp"))}</td><td class="num">${edit("Typed in on its Edit tab", hours(c))}</td>
        <td class="num"><span class="u-gwamm" data-rank="${Math.round(6 * scores.get(c.id).score / 100)}" style="font-weight: 600">${scores.get(c.id).score}</span></td></tr>`;
      return { id: c.id, i, html, key: { acct: o.accounts.indexOf(acctOf(c)), name: c.name.toLowerCase(), prof: c.profession || 99, made: made || 9, ...Object.fromEntries(Object.keys(USER_MODES).map(m => [m, (c.modes || []).includes(m) ? 0 : 1])),
        bday: bdKey, titles: maxed, checks: done, kit: storageSlots(c)[0] + storageSlots(c)[1] + gear.length / 10,
        // (not typed in: last, either way)
        xp: c.xp ? c.xp[0] : NaN, hours: outsidePct(c), score: scores.get(c.id).pts } };
    });
    // (ties left in the order they were in, so sorting by account keeps the sort before it within each account; at
    // first, the saved order)
    const was = x => { const j = prev.indexOf(x.id); return j < 0 ? x.i : j; };
    const cmp = (a, b) => a < b ? -1 : a > b ? 1 : 0;
    const none = x => Number.isNaN(x.key[sortBy]);
    rows.sort((a, b) => none(a) - none(b) || cmp(a.key[sortBy], b.key[sortBy]) * sortDir || was(a) - was(b));
    prev = rows.map(x => x.id);
    const head = COLS.map(([k, t, tip, cls]) => k === "name" ? charHeadHTML(t, sortBy, sortDir) : `<th class="${k === "acct" ? "tb-acct" : cls || ""}"${tip ? ` data-tip="${esc(k === "kit" ? `${tip}\n\n${bagsAll({ chars: shown })}` : tip)}"` : ""}><button type="button" data-sort="${k}">${t}<span class="sort-ar"${sortBy === k ? "" : " hidden"}>${sortDir > 0 || sortBy !== k ? "▴" : "▾"}</span></button></th>`).join("");
    $("ov").innerHTML = `<div class="ov-wrap"><table class="ov"><thead><tr>${head}</tr></thead><tbody>${rows.map(x => x.html).join("")}</tbody></table></div>`;
  }
  // a header clicked: sorted by it (again: the other way); the counts most first
  document.addEventListener("click", e => {
    const h = e.target.closest("#ov [data-sort]");
    if (!h) return;
    const k = h.dataset.sort;
    sortDir = sortBy === k ? -sortDir : ["titles", "checks", "kit", "xp", "hours", "score"].includes(k) ? -1 : 1;
    sortBy = k;
    render();
  });
  render();
  globalThis.ovDraw = render;
  addEventListener("userchange", render);
}

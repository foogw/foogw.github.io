"use strict";
/* The top bar, the same on every page: each page has an empty <header class="top"> with this script right after it,
   so adding or changing a link is done here only. Today (the front page, a house), then three groups, each a link to its landing page
   with a menu of its pages (open on hover or focus; on a touch screen the first tap opens it, the second follows the
   link), then Characters with a menu of its lists and the accounts, then (once there is a character) the picked character with the ones marked In the menu to pick from; the small links at the right. On a phone the groups
   fold into one menu button that opens a full-screen list. The page's own link and its group are marked current. */
{
  const HOME = '<svg class="home-ic" viewBox="0 0 24 24" width="15" height="15" aria-hidden="true"><path d="M3 11.5 12 4l9 7.5M5.5 9.5V20h5v-6h3v6h5V9.5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  // each group of the bar's menus: its name, its landing page, its pages
  const reverieSoon = (now = new Date()) => { const y = now.getUTCFullYear(), a = Date.UTC(y, 7, 18, 19), b = Date.UTC(y, 8, 1, 19); return now >= a && now < b; };
  // each group of the bar's menus: its name, its landing page, its pages: a flat list, or columns of headed sections
  // ([[heading, pages], …] per column); every page of the group is in its menu, the group's name is the landing page
  // (the Wayfarer's Reverie guide too, marked, from a week before the event to its end: August 25th to September 1st,
  // 19:00 UTC, as game/calendar.js has it; this script runs before the data loads)
  const GROUPS = [
    ["Tools", "tools", [["gwamm", "GWAMM route"], ["captures", "Elite captures"], ["anniversary", "Anniversary planner"], ["builds", "Builds"], ["builder", "Skillbar builder"]]],
    ["Guides", "guides", { cols: [
      [["AFK farms", [["guides?gom", "GoM AFK XP Farm"], ["guides?zos", "Zos Shivros AFK Luxon Farm"]]], ["Vanquishing", [["guides?caravans", "Vanquish Caravans"]]], ["Items", [["guides?storage", "Storage"]]]],
      [["Solo farms", [["guides?drakes", "Purp Insc Chaos Axe Farm"], ["guides?spidercave", "Solo W/R FoW Spider Cave Farm"], ["guides?vaettir", "Easy 55hp Mo/A Vaettir Farm"], ["guides?augury", "Augury Rock: Beating Your Doppelganger"], ["guides?treasure", "Nightfall Treasure"]]]],
      [["Quests", [["guides?pre", "Pre-Searing Quests"], ["guides?eotnskills", "Eye of the North Skills"], ["guides?fow", "Fissure of Woe Quests"], ["guides?uw", "Underworld Quests"], ["guides?woc", "Winds of Change"], ...(reverieSoon() ? [["guides?reverie", "Wayfarer's Reverie", "gev"]] : [])]]] ] }],
    ["Game", "world", { cols: [
      [["Places", [["maps", "Maps"], ["areas", "Areas"], ["missions", "Missions"], ["dungeons", "Dungeons"]]], ["Progress", [["storylines", "Storylines"], ["quests", "Quests"], ["titles", "Titles"]]]],
      [["Skills and gear", [["skills", "Skills"], ["armor", "Armor"]]], ["Friends and foes", [["heroes", "Heroes"], ["bosses", "Bosses"]]], ["Mechanics", [["ranges", "Ranges"]]], ["Calendar", [["events", "Yearly events"], ["history", "Historic events"]]]] ] }],
  ];
  // a group's pages as one list, whatever the shape
  const pagesOf = pages => (Array.isArray(pages) ? pages : pages.cols.flatMap(col => col.flatMap(([, ps]) => ps)));
  const SMALL = [["about", "About"], ["thanks", "Thanks"], ["contact", "Contact"], ["license", "License"], ["backup", "Backup"]];
  const page = location.pathname.match(/([\w-]*?)(\.html)?$/)[1].replace(/^index$/, "") || "./";
  // (on Characters, the view shown: characters?view=accounts marks Accounts, not Characters)
  const v = new URLSearchParams(location.search).get("view");
  let view = v === "about" ? v : null;
  // (the bar's Characters link: every account's characters, the page's All)
  const CH_ALL = "characters";
  // (a guide's link is current on its guide only, and "All guides" on the index alone)
  const isCurrent = href => page === "characters" && href.startsWith("characters") && !href.includes("-") ? (view ? href.endsWith(`=${view}`) : href === "characters" || href === CH_ALL)
    : page === "guides" && href.startsWith("guides") ? href === `guides${location.search}`
    : href === page;
  const link = (href, name, cls = "", label = "") => `<a${cls ? ` class="${cls}"` : ""} href="${href}"${label ? ` aria-label="${label}" title="${label}"` : ""}${isCurrent(href) ? ' aria-current="page"' : ""}>${name}</a>`;
  // (also: the group's pages that its menu leaves out, so the group is still marked current on them; a guide's page
  // counts as the Guides group's whichever guide it shows)
  const menu = pages => (Array.isArray(pages) ? pages.map(([h, n, c]) => link(h, n, c)).join("")
    : pages.cols.map(col => `<div class="gcol">${col.map(([h, ps]) => `<span class="gh">${h}</span>${ps.map(([hr, n, c]) => link(hr, n, c)).join("")}`).join("")}</div>`).join(""));
  const group = ([name, landing, pages, also = []]) => {
    const all = pagesOf(pages), inGroup = all.some(([h]) => isCurrent(h)) || isCurrent(landing) || also.includes(page) || page === landing;
    return `<div class="grp${inGroup ? " cur" : ""}"><a class="gt" href="${landing}"${inGroup ? ' aria-current="page"' : ""} aria-haspopup="true">${name}<span class="gchev" aria-hidden="true"></span></a>
      <div class="gmenu${Array.isArray(pages) ? "" : " cols"}" role="menu">${menu(pages)}</div></div>`;
  };
  const header = document.currentScript.previousElementSibling;
  // Characters: one page, the accounts and their characters; its menu: the accounts' table, the list of every
  // character, their birthdays, then a line an account once there are two (filled from the progress kept, below): its
  // own characters, with how many; last, a new character's dialog (characters?new). The entry for what the page shows is marked
  // (headerWhere, told by characters.js)
  const CH_MENU = [["characters?accounts", "Accounts", "over"], [CH_ALL, "Character list", "all-chars"], ["characters?tab=bdays", "Birthdays", "all-bdays"]];
  const chSub = () => `${CH_MENU.map(([h, n, w]) => `<a class="hdr-sub" href="${h}" data-where="${w}">${n}</a>`).join("")}<div class="gsep hdr-accts-sep" hidden></div><div class="hdr-accts"></div>
      <div class="gsep"></div><a class="hdr-sub" href="characters?new" data-add>+ Add character</a>`;
  const charGroup = () => `<div class="grp hdr-chgrp${isCurrent(CH_ALL) ? " cur" : ""}"><a class="gt" href="${CH_ALL}"${isCurrent(CH_ALL) ? ' aria-current="page"' : ""} aria-haspopup="true">Characters<span class="gchev" aria-hidden="true"></span></a>
      <div class="gmenu" role="menu">${chSub()}</div></div>`;
  // the picked character, a menu of its own at the bar's end once there is a character: the ones marked In the menu to
  // pick from (the picked one ticked), and the way to its Edit tab; its title opens the character's page
  const pickedGroup = () => `<div class="grp gpick" hidden><a class="gt hdr-char" href="characters?char" aria-haspopup="true"><img class="gpic" src="img/prof/Any.png" alt=""><span></span><span class="gchev" aria-hidden="true"></span></a>
      <div class="gmenu" role="menu"><div class="gchars"></div><div class="gsep"></div><a href="characters?tab=edit">Edit…</a></div></div>`;
  // the plain page of the bar, before the groups: the rotations
  const PLAIN = [["rotations", "Rotations"]];
  header.innerHTML = `<nav class="pages">${link("./", HOME + "Today", "hdr-home")}${PLAIN.map(([h, n]) => link(h, n)).join("")}${GROUPS.map(group).join("")}${charGroup()}${pickedGroup()}<a class="hdr-add" href="characters?view=about" hidden>+ Add character</a></nav>
    <button type="button" class="burger" aria-label="Menu" aria-expanded="false"><span></span><span></span><span></span></button>
    ${SMALL.map(([h, n], i) => link(h, n, i ? "hdr-link" : "hdr-link push")).join("")}
    <div class="sheet" hidden><div class="sheet-g">${PLAIN.map(([h, n]) => link(h, n)).join("")}</div>${GROUPS.map(([name, landing, pages]) => `<div class="sheet-g"><a class="sheet-t" href="${landing}">${name}</a>${Array.isArray(pages) ? pages.map(([h, n, c]) => link(h, n, c)).join("")
      : pages.cols.flat().map(([h, ps]) => `<span class="sheet-h">${h}</span>${ps.map(([hr, n, c]) => link(hr, n, c)).join("")}`).join("")}</div>`).join("")}
      <div class="sheet-g"><a class="sheet-t" href="${CH_ALL}">Characters</a>${chSub()}</div>
      <div class="sheet-g gpick" hidden><a class="sheet-t hdr-char" href="characters?char"><span></span></a><div class="gchars"></div></div>
      <div class="sheet-g hdr-add" hidden><a class="sheet-t" href="characters?view=about">+ Add character</a></div>
      <div class="sheet-g"><a class="sheet-t" href="./">Today</a>${SMALL.map(([h, n]) => link(h, n)).join("")}</div></div>`;
  // the menus: open on hover or focus by CSS; on a touch screen (no hover) the first tap on a group's name opens its
  // menu and the second follows the link; a tap elsewhere or Escape closes
  const touch = matchMedia("(hover: none)").matches;
  header.addEventListener("click", e => {
    const gt = e.target.closest(".gt"), grp = gt?.closest(".grp");
    // (not on a phone: the bar's groups there have no menu, the sheet has their pages)
    if (gt && touch && !matchMedia("(max-width: 760px)").matches && !grp.classList.contains("open")) { e.preventDefault(); header.querySelectorAll(".grp.open").forEach(g => g !== grp && g.classList.remove("open")); grp.classList.add("open"); return; }
    if (e.target.closest(".burger")) { const b = e.target.closest(".burger"), on = header.classList.toggle("sheet-open"); b.setAttribute("aria-expanded", on); header.querySelector(".sheet").hidden = !on; document.body.classList.toggle("no-scroll", on); }
  });
  document.addEventListener("click", e => { if (!e.target.closest(".grp")) header.querySelectorAll(".grp.open").forEach(g => g.classList.remove("open")); });
  document.addEventListener("keydown", e => { if (e.key === "Escape") { header.querySelectorAll(".grp.open").forEach(g => g.classList.remove("open")); if (header.classList.contains("sheet-open")) header.querySelector(".burger").click(); } });
  // Characters by the picked character's name, once it has one of its own (not the default Char<id>): read from the
  // progress kept in this browser (common.js's User; this script runs before it), and again when it changes
  const PROF_KEPT = ["", "w", "r", "mo", "n", "me", "e", "a", "rt", "p", "d"];
  const PROF_PIC = ["Any", "Warrior", "Ranger", "Monk", "Necromancer", "Mesmer", "Elementalist", "Assassin", "Ritualist", "Paragon", "Dervish"];
  // (the icons of the modes a character plays by after its name, as common.js nameIcons)
  const MODES = { presearing: "Pre-Searing", melandru: "Melandru's Accord", dhuum: "Dhuum's Covenant" };
  const modes = c => Object.keys(MODES).filter(m => (c.modes || []).includes(m)).map((m, i) => `${i ? "" : " "}<img class="ch-mel" src="img/modes/${m}.png" alt="${MODES[m]}" title="${MODES[m]}">`).join("");
  const readChars = () => {
    try {
      // (nothing saved: the starter, no characters, once common.js is here to make it; this script runs first, and is
      // called again by common.js)
      const o = JSON.parse(localStorage.getItem("gw-user")) ?? globalThis.starterProgress?.() ?? null, id = +localStorage.getItem("gw-user-char");
      // (version 3 keeps the characters under their accounts, version 2 in one list)
      const kept = o?.chars ?? o?.accounts?.flatMap(a => (a.chars || []).map(c => ({ ...c, account: a.id }))) ?? [];
      // (a profession is kept by its short name, "rt"; from before, by its number: common.js's profOfKept)
      const chars = kept.map(c => (typeof c.profession === "string" ? { ...c, profession: Math.max(0, PROF_KEPT.indexOf(c.profession.toLowerCase())) } : c));
      // (in the menu by default, while no one is marked: the first three shown; as common.js's menuDefault)
      if (!chars.some(c => c.inMenu)) { let n = 0; for (const c of chars) if (n < 3) { c.inMenu = true; n++; } }
      return { chars, cur: chars.find(c => c.id === id) ?? chars[0], accts: Array.isArray(o?.accounts) ? o.accounts : [] };
    } catch { return { chars: [], cur: null, accts: [] }; }
  };
  const charName = () => { const c = readChars().cur, n = typeof c?.name === "string" ? c.name.trim() : ""; return n && n !== `Char${c.id}` ? n : null; };
  // the characters marked "In the menu" (their Edit tab), the picked one marked: a click picks it, and the pages redraw
  const showMenuChars = () => {
    const { chars, cur } = readChars(), list = chars.filter(c => c.inMenu);  // (a hidden one too, when marked)
    const esc = t => String(t).replace(/[&<>"]/g, x => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[x]);
    // (a thin line between one account's characters and the next's)
    const items = list.map((c, i) => `${i && c.account !== list[i - 1].account ? '<div class="gsep thin"></div>' : ""}<button type="button" class="gchar${c === cur ? " cur" : ""}" data-pick="${c.id}"><img src="img/prof/${PROF_PIC[c.profession] || "Any"}.png" alt=""><span class="ch-name">${esc(c.name)}${modes(c)}</span></button>`).join("");
    // (after them, Other…: any character, from the list of them all (common.js's pickChar), once there are more than the menu holds)
    const other = globalThis.pickChar && chars.length > list.length ? `${items ? '<div class="gsep thin"></div>' : ""}<button type="button" class="gchar" data-pick-other>Other…</button>` : "";
    for (const g of header.querySelectorAll(".gchars")) g.innerHTML = items + other;
  };
  header.addEventListener("click", async e => { if (!e.target.closest("[data-pick-other]")) return; e.preventDefault();
    const id = await globalThis.pickChar("Switch to which character?", readChars().cur?.id);
    if (id != null) { User.pick(id); showChar(); } });
  header.addEventListener("click", e => { const b = e.target.closest("[data-pick]"); if (!b) return; e.preventDefault();
    if (typeof User !== "undefined") User.pick(+b.dataset.pick); else { try { localStorage.setItem("gw-user-char", b.dataset.pick); } catch { /* storage blocked */ } }
    showChar(); });
  // Characters' menu: a line an account, by its number and name (as common.js's accountName), with how many
  // characters it has; none with one account, whose characters the list above is; the entry for what shows, marked
  let where = null;
  const markWhere = () => { for (const a of header.querySelectorAll(".hdr-sub")) { if (where && a.dataset.where === where) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current"); } };
  const showAccts = () => {
    const { accts, chars } = readChars(), esc = t => String(t).replace(/[&<>"]/g, x => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[x]), many = accts.length > 1;
    for (const g of header.querySelectorAll(".hdr-accts")) g.innerHTML = !many ? "" : accts.map((a, i) => `<a class="hdr-sub" href="characters?acct=${i + 1}" data-where="acct-${+a.id}"><span class="hdr-anum">#${i + 1}</span>${esc(a.name || `Account ${a.id}`)}<span class="hdr-acount">· ${chars.filter(c => c.account === a.id).length}</span></a>`).join("");
    for (const g of header.querySelectorAll(".hdr-accts-sep")) g.hidden = !many;
    markWhere();
  };
  globalThis.headerWhere = w => { where = w; markWhere(); };
  // (+ Add character: the new character's dialog; on Characters itself, opened in place, the menu and the sheet closed)
  header.addEventListener("click", e => { if (!e.target.closest("[data-add]") || page !== "characters" || typeof addDialog !== "function" || e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault(); header.querySelectorAll(".grp.open").forEach(g => g.classList.remove("open")); if (header.classList.contains("sheet-open")) header.querySelector(".burger").click();
    document.activeElement?.blur?.(); addDialog(); });
  const showChar = () => {
    const { chars, cur } = readChars(), n = charName();
    showAccts();
    for (const g of header.querySelectorAll(".gpick")) g.hidden = !chars.length;
    for (const a of header.querySelectorAll(".hdr-add")) a.hidden = !!chars.length;  // (no characters yet: the way to add one, where the name goes)
    for (const a of header.querySelectorAll(".hdr-char")) { a.querySelector("span").innerHTML = (n ?? (cur ? cur.name : "")).replace(/[&<>]/g, x => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[x]) + (cur ? modes(cur) : ""); a.title = "The character picked: its page"; a.classList.toggle("named", !!n);
      const pic = a.querySelector(".gpic"); if (pic) pic.src = `img/prof/${PROF_PIC[cur?.profession] || "Any"}.png`; }
    showMenuChars();
  };
  showChar();
  globalThis.headerChar = showChar;
  // the view Characters moved to in the page (a character added): its links marked again
  globalThis.headerView = v => { view = v === "about" ? v : null;
    for (const a of header.querySelectorAll('a[href^="characters"]:not([href*="-"]):not(.hdr-sub)')) { if (isCurrent(a.getAttribute("href"))) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current"); } };
  addEventListener("storage", showChar);  // (another tab)
  // Backup with a * while this browser's progress is read-only (set on that page: common.js's READ_ONLY_KEY)
  const showReadOnly = () => {
    let ro = false; try { ro = localStorage.getItem("gw-read-only") === "1"; } catch { /* storage blocked */ }
    for (const a of header.querySelectorAll('a[href="backup"]')) { a.textContent = ro ? "Backup*" : "Backup"; a.title = ro ? "Backup (read-only mode is on)" : ""; }
  };
  showReadOnly();
  globalThis.headerReadOnly = showReadOnly;
  addEventListener("storage", showReadOnly);
  // the page's title links to the page itself, plain: the way back from whatever it shows (a skill, a guide, a filter)
  addEventListener("DOMContentLoaded", () => { const h = document.querySelector(".page-title h1");
    if (h && page !== "./" && !h.querySelector("a")) h.innerHTML = `<a href="${page}">${h.innerHTML}</a>`; });
}

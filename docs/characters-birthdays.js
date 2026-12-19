"use strict";
/* The Characters Birthdays page (characters-birthdays; birthdays leads here): every character, with the range it was made in ("bornBetween", narrowed here or on Characters'
   Edit tab), its age and when it was made as far as known, and when a check of /age narrows the range. */
// every character, with the range it was made in ("bornBetween"), oldest first (by the range's middle; one with no
// range yet has only the box for its first reading, and sorts last). What /age can say for it now (ageReadings, common.js): a button each, held to
// set it (ageAddHTML, common.js); the range then narrowed to the piece that reading leaves. The table is built when the characters or the
// order change; its times, counts and readings are refreshed in place every second, so nothing under the pointer is
// redrawn; sorted by a check column, the rows are put in order again each minute
{
  const DAY = AGE_DAY, MONTH = AGE_MO;
  // the page's times: in your own time, or in UTC (the title's line flips it, as on Yearly Events; remembered in this
  // browser, the one choice Yearly Events and Rotations keep: "events-utc"); the formats made again for it, a time in UTC saying so
  let utc = false, fmtWhen, fmtDay, fmtDayTime, fmtMonth;
  try { utc = localStorage.getItem("events-utc") === "1"; } catch { /* (no storage: your time) */ }
  // (both zones' formats, made once: the one in use, and the other for the room its text would take)
  const mkZone = u => { const f = o => { const d = new Intl.DateTimeFormat(undefined, { ...o, ...(u ? { timeZone: "UTC", ...(o.hour ? { hourCycle: "h23" } : {}) } : {}) });
      return { format: t => d.format(t) + (u && o.hour ? " UTC" : "") }; };
    return { when: f({ weekday: "short", day: "numeric", month: "short", hour: "numeric", minute: "2-digit" }),
      day: f({ day: "numeric", month: "short", year: "numeric" }),
      dayTime: f({ day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit" }),
      month: f({ month: "short", year: "numeric" }) }; };
  const ZONES = [mkZone(false), mkZone(true)];
  const setZone = () => { ({ when: fmtWhen, day: fmtDay, dayTime: fmtDayTime, month: fmtMonth } = ZONES[+utc]); };
  setZone();
  // when it was made, in your own time, as far as it's known: "2019–2021" while the year isn't, then the year, the
  // month, the day, and with the time once known to the minute; the better known, the brighter (bd-made-0 to 4); the tip: the whole range
  // (under it, unseen, what the other zone would say: the cell as wide as the wider, so flipping the zone moves no column)
  const madeIn = (lo, hi, u) => {
    const z = ZONES[+u], a = new Date(lo), b = new Date(hi), year = d => (u ? d.getUTCFullYear() : d.getFullYear()), same = get => get(a) === get(b);
    return hi - lo <= 6e4 ? [4, z.dayTime.format(lo)]
      : !same(year) ? [0, `${year(a)}–${year(b)}`]
      : !same(d => (u ? d.getUTCMonth() : d.getMonth())) ? [1, year(a)]
      : !same(d => (u ? d.getUTCDate() : d.getDate())) ? [2, z.month.format(lo)] : [3, z.day.format(lo)];
  };
  const madeSaid = (lo, hi) => {
    const [level, text] = madeIn(lo, hi, utc), other = madeIn(lo, hi, !utc)[1];
    return `<span class="bd-both"><span class="bd-made-${level}"${level < 4 ? ` title="${fmtDayTime.format(lo)} – ${fmtDayTime.format(hi)}"` : ""}>${text}</span><span class="bd-ghost" aria-hidden="true">${other}</span></span>`;
  };
  // a length of time, in its largest unit and the next: "3d 5h", "7h 40m", "12m 30s" (a second unit of none left out)
  const length = ms => {
    const pair = (n, per, a, b) => `${Math.floor(n / per)}${a}${n % per ? ` ${n % per}${b}` : ""}`;
    const h = Math.round(ms / 36e5), m = Math.round(ms / 6e4), s = Math.max(1, Math.round(ms / 1000));
    return m >= 1440 ? pair(h, 24, "d", "h") : m >= 60 ? pair(m, 60, "h", "m") : pair(s, 60, "m", "s").replace(/^0m /, "");
  };
  // a stretch of time: "20d 4h" from a day on, else a clock, "5:04", with seconds under an hour, "0:04:09"; under ten
  // minutes, in red
  const two = n => String(n).padStart(2, "0");
  const clock = ms => { const s = Math.max(0, Math.round(ms / 1000)), h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60; return h ? `${h}:${two(m)}` : `0:${two(m)}:${two(s % 60)}`; };
  // (the column's digits are of one width, so the cell does not move as it counts down)
  const stretch = ms => (ms >= DAY ? length(ms) : `<span class="clk${ms < 6e5 ? " soon" : ""}">${clock(ms)}</span>`);
  // the check, one sentence: under the "Opens in" header, "13:14", or "Open now for 0:38:59 (64%⭣)" (its length is the Window column) with what's left
  // of it and how far through it is, rising to the best check at 50%, falling after, the arrow raised (the tip: when the
  // best check is, and how much of the range a reading cuts off now at least); then its reason for standing out, if it does
  const checkSaid = (a, now, best, why) => (a.inside
    ? `<span title="Best check ${fmtWhen.format(best)}; a reading now cuts off ${Math.round(100 * a.side / (a.hi - a.lo)) || "<1"}% at least"><span class="now">Open now</span>${a.end === Infinity ? ""
      : ` for ${stretch(a.end - now)} (${Math.round(100 * (1 - (a.end - now) / (a.hi - a.lo)))}%<sup class="arr">${a.rising ? "⭡" : "⭣"}</sup>)`}</span>`
    : `<span title="Best check ${fmtWhen.format(best)}; readings help from ${fmtWhen.format(a.start)}">${stretch(a.start - now)}</span>`)
    + (why ? ` <span class="bd-tag bd-tag-${why.split(" ")[0]}">${why}</span>` : "");
  // the order of the check column, by urgency (the sort notes): a window is "active" from 2/7 of the way (about 29%) through it to
  // its end, and those come first, the soonest to close first; two closing within a few hours of each other, the one
  // longer than a day first (its birthday to lock in before the birth minute), then the one nearest the target, 30% of
  // the way. Then the ones too early to ask, by when they become active; then the windows not open, by their next
  // target; the known-to-the-minute last. The tag names the active ones (ask) and the early ones (early)
  const HOUR = 36e5, ASK = AGE_ASK;  // (how far through a window asking starts: common.js)
  function opportunity(a, now) {
    const W = a.hi - a.lo, start = a.inside ? a.end - W : a.start, end = start + W, target = start + 0.3 * W, left = end - now;
    if (a.inside && a.end === Infinity) return [0, 0, "ask"];  // (a boundary always inside: ask any time, first of all)
    if (a.inside && now >= start + ASK * W) return [0, Math.floor(left / (3 * HOUR)) * 1e9 + (W > DAY ? 0 : 1e8) + Math.min(1e8 - 1, Math.abs(now - target)), "ask"];
    if (a.inside) return [1, start + ASK * W - now, "early"];
    return [2, target - now, ""];
  }
  // the rows' order: by a column (its header clicked: again, the other way), set when the page loads (as kept, by
  // account) and when a header is clicked, then kept as ages are added (a new character last); by the check column,
  // redone each minute
  let order = null, prev = [], sortBy = "acct", sortDir = 1;
  const COLS = [["acct", "Account"], ["name", "Character"], ["age", "Age", "How old it is: ~ when the range leaves a doubt"],
    ["created", "Created", "When it was made (your time, or UTC: the line under the title flips it), as far as it is known: a span of years, then the year, the month, the day, and the time once known to the minute; brighter the better it is known"],
    ["range", "Window", "How long the time it can have been made in still is, in its largest unit and the next; readings of /age help for that long each time", "num"],
    ["check", "Opens in", "When readings of /age help: the window opening in so long, or open now with what's left and how far through (the best check at 50%). Sorted by urgency: the windows open and at least 2/7 through, the soonest to close first (then the longer one, then the nearest its 30% target); then the ones too early to ask; then the windows not open, by their next target", "chk"]];
  // (a link may name the column to open sorted by: "?sort=check", from the front page's present)
  { const k = new URLSearchParams(location.search).get("sort"); if (COLS.some(([c]) => c === k)) sortBy = k; }
  // the rows shown, by character id: what the second-by-second refresh works from
  let shown = [];
  // an age's colour, as on the Overview: a gradient over the characters shown, oldest to newest (one character: none)
  let bdLo = 0, bdHi = 0;
  const ageColor = mid => (bdHi === bdLo ? "" : ` style="color: color-mix(in oklab, var(--gw6) ${Math.round(100 * (mid - bdLo) / (bdHi - bdLo))}%, var(--gw3))"`);
  // what a row's live cells say now: its age, when it was made, the range, the check, and the readings /age can give
  function cells(r, now) {
    // (no range yet: only the box to type its first reading in)
    if (r.none) return { age: "", created: "", range: "", check: "", add: ageAddHTML(r.c, now, false), key: { acct: r.acctAt, name: r.name.toLowerCase() } };
    const { lo, hi, done } = r, a = ageAt(r.made, now), mid = (lo + hi) / 2;
    // (the best check is when a boundary is at the middle, the next time if the one inside has passed it)
    const best = a.next >= now ? a.next : mid + ageNextX(now - mid), [tier, within, why] = opportunity(a, now);
    const add = ageAddHTML(r.c, now, false);  // (the column header says "/age says")
    return { age: `<span${ageColor(mid)}>${ageSaid(lo, hi, now)}</span>`, created: madeSaid(lo, hi),
      range: done ? "" : length(hi - lo),
      check: done ? "" : checkSaid(a, now, best, why),
      add, key: { acct: r.acctAt, name: r.name.toLowerCase(), age: now - mid, created: lo, range: hi - lo, check: tier * 1e15 + within } };
  }
  const FIELDS = ["age", "created", "range", "check", "add"];
  // the live cells refreshed in place: only those whose text changed (a box being typed in, or a button being held, stays)
  let lastSort = 0;
  function tick() {
    const now = Date.now();
    for (const r of shown) {
      const c = cells(r, now); r.key = c.key;
      for (const f of FIELDS) {
        if (r.was[f] === c[f]) continue;
        if (f === "add" && (ageHolding() || r.el.querySelector(".age-box") === document.activeElement)) continue;
        r.was[f] = c[f]; r.el.querySelector(`[data-f="${f}"]`).innerHTML = c[f];
      }
    }
    // (sorted by the check column, which moves with time: the rows put in order again each minute, moved, not redrawn)
    if (sortBy === "check" && now - lastSort >= 6e4 && !ageHolding()) { lastSort = now; reorder(true); }
  }
  // the rows in order: as kept (by account), or by the column clicked (ties as they were); the check column by
  // opportunity, its stand-outs first; clicked again, the whole table the other way round; the table's rows moved to match
  function reorder(fresh = false) {
    if (fresh || !order) {
      const last = sortBy === "check", was = x => { const i = (fresh ? order : prev).indexOf(x.id); return i < 0 ? 1e9 : i; };
      // (by account: the kept order outright; by a column: ties as they were; the ones with no range, which have
      // nothing in most columns, apart from the rest, so the order among the rest holds)
      const bare = sortBy !== "name";
      shown.sort((a, b) => sortBy === "acct" ? a.i - b.i
        : (bare && a.none !== b.none ? a.none - b.none : 0) || (last && a.done !== b.done ? a.done - b.done : 0) || (a.key[sortBy] < b.key[sortBy] ? -1 : a.key[sortBy] > b.key[sortBy] ? 1 : 0) || was(a) - was(b) || a.i - b.i);
      if (sortDir < 0) shown.reverse();  // (the other way: the whole table turned round, ties and all)
      order = shown.map(x => x.id);
    } else { const at = x => { const i = order.indexOf(x.id); return i < 0 ? order.length : i; }; shown.sort((a, b) => at(a) - at(b)); }
    // (by a column they have nothing in, the ones with no range yet stay last, either way round)
    if (sortBy !== "acct" && sortBy !== "name") { shown = [...shown.filter(x => !x.none), ...shown.filter(x => x.none)]; order = shown.map(x => x.id); }
    const body = $("bd").querySelector("tbody");
    if (body) for (const r of shown) if (r.el && r.el.parentElement === body) body.append(r.el);
  }
  // (how the last column works: on its header's hover, and each button's own)
  const SAYS_TIP = "Type /age in the game, then hold the button that matches its answer: it narrows when the character was made. Undo takes it back, for five minutes.\nA character with no age yet has a box to type the answer in.\nTo pin the minute, watch an open window: set the reading, check /age each minute, and hold \"Just turned\" when it changes.";
  function render() {
    if (User.broken()) { shown = []; $("bd").innerHTML = `<p class="dim pg-empty">Your saved progress can't be read: see the <a href="backup">Backup</a> page to keep a copy of it and fix it.</p>`; return; }
    // (in an account's tab, on Characters' Accounts: its characters only, the Account column left out)
    const only = globalThis.acctOnly?.() ?? null, all = only == null;
    const o = User.data(), acct = c => accountName(o.accounts.find(a => a.id === c.account) || { id: c.account });
    const mids = o.chars.filter(c => c.bornBetween).map(c => c.bornBetween.map(Date.parse)).map(([a, b]) => (a + b) / 2);
    bdLo = Math.min(...mids); bdHi = Math.max(...mids);
    // an account's name in the colour of its oldest character's age
    const oldest = {};
    for (const c of o.chars) if (c.bornBetween) { const m = c.bornBetween.map(Date.parse).reduce((a, b) => a + b) / 2; if (!(c.account in oldest) || m < oldest[c.account]) oldest[c.account] = m; }
    const now = Date.now(), rows = o.chars.filter(c => all || c.account === only).map(c => {
      const none = !c.bornBetween, [lo, hi] = none ? [0, 0] : c.bornBetween.map(Date.parse);
      // down to a minute, it's known: nothing more to check (i: its place as kept, the order at first and the last tie-break)
      const r = { id: c.id, i: o.chars.indexOf(c), c, name: c.name, acct: c.account, acctAt: o.accounts.findIndex(a => a.id === c.account), made: c.bornBetween, none, lo, hi, done: !none && hi - lo <= 6e4, mid: (lo + hi) / 2, was: {} };
      r.key = cells(r, now).key;
      r.html = `<tr data-id="${c.id}">${all ? `<td class="tb-acct${c.account in oldest ? "" : " dim"}"${(c.account in oldest && ageColor(oldest[c.account])) || ""} title="${esc(acct(c))}">${esc(acct(c))}</td>` : ""}<td><a class="n" href="characters" data-go="${c.id}"><img src="${profImg(c.profession || 0)}" alt="">${esc(c.name)}</a></td>
        <td data-f="age"></td><td data-f="created"></td><td class="num" data-f="range"></td><td class="dim" data-f="check"></td><td class="add" data-f="add"></td></tr>`;
      return r;
    });
    if (!rows.length) { shown = []; $("bd").innerHTML = `<p class="dim pg-empty">${all ? "No characters yet" : "No characters on it yet"}.</p>`; return; }
    shown = rows;
    const head = COLS.filter(([k]) => all || k !== "acct").map(([k, t, tip, cls]) => `<th class="sort${k === "acct" ? " tb-acct" : cls ? ` ${cls}` : ""}"${tip ? ` title="${tip}"` : ""}><button type="button" data-sort="${k}">${t}<span class="sort-ar"${sortBy === k ? "" : " hidden"}>${sortDir > 0 || sortBy !== k ? "▴" : "▾"}</span></button></th>`).join("");
    $("bd").innerHTML = `<table class="xp-bd"><thead><tr>${head}<th class="bd-says"><span tabindex="0" data-tip="${esc(SAYS_TIP)}">What /age says</span></th></tr></thead><tbody>${rows.map(x => x.html).join("")}</tbody></table>`;
    for (const r of rows) r.el = $("bd").querySelector(`tr[data-id="${r.id}"]`);
    reorder();
    lastSort = now;
    tick();
  }
  // a header clicked: sorted by it (again: the other way)
  document.addEventListener("click", e => {
    const h = e.target.closest("#bd [data-sort]");
    if (!h) return;
    // (the same column again: the whole table turned round, as it stands; age: oldest first)
    if (sortBy === h.dataset.sort && order) { sortDir = -sortDir; order.reverse(); return render(); }
    sortDir = h.dataset.sort === "age" ? -1 : 1;
    sortBy = h.dataset.sort;
    prev = order || [];
    order = null;
    render();
  });
  // a character's name: Characters, with it picked
  document.addEventListener("click", e => { const a = e.target.closest("[data-go]"); if (a) User.pick(+a.dataset.go); });
  // the title's line: which time the page is in, and its link to flip it
  const zoneSaid = () => { $("bd-tz").innerHTML = utc ? `Times are in UTC (<a id="bd-tzflip">change to your time</a>).` : `Times are in your time (<a id="bd-tzflip">change to UTC</a>).`; };
  $("bd-tz").addEventListener("click", e => { if (!e.target.closest("#bd-tzflip")) return;
    utc = !utc; try { localStorage.setItem("events-utc", utc ? "1" : "0"); } catch { /* (not remembered) */ }
    setZone(); zoneSaid(); render(); });
  zoneSaid();
  render();
  globalThis.bdDraw = render;
  addEventListener("userchange", render);
  setInterval(tick, 1000);
}

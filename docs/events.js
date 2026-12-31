"use strict";
// Yearly Events and Historic Events: two pages drawn the same way, as rows of time, one under the other. Yearly
// (events.html, the holder xcal1): the year ahead, a row a month, this one first, the festivals over their days.
// Historic (history.html, the holder xcalm): a row a year, what came out when (data/releases.js) and each character
// where it was made. Days are UTC's, as the events' are
(() => {
  const $ = id => document.getElementById(id), DAY = 864e5, NAME = 92;
  const tab = $("xcalm") ? "historic" : "yearly";  // (which of the two pages this is, by the holder it has)
  // (pin: the flag clicked, "f:its day", its hover box kept. lit: the account whose characters stay lit, its place
  // among the accounts: one clicked, or asked for in the address, history?acct=its number, which says it from then on)
  let sel, pin = null, utc = false, lit = null;
  { const n = +new URLSearchParams(location.search).get("acct"); if (tab === "historic" && n >= 1) lit = `${n - 1}`; }  // (sel: the event picked; not yet set: the one on now or coming within a week, if any)
  try { utc = localStorage.getItem("events-utc") === "1"; } catch (e) {}
  for (const [id, e] of Object.entries(EVENTS)) e.id = +id;
  const day = (t, year) => new Date(t).toLocaleDateString([], { month: "short", day: "numeric", ...(year ? { year: "numeric" } : {}), ...(utc ? { timeZone: "UTC" } : {}) });
  const monthSaid = (t, o = { month: "short" }) => new Date(t).toLocaleDateString([], { ...o, timeZone: "UTC" });
  const span = (a, b, year) => (b - a <= DAY ? day(a, year) : `${day(a, year)} – ${day(b, year)}`);
  // an event's windows that touch [t0, t1]: [start, end, collectors leave]
  const windows = (e, t0, t1) => { const at = (y, [m, d, t]) => Date.UTC(y, m - 1, d, ...t.split(":").map(Number)), later = (y, md) => at(md[0] < e.start[0] ? y + 1 : y, md), out = [];
    for (let y = new Date(t0).getUTCFullYear() - 1; y <= new Date(t1).getUTCFullYear(); y++) { const w = [at(y, e.start), later(y, e.end), e.stay ? later(y, e.stay) : 0];
      if ((w[2] || w[1]) > t0 && w[0] < t1) out.push(w); }
    return out; };
  // who needs an event, in a window of it: the accounts with a hat of it still to get (a hat festival), or Treasure
  // Hunter still to max for a goal picked (the Golden Eggs' week); null: everyone, always (and with nothing saved)
  // an event bar's hover card: its dates, and who needs it and why (a hat festival: the hats each account still lacks,
  // or that it is done for the year; the Golden Eggs' week: Treasure Hunter's rank; the two that are always first)
  function barCard(e, w, need, o) {
    const hat = HATS.events.find(h => h.event === e.id), n = (v, u) => `${v} ${u}${v === 1 ? "" : "s"}`, li = (a, t) => `<li><b>${esc(accountName(a))}</b>: ${t}</li>`;
    let why = "";
    if (o && hat) { const lack = a => hat.rank.filter(id => !(a.hats || []).includes(id)).length, short = o.accounts.filter(a => lack(a));
      why = short.length ? `<span class="xcal-fcard-h">${need.length ? `Needed: ${n(hat.tokens, "hat")} a year for each account` : "Nothing more to get this year"}</span><ul>${short.map(a => li(a, need.includes(a) ? `${n(lack(a), "hat")} still to get` : `done for this year, ${n(lack(a), "hat")} left`)).join("")}</ul>`
        : `<span class="xcal-fcard-h">Not needed: every account has all its hats</span>`; }
    else if (o && e.id === 4) { const t = TITLES[45];
      why = need.length ? `<span class="xcal-fcard-h">Needed: the Golden Eggs, for ${esc(t.name)}</span><ul>${need.map(a => li(a, `rank ${a.titles?.[45] || 0} of ${titleMax(t)}`)).join("")}</ul>` : `<span class="xcal-fcard-h">Not needed: no account is after ${esc(t.name)}</span>`; }
    else if ((e.rank || 3) === 1) { const once = (e.miss || []).filter(([t, lock]) => lock && !t.split(":")[0].includes("{") && !/^Show /.test(t)).map(([t]) => t.split(":")[0]);  // (its once-a-year chances, by their first words)
      why = `<span class="xcal-fcard-h">Always worth it${once.length ? ": only now, once a year" : ""}</span>${once.length ? `<ul>${once.map(t => `<li>${esc(t)}</li>`).join("")}</ul>` : ""}`; }
    return `<div class="xcal-fcard"><b>${esc(e.name)}</b><span>${day(w[0])} – ${day(w[1])}</span>${w[2] ? `<span>Collectors stay until ${day(w[2])}</span>` : ""}${why}</div>`; }
  function needs(e, w, o) {
    if (!o) return null;
    const hat = HATS.events.find(h => h.event === e.id);
    if (hat) return o.accounts.filter(a => hatsDue(a, hat, [new Date(w[0])]));
    if (e.id === 4) return o.accounts.filter(a => (a.goals || []).some(g => g === "salvage" || g === "lockpicks") && (a.titles?.[45] || 0) < titleMax(TITLES[45]));
    return null;
  }
  // things on a track, each [x0, x1] wide, put in as few rows as keep them apart: the row of each, and how many
  const pack = xs => { const ends = []; for (const x of [...xs].sort((a, b) => a.x0 - b.x0)) { let r = ends.findIndex(e => e <= x.x0); if (r < 0) r = ends.length; ends[r] = x.x1; x.row = r; } return ends.length; };
  const px = v => `${v.toFixed(1)}px`;
  function state() {
    const now = Date.now(), o = User.stored() == null || User.broken() ? null : User.data();
    const chars = o ? o.chars.filter(c => c.bornBetween).map(c => { const [lo, hi] = c.bornBetween.map(Date.parse), ai = o.accounts.findIndex(a => a.id === c.account); return { c, lo, hi, ai, who: `${c.name} (#${ai + 1} ${accountName(o.accounts[ai])})` }; }) : [];
    const wide = chars.filter(v => v.hi - v.lo > AGE_YEAR);
    return { now, o, chars, wide };
  }

  // a row's track: from t0 to t1, on a scale of `len` (the longest row's), W wide. Its events ({ w, rank, name, tip }:
  // a bar over the days, the name in it, or after it where it doesn't fit) and its characters ({ c, a, b, said, tip,
  // ai }: the icon on its day, its name by it, to the left near the right edge)
  function track(t0, t1, len, W, lines, evs, items, now, named = true, gone = named, flags = [], dots = [], at = null) {
    const x = at || (t => W * (Math.min(t1, Math.max(t0, t)) - t0) / len), end = x(t1);
    const bars = evs.map(v => { const a = x(v.w[0]), b = x(v.w[1]), need = v.name.length * (v.rank === 3 ? 6.3 : 7.6) + 16, out = named && b - a < need && b + need <= W;
      return { ...v, a, b, out, x0: a, x1: (out ? b + need : b) + 4 }; });
    const evRows = named ? pack(bars) : 0, evH = evRows * 23;
    const marks = items.map(it => { const a = x(it.a), b = x(it.b), w = 24 + it.said.length * 6.9 + 10, flip = a + w > W;
      return { ...it, xa: a, bw: it.b - it.a > DAY ? b - a : 0, flip, x0: flip ? a + 12 - Math.max(w, 0) : a - 12, x1: Math.max(flip ? a + 14 : a - 12 + w, b + 14) }; });
    // (what came out in the row's time: a line down it, its name a flag in a line of its own over the characters)
    // (the flags, all on the one line above the icons: each at its date, or, when the one before it is in the way, right after it)
    let relEnd = -99; const rel = [...flags].sort((p, q) => p.t - q.t).map(f => { const a = Math.max(x(f.t), relEnd + 6); relEnd = a + f.name.length * 7 + 14; return { ...f, a, row: 0 }; }), bare = !named && !flags.length && !items.length, relH = named || bare ? 0 : 21;  // (bare: a year with no flag, a thin row, its characters in it if it has any)
    // (the icons in one line, under the flags: each where its time is, or just past the one before it)
    let last = -99; const spots = [...dots].sort((p, q) => p.a - q.a).map(d => ({ ...d, at: last = Math.max(x(d.a), last + 15) })), dotH = 0;
    const rows = pack(marks), top = evH + relH + dotH + (evRows ? 5 : 3);
    // (a year with flags and no characters: its flag line and no more, as thin as a year with nothing)
    return { height: !named && flags.length && !dots.length && !items.length ? 22 : Math.max(named ? 30 : bare ? 22 : relH + 26, top + rows * 26 + (rows ? 4 : 2), evH + dotH + 6), html: lines(x)
      + (end < W - 1 ? `<i class="xcal-void" style="left: ${px(end)}; width: ${px(W - end)}"></i>` : "")
      + (now > t0 && now < t1 ? `${gone ? `<i class="xcal-gone" style="left: 0; width: ${px(x(now))}"></i>` : ""}<i class="xcal-now" style="left: ${px(x(now))}"></i>` : "")
      + (named ? "" : evs.map(v => `<i class="xcal-band${v.minor ? " xcal-band-minor" : ""}" tabindex="0" data-tip="${esc(`${v.name}: ${day(v.w[0], true)} – ${day(v.w[1], true)}`)}" style="left: ${px(x(v.w[0]))}; width: ${px(x(v.w[1]) - x(v.w[0]))}"></i>`).join(""))
      + (named ? bars.map(v => `<span${v.id ? ` data-ev="${v.id}" role="button"` : ""} class="xcal-ev xcal-r${v.rank}${v.id && v.id === sel ? " xcal-sel" : ""}${v.w[0] < t0 ? " xcal-from" : ""}${v.w[1] > t1 ? " xcal-on" : ""}${v.out ? " xcal-out" : ""}" tabindex="0" data-tip-wide data-tip-html="${esc(v.tip)}" style="left: ${px(v.a)}; top: ${v.row * 23 + 3}px; ${v.out ? `--w: ${px(Math.max(4, v.b - v.a))}` : `width: ${px(v.b - v.a)}`}"><span>${esc(v.name)}</span></span>`
        + (v.w[2] && x(v.w[2]) > v.b && !v.out ? `<span class="xcal-ev xcal-r${v.rank} xcal-stay" style="left: ${px(v.b)}; top: ${v.row * 23 + 3}px; width: ${px(x(v.w[2]) - v.b)}"></span>` : "")).join("") : "")
      + rel.map(f => `<i class="xcal-rel xcal-k-${f.kind}" style="left: ${px(f.a)}"></i><span class="xcal-relname xcal-k-${f.kind}${f.row ? " xcal-low" : ""}${pin === `f:${f.t}` ? " xcal-pinned" : ""}" role="button" data-pin="f:${f.t}" tabindex="0" data-tip-wide data-${pin === `f:${f.t}` ? "kept" : "tip-html"}="${esc(flagCard(f))}" style="${f.flip ? `right: ${px(W - f.a)}` : `left: ${px(f.a)}`}; top: ${f.row * 21 + 4}px">${esc(f.name)}</span>`).join("")
      + spots.map(d => `<a data-ai="${d.ai}" class="xcal-dot${named && d.b < now ? " xcal-past" : ""}" href="characters?char=${encodeURIComponent(d.c.name)}" data-tip-wide data-tip-html="${esc(d.tip)}" style="left: ${px(Math.min(d.at, W - 8))}; top: ${named ? 5 : bare ? 3 : relH + 4}px"><img src="${profImg(d.c.profession || 0)}" alt="${esc(d.c.name)}"></a>`).join("")
      + marks.map(it => `<a class="xcal-c${it.flip ? " xcal-flip" : ""}${it.wide ? " xcal-wide" : ""}" href="characters?char=${encodeURIComponent(it.c.name)}" data-tip="${esc(it.tip)}" style="${it.flip ? `right: ${px(W - it.xa - 10)}` : `left: ${px(it.xa - 10)}`}; top: ${top + it.row * 26}px; --w: ${px(it.bw)}"><img src="${profImg(it.c.profession || 0)}" alt=""><span>${it.html}</span></a>`).join("") };
  }
  const grid = (W, axis, rows, left = false, name = NAME, end = 0) => `<div class="xcal-scroll"><div class="xcal-grid" style="width: ${name + W}px; --xcal-name: ${name}px${end ? `; --xcal-end: ${end}px` : ""}">
    <div class="xcal-row xcal-axis${left ? " xcal-left" : ""}"><span></span><div class="xcal-track">${axis}</div></div>${rows.join("")}</div></div>`;
  const row = (name, t, cur = false) => `<div class="xcal-row${cur ? " xcal-cur" : ""}"><span class="xcal-name">${name}</span><div class="xcal-track" style="min-height: ${t.height}px">${t.html}</div></div>`;

  // the event picked, said as the Yearly Events page says it: when (and its next finale, from a day before the first
  // till the last has ended), what not to miss, what drops, its quests
  function detailHTML(e, v, S, order) {
    const now = new Date(S.now), [a, b, st] = eventWindow(e, now);
    const fmt = d => d.toLocaleString([], { month: "long", day: "numeric", hour: "2-digit", minute: "2-digit", ...(utc ? { timeZone: "UTC", hourCycle: "h23" } : {}) }) + (utc ? " UTC" : "");
    const drow = (t, html) => (html ? `<div class="xcal-drow"><b>${t}</b><div>${html}</div></div>` : ""), items = xs => (xs && xs.length ? `<ul>${xs.map(x => `<li>${x}</li>`).join("")}</ul>` : "");
    const qs = Object.values(QUESTS).filter(q => q.event === e.id), quests = qs.length === 1 ? LINK.quest(qs[0].id) : qs.length ? `<a href="quests${query({ q: e.name })}">All ${qs.length} ${esc(e.name)} quests</a>` : "";
    // (to the event before it or after it in the year, round the ends)
    const at = order.indexOf(e.id), step = d => { const to = EVENTS[order[(at + d + order.length) % order.length]];
      return `<small>${d < 0 ? "Before" : "After"}</small><span><a data-ev="${to.id}" role="button" tabindex="0">${d < 0 ? `← ${esc(to.name)}` : `${esc(to.name)} →`}</a></span>`; };
    const state = a <= now ? `<span class="xcal-on-now">On now</span>, ends ${eventAway(b - now)}` : `<span class="xcal-soon">Starts ${eventAway(a - now)}</span>`;
    return `${order.length > 1 ? `<nav class="stp xcal-steps" aria-label="The event before and after"><div class="stp-side">${step(-1)}</div><span></span><div class="stp-side stp-next">${step(1)}</div></nav>` : ""}<section class="xcal-detail xcal-r${v ? v.rank : e.rank || 3}"><h3>${esc(e.name)} ${calIcon(`data-cal-ev="${e.id}"`)}</h3>
      <p class="xcal-when">${state} · <b>${fmt(a)} – ${fmt(b)}</b>${st ? ` · collectors stay until ${fmt(st)}` : ""}</p>${eventFinaleHTML(e, [a, b], +now) ? `<p class="xcal-when">${eventFinaleHTML(e, [a, b], +now, s => `<span class="xcal-on-now">${s}</span>`)}</p>` : ""}${e.ours ? `<p class="xcal-ours">${text(e.ours)}</p>` : ""}
      ${drow("Don't miss", items((e.miss || []).map(([t, lock]) => text(t, true) + (lock ? ` <span class="xcal-lock">once-a-year chance</span>` : ""))))}${drow("Drops", items((e.drops || []).map(t => text(t, true))))}${drow("Quests", quests)}
      ${!e.miss && !e.drops && !quests && e.blurb ? `<p>${text(e.blurb, true)}</p>` : ""}</section>`;
  }

  // the year ahead: a row a month, this one first, 31 days wide
  function drawYear(S) {
    const el = $("xcal1"), W = Math.max(760, el.clientWidth - NAME), d = new Date(S.now), y = d.getUTCFullYear(), m = d.getUTCMonth(), len = 31 * DAY;
    const months = Array.from({ length: 13 }, (_, i) => Date.UTC(y, m + i, 1)), t0 = months[0], t1 = months[12];
    const evs = Object.values(EVENTS).flatMap(e => windows(e, t0, t1).map(w => { const need = needs(e, w, S.o);
      return { w, id: e.id, name: e.name, rank: need && !need.length ? 3 : e.rank || 3, tip: barCard(e, w, need, S.o) }; }));
    if (sel === undefined) sel = Object.values(EVENTS).map(e => ({ e, w: eventWindow(e, new Date(S.now)) })).filter(v => v.w[0] - S.now <= 7 * DAY).sort((p, q) => p.w[0] - q.w[0])[0]?.e.id ?? null;
    const lines = x => Array.from({ length: 30 }, (_, i) => `<i${(i + 1) % 7 ? "" : ' class="xcal-strong"'} style="left: ${px(x(0) + W * (i + 1) / 31)}"></i>`).join("");
    // (an event that runs over two months: named once, in the month most of it is in)
    const share = (v, i) => Math.min(v.w[1], months[i + 1]) - Math.max(v.w[0], months[i]), home = v => months.slice(0, 12).map((_, i) => i).sort((p, q) => share(v, q) - share(v, p) || p - q)[0];
    const rows = months.slice(0, 12).map((t, i) => row(`${monthSaid(t)} <small class="xcal-inline">${new Date(t).getUTCFullYear()}</small>`, track(t, months[i + 1], len, W, lines, evs.filter(v => (v.w[2] || v.w[1]) > t && v.w[0] < months[i + 1]).map(v => (home(v) === i ? v : { ...v, name: "" })), [], S.now), i === 0));
    const axis = Array.from({ length: 31 }, (_, i) => `<span style="left: ${px(W * (i + 0.5) / 31)}">${i + 1}</span>`).join("");
    el.innerHTML = `${grid(W, axis, rows)}${sel ? detailHTML(EVENTS[sel], evs.find(v => v.id === sel), S, [...new Set([...evs].sort((p, q) => p.w[0] - q.w[0]).map(v => v.id))]) : ""}${S.o ? "" : `<p class="xcal-note">No characters are saved here yet: the events show as if every one were needed.</p>`}`;
  }

  // made on: a row a year (the years with a character or a release in them; the others said between), its months
  // across. The releases: the campaigns and the big updates, by the Guild Wars Wiki (War in Kryta: the day war was declared)
  // (a flag's line: its words, a profession's icon for each {p:its number})
  const flagCard = f => `<div class="xcal-fcard"><b>${esc(f.name)}</b>${(/^\d{4}-/.test(f.what[0]?.[0]) ? f.what : [[f.t, f.what]]).map(([d, ws]) => `<span>${day(typeof d === "string" ? Date.parse(d) : d, true)}</span><ul>${ws.map(w => (Array.isArray(w) ? `<li>${flagLine(w[0])}<ul>${w[1].map(v => `<li>${flagLine(v)}</li>`).join("")}</ul></li>` : `<li>${flagLine(w)}</li>`)).join("")}</ul>`).join("")}</div>`;
  const flagLine = w => esc(w).replace(/\{p:(\d+)\}/g, (_, n) => `<img class="xcal-fcard-prof" src="${profImg(+n)}" alt="${PROFS[n]}">`);
  const RELEASES = (typeof GW_RELEASES === "undefined" ? [] : GW_RELEASES).map(([d, kind, name, what]) => ({ t: Date.parse(d), kind, name, what }));  // (what: its lines, one with lines under it as [it, those]; or, of one that came in parts, [each part's day, its lines])
  // (a flag's kind: "release", a campaign, an expansion or new areas to go to; "content", the rest)
  // (the yearly events, a shadow down their days in every year since they began: [the event, its first year]; the
  // Anniversary Celebration a week long until 2015 made it two; Wintersday's last days, in the next January, left out;
  // the first Wayfarer's Reverie, in 2012, from August 18 to September 3)
  const SHADOWS = [[2, 2010, 1], [3, 2007, 1], [7, 2008, 1], [9, 2010, 1], [10, 2010, 1], [12, 2010, 1],  // (the smaller ones: fainter, another colour, under the others)
    [5, 2007], [8, 2012], [13, 2005], [1, 2007], [4, 2010], [6, 2006], [11, 2005]];
  // a character's hover card: its name and modes, what it is, when it was made, its titles, its own line
  // (a character's card: its name, its Kind of a Big Deal rank said of it as the character header says it, its profession and campaign, when it was made, its account)
  const SAYS = ["", "Kind of a Big Deal", c => `People Know ${({ m: "Him", f: "Her" })[c.gender] || "Them"}`, "Very Important", "Has Many Leather-Bound Books", "Smells of Rich Mahogany", "A God Walking Amongst Mere Mortals"];
  function card(v, o) { const c = v.c, p = profOfKept(c.profession), t = TITLES[10], r = titleRankOf(t, c, o), say = typeof SAYS[r] === "function" ? SAYS[r](c) : SAYS[r];
    return `<div class="xcal-card" style="--pc: ${profVar(p)}"><b class="xcal-card-name"><img src="${profImg(p)}" alt="">${esc(c.name)}${nameModes(c).map(m => `<img class="xcal-card-mode" src="img/modes/${m}.png" alt="${esc(NAME_MODES[m])}">`).join("")}</b>`
      + (say ? `<span${r >= titleMax(t) ? ' class="xcal-card-gwamm"' : ""}>${esc(say)}</span>` : "")
      + `<span>${p ? PROFS[p] : ""}${c.campaign ? `${p ? " · " : ""}${campaignName(c.campaign)}` : ""}</span>`
      + `<span>Made ${span(v.lo, v.hi, true)}</span><span>Account: #${v.ai + 1} ${esc(accountName(o.accounts[v.ai]))}</span>`
      + (c.note ? `<i class="xcal-card-note">${esc(c.note)}</i>` : "") + "</div>"; }
  function drawMade(S) {
    const el0 = $("xcalm");
    const yd = t => (t - Date.UTC(new Date(t).getUTCFullYear(), 0, 1)) / (365 * DAY), W0 = Math.max(760, el0.clientWidth - NAME);
    // (a flag's name is always right of its line: room for the late ones past the year's end, inside the table)
    const G = Math.ceil(Math.max(0, ...[...new Set(RELEASES.map(f => new Date(f.t).getUTCFullYear()))].map(y => { let end = -99; for (const f of RELEASES.filter(f => new Date(f.t).getUTCFullYear() === y)) end = Math.max(yd(f.t) * W0, end + 6) + f.name.length * 7.6 + 24; return end - W0; }))), el = el0, W = Math.max(760 - G, W0 - G), len = 366 * DAY, yr = t => new Date(t).getUTCFullYear();
    const items = S.chars.filter(v => v.hi - v.lo <= AGE_YEAR).map(v => ({ ...v, y: yr((v.lo + v.hi) / 2), a: v.lo, b: v.hi, said: v.c.name, html: esc(v.c.name), wide: v.hi - v.lo > 31 * DAY, tip: card(v, S.o) }));
    // (every year from the first there is anything in to this one: a row each, with a line for its flags and a line for its characters, whichever it has; one with neither is a thin row)
    const y0 = Math.min(...items.map(it => it.y), ...RELEASES.map(f => yr(f.t))), endT = Math.max(S.now, ...RELEASES.map(f => f.t)), years = Array.from({ length: yr(endT) - y0 + 1 }, (_, i) => y0 + i);
    // (a date at the same place in every row: each month as wide as in a year of 365 days, a leap year's February squeezed into it)
    const MLEN = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31], MAT = MLEN.map((_, i) => MLEN.slice(0, i).reduce((a, b) => a + b, 0));
    const at = y => t => { const c = Math.min(Date.UTC(y + 1, 0, 1), Math.max(Date.UTC(y, 0, 1), t)); if (c >= Date.UTC(y + 1, 0, 1)) return W;
      const m = new Date(c).getUTCMonth(), m0 = Date.UTC(y, m, 1); return W * (MAT[m] + MLEN[m] * (c - m0) / (Date.UTC(y, m + 1, 1) - m0)) / 365; };
    const nowM = new Date(endT).getUTCMonth(), lines = y => () => MAT.concat(365).filter((d, i) => (y < yr(endT) || i <= nowM + 1) && Date.UTC(y, 0, 1) + d * DAY >= Date.UTC(new Date(RELEASES[0].t).getUTCFullYear(), new Date(RELEASES[0].t).getUTCMonth(), 1)).map(d => `<i class="xcal-strong" style="left: ${px(W * d / 365)}"></i>`).join("");
    const ref = yr(endT), rows = [], shadows = y => (y < 0 ? [] : SHADOWS).flatMap(([id, since, minor]) => windows(EVENTS[id], Date.UTC(y, 0, 1), Date.UTC(y + 1, 0, 1)).filter(w => yr(w[0]) === y && y >= since).map(w => ({ w: id === 5 && y < 2015 ? [w[0], Date.UTC(y, 3, 29, 19), 0] : id === 8 && y === 2012 ? [Date.UTC(2012, 7, 18, 19), Date.UTC(2012, 8, 3, 19), 0] : w, name: EVENTS[id].name, minor })));
    const has = y => RELEASES.some(f => yr(f.t) === y), runs = years.map(y => ({ from: y, to: y, has: has(y) }));
    const cut = Date.UTC(ref, nowM + 1, 1);  // (the table ends with this month, or the month of the last flag when that is still to come)
    for (const r of runs) { const y = r.to, mine = items.filter(it => it.y === y), said = r.from === r.to ? `${y}` : `${r.from} – ${r.to}`;
      const t = track(Date.UTC(y, 0, 1), Date.UTC(y + 1, 0, 1), len, W, lines(y), shadows(y).filter(v => v.w[0] < cut).map(v => ({ ...v, w: [v.w[0], Math.min(v.w[1], cut), 0] })), [], 0, false, false, RELEASES.filter(f => yr(f.t) === y), mine, at(y));
      rows.push(row(r.has ? said : `<span class="xcal-bare">${said}</span>`,t)); }
    // (this year's row stops after this month: no lines for the months to come)
    if (rows.length) rows[rows.length - 1] = rows[rows.length - 1].replace('<div class="xcal-row', `<div style="--xcal-last: ${px(NAME + W * (MAT[nowM + 1] ?? 365) / 365 + 1)}" class="xcal-row xcal-lastrow`);
    const axis = MAT.map((d, i) => `<span style="left: ${px(W * d / 365)}">${monthSaid(Date.UTC(ref, i, 1))}</span>`).join("");
    el.innerHTML = `${years.length ? grid(W + G, axis, rows, true, NAME, NAME + W + 1) : ""}
      ${S.wide.length ? `<p class="xcal-note">Known to no better than a year: ${S.wide.map(v => `${esc(v.c.name)} (${yr(v.lo)}–${yr(v.hi)})`).join(", ")}</p>` : ""}`;
  }

  // (drawn to its width, so drawn again when that changes)
  function draw() { const S = state(), hist = tab === "historic";
    // (the times of the festival picked: yours or UTC's, as picked here)
    if ($("tz")) { $("tz").innerHTML = utc ? `Times are in UTC (<a id="tzflip">change to your time</a>).` : `Times are in your time (<a id="tzflip">change to UTC</a>).`;
      $("tzflip").onclick = () => { utc = !utc; try { localStorage.setItem("events-utc", utc ? "1" : "0"); } catch (e) {} draw(); }; }
    if (hist) drawMade(S); else drawYear(S);
    light(null); said(); stick(); }
  // (a flag clicked: its hover box stays, where the hover puts it, until it is clicked again, or anything else is; a character clicked: its account's stay lit, the same way)
  function stick() { document.querySelector(".xcal-stuck")?.remove();
    const el = tab === "historic" && pin ? [...document.querySelectorAll("#xcalm [data-pin]")].find(x => x.dataset.pin === pin) : null; if (!el) return;
    const box = Object.assign(document.createElement("div"), { className: "tip wide xcal-stuck", innerHTML: el.dataset.kept });
    document.body.append(box);
    const r = el.getBoundingClientRect(), w = box.offsetWidth, h = box.offsetHeight;
    box.style.left = `${Math.max(4, Math.min(document.documentElement.clientWidth - w - 4, r.left + r.width / 2 - w / 2)) + scrollX}px`;
    box.style.top = `${(r.top - h - 6 < 4 ? r.bottom + 6 : r.top - h - 6) + scrollY}px`; }
  // (let go, with no redrawing: what the pointer is on stays as it is)
  function unpin() { const el = document.querySelector("#xcalm .xcal-pinned"); pin = null; document.querySelector(".xcal-stuck")?.remove();
    if (el) { el.classList.remove("xcal-pinned"); el.dataset.tipHtml = el.dataset.kept; delete el.dataset.kept; } }
  addEventListener("click", e => { if (pin && !e.target.closest?.("[data-pin], .xcal-stuck")) unpin(); });
  addEventListener("keydown", e => { if (e.key !== "Escape") return; if (pin) unpin(); else if (lit != null) setLit(null); });
  // (a kept box goes when anything else with a hover box is hovered)
  addEventListener("mouseover", e => { if (pin && e.target.closest?.("[data-tip], [data-tip-html]")) unpin(); });
  document.querySelector(".xcal-page").addEventListener("click", e => { const t = e.target.closest("[data-ev], [data-pin], #xcalm .xcal-dot"); if (!t) return;
    // (a character's icon: its account's stay lit, or no longer when they were; the line under the title says whose, and lets them go)
    if (t.matches(".xcal-dot")) { e.preventDefault(); setLit(t.dataset.ai === lit ? null : t.dataset.ai); return; }
    if (t.dataset.pin) { e.preventDefault(); pin = pin === t.dataset.pin ? null : t.dataset.pin; }
    else sel = sel === +t.dataset.ev ? null : +t.dataset.ev;
    draw(); });
  document.querySelector(".xcal-page").addEventListener("keydown", e => { if ((e.key === "Enter" || e.key === " ") && e.target.matches?.("[data-ev], span[data-pin]")) { e.preventDefault(); e.target.click(); } });
  // (over a character's icon: every character of its account stands out as it does)
  // (and those of the account lit stay so)
  function light(ai) { ai ??= lit;
    if (ai != null && !document.querySelector(`#xcalm .xcal-dot[data-ai="${CSS.escape(ai)}"]`)) ai = null;  // (an account with no character here: none lit)
    for (const x of document.querySelectorAll("#xcalm .xcal-dot")) x.classList.toggle("xcal-same", ai != null && x.dataset.ai === ai);
    $("xcalm")?.classList.toggle("xcal-lighting", ai != null); }
  // (the account lit: kept in the address, so the page comes back as it was left, and said under the title)
  function setLit(ai) { lit = ai; const q = new URLSearchParams(location.search); if (ai == null) q.delete("acct"); else q.set("acct", +ai + 1);
    history.replaceState(null, "", `${location.pathname}${q.size ? `?${q}` : ""}`); light(null); said(); }
  function said() { const el = $("xcal-lit"), o = lit != null && User.stored() != null && !User.broken() ? User.data() : null, a = o?.accounts[+lit]; if (!el) return;
    el.hidden = !a || !document.querySelector(".xcal-same"); if (!el.hidden) el.innerHTML = `Lit: #${+lit + 1} ${esc(accountName(a))} (<a role="button" tabindex="0">show all</a>)`; }
  for (const ev of ["click", "keydown"]) $("xcal-lit")?.addEventListener(ev, e => { if (e.target.closest("a") && (ev === "click" || e.key === "Enter" || e.key === " ")) { e.preventDefault(); setLit(null); } });
  const same = on => e => { const d = e.target.closest?.(".xcal-dot"); if (d) light(on ? d.dataset.ai : null); };
  for (const [ev, on] of [["mouseover", true], ["focusin", true], ["mouseout", false], ["focusout", false]]) $("xcalm")?.addEventListener(ev, same(on));
  // the calendar icon by the picked festival's name: every year (its dates are the same each year; picked first) or
  // the next one; the festival's own length, with what not to miss in its details
  $("xcal1")?.addEventListener("click", ev => { const ic = ev.target.closest("[data-cal-ev]"); if (!ic) return;
    const e = EVENTS[ic.dataset.calEv], now = new Date(), cur = eventWindow(e, now), on = cur[0] <= now, next = on ? eventWindow(e, new Date(+cur[1] + 1000)) : cur;
    const plain = h => { const d = document.createElement("div"); d.innerHTML = h; return d.textContent; };
    const fmt = d => d.toLocaleString([], { month: "long", day: "numeric", hour: "2-digit", minute: "2-digit", ...(utc ? { timeZone: "UTC", hourCycle: "h23" } : {}) }) + (utc ? " UTC" : "");
    const of = ([a, b, st], recur) => ({ title: `Guild Wars: ${e.name}`, start: +a, end: +b, page: "events", recur,
      details: [...(e.miss || []).map(([t]) => `- ${plain(text(t, true))}`), st ? `Collectors stay until ${fmt(st)}.` : ""].filter(Boolean).join("\n") });
    const said = d => d.toLocaleString([], { year: "numeric", month: "short", day: "numeric", ...(utc ? { timeZone: "UTC" } : {}) }), dates = ([a, b]) => `<span class="dim">· ${said(a)} – ${said(b)}</span>`;
    calDialog(e.name, [{ said: `Every year${on ? ", from this one" : ""}`, event: of(cur, "FREQ=YEARLY") }, { said: `The next one ${dates(next)}`, event: of(next) }]); });
  // (a festival begins or ends, or a minute passes: the calendar said again, unless a hover box is up or kept)
  const again = () => { if (tab === "yearly" && !pin && !document.querySelector(".tip:not([hidden])")) draw(); };
  setInterval(again, 60000); addEventListener("eventreached", again);
  let wait; addEventListener("resize", () => { clearTimeout(wait); wait = setTimeout(draw, 150); });
  draw();
})();

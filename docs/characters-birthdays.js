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
  // the order of the check column (the chart's lanes are in it too): the windows open now, and the ones about to open
  // (within SOON), the soonest to close first: a short one opening in a moment comes before the ones open for hours
  // yet. Then the ones open the whole time (a boundary always inside: never pressing); then the windows not open, the
  // next to open first (later, below); the known-to-the-minute last. The tag names an open window's third (ageThird,
  // common.js), past the first: the middle, the time to ask, or the last (the front page's present: blue and red)
  const HOUR = 36e5, SOON = 15 * 6e4;
  function opportunity(a, now) {
    const W = a.hi - a.lo, start = a.inside ? a.end - W : a.start, end = start + W;
    const why = a.inside ? ["", "ask", "late"][ageThird(a, now)] : "";
    if (a.inside && a.end === Infinity) return [1, 0, why];
    if (a.inside || start - now <= SOON) return [0, end - now, why];
    return [2, start - now, ""];
  }
  // the windows not open yet, in order ({ id, start, len } each; id -> place): the next to open first; ones opening
  // within SOON of each other count as opening together (which is first by a minute doesn't matter), the shorter
  // first: the one that can be missed
  function later(xs) {
    const by = [...xs].sort((a, b) => a.start - b.start);
    let first = -Infinity, n = -1;
    for (const x of by) { if (x.start - first > SOON) { first = x.start; n++; } x.n = n; }
    by.sort((a, b) => a.n - b.n || a.len - b.len || a.start - b.start);
    return new Map(by.map((x, i) => [x.id, i]));
  }
  /* Coming up (the title line's "Show coming up"; kept in this browser): before the list, a lane for each character
     whose range a reading can still narrow, its windows drawn from now on, each a long diamond as thick as a check is
     worth then: widening from the open to the best check (halfway), narrowing to the close. The scale is the shortest
     that shows the three windows soonest to close whole, till one is picked (for this visit). A character with a
     boundary always inside is named under the lanes. A lane under the pointer marks its row in the list, and a row its
     lane; nothing else happens there. */
  // (the longest: a month as /age counts them, a twelfth of a year, in which every window comes round once)
  const UP_SCALES = [[36e5, "1 hour"], [DAY, "24 hours"], [7 * DAY, "7 days"], [MONTH, "31 days"]];
  // (upScale: the span shown, picked once from what comes up and then kept: it changes on a click on another, or a
  // reload, not as readings come in or time passes. upKeep: the characters whose age was read while their lane showed:
  // the lane stays, though its window may have closed or moved out of the span, until a span is clicked or a reload)
  // (upAll: every lane, the far ones too: off again on a reload. Without it only the windows open now or opening
  // within a day have a lane; the table under the chart lists everyone either way)
  let upOn = false, upScale = null, upMin = 0, upAll = false;
  const upKeep = new Set();
  let upDrawn = new Map();  // (the lanes last drawn, each with the range it was drawn from: one drawn again from another range is kept)
  try { upOn = localStorage.getItem("bd-coming") === "1"; } catch { /* (no storage: closed) */ }
  // a character's windows from now till t1, [start, end] each (the one open now first); null: a boundary always inside
  function upWindows(r, now, t1) {
    const a = ageAt(r.made, now), W = r.hi - r.lo, out = [];
    if (a.inside && a.end === Infinity) return null;
    // (the one open now, or the next to open; then each boundary after the one before's: a young character's day-long
    // range has them a day apart, one opening as the last closes)
    let s = a.inside ? a.end - W : r.lo + ageNextX(now - r.lo - 1000);
    for (let n = 0; n < 80 && s <= t1; n++) { out.push([s, s + W]); const next = r.lo + ageNextX(s - r.lo + 1000); if (next <= s) break; s = next; }
    return out;
  }
  // the axis' lines (in the page's zone), each with its label and a shorter one for a narrow chart: every ten minutes
  // on the hour's scale, every third hour on the day's (midnight stronger, named by its day), else every midnight:
  // the day's name on the week's, every fourth with its date on the month's
  function upTicks(t0, t1, span) {
    const z = utc ? { timeZone: "UTC" } : {}, h23 = utc ? { hourCycle: "h23" } : {}, d = new Date(t0), out = [];
    const mins = span <= HOUR, hours = !mins && span <= DAY, week = span <= 7 * DAY, f = o => new Intl.DateTimeFormat(undefined, { ...z, ...o });
    const fmt = mins ? f({ hour: "numeric", minute: "2-digit", ...h23 }) : hours ? f({ hour: "numeric", ...h23 }) : week ? f({ weekday: "long" }) : f({ day: "numeric", month: "short" });
    const day = f({ weekday: "long" }), short = f({ weekday: "short" }), hr = () => (utc ? d.getUTCHours() : d.getHours()), min = () => (utc ? d.getUTCMinutes() : d.getMinutes());
    if (mins) { if (utc) d.setUTCMinutes(min() - min() % 10 + 10, 0, 0); else d.setMinutes(min() - min() % 10 + 10, 0, 0); }
    else if (utc) d.setUTCHours(hours ? hr() - hr() % 3 + 3 : 24, 0, 0, 0); else d.setHours(hours ? hr() - hr() % 3 + 3 : 24, 0, 0, 0);
    for (let n = 0; d.getTime() < t1 && n < 40; n++) {
      const midnight = hours && !hr(), said = mins || (hours && !midnight) ? fmt.format(d) : hours ? day.format(d) : week || n % 4 === 0 ? fmt.format(d) : "";
      out.push([d.getTime(), said, midnight, midnight || (week && !mins && !hours) ? short.format(d) : said]);
      if (mins) d.setTime(d.getTime() + 6e5); else if (hours) d.setTime(d.getTime() + 3 * HOUR); else if (utc) d.setUTCDate(d.getUTCDate() + 1); else d.setDate(d.getDate() + 1);
    }
    return out;
  }
  function drawUp() {
    const el = $("bdtl");
    el.hidden = !upOn || !shown.length;  // (no list: no chart)
    if (el.hidden) return;
    const now = Date.now(), all = shown.filter(r => !r.none && !r.done).map(r => ({ r, w: upWindows(r, now, now + UP_SCALES.at(-1)[0]) }));
    for (const r of shown) if (upDrawn.has(r.id) && upDrawn.get(r.id) !== String(r.made)) upKeep.add(r.id);
    const kept = shown.filter(r => upKeep.has(r.id) && (r.none || r.done));  // (known to the minute now: a lane with nothing on it)
    upMin = Math.floor(now / 6e4);
    if (!all.length && !kept.length) { el.innerHTML = `<p class="dim bdtl-none">Nothing coming up: no character has a window to wait for.</p>`; return; }
    const timed = all.filter(x => x.w && x.w.length), always = all.filter(x => !x.w);
    // (the span picked: the shortest that shows the soonest window whole, in a third of its width at most: a week-long
    // one in 31 days, one of a few hours in 24)
    const first = timed.map(x => x.w[0]).sort((a, b) => Math.max(now, a[0]) - Math.max(now, b[0]) || a[1] - b[1])[0];
    if (upScale == null && first) upScale = (UP_SCALES.find(([s]) => s >= first[1] - now && s >= 3 * (first[1] - Math.max(now, first[0]))) || UP_SCALES.at(-1))[0];
    const span = upScale ?? UP_SCALES.at(-1)[0], t1 = now + span;
    const at = t => 100 * (Math.min(t1, Math.max(now, t)) - now) / span;
    // (the ones open now or about to open first, the soonest to close first; then the next to open (later): the same at every scale)
    const soon = x => x.w[0][0] - now <= SOON, place = later(timed.filter(x => !soon(x)).map(x => ({ id: x.r.id, start: x.w[0][0], len: x.w[0][1] - x.w[0][0] })));
    timed.sort((a, b) => soon(b) - soon(a) || (soon(a) ? a.w[0][1] - b.w[0][1] || a.w[0][0] - b.w[0][0] : place.get(a.r.id) - place.get(b.r.id)));
    const lanes = timed.map(x => ({ r: x.r, w: x.w.filter(([s]) => s < t1), far: x.w[0][0] - now > DAY })).filter(x => x.w.length || upKeep.has(x.r.id)).concat(kept.map(r => ({ r, w: [] })));
    // (a kept lane stays where it was among the lanes, not where its new range would sort it)
    const was = [...upDrawn.keys()], pinned = lanes.filter(x => upKeep.has(x.r.id) && was.includes(x.r.id)).sort((a, b) => was.indexOf(a.r.id) - was.indexOf(b.r.id));
    for (const x of pinned) { lanes.splice(lanes.indexOf(x), 1); }
    for (const x of pinned) lanes.splice(Math.min(was.indexOf(x.r.id), lanes.length), 0, x);
    // (the far ones, their lanes left out unless all are asked for: one kept for a reading just made stays)
    const far = lanes.filter(x => x.far && !upKeep.has(x.r.id));
    if (!upAll) for (const x of far) lanes.splice(lanes.indexOf(x), 1);
    const more = far.length ? ` · <a data-all>${upAll ? "show soon" : `show all (${far.length} more)`}</a>` : "";
    const name = r => `<span class="bdtl-name"><span ${r.num}>#${r.acctAt + 1}</span><img src="${profImg(r.c.profession || 0)}" alt=""><span>${esc(r.name)}</span></span>`;
    const ticks = upTicks(now, t1, span);
    const scales = UP_SCALES.map(([s, said]) => (s === span ? `<b>${said}</b>` : `<a data-scale="${s}">${said}</a>`)).join(" · ");
    el.innerHTML = `<div class="bdtl-head"><span>Coming up, the next ${scales}${more}</span><span class="bdtl-key"><i class="bdtl-win"></i>window open; the thicker, the more a check is worth</span></div>
      <div class="bdtl-grid"><div class="bdtl-lines">${ticks.map(([t, , strong]) => `<i${strong ? ' class="bdtl-mid"' : ""} style="left: ${at(t).toFixed(2)}%"></i>`).join("")}</div>
      <div class="bdtl-row bdtl-axis"><span class="bdtl-name">now</span><div class="bdtl-track">${ticks.filter(([t, said]) => said && at(t) < 96).map(([t, said, , short]) => `<span style="left: ${at(t).toFixed(2)}%" data-short="${short}"><b>${said}</b></span>`).join("")}</div></div>
      ${lanes.map(({ r, w }) => `<div class="bdtl-row" data-id="${r.id}">${name(r)}<div class="bdtl-track">${w.map(([s, e]) => { const a = Math.max(s, now), b = Math.min(e, t1), mid = (s + e) / 2;
        // (a long diamond, thicker the more a check is worth then: nothing at either end and the most halfway; a sliver kept at the ends, so the whole window shows)
        const half = t => 3 + 47 * (Math.min(t - s, e - t) / (mid - s)) ** 2, x = t => (b > a ? 100 * (t - a) / (b - a) : 0).toFixed(2);
        // (its sides a little hollow: drawn through points along it, the halfway point among them)
        const pts = [...new Set([...Array.from({ length: 25 }, (_, i) => a + (b - a) * i / 24), ...(mid > a && mid < b ? [mid] : [])])].sort((p, q) => p - q), shape = [...pts.map(t => `${x(t)}% ${(50 - half(t)).toFixed(1)}%`), ...pts.reverse().map(t => `${x(t)}% ${(50 + half(t)).toFixed(1)}%`)].join(", ");
        return `<i class="bdtl-win" data-s="${s}" data-e="${e}" style="left: ${at(a).toFixed(2)}%; width: ${(at(b) - at(a)).toFixed(2)}%; clip-path: polygon(${shape})"></i>`; }).join("")}</div></div>`).join("")}
      ${lanes.length || always.length ? "" : `<p class="dim bdtl-none">${far.length && !upAll ? "No window is open, or opens within a day." : `No window opens in the next ${UP_SCALES.find(([s]) => s === span)[1]}.`}</p>`}</div>
      ${always.length ? `<p class="dim bdtl-always">Open the whole time (a wide range): ${always.map(x => esc(x.r.name)).join(", ")}</p>` : ""}`;
    upDrawn = new Map(lanes.map(x => [x.r.id, String(x.r.made)]));
    upAt = [now, span]; upCross();
  }
  // the time under the cursor: a line down the lanes, its time said on the axis (to the minute on the short scales, as near as a
  // pixel tells on the long ones); the chart is drawn again each minute, so the line is put back where the cursor still is
  let upAt = null, upX = null;
  const upCrossFmt = [0, 1].map(u => [0, 1].map(date => new Intl.DateTimeFormat(undefined, { weekday: "long", ...(date ? { day: "numeric", month: "short" } : {}), hour: "numeric", minute: "2-digit", ...(u ? { timeZone: "UTC", hourCycle: "h23" } : {}) })));
  const upIn = ms => { const m = Math.round(ms / 6e4), d = Math.floor(m / 1440), h = Math.floor(m % 1440 / 60);
    return m < 1 ? "now" : "in " + (d ? `${d}d${h ? ` ${h}h` : ""}` : h ? `${h}h${m % 60 ? ` ${m % 60}m` : ""}` : `${m}m`); };
  // (where on the chart a screen x is: how far along, and the time there; null off the lanes)
  const upTime = x => { const box = $("bdtl").querySelector(".bdtl-lines")?.getBoundingClientRect(), f = box && x != null && box.width ? (x - box.left) / box.width : -1;
    if (f < 0 || f > 1) return null;
    const [now, span] = upAt, step = span > 7 * DAY ? HOUR : span > DAY ? 6e5 : 6e4;
    return [f, Math.round((now + f * span) / step) * step, span]; };
  function upCross() {
    const lines = $("bdtl").querySelector(".bdtl-lines"), at = upTime(upX);
    let cur = lines?.querySelector(".bdtl-cur");
    for (const x of $("bdtl").querySelectorAll(".bdtl-pct")) x.remove();
    if (!at) { cur?.remove(); return; }
    if (!cur) { cur = document.createElement("i"); cur.className = "bdtl-cur"; cur.innerHTML = "<b></b>"; lines.append(cur); }
    const [f, t, span] = at;
    cur.style.left = `${(100 * f).toFixed(2)}%`; cur.classList.toggle("bdtl-cur-left", f > .7);
    cur.firstChild.textContent = `${upCrossFmt[+utc][+(span > DAY)].format(t)}${utc ? " UTC" : ""} · ${upIn(t - Date.now())}`;
    // (on each window the line crosses: how far through it that is; 50% is halfway, the best check)
    const there = upAt[0] + f * span;
    for (const w of $("bdtl").querySelectorAll(".bdtl-win[data-s]")) { const a = +w.dataset.s, b = +w.dataset.e;
      if (there < a || there > b || b <= a) continue;
      const pct = document.createElement("em"); pct.className = `bdtl-pct${f > .7 ? " bdtl-pct-left" : ""}`; pct.style.left = `${(100 * f).toFixed(2)}%`;
      pct.textContent = `${Math.round(100 * (there - a) / (b - a))}%`; w.parentNode.append(pct); }
  }
  /* A click on the lanes: a dialog for a check at that time (the time can be changed there): the characters with
     a window open then (the ones open the whole time too), and
     a link to Google Calendar's new-event page filled in with them (a quarter of an hour, the characters in its title) */
  const upWorth = t => shown.filter(r => !r.none && !r.done).map(r => { const a = ageAt(r.made, t), W = a.hi - a.lo;
    if (!a.inside) return null;
    if (a.end === Infinity) return { r, end: Infinity, said: "open the whole time" };
    const part = (t - (a.end - W)) / W;
    return { r, end: a.end, said: `${Math.round(100 * part)}% through, open until ${fmtWhen.format(a.end)}` }; })
    .filter(Boolean).sort((a, b) => a.end - b.end);
  function upInvite(t) {
    if (document.querySelector("dialog.bdtl-inv[open]")) return;
    const back = document.activeElement, d = document.createElement("dialog");
    d.className = "ask bdtl-inv"; d.setAttribute("aria-labelledby", "ask-t");
    const box = v => (utc ? new Date(v) : new Date(v - new Date(v).getTimezoneOffset() * 6e4)).toISOString().slice(0, 16);
    d.innerHTML = `<b id="ask-t">An /age check</b>
      <label class="bdtl-inv-at">at <input type="datetime-local" class="ask-input" value="${box(t)}">${utc ? " UTC" : ""}</label>
      <div class="bdtl-inv-list"></div>
      <div class="ask-btns"><button type="button" class="u-btn" data-close>Close</button><a class="u-btn bdtl-inv-go" target="_blank" rel="noopener">Add to Google Calendar</a></div>`;
    const fill = () => { const v = d.querySelector("input").value, at = v ? (utc ? Date.parse(v + "Z") : new Date(v).getTime()) : NaN, list = at ? upWorth(at) : [];
      d.querySelector(".bdtl-inv-list").innerHTML = list.length ? `<p class="dim">A window open then:</p>${list.map(({ r, said }) =>
        `<div class="bdtl-inv-row"><span ${r.num}>#${r.acctAt + 1}</span><img src="${profImg(r.c.profession || 0)}" alt=""><span>${esc(r.name)}</span><span class="dim">${said}</span></div>`).join("")}`
        : `<p class="dim">No character has a window open then.</p>`;
      const go = d.querySelector(".bdtl-inv-go"); go.hidden = !list.length;
      if (list.length) go.href = calLink({ title: `/age: ${list.map(x => x.r.name).join(", ")}`, start: at, end: at + 9e5, details: list.map(x => `${x.r.name}: ${x.said}`).join("\n"), page: "characters" }); };
    d.querySelector("input").addEventListener("input", fill); fill();
    document.body.append(d);
    d.addEventListener("click", e => { const r = d.getBoundingClientRect();
      if (e.target.closest(".bdtl-inv-go")) { setTimeout(() => d.close()); return; }  // (the event is on its way to the calendar: done here)
      if (e.target.closest("[data-close]") || (e.target === d && (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom))) d.close(); });
    d.addEventListener("close", () => { d.remove(); back?.focus?.(); });
    d.showModal();
  }
  $("bdtl").addEventListener("click", e => { const at = e.target.closest(".bdtl-track") && upTime(e.clientX); if (at) upInvite(at[1]); });
  $("bdtl").addEventListener("mousemove", e => { upX = e.target.closest(".bdtl-grid") ? e.clientX : null; upCross(); });  // (over the lanes, not the line above them)
  $("bdtl").addEventListener("mouseleave", () => { upX = null; upCross(); });
  // (a lane under the pointer: its row in the list marked)
  const upMark = id => { for (const r of shown) if (r.el) r.el.classList.toggle("bdtl-hit", r.id === id); };
  $("bdtl").addEventListener("mouseover", e => { const lane = e.target.closest(".bdtl-row[data-id]"); upMark(lane ? +lane.dataset.id : null); });
  $("bdtl").addEventListener("mouseleave", () => upMark(null));
  // (and the other way: a row of the list under the pointer marks its lane, and itself as the lane would)
  const upLane = id => { for (const l of $("bdtl").querySelectorAll(".bdtl-row[data-id]")) l.classList.toggle("bdtl-hit", +l.dataset.id === id); };
  $("bd").addEventListener("mouseover", e => { const tr = e.target.closest("tbody tr[data-id]"), id = tr ? +tr.dataset.id : null; upLane(id); upMark(upOn ? id : null); });
  $("bd").addEventListener("mouseleave", () => { upLane(null); upMark(null); });
  $("bdtl").addEventListener("click", e => { const a = e.target.closest("[data-scale]"); if (a) { upScale = +a.dataset.scale; upKeep.clear(); upDrawn.clear(); drawUp(); }
    if (e.target.closest("[data-all]")) { upAll = !upAll; drawUp(); } });
  /* Notices (the title line's bell, the Purveyor's Bell's picture beside the chart's links, grey while off; not kept:
     off on every visit till turned on, and off again when the chart is hidden): a sound as a window reaches a moment
     worth knowing, for every character whatever the list shows: one as it opens, two at the best check (halfway); the tab's title names the character till the tab is looked at. The
     moments are worked out again each minute, and from then on whenever the progress changes (a reading added: by the
     range it left). A browser plays no sound till the page has been clicked: turning them on is that click. A tab in
     the background runs late, by up to a minute. They sound on this page only, whichever of its tabs is shown. */
  const NOTE_SAID = ["", "window open", "best check"];
  let noteOn = false, noteCtx = null, noteLast = Date.now(), noteMin = 0, noteEvents = [], noteWas = null, noteMine = "", noteTimer = 0;
  const noteAudio = () => {
    try { const A = globalThis.AudioContext || globalThis.webkitAudioContext; if (!noteCtx && A) noteCtx = new A(); } catch { /* (no sound here) */ }
    return noteCtx ? Promise.resolve(noteCtx.resume?.()).catch(() => {}) : Promise.resolve();
  };
  // (n short tones; a browser that put the sound to sleep is asked to wake it first)
  function noteBeep(n) {
    noteAudio().then(() => {
      if (!noteCtx || noteCtx.state !== "running") return;
      for (let i = 0; i < n; i++) {
        const o = noteCtx.createOscillator(), g = noteCtx.createGain(), t = noteCtx.currentTime + i * 0.28;
        o.frequency.value = 880; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.25, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.2);
        o.connect(g); g.connect(noteCtx.destination); o.start(t); o.stop(t + 0.22);
      }
    });
  }
  // the moments ahead (and the open windows' own): [when, how many sounds, whose]
  function noteBuild(now = Date.now()) {
    noteEvents = []; noteMin = Math.floor(now / 6e4);
    if (!noteOn || User.broken()) return;
    for (const c of User.data().chars) {
      if (!c.bornBetween) continue;
      const [lo, hi] = c.bornBetween.map(Date.parse); if (hi - lo <= 6e4) continue;
      for (const [s, e] of upWindows({ made: c.bornBetween, lo, hi }, now, now + 2 * HOUR) || []) noteEvents.push([s, 1, c.name], [s + (e - s) / 2, 2, c.name]);
    }
  }
  // the ones reached since the last look (a late look: none older than five minutes): the most sounds among them, once
  function noteCheck(now) {
    if (!noteOn) return;
    const due = noteEvents.filter(([t]) => t > noteLast && t <= now && now - t < 5 * 6e4);
    noteLast = now;
    if (now >= (noteMin + 1) * 6e4) noteBuild(now);
    if (!due.length) return;
    const n = Math.max(...due.map(x => x[1]));
    noteBeep(n);
    if (noteWas == null) noteWas = document.title;
    document.title = noteMine = `● ${[...new Set(due.filter(x => x[1] === n).map(x => x[2]))].join(", ")}: ${NOTE_SAID[n]}`;
    clearTimeout(noteTimer); if (!document.hidden) noteTimer = setTimeout(noteClear, 15000);  // (one wait at a time: an earlier notice's does not take a later one's title)
  }
  // (the title back as it was: a while after it was set in a tab in view, or after the tab is looked at)
  const noteClear = () => { if (noteWas == null) return; if (document.title === noteMine) document.title = noteWas; noteWas = null; };
  document.addEventListener("visibilitychange", () => { if (!document.hidden && noteWas != null) { clearTimeout(noteTimer); noteTimer = setTimeout(noteClear, 8000); } });
  // the rows' order: by a column (its header clicked: again, the other way), set when the page loads (as kept, by
  // account) and when a header is clicked, then kept as ages are added (a new character last); by the check column,
  // redone each minute
  let order = null, prev = [], sortBy = "acct", sortDir = 1;
  const COLS = [["acct", "#", "Account"], ["name", "Character"], ["created", "Made on", "When it was made (your time, or UTC: the line under the title flips it), as far as it is known: a span of years, then the year, the month, the day, and the time once known to the minute; brighter the better it is known"],
    ["age", "Age", "How old it is: ~ when the range leaves a doubt"],
    ["range", "Window", "How long the time it can have been made in still is, in its largest unit and the next; readings of /age help for that long each time", "num"],
    ["check", "Opens in", "When readings of /age help: the window opening in so long, or open now with what's left and how far through (the best check at 50%). Sorted by the windows open now or about to open, the soonest to close first; then the ones open the whole time; then the windows not open, the next to open first (ones opening within 15 minutes of each other: the shorter first)", "chk"]];
  // (a link may name the column to open sorted by: "?sort=check", from the front page's present)
  // (ASKED: the address as it was asked for, characters.js)
  { const k = ASKED.get("sort"); if (COLS.some(([c]) => c === k) || k === "prof") sortBy = k; }
  // the rows shown, by character id: what the second-by-second refresh works from
  let shown = [];
  // an age's colour, as on the Overview: a gradient over the characters shown, oldest to newest (one character: none)
  let bdLo = 0, bdHi = 0;
  const ageColor = mid => (bdHi === bdLo ? "" : ` style="color: color-mix(in oklab, var(--gw6) ${Math.round(100 * (mid - bdLo) / (bdHi - bdLo))}%, var(--gw3))"`);
  // what a row's live cells say now: its age, when it was made, the range, the check, and the readings /age can give
  function cells(r, now) {
    // (no range yet: only the box to type its first reading in)
    if (r.none) return { age: "", created: "", range: "", check: "", add: ageAddHTML(r.c, now, false), key: { acct: r.acctAt, name: r.name.toLowerCase(), prof: r.c.profession || 99 } };
    const { lo, hi, done } = r, a = ageAt(r.made, now), mid = (lo + hi) / 2;
    // (the best check is when a boundary is at the middle, the next time if the one inside has passed it)
    const best = a.next >= now ? a.next : mid + ageNextX(now - mid), [tier, within, why] = opportunity(a, now);
    const add = ageAddHTML(r.c, now, false);  // (the column header says "/age says")
    return { age: `<span${ageColor(mid)}>${ageSaid(lo, hi, now)}</span>`, created: madeSaid(lo, hi),
      range: done ? "" : length(hi - lo),
      check: done ? "" : checkSaid(a, now, best, why),
      add, key: { acct: r.acctAt, name: r.name.toLowerCase(), prof: r.c.profession || 99, age: now - mid, created: lo, range: hi - lo, check: tier * 1e15 + within, tier, opens: a.start } };
  }
  const FIELDS = ["age", "created", "range", "check", "add"];
  // the live cells refreshed in place: only those whose text changed (a box being typed in, or a button being held, stays)
  let lastSort = 0;
  function tick() {
    const now = Date.now();
    noteCheck(now);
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
    if (upOn && Math.floor(now / 6e4) !== upMin) drawUp();  // (the lanes move with time: drawn again each minute)
  }
  // the rows in order: as kept (by account), or by the column clicked (ties as they were); the check column by
  // opportunity, its stand-outs first; clicked again, the whole table the other way round; the table's rows moved to match
  function reorder(fresh = false) {
    if (fresh || !order) {
      const last = sortBy === "check", was = x => { const i = (fresh ? order : prev).indexOf(x.id); return i < 0 ? 1e9 : i; };
      // (by account: the kept order outright; by a column: ties as they were; the ones with no range, which have
      // nothing in most columns, apart from the rest, so the order among the rest holds)
      const bare = sortBy !== "name" && sortBy !== "prof";
      // (the check column's windows not open: in the order they open, which only the rows together give)
      const place = last ? later(shown.filter(x => !x.none && !x.done && x.key.tier === 2).map(x => ({ id: x.id, start: x.key.opens, len: x.key.range }))) : null;
      const val = x => (place && place.has(x.id) ? 2e15 + place.get(x.id) : x.key[sortBy]);
      shown.sort((a, b) => sortBy === "acct" ? a.i - b.i
        : (bare && a.none !== b.none ? a.none - b.none : 0) || (last && a.done !== b.done ? a.done - b.done : 0) || (val(a) < val(b) ? -1 : val(a) > val(b) ? 1 : 0) || was(a) - was(b) || a.i - b.i);
      if (sortDir < 0) shown.reverse();  // (the other way: the whole table turned round, ties and all)
      order = shown.map(x => x.id);
    } else { const at = x => { const i = order.indexOf(x.id); return i < 0 ? order.length : i; }; shown.sort((a, b) => at(a) - at(b)); }
    // (by a column they have nothing in, the ones with no range yet stay last, either way round)
    if (sortBy !== "acct" && sortBy !== "name" && sortBy !== "prof") { shown = [...shown.filter(x => !x.none), ...shown.filter(x => x.none)]; order = shown.map(x => x.id); }
    const body = $("bd").querySelector("tbody");
    if (body) for (const r of shown) if (r.el && r.el.parentElement === body) body.append(r.el);
  }
  // (how the last column works: on its header's hover, and each button's own)
  const SAYS_TIP = "Type /age in the game, then hold the button that matches its answer: it narrows when the character was made. Undo takes it back, for five minutes.\nA character with no age yet has a box to type the answer in.\nTo pin the minute, watch an open window: set the reading, check /age each minute, and hold \"Just turned\" when it changes.";
  function render() {
    if (User.broken()) { shown = []; drawUp(); $("bd").innerHTML = `<p class="dim pg-empty">Your saved progress can't be read: see the <a href="backup">Backup</a> page to keep a copy of it and fix it.</p>`; return; }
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
      // (its account's number, in the account's colour: the list's first cell, and before its name in Coming up)
      r.num = `class="tb-acct${c.account in oldest ? "" : " dim"}"${(c.account in oldest && ageColor(oldest[c.account])) || ""}`;
      r.html = `<tr data-id="${c.id}"><td ${r.num} title="${esc(acct(c))}">#${r.acctAt + 1}</td><td><a class="n" href="characters?char=${encodeURIComponent(c.name)}" data-go="${c.id}"><img src="${profImg(c.profession || 0)}" alt="">${esc(c.name)}</a></td>
        <td data-f="created"></td><td data-f="age"></td><td class="num" data-f="range"></td><td class="dim" data-f="check"></td><td><div class="add" data-f="add"></div></td></tr>`;
      return r;
    });
    if (!rows.length) { shown = []; drawUp(); $("bd").innerHTML = `<p class="dim pg-empty">${all ? "No characters yet" : "No characters on it yet"}.</p>`; return; }
    shown = rows;
    const head = COLS.map(([k, t, tip, cls]) => k === "name" ? charHeadHTML(t, sortBy, sortDir) : `<th class="sort${k === "acct" ? " tb-acct" : cls ? ` ${cls}` : ""}"${tip ? ` title="${tip}"` : ""}><button type="button" data-sort="${k}">${t}<span class="sort-ar"${sortBy === k ? "" : " hidden"}>${sortDir > 0 || sortBy !== k ? "▴" : "▾"}</span></button></th>`).join("");
    $("bd").innerHTML = `<table class="xp-bd"><thead><tr>${head}<th class="bd-says"><span tabindex="0" data-tip="${esc(SAYS_TIP)}">What /age says</span></th></tr></thead><tbody>${rows.map(x => x.html).join("")}</tbody></table>
      <p class="bd-hist"><a href="history${all ? "" : `?acct=${o.accounts.findIndex(a => a.id === only) + 1}`}">See ${all ? "them all" : "this account's characters"} on Historic Events →</a></p>`;  // (where each was made, among what came out when: an account's lit there)
    for (const r of rows) r.el = $("bd").querySelector(`tr[data-id="${r.id}"]`);
    drawUp();  // (before the rows' order: the list may be sorted like it)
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
  // the title's line: which time the page is in, and its link to flip it
  const zoneSaid = () => { $("bd-tz").innerHTML = (utc ? `Times are in UTC (<a id="bd-tzflip">change to your time</a>).` : `Times are in your time (<a id="bd-tzflip">change to UTC</a>).`)
    + ` <a id="bdtl-flip">${upOn ? "Hide coming up" : "Show coming up"}</a>`
    // (with the chart: the notices' bell)
    + (upOn ? ` <a id="bdtl-note" class="bdtl-bell${noteOn ? " bdtl-bell-on" : ""}" role="button" aria-pressed="${noteOn}" aria-label="Notices" tabindex="0" data-tip="${noteOn ? "Notices are on: click to turn them off" : "Notices are off: click to turn them on"}.\nA sound as a window opens, two at the best check (halfway); the tab's title names the character."><img src="img/items/purveyors-bell.png" alt=""></a>` : ""); };
  $("bd-tz").addEventListener("click", e => {
    if (e.target.closest("#bdtl-flip")) { upOn = !upOn; try { localStorage.setItem("bd-coming", upOn ? "1" : "0"); } catch { /* (not remembered) */ }
      if (!upOn && noteOn) { noteOn = false; noteBuild(); noteClear(); }  // (the chart hidden: its notices off with it)
      zoneSaid(); drawUp(); return; }
    // (notices on: the click lets the sound play, and one sounds to show it does)
    if (e.target.closest("#bdtl-note")) { noteOn = !noteOn;
      noteLast = Date.now(); noteBuild(noteLast); if (noteOn) noteBeep(1); else noteClear(); zoneSaid(); return; }
    if (!e.target.closest("#bd-tzflip")) return;
    utc = !utc; try { localStorage.setItem("events-utc", utc ? "1" : "0"); } catch { /* (not remembered) */ }
    setZone(); zoneSaid(); render(); });
  // (the bell from the keyboard: Enter or Space, and it keeps the focus)
  $("bd-tz").addEventListener("keydown", e => { if ((e.key === "Enter" || e.key === " ") && e.target.closest("#bdtl-note")) { e.preventDefault(); e.target.closest("#bdtl-note").click(); $("bdtl-note")?.focus(); } });
  zoneSaid();
  render();
  globalThis.bdDraw = render;
  // (the progress changed: the notices worked out again, from now on)
  addEventListener("userchange", () => { noteLast = Date.now(); noteBuild(noteLast); render(); });
  setInterval(tick, 1000);
}

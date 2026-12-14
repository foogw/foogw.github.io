"use strict";
/* A mission's page, on the front page: ./?mission=<map id>. Objectives, rewards, bosses and foes, its map and where it
   sits in the story. */

VIEWS.mission = (() => {
  const ALL = Object.values(MISSIONS);
  const KINDS = { story: "Mission", challenge: "Challenge", competitive: "Competitive", elite: "Elite mission", pvp: "PvP" };
  const area = m => AREAS[m.id];
  const outpost = m => AREAS[m.outpost];
  const party = m => outpost(m)?.party || area(m)?.party || 0;
  const regionId = m => (outpost(m) || area(m))?.region;
  const camp = m => missionCampaign(m) ?? 0;

  const num = n => (n ? n.toLocaleString("en") : "—");
  function rewardsHTML(r) {
    if (!r) return '<p class="dim">No fixed rewards (score-based or none).</p>';
    if (r.points) return `<p class="rgoal">${num(r.xp)} XP for each completion.</p><table class="rewards">
      <tr><th></th><th class="num">${esc(r.points)}, first time</th><th class="num">Repeat</th></tr>
      ${["normal", "hard"].filter(k => r[k]).map(k => `<tr><td>${k === "normal" ? "Normal" : "Hard"} mode</td><td class="num">${num(r[k].first)}</td><td class="num">${num(r[k].repeat)}</td></tr>`).join("")}</table>`;
    const tiers = [...new Set(["normal", "hard"].flatMap(k => Object.keys(r[k] || {})))];
    const head = `<tr><th>${tiers.includes("bonus") ? "For" : "Tier"}</th>${r.by ? `<th>${esc(r.by[0].toUpperCase() + r.by.slice(1))}</th>` : ""}<th class="num">XP</th><th class="num">Gold</th><th class="num">Skill pts</th>${(r.extra || []).map(x => `<th class="num">${esc(x)}</th>`).join("")}</tr>`;
    return ["normal", "hard"].filter(k => r[k]).map(k => `<div class="rmode">${k === "normal" ? "Normal" : "Hard"} mode</div><table class="rewards">${head}${
      Object.entries(r[k]).map(([t, [xp, gold, sp, ...extra]]) => `<tr><td>${esc(t[0].toUpperCase() + t.slice(1))}</td>${r.by ? `<td>${esc((k === "hard" && r.tiers_hard?.[t]) || r.tiers?.[t] || "")}</td>` : ""}<td class="num">${num(xp)}</td><td class="num">${num(gold)}</td><td class="num">${sp}</td>${extra.map(v => `<td class="num">${v}</td>`).join("")}</tr>`).join("")}</table>`).join("");
  }
  // foes and allies, by group: [profession, level, name]
  // (bosses: the elites of the version played in this mission, eliteAt in common.js; a version with no elite says so)
  function creaturesHTML(list, boss = false, missionId) {
    if (!list?.length) return '<p class="dim">—</p>';
    let html = "", group;
    for (const x of list) {
      const c = CREATURES[x.creature] || {};
      if (!boss && c.group !== group) { group = c.group; if (group) html += `<tr><td colspan="3" class="grp">${esc(group)}</td></tr>`; }
      const level = x.level ? `${x.level[0]}${x.level[1] ? ` (${x.level[1]})` : ""}` : "";
      html += `<tr style="--pc:${profVar(c.profession)}"><td class="pdot" title="${PROFS[c.profession] || ""}">${c.profession ? PROF_ABBR[c.profession] : ""}</td><td class="num dim">${level}</td>
        <td>${boss ? LINK.boss(x.creature) : esc(c.name)}</td>${boss ? `<td>${eliteAt(x.creature, missionId).filter(e => SKILLS[e]).map(e => (SKILLS[e].elite ? eliteTick(e) : "") + LINK.skill(e)).join(" ")
          || (c.elites?.length ? '<span class="dim" title="This version of the boss has no elite skill">no elite here</span>' : "")}</td>` : ""}</tr>`;
    }
    return `<table class="npcs">${html}</table>`;
  }
  // its map, with where its bosses stand in it (data/bosses.js: the spots filed under the mission). A boss with several
  // places (one at a time): its dots unnamed, and named under the map
  // A mission whose bosses are met in a fixed order (data/missionmaps.js order): the spots numbered in it, the mission's
  // own portals marked (data/routing.js teleports, in the same order), and the way from the start through each boss in
  // turn drawn after the map is made (ways), the legs numbered where each begins
  const ordered = m => { const o = data("GW_MISSION_MAPS")?.order?.[m.id]; return o?.length && data("GW_MISSION_MAPS")?.starts?.[m.id] ? o : null; };
  const LEG_COLOR = NICK_COLORS[0];
  // a mission played through a dungeon's levels (itself the dungeon, or one it names: data/missionmaps.js through): each
  // level's map, as the dungeon's page draws it (another dungeon's: without that dungeon's own steps and boss); else ""
  function levelsMap(id) {
    const MM = data("GW_MISSION_MAPS"), own = VIEWS.dungeon?.find(id), d = own?.levels.length ? own : VIEWS.dungeon?.find(MM?.through?.[id]);
    return d?.levels.length ? d.levels.map((v, i) => `<h4 class="ms-lvh">${esc(v.name || `Level ${i + 1}`)}</h4>` + VIEWS.dungeon.levelMap(d, i, { bare: d !== own })).join("") + `<p class="llinks"><a href="${HREF.dungeon(d.id)}">${d === own ? "The way through its levels" : `${esc(AREAS[d.id].name)}, the dungeon on the same levels`} →</a></p>` : "";
  }
  function missionMap(m) {
    const levels = levelsMap(m.id);
    if (levels) return levels;
    const order = ordered(m);
    const all = Object.entries(data("GW_BOSS_SPOTS")?.spots || {}).map(([c, ss]) => [c, CREATURES[c]?.name.replace(/\s*\(boss\)$/, "") || "", ss.filter(s => s[0] === m.id && !s[3])]).filter(([, , ss]) => ss.length);
    if (order) all.sort((a, b) => (order.indexOf(+a[0]) + 1 || 99) - (order.indexOf(+b[0]) + 1 || 99));
    // (in order: its profession's icon in the dot's place; its number where its leg begins, and with its name in the list under the map)
    const spots = all.flatMap(([c, name, ss], k) => ss.map(s => ({ x: s[1], y: s[2], ...(ss.length > 1 ? { name: "" } : order?.includes(+c) ? { name: "", icon: profImg(CREATURES[c]?.profession) } : { name }) })));
    const note = all.filter(([, , ss]) => ss.length > 1).map(([c, name, ss]) => `${esc(name)}: ${spotsText(c, ss.length)}`).join(" · ");
    const portals = order ? (data("GW_ROUTING")?.teleports?.[m.id] || []).map(([x, y], n) => ({ at: [x, y], name: `Portal, opens when boss ${n + 1} dies` })).filter((p, n) => n >= 1 && n <= order.length) : null;
    if (portals) portals.unshift({ at: data("GW_ROUTING").teleports[m.id][0].slice(0, 2), name: "Portal from the start" });
    return (missionMapHTML(m.id, m.name, { spots, note, portals }) || mapHTML([m.id], { spots, note, portals })) + (order ? '<div class="nways"></div>' : "");
  }
  async function after(el, m) {
    const order = ordered(m), ways = el.querySelector(".nways");
    if (!order || !ways) return;
    const live = () => el.dataset.at === `mission=${m.id}`;
    const spot = c => (data("GW_BOSS_SPOTS")?.spots?.[c] || []).find(s => s[0] === m.id && !s[3]);
    const grid = await walkGrid([data("GW_MISSION_MAPS")?.missions?.[m.id]?.walk ?? m.id]);
    if (!live()) return;
    let from = { at: data("GW_MISSION_MAPS").starts[m.id], area: m.id };
    const legs = order.map(c => { const s = spot(c); const p = s && walkRoute(grid, from, [s[1], s[2]]); if (s) from = { at: [s[1], s[2]], area: m.id }; return p; });
    await markIcons(order.map(c => profImg(CREATURES[c]?.profession)));
    if (!live()) return;
    const view = el.querySelector(".gmap")?.mapView;
    // (each leg numbered where it begins on its boss's ground: after the portal, at the start of its last line)
    if (view) { view.ways = legs.map((p, n) => { const ls = p && walkLines(p); return ls && { lines: ls, color: LEG_COLOR, label: { at: ls.at(-1)[0], text: String(n + 1) } }; }).filter(Boolean); view.draw(); }
    const name = c => esc(CREATURES[c]?.name.replace(/\s*\(boss\)$/, "") || "");
    ways.innerHTML = legs.map((p, n) => `<span style="--c:${LEG_COLOR}">${n + 1} ${profIcon(CREATURES[order[n]]?.profession, "qp")} ${name(order[n])}: ${n ? `on from ${n}` : "from the start"}, ${p ? walkText(walkLength(p)) : "no way found"}</span>`).join("")
      + `<span class="dim">In this order, the portal to each opening when the boss before it dies. All of them: ${walkText(legs.reduce((a, p) => a + (p ? walkLength(p) : 0), 0))}</span>`;
  }
  function html(m) {
    const sub = [m.label && esc(`Mission ${m.label}`), regionLink(REGIONS[regionId(m)]), m.kind === "pvp" ? "PvP" : esc(CAMPAIGNS[camp(m)] || ""), m.kind !== "story" && esc(KINDS[m.kind] || "")].filter(Boolean).join(" · ");  // (region, then campaign, as every page; the region a link to its map)
    const before = ALL.filter(x => (x.leads_to || []).includes(m.outpost ?? m.id));
    const heroes = (m.hero || []).map(i => HEROES[i]).filter(Boolean);
    const teams = (BUILDDATA?.teams || []).filter(t => t.mission === m.id);
    const bonus = (m.objectives || []).find(o => o[2]);
    // (After and Leads to: its steps in the campaign's storyline; a mission in none, by the areas missions open)
    const near = storyNear(`m${m.id}`);
    const prev = near ? near.prev.map(storyLink) : before.map(x => LINK.mission(x.id)), next = near ? near.next.map(storyLink) : (m.leads_to || []).map(whereLink);
    const opens = near ? (m.leads_to || []).filter(i => !near.next.includes(`m${i}`)) : [];
    const facts = [
      // (the areas it opens, less a mission it leads to anyway)
      opens.length && ["Opens", opens.map(whereLink).join(", ")],
      // where it starts, and where it's played when that's an area of its own (Factions, Nightfall)
      outpost(m) && ["Outpost", LINK.area(m.outpost)],
      m.outpost !== m.id && [14, 17].includes(area(m)?.type) && ["Played in", `${LINK.area(m.id)} <span class="dim">(the area's page)</span>`],
      heroes.length && ["Required hero", heroes.map(heroChip).join(" and ")],
    ].filter(Boolean);
    const notes = [zaishenNote("zaishen-mission", e => e.mission === m.id), missionWhereNote(m.id)].filter(Boolean);
    return `<p class="back"><a href="missions">← All missions</a></p>
      ${storyStripHTML(prev, next, near && storylineHref(near.story.campaign, { m: m.id }))}
      <div class="sp-head" style="--pc:var(${CAMP_COLOR[camp(m)]})">
        <div class="sp-title"><h2>${esc(m.name)}${hasModes(m) ? doneTicks("missions", m.id, undefined, "Done in") : ""}</h2><div class="sp-sub">${sub}</div>${hasModes(m) ? wannabeNeeds("mission", m.id) : ""}${CHECK_AREAS[m.id] ? wannabeNeeds("check", CHECK_AREAS[m.id]) : ""}</div>
        ${party(m) ? `<div class="lstats"><span class="lstat"><small>Party</small><b>${party(m)}</b></span></div>` : ""}
      </div>
      ${notes.length ? `<ul class="lnotes">${notes.map(noteLi).join("")}</ul>` : ""}
      <div class="lgrid">
        <div class="lside">
          ${facts.length ? `<section class="lbox"><h4>Mission</h4><ul class="lrows">${facts.map(([k, v]) => `<li><span class="dim">${k}</span><span>${v}</span></li>`).join("")}</ul></section>` : ""}
          ${m.objectives?.length ? `<section class="lbox"><h4>Objectives</h4><ul class="qp-obj">${m.objectives.map(([d, o, b]) =>
            `<li style="--d:${d}"${b ? ' class="bonus"' : ""}>${b ? "<b>Bonus:</b> " : ""}${esc(o)}</li>`).join("")}</ul></section>` : ""}
          <section class="lbox"><h4>Rewards</h4>${bonus ? `<p class="rgoal"><b>Bonus:</b> ${esc(bonus[1])}</p>` : ""}${rewardsHTML(m.rewards)}</section>
          <section class="lbox"><h4>Bosses</h4>${creaturesHTML(m.bosses, true, m.id)}</section>
          <section class="lbox"><h4>Foes</h4>${creaturesHTML(m.foes)}</section>
        </div>
        <div class="lside">
          ${m.kind !== "pvp" ? missionMap(m) : ""}
          ${teams.length ? `<section class="lbox"><h4>Team builds</h4><ul class="lrows">${teams.map(t =>
            `<li><a href="builds?${esc(t.id)}">${esc(t.name)}</a><span class="dim">${t.builds.length} heroes</span></li>`).join("")}</ul></section>` : ""}
          <section class="lbox"><h4>Allies</h4>${creaturesHTML(m.allies)}</section>
        </div>
      </div>
      <p class="llinks">${wikiLink(m.wiki)}</p>`;
  }
  return { find: id => MISSIONS[id], title: m => m.name, html, after, levelsMap };
})();

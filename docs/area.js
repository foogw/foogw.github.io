"use strict";
/* An area's page, on the front page: ./?area=<map id>. Its exits around it by compass direction, what's there
   (services, bosses, quests) and its map. */

VIEWS.area = (() => {
  // PvP arenas show among an area's exits only on a PvP area's own page
  let pvp = false;
  const shown = l => pvp || !isPvP(l);
  const STORY = new Set((QUESTDATA?.storylines || []).flatMap(s => [...(s.nodes || []), ...(s.parts || []).flatMap(p => p.steps)]).map(n => n.quest).filter(Boolean));
  // the rotations that send you to an area (the Zaishen Mission and Vanquish say when, in a note of their own)
  const ROTATED = new Map();
  for (const r of Object.values(ROTATIONS)) if (!["zaishen-mission", "zaishen-vanquish"].includes(r.key)) for (const e of r.entries) {
    const id = e.area ?? e.mission;
    if (id != null) (ROTATED.get(id) || ROTATED.set(id, new Set()).get(id)).add(r.title);
  }
  const kind = l => (isOutpost(l) ? "out" : "exp");
  const areaLink = id => (AREAS[id] ? `<a href="${HREF.area(id)}" class="plink ${kind(AREAS[id])}">${esc(AREAS[id].name)}</a>` : "");
  const typeTag = l => `<span class="ltype t${l.type} ${areaGroup(l)}">${esc(TYPE_LABEL[l.type] || "")}</span>`;

  // an exit as a card: the area, what it is, and where it leads on to
  function exitCard(id, from) {
    const l = AREAS[id];
    const next = [...new Set((l?.exits || []).map(e => e.to))].filter(n => n !== from && AREAS[n] && shown(AREAS[n]));
    const meta = [TYPE_LABEL[l.type], l.party && `party ${partyReach(l).party}`].filter(Boolean).join(" · ");
    return `<div class="xcard ${kind(l)}" data-exit="${id}">${areaLink(id)}<div class="xmeta">${esc(meta)}</div>
      ${next.length ? `<div class="next">→ ${next.map(areaLink).join(", ")}</div>` : ""}</div>`;
  }
  // exits laid out by compass direction around the area: from where the portal is on the map (the game's, or one we
  // placed, data/routing.js), else the wiki's. Each gets its own cell where it can: an exit may take its cell or the
  // one either side of it, and the set of cells is chosen to keep them all nearest their true bearings together (so two
  // in the north with a third north-east shift to north-west, north and north-east, instead of one of them leaping)
  const COMPASS = ["NW", "N", "NE", "W", "", "E", "SW", "S", "SE"], ROSE = ["E", "SE", "S", "SW", "W", "NW", "N", "NE"];
  const angleOf = (at, [cx, cy]) => (Math.atan2(at[1] - cy, at[0] - cx) * 180 / Math.PI + 360) % 360;  // 0 = east, 90 = south
  const compassOf = (at, centre) => ROSE[Math.round(angleOf(at, centre) / 45) % 8];
  // (dirs: area id → direction, the wiki's for those without a portal, which keep their cell; angles: by id, for the
  // rest, which are placed around them)
  function spread(dirs, angles) {
    const ids = [...angles.keys()], taken = new Set([...dirs].filter(([id, d]) => d && !angles.has(id)).map(([, d]) => d));
    const off = (a, d) => Math.abs((a - ROSE.indexOf(d) * 45 + 540) % 360 - 180);
    let best = null;
    const go = (i, used, cost, pick) => {
      if (best && cost >= best.cost) return;
      if (i === ids.length) { best = { cost, pick: [...pick] }; return; }
      const a = angles.get(ids[i]);
      for (const d of ROSE) if (off(a, d) <= 67.5 && !used.has(d) && !taken.has(d)) { used.add(d); pick.push(d); go(i + 1, used, cost + off(a, d), pick); pick.pop(); used.delete(d); }
    };
    go(0, new Set(), 0, []);
    if (best) ids.forEach((id, i) => dirs.set(id, best.pick[i]));  // (none: more exits than cells, each at its own bearing)
    return dirs;
  }
  function exitsHTML(l, centre) {
    const placedAt = e => e.at || GW_ROUTING?.portals?.[l.id]?.[e.to];
    const seen = new Map(), angles = new Map();  // one card per area, at the direction of its first portal
    for (const e of l.exits || []) if (AREAS[e.to] && shown(AREAS[e.to]) && !seen.has(e.to)) {
      const at = placedAt(e); seen.set(e.to, at && centre ? compassOf(at, centre) : e.dir || ""); if (at && centre) angles.set(e.to, angleOf(at, centre)); }
    if (!seen.size) return `<p class="dim">${l.type === 5 ? "No exits: this outpost leads only into its mission." : "No exits: reached by map travel, or from a quest, mission or NPC."}</p>`;
    const exits = [...spread(seen, angles)], placed = exits.filter(([, d]) => d), loose = exits.filter(([, d]) => !d);
    const grid = placed.length ? `<div class="compass">${COMPASS.map(d => d
      ? `<div class="cell${placed.some(e => e[1] === d) ? "" : " none"}" data-dir="${d}">${placed.filter(e => e[1] === d).map(([id]) => exitCard(id, l.id)).join("")}</div>`
      : `<div class="cell here"><span>${esc(l.name)}</span></div>`).join("")}</div>` : "";
    return grid + (loose.length ? `<div class="xloose">${placed.length ? `<div class="xlabel">Direction not known</div>` : ""}${loose.map(([id]) => exitCard(id, l.id)).join("")}</div>` : "");
  }

  function notesHTML(l) {
    // an outpost (a challenge's too) is where its missions start; an elite mission's area is the mission itself
    const outpostHere = isOutpost(l);
    const missions = Object.values(MISSIONS).filter(m => m.outpost === l.id && (outpostHere || m.id !== l.id));
    const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
    const the = id => (/^the /i.test(MISSIONS[id]?.name || AREAS[id]?.name || "") ? "" : "the ");
    // the areas that may share its ground: the same terrain file on the same map (checked against the ground itself
    // once loaded: an outpost inside an area shares its terrain, not its ground)
    const same = l.terrain ? Object.values(AREAS).filter(x => x !== l && x.type !== 14 && x.type !== 17 && x.terrain === l.terrain && x.set === l.set) : [];
    const from = l.from || [];
    const notes = [
      // when the Zaishen dailies are next here, first
      zaishenNote("zaishen-vanquish", e => e.area === l.id && !e.creature),
      zaishenNote("zaishen-mission", e => e.mission === l.id),
      missions.length && `This outpost is where ${listText(missions.map(m => the(m.id) + LINK.mission(m.id)))} mission${missions.length > 1 ? "s start" : " starts"}.`,
      MISSIONS[l.id] && l.type !== 5 && !(outpostHere && MISSIONS[l.id].outpost === l.id) && `${the(l.id) ? "The " : ""}${LINK.mission(l.id)} mission is played here.`,
      same.length && `<span data-same="${same.map(x => x.id).join(",")}"></span>`,
      AREAS[l.ground] && `The same ground as ${areaLink(l.ground)}: its map is drawn here.`,
      l.after && `Completing the mission takes you to ${areaLink(l.after)}.`,
      l.gateway && `${listText(l.gateway.map(areaLink))} are reached from here, through a god's statue or an NPC.`,
      [14, 17].includes(l.type) && missionWhereNote(l.id),
      missionsIn(l.id).length && `${cap(listText(missionsIn(l.id).map(i => the(i) + LINK.mission(i))))} mission${missionsIn(l.id).length > 1 ? "s are" : " is"} played in this area's place.`,
      ROTATED.has(l.id) && `${listText([...ROTATED.get(l.id)].map(esc))} send${ROTATED.get(l.id).size > 1 ? "" : "s"} you here now and then: see when on the <a href="rotations">Rotations</a> page.`,
      ...(l.notes || []).map(text),
      from.length && (l.exits?.length ? `Also reached from ${listText(from.map(areaLink))}, with no way back there.` : `Entered from ${listText(from.map(areaLink))}.`),
    ].filter(Boolean);
    return notes.length ? `<ul class="lnotes">${notes.map(n => (n.startsWith("<span data-same") ? `<li hidden>${n}</li>` : noteLi(n))).join("")}</ul>` : "";
  }

  function html(l) {
    pvp = isPvP(l);
    const stat = (label, value, title = "") => `<span class="lstat" title="${esc(title)}"><small>${label}</small><b>${esc(value)}</b></span>`;
    // (the party: the outposts' it opens on to; bigger parties walked in through other areas said, each step up with
    // the nearest outposts of that size, and the caravan, if one)
    const reach = l.party ? partyReach(l) : { party: 0, ups: [] }, or = ids => ids.map(id => LINK.area(id)).join(' <span class="dim">or</span> ');
    const bigger = reach.ups.length && `<span class="lstat" title="The party size is the outpost's you leave from, and it stays through every portal"><small>Up to</small><b>${
      reach.ups.map(u => `party ${u.party} <span class="dim">from</span> ${or(u.from)}`).join(' <span class="dim">·</span> ')}${caravanMark(l.id)}</b></span>`;
    const stats = [l.party && stat("Party", reach.party), bigger, l.foes && stat("Vanquish", `${l.foes[0]}–${l.foes[1]} foes`, "Foes to kill for a vanquish"),
      l.levels && stat("Levels", l.levels)].filter(Boolean).join("");
    const box = (title, body) => (body ? `<section class="lbox"><h4>${title}</h4>${body}</section>` : "");
    const roles = new Map();  // one row per service, with every NPC who offers it
    for (const n of Object.values(NPCS)) if (n.area === l.id) for (const r of n.roles || []) if (r !== "quests") roles.set(r, [...(roles.get(r) || []), n.name]);
    const services = [...roles].map(([k, v]) => `<li><span>${esc(k[0].toUpperCase() + k.slice(1))}</span><span class="dim">${esc(v.join(", "))}</span></li>`).join("");
    // the bosses here: the ones the area lists and the ones standing here (data/bosses.js), with their elites; each
    // spot on the map, named by its boss (a version of the area a quest makes, "War in Kryta", said on the row)
    const SPOTS = data("GW_BOSS_SPOTS")?.spots || {}, ONLY = data("GW_BOSS_SPOTS")?.only || {};
    const hereSpots = id => (SPOTS[id] || []).filter(s => s[0] === l.id);
    const bossIds = [...new Set([...(l.bosses || []), ...Object.keys(SPOTS).filter(id => hereSpots(id).length).map(Number)])].filter(id => CREATURES[id])
      .sort((a, b) => cmpStr(CREATURES[a].name, CREATURES[b].name));
    // (several places, in a word: bossPlaces, boss.js)
    const manyText = (id, ss) => ({ loop: "patrols", patrol: "patrols", together: `${ss.length} of them`, one: `1 of ${ss.length} places` }[bossPlaces(id, ss)] || "");
    // (a boss's profession: its own, else its elite's, bossTable)
    const profOf = id => bossTable().get(id)?.prof ?? CREATURES[id].profession;
    const bossRows = bossIds.map(id => { const c = CREATURES[id], ss = hereSpots(id), vs = [...new Set(ss.map(s => s[3]).filter(Boolean))];
      // (the version of the boss here: eliteAt, common.js; a version with no elite says so)
      const els = eliteAt(id, l.id).filter(e => SKILLS[e]).map(e => `<a href="${HREF.skill(e)}" title="${esc(SKILLS[e].name)}">${skillIcon(e, "sk-ic sm")}</a>`).join("")
        || (c.elites?.length ? '<span title="This version of the boss has no elite skill">no elite here</span>' : "");
      const when = vs.length ? `<span class="tag" title="Only in the version of the area the quest makes">${esc(vs.join(", "))}</span>` : ONLY[id]?.length ? `<span class="tag" title="Only during a quest">Quest</span>` : "";
      // (in several places: walking a loop, patrolling between places close together, all there at once, or at one of them)
      const why = { loop: "It walks the loop drawn on the map", together: "One at each place marked on the map, all there at once",
        patrol: "It patrols between the places marked on the map", one: "It is at one of the places marked on the map, a different one each time" }[bossPlaces(id, ss)];
      const many = why ? `<span title="${why}">${manyText(id, ss)}</span>` : "";
      return `<li data-boss="${id}"><span>${profIcon(profOf(id), "qp lbosses-prof")}${LINK.boss(id)}${when}</span><span class="dim lbosses-many">${many}</span><span class="dim">${els}${!ss.length ? ' <span title="No place on the map yet">no spot</span>' : ""}</span></li>`; }).join("");
    // each place a small picture on the map, saying on hover who stands there (bosses sharing their places, as the six
    // Tengu of Mineral Springs, in one), lit from the list; one walking a loop (data/bosses.js patrols) is at one
    // point of it, the loop drawn in after()
    // (the picture: the boss's profession, as in the list, profOf; the monster where bosses of several professions share the place)
    const placePic = ids => { const ps = [...new Set(ids.map(profOf))]; return ps.length === 1 && ps[0] ? profImg(ps[0]) : "img/marks/monster.png"; };
    const at = new Map();
    // (one walking a loop stands for it at the loop's least crowded point: the one farthest from the other bosses' places)
    const fixed = bossIds.filter(id => !BOSS_PATROLS[id]).flatMap(hereSpots);
    const roomiest = ss => ss.reduce((best, s) => { const d = Math.min(...fixed.map(o => Math.hypot(o[1] - s[1], o[2] - s[2])));
      return d > best[0] ? [d, s] : best; }, [-1, ss[0]])[1];
    for (const id of bossIds) { const ss = hereSpots(id); for (const s of BOSS_PATROLS[id] ? [roomiest(ss)] : ss) { const k = s[1] + "," + s[2]; at.set(k, [...(at.get(k) || [{ x: s[1], y: s[2] }]), id]); } }
    const bossSpots = [...at.values()].map(([p, ...ids]) => ({ ...p, pic: placePic(ids), keys: ids, href: ids.length === 1 ? HREF.boss(ids[0]) : "",
      ...(lines => ({ tip: lines.map(([, t]) => t).join("\n"), tipHtml: lines.map(([id, t]) => `${profIcon(profOf(id), "qp")} ${esc(t)}`).join("<br>") }))(
        ids.map(id => { const t = manyText(id, hereSpots(id)); return [id, CREATURES[id].name + (t ? ` · ${t}` : "")]; })) }));
    // (and the NPCs we placed here, npcSpots, boss.js)
    const mapSpots = [...bossSpots, ...npcSpots(l.id)];
    const bosses = bossRows;
    const quests = questsAt(l.id);
    const questRows = quests.map(q => `<li><span>${LINK.quest(q.id)}${q.travel != null ? ` <span class="tag" title="Takes you to ${campaignName(q.travel)}">To ${CAMP_SHORT[q.travel]}</span>`
      : q.type !== "secondary" ? ` <span class="tag">${esc(q.type[0].toUpperCase() + q.type.slice(1))}</span>` : STORY.has(q.id) ? ' <span class="tag" title="A secondary quest the campaign\'s storyline goes through">Story</span>' : ""}</span>${
      q.skills?.length ? `<span class="qsk">${q.skills.filter(id => SKILLS[id]).map(id => `<a href="${HREF.skill(id)}" title="${esc(SKILLS[id].name)}">${skillIcon(id, "sk-ic sm")}</a>`).join("")}</span>` : ""}</li>`).join("");
    // a mission's own area (not its outpost) is drawn where the mission is played, where we marked it
    const side = (MISSIONS[l.id] && VIEWS.mission?.levelsMap(l.id)) || ([14, 17].includes(l.type) && missionMapHTML(l.id, l.name, { spots: mapSpots })) || mapHTML(shownAreas(l), { self: isOutpost(l) ? l.id : null, town: isOutpost(l) ? l.id : null, spots: mapSpots })
      + box("Services", services && `<ul class="lrows">${services}</ul>`)
      + box(`Quests <span class="dim">${quests.length || ""}</span>`, questRows && `<ul class="lrows lquests">${questRows}</ul>`);
    const c = campaignOf(l);
    return `
      <p class="back"><a href="areas${c == null ? "" : query({ c })}">← All ${c == null ? "" : `${campaignName(c)} `}areas</a></p>
      <div class="lhead ${kind(l)}">
        <div><h2>${esc(l.name)}${l.foes ? vanqTick(l.id, undefined, "Vanquished") : ""}</h2><div class="lsub">${typeTag(l)} <span>${[regionLink(regionOf(l)), campaignName(c)].filter(Boolean).join(" · ")}</span></div>${l.foes ? wannabeNeeds("vanquish", l.id) : ""}${CHECK_AREAS[l.id] ? wannabeNeeds("check", CHECK_AREAS[l.id]) : ""}</div>
        ${stats ? `<div class="lstats">${stats}</div>` : ""}
      </div>
      ${notesHTML(l)}
      <div class="llinks">${wikiLink(l.wiki)}</div>
      <div class="lgrid">
        <div class="lside"><section class="lexits"><h4>Exits</h4><div class="exits">${exitsHTML(l, l.at)}</div></section>
        ${box(`Bosses <span class="dim">${bossIds.length || ""}</span>`, bosses && `<ul class="lrows lbosses">${bosses}</ul><p class="dim lhint">Point at a boss to light its places on the map, or at a place to see who stands there.</p>`)}</div>
        <div class="lside">${side}</div>
      </div>`;
  }
  // with the area's ground, the exits take their directions from where the portals are on it
  function after(el, l, maps) {
    // the loops of the bosses that walk one here, with the way round where it's known (as on the boss's page)
    // (bosses walking the same loop, as the Coldstones of Perdition Rock: the one line for them all)
    const loops = Object.values(Object.keys(BOSS_PATROLS).map(id => ({ ids: [+id], way: BOSS_PATROLS[id], pts: (data("GW_BOSS_SPOTS")?.spots?.[id] || []).filter(s => s[0] === l.id).map(s => [s[1], s[2]]) })).filter(o => o.pts.length > 1)
      .reduce((m, o) => { const k = o.way + JSON.stringify(o.pts); if (m[k]) m[k].ids.push(...o.ids); else m[k] = o; return m; }, {}));
    // a boss pointed at in the list: its places lit on the map; the loops faint, but the loop of the boss pointed at
    maps?.then(() => { const view = el.querySelector(".gmap")?.mapView; if (!view || el.dataset.at !== `area=${l.id}`) return;
      const base = view.ways || [];
      // (the map redrawn only where there are loops to light or dim: the pictures are lit by their classes alone)
      const show = (on, ids = [on]) => { view.light?.(on); if (!loops.length) return;
        view.ways = [...base, ...loops.flatMap(o => { const lit = o.ids.some(i => ids.includes(i)), under = lit ? null : "rgb(0 0 0 / .4)";
          return [{ lines: [[...o.pts, o.pts[0]]], color: lit ? LOOP_COLORS[o.way] : "rgb(255 224 102 / .55)", under }, ...(["cw", "ccw"].includes(o.way) ? [{ lines: loopArrows(o.pts), color: lit ? "#fff" : "rgb(255 255 255 / .6)", under }] : [])]; })];
        view.draw(); };
      show(null);
      // (a boss's picture on the map pointed at: its loop, and its row in the list (theirs, where several share the place))
      view.onspot = keys => { show(null, keys || []); for (const li of el.querySelectorAll(".lbosses li[data-boss]")) li.classList.toggle("lbosses-on", !!keys?.includes(+li.dataset.boss)); };
      for (const li of el.querySelectorAll(".lbosses li[data-boss]")) {
        li.addEventListener("pointerenter", () => { show(+li.dataset.boss); li.classList.add("lbosses-on"); });
        li.addEventListener("pointerleave", () => li.classList.remove("lbosses-on"));
      }
      // an exit pointed at: its portal stands out on the map (the cards are redrawn, so the box itself listens)
      const ex = el.querySelector(".exits");
      ex?.addEventListener("mouseover", e => { const c = e.target.closest("[data-exit]"); if (c) view.lightPortals?.(l.id, +c.dataset.exit); });
      ex?.addEventListener("mouseout", e => { if (e.target.closest("[data-exit]") && !e.relatedTarget?.closest?.("[data-exit]")) view.lightPortals?.(null); });
      // (and a portal pointed at on the map: its exit's box marked)
      view.onportal = ids => { for (const c of el.querySelectorAll(".exits [data-exit]")) c.classList.toggle("xcard-on", !!ids?.includes(+c.dataset.exit)); };
      // (unlit only on leaving the list, so going from row to row doesn't flicker the map)
      el.querySelector(".lbosses")?.addEventListener("pointerleave", () => show(null)); });
    // the same ground: the areas whose own walkable ground (an outpost's town, else its rings) is this one's
    const ground = w => w && JSON.stringify(w.town || w.rings);
    const s = el.querySelector("[data-same]");
    if (s) Promise.all([l.id, ...s.dataset.same.split(",")].map(loadWalk)).then(([w, ...ws]) => {
      const ids = s.dataset.same.split(",").filter((id, i) => ground(w) && ground(ws[i]) === ground(w));
      if (!ids.length || el.dataset.at !== `area=${l.id}`) return;
      s.outerHTML = `The same ground as ${listText(ids.map(id => areaLink(+id)))}.`;
      el.querySelector(".lnotes li[hidden]")?.removeAttribute("hidden");
    });
    loadWalk(l.id).then(w => {
      // (the portals are on the area's map; an outpost's marker is its centre, its ground may be the area's around it;
      // a marker sitting on one of its portals says nothing of the bearings, so its ground's centre serves instead)
      const onPortal = l.at && (l.exits || []).some(e => e.at && Math.hypot(e.at[0] - l.at[0], e.at[1] - l.at[1]) <= 12);
      const b = (!l.at || onPortal) && w && w.set === l.set && ringsBox([w.town ? { rings: w.town } : w]);
      const ex = el.querySelector(".exits");
      if (b && ex && el.dataset.at === `area=${l.id}`) ex.innerHTML = exitsHTML(l, [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2]);
    });
  }
  return { find: id => AREAS[id], title: l => l.name, html, after };
})();

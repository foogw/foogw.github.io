"use strict";
/* A quest's page, on the front page: ./?quest=<quest id>. Who gives it, what it leads to, its rewards and its map. */

VIEWS.quest = (() => {
  const questProfs = q => [...new Set((q.skills || []).map(id => SKILLS[id]?.profession))].filter(p => p);

  function html(q) {
    const camp = questCampaign(q);
    const sub = [esc(`${q.type[0].toUpperCase() + q.type.slice(1)} quest`), regionLink(questRegion(q)), esc(CAMPAIGNS[camp] || "")].filter(Boolean).join(" · ");  // (region, then campaign, as every page; the region a link to its map)
    const stats = [q.xp && ["XP", q.xp.toLocaleString("en")], q.gold && ["Gold", q.gold.toLocaleString("en")]].filter(Boolean);
    const skills = (q.skills || []).filter(id => SKILLS[id]);
    const heroes = (q.hero || []).map(i => HEROES[i]).filter(Boolean);
    const givers = questGivers(q), areas = q.in ? q.in.map(i => AREAS[i]).filter(Boolean) : questAreas(q), profs = questProfs(q);  // (in: where it plays, else its giver's area)
    const questDungeon = q => q.dungeon || areas.map(l => l.id).map(id => Object.keys(data("GW_DEPTHS")?.dungeons || {}).map(Number).find(d => d === id || data("GW_DEPTHS").dungeons[d].levels.some(v => v.map === id))).find(Boolean);
    const near = storyNear(`q${q.id}`), step = near && [near.story.campaign, `q${q.id}`];
    // (the missions it opens that aren't said already: not the one it's part of, nor a step it leads to)
    const opens = (q.next_missions || []).filter(i => !(q.missions || []).includes(i) && !(near?.next || []).includes(`m${i}`));
    const facts = [
      givers.length && ["Giver", [...new Set(givers.map(n => n.name))].map(esc).join(", ")],
      areas.length && ["Where", areas.map(l => LINK.area(l.id)).join(", ")],
      (profs.length || q.profession) && ["Profession", profs.map(p => `${profIcon(p)} ${PROFS[p]}`).join(" ") || PROFS[q.profession]],
      heroes.length && ["Required hero", heroes.map(heroChip).join(" and ")],
      // (After and Leads to: its steps in the campaign's storyline; a quest in none, by its own fields)
      (near ? near.prev.length || q.requires_other?.length : q.requires?.length || q.requires_missions?.length || q.requires_other?.length) && ["After",
        [...(near ? near.prev.map(storyLink) : [...(q.requires || []).map(i => LINK.quest(i)), ...(q.requires_missions || []).map(whereLink)]), ...(q.requires_other || []).map(esc)].join(", ")],
      (near ? near.next : q.next)?.length && ["Leads to", near ? near.next.map(storyLink).join(", ") : q.next.map(i => LINK.quest(i)).join(", ")],
      opens.length && ["Opens mission", opens.map(whereLink).join(", ")],
      // (the dungeon it's done in: named by the data, else the one its giver stands in, a level resolved to its dungeon)
      questDungeon(q) && ["Dungeon", LINK.area(questDungeon(q))],
      q.travel != null && ["Takes you to", CAMPAIGNS[q.travel]],
      q.event && ["Event", `<a href="events">${esc(EVENTS[q.event]?.name)}</a>`],
    ].filter(Boolean);
    if (q.missions?.length) facts.push(["Part of", q.missions.map(whereLink).join(", ")]);
    const empty = !facts.length && !q.objectives?.length && !skills.length && !q.rewards?.length;
    return `<p class="back"><a href="quests">← All quests</a></p>
      <div class="sp-head" style="--pc:var(${CAMP_COLOR[camp]})">
        <div class="sp-title"><h2>${esc(q.name)}${q.type === "secondary" && step ? '<span class="tag" title="A secondary quest the campaign\'s storyline goes through">Story</span>' : ""}${q.repeatable ? '<span class="tag">Repeatable</span>' : ""}${q.missions?.length ? '<span class="tag">Leads to a mission</span>' : ""}</h2><div class="sp-sub">${sub}</div></div>
        ${stats.length ? `<div class="lstats">${stats.map(([k, v]) => `<span class="lstat"><small>${k}</small><b>${esc(v)}</b></span>`).join("")}</div>` : ""}
      </div>
      <div class="lgrid">
        <div class="lside">
          ${empty ? `<section class="lbox"><p class="dim">Nothing is known of this quest here beyond its name and campaign${q.wiki?.en ? ": its wiki page may say more" : ""}.</p></section>` : ""}
          ${facts.length ? `<section class="lbox"><h4>Quest</h4><ul class="lrows">${facts.map(([k, v]) => `<li><span class="dim">${k}</span><span>${v}</span></li>`).join("")}</ul></section>` : ""}
          ${q.objectives?.length ? `<section class="lbox"><h4>Objectives</h4><ul class="qp-obj">${q.objectives.map(([d, t]) => `<li style="--d:${d}">${esc(t)}</li>`).join("")}</ul></section>` : ""}
        </div>
        <div class="lside">
          <section class="lbox"><h4>Rewards</h4>
            ${skills.length ? `<div class="qp-skills">${skills.map(id => LINK.skill(id)).join("")}</div>` : ""}
            ${q.rewards?.length ? `<ul class="qp-rewards">${q.rewards.map(r => `<li>${esc(r)}</li>`).join("")}</ul>` : ""}
            ${!skills.length && !q.rewards?.length ? `<p class="dim">${q.xp && q.gold ? "Experience and gold only." : q.xp ? "Experience only." : q.gold ? "Gold only." : "—"}</p>` : ""}</section>
          ${mapHTML(areas.flatMap(shownAreas), { self: areas[0]?.id, spots: questSpots(q), nomarks: !!q.spots })}
        </div>
      </div>
      <p class="llinks">${step ? `<a href="${storylineHref(step[0], { s: step[1] })}">In the storyline →</a>` : ""}${skills.length && q.type !== "primary" ? `<a href="quests?sq=1">Skill quests →</a>` : ""}${wikiLink(q.wiki)}</p>`;
  }
  return { find: id => QUESTS[id], title: q => q.name, html };
})();

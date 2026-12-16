import calendar from "./calendar.json" with { type: "json" };
import activity from "./languages.json" with { type: "json" };
import practice from "./practice.json" with { type: "json" };
const fmt = (
  date,
  options = { day: "numeric", month: "short", year: "numeric" },
) =>
  new Date(date).toLocaleDateString("en-GB", { ...options, timeZone: "UTC" });
const safe = (s) =>
  s
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const sum = (a) => a.reduce((s, n) => s + n, 0);
const { contests, awards } = practice;
const best = contests.reduce((a, b) => (a.rank < b.rank ? a : b));
const peak = contests.reduce((a, b) => (a.rating > b.rating ? a : b));
const result = (c) =>
  fmt(c.date) +
  " · " +
  safe(c.title) +
  " · Rank " +
  c.rank.toLocaleString("en-US") +
  " · " +
  c.solved +
  "/" +
  c.total +
  " solved";

function ring(p) {
  let start = 0;
  const arcs = Object.values(p.difficulty).map((n) => {
    const length = (100 * n) / p.solved;
    const arc = `<circle cx="60" cy="60" r="55" pathLength="100" stroke-dasharray="${length} 100" stroke-dashoffset="-${start}"/>`;
    start += length;
    return arc;
  });
  return `<div class="dring"><div><svg viewBox="0 0 120 120" aria-hidden="true">${arcs.join("")}</svg><b>${p.solved}</b>solved</div>
  <dl>${Object.entries(p.difficulty)
    .map(([key, n]) => `<div><dt>${key}</dt><dd>${n}</dd></div>`)
    .join("")}</dl></div>`;
}
function rating() {
  const min =
    Math.floor(Math.min(...contests.map((c) => c.rating)) / 100) * 100;
  const max = Math.ceil(peak.rating / 100) * 100 + 1;
  const points = contests.map((c, i) => [
    2 + (96 * i) / Math.max(1, contests.length - 1),
    92 - (84 * (c.rating - min)) / (max - min),
  ]);
  const last = contests.at(-1);
  return `<div class="dchart" role="group" aria-label="Rating by contest. Select a point or use the arrow keys."><svg preserveAspectRatio="none" viewBox="0 0 100 100" aria-hidden="true"><polyline points="${points.join(" ")}" pathLength="1" vector-effect="non-scaling-stroke"/></svg>
  ${points.map(([x, y], i) => `<button type="button" style="left:${x}%;width:${96 / Math.max(1, contests.length - 1)}%" aria-label="${result(contests[i])} · Rating ${contests[i].rating}" aria-pressed="${i === points.length - 1}" data-score="${contests[i].rating}" data-info="${result(contests[i])}"><i style="top:${y}%"></i></button>`).join("")}</div>
  <div class="drow"><time>${fmt(contests[0].date)}</time><time>${fmt(last.date)}</time></div>
  <div class="dread"><b>${last.rating}</b> <span>${result(last)}</span></div>`;
}
function dates() {
  const { counts, levels, start } = calendar;
  const date = (i) => new Date(Date.parse(start) + i * 86400000);
  const caption = (i) =>
    fmt(date(i)) +
    " · " +
    counts[i] +
    " contribution" +
    (counts[i] === 1 ? "" : "s");
  let months = "";
  const cells = counts
    .map((n, i) => {
      if (date(i).getUTCDate() === 1 && i < counts.length - 16)
        months += `<time style="grid-column:${1 + Math.floor(i / 7)};grid-row:1">${fmt(date(i), { month: "short" })}</time>`;
      return `<button type="button" tabindex="${i === counts.length - 1 ? 0 : -1}" aria-label="${caption(i)}" data-shade="${levels[i]}"></button>`;
    })
    .join("");
  return `<div class="drow"><strong>${sum(counts).toLocaleString("en-US")} contributions · ${counts.filter(Boolean).length} active days</strong><time>${fmt(start)} – ${fmt(date(counts.length - 1))}</time></div>
  <div class="dscroll"><div class="ddays" role="group" aria-label="GitHub contributions by day. Use arrow keys to explore.">${months + cells}</div></div>
  <div class="drow"><span class="dday">${caption(counts.length - 1)}</span><span class="dkey">Less ${[0, 1, 2, 3, 4].map((i) => `<i data-shade="${i}"></i>`).join("")} More</span></div>`;
}
function languages() {
  const total = sum(activity.languages.map((x) => x[1]));
  const rows = activity.languages.slice(0, 4);
  const rest = total - sum(rows.map((x) => x[1]));
  if (rest) rows.push(["Other", rest]);
  return rows
    .map(([lang, n]) => {
      const share = (n * 100) / total;
      return `<div class="dlang" title="${n.toLocaleString("en-US")} bytes">${safe(lang)} <span>${share < 0.1 ? "&lt;0.1" : share.toFixed(1)}%</span><div class="dbar"><i style="width:${share}%"></i></div></div>`;
    })
    .join("");
}
function milestones() {
  const events = awards.map((a) => [a.date, safe(a.title), "Badge"]);
  for (const c of new Set([contests[0], best, peak])) {
    const label = [
      c === contests[0] ? "First rated contest" : "",
      c === best ? "Best rank · #" + c.rank : "",
      c === peak ? "Peak rating · " + c.rating : "",
    ]
      .filter(Boolean)
      .join(" · ");
    events.push([c.date, safe(c.title), label]);
  }
  return events
    .sort(([a], [b]) => a.localeCompare(b))
    .map(
      ([date, title, note]) =>
        `<li><time>${fmt(date)}</time><strong>${title}</strong><span>${note}</span></li>`,
    )
    .join("");
}
export function dashboard(p, link, repos) {
  return `<h2>Problem solving<span>.</span></h2>
  <div class="dash">
  <div class="drow"><small>LeetCode · ${p.snapshot}</small>${link(p.links.LeetCode, "LeetCode profile ↗")}</div>
  <div class="dcols"><div><h3>Practice by difficulty</h3>${ring(p)}</div>
  <div><h3>${p.rating} rating <span>· ${p.contests} rated contests</span></h3>${rating()}</div></div>
  <div class="dcols dnotes"><div><small>Best finish</small><h3>Rank ${best.rank} · ${safe(best.title)}</h3><p>I solved ${best.solved} of ${best.total} problems that day. My highest rating was ${peak.rating} after ${safe(peak.title)}.</p></div>
  <div><small>Practice in C++</small><p>Most of my LeetCode solutions are in C++. In the lab, trace the code, change the input and compare how many operations each algorithm takes.</p>${link("/playground/", "Computer Science Lab ↗", "gold")}</div></div>
  <div class="drow dhead"><h3>GitHub activity</h3>${link(p.links.GitHub, "GitHub profile ↗")}</div>
  ${dates()}
  <div class="dcols dwork"><div><h3>Languages</h3><p>Share of code bytes across ${activity.repos.length} public projects, excluding forks and this site · ${fmt(activity.date)}</p>${languages()}</div>
  <div><h3>Recent pushes</h3><p>Public projects, excluding forks and this site · <span id="sync">snapshot from ${fmt(activity.date)}</span></p>${repos}</div></div>
  <div class="dcols dnotes"><div><small>Learning · ${p.courseDate}</small><h3>GeeksforGeeks · DSA</h3><p>Self-paced course · ${p.course} complete</p><div class="dbar"><i style="width:${p.course}"></i></div><p>${p.learning}</p>
  <small>Active projects · ${p.courseDate}</small><p>${link("/projects/aster/", "Aster ↗")} · ${p.building}</p><p>${link(p.links.GitHub + "/LeetCode-DSA", "LeetCode-DSA ↗")} · My problem solutions, organised by topic.</p></div>
  <div><small>LeetCode · ${awards.length} badges</small><h3>Coding milestones</h3><ol>${milestones()}</ol></div></div></div>`;
}

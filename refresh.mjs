import { readFileSync, writeFileSync } from "node:fs";
import assert from "node:assert/strict";
import { pathToFileURL } from "node:url";

const day = (ms) => new Date(ms).toISOString().slice(0, 10);
const today = day(Date.now());
const read = (file) => JSON.parse(readFileSync(file, "utf8"));
const save = (file, data) =>
  writeFileSync(file, JSON.stringify(data, null, 2) + "\n");
async function request(url, opts) {
  const res = await fetch(url, { signal: AbortSignal.timeout(15000), ...opts });
  if (!res.ok) throw Error(String(res.status));
  return res;
}

export function calendar(html) {
  const counts = new Map();
  for (const [, id, n] of html.matchAll(
    /<tool-tip[^>]* for="([^"]+)"[^>]*>(No|[\d,]+) contributions? on /g,
  ))
    counts.set(id, n === "No" ? 0 : Number(n.replaceAll(",", "")));
  const days = Array.from(
    html.matchAll(/data-date="([\d-]+)" id="([^"]+)" data-level="([0-4])"/g),
    ([, date, id, level]) => [date, counts.get(id), Number(level)],
  ).sort();
  assert(days.length >= 365 && days.length <= 371, "Calendar incomplete");
  const start = Date.parse(days[0][0]);
  assert.equal(new Date(start).getUTCDay(), 0);
  days.forEach(([date, n], i) => {
    assert.equal(date, day(start + i * 86400000));
    assert(Number.isSafeInteger(n) && n >= 0);
  });
  return {
    start: days[0][0],
    counts: days.map((d) => d[1]),
    levels: days.map((d) => d[2]).join(""),
  };
}

export function practice(data) {
  const {
    matchedUser,
    userContestRanking: rank,
    userContestRankingHistory: history,
  } = data;
  const { All: solved, ...difficulty } = Object.fromEntries(
    matchedUser.submitStatsGlobal.acSubmissionNum.map((x) => [
      x.difficulty,
      x.count,
    ]),
  );
  assert.equal(difficulty.Easy + difficulty.Medium + difficulty.Hard, solved);
  const contests = history
    .filter((x) => x.attended && x.ranking > 0)
    .map((x) => ({
      date: day(x.contest.startTime * 1000),
      title: x.contest.title,
      rating: Math.round(x.rating),
      rank: x.ranking,
      solved: x.problemsSolved,
      total: x.totalProblems,
    }))
    .sort((a, b) => a.date.localeCompare(b.date));
  assert.equal(contests.length, rank.attendedContestsCount);
  assert.equal(contests.at(-1).rating, Math.round(rank.rating));
  const awards = matchedUser.badges
    .map((b) => ({ date: b.creationDate, title: b.displayName }))
    .sort((a, b) => a.date.localeCompare(b.date));
  assert(awards.length && awards.every((b) => b.title && b.date));
  return { date: today, solved, difficulty, contests, awards };
}
async function leetcode() {
  const query =
    '{matchedUser(username:"hitpragya2016"){badges{displayName creationDate} submitStatsGlobal{acSubmissionNum{difficulty count}}} userContestRanking(username:"hitpragya2016"){rating attendedContestsCount} userContestRankingHistory(username:"hitpragya2016"){attended rating ranking problemsSolved totalProblems contest{title startTime}}}';
  const response = await request("https://leetcode.com/graphql/", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ query }),
  });
  save("practice.json", practice((await response.json()).data));
}
async function github() {
  const api = "https://api.github.com";
  const list = await (
    await request(api + "/users/Hitpragya/repos?per_page=100")
  ).json();
  assert(list.length < 100);
  const projects = list.filter(
    (r) =>
      r.private === false &&
      !r.fork &&
      r.owner.login === "Hitpragya" &&
      r.name.toLowerCase() !== "hitpragya.github.io",
  );
  assert(projects.length);
  const totals = new Map();
  const repos = [];
  for (const r of projects) {
    assert(/^[\w.-]+$/.test(r.name));
    const bytes = await (
      await request(api + "/repos/Hitpragya/" + r.name + "/languages")
    ).json();
    for (const [lang, n] of Object.entries(bytes)) {
      assert(Number.isSafeInteger(n) && n > 0);
      totals.set(lang, (totals.get(lang) || 0) + n);
    }
    repos.push({ name: r.name, language: r.language, date: day(r.pushed_at) });
  }
  assert(totals.size);
  save("languages.json", {
    date: today,
    languages: [...totals].sort((a, b) => b[1] - a[1]),
    repos,
  });
}
async function contributions() {
  const data = calendar(
    await (
      await request("https://github.com/users/Hitpragya/contributions")
    ).text(),
  );
  assert(
    Math.abs(
      Date.parse(data.start) +
        (data.counts.length - 1) * 86400000 -
        Date.parse(today),
    ) <= 86400000,
  );
  save("calendar.json", data);
}
if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  for (const task of process.argv.includes("--github")
    ? [contributions, github]
    : [leetcode, contributions, github]) {
    try {
      await task();
      console.log(task.name, "updated", today);
    } catch (error) {
      console.warn(task.name, "retaining dated snapshot", error.message);
      if (!process.argv.includes("--github")) process.exitCode = 1;
    }
  }
}

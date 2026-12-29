import { readFileSync, writeFileSync, renameSync } from "node:fs";
import assert from "node:assert/strict";
import { pathToFileURL } from "node:url";

const day = (ms) => new Date(ms).toISOString().slice(0, 10);
const today = day(Date.now());
const read = (file) => JSON.parse(readFileSync(file, "utf8"));
function save(file, data) {
  writeFileSync(file + ".tmp", JSON.stringify(data, null, 2) + "\n");
  renameSync(file + ".tmp", file);
}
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
  const query = `query($username:String!){matchedUser(username:$username){submitStatsGlobal{acSubmissionNum{difficulty count}} badges{displayName creationDate}} userContestRanking(username:$username){rating attendedContestsCount} userContestRankingHistory(username:$username){attended rating ranking problemsSolved totalProblems contest{title startTime}}}`;
  const response = await request("https://leetcode.com/graphql", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      referer: "https://leetcode.com/u/hitpragya2016/",
    },
    body: JSON.stringify({ query, variables: { username: "hitpragya2016" } }),
  });
  const body = await response.json();
  assert(!body.errors && body.data?.matchedUser && body.data?.userContestRanking,
    "Public LeetCode profile data unavailable");
  const next = validate("practice.json", practice(body.data));
  const old = read("practice.json");
  assert(next.solved >= old.solved && next.contests.length >= old.contests.length &&
    next.awards.length >= old.awards.length, "LeetCode public response is incomplete or older");
  return next;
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
  return {
    date: today,
    languages: [...totals].sort((a, b) => b[1] - a[1]),
    repos,
  };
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
  return { ...data, date: today };
}

function validDay(date) {
  assert(/^\d{4}-\d\d-\d\d$/.test(date) && day(Date.parse(date)) === date && date <= today);
}
const integer = n => Number.isSafeInteger(n) && n >= 0;
const plain = s => typeof s === "string" && s.length > 0 && !/[<>"&]/.test(s);

export function validate(file, data) {
  validDay(data.date);
  if (file === "calendar.json") {
    validDay(data.start);
    assert(data.counts.length >= 365 && data.counts.length <= 371);
    assert(data.counts.every(integer) && /^[0-4]+$/.test(data.levels));
    assert.equal(data.levels.length, data.counts.length);
    assert(Math.abs(Date.parse(data.start) + (data.counts.length-1)*86400000 - Date.parse(data.date)) <= 86400000);
  } else if (file === "languages.json") {
    assert(data.languages.length && data.repos.length);
    for (const [lang, bytes] of data.languages) assert(plain(lang) && integer(bytes) && bytes > 0);
    for (const r of data.repos) {
      validDay(r.date);
      assert(typeof r.name === "string" && /^[\w.-]+$/.test(r.name));
      assert(r.language === null || plain(r.language));
    }
  } else {
    assert.equal(file, "practice.json");
    const counts = ["Easy","Medium","Hard"].map(k => data.difficulty[k]);
    assert(counts.every(integer) && data.solved === counts.reduce((a,b)=>a+b) && data.solved > 0);
    assert.equal(Object.keys(data.difficulty).length, 3);
    assert(data.contests.length && data.awards.length);
    for (const group of [data.contests, data.awards]) {
      let previous = "";
      for (const record of group) {
        validDay(record.date);
        assert(record.date >= previous && record.date <= data.date && plain(record.title));
        previous = record.date;
      }
    }
    for (const c of data.contests) {
      assert([c.rank,c.rating,c.total,c.solved].every(integer));
      assert(c.rank && c.rating && c.total && c.solved <= c.total);
    }
  }
  return data;
}

// A fresh Actions checkout can be older than last Monday's successful deployment.
async function fallback(file) {
  if (!process.env.GITHUB_ACTIONS) return;
  try {
    const response = await request("https://hitpragya.github.io/" + file);
    const last = validate(file, await response.json());
    if (last.date >= read(file).date) save(file, last);
  } catch {
    console.warn("Using checked-in backup for", file);
  }
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const arg = process.argv.indexOf("--import");
  if (arg !== -1) {
    const file = "practice.json";
    const input = read(process.argv[arg+1]);
    // Only import public display fields, never account metadata.
    const next = validate(file, {
      date: input.date, solved: input.solved,
      difficulty: Object.fromEntries(["Easy","Medium","Hard"].map(k => [k, input.difficulty[k]])),
      contests: input.contests.map(({date,title,rating,rank,solved,total}) => ({date,title,rating,rank,solved,total})),
      awards: input.awards.map(({date,title}) => ({date,title})),
    });
    const old = read(file);
    assert(next.date >= old.date && next.contests.length >= old.contests.length &&
      next.solved >= old.solved && next.awards.length >= old.awards.length, "Incomplete or older snapshot");
    save(file, next);
    console.log("Imported verified practice data dated", next.date);
  } else {
    const tasks = [["calendar.json",contributions], ["languages.json",github]];
    if (process.argv.includes("--leetcode")) tasks.push(["practice.json",leetcode]);
    for (const [file, task] of tasks) {
      try {
        save(file, validate(file, await task()));
        console.log(file, "updated", today);
      } catch (error) {
        await fallback(file);
        console.warn(file, "retained", read(file).date, error.message);
        if (!process.argv.includes("--github")) process.exitCode = 1;
      }
    }
  }
}

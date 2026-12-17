import test from "node:test";
import assert from "node:assert/strict";
import { calendar, practice } from "./refresh.mjs";
import { profile } from "./content.mjs";
import { dashboard } from "./dashboard.mjs";
import scores from "./practice.json" with { type: "json" };
import days from "./calendar.json" with { type: "json" };

test("Ranked contests, badges and calendar render from the same snapshots", () => {
  const html = dashboard(profile, (_, text) => text, "");
  assert.equal(html.match(/data-score=/g).length, profile.contests);
  assert(html.includes(`data-counts="${days.counts.join(",")}"`));
  assert(html.includes(`data-levels="${days.levels}"`));
  assert.equal(days.levels.length, days.counts.length);
  for (const badge of scores.awards) assert(html.includes(badge.title));
  assert.equal(profile.rating, scores.contests.at(-1).rating);
  assert.equal(
    profile.solved,
    Object.values(profile.difficulty).reduce((a, b) => a + b),
  );
});
test("Ignore unranked entries and reject conflicting LeetCode totals", () => {
  const data = {
    matchedUser: {
      badges: [{ displayName: "Badge", creationDate: "2026-01-01" }],
      submitStatsGlobal: {
        acSubmissionNum: ["All", "Easy", "Medium", "Hard"].map(
          (difficulty, i) => ({ difficulty, count: i ? 1 : 3 }),
        ),
      },
    },
    userContestRanking: { attendedContestsCount: 1, rating: 1700.1 },
    userContestRankingHistory: [
      { attended: true, ranking: 0 },
      {
        attended: true,
        ranking: 10,
        contest: { startTime: 1770000000, title: "Example" },
        problemsSolved: 3,
        totalProblems: 4,
        rating: 1700.1,
      },
    ],
  };
  assert.equal(practice(data).contests.length, 1);
  data.userContestRanking.rating = 1701;
  assert.throws(() => practice(data));
});
test("Calendar handles zero and singular counts and rejects incomplete responses", () => {
  const rows = Array.from({ length: 365 }, (_, i) => {
    const date = new Date(Date.UTC(2025, 0, 5 + i)).toISOString().slice(0, 10);
    return `<td data-date="${date}" id="day${i}" data-level="1"></td><tool-tip for="day${i}">${i ? "1 contribution" : "No contributions"} on Thursday.</tool-tip>`;
  });
  assert.deepEqual(calendar(rows.join("")).counts.slice(0, 2), [0, 1]);
  assert.throws(() => calendar(rows.slice(1).join("")));
  assert.throws(() =>
    calendar(rows.join("").replace("No contributions", "Missing")),
  );
});

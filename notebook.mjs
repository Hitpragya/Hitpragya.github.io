import { work } from "./content.mjs";
import { engineering } from "./engineering.mjs";

import { article, tools } from "./publishing.mjs";

const questions = {
  codefledge: [
    "How do I break a tie between two projects?",
    "Try two ideas with equal scores. If one needs three new skills and the other needs one, I’d put the second first. It gives a student a smaller first step.",
  ],
  aster: [
    "When has someone finished speaking?",
    "Say “open”, pause, then say “Spotify”. Treating that pause as the end of a command would send half a request. I want the assistant to wait just long enough to hear the second word.",
  ],
  peernest: [
    "Why index skills instead of scanning every profile?",
    "Imagine that the React index contains IDs 2, 5 and 8, and the SQL index contains 5 and 7. Requiring both leaves just 5. Accepting either gives 2, 5, 7 and 8. That choice changes who gets considered before ranking even starts.",
  ],
  robot: [
    "What changed between two scans?",
    "A wall can get closer because the robot moved. A difference between two scans alone can’t tell me whether an object moved independently. A repeatable route gave our team a way to compare runs.",
  ],
};
export const notes = work
  .map((w) => ({
    id: w.id,
    topic: w.title,
    question: questions[w.id][0],
    example: questions[w.id][1],
    idea: engineering[w.id].algorithm,
    limit: engineering[w.id].compromise,
    url: "/projects/" + w.id + "/#architecture",
    action: "Explore the components",
  }))
  .concat([
    // Add standalone notes here. See the article template in MAINTENANCE.md.
    {
      id: "corridor",
      topic: "Synthetic LiDAR",
      question: "Why does the left wall suddenly look closer?",
      example: "In my corridor example the left wall is 1.5 metres from the sensor. Move the slider to 3 metres. The leftmost beam now reads 0.35 metres, even though the sensor has never turned.",
      idea: "The beam hits a post first. Its centre is 0.6 metres to the left and its radius is 0.25 metres. I calculate the distance to each wall and the nearest intersection with the post, then keep the first hit. By 4 metres the post is behind the sensor and the wall is visible again.",
      limit: "The model uses perfect rays and an exact pose. On the prototype I would need to account for missing returns, sensor noise and uncertainty in where the robot is.",
      url: "/projects/robot/#scan",
      action: "Try the 41 positions",
    },
    {
      id: "dijkstra",
      topic: "Shortest paths",
      question: "When can I trust a distance?",
      example:
        "Suppose A → B costs 8, A → C costs 2 and C → B costs 3. The first route I find to B costs 8. Visiting C improves it to 5.",
      idea: "Dijkstra’s algorithm finalises the unsettled vertex with the smallest tentative distance. Every remaining path through another unsettled vertex already costs at least that much, and adding a non-negative edge can’t lower it.",
      limit:
        "A negative edge breaks that argument. For a graph with equal positive weights, I can use breadth-first search instead.",
      url: "/playground/?lesson=dijkstra",
      action: "Change an edge weight",
    },
    {
      id: "binary",
      topic: "Binary search",
      question: "Which half can I safely discard?",
      example:
        "I’m looking for 9 in [2, 4, 7, 9, 13]. The middle value is 7. I can drop 2, 4 and 7 together because the array is sorted.",
      idea: "I keep both endpoints inclusive. When the middle value is too small, I move the left endpoint to mid + 1. That one extra position guarantees that the search interval shrinks even with one element left.",
      limit:
        "Sorting for just one lookup can cost more than a linear scan. I’d use binary search when the input is already ordered or I can reuse the sorted array.",
      url: "/playground/?lesson=binary",
      action: "Step through binary search",
    },
  ]);
export const log = [
  [
    "May – Jun 2026",
    "robot",
    "Our team tested a repeatable route alongside LiDAR scans and a buzzer alert.",
    "/projects/robot/",
  ],
  [
    "Jun 2026",
    "codefledge",
    "I started BuildWise with a project shortlist based on student skills.",
    "https://github.com/Hitpragya/BuildWise-AI",
  ],
  [
    "Jul 2026",
    "practice",
    "I began grouping my C++ solutions by topic so I could revisit the same technique across problems.",
    "https://github.com/Hitpragya/LeetCode-DSA",
  ],
  [
    "Nov 2026",
    "peernest",
    "Mohd Saif and I built a directory that can require every selected skill or accept a partial match.",
    "/projects/peernest/",
  ],
  [
    "14 Dec 2026",
    "codefledge",
    "I renamed BuildWise to CodeFledge and kept existing drafts readable.",
    "/projects/codefledge/",
  ],
  [
    "15–16 Dec 2026",
    "aster",
    "I worked on clap detection, automatic submission after a pause and a lighter voice animation.",
    "/projects/aster/",
  ],
  [
    "16 Dec 2026",
    "practice",
    "I expanded the algorithm playground to 24 lessons with C++ traces and an editable weighted graph.",
    "/playground/",
  ],
  [
    "16 Dec 2026",
    "practice",
    "I connected rated contest history and public contributions to my practice dashboard.",
    "/#coding",
  ],
  [
    "18 Dec 2026",
    "aster",
    "I added a sidebar for selected text, an encrypted notes library and adjustable glass backgrounds. I can switch to a solid panel over a busy page.",
    "/projects/aster/#desktop",
  ],
  [
    "18 Dec 2026",
    "codefledge",
    "I split a recommended project into study days and added an export so a student can keep the plan offline.",
    "/projects/codefledge/",
  ],
  [
    "18 Dec 2026",
    "peernest",
    "I added a conversation to each accepted request and tested that blocking cuts off access in both directions.",
    "/projects/peernest/",
  ],
  [
    "18 Dec 2026",
    "aster",
    "I published Aster’s command guide with a browser preview that lets visitors try the voice interface without installing the Windows app.",
    "/aster/",
  ],
  ["19 Dec 2026", "codefledge", "I paired a 30-day plan with browser progress tracking and interview prompts linked to five pieces of project evidence. An optional GitHub filter narrows the choices by language.", "/projects/codefledge/"],
  ["19 Dec 2026", "peernest", "I replaced the fixed polling interval in open rooms with a request that waits for a message or times out. The client can fall back to periodic checks. I added support for expiring manual enrollment reviews.", "/projects/peernest/"],
  ["19 Dec 2026", "aster", "I tested the clap detector across changes in background noise and extended mixed Hindi and English commands.", "/aster/"],
  ["19 Dec 2026", "robot", "I generated 41 synthetic laser scans along a corridor. Move the slider to see the post enter and leave the sensor’s field of view.", "/projects/robot/#scan"],
];
const titles = {
  practice: "Practice",
  ...Object.fromEntries(work.map((w) => [w.id, w.title])),
};
export const notebook = `<section class="book"><small>Field notes / 01</small><h1>Engineering <em>notebook</em><span>.</span></h1><p class="lead">Decisions I’ve had to make, with small examples you can try.</p>
<div class="index-links"><a href="#log">Build log ↓</a><a href="/#skills">Skill graph ↗</a><a href="/#map">Portfolio map ↗</a></div>
${tools}
${notes.map(article).join("")}</section>
<section class="book" id="log"><small>Field notes / 02</small><h2>Build log<span>.</span></h2><p>Selected changes, starting with the earliest prototype.</p><label>Show updates for <select id="log-filter"><option value="">All projects</option>${Object.entries(
  titles,
)
  .map(([k, v]) => `<option value="${k}">${v}</option>`)
  .join("")}</select></label>
<ol>${log.map(([date, key, text, url]) => `<li data-log="${key}"><time>${date}</time><div><a href="${url}">${titles[key]} ↗</a><p>${text}</p></div></li>`).join("")}</ol></section><script defer src="/notes.js"></script>`;

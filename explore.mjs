import { work, skills } from "./content.mjs";
import { notes } from "./notebook.mjs";
export const paths = [
  [
    0,
    "C++",
    "peernest robot",
    "I use C++ for teammate matching and for robotics work. The worker in PeerNest looks up student IDs by skill.",
  ],
  [
    0,
    "TypeScript",
    "codefledge peernest",
    "Both sites use typed data between the interface and application logic.",
  ],
  [
    2,
    "React",
    "peernest codefledge",
    "A change in selection updates the directory or the project shortlist.",
  ],
  [
    3,
    "SQL",
    "peernest codefledge",
    "PostgreSQL stores structured records behind the directory and saved project plans.",
  ],
  [2, "C#", "aster", "Aster routes supported voice commands to Windows tools."],
  [
    2,
    "Express",
    "peernest",
    "The API sends directory records to the C++ worker for indexing.",
  ],
  [
    1,
    "Inverted index",
    "peernest",
    "A skill points to a list of student IDs. Matching all skills means taking the intersection.",
  ],
  [
    1,
    "Priority queue",
    "peernest",
    "Urgent requests are prioritised separately from the regular FIFO queue.",
  ],
  [
    1,
    "Ranking",
    "peernest codefledge",
    "PeerNest ranks people by shared skills and interests. CodeFledge ranks projects against a student profile.",
  ],
  [
    5,
    "Speech recognition",
    "aster",
    "Whisper turns the captured utterance into text after a pause.",
  ],
  [
    4,
    "ROS 2",
    "robot",
    "Topics separate LiDAR measurements from the code that coordinates motion.",
  ],
  [
    0,
    "Python",
    "",
    "I use Python to test ideas and studied it in the Complete 2026 Python Bootcamp.",
    "/#records",
  ],
];
export const skillPicker = `<div class="pick-skill"><label for="skill-node">Trace one skill</label><select id="skill-node"><option value="">Choose a skill or concept</option>${paths.map(([group, name, ids, text, url]) => `<option data-group="${group}" data-related="${ids}" data-text="${text}" data-url="${url || ""}">${name}</option>`).join("")}</select></div><div id="skill-evidence" aria-live="polite"></div>`;
const branches = [
  [
    "Learn",
    [
      ["Education", "/#education"],
      ["Skills", "/#skills"],
      ["CS lab", "/playground/"],
    ],
  ],
  [
    "Build",
    [
      ["Projects", "/#projects"],
      ["Notebook", "/notebook/"],
      ["Build log", "/notebook/#log"],
    ],
  ],
  [
    "Track",
    [
      ["Experience", "/#experience"],
      ["Practice", "/#coding"],
      ["Achievements", "/#records"],
    ],
  ],
  [
    "Connect",
    [
      ["Recruiter mode", "/resume/"],
      ["Terminal", "/#terminal"],
      ["Contact", "/#contact"],
    ],
  ],
];
export const map = `<details id="map"><summary>Portfolio map</summary><div class="branches">${branches.map(([name, links]) => `<div><small>${name}</small>${links.map(([label, url]) => `<a href="${url}">${label} ↗</a>`).join("")}</div>`).join("")}</div></details>`;
export const shortcuts = `<div class="index-links"><a href="/notebook/">Engineering notebook ↗</a><a href="/notebook/#log">Build log ↗</a><a href="/resume/">Recruiter mode ↗</a></div>`;
export const recruiter = `<div class="recruit"><p>I’m a CSE student at JUIT looking for software engineering internships. I build tools for students and work on speech recognition and robotics.</p><div class="index-links"><a href="#work">Projects ↓</a><a href="#roles">Experience ↓</a><a href="/#records">Credentials ↗</a><a href="/#contact">Contact ↗</a></div></div>`;
export function palette(routes) {
  const commands = [
    ...Object.entries(routes),
    ["Portfolio map", "/#map", "overview sitemap navigation"],
    ["Engineering notebook", "/notebook/", "notes decisions lessons"],
    ["Build log", "/notebook/#log", "updates history changelog"],
    ["Developer terminal", "/#terminal", "shell commands help"],
    ["Skill graph", "/#skills", skills.map((s) => s[2]).join(" ")],
    ...paths.map(([, name]) => [
      name + " · Skill graph",
      "/?skill=" + encodeURIComponent(name) + "#skills",
      "technology concept",
    ]),
    ["Download résumé", "/assets/Hitpragya-Rastogi-resume.pdf", "resume pdf"],
    ...work.map((w) => [
      w.title + " · Architecture",
      "/projects/" + w.id + "/#architecture",
      w.tag + " explorer system components",
    ]),
    ...notes.map((n) => [
      n.topic + " · " + n.question,
      "/notebook/#note-" + n.id,
      "notes " + n.id,
    ]),
  ];
  return commands
    .map(
      ([name, url, keywords = ""]) =>
        `<a href="${url}" data-keywords="${keywords}" ${url.endsWith(".pdf") ? "download" : ""}>${name}</a>`,
    )
    .join("");
}
export const aliases = {
  projects: "#projects",
  skills: "#skills",
  contact: "#contact",
  resume: "/resume/",
  play: "/playground/",
  stats: "#coding",
  achievements: "#records",
  experience: "#experience",
  map: "#map",
  now: "#now",
  notes: "/notebook/",
  log: "/notebook/#log",
  recruiter: "/resume/",
  cv: "/cv/",
  ...Object.fromEntries(work.map((w) => [w.id, "/projects/" + w.id + "/"])),
};
export const terminalLinks = Object.entries(aliases)
  .map(([key, url]) => `<a href="${url}">${key}</a>`)
  .join("");

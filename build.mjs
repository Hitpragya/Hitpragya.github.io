import {
  mkdirSync,
  writeFileSync,
  readFileSync,
  cpSync,
  rmSync,
} from "node:fs";
import {
  profile as p,
  work,
  journey,
  clubs,
  skills,
  records,
} from "./content.mjs";
const gh = JSON.parse(readFileSync("github.json")).sort((a, b) =>
  b.date.localeCompare(a.date),
);
const root = "https://hitpragya.github.io/";
const pages = [],
  save = (name, text) => writeFileSync("dist/" + name, text);
rmSync("dist", { force: true, recursive: true });
mkdirSync("dist");
for (const path of ["assets", "style.css", "app.js", "lab.js"])
  cpSync(path, "dist/" + path, { recursive: true });
const list = (a, f) => a.map(f).join("");
const link = (href, text, cls = "") =>
  `<a href="${href}" class="${cls}">${text}</a>`;
const nav = {
  About: "/#about",
  Projects: "/#projects",
  Experience: "/#experience",
  Skills: "/#skills",
  Playground: "/playground/",
  Contact: "/#contact",
};
const links = list(Object.entries(p.links), ([key, url]) =>
  link(url, key + " ↗"),
);
const actions = `<button class="outline" onclick="print()">Print</button>`;
function page(
  slug,
  title,
  content,
  desc = "Hitpragya Rastogi, a computer science student at JUIT working on software, algorithms and robotics.",
) {
  pages.push(root + slug);
  mkdirSync("dist/" + slug, { recursive: true });
  save(
    slug + "index.html",
    `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title} · Hitpragya Rastogi</title><meta name="description" content="${desc}"><link rel="canonical" href="${root + slug}"><meta property="og:title" content="${title} · Hitpragya Rastogi"><meta property="og:description" content="${desc}"><meta property="og:image" content="${root}assets/share.jpg"><meta property="og:url" content="${root + slug}"><meta name="twitter:card" content="summary_large_image"><meta name="theme-color" content="#0c0e0b"><link rel="icon" href="/assets/hr.svg"><link rel="preload" as="font" crossorigin href="/assets/anton-latin-400-normal.woff2"><link rel="stylesheet" href="/style.css"><script defer src="/app.js"></script></head><body>
<a class="skip" href="#main">Skip to content</a>
<header><div class="wrap bar"><a href="/" aria-label="Hitpragya Rastogi home"><img width="52" height="34" alt="HR" src="/assets/hr.svg"></a>
<nav>${list(Object.entries(nav), ([name, url]) => link(url, name))}</nav>
<div class="tools"><button id="cmd" aria-label="Search pages">⌕ <kbd>Ctrl K</kbd></button>${link("/resume/", "Résumé ↗", "outline")}<button id="menu" aria-label="Toggle navigation" aria-expanded="false">☰</button></div></div></header>
<main id="main" class="wrap">${content}</main>
<footer id="contact"><div class="wrap"><small>Contact / Solan, India</small><h2>Let’s talk<span>.</span></h2><div class="contactgrid"><div><p class="lead">I’m open to software engineering internships and student collaborations.</p>${link(p.links.LinkedIn, "Connect on LinkedIn ↗", "plain")}</div>
<form id="contactForm"><label>Your name<input id="sender" maxlength="80" required autocomplete="name"></label><label>Message<textarea id="message" rows="4" maxlength="1500" required placeholder="Tell me about your idea or role."></textarea></label><button class="gold">Copy message ↓</button><small>Paste and send on LinkedIn. Nothing is sent automatically.</small>
<output aria-live="polite"></output><textarea hidden readonly aria-label="Prepared message"></textarea><a class="plain" target="_blank" rel="noopener" href="${p.links.LinkedIn}" hidden>Open LinkedIn ↗</a></form></div><div class="row">${links}${link("#main", "Back to top ↑")}</div></div></footer>
<dialog id="search"><form method="dialog"><input aria-label="Find a page" placeholder="Search pages or projects" autocomplete="off"><button>Esc</button></form><div>${list(Object.entries({ ...nav, Home: "/", "Recruiter view & résumé": "/resume/", CV: "/cv/", "All projects": "/projects/", "Certificates & achievements": "/#records", "GitHub activity": "/#coding", ...Object.fromEntries(work.map((w) => [w.title, "/projects/" + w.id + "/"])) }), ([n, u]) => link(u, n))}</div><p hidden>No matching pages.</p></dialog></body></html>`,
  );
}
const section = (id, n, label, body) =>
  `<section id="${id}"><small>${n} / ${label}</small>${body}</section>`;
const rows = (a) =>
  list(
    a,
    ([when, title, place, detail]) =>
      `<article class="entry"><small>${when}</small><div><h3>${title}</h3><b>${place}</b>${detail ? `<p>${detail}</p>` : ""}</div></article>`,
  );
const education = `<h3>${p.university}</h3><p>${p.degree} · ${p.period}<br>${p.specialty}<br>Waknaghat, Solan, Himachal Pradesh, India</p>`;
const membership = rows(
  clubs.map(([d, n, p]) => [d + " – present", n, "Senior member · " + p]),
);
const repos = `<div class="repos">${list(gh, (r) => link(p.links.GitHub + "/" + r.name, `<time>${r.date}</time> <strong>${r.name}</strong> <span>${r.language || "Prototype"} ↗</span>`))}</div>`;
const stack = (tags) =>
  `<ul class="stack">${list(tags, (tag) => `<li>${tag}</li>`)}</ul>`;
const cards = list(
  work,
  (w, i) =>
    `<article class="card"><a href="/projects/${w.id}/"><div class="screen"><img decoding="async" src="/assets/${w.images[0][0]}.webp" alt="${w.images[0][1]}"></div><small>0${i + 1} / ${w.area}</small><h3>${w.title} ↗</h3></a>${stack(w.tag.split(" / "))}<p>${w.summary}</p><ul class="notes">${list(w.highlights, (t) => `<li>${t}</li>`)}</ul>
<div class="actions">${link("/projects/" + w.id + "/", "Case study →")}${w.url ? link(w.url, "Live demo ↗") : ""}${w.repo ? link(p.links.GitHub + "/" + w.repo, "GitHub ↗") : ""}</div></article>`,
);
const badges = list(
  [
    ["&lt;/&gt;", "C++"],
    ["Py", "Python"],
    ["⚛", "React"],
    ["TS", "TypeScript"],
    ["⌘", "ROS 2"],
  ],
  ([icon, t]) =>
    `<a href="#skills" data-tech="${t}"><b aria-hidden="true">${icon}</b>${t}</a>`,
);
const milestones = `<div class="proof">${list(
  records.filter((r) => r[3]),
  ([kind, t, issuer, file]) =>
    `<a href="/assets/${file}.jpg" data-preview><img src="/assets/${file}.jpg" alt="${t} certificate preview" loading="lazy"><small>${kind}</small><h3>${t} ↗</h3><p>${issuer}</p></a>`,
)}</div>
${link(p.links.LinkedIn + "details/certifications/", "View LinkedIn credentials ↗", "plain")}
${rows(records.filter((r) => !r[3]))}<dialog id="proof"><button type="button">Close ×</button><img alt="Course certificate"></dialog>`;
const skillUI = `<div class="network"><div>${list(skills, ([name, state, items, ...ids], i) => `<button data-ids="${ids.join(" ")}" aria-pressed="${!i}">${name}<small>${state}</small></button>`)}</div>
<div class="connections"><svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none"></svg><div>${list(work, (w) => link("/projects/" + w.id + "/", w.title + " ↗", w.id))}</div></div></div>
<div aria-live="polite">${list(skills, ([n, s, v], i) => `<p class="skill" ${i ? "hidden" : ""}>${n} · ${v}</p>`)}</div>`;
page(
  "",
  "Software & Robotics",
  `<div id="home">
<div class="hero"><div class="intro"><small class="available">Open to internships</small>
<h1><span>Hitpragya</span><span>Rastogi<i>.</i></span></h1>
<p>Computer science student at <strong>JUIT</strong> specialising in AI & ML. I build web apps and robots, and solve problems in C++.</p><div class="badges">${badges}</div>
<div class="buttons">${link("#projects", "View projects <b>↓</b>", "gold")}${link("/resume/", "Recruiter view ↗", "plain")}</div></div>
<div class="visual"><div class="art"><canvas aria-hidden="true"></canvas><div class="sun"></div>
<svg class="photo" viewBox="0 0 460 460" role="img" aria-label="Portrait of Hitpragya Rastogi"><defs><clipPath id="cut"><path d="M30 460L49 350Q55 308 151 290L175 267L159 205L161 137Q130 29 232 11Q335 5 348 105L331 163Q349 150 322 218L309 250L342 294L460 342V460Z"/></clipPath></defs><image href="/assets/portrait.jpg" width="460" height="460" clip-path="url(#cut)"/></svg>
<div class="texture"></div><div class="pixels"></div><i class="tr">+</i><i class="bl">+</i><small class="fig">Fig. 01 &nbsp; / &nbsp; HR</small><div class="barcode"></div></div>
<div class="terminal"><div><small><b>›_</b> LeetCode / practice</small><small>${p.snapshot}</small></div>
<a href="#coding"><span>${p.solved} <em>Solved</em></span><span>${p.rating} <em>Rating</em></span><span>${p.contests} <em>Contests</em></span></a>
<form id="prompt"><label><span aria-hidden="true">$</span><input aria-label="Portfolio command, type help" autocomplete="off" spellcheck="false" placeholder="type help"></label><button aria-label="Run command">↵</button></form><output aria-live="polite"></output></div></div></div>
<div class="strip"><small>⌖ &nbsp; Solan, IN &nbsp; / &nbsp; <time id="clock">IST</time></small><div>${links}</div>${link("#about", "Scroll to explore ↓")}</div></div>
${section("about", "01", "About me", `<div class="split"><h2>How I<br>learn<span>.</span></h2><div><p class="lead">I like finding the point where a classroom idea becomes useful. In PeerNest, a queue determines whose collaboration request gets seen first. On our robot, a stream of distances becomes an audible alert.</p><small>Education · ${p.year}</small>${education}</div></div><div class="pair"><div><small>Currently building</small><p>${p.building}</p></div><div><small>Currently learning</small><p>${p.learning}</p></div></div>`)}
${section("projects", "02", "Projects", `<div class="row"><h2>Selected work<span>.</span></h2><div><button class="prev" aria-label="Previous project">←</button><button class="next" aria-label="Next project">→</button></div></div><div class="rail">${cards}</div>${link("/projects/", "All projects ↗", "plain")}`)}
${section("experience", "03", "Professional journey", `<h2>Experience<span>.</span></h2><div class="timeline">${list(journey, ([date, role, org, story], i) => `<details ${i === 0 ? "open" : ""}><summary><time>${date}</time><strong>${role}<em>${org}</em></strong></summary><p>${story}</p></details>`)}</div><details><summary>Volunteering & campus engagement</summary>${membership}</details>`)}
${section("skills", "04", "Technical skills", `<h2>Skills in use<span>.</span></h2><p>Select a subject to see the tools and related projects.</p>${skillUI}`)}
${section(
  "coding",
  "05",
  "Competitive programming & DSA",
  `<h2>Practice<span>.</span></h2><small>Snapshot · ${p.snapshot}</small><div class="numbers">${list(
    [
      [p.solved, "LeetCode problems"],
      [p.rating, "Contest rating"],
      [p.contests, "Contests"],
      [p.course, "GFG course progress"],
    ],
    ([v, t]) => `<div><strong>${v}</strong>${t}</div>`,
  )}</div><p>I practise on LeetCode and GeeksforGeeks. My self-paced Data Structures and Algorithms course is in progress.</p><div class="buttons">${link("/playground/", "Algorithm playground ↗", "gold")}${link(p.links.LeetCode, "LeetCode profile ↗")}</div><h3>GitHub activity</h3><p>Recent pushes to public repositories · <span id="sync">snapshot from ${p.snapshot}</span></p>${repos}`,
)}
${section("records", "06", "Certifications & achievements", `<h2>Milestones<span>.</span></h2>${milestones}<div class="buttons">${link("/resume/", "Résumé ↗", "gold")}${link("/cv/", "Full CV ↗")}</div>`)}`,
);
page(
  "projects/",
  "All projects",
  `<section><small>Portfolio / Project index</small><h1>All projects<span>.</span></h1><div class="pair">${cards}</div><h3>Public repositories</h3>${repos}</section>`,
);
work.forEach((w, i) =>
  page(
    "projects/" + w.id + "/",
    w.title,
    `<section class="case">${link("/projects/", "← All projects")}<h1>${w.title}<span>.</span></h1><p class="lead">${w.summary}</p><small>${w.tag}</small>
<div class="buttons">${w.url ? link(w.url, "Live demo ↗", "gold") : ""}${w.repo ? link(p.links.GitHub + "/" + w.repo, "GitHub ↗") : w.source}</div>
<div class="gallery">${list(w.images, ([id, t], j) => `<figure ${j ? "hidden" : ""}><img src="/assets/${id}.webp" alt="${t}"><figcaption>${t}</figcaption></figure>`)}<button class="outline">Next image →</button></div>
<div class="pair"><div><h3>Problem</h3><p>${w.problem}</p></div><div><h3>Solution</h3><p>${w.solution}</p></div></div>
<h3>System architecture</h3><div class="diagram">${list(w.architecture, ([n, t], j) => `<details ${j === 0 ? "open" : ""}><summary>0${j + 1} / ${n}</summary><p>${t}</p></details>`)}</div>
<div class="pair"><div><h3>Engineering decision</h3><p>${w.decision}</p></div><div><h3>What I learned</h3><p>${w.lesson}</p></div></div>
${w.team ? `<p>Team · ${w.team}</p>` : ""}${link("/projects/" + work[(i + 1) % work.length].id + "/", "Next project · " + work[(i + 1) % work.length].title + " →", "gold")}</section>`,
    w.summary,
  ),
);
for (const full of [false, true])
  page(
    full ? "cv/" : "resume/",
    full ? "CV" : "Recruiter view",
    `<section class="resume"><small>${full ? "Curriculum vitae" : "Recruiter view / Résumé"}</small><h1>${p.name}</h1>${education}<div class="row">${links}</div><div class="buttons">${link("/assets/Hitpragya-Rastogi-" + (full ? "cv" : "resume") + ".pdf", "Download PDF ↓", "gold")}${actions}${link(full ? "/resume/" : "/cv/", full ? "Short résumé" : "Full CV")}</div>
<h3>Skills</h3><p>${skills.map(([n, s, t]) => t + " (" + s.toLowerCase() + ")").join(" · ")}</p><h3>Projects</h3>${list(work, (w) => `<p><b>${link("/projects/" + w.id + "/", w.title)}</b> — ${w.summary} ${full ? w.tag : ""}</p>`)}<h3>Internship & student leadership</h3>${rows(full ? journey : journey.map((r) => r.slice(0, 3)))}${full ? "<h3>Campus engagement</h3>" + membership + "<h3>Certifications & achievements</h3>" + rows(records) : ""}</section>`,
  );
page(
  "playground/",
  "Algorithms",
  `<section id="lab"><small>Computer science / Step by step</small><h1>Playground<span>.</span></h1><label>Algorithm<select><option>Insertion sort</option><option>Binary search</option><option>Breadth-first search</option><option>Depth-first search</option><option>Dijkstra</option></select></label><form><label><span id="help"></span><input id="values" required maxlength="180"></label><button class="outline">Apply</button></form><p id="error" role="alert"></p><div id="chart"></div><p id="explain" aria-live="polite"></p><div class="controls"><button id="reset">Reset</button><button id="back">← Back</button><button id="play" class="gold">Play</button><button id="step">Step →</button></div></section><script type="module" src="/lab.js"></script>`,
);
save(
  "sitemap.xml",
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
    list(pages, (u) => "<url><loc>" + u + "</loc></url>") +
    "</urlset>",
);
save("robots.txt", "User-agent: *\nAllow: /\nSitemap: " + root + "sitemap.xml");
save(
  "404.html",
  '<!doctype html><title>Page missing</title><link rel="stylesheet" href="/style.css"><main class="wrap"><h1>404</h1><a href="/">Return home →</a></main>',
);

import {notebook} from "./notebook.mjs";
import {palette,map,shortcuts,skillPicker,terminalLinks,recruiter} from "./explore.mjs";
import { story } from "./journey.mjs";
import {dashboard} from "./dashboard.mjs";
import activity from "./languages.json" with {type:"json"};
import { labPage } from "./lab/page.js";
import { showcase } from "./showcase.mjs";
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
const summaries = new Map(JSON.parse(readFileSync("github.json")).map(r=>[r.name,r.summary]));
const gh = activity.repos.map(r=>({...r,summary:summaries.get(r.name)||""})).sort((a, b) =>
  b.date.localeCompare(a.date),
);
const root = "https://hitpragya.github.io/";
const pages = [],
  save = (name, text) => writeFileSync("dist/" + name, text);
rmSync("dist", { force: true, recursive: true });
mkdirSync("dist");
for (const path of [
  "assets",
  "style.css",
  "editorial.css",
  "showcase.css",
  "showcase.js",
  "voice-demo.js",
  "journey.js",
  "journey.css",
  "dashboard.css",
  "dashboard.js",
  "explore.css",
  "app.js",
  "lab.js",
  "lab",
])
  cpSync(path, "dist/" + path, { recursive: true });
const list = (a, f) => a.map(f).join("");
const link = (href, text, cls = "") =>
  `<a href="${href}" class="${cls}"${href.endsWith(".pdf") ? " download" : ""}>${text}</a>`;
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
<title>${title} · Hitpragya Rastogi</title><meta name="description" content="${desc}"><link rel="canonical" href="${root + slug}"><meta property="og:site_name" content="Hitpragya Rastogi"><meta property="og:title" content="${title} · Hitpragya Rastogi"><meta property="og:description" content="${desc}"><meta property="og:image" content="${root}assets/share-portrait.jpg"><meta property="og:image:alt" content="Hitpragya Rastogi, software and robotics portfolio"><meta property="og:type" content="website"><meta name="author" content="Hitpragya Rastogi">
${slug === "" ? `<script type="application/ld+json">${JSON.stringify({ "@context": "https://schema.org", "@type": "ProfilePage", url: root, mainEntity: { "@type": "Person", name: p.name, url: root, image: root + "assets/portrait-original.webp", sameAs: Object.values(p.links), affiliation: { "@type": "CollegeOrUniversity", name: p.university } } })}</script>` : ""}
<meta property="og:url" content="${root + slug}"><meta name="twitter:card" content="summary_large_image"><meta name="theme-color" content="#0c0c0d"><link rel="icon" href="/assets/hr.svg"><link rel="preload" as="font" crossorigin href="/assets/newsreader-latin-400-normal.woff2"><link rel="stylesheet" href="/style.css"><link rel="stylesheet" href="/editorial.css" media="screen"><link rel="stylesheet" href="/showcase.css" media="screen">${slug===""?'<link rel="stylesheet" href="/journey.css"><script defer src="/journey.js"></script><link rel="stylesheet" href="/dashboard.css"><script defer src="/dashboard.js"></script>':""}<link rel="stylesheet" href="/explore.css"><script defer src="/app.js"></script></head><body>
<a class="skip" href="#main">Skip to content</a>
<header><div class="wrap bar"><a href="/" aria-label="Hitpragya Rastogi home"><img width="48" height="48" alt="HR" src="/assets/hr.svg"></a>
<nav id="primary" aria-label="Main">${list(Object.entries(nav), ([name, url]) => link(url, name))}</nav>
<div class="tools"><button id="cmd" aria-label="Search pages" aria-haspopup="dialog"><svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></svg> <kbd>Ctrl K</kbd></button>${link("/resume/", "Résumé ↗", "outline")}<button id="menu" aria-controls="primary" aria-label="Toggle navigation" aria-expanded="false">☰</button></div></div></header>
<main id="main" class="wrap">${content}</main>
<footer id="contact"><div class="wrap"><small>Contact / Solan, India</small><h2>Let’s <em>talk</em><span>.</span></h2><div class="contactgrid"><div><p class="lead">I’m open to software engineering internships and student collaborations.</p>${link(p.links.LinkedIn, "Connect on LinkedIn ↗", "plain")}</div>
<form id="contactForm"><label>Your name<input id="sender" maxlength="80" required autocomplete="name"></label><label>Message<textarea id="message" rows="4" maxlength="1500" required placeholder="Tell me about your idea or role."></textarea></label><button class="gold">Copy message ↓</button><small>Paste and send on LinkedIn. Nothing is sent automatically.</small>
<output aria-live="polite"></output><textarea hidden readonly aria-label="Prepared message"></textarea><a class="plain" target="_blank" rel="noopener" href="${p.links.LinkedIn}" hidden>Open LinkedIn ↗</a></form></div><div class="row">${links}${link("#main", "Back to top ↑")}</div></div></footer>
<dialog id="search" aria-label="Portfolio navigation"><form method="dialog"><input aria-label="Find a page" placeholder="Find projects, notes or skills" autocomplete="off"><button>Esc</button></form><div>${palette({ ...nav, "Computer Science Lab": "/playground/", Education: "/#education", "Engineering journey": "/#experience", "Currently building and learning": "/#now", Volunteering: "/#volunteering", BuildWise: "/projects/codefledge/", Home: "/", "Recruiter mode · résumé": "/resume/", CV: "/cv/", "All projects": "/projects/", "Certificates & achievements": "/#records", "GitHub activity": "/#coding", ...Object.fromEntries(work.map((w) => [w.title, "/projects/" + w.id + "/"])) })}</div><p hidden>No matches. Try a project or skill.</p><small id="match-count" aria-live="polite"></small></dialog></body></html>`,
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
    `<article class="card" data-case="${w.id}"><a href="/projects/${w.id}/"><div class="screen"><img loading="lazy" decoding="async" src="/assets/${w.images[0][0]}.webp" alt="${w.images[0][1]}"></div><small>0${i + 1} / ${w.area}</small><h3>${w.title} ↗</h3></a>${stack(w.tag.split(" / "))}<p>${w.summary}</p><ul class="notes">${list(w.highlights, (t) => `<li>${t}</li>`)}</ul>
<div class="actions">${link("/projects/" + w.id + "/", "Case study →")}${link("/projects/" + w.id + "/#architecture", "Explore flow ↓")}${w.url ? link(w.url, "Live demo ↗") : ""}${w.repo ? link(p.links.GitHub + "/" + w.repo, "GitHub ↗") : ""}</div></article>`,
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
${rows(records.filter((r) => !r[3]))}<dialog id="proof" aria-label="Certificate preview"><button type="button">Close ×</button><img alt="Course certificate"></dialog>`;
const skillUI = `${skillPicker}<div class="network"><div>${list(skills, ([name, state, items, ...ids], i) => `<button data-ids="${ids.join(" ")}" aria-pressed="${!i}">${name}<small>${state}</small></button>`)}</div>
<div class="connections"><svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none"></svg><div>${list(work, (w) => link("/projects/" + w.id + "/", w.title + " ↗", w.id))}</div></div></div>
<div aria-live="polite">${list(skills, ([n, s, v], i) => `<p class="skill" ${i ? "hidden" : ""}>${n} · ${v}</p>`)}</div>`;
page(
  "",
  "Software & Robotics",
  `<div id="home">
<div class="hero"><div class="intro"><small class="available">Available for internships</small>
<h1><span>Hitpragya</span> <span>Rastogi</span></h1>
<p>I study computer science at <strong>JUIT</strong>, specialising in AI and machine learning. I build software for students and work with robots in ROS 2.</p><div class="badges">${badges}</div>
<div class="buttons">${link("#projects", "Explore projects <b>↓</b>", "gold")}${link("/resume/", "View résumé ↗", "plain")}</div></div>
<div class="visual"><div class="art"><canvas aria-hidden="true"></canvas><div class="mount"><img class="photo" src="/assets/portrait-original.webp" width="1024" height="1536" fetchpriority="high" alt="Hitpragya Rastogi in a navy blazer on campus"></div>
<div class="caption"><span>JUIT</span><span>Computer science · AI & ML</span></div></div></div></div>
<div class="strip"><small>Solan, India &nbsp; / &nbsp; <time id="clock">IST</time></small><div>${links}</div>${link("#about", "Scroll to explore ↓")}</div></div>
${section(
  "about",
  "01",
  "About me",
  `<div class="split"><h2>How I <em>learn</em><span>.</span></h2><div><p class="lead">I learn by turning a classroom idea into something I can test. In PeerNest, that meant deciding whose request a queue should prioritise. On our robot, it meant figuring out whether the scanner saw movement or the robot itself had moved.</p></div></div>
<div id="education" class="split education">
<figure><img loading="lazy" src="/assets/juit-campus.webp" width="1400" height="622" alt="JUIT buildings and red rooftops on the wooded hillside at Waknaghat"><figcaption>Waknaghat · Himachal Pradesh</figcaption></figure>
<div><small>Education &nbsp; / &nbsp; ${p.year}</small>${education}</div></div>
<div class="pair" id="now"><div><small>Currently building</small><h3>${link("/projects/aster/", "Aster ↗")}</h3><p>${p.building}</p><p><a class="plain" href="/notebook/#note-aster">How I detect a pause ↗</a></p></div><div><small>Currently learning</small><h3>Algorithms & machine learning</h3><p>${p.learning}</p><p>GeeksforGeeks · Self-paced DSA course in progress (${p.course} · ${p.courseDate}).</p><p><a class="plain" href="/playground/?lesson=dijkstra">Try shortest paths ↗</a></p></div></div>${shortcuts}${map}`,
)}
${section("projects", "02", "Projects", `<div class="row"><h2>Selected <em>work</em><span>.</span></h2><div class="rail-controls"><output aria-label="Visible projects"></output><button class="prev" aria-label="Previous project">←</button><button class="next" aria-label="Next project">→</button></div></div><div class="project-index" role="group" aria-label="Jump to a project">${list(work, (w, i) => `<button data-project="${i}" aria-controls="project-rail"><span>0${i + 1}</span> ${w.title}</button>`)}</div><div id="project-rail" class="rail" tabindex="0" role="region" aria-label="Selected projects">${cards}</div>${link("/projects/", "All projects ↗", "plain")}`)}
${section("experience", "03", "Experience & milestones", story() + `<div id="volunteering"><h3>Volunteering</h3>${membership}</div>`)}
${section("skills", "04", "Technical skills", `<h2>Skills in use<span>.</span></h2><p>Select a subject to see the tools and related projects.</p>${skillUI}`)}
${section(
  "coding",
  "05",
  "Competitive programming & DSA",
  dashboard(p,link,repos) + `<details id="terminal"><summary>Keyboard shortcuts & terminal</summary><p>Press Ctrl or ⌘ + K to jump to a section, or type help below. Use ↑ and ↓ for command history. Only listed commands run.</p><div class="terminal"><div><small><b>›_</b> Portfolio terminal</small><small>${p.snapshot}</small></div>
<a href="#coding"><span>${p.solved} <em>Solved</em></span><span>${p.rating} <em>Rating</em></span><span>${p.contests} <em>Contests</em></span></a>
<form id="prompt"><label><span aria-hidden="true">$</span><input maxlength="64" aria-label="Portfolio command, type help" autocomplete="off" spellcheck="false" placeholder="type help"></label><button aria-label="Run command">↵</button></form><output aria-live="polite"></output><div id="command-list" hidden>${terminalLinks}</div></div></details>`,
)}
${section("records", "06", "Certifications & achievements", `<h2>Certifications & awards<span>.</span></h2>${milestones}<div class="buttons">${link("/resume/", "Résumé ↗", "gold")}${link("/cv/", "Full CV ↗")}</div>`)}`,
);
page(
  "projects/",
  "All projects",
  `<section><small>Portfolio / Project index</small><h1>All projects<span>.</span></h1><div class="pair">${cards}</div><h3>Public repositories</h3><p>${gh.length} projects · Last push dates as of ${activity.date}</p><div class="repos">${list(gh, (r) => link(p.links.GitHub + "/" + r.name, `<time>${r.date}</time><div><strong>${r.name}</strong><p>${r.summary}</p></div><span>${r.language || "Prototype"} ↗</span>`))}</div></section>`,
);
const icons = [
  '<rect x="5" y="4" width="60" height="39" rx="3"/><path d="M5 14h60M12 9h3m4 0h3M15 24h23M15 31h36"/>',
  '<path d="M10 8h16l18 32h18M10 40h16L44 8h18"/><circle cx="36" cy="24" r="8"/>',
  '<path d="M12 10v26a24 7 0 0 0 48 0V10M12 23a24 7 0 0 0 48 0"/><ellipse cx="36" cy="10" rx="24" ry="7"/>',
];
work.forEach((w, i) =>
  page(
    "projects/" + w.id + "/",
    w.title,
    showcase(w, i, work[(i + 1) % work.length], p.links.GitHub, icons),
    w.summary,
  ),
);
for (const full of [false, true])
  page(
    full ? "cv/" : "resume/",
    full ? "CV" : "Recruiter view",
    `<section class="resume"><small>${full ? "Curriculum vitae" : "Software & robotics"}</small><h1>${p.name}</h1>${full?"":recruiter}${education}<div class="row">${links}</div><div class="buttons">${link("/assets/Hitpragya-Rastogi-" + (full ? "cv" : "resume") + ".pdf", "Download PDF ↓", "gold")}${actions}${link(full ? "/resume/" : "/cv/", full ? "Short résumé" : "Full CV")}</div>
<h3>Skills</h3>${list(
      ["In use", "Experience", "Learning"],
      (status) =>
        `<p><b>${status}</b> — ${skills
          .filter((row) => row[1] === status)
          .map((row) => row[2])
          .join(" · ")}</p>`,
    )}<p><b>LeetCode · ${p.snapshot}</b> — ${p.solved} solved · ${p.rating} rating · ${p.contests} contests</p>${full?"":`<p class="recruit"><b>Selected achievements</b> · ${records[0][1]}, Team NeuroForces · ${records[1][1]} on LeetCode</p>`}<h3 id="work">Projects</h3>${list(work, (w) => `<p><b>${link("/projects/" + w.id + "/", w.title)}</b> — ${w.summary} ${full ? w.tag : ""}</p>`)}<h3 id="roles">Internship & student leadership</h3>${rows(journey)}${full ? "<h3 class='cv-page'>Campus engagement</h3>" + membership + "<h3>Certifications & achievements</h3>" + rows(records) : ""}</section>`,
  );
page("notebook/", "Engineering notebook", notebook, "Notes on project architecture, algorithms and lessons from building software and robots at JUIT.");
page(
  "playground/",
  "Computer Science Lab",
  labPage,
  "Explore sorting, searching, data structures, trees, graph algorithms, recursion, backtracking and dynamic programming through interactive C++ traces.",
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

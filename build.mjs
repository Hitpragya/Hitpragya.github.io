import { engineering } from "./engineering.mjs";
import {asterPage} from "./aster.mjs";
import {career} from "./career.mjs";
import {notebook} from "./notebook.mjs";
import {palette,map,shortcuts,skillPicker,terminalLinks} from "./explore.mjs";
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
  "calendar.json",
  "languages.json",
  "style.css",
  "editorial.css",
  "showcase.css",
  "showcase.js",
  "voice-demo.js","aster.js","aster.css",
  "scan.js", "patrol.json", "patrol_scan.py",
  "journey.js",
  "journey.css",
  "dashboard.css",
  "dashboard.js",
  "career.css",
  "explore.css",
  "app.js",
  "notes.js",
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

// Natural sizes keep the case studies and timeline stable before lazy images load.
const sizes = {
  aster:[1130,700], "aster-side":[400,852], "aster-mini":[440,64], session:[1130,700], board:[1400,900], peer:[1400,900],
  studio:[1360,900], explore:[1360,900], robot:[1362,1100], lidar:[1523,1100],
  "juit-campus":[1400,622], linux:[1348,613], python:[1360,655]
};
function sizeImages(markup){
  return markup.replace(/<img [^>]*src="\/assets\/([\w-]+)\.(webp|jpg)"[^>]*>/g,(tag,key)=>{
    if(key==="juit-campus")tag=tag.replace('src=', 'srcset="/assets/juit-campus-640.webp 640w, /assets/juit-campus.webp 1400w" sizes="(max-width: 740px) 90vw, 48vw" src=');
    if(tag.includes("width="))return tag;
    const [width,height]=sizes[key];
    return tag.replace("<img ",`<img width="${width}" height="${height}" `);
  });
}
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
    `<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; connect-src 'self' https://api.github.com; object-src 'none'; base-uri 'none'; form-action 'self'">
<meta name="referrer" content="strict-origin-when-cross-origin"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title} · Hitpragya Rastogi</title><meta name="description" content="${desc}"><link rel="canonical" href="${root + slug}"><meta property="og:site_name" content="Hitpragya Rastogi"><meta property="og:title" content="${title} · Hitpragya Rastogi"><meta property="og:description" content="${desc}"><meta property="og:image" content="${root}assets/share-campus.jpg"><meta property="og:image:type" content="image/jpeg"><meta property="og:image:width" content="1200"><meta name="twitter:image:alt" content="Hitpragya Rastogi, software and robotics portfolio"><meta property="og:image:height" content="630"><meta name="twitter:image" content="${root}assets/share-campus.jpg"><meta name="twitter:title" content="${title} · Hitpragya Rastogi"><meta name="twitter:description" content="${desc}"><meta property="og:image:alt" content="Hitpragya Rastogi, software and robotics portfolio"><meta property="og:type" content="website"><meta name="author" content="Hitpragya Rastogi">
${slug === "" ? `<script type="application/ld+json">${JSON.stringify({ "@context": "https://schema.org", "@type": "ProfilePage", url: root, mainEntity: { "@type": "Person", name: p.name, url: root, image: root + "assets/portrait-campus.webp", sameAs: Object.values(p.links), affiliation: { "@type": "CollegeOrUniversity", name: p.university } } })}</script>` : ""}
<meta property="og:url" content="${root + slug}"><meta name="twitter:card" content="summary_large_image"><meta name="theme-color" content="#0c0c0d"><link rel="icon" href="/assets/hr.svg"><link rel="preload" as="font" crossorigin href="/assets/newsreader-latin-400-normal.woff2"><link rel="stylesheet" href="/style.css"><link rel="stylesheet" href="/editorial.css" media="screen">${slug==="aster/"?'<link rel="stylesheet" href="/aster.css">':work.some(w=>slug==="projects/"+w.id+"/")?'<link rel="stylesheet" href="/showcase.css" media="screen">':""}${slug===""?'<link rel="stylesheet" href="/journey.css"><script defer src="/journey.js"></script><link rel="stylesheet" href="/dashboard.css"><script defer src="/dashboard.js"></script>':""}${slug==="notebook/"?'<link rel="preload" as="font" crossorigin href="/assets/newsreader-latin-400-italic.woff2"><link rel="preload" as="font" crossorigin href="/assets/ibm-plex-mono-latin-400-normal.woff2">':""}<link rel="stylesheet" href="/explore.css">${["resume/","cv/"].includes(slug)?'<link rel="stylesheet" href="/career.css">':""}<script defer src="/app.js"></script></head><body>
<a class="skip" href="#main">Skip to content</a>
<header><div class="wrap bar"><a href="/" aria-label="Hitpragya Rastogi home"><img width="48" height="48" alt="HR" src="/assets/hr.svg"></a>
<nav id="primary" aria-label="Main">${list(Object.entries(nav), ([name, url]) => link(url, name))}</nav>
<div class="tools"><button id="cmd" aria-label="Ctrl K — Search pages" aria-keyshortcuts="Control+k Meta+k" aria-haspopup="dialog"><svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></svg> <kbd>Ctrl K</kbd></button>${link("/resume/", "Résumé ↗", "outline")}<button id="menu" aria-controls="primary" aria-label="Toggle navigation" aria-expanded="false">☰</button></div></div></header>
<main id="main" class="wrap">${sizeImages(content)}</main>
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
${rows(records.filter((r) => !r[3]))}<dialog id="proof" aria-label="Certificate preview"><button type="button">Close ×</button><img alt="Course certificate"><a class="plain" href="/assets/${records.find(r => r[3])[3]}.jpg" target="_blank" rel="noopener">Open full certificate ↗</a></dialog>`;
const skillUI = `${skillPicker}<div class="network"><div>${list(skills, ([name, state, items, ...ids], i) => `<button data-ids="${ids.join(" ")}" aria-pressed="${!i}">${name}<small>${state}</small></button>`)}</div>
<div class="connections"><svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none"></svg><div>${list(work, (w) => link("/projects/" + w.id + "/", w.title + " ↗", w.id))}${link("/playground/", "Computer Science Lab ↗", "playground")}</div></div></div>
<div aria-live="polite">${list(skills, ([n, s, v], i) => `<p class="skill" ${i ? "hidden" : ""}>${n} · ${v}</p>`)}</div>`;
page(
  "",
  "Software & Robotics",
  `<div id="home">
<div class="hero"><div class="intro"><small class="available">Open to software engineering internships</small>
<h1><span>Hitpragya</span> <span>Rastogi</span></h1>
<p>I’m a second-year <strong>CSE student at JUIT</strong> specialising in AI and machine learning. I built <a href="/projects/codefledge/">CodeFledge</a> to help students pick a project. During my <a href="/projects/robot/">ROS 2 internship</a>, I programmed the boards that drive a patrol robot’s motors and buzzer.</p><div class="badges">${badges}</div>
<div class="buttons">${link("#projects", "Explore projects <b>↓</b>", "gold")}${link("/resume/", "Recruiter view ↗", "plain")}${link("#contact", "Contact ↓", "plain")}</div></div>
<div class="visual"><div class="art"><canvas aria-hidden="true"></canvas><div class="mount"><img class="photo" src="/assets/portrait-campus-800.webp" srcset="/assets/portrait-campus-416.webp 416w, /assets/portrait-campus-800.webp 800w" sizes="(max-width:740px) 56vw, (max-width:1600px) 28vw, 420px" width="1664" height="2214" fetchpriority="high" alt="Hitpragya Rastogi in a navy blazer on campus"></div>
<div class="caption"><a class="plain" href="#coding" title="LeetCode · ${p.snapshot}">${p.solved} solved on LeetCode ↓</a></div></div></div></div>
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
  `<section><small>Portfolio / Project index</small><h1>All projects<span>.</span></h1><h2 class="sr-heading">Case studies</h2><div class="pair">${cards}</div><h3>Public repositories</h3><p>${gh.length} projects · Last push dates as of ${activity.date}</p><div class="repos">${list(gh, (r) => link(p.links.GitHub + "/" + r.name, `<time>${r.date}</time><div><strong>${r.name}</strong><p>${r.summary}</p></div><span>${r.language || "Prototype"} ↗</span>`))}</div></section>`,
  "Explore Hitpragya Rastogi’s software projects and robotics prototype through case studies, diagrams and public repositories.",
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
for (const w of work) {
  const notes = [w.title, w.summary, engineering[w.id].role, w.problem, w.solution,
    w.decision, w.lesson, w.url, root + "projects/" + w.id + "/"];
  save("projects/" + w.id + "/notes.txt", notes.filter(Boolean).join("\n\n") + "\n");
}
for (const full of [false, true])
  page(
    full ? "cv/" : "resume/",
    full ? "CV" : "Recruiter view",
    career(full),
    full ? "Hitpragya Rastogi’s detailed CV with projects, robotics internship, technical coursework, campus roles and certificates." : "One-page résumé for Hitpragya Rastogi, a second-year CSE student specialising in AI and machine learning at JUIT. Preview, print or download.",
  );
page("aster/","Aster for Windows",asterPage,"Explore Aster, a personal Windows voice assistant with local transcription, encrypted note search and opt-in browser reading.");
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
  '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><title>Page missing</title><link rel="stylesheet" href="/style.css"><main class="wrap"><h1>404</h1><a href="/">Return home →</a></main>',
);

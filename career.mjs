import { profile as p, work, journey, records, clubs } from "./content.mjs";

const { LinkedIn, GitHub, LeetCode } = p.links;
const link = (url, label) => `<a href="${url}">${label}</a>`;
const repo = (name, label = name) => link(GitHub + "/" + name, label);
const proof = (id, label) => link("/assets/" + id + ".jpg", label);
const study = (id, label) => link("/projects/" + id + "/", label);
const verifier = link(
  "https://verify.onwingspan.com/",
  "Infosys verification portal",
);
const credential = (id) => records.find((r) => r[3] === id);
const projectNotes = {
  codefledge: [
    "Built a React and TypeScript app that ranks 2,230 projects and practice briefs by skills and goals. Added a planner that accounts for weekly hours, team size and equipment.",
    "Broke scoring ties by favouring projects with fewer missing skills. Grouped related practice briefs so variations of one idea don’t fill the shortlist. Used Supabase Auth and PostgreSQL to save progress for signed-in students.",
  ],
  aster: [
    "Built a Windows assistant in C# and WPF. Connected a double-clap detector to local Whisper transcription and desktop commands.",
    "Used quiet audio frames to detect the end of a request and discarded draft transcripts when speech resumed. I’m testing mixed Hindi and English commands.",
  ],
  peernest: [
    "Co-developed a student directory with Mohd Saif. Connected React and Express to PostgreSQL and a C++17 worker that indexes students by skill.",
    "Added filters for matching any or all selected skills. Ranked students by shared skills and interests, breaking ties by name and ID. The inbox uses a priority queue for urgent requests and a first-in, first-out queue for routine requests.",
  ],
};
function project(w, full) {
  const [action, detail] = projectNotes[w.id];
  const links = [study(w.id, "Case study")];
  if (w.url) links.push(link(w.url, "Live app"));
  if (w.repo) links.push(repo(w.repo, "GitHub"));
  if (w.id === "codefledge")
    links.push(repo("BuildWise-AI", "Original BuildWise code"));
  if (w.id === "aster")
    links.push(link("/projects/aster/#architecture", "Voice demo"));
  if (full) links.push(link("/notebook/#note-" + w.id, "Engineering note"));
  return `<article><h3>${w.title}</h3><p>${action}${full ? " " + detail : ""}</p><p class="refs">${links.join(" · ")}</p></article>`;
}

function qualifications() {
  return ["linux", "python"]
    .map((id) => {
      const [, title, source] = credential(id);
      return `<p>${proof(id, title)} · ${source}${id === "linux" ? " · " + verifier : ""}</p>`;
    })
    .join("");
}

function skills(full) {
  return `<h2 id="technical">Technical skills</h2>
 <p><b>In use</b> · C++ for ${repo("LeetCode-DSA", "data structures and algorithms")}, Python for ${proof("python", "programming exercises")}, TypeScript and SQL for ${study("codefledge", "CodeFledge")}, C# for ${study("aster", "Aster")}.</p>
 ${full ? `<p><b>Development</b> · React, Node.js, Express and Neon PostgreSQL in ${study("peernest", "PeerNest")}. Git and GitHub for version control, Vercel for the frontend and Render for the API.</p>` : `<p><b>Web development</b> · React, Node.js, Express and PostgreSQL in ${study("peernest", "PeerNest")}. Git and GitHub for version control.</p>`}
 <p><b>Experience</b> · ROS 2, Linux, Raspberry Pi and Arduino during my ${study("robot", "robotics internship")}. Object-oriented programming in Java labs and JavaScript in ${link("/playground/", "my CS lab")}.</p>
 <p><b>Learning</b> · Machine learning at JUIT, speech recognition and local language models through ${link("/projects/aster/#architecture", "Aster")}.</p>`;
}

function practice(full) {
  return `<h2>Problem solving and achievements</h2>
 <p>${link(LeetCode, "LeetCode")} · ${p.solved} solved · ${p.rating} rating · ${p.contests} rated contests · ${link("/#coding", p.snapshot)}</p>
 ${
   full
     ? `<p>${Object.entries(p.difficulty)
         .map(([name, count]) => count + " " + name)
         .join(
           " · ",
         )} · ${records[1][1]} · ${repo("LeetCode-DSA", "C++ solutions")}</p>`
     : ""
 }
 <p>${records[0][1]} · ${records[0][2]}</p>
 ${full ? "" : `<p><b>Completed courses</b> · ${proof("linux", credential("linux")[1])} and ${proof("python", credential("python")[1])}</p>`}
 ${full ? `<p>${records[5][1]} · ${records[5][2]} · Participant</p><p>${records[6][1]} · Participant</p><p>HackSamarth and CampaignX · Submitted hackathon entries in March 2026. ${link("/#experience", "Engineering timeline")}</p>` : ""}`;
}

function service(full) {
  return `<h2 id="roles">Campus leadership</h2>${journey
    .slice(0, 3)
    .map(
      ([date, title, org, text]) =>
        `<article><p><b>${title}</b> · ${org}${!full && org.includes("Bombay") ? " · National Entrepreneurship Challenge" : ""} · ${date}</p>${full ? `<p>${text}</p>` : ""}</article>`,
    )
    .join("")}
 ${full ? `<h2>Volunteering</h2>${clubs.map(([date, name, area]) => `<p><b>${name}</b> · Senior member · ${date} – present<br>${area}</p>`).join("")}` : ""}`;
}

export function career(full) {
  const pdf = "/assets/Hitpragya-Rastogi-" + (full ? "cv" : "resume") + ".pdf";
  const [date, title, org] = journey[3];
  return `<section class="resume career">
 <small class="screen-only">${full ? "Curriculum vitae · Two pages" : "Internship résumé · One page"}</small>
 <h1>${p.name}</h1>
 <p class="career-intro">${p.year.replace(" ", "-")} computer science student at JUIT seeking a software engineering internship.<span class="screen-only"> I built CodeFledge, co-developed PeerNest and programmed Arduino firmware as a robotics intern.</span></p>
 <p class="reach">${link(LinkedIn, "linkedin.com/in/hitpragyarastogi")} · ${link(GitHub, "github.com/Hitpragya")} · ${link("/", "hitpragya.github.io")}</p>
 <div class="buttons"><a class="gold" href="${pdf}" download>Download PDF ↓</a><a class="outline" href="${pdf}" target="_blank" rel="noopener">Preview PDF ↗</a><button class="outline" id="print-document">Print</button>${link(full ? "/resume/" : "/cv/", full ? "One-page résumé" : "Detailed CV")}</div>
 <div class="recruit index-links">${link("#work", "Projects ↓")}${link("#roles", "Leadership ↓")}${link(full ? "#credentials" : "/cv/#credentials", "Credentials")}${link("/#contact", "Contact")}</div>
 <h2>Education</h2>
 <p><b>${p.university}</b> · Waknaghat, India · ${p.period} (expected)<br>${p.degree} · ${p.specialty}</p>
 ${skills(full)}
 <h2>Internship experience</h2>
 <article><h3>${title} · ${org} · ${date}</h3>
 <p>Worked in a team of four on an ${study("robot", "Autonomous Security Patrol Robot")}. Programmed Arduino firmware for the motors and buzzer. Tested a fixed route and LiDAR scans with ROS 2 on a Raspberry Pi 5.</p>
 ${full ? `<p>Documented prototype tests and a limitation of comparing distance scans while the robot itself is moving. ${link("/projects/robot/#architecture", "Hardware and data flow")}</p>` : ""}</article>
 <h2 id="work">Selected projects</h2>
 ${work
   .filter((w) => w.id !== "robot")
   .map((w) => project(w, full))
   .join("")}
 ${
   full
     ? `<div class="cv-page"><p class="folio">${p.name} · Curriculum vitae · 2</p>
 ${practice(true)}
 <h2 id="credentials">Completed courses and credentials</h2>
 ${qualifications()}
 <p>${records[4][1]} · ${records[4][2]} · ${link(LinkedIn + "details/certifications/", "LinkedIn credentials")}</p>
 <h2>Current study</h2><p>GeeksforGeeks · Self-paced DSA course · ${p.course} complete on ${p.courseDate}. I’m studying graph algorithms and dynamic programming in C++.</p>
 <p>I built ${link("/playground/", "24 interactive CS lessons")} with C++ traces, an editable graph and step-by-step controls. ${link("/notebook/", "Read my engineering notes")}.</p>
 ${service(true)}</div>`
     : practice(false) + service(false)
 }
 </section>`;
}

import { profile, journey, clubs, work } from "./content.mjs";
import practice from "./practice.json" with { type: "json" };

const { GitHub, LinkedIn, LeetCode } = profile.links;
const entry = (
  date,
  topic,
  status,
  title,
  subtitle,
  story,
  links = [],
  photo = null,
) => ({ date, topic, status, title, subtitle, story, links, photo });
const role = (index, title, status, links, photo) => {
  const [date, position, place, text] = journey[index];
  return entry(
    date,
    index === 3 ? "Projects" : "Community",
    status,
    title,
    position + " · " + place,
    text,
    links,
    photo,
  );
};
const project = (id, image = 0) => work.find((w) => w.id === id).images[image];
const first = practice.contests[0];
const hundred = practice.awards.find((b) => b.title === "100 Days Badge 2026");
const ambassador = [
  [LinkedIn + "details/experience/", "Experience on LinkedIn"],
];
const achievement = [["/#records", "Certificates and achievements"]];

export const chapters = [
  [
    "2025",
    "Starting at JUIT",
    [
      entry(
        "2025 – 2029",
        "Learning",
        "Ongoing",
        "Computer science in Waknaghat",
        "B.Tech CSE · AI and Machine Learning",
        "I’m studying computer science at Jaypee University of Information Technology. When I learn a data structure in C++, I like to work through a small example by hand. What changes if I insert the same key twice? What happens if the queue is empty? Those are the kinds of questions I wanted to make visible in my Computer Science Lab.",
        [
          ["/#education", "My degree"],
          ["/playground/", "Try a data structure"],
        ],
        ["juit-campus", "The hillside campus at JUIT, Waknaghat"],
      ),
      entry(
        clubs[0][0] + " – present",
        "Community",
        "Ongoing",
        "Joining the ACM Student Chapter",
        "Senior member · JUIT",
        "I joined the ACM Student Chapter in my first year. One thing I enjoy about learning with other students is comparing two solutions that both work. Explaining why I picked one often takes more thought than writing it.",
        [["/#volunteering", "Campus memberships"]],
      ),
    ],
  ],
  [
    "Spring 2026",
    "Working in a team",
    [
      entry(
        "Mar 2026",
        "Competitions",
        "Submitted",
        "Two hackathon deadlines",
        "HackSamarth · IIT Kanpur and CampaignX",
        "I submitted an entry for the Fetch AI track at IIT Kanpur’s HackSamarth. Later that week, my team, NeuroForces, submitted our preliminary code and slides for CampaignX. Putting the idea into a few slides made me think about what someone could actually try in the code.",
      ),
      entry(
        "Apr 2026",
        "Competitions",
        "Final round",
        "Taking NeuroForces to the final round",
        "Technothon · AAYAM 2026 · NIT Agartala",
        "I reached the final round of AAYAM with Team NeuroForces. The part I wanted to get better at was explaining the problem clearly enough that someone outside the team could follow our decisions.",
        achievement,
      ),
      role(
        3,
        "Getting a patrol robot moving",
        "Completed",
        [
          ["/projects/robot/", "Prototype and test notes"],
          ["/projects/robot/#architecture", "Trace a scan"],
        ],
        project("robot"),
      ),
    ],
  ],
  [
    "Summer 2026",
    "From exercises to projects",
    [
      role(2, "Bringing Team JUIT together", "Completed", ambassador),
      entry(
        "Jun 2026",
        "Competitions",
        "Participated",
        "ZeroDay Heist",
        "CyberHx · Capture the Flag",
        "I took part in CyberHx’s ZeroDay Heist CTF. It was a change of pace from algorithm practice, where the input, output and constraints are usually spelled out for me.",
        achievement,
      ),
      entry(
        "Jun 2026",
        "Projects",
        "First version",
        "What can I build with what I know?",
        "BuildWise · Project recommendations",
        "I kept asking myself that question after learning a new skill. I started BuildWise so students could enter their skills and get a shortlist of projects. Picking an idea still left a harder question. How much could I realistically finish in a week?",
        [
          [GitHub + "/BuildWise-AI", "Original BuildWise repository"],
          ["#codefledge-story", "Jump to CodeFledge"],
        ],
      ),
      entry(
        "Jul 2026",
        "Learning",
        "Completed",
        "Writing in Python",
        "Complete 2026 Python Bootcamp · CodeWithHarry",
        "I finished the Python bootcamp while practising algorithms in C++. I like using Python to test an idea quickly, then working through the data structures in C++.",
        [["/assets/python.jpg", "View Python certificate"]],
      ),
      entry(
        "Jul 2026 – present",
        "Community",
        "Ongoing",
        "Two more ways to learn on campus",
        "Senior member · " + clubs[1][1] + " and " + clubs[2][1],
        "I joined ICP Crewsphere and Enkindle Club at JUIT. Crewsphere gives me a place to explore the Internet Computer and Web3. I’m drawn to Enkindle for the hands-on workshops.",
        [["/#volunteering", "Campus memberships"]],
      ),
      entry(
        "Jul – Sep 2026",
        "Learning",
        "Milestone",
        "Keeping a record of my solutions",
        "C++ · LeetCode and DSA",
        "In July I started organising my solutions by topic on GitHub and earned the 50 Days Badge. My first rated contest was " +
          first.title +
          ". I earned the 100 Days Badge on " +
          new Date(hundred.date).toLocaleDateString("en-GB", {
            day: "numeric",
            month: "long",
            timeZone: "UTC",
          }) +
          ". Looking back at a solution weeks later is a good test of whether I can still explain it.",
        [
          [GitHub + "/LeetCode-DSA", "Read my solutions"],
          [LeetCode, "LeetCode profile"],
          ["/#coding", "Contest history"],
        ],
      ),
    ],
  ],
  [
    "Autumn 2026",
    "Making engineering decisions",
    [
      role(
        1,
        "Sharing space technology opportunities",
        "Completed",
        ambassador,
      ),
      entry(
        "Oct – Nov 2026",
        "Learning",
        "Completed",
        "SQL practice and Linux fundamentals",
        "Top SQL 50 · Infosys Springboard",
        "I earned LeetCode’s Top SQL 50 badge in October and completed Fundamentals of Linux in November. Linux felt familiar by then. I’d already worked with it on the Raspberry Pi during the robotics internship.",
        [
          [LeetCode, "LeetCode badges"],
          ["/assets/linux.jpg", "View Linux certificate"],
        ],
      ),
      entry(
        "Nov 2026",
        "Projects",
        "Published",
        "Finding a teammate with PeerNest",
        "Student skills and collaboration · C++17",
        "Mohd Saif and I built PeerNest to help students find teammates. I wanted someone to be able to ask why a particular match came first. Our C++ worker gives shared skills more weight than shared interests, then breaks ties by name and ID.",
        [
          ["/projects/peernest/", "Try the ranking example"],
          [GitHub + "/PeerNest", "PeerNest repository"],
        ],
        project("peernest"),
      ),
    ],
  ],
  [
    "December 2026",
    "What I’m working on",
    [
      role(0, "Connecting JUIT students with E-Summit", "Ongoing", ambassador),
      entry(
        "14 Dec 2026",
        "Projects",
        "Published",
        "BuildWise became CodeFledge",
        "From a shortlist to a first release",
        "I renamed BuildWise to CodeFledge and kept support for earlier drafts. Studio now asks about time, team size and equipment. I wanted the first version of a project to fit into an actual student timetable.",
        [["/projects/codefledge/", "Explore the planner"]],
        project("codefledge"),
      ),
      entry(
        "Dec 2026",
        "Projects",
        "In development",
        "Teaching Aster when to listen",
        "Windows voice assistant · Hindi and English",
        "My first test was simple. Could I clap twice, speak a command and get a response without touching the keyboard? Aster sometimes missed the claps or misheard the name of an app. I added adjustable pauses and a floating bar so I could keep working while Aster listened. I’m still testing mixed Hindi and English in noisy rooms.",
        [["/projects/aster/", "Try the voice interface"]],
        project("aster", 1),
      ),
      entry(
        profile.courseDate,
        "Learning",
        "Ongoing",
        "Working through graphs and dynamic programming",
        "GeeksforGeeks · Self-paced DSA",
        "I’m " +
          profile.course +
          " through the course. Right now I’m studying graph algorithms and dynamic programming alongside my AI and machine learning coursework. In the lab I can change an edge weight and watch where the shortest path changes.",
        [
          ["/playground/", "Open the Computer Science Lab"],
          ["/#coding", "Practice dashboard"],
        ],
      ),
    ],
  ],
];

function renderEntry(item) {
  const { date, topic, status, title, subtitle, story, links, photo } = item;
  const image = photo
    ? `<figure><img loading="lazy" decoding="async" src="/assets/${photo[0]}.webp" alt="${photo[1]}"><figcaption>${photo[1]}</figcaption></figure>`
    : "";
  const references = links
    .map(
      ([url, label]) =>
        `<a href="${url}" ${url.endsWith(".jpg") ? "data-preview" : ""}>${label} ↗</a>`,
    )
    .join("");
  return `<details data-topic="${topic}" ${photo ? "open" : ""} ${date === "14 Dec 2026" ? 'id="codefledge-story"' : ""}><summary><span><time>${date}</time><small>${status}</small></span><strong>${title}<em>${subtitle}</em></strong></summary><div class="recollection"><p>${story}</p>${image}<div>${references}</div></div></details>`;
}
export function story() {
  const filters = ["All", "Learning", "Projects", "Community", "Competitions"];
  return `<h2>Engineering journey<span>.</span></h2>
 <div class="chapters">
 <aside><p>I started with small C++ problems. These days I’m asking how to rank teammates fairly, how to fit a project into a week and when a voice assistant should start listening.</p>
 <div class="topics" hidden><small>Follow a thread</small>${filters.map((f, i) => `<button aria-pressed="${!i}">${f}</button>`).join("")}<button class="expand">Expand all</button><output aria-live="polite"></output></div></aside>
 <div class="timeline">${chapters.map(([year, heading, entries]) => `<div class="chapter"><h3><small>${year}</small>${heading}</h3>${entries.map(renderEntry).join("")}</div>`).join("")}</div></div>`;
}

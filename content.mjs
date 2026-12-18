import practice from "./practice.json" with {type:"json"};
export const profile = {
  name: "Hitpragya Rastogi",
  university: "Jaypee University of Information Technology",
  degree: "B.Tech in Computer Science & Engineering",
  specialty: "Artificial Intelligence & Machine Learning",
  period: "2025 – 2029",
  year: "Second year",
  links: {
    LinkedIn: "https://www.linkedin.com/in/hitpragyarastogi/",
    GitHub: "https://github.com/Hitpragya",
    LeetCode: "https://leetcode.com/u/hitpragya2016/",
  },
  snapshot: new Date(practice.date).toLocaleDateString("en-GB",{day:"numeric",month:"short",year:"numeric",timeZone:"UTC"}),
  solved: practice.solved,
  difficulty: practice.difficulty,
  rating: practice.contests.at(-1).rating,
  contests: practice.contests.length,
  courseDate: "16 Dec 2026",
  course: "71%",
  learning:
    "I’m studying graph algorithms and dynamic programming in C++ alongside my AI and machine learning coursework.",
  building:
    "I’m testing how Aster handles pauses in Hindi and English commands. I’ve also added a sidebar for questions about selected text and a searchable library for my notes.",
};
export const work = [
  {
    id: "codefledge",
    walkthrough: {
      file: "library.mp4",
      poster: "library-preview.jpg",
      title: "From search to a project brief",
      description: "I type “Realtime Chat” into Explore. The catalogue narrows to one result. Opening Realtime Chat Platform shows the JavaScript and TypeScript stack, a seven-day first version and a two-to-three-week estimate for the full build.",
    },
    highlights: [
      "Explore 2,230 projects and practice briefs",
      "Plan a first release around your schedule",
    ],
    title: "CodeFledge",
    area: "Education software · formerly BuildWise",
    tag: "React / TypeScript / Supabase",
    images: [
      ["studio", "Studio project planner"],
      ["explore", "Explore filters and project catalogue"],
    ],
    summary:
      "I started BuildWise to help students pick a project. Its successor, CodeFledge, turns a skill list and a time budget into a first release plan.",
    problem:
      "I kept coming back to a simple question after learning a new skill. What could I build with it this weekend? A list of project titles left the hardest part unanswered.",
    solution:
      "Four answers about year, languages, skills and goals lead to ranked ideas. Each project has a starting scope, milestones and learning resources. Studio adds weekly time, team size and equipment constraints.",
    architecture: [
      [
        "Catalogue",
        "143 original projects, seven test bench projects and 2,080 practice briefs give 2,230 entries.",
      ],
      [
        "TypeScript",
        "The ranker scores skill overlap, language fit, goals and year. Similar practice briefs are grouped to keep results varied.",
      ],
      [
        "Supabase",
        "Authentication and PostgreSQL store progress for signed-in users. Guests can explore matches first.",
      ],
    ],
    decision:
      "I kept the ranking rules visible. Students can see which skill they’re missing and decide whether they want a stretch project. AI mentoring is a separate learning tool.",
    lesson:
      "Expanding the original BuildWise catalogue made near-duplicates more noticeable. Grouping variants by scenario helps students compare ideas before choosing a particular build.",
    url: "https://codefledge.vercel.app/",
    source: "Private repository",
  },
  {
    id: "aster",
    walkthrough: {
      file: "aster-finder.mp4",
      poster: "aster-finder.jpg",
      title: "Finding library and Git tools",
      description: "An automated walkthrough of my Windows app opens the command finder and filters its actions by library, then Git. It shows the interface with the microphone off. No files are opened or commands executed.",
    },
    demoTopic: "From a double clap to a Windows command, then a question about selected text",
    highlights: ["Wake with a double clap", "Ask about a selected passage"],
    title: "Aster",
    area: "Desktop software",
    tag: "C# / WPF / Local AI",
    images: [
      ["aster", "The amber voice interface in standby with quick actions and device readings"],
      ["session", "The command finder with pinned actions for notes, Git changes and clap calibration"],
    ],
    summary:
      "My Windows assistant takes voice commands, explains text I share and answers questions from an encrypted library of my notes.",
    problem:
      "If I have to reach for the mouse to start listening and again to send a command, a voice assistant interrupts my work.",
    solution:
      "I can clap twice, say “Spotify kholo” and pause. Aster submits the phrase when I stop speaking. When I’m reading, I can open a sidebar and ask about a passage without leaving the page.",
    architecture: [
      [
        "Microphone",
        "Clap timing and input levels control when a listening session starts.",
      ],
      [
        "Recognition",
        "The local speech engine decodes the captured utterance after a pause.",
      ],
      [
        "Desktop",
        "C# routes supported commands to local tools. The WPF window shows the conversation and responds to voice levels.",
      ],
    ],
    decision:
      "I made the pause adjustable. The quick setting waits 480 ms, balanced waits 680 ms and long waits 1,100 ms. If I start speaking again, Aster drops the unfinished draft.",
    lesson:
      "The first animation drew thousands of lines on the UI thread. Replacing the mesh with a reusable particle texture made it easier to keep the interface responsive while listening. Recognition in noisy rooms is still a work in progress.",
    source: "Local Windows application",
  },
  {
    id: "peernest",
    demoTopic: "Skill matching and the request inbox",
    highlights: [
      "Filter by skill and availability",
      "Rank matches with a C++ worker",
    ],
    title: "PeerNest",
    area: "Full-stack development",
    tag: "C++ / React / PostgreSQL",
    images: [
      ["peer", "Student directory with example profiles"],
      ["board", "Project openings and requirements"],
    ],
    summary:
      "A student skill and collaboration management system for finding teammates by skill, shared interests and availability.",
    problem:
      "A hackathon team might need someone who knows both React and TypeScript. A message in a busy group chat quickly gets buried, and a keyword search can’t tell you who is available.",
    solution:
      "Mohd Saif and I built a searchable student directory, an openings board and a request inbox. You can require all selected skills or discover people who share any of them.",
    architecture: [
      [
        "React",
        "TanStack Start on Vercel sends typed requests from the directory and project board.",
      ],
      [
        "Express",
        "A Node.js API on Render validates input and loads the current student records from Neon PostgreSQL.",
      ],
      [
        "C++17",
        "A long-running worker receives JSON lines. It looks up candidate IDs by skill and returns a sorted list.",
      ],
    ],
    decision:
      "One shared skill adds ten points, one shared interest adds one. Ties break by name and then ID. That makes it possible to explain exactly why two people appeared in that order.",
    lesson:
      "An urgent request should come first without disrupting the order of routine replies. The worker uses a priority queue for urgent requests and a FIFO queue for the rest. Resolved IDs can be skipped without rebuilding both queues.",
    team: "Hitpragya Rastogi and Mohd Saif",
    url: "https://peernest-six.vercel.app/",
    repo: "PeerNest",
  },
  {
    id: "robot",
    demoTopic: "Hardware integration and the patrol sequence",
    highlights: [
      "Read distance scans from an RPLIDAR",
      "Test a repeatable route and buzzer alert",
    ],
    title: "Autonomous Security Patrol Robot",
    area: "Robotics internship",
    tag: "ROS 2 / C++ / Arduino",
    images: [
      ["robot", "Physical prototype from our internship report"],
      ["lidar", "LiDAR mount, wiring and drive hardware"],
    ],
    summary:
      "A mobile robot that follows a programmed route and sounds an alert when it detects movement.",
    problem:
      "The Autonomous Security Patrol Robot was our team project at JUIT’s ROS 2 summer school. We had to make a moving platform, a scanner and a physical alert work together.",
    solution:
      "We assembled a wheeled prototype, tested a predefined movement sequence and connected scan processing to an audible buzzer.",
    architecture: [
      [
        "RPLIDAR",
        "The A1M8 sensor collects two-dimensional distance measurements.",
      ],
      [
        "Raspberry Pi 5",
        "Linux and ROS 2 run the high-level software. Topics separate the scan data from the control logic.",
      ],
      [
        "Arduino Uno",
        "The embedded controller interfaces with the motor hardware. A buzzer provides an audible indication.",
      ],
    ],
    decision:
      "We started with a repeatable route so we could compare test runs and check each subsystem independently.",
    lesson:
      "A moving platform changes what the scanner sees. Accounting for the robot’s own movement was a key limitation. Mapping and more robust obstacle avoidance remained future work.",
    team: "Hitpragya Rastogi, Anshu Kumar, Uday Singh Manhas and Prachi",
    source: "Physical prototype · JUIT, May–June 2026",
  },
];
export const journey = [
  [
    "Dec 2026 – present",
    "Campus Ambassador",
    "E-Summit 2027 · IIT Roorkee",
    "I share startup events and entrepreneurship opportunities with students at JUIT.",
  ],
  [
    "Sep – Dec 2026",
    "Student Ambassador",
    "NSSC 2026 · IIT Kharagpur",
    "I helped students discover the National Students’ Space Challenge and its space technology events.",
  ],
  [
    "Jun – Nov 2026",
    "Campus Ambassador",
    "E-Cell · IIT Bombay",
    "For Team JUIT in the National Entrepreneurship Challenge (Advanced Track), I helped form the team, led introductory discussions and coordinated student outreach.",
  ],
  [
    "25 May – 6 Jun 2026",
    "Robotics Intern",
    "JUIT · ROS 2 Summer School",
    "I worked with a four-person team on robot motion, LiDAR data and embedded control, then documented our prototype tests.",
  ],
];
export const clubs = [
  ["Jul 2025", "ACM Student Chapter, JUIT", "Computing and peer learning"],
  ["Jul 2026", "ICP Crewsphere JUIT", "Internet Computer and Web3"],
  ["Jul 2026", "Enkindle Club JUIT", "Hands-on technical workshops"],
];
export const records = [
  [
    "Competition",
    "AAYAM 2026 · Final round",
    "Team NeuroForces · NIT Agartala · Apr 2026",
  ],
  ["Milestone", "100 Days Badge", "LeetCode · 2026"],
  [
    "Course completion",
    "Fundamentals of Linux",
    "Infosys Springboard · Nov 2026",
    "linux",
  ],
  [
    "Course completion",
    "Complete 2026 Python Bootcamp",
    "CodeWithHarry · Jul 2026",
    "python",
  ],
  [
    "Internship certificate",
    "ROS 2 Robotics Summer Internship",
    "JUIT · Jun 2026",
  ],
  ["Participation", "ZeroDay Heist CTF", "CyberHx · Jun 2026"],
  [
    "Participation",
    "Viksit Bharat Young Leaders Dialogue 2027 Quiz",
    "Ministry of Youth Affairs and Sports · MY Bharat · MyGov",
  ],
  [
    "Selection",
    "E-Summit 2027 & NSSC 2026",
    "Student ambassador programmes · IIT Roorkee and IIT Kharagpur",
  ],
];
export const skills = [
  [
    "Languages",
    "In use",
    "C++, Python, TypeScript, SQL",
    "robot",
    "peernest",
    "codefledge",
  ],
  [
    "CS fundamentals",
    "In use",
    "Data structures and algorithms, object-oriented programming, database management, competitive programming",
    "peernest",
    "playground",
  ],
  [
    "Development",
    "In use",
    "React, Node.js, Express, C# and WPF",
    "codefledge",
    "peernest",
    "aster",
  ],
  [
    "Databases",
    "In use",
    "PostgreSQL, Neon, Supabase",
    "peernest",
    "codefledge",
  ],
  ["Robotics", "Experience", "ROS 2, Linux, Arduino, Raspberry Pi", "robot"],
  [
    "AI & ML",
    "Learning",
    "Machine learning, local language models, speech recognition",
    "aster",
  ],
  [
    "Developer tools",
    "In use",
    "Git, GitHub, Vercel, Render",
    "peernest",
    "codefledge",
  ],
  ["Other languages", "Experience", "Java in object-oriented programming labs and JavaScript in the CS lab", "playground"],
];

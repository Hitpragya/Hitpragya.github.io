// Node positions run clockwise from the upper left. Each step connects two nodes.
export const engineering = {
  codefledge: {
    responsibilities: [
      "Collects the student’s year, languages, skills and goals for the matcher.",
      "Scores ideas against that profile and uses missing skills to break ties.",
      "Translates a chosen project, available hours and team size into a plan.",
      "Handles sign-in and stores progress for registered students in PostgreSQL.",
    ],
    feature: "Score a project",
    title: "From 2,230 entries to a first release",
    role: "I built the catalogue and the matching rules, then added Studio so a student could turn a recommendation into a plan with a realistic scope. I added a downloadable study plan for one to seven days or a full 30 sessions, a way to hide and restore suggestions, and an optional check for common files at the root of a public GitHub repository. Students can filter those suggestions by the main languages of connected public repositories without changing their skill profile. The planner keeps progress in the browser and pairs five evidence checks with project-specific interview questions.",
    tools: "React, TypeScript, Supabase Auth and PostgreSQL",
    algorithm:
      "The ranker matches required skills against a prepared profile, adds language, goal and year bonuses, then sorts by score. On a tie, the project with fewer missing skills comes first.",
    compromise:
      "Clear rules make each result explainable, but the weights cannot tell how confident a student feels using a skill.",
    future:
      "I’d ask students which milestones they finished and compare their planned hours with the time they actually spent.",
    nodes: ["Student profile", "Ranker", "Studio", "Supabase"],
    flow: [
      [
        0,
        1,
        "Find a match",
        "Compare the student’s profile with the catalogue. Group related practice briefs so they don’t crowd out different ideas.",
      ],
      [
        1,
        2,
        "Choose an idea",
        "The student picks a recommendation and sets weekly hours, team size and equipment in Studio.",
      ],
      [
        2,
        3,
        "Keep progress",
        "Signed-in students can save progress to PostgreSQL through Supabase. Guests can browse without an account.",
      ],
    ],
  },
  aster: {
    responsibilities: [
      "Supplies audio frames from the selected input device.",
      "Checks clap timing and watches for quiet frames at the end of speech.",
      "Transcribes the recorded phrase locally. A resumed phrase can invalidate an early draft.",
      "Handles supported actions, including timers and local library searches. Screen reads require a separate approval.",
    ],
    feature: "Try a voice command",
    title: "From two claps to a command",
    role: "I wired the clap detector to local transcription and Windows commands. I built three WPF views around the same session and added a permission check before the sidebar reads browser text. I tested how the detector recovers after noise stops and added more Hindi and English timer and app commands.",
    tools: "C#, WPF, Whisper CLI, Windows UI Automation and Windows data protection (DPAPI)",
    algorithm:
      "A running estimate of background noise helps distinguish a sharp peak from steady sound. The detector checks the timing of two peaks. After wake-up, quiet frames mark a possible end of speech.",
    compromise:
      "Transcribing during a pause can shorten the wait, but starting too early wastes work. Aster discards a draft when speech resumes.",
    future:
      "I’m still working on noisy rooms and mixed Hindi and English. I’d test the same phrases across microphone positions and compare missed words and false wake-ups.",
    nodes: ["Microphone", "Wake & pause", "Whisper", "C# actions"],
    flow: [
      [
        0,
        1,
        "Listen for two claps",
        "The input level and timing of sharp peaks determine when Aster starts capturing a command.",
      ],
      [
        1,
        2,
        "Wait for a pause",
        "Quiet frames trigger a transcription draft. If I keep speaking, Aster can discard it and keep listening.",
      ],
      [
        2,
        3,
        "Route the phrase",
        "The local recogniser returns text. C# normalises familiar phrases and dispatches supported actions to Windows.",
      ],
    ],
  },
  peernest: {
    responsibilities: [
      "Collects search filters and displays candidate profiles.",
      "Coordinates the database read and the ranking request.",
      "Stores student records between requests.",
      "Indexes skills by student ID and ranks the matching profiles.",
    ],
    feature: "Compare matches",
    title: "A request through four components",
    role: "I co-developed PeerNest with Mohd Saif. We connected skill search, recommendations and the request inbox to the directory. I added saved filters and shortlists on this device. Once two students accept a request, they can exchange messages and endorse each other. I added a check-in template and long polling to refresh open rooms when a message arrives. Profile pages can also show a dated enrollment check after manual review. The mark expires after 180 days. Either can block or report an account.",
    tools:
      "React, TanStack Start, Express, Node.js, C++17, Neon PostgreSQL, Vercel and Render",
    algorithm:
      "An inverted index maps a normalised skill to student IDs. A vector stores profiles and a hash map locates each record by ID. The recommendation score favours shared skills, then shared interests.",
    compromise:
      "Rebuilding the indexes for each snapshot keeps the worker consistent with the database. It also repeats work as the directory grows.",
    future:
      "I’d benchmark incremental index updates against the current rebuild and check that profile edits never leave stale recommendations.",
    nodes: ["React", "Express", "PostgreSQL", "C++ worker"],
    flow: [
      [
        0,
        1,
        "Ask for teammates",
        "React sends the search through its typed API client. Express validates the request.",
      ],
      [
        1,
        2,
        "Read the directory",
        "The API queries Neon PostgreSQL for the current records.",
      ],
      [
        2,
        1,
        "Return the records",
        "Express receives a snapshot. The database remains the persistent store.",
      ],
      [
        1,
        3,
        "Build the index",
        "The Node bridge writes a JSON line to the long-running C++17 process. It rebuilds the skill index from the snapshot.",
      ],
      [
        3,
        1,
        "Return ranked candidates",
        "The worker looks up candidate IDs, ranks the matches and returns the result to Express.",
      ],
      [
        1,
        0,
        "Display matches",
        "The API response reaches the React directory, where students can review profiles.",
      ],
    ],
  },
  robot: {
    responsibilities: [
      "Measures distances around the chassis.",
      "Runs Linux and hosts ROS 2 on the robot.",
      "Carries scan data on topics and coordinates the programmed route.",
      "Interfaces with the drive hardware and handles low-level control.",
      "Turn the wheels to move the chassis along the programmed route.",
      "Supplies the motor drive signals under Arduino control.",
    ],
    feature: "Trace the hardware",
    title: "A scan, a route and a motor command",
    role: "I programmed firmware for the motor and buzzer Arduino boards, helped integrate the hardware and tested the assembled prototype with the team. For this site I modelled a corridor and a post to show how a synthetic laser scan changes with position.",
    tools:
      "RPLIDAR A1M8, Raspberry Pi 5, Linux, ROS 2, Arduino Uno, C++, motor driver and drive motors",
    algorithm:
      "The prototype followed a programmed sequence. We tested the movement stages separately before combining them with the scan stream. The sequence did not compute a route from a map.",
    compromise:
      "A fixed sequence made repeated tests comparable. It could not adapt the route to a changed environment.",
    future:
      "I’d compare changes in the scan with wheel odometry during turns, then test mapping and obstacle avoidance on a controlled course.",
    nodes: [
      "RPLIDAR",
      "Raspberry Pi 5",
      "ROS 2",
      "Arduino",
      "Motors",
      "Motor driver",
    ],
    flow: [
      [
        0,
        1,
        "Collect scans",
        "The RPLIDAR provides two-dimensional range measurements to the Raspberry Pi.",
      ],
      [
        1,
        2,
        "Run ROS 2 on the Pi",
        "ROS 2 runs on the Pi. Topics carry the scan data for visualisation. The movement sequence is programmed separately.",
      ],
      [
        2,
        3,
        "Coordinate movement",
        "The high-level movement sequence supplies commands to the Arduino control layer. This is a logical handoff, separate from the scan stream.",
      ],
      [
        3,
        5,
        "Drive interface",
        "The motor-control Arduino handles low-level timing and interfaces with the motor driver.",
      ],
      [
        5,
        4,
        "Move the chassis",
        "The driver powers the wheel motors. The team tested motion independently before combining the subsystems.",
      ],
    ],
  },
};

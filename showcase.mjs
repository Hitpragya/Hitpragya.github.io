import { engineering } from "./engineering.mjs";

const render = (items, fn) => items.map(fn).join("");
const coordinates = [
  [22, 16],
  [78, 16],
  [78, 50],
  [22, 50],
  [78, 84],
  [22, 84],
];

function architecture(data) {
  const height = data.nodes.length === 6 ? 100 : 66;
  const routes = data.flow.map(([from, to], index) => {
    const [x, y] = coordinates[from],
      [u, v] = coordinates[to];
    // End each arrow outside the destination label.
    const end =
      1 -
      Math.max(
        x === u ? 0 : 19 / Math.abs(x - u),
        y === v ? 0 : 11 / Math.abs(y - v),
      );
    return `<path data-route="${index}" d="M${x} ${y} L${x + (u - x) * end} ${y + (v - y) * end}" marker-end="url(#tip)"/>`;
  });
  return `<div class="inspect"><small>Choose a component</small><div class="flow-map" style="--rows:${data.nodes.length / 2}" role="group" aria-label="System components">
    <svg aria-hidden="true" viewBox="0 0 100 ${height}" preserveAspectRatio="none"><defs><marker id="tip" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="3" markerHeight="3" markerUnits="userSpaceOnUse" orient="auto"><path d="M0 0 L10 5 L0 10 Z" fill="currentColor"/></marker></defs>${routes.join("")}</svg>
    ${render(data.nodes, (name, i) => `<button type="button" aria-pressed="false" style="left:${coordinates[i][0]}%;top:${(coordinates[i][1] * 100) / height}%">${name}</button>`)}
  </div><div aria-live="polite">${render(data.responsibilities,(text,i)=>`<p hidden data-component><b>${data.nodes[i]}</b> · ${text}</p>`)}</div></div>`;
}

const controls = (label, options) =>
  `<label>${label}<select>${render(options, ([value, name]) => `<option value="${value}">${name}</option>`)}</select></label>`;
function planningExample() {
  const hours = [
    [4, "4 hours"],
    [6, "6 hours"],
    [10, "10 hours"],
    [15, "15 hours"],
  ];
  return `<div class="calculator planner"><div><small>Project Studio · Time estimate</small>
  <h3>Can it fit into one week?</h3>
  <p>Try a hypothetical project with a five-day first version. Studio starts at two hours per project day and adjusts for experience and team size.</p>
  <p>This example only checks the time budget. Studio also considers equipment and breaks the plan into five stages with owners and checks.</p>
  <a class="plain" href="https://codefledge.vercel.app/studio">Open Project Studio ↗</a></div>
  <div class="inputs">${controls("Hours this week", hours)}${controls(
    "Team size",
    [1, 2, 3, 4, 5].map((n) => [n, n]),
  )}${controls("Experience", [
    [1.5, "Starting out"],
    [1, "Comfortable"],
    [0.8, "Advanced"],
  ])}<output></output></div></div>`;
}
function asterDesktop() {
  return `<div id="desktop" class="aster-desktop">
    <div><small>Windows app · Interface captures</small>
      <h2>Beside my work<span>.</span></h2><a class="plain" href="/aster/">Explore Aster and browse commands ↗</a>
      <p>When I’m writing code, I press F10 to shrink Aster to a floating bar. I can still see whether the microphone is active and reopen the full window.</p>
      <img loading="lazy" src="/assets/aster-mini.webp" alt="Aster’s floating bar in standby with microphone, sidebar, expand and quit controls">
      <h3>What can Aster see?</h3>
      <p>Ctrl + Alt + S opens the sidebar. I can approve a one-time read of a selection or up to 3,000 characters of visible browser text. I can check the text before asking a question. Images and live area sharing have separate controls.</p>
      <p>The window and sidebar each have three backgrounds. I use clear glass over a quiet desktop and solid over dense text. Ctrl + Alt + X stops pending work, mutes the mic and clears the sidebar capture.</p>
      <h3>Where did that answer come from?</h3>
      <p>I choose the files to index. Aster encrypts excerpts on my Windows account, ranks them by matching words and passes up to three to the local model. It lists filenames and text offsets so I can check the answer. A question with different wording can miss a relevant passage.</p>
      <p>From the command finder, I can also review Git changes, draft tests, make a quiz from notes or check my internship applications.</p>
    </div>
    <a href="/assets/aster-side.webp"><img loading="lazy" src="/assets/aster-side.webp" alt="Open full-size sidebar capture showing the amber waveform, sharing options and no screen shared"></a>
  </div>`;
}

export function example(id) {
  if (id === "aster")
    return `<div class="voice">
    <canvas width="500" height="320" aria-hidden="true"></canvas>
    <div><small>Browser simulation</small><h3>Follow a sample command</h3>
    <p>Choose a sample to follow its path. The optional mic drives the amber orbit locally for 15 seconds. No audio is saved, uploaded or transcribed. No desktop commands run.</p>
    ${controls("Sample command", [
      ["Open calculator", "Open the calculator"],
      ["Start a five-minute timer", "Set the timer for five minutes"],
      ["Open Spotify", "Spotify kholo"],
    ])}
    <div class="buttons"><button class="gold" id="sample">Run sample</button><button class="outline" id="mic">Use mic for orbit</button></div>
    <output id="voice-state">Choose Run sample to begin.</output><output id="mic-state"></output></div></div>`;
  if (id === "robot")
    return `<div class="scan-view" id="scan">
    <div><small>Offline tool · Synthetic example</small><h3>Inspect a LiDAR scan</h3>
    <p>Paste one LaserScan message as JSON. Use radians for angles, metres for ranges and null for missing returns. The plot skips readings outside the sensor limits and circles the nearest valid return.</p>
    <details data-patrol><summary>Replay a synthetic corridor scan</summary>
    <p>Move the sensor past a post on the left. Each step advances 10 cm. The grid rescales to the longest return. These frames come from a geometric model, not the prototype.</p>
    <button class="outline" data-load>Load 41 example scans</button>
    <label hidden data-pose>Position <span></span><input aria-label="Sensor position in tenths of a metre" type="range" min="0" max="40" value="0"></label>
    <p><a href="/patrol_scan.py" download>Download ROS 2 demo publisher ↓</a></p>
    <p>In a separate ROS 2 demo environment run <code>python patrol_scan.py</code>. In RViz select <code>demo_laser</code> and <code>/patrol_demo/scan</code>. The script publishes synthetic readings only.</p></details>
    <label for="scan-data">Scan JSON</label>
    <textarea id="scan-data" spellcheck="false" autocomplete="off" maxlength="400000" rows="7">{
  "angle_min": -1.5, "angle_increment": 0.15,
  "range_min": 0.12, "range_max": 8,
  "ranges": [2.2,2,1.9,1.8,null,2.7,2.5,2.4,2.3,2.2,2.2,2.2,2.3,0.9,0.8,1,2.8,3,3.4,9,3.8]
}</textarea>
    <div class="buttons"><button data-draw class="gold">Plot scan</button><button data-reset class="outline">Reset example</button></div>
    <output aria-live="polite"></output></div>
    <div><canvas width="480" height="480" aria-label="Top view with the sensor at the centre and forward at the top"></canvas>
    <p>Processed in this tab. This tool has no connection to the motors. A missing return does not establish free space.</p></div>
  </div><aside class="field-note"><small>Test observation</small><h3>What changed on a turn?</h3><p>Even in the same room, a turn changed the scanner’s viewpoint. Testing the drives separately gave us a way to reproduce that change before interpreting a full run.</p></aside>`;
  const count = [
    [0, "None"],
    [1, "One"],
    [2, "Two"],
    [3, "Three"],
  ];
  const code = id === "codefledge";
  return `<div class="calculator scorer">
    <div><small>Worked example</small><h3>${code ? "What moves a project up?" : "Who ranks first?"}</h3>
    <p>${code ? "Try a second-year student with one goal and a medium project. Year fit adds six points. Each counted skill adds four, a language match adds six and the single matching goal adds eight." : "Compare one candidate with a peer who shares two skills and one interest (21 points). A shared skill adds ten and an interest adds one."}</p>
    <p>${code ? "Up to two languages can count as required skills. The separate language bonus applies once." : "A tie is resolved alphabetically by name, then by student ID."}</p></div>
    <div class="inputs">${
      code
        ? controls("Counted skills", count) +
          controls("Language match", [
            [6, "Yes"],
            [0, "No"],
          ]) +
          controls("Goal match", [
            [8, "Yes"],
            [0, "No"],
          ])
        : controls("Shared skills", count) + controls("Shared interests", count)
    }
    <output></output></div></div>`;
}
export function showcase(w, index, next, github, icons) {
  const data = engineering[w.id];
  return `<section class="case" data-case="${w.id}"><div class="row"><a href="/projects/">← All projects</a><small>0${index + 1} / ${w.area}</small></div>
  <h1>${w.title}<span>.</span></h1><p class="lead">${w.summary}</p><small>${w.tag}</small>
  <div class="buttons"><a class="gold" href="#architecture">${data.feature} ↓</a>${w.url ? `<a href="${w.url}">Live demo ↗</a>` : ""}${w.repo ? `<a href="${github}/${w.repo}">GitHub ↗</a>` : w.source}
  <a download="${w.id}-notes.txt" href="/projects/${w.id}/notes.txt">Download project notes ↓</a>
  ${w.id === "codefledge" ? `<a href="${github}/BuildWise-AI">Original BuildWise repository ↗</a>` : ""}</div>
  <div id="gallery" class="gallery" role="region" aria-label="Project gallery" tabindex="0">
  ${render(w.images, ([id, t], j) => `<figure ${j ? "hidden" : ""}><a href="/assets/${id}.webp" aria-label="Enlarge — ${t}"><img src="/assets/${id}.webp" alt="${t}"></a><figcaption>${t}</figcaption></figure>`)}
  <div class="gallery-tools"><button class="outline" data-next>Next image →</button><button class="outline" data-prev aria-label="Previous image">←</button><output></output><button data-zoom>Enlarge ↗</button><a class="plain" href="#gallery" data-image-link>Permalink</a></div></div>
  ${w.walkthrough ? `<details class="walkthrough" id="demo">
    <summary><img width="104" height="65" loading="lazy" alt="" class="clip-preview" src="/assets/${w.walkthrough.poster}">Watch the demo · ${w.walkthrough.title}</summary>
    <video controls playsinline preload="none" hidden aria-label="${w.walkthrough.title}" aria-describedby="recording-description"></video>
    <p id="recording-description">Silent screen recording · ${w.walkthrough.description}</p>
    <a class="plain" href="/assets/${w.walkthrough.file}">Open recording ↗</a>
  </details>` : `<aside id="demo" class="demo-note" aria-label="Project demonstration">
    <div><small>Video · Not yet published</small><p>${w.demoTopic}</p></div>
    <a class="plain" href="#architecture">${w.id === "aster" ? "Try the simulation" : "Trace the system"} ↓</a>
  </aside>`}
  <dialog id="zoom" aria-label="Full project image"><div class="zoom-tools"><button class="outline">Close ×</button><button data-back>← Previous</button><button data-forward>Next →</button></div><img alt=""><p aria-live="polite"></p></dialog>
  <h2 class="sr-heading">Project overview</h2><div class="pair"><div><h3>Problem</h3><p>${w.problem}</p></div><div><h3>Solution</h3><p>${w.solution}</p></div></div>
  <div class="role"><div><small>${w.id === "peernest" ? "Shared implementation" : "My contribution"}</small><p>${data.role}</p>${w.team ? `<p>Team · ${w.team}</p>` : ""}</div><div><small>Implementation</small><p>${data.tools}</p><p>${data.algorithm}</p></div></div>
  ${w.id === "aster" ? asterDesktop() : ""}
  ${w.id === "peernest" ? `<aside class="field-note"><small>Local C++ benchmark · 18 Dec 2026</small><h3>Returning ten matches</h3><p>I compared the original full sort with partial sorting and copying only the returned profiles. The measurements use synthetic profiles.</p>
  <label>Synthetic matches <select id="benchmark">
    <option value="1.3299,0.506">1,000</option>
    <option value="25.1463,5.8428">10,000</option>
    <option selected value="180.07,63.9948">50,000</option>
  </select></label>
  <p><output for="benchmark" id="median">Median lookup · Full sort 180.07 ms · Partial sort 63.99 ms</output></p><p>I timed 11 runs after two warm-ups per version using C++17 and GCC -O2 on my laptop. These figures exclude loading the student store, the database and network requests.</p><a class="plain" href="https://github.com/Hitpragya/PeerNest/blob/b4ba0dcc89a77370995a04f4ee64d8e14e0c58ec/engine/tests/benchmark.cpp">Inspect the benchmark ↗</a></aside>` : ""}
  <div id="architecture"><small>Interactive architecture</small><h2>${data.title}</h2>
  ${w.id === "codefledge" ? '<div class="catalogue"><div><b>143</b>Original projects</div><div><b>7</b>Test bench projects</div><div><b>2,080</b>Practice briefs</div></div>' : ""}
  ${w.id === "aster" ? example(w.id) : ""}
  <div class="pipeline">${architecture(data)}
  <div class="flow-controls"><div class="row"><small>Trace the flow</small><button id="run-flow">Play steps ▷</button></div>
  ${render(data.flow, ([a, b, label, detail], i) => `<button data-step="${i}" data-from="${a}" data-to="${b}" aria-pressed="${!i}"><span>0${i + 1}</span> ${label}</button><div class="step-copy" ${i ? "hidden" : ""}><small>${data.nodes[a]} → ${data.nodes[b]}</small>${detail}</div>`)}
  </div></div>
  ${w.id !== "aster" ? example(w.id) : ""}
  ${w.id === "codefledge" ? planningExample() : ""}
  <a class="plain" href="/notebook/#note-${w.id}">Read my engineering note ↗</a><h3>Implementation notes</h3><div class="diagram" role="group" aria-label="Architecture stages">${render(w.architecture, ([n, t], j) => `<details name="architecture" ${j === 0 ? "open" : ""}><summary><svg viewBox="0 0 72 48" aria-hidden="true">${icons[j]}</svg>0${j + 1} / ${n}</summary><p>${t}</p></details>`)}</div></div>
  <div class="pair"><div><h3>Engineering decision</h3><p>${w.decision}</p><p><strong>Limitation</strong> · ${data.compromise}</p></div><div><h3>What I learned</h3><p>${w.lesson}</p></div></div>
  <div class="next-work"><small>What I’d improve next</small><p class="lead">${data.future}</p></div>
  <a href="/projects/${next.id}/" class="gold">Next project · ${next.title} →</a></section>
  <script type="module" src="/showcase.js"></script>`;
}

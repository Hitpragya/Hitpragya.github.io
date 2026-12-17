import { lessons, run } from "../lab.js";
import { parseGraph } from "./graphs.js";
import { render } from "./render.js";

const $ = (id) => document.getElementById(id);
const topics = [...document.querySelectorAll("[data-group]")];
let lesson,
  states,
  index = 0,
  timer = null,
  selected = null;
function codeLine(line, i) {
  const span = document.createElement("span");
  span.dataset.line = i + 1;
  const tokens = line.split(
    /(\b(?:int|auto|void|bool|long|return|if|else|for|while|break|continue|true|false|vector|function|deque|queue|list)\b|\b\d+\b)/g,
  );
  for (const [j, token] of tokens.entries()) {
    if (j % 2 === 0) span.append(token);
    else {
      const keyword = document.createElement("b");
      keyword.textContent = token;
      span.append(keyword);
    }
  }
  return span;
}
const hints = {
  Sorting: [
    "Array",
    "1–14 integers from 0 to 99, separated by spaces or commas.",
  ],
  Searching: [
    "Array ; target",
    "Enter up to 14 values (0–99), a semicolon, then an integer target.",
  ],
  Trees: [
    "Insertion order",
    "Enter up to 12 keys from 0 to 99. Duplicate keys are skipped.",
  ],
  Graphs: [
    "Vertices and edges",
    "AB3 connects A and B with weight 3. AB defaults to 1. A single letter adds an isolated vertex. Use A–H.",
  ],
  "Data structures": [
    "Operations",
    "Use up to 16 tokens. A number from 0 to 99 adds an item. A standalone minus sign removes one.",
  ],
  list: [
    "List operations",
    "8 appends, ?8 finds and -8 removes the first match. Up to 16 operations on values 0–99.",
  ],
  hash: [
    "Key operations",
    "8 inserts, ?8 finds and -8 removes a key. Up to 16 operations on keys 0–99.",
  ],
  factorial: ["Argument n", "Enter an integer from 0 to 12."],
  queens: [
    "Board size",
    "Enter a board size from 1 to 6. Find the first solution, or show why none exists.",
  ],
  fibonacci: ["Index n", "Enter an integer from 0 to 20."],
};
function pause() {
  clearInterval(timer);
  timer = null;
  $("play").textContent = "Play";
}
function paint() {
  const s = states[index],
    last = states.length - 1;
  if (index === last) pause();
  $("play").disabled = last === 0;
  $("seek").max = last;
  $("seek").value = index;
  $("position").textContent = "Step " + (index + 1) + " / " + states.length;
  $("back").disabled = index === 0;
  $("step").disabled = index === last;
  $("explain").textContent = s.text;
  $("operations").textContent = s.counts.operations;
  $("comparisons").textContent = s.counts.compare;
  const labels = {
    compare: "comparisons",
    write: "writes",
    swap: "swaps",
    visit: "visits",
    rotate: "rotations",
    undo: "undo events",
    add: "additions",
    multiply: "multiplications",
  };
  $("breakdown").textContent = Object.entries(s.counts)
    .filter(([key]) => labels[key])
    .map(([key, count]) => count + " " + labels[key])
    .join("  ·  ");
  $("line").textContent = "Line " + s.line;
  const code = $("code");
  code.querySelector(".now")?.classList.remove("now");
  const active = code.children[s.line - 1];
  active.classList.add("now");
  const y = active.offsetTop - code.scrollTop;
  if (y < 0 || y + active.offsetHeight > code.clientHeight)
    code.scrollTop = active.offsetTop - code.clientHeight / 2;
  render($("viz"), $("trail"), lesson.id, s, $("editor").open, selected);
  const panel = $("viz");
  const focus = panel.querySelector("g.lit, .tile.lit");
  if (focus) {
    const bounds = panel.getBoundingClientRect(),
      rect = focus.getBoundingClientRect();
    if (rect.left < bounds.left || rect.right > bounds.right)
      panel.scrollLeft +=
        rect.left + rect.width / 2 - bounds.left - bounds.width / 2;
    if (rect.top < bounds.top || rect.bottom > bounds.bottom)
      panel.scrollTop +=
        rect.top + rect.height / 2 - bounds.top - bounds.height / 2;
  }
}
function go(i) {
  pause();
  index = Math.min(states.length - 1, Math.max(0, i));
  paint();
}
function play() {
  pause();
  if (index === states.length - 1) go(0);
  if (states.length === 1) return;
  $("play").textContent = "Pause";
  timer = setInterval(
    () => {
      index++;
      paint();
    },
    820 / Number($("speed").value),
  );
}
$("play").onclick = () => (timer ? pause() : play());
document.addEventListener("visibilitychange", () => {
  if(document.hidden) pause();
});
$("reset").onclick = () => go(0);
$("back").onclick = () => go(index - 1);
$("step").onclick = () => go(index + 1);
$("speed").onchange = () => {
  if (timer) play();
};
$("seek").oninput = (e) => go(Number(e.target.value));
document.addEventListener("visibilitychange", () => {
  if (document.hidden) pause();
});
window.addEventListener("pagehide", pause);

function choices(el, values, preferred) {
  el.replaceChildren(...values.map((x) => new Option(x, x)));
  if (values.includes(preferred)) el.value = preferred;
}
// Compare complete traces using the same raw input, independent of playback.
function compareRuns(raw) {
  const box = $("compare");
  box.hidden = !["Sorting", "Searching"].includes(lesson.group);
  if (box.hidden) return;
  $("comparisonNote").textContent =
    lesson.group === "Sorting"
      ? "Full runs, counting value comparisons, swaps of different indices and individual writes. Merge sort writes to both the buffer and array. A swap is a separate event. These counts are not timings."
      : "Full runs, counting target comparisons. Binary search uses a sorted copy. The cost of preparing it is excluded.";
  $("results").replaceChildren();
  for (const other of Object.values(lessons)) {
    if (other.group !== lesson.group) continue;
    const { counts } = run(other.id, raw).at(-1);
    const row = $("results").insertRow();
    if (other.id === lesson.id) row.className = "current";
    for (const value of [
      other.title,
      counts.compare,
      counts.swap ?? 0,
      counts.write ?? 0,
    ])
      row.insertCell().textContent = value;
  }
}
function apply(start = $("start").value) {
  pause();
  try {
    const raw = $("values").value;
    if (lesson.group === "Graphs") {
      const { nodes, edges } = parseGraph(raw);
      if (!nodes.includes(start)) start = nodes[0];
      for (const id of ["from", "to", "start"]) {
        const el = $(id);
        choices(
          el,
          nodes,
          id === "start" ? start : el.value || nodes[id === "to" ? 1 : 0],
        );
      }
      $("start").disabled = lesson.id === "kruskal";
      $("addNode").disabled = nodes.length === 8;
      $("editStatus").textContent =
        nodes.length + " vertices · " + edges.length + " edges";
    }
    states = run(lesson.id, raw, start);
    compareRuns(raw);
    selected = null;
    $("error").textContent = "";
    $("values").removeAttribute("aria-invalid");
    go(0);
    return true;
  } catch (e) {
    $("error").textContent =
      e.message + " The last valid trace is still shown.";
    $("values").setAttribute("aria-invalid", "true");
    return false;
  }
}
let savedGraph = null,
  urlTimer;
function saveLesson(id) {
  // WebKit limits rapid history writes during keyboard navigation.
  clearTimeout(urlTimer);
  urlTimer = setTimeout(() => {
    const url = new URL(location.href);
    if (url.searchParams.get("lesson") === id) return;
    url.searchParams.set("lesson", id);
    history.replaceState(null, "", url);
  }, 220);
}
function select(id, reset = false) {
  if (lesson?.group === "Graphs" && !reset && states) {
    const { nodes, edges } = states[0];
    savedGraph = {
      raw: [...nodes, ...edges.map((e) => e.join(""))].join(" "),
      start: $("start").value,
    };
  }
  if (reset && lessons[id].group === "Graphs") savedGraph = null;
  lesson = lessons[id];
  $("lesson").value = id;
  for (const btn of topics)
    btn.setAttribute(
      "aria-pressed",
      String(btn.dataset.group === lesson.group),
    );
  const [label, hint] = hints[id] || hints[lesson.group];
  $("help").textContent = label;
  $("hint").textContent = hint;
  $("editor").hidden = lesson.group !== "Graphs";
  $("lessonName").textContent = lesson.title;
  const graph = lesson.group === "Graphs" ? savedGraph : null;
  $("values").value = graph?.raw ?? lesson.sample;
  $("timeBound").textContent = lesson.time;
  $("spaceBound").textContent = lesson.space;
  $("why").textContent = lesson.why;
  $("context").textContent = {
    Sorting:
      "a is the array, n its length. Highlighted lines follow the values above.",
    Searching: "a contains n values. Return the index or −1 when absent.",
    Graphs:
      "adj holds alphabetically ordered neighbours. V and E are vertex and edge counts. INF denotes infinity. Sets, flags and totals start empty or zero.",
    Trees:
      "Node links begin null. Rotation helpers update subtree roots and cached heights. The initial root is null.",
    "Data structures": ["hash", "list"].includes(id)
      ? "Each op holds a kind (+, − or ?) and an integer x."
      : "The operations array uses −1 for removal.",
    Techniques:
      id === "queens"
        ? "Start with solve(0). All column and diagonal flags are clear. path holds zero-based columns."
        : "n is the custom input.",
  }[lesson.group];
  $("code").replaceChildren(...lesson.code.map(codeLine));
  $("code").scrollTo(0, 0);
  $("viz").scrollTo(0, 0);
  apply(graph?.start ?? "A");
  saveLesson(id);
}
$("lesson").onchange = (e) => select(e.target.value);
for (const button of topics)
  button.onclick = () =>
    select(
      Object.values(lessons).find((x) => x.group === button.dataset.group).id,
    );
$("example").onclick = () => select(lesson.id, true);
$("custom").onsubmit = (e) => {
  e.preventDefault();
  apply();
};
$("values").oninput = () => {
  pause();
  $("error").textContent = "Input changed. Apply to update the trace.";
};
$("start").onchange = () => apply();
$("editor").ontoggle = () => {
  selected = null;
  if (states) paint();
};

function edit(action) {
  if (!apply()) return;
  const { nodes, edges } = parseGraph($("values").value);
  const a = $("from").value,
    b = $("to").value,
    w = Number($("weight").value);
  const fail = (text) => ($("editStatus").textContent = text);
  if (action === "addNode") {
    const v = [..."ABCDEFGH"].find((v) => !nodes.includes(v));
    if (!v) return fail("Maximum eight vertices.");
    nodes.push(v);
    $("to").append(new Option(v, v));
    $("to").value = v;
  } else if (action === "removeNode") {
    if (nodes.length === 1) return fail("Keep at least one vertex.");
    nodes.splice(nodes.indexOf(a), 1);
    for (let i = edges.length - 1; i >= 0; i--)
      if (edges[i][0] === a || edges[i][1] === a) edges.splice(i, 1);
  } else {
    if (a === b) return fail("Choose two different vertices.");
    const idx = edges.findIndex(
      ([u, v]) => (u === a && v === b) || (u === b && v === a),
    );
    if (action === "removeEdge") {
      if (idx < 0) return fail("No edge between these vertices.");
      edges.splice(idx, 1);
    } else {
      if (!Number.isInteger(w) || w < 1 || w > 99)
        return fail("Use an integer weight from 1 to 99.");
      if (idx < 0) edges.push([a, b, w]);
      else edges[idx][2] = w;
    }
  }
  $("values").value = [...nodes, ...edges.map((e) => e.join(""))].join(" ");
  apply();
}
for (const id of ["addNode", "connect", "removeNode", "removeEdge"])
  $(id).onclick = () => edit(id);
$("clearGraph").onclick = () => {
  $("values").value = "A";
  apply("A");
};
function chooseVertex(event) {
  const v = event.target.closest("[data-vertex]")?.dataset.vertex;
  if (!v) return;
  pause();
  if (!selected) {
    selected = v;
    $("from").value = v;
    $("editStatus").textContent = "From " + v + ". Pick the other endpoint.";
  } else {
    $("to").value = v;
    const edge = states[0].edges.find(
      ([a, b]) => (a === selected && b === v) || (a === v && b === selected),
    );
    if (edge) $("weight").value = edge[2];
    $("editStatus").textContent =
      selected + " → " + v + ". Set the weight and choose Connect.";
    selected = null;
  }
  paint();
  if (event.type === "keydown")
    $("viz")
      .querySelector('[data-vertex="' + v + '"]')
      .focus();
}
function loadWeight() {
  const a = $("from").value,
    b = $("to").value;
  const edge = states[0].edges.find(
    ([x, y]) => (x === a && y === b) || (x === b && y === a),
  );
  if (edge) $("weight").value = edge[2];
  selected = null;
  paint();
}
$("from").onchange = $("to").onchange = loadWeight;
$("viz").onclick = chooseVertex;
$("viz").onkeydown = (e) => {
  if (["Enter", " "].includes(e.key) && e.target.closest("[data-vertex]")) {
    e.preventDefault();
    chooseVertex(e);
  }
};
const requested = new URL(location.href).searchParams.get("lesson");
select(Object.hasOwn(lessons, requested) ? requested : "insertion");

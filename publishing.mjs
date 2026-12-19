// Build-time formatting only. Article content is text, never evaluated.
export const categories = ["DSA", "AI/ML", "Software engineering", "Robotics", "Project development"];
const examples = {
  codefledge: {category: "Project development"},
  aster: {category: "AI/ML", steps: ["Microphone", "Local transcription", "Command handling"]},
  peernest: {category: "Software engineering", formula: "{2, 5, 8} ∩ {5, 7} = {5}"},
  robot: {category: "Robotics"},
  corridor: {
    category: "Robotics",
    formula: "0.60 m − 0.25 m = 0.35 m",
    steps: ["Cast ray", "Compare intersections", "Keep nearest return"],
  },
  dijkstra: {
    category: "DSA",
    formula: "d(B) = min(8, 2 + 3) = 5",
    steps: ["A · start", "C · cost 2", "B · cost 5"],
    code: "if (dist[u] + weight < dist[v]) {\n    dist[v] = dist[u] + weight;\n    pq.push({dist[v], v});\n}",
  },
  binary: {
    category: "DSA",
    formula: "mid = left + ⌊(right − left) / 2⌋",
    code: "while (left <= right) {\n    int mid = left + (right - left) / 2;\n    if (a[mid] == key) return mid;\n    if (a[mid] < key) left = mid + 1;\n    else right = mid - 1;\n}\nreturn -1;",
  },
};
const escape = text => text.replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;");
export function highlight(code) {
  return escape(code).replace(/\b(if|int|while|else|return|for|bool|auto|const|void|double|\d+)\b/g, "<b>$1</b>");
}
export const tools = `<form id="note-tools">
  <label>Search notes<input type="search" placeholder="Topic, project or phrase" autocomplete="off"></label>
  <label>Category<select><option value="">All categories</option>${categories.map(c=>`<option>${c}</option>`).join("")}</select></label>
  <button type="reset" class="outline">Clear</button>
  <output aria-live="polite"></output>
</form>`;
export function article(note, index) {
  const n = {...examples[note.id], ...note};
  if (!categories.includes(n.category) || !/^[a-z0-9-]+$/.test(n.id) ||
      !/^(?:\/(?!\/)|https:\/\/)/.test(n.url)) throw Error("Invalid note " + n.id);
  const words = [n.example,n.idea,n.limit,n.code,n.formula].join(" ").trim().split(/\s+/).length;
  return `<details id="note-${n.id}" data-category="${n.category}" ${index===0?"open":""}>
    <summary><small>${escape(n.topic)}<br>${n.category} · ${Math.ceil(words/200)} min read</small><strong>${escape(n.question)}</strong></summary>
    <div><p>${escape(n.example)}</p><p>${escape(n.idea)}</p>
    ${n.steps ? `<ol class="note-flow" aria-label="Sequence">${n.steps.map(step=>`<li>${escape(step)}</li>`).join("")}</ol>` : ""}
    ${n.formula ? `<p class="equation" role="math">${escape(n.formula)}</p>` : ""}
    ${n.code ? `<small>C++ · excerpt</small><pre><code>${highlight(n.code)}</code></pre>` : ""}
    <small>Where it gets tricky</small><p>${escape(n.limit)}</p>
    <a class="plain" href="${escape(n.url)}">${escape(n.action)} →</a></div></details>`;
}

import { lessons } from "../lab.js";

const groups = [...new Set(Object.values(lessons).map((x) => x.group))];
const choices = groups
  .map(
    (group) =>
      `<optgroup label="${group}">${Object.values(lessons)
        .filter((x) => x.group === group)
        .map((x) => `<option value="${x.id}">${x.title}</option>`)
        .join("")}</optgroup>`,
  )
  .join("");

export const labPage = `<link rel="stylesheet" href="/lab/lab.css">
<section id="lab">
<div class="lab-heading"><h1>Computer Science <em>Lab.</em></h1><small>${Object.keys(lessons).length} demonstrations &nbsp; / &nbsp; C++</small></div>
<div class="topics" aria-label="Topics" role="group">${groups.map((group) => `<button data-group="${group}">${group}</button>`).join("")}</div>
<div class="setup">
<label>Demonstration<select id="lesson">${choices}</select></label>
<form id="custom"><label><span id="help"></span><input id="values" required maxlength="180" autocomplete="off" spellcheck="false" aria-describedby="hint error"></label>
<button class="outline">Apply</button></form>
<button id="example" title="Restore sample input">Example ↺</button></div>
<p id="hint"></p><p id="error" role="alert"></p>
<details id="editor" hidden><summary>Graph editor</summary>
<p>Add a vertex, then pick two nodes on the graph or use the lists. Set the weight and choose Connect. Edits restart the trace.</p>
<div class="graph-tools">
<button id="addNode">+ Vertex</button><label>From<select id="from"></select></label><label>To<select id="to"></select></label>
<label>Weight<input id="weight" type="number" min="1" max="99" value="1"></label>
<button id="connect">Connect / update</button><button id="removeEdge">Remove edge</button>
<button id="removeNode">Remove From vertex</button><label>Start<select id="start"></select></label><button id="clearGraph">Reset to A</button>
</div><output id="editStatus"></output></details>
<div class="bench">
<div class="stage">
<div class="lab-row"><h2 id="lessonName"></h2><small id="position"></small></div>
<div id="viz"></div>
<div id="trail"></div>
<p id="explain" aria-live="polite"></p>
<input type="range" id="seek" aria-label="Execution step" min="0" step="1" value="0">
<div class="controls">
<button id="reset">Restart</button><button id="back" aria-label="Back one step">← Back</button><button id="play" class="gold">Play</button><button id="step">Step →</button>
<label>Speed<select id="speed"><option value=".25">0.25×</option><option value=".5">0.5×</option><option selected value="1">1×</option><option value="1.5">1.5×</option><option value="2">2×</option><option value="4">4×</option></select></label></div>
</div>
<aside class="listing"><div class="lab-row"><small>C++ &nbsp; / &nbsp; Algorithm excerpt</small><span id="line"></span></div>
<pre id="code" tabindex="0" aria-label="C++ code"></pre><p id="context"></p></aside>
</div>
<div class="readout"><div><small>Operations</small><strong id="operations"></strong></div><div><small>Comparisons</small><strong id="comparisons"></strong></div><div><small>Time</small><strong id="timeBound"></strong></div><div><small>Space</small><strong id="spaceBound"></strong></div></div>
<p id="breakdown"></p>
<details id="compare" hidden><summary>Compare algorithms on this input</summary>
<p id="comparisonNote"></p>
<div class="table-wrap"><table><thead><tr><th>Algorithm</th><th>Comparisons</th><th>Swaps</th><th>Writes</th></tr></thead><tbody id="results"></tbody></table></div></details>
<h3>Why these bounds?</h3><p id="why"></p>
<details><summary>Reading the trace</summary>
<p>The gold highlight follows the current operation. Step through significant statements, including comparison outcomes and changes to state. A line may run several times. Setup and loop bookkeeping are condensed.</p>
<p>Operations count the highlighted comparison, swap, write, visit, rotation, arithmetic and undo events listed above. A swap counts once. Comparisons include the illustrated key and decision tests, including graph membership and queen safety tests. Internal library work, loop conditions and unshown checks are excluded. These counts describe the trace, not CPU instructions or timing.</p>
<p>Complexities refer to the algorithm, excluding rendering and stored playback snapshots. Bounds are worst-case unless marked otherwise. Graphs are undirected, with V vertices and E edges. Traversals assume adjacency lists in alphabetical order. Code excerpts use standard C++ library names and omit surrounding declarations.</p></details>
</section><script type="module" src="/lab/ui.js"></script>`;

import { arrays, arrayTrace } from "./lab/arrays.js";
import { structures, structureTrace } from "./lab/structures.js";
import { trees, treeTrace } from "./lab/trees.js";
import { graphs, graphTrace } from "./lab/graphs.js";
import { techniques, techniqueTrace } from "./lab/techniques.js";

// Keep the original playground's numeric API as well as stable, shareable names.
const legacy = ["insertion", "binary", "bfs", "dfs", "dijkstra"];
export const lessons = {};
for (const [group, entries, trace] of [
  ["Sorting", arrays, arrayTrace],
  ["Data structures", structures, structureTrace],
  ["Trees", trees, treeTrace],
  ["Graphs", graphs, graphTrace],
  ["Techniques", techniques, techniqueTrace],
]) {
  for (const [id, [title, sample, time, space, why, source]] of Object.entries(
    entries,
  )) {
    const category = ["binary", "linear"].includes(id) ? "Searching" : group;
    lessons[id] = {
      id,
      group: category,
      title,
      sample,
      time,
      space,
      why,
      code: source.split("\n"),
      trace,
    };
  }
}

export function run(mode, raw, start = "A") {
  const id = typeof mode === "number" ? legacy[mode] : mode;
  if (!Object.hasOwn(lessons, id)) throw Error("Unknown lesson.");
  if (typeof raw !== "string" || raw.length > 180)
    throw Error("Input must be at most 180 characters.");
  const states = [],
    counts = { compare: 0, operations: 0 };
  function emit(line, text, state, metric) {
    if (!lessons[id].code[line - 1]) throw Error("Missing code line in " + id);
    if (metric) {
      counts.operations++;
      counts[metric] = (counts[metric] || 0) + 1;
    }
    states.push(structuredClone({ ...state, line, text, counts }));
  }
  lessons[id].trace(id, raw, emit, start);
  return states;
}

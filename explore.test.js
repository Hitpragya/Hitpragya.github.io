import test from "node:test";
import assert from "node:assert/strict";
import { engineering } from "./engineering.mjs";
import { skills, work } from "./content.mjs";
import { lessons } from "./lab.js";
import { aliases, paths, palette } from "./explore.mjs";
import { notes, log } from "./notebook.mjs";

test("Each architecture component connects to a trace and has a description", () => {
  for (const { id } of work) {
    const { nodes, responsibilities, flow } = engineering[id];
    assert.equal(nodes.length, responsibilities.length);
    nodes.forEach((name, i) => {
      assert(responsibilities[i].length > 20, name);
      assert(
        flow.some(([a, b]) => a === i || b === i),
        name,
      );
    });
    assert(notes.some((n) => n.id === id));
    assert(log.some(([, key]) => key === id));
  }
});
test("Skill shortcuts have evidence and keep punctuation in names", () => {
  const commands = palette({});
  for (const [group, name, ids, text, url] of paths) {
    assert(skills[group] && text && (ids || url));
    assert(commands.includes("?skill=" + encodeURIComponent(name) + "#skills"));
    if (ids)
      for (const id of ids.split(" ")) assert(id === "playground" || work.some((w) => w.id === id));
  }
});
test("Terminal routes stay local and notebook exercises resolve", () => {
  for (const route of Object.values(aliases))
    assert.match(route, /^(?:#|\/(?!\/))[a-z0-9/-]+(?:#[a-z-]+)?$/);
  for (const { url } of notes) {
    const lesson = new URL(url, "https://hitpragya.github.io").searchParams.get(
      "lesson",
    );
    if (lesson) assert(Object.hasOwn(lessons, lesson));
  }
});

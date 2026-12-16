import { readFileSync, existsSync } from "node:fs";
import { strict as assert } from "node:assert";
import { profile, work } from "./content.mjs";

import { lessons } from "./lab.js";
const root = new URL("https://hitpragya.github.io/");
const read = (path) => readFileSync("dist" + path, "utf8");
const pages = new Map();
for (const [, address] of read("/sitemap.xml").matchAll(/<loc>(.*?)<\/loc>/g)) {
  const { pathname } = new URL(address);
  const html = read(pathname + "index.html");
  assert(html.includes('rel="canonical" href="' + address + '"'), address);
  assert.equal(html.match(/<h1[ >]/g)?.length, 1, address);
  pages.set(pathname, html);
}

for (const [path, html] of pages) {
  for (const [, ref] of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
    const url = new URL(ref, new URL(path, root));
    if (url.origin !== root.origin) continue;
    const target = pages.get(url.pathname);
    const message = path + " links to " + ref;
    if (url.pathname.endsWith("/")) assert(target, message);
    else assert(existsSync("dist" + url.pathname), message);
    if (url.hash)
      assert(target?.includes('id="' + url.hash.slice(1) + '"'), message);
  }
}
assert.deepEqual(
  work.map((project) => project.id),
  ["codefledge", "aster", "peernest", "robot"],
);
for (const project of work) {
  assert(project.images.length >= 2, project.id);
  const html = pages.get("/projects/" + project.id + "/");
  assert(html.includes('id="architecture"'));
  for (const [image] of project.images)
    assert(html.includes("/assets/" + image + ".webp"));
  assert.equal(
    (html.match(/data-route=/g) || []).length,
    (html.match(/data-step=/g) || []).length,
  );
  assert.equal(project.architecture.length, 3, project.id);
  assert(pages.has("/projects/" + project.id + "/"));
}
assert.equal(
  Object.values(profile.difficulty).reduce((a, b) => a + b, 0),
  profile.solved,
);
console.log(
  "Checked internal links, project records and metadata across",
  pages.size,
  "pages.",
);

const lab = pages.get("/playground/");
for (const id of Object.keys(lessons))
  assert(lab.includes(`value="${id}"`), id);
for (const path of ["/lab.js", "/lab/ui.js"]) {
  for (const [, ref] of read(path).matchAll(/from ["'](\.[^"']+)["']/g)) {
    assert(
      existsSync("dist" + new URL(ref, new URL(path, root)).pathname),
      ref,
    );
  }
}

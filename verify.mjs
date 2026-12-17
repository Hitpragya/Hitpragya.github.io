import { readFileSync, existsSync } from "node:fs";
import { strict as assert } from "node:assert";
import { profile, work } from "./content.mjs";

import { lessons } from "./lab.js";
const root = new URL("https://hitpragya.github.io/");
const read = (path) => readFileSync("dist" + path, "utf8");
const pages = new Map();
const descriptions = new Set();
for (const [, address] of read("/sitemap.xml").matchAll(/<loc>(.*?)<\/loc>/g)) {
  const { pathname } = new URL(address);
  const html = read(pathname + "index.html");
  assert(html.includes('rel="canonical" href="' + address + '"'), address);
  assert.equal(html.match(/<h1[ >]/g)?.length, 1, address);
  for (const [anchor] of html.matchAll(/<a\s[^>]*>/g)) {
    assert(/\shref="[^"]+"/.test(anchor), "Missing link destination on " + pathname);
  }
  const description = html.match(/<meta name="description" content="([^"]+)"/)?.[1];
  assert(description && !descriptions.has(description), "Missing or duplicate description on "+pathname);
  descriptions.add(description);
  assert(html.includes('property="og:url" content="'+address+'"'));
  assert(html.includes('property="og:image" content="'+root+'assets/share-campus.jpg"'));
  assert(html.includes('name="twitter:card" content="summary_large_image"'));
  assert(!/\son\w+="/i.test(html), "Unexpected inline event on "+pathname);
  for(const [,set] of html.matchAll(/srcset="([^"]+)"/g)){
    for(const option of set.split(",")){
      const src=option.trim().split(" ")[0];
      assert(existsSync("dist"+src),src);
    }
  }
  for(const [tag] of html.matchAll(/<img [^>]*src="[^"]+"[^>]*>/g)){
    assert(tag.includes('alt="') && tag.includes('width="') && tag.includes('height="'),tag);
  }
  pages.set(pathname, html);
}

const schema=JSON.parse(pages.get("/").match(/<script type="application\/ld\+json">([^<]+)/)[1]);
assert.equal(schema.mainEntity.name,profile.name);
assert.deepEqual(schema.mainEntity.sameAs,Object.values(profile.links));
assert(existsSync("dist/assets/share-campus.jpg"));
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
  assert(html.includes('id="demo"'));
  if (project.walkthrough) {
    const { file, title, description, poster } = project.walkthrough;
    assert(/^[a-z0-9-]+\.(webp|jpg)$/.test(poster) && existsSync("dist/assets/" + poster), "Missing demo poster");
    assert(html.includes("controls playsinline") && !html.includes("autoplay"));
    assert(title && description && /^[a-z0-9-]+\.(mp4|webm)$/.test(file));
    assert(existsSync("dist/assets/" + file), "Missing demo for " + project.id);
  }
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

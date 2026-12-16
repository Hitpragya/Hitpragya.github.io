import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { chapters, story } from "./journey.mjs";
import { journey, profile, work } from "./content.mjs";
const items = chapters.flatMap(([, , entries]) => entries);
test("Roles retain the résumé periods, descriptions and current status", () => {
  for (const [date, role, place, text] of journey) {
    const item = items.find((i) => i.subtitle === role + " · " + place);
    assert.equal(item.date, date);
    assert.equal(item.story, text);
    assert.equal(
      item.status,
      date.includes("present") ? "Ongoing" : "Completed",
    );
  }
  assert(story().includes(profile.course));
});
test("Timeline disclosures and supporting images exist without JavaScript", () => {
  const html = story();
  assert.equal(html.match(/<details /g).length, items.length);
  assert.equal(html.match(/id="codefledge-story"/g).length, 1);
  for (const { photo, links, status } of items) {
    assert(status);
    if (photo) assert(existsSync("assets/" + photo[0] + ".webp"));
    for (const [url] of links) assert(/^(https:\/\/|\/|#)/.test(url));
  }
  for (const { id } of work)
    assert(html.includes('href="/projects/' + id + '/"'));
});

import test from "node:test";
import assert from "node:assert/strict";
import { career } from "./career.mjs";
import { profile, journey, work, clubs, records } from "./content.mjs";

for (const full of [false, true]) {
  test(
    full ? "CV evidence and experience" : "Résumé evidence and experience",
    () => {
      const html = career(full);
      const pdf = "Hitpragya-Rastogi-" + (full ? "cv" : "resume") + ".pdf";
      for (const text of [
        profile.name,
        profile.degree,
        profile.university,
        profile.specialty,
        profile.period,
        profile.snapshot,
        profile.solved + " solved",
        profile.rating + " rating",
        profile.contests + " rated contests",
        ...Object.values(profile.links),
        ...journey.map((r) => r[0]),
        ...work.flatMap((w) => [w.title, w.url].filter(Boolean)),
        ...records.filter((r) => r[3]).map((r) => "/assets/" + r[3] + ".jpg"),
        "In use",
        "Experience",
        "Learning",
      ]) {
        assert(html.includes(text), text);
      }
      assert.equal(html.split(pdf).length, 3);
      assert(html.includes('id="print-document"'));
      assert(!html.includes("undefined"));
      if (full) {
        for (const [, club] of clubs) assert(html.includes(club));
        assert(html.includes(profile.courseDate));
        assert(html.includes(profile.course));
      }
    },
  );
}

import test from "node:test";
import assert from "node:assert/strict";
import { run } from "./lab.js";
test("insertion keeps duplicates", () =>
  assert.deepEqual(run(0, "8 1 5 1").at(-1).a, [1, 1, 5, 8]));
test("binary handles hits and misses", () => {
  assert.match(run(1, "3 2 5;5").at(-1).text, /index 2/);
  assert.match(run(1, "3 2 5;4").at(-1).text, /absent/);
});
test("traversals follow distinct orders", () => {
  assert.equal(run(2, "AB AC BD CD").at(-1).seen.join(""), "ABCD");
  assert.equal(run(3, "AB AC BD CD").at(-1).seen.join(""), "ABDC");
});
test("shortest distances and disconnected nodes", () => {
  const last = run(4, "AB9 AC1 BC2 DE3").at(-1);
  assert.deepEqual(last.dist, { A: 0, C: 1, B: 3 });
  assert.match(last.text, /unreachable/);
});
test("invalid inputs", () => {
  for (const input of ["AA", "BB1", "AB1 BA", "AB0", "AB<script>"])
    assert.throws(() => run(4, input));
  assert.throws(() => run(0, "NaN"));
});

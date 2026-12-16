import test from "node:test";
import assert from "node:assert/strict";
import { lessons, run } from "./lab.js";
const end = (...args) => run(...args).at(-1);

test("all lessons have valid, independent code and counter snapshots", () => {
  assert.equal(Object.keys(lessons).length, 24);
  for (const { id, code, sample } of Object.values(lessons)) {
    const states = run(id, sample);
    assert(states.length > 1, id);
    states.forEach((s, i) => {
      assert(code[s.line - 1]?.trim(), id);
      assert(s.text.length);
      if (i) assert(s.counts.operations >= states[i - 1].counts.operations);
    });
    assert.equal(states[0].counts.operations, 0, id);
  }
});

function* sequences(n, symbols) {
  if (n === 0) {
    yield [];
    return;
  }
  for (const prefix of sequences(n - 1, symbols))
    for (const v of symbols) yield [...prefix, v];
}
test("every sort handles duplicates, zeros, sorted and reverse orders", () => {
  for (const { id, group } of Object.values(lessons)) {
    if (group !== "Sorting") continue;
    for (let n = 1; n <= 5; n++)
      for (const a of sequences(n, [0, 1, 99])) {
        const trace = run(id, a.join(" "));
        assert.deepEqual(trace[0].a, a);
        assert.deepEqual(
          trace.at(-1).a,
          [...a].sort((x, y) => x - y),
          id,
        );
      }
  }
  assert.equal(end("bubble", "1 2 3 4").counts.compare, 3);
  assert.equal(end("selection", "1 2 3 4").counts.compare, 6);
  assert.equal(end("insertion", "3 2 1").counts.swap, 3);
});
test("search includes first, last, duplicates and misses", () => {
  for (const t of [-1, 0, 2, 4, 9, 10]) {
    const a = [4, 9, 2, 0, 4],
      input = a.join(" ") + ";" + t;
    assert.equal(end("linear", input).index, a.indexOf(t));
    const { index } = end("binary", input);
    if (a.includes(t)) assert.equal(a.sort((x, y) => x - y)[index], t);
    else assert.equal(index, -1);
  }
});
test("empty removals, ordering, collision chains and list removal", () => {
  for (const id of ["stack", "queue", "heap"])
    assert.deepEqual(end(id, "- 1 - -").a, []);
  assert.deepEqual(end("stack", "1 2 3 -").a, [1, 2]);
  assert.deepEqual(end("queue", "1 2 3 -").a, [2, 3]);
  assert.deepEqual(end("list", "1 2 1 -1 -5 ?2").a, [2, 1]);
  assert.deepEqual(end("hash", "0 7 14 7 -7 ?7 -21").buckets[0], [0, 14]);
  for (const ops of sequences(5, ["-", "0", "9"])) {
    const expected = [];
    for (const op of ops)
      if (op === "-") expected.sort((x, y) => x - y).pop();
      else expected.push(+op);
    const { a } = end("heap", ops.join(" "));
    a.forEach((v, i) => assert(!i || v <= a[(i - 1) >> 1]));
    assert.deepEqual(a.sort(), expected.sort());
  }
});
function checkTree(root, id) {
  const order = [];
  function inspect(n) {
    if (!n) return [0, 1];
    const [l, lb] = inspect(n.left);
    order.push(n.key);
    const [r, rb] = inspect(n.right);
    assert.equal(n.height, Math.max(l, r) + 1);
    if (id === "avl") assert(Math.abs(l - r) <= 1);
    if (id === "redblack") {
      assert.equal(lb, rb);
      assert(!n.right?.red);
      assert(!(n.red && n.left?.red));
    }
    return [n.height, lb + Number(!n.red)];
  }
  assert(!root.red);
  inspect(root);
  return order;
}
test("BST order, cached heights, AVL rotations and left-leaning red-black invariants", () => {
  for (const id of ["bst", "avl", "redblack"]) {
    for (const a of [
      ...sequences(4, [0, 1, 2, 3]),
      [1, 2, 3, 4, 5, 6, 7, 8, 9],
      [9, 8, 7, 6, 5, 4, 3, 2, 1],
      [12, 7, 19, 1, 8, 18, 27, 3, 11, 15, 16, 17],
    ]) {
      const { root } = end(id, a.join(" "));
      assert.deepEqual(
        checkTree(root, id),
        [...new Set(a)].sort((x, y) => x - y),
      );
    }
  }
});
test("all 64 simple four-vertex topologies against independent references", () => {
  const vertices = "ABCD".split("");
  const pairs = [
    [0, 1, 9],
    [0, 2, 4],
    [0, 3, 1],
    [1, 2, 3],
    [1, 3, 4],
    [2, 3, 2],
  ];
  function distances(edges) {
    const d = vertices.map((_, i) =>
      vertices.map((_, j) => (i === j ? 0 : Infinity)),
    );
    for (const [a, b, w] of edges) d[a][b] = d[b][a] = w;
    for (let k = 0; k < 4; k++)
      for (let i = 0; i < 4; i++)
        for (let j = 0; j < 4; j++)
          d[i][j] = Math.min(d[i][j], d[i][k] + d[k][j]);
    return d;
  }
  const shape = (d) =>
    d
      .map((row) => row.map(Number.isFinite))
      .flat()
      .join("");
  for (let mask = 0; mask < 64; mask++) {
    const edges = pairs.filter((_, i) => mask & (1 << i));
    const input =
      "A B C D " +
      edges.map(([a, b, w]) => vertices[a] + vertices[b] + w).join(" ");
    const d = distances(edges);
    for (const s of [0, 2]) {
      const from = vertices[s];
      const { dist } = end("dijkstra", input, from);
      vertices.forEach((v, i) => assert.equal(dist[v] ?? Infinity, d[s][i]));
      for (const id of ["bfs", "dfs"]) {
        const { seen } = end(id, input, from);
        assert.deepEqual(
          seen.sort(),
          vertices.filter((_, i) => Number.isFinite(d[s][i])),
        );
      }
    }
    let minimum = Infinity;
    for (let m = 0; m < 1 << edges.length; m++) {
      const sub = edges.filter((_, i) => m & (1 << i));
      if (shape(distances(sub)) === shape(d))
        minimum = Math.min(
          minimum,
          sub.reduce((sum, e) => sum + e[2], 0),
        );
    }
    for (const id of ["prim", "kruskal"]) {
      const { chosen, total, components } = end(id, input);
      assert.equal(total, minimum);
      assert.equal(chosen.length, 4 - components);
      assert.equal(shape(distances(chosen.map((i) => edges[i]))), shape(d));
    }
  }
});
test("factorial, DP boundaries and safe placements for N-Queens", () => {
  assert.equal(end("factorial", "0").value, 1);
  assert.equal(end("factorial", "12").value, 479001600);
  assert.equal(end("fibonacci", "0").value, 0);
  assert.equal(end("fibonacci", "20").value, 6765);
  for (let n = 1; n <= 6; n++) {
    const { solved, path } = end("queens", String(n));
    assert.equal(solved, n !== 2 && n !== 3);
    assert.equal(path.length, solved ? n : 0);
    for (let d = -1; d <= 1; d++)
      assert.equal(new Set(path.map((x, i) => x + d * i)).size, path.length);
  }
});
test("reject invalid inputs before starting a trace", () => {
  for (const [id, input] of [
    ["binary", "3;"],
    ["linear", "1;NaN"],
    ["bubble", ""],
    ["quick", "-1"],
    ["bst", "1.5"],
    ["hash", "-"],
    ["queue", "-2"],
    ["prim", "AB0"],
    ["kruskal", "AB BA"],
    ["bfs", "A AI"],
    ["dfs", "B C"],
    ["factorial", "13"],
    ["queens", "7"],
    ["fibonacci", "-1"],
  ])
    assert.throws(() => run(id, input));
});

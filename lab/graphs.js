const simple = "AB AC BD BE CF",
  weighted = "AB3 AC9 BC2 BD4 CE1 DE2";
export function parseGraph(raw) {
  const nodes = new Set(),
    pairs = new Set(),
    edges = [];
  for (const token of raw.trim().toUpperCase().split(/[ ,]+/)) {
    if (/^[A-H]$/.test(token)) {
      nodes.add(token);
      continue;
    }
    if (!/^[A-H][A-H]([1-9][0-9]?)?$/.test(token) || token[0] === token[1])
      throw Error(
        "Use A–H and edges like AB3. Weights are 1–99. No self-loops.",
      );
    const [a, b] = token,
      key = [a, b].sort().join("");
    if (pairs.has(key)) throw Error("Duplicate undirected edge " + key + ".");
    pairs.add(key);
    nodes.add(a);
    nodes.add(b);
    edges.push([a, b, Number(token.slice(2) || 1)]);
  }
  return { nodes: [...nodes].sort(), edges };
}

export const graphs = {
  bfs: [
    "Breadth-first search",
    simple,
    "O(V + E)",
    "O(V)",
    "Visit neighbours alphabetically. Mark vertices when enqueued so each enters the queue once. Edge weights are ignored. Space excludes the adjacency list.",
    `queue<int> q;
q.push(start); marked[start]=true;
while(!q.empty()){
  int u=q.front(); q.pop();
  visit(u);
  for(auto e: adj[u]){
    int v=e.to;
    if(marked[v]) continue;
    marked[v]=true; q.push(v);
  }
}
return;`,
  ],
  dfs: [
    "Depth-first search",
    simple,
    "O(V + E)",
    "O(V)",
    "Follow the first unvisited neighbour as far as possible, then return. A path of V vertices can occupy the call stack. Edge weights are ignored.",
    `function<void(int)> dfs;
dfs=[&](int u){
  marked[u]=true; visit(u);
  for(auto e: adj[u]){
    if(!marked[e.to])
      dfs(e.to);
  }
  return;
};
dfs(start);
return;`,
  ],
  dijkstra: [
    "Dijkstra",
    weighted,
    "O(V² + E)",
    "O(V)",
    "Scan all vertices to find the smallest tentative distance. Positive weights make each settled distance final. The graph is stored separately. Unreachable distances remain infinite.",
    `dist[start]=0;
while(true){
  int u=-1;
  for(int v: nodes)
    if(!done[v] && dist[v]!=INF)
      if(u<0 || dist[v]<dist[u]) u=v;
  if(u<0) break;
  done[u]=true;
  for(auto e: adj[u]){
    int v=e.to, d=dist[u]+e.w;
    if(d<dist[v])
      dist[v]=d;
  }
}
return;`,
  ],
  prim: [
    "Prim",
    weighted,
    "O(VE + V)",
    "O(V)",
    "This teaching version scans every edge at each cut. Pick the cheapest edge leaving the visited set. When no edge crosses, start another component. The result is a minimum spanning forest.",
    `used[start]=true;
for(int i=1;i<V;++i){
  int best=-1;
  for(int j=0;j<E;++j){
    auto e=edges[j];
    if(used[e.a]==used[e.b]) continue;
    if(best<0 || e.w<edges[best].w)
      best=j;
  }
  if(best<0) used[firstUnused()]=true;
  else {
    auto e=edges[best];
    used[e.a]=used[e.b]=true;
    total+=e.w;
  }
}
return;`,
  ],
  kruskal: [
    "Kruskal",
    weighted,
    "O(V + E log E)",
    "O(V + E)",
    "Order a copy of the edges by weight, breaking ties by input order. Disjoint sets with path compression and union by size prevent cycles. Sorting dominates the near-linear set operations.",
    `DisjointSet groups(V);
sort(edges.begin(),edges.end(),byWeightThenIndex);
for(auto e: edges){
  int a=groups.find(e.a);
  int b=groups.find(e.b);
  if(a==b) continue;
  groups.unite(a,b);
  total+=e.w;
}
return;`,
  ],
};

export function graphTrace(id, raw, emit, start = "A") {
  const { nodes, edges } = parseGraph(raw);
  if (!nodes.includes(start) && id !== "kruskal")
    throw Error("Include start vertex " + start + " or choose another vertex.");
  const seen = [],
    todo = [],
    chosen = [],
    dist = id === "dijkstra" ? { [start]: 0 } : null;
  const mst = id === "prim" || id === "kruskal";
  let total = 0,
    components = nodes.length;
  const adj = Object.fromEntries(nodes.map((v) => [v, []]));
  edges.forEach(([a, b, w], i) => {
    adj[a].push([b, w, i]);
    adj[b].push([a, w, i]);
  });
  for (const list of Object.values(adj))
    list.sort(([a], [b]) => a.localeCompare(b));
  const marked = new Set();
  const step = (line, text, current = null, edge = -1, metric = "") =>
    emit(
      line,
      text,
      {
        nodes,
        edges,
        seen,
        todo,
        dist,
        current,
        edge,
        chosen,
        total,
        components,
      },
      metric,
    );
  const visit = (v) => {
    marked.add(v);
    seen.push(v);
  };
  function accept(index) {
    chosen.push(index);
    components--;
    total += edges[index][2];
  }
  if (id === "bfs") {
    step(1, "Create an empty queue.");
    marked.add(start);
    todo.push(start);
    step(
      2,
      "Enqueue " + start + " and mark it discovered.",
      start,
      -1,
      "write",
    );
    while (todo.length) {
      const u = todo.shift();
      seen.push(u);
      step(5, "Visit " + u + " from the front of the queue.", u, -1, "visit");
      for (const [v, , i] of adj[u]) {
        step(
          8,
          marked.has(v)
            ? v + " is already discovered."
            : "Discover " + v + " from " + u + ".",
          u,
          i,
          "compare",
        );
        if (!marked.has(v)) {
          marked.add(v);
          todo.push(v);
          step(9, "Enqueue " + v + ".", v, i, "write");
        }
      }
    }
  }
  if (id === "dfs") {
    step(10, "Start the depth-first traversal at " + start + ".", start);
    function dfs(u) {
      visit(u);
      todo.push(u);
      step(3, "Enter " + u + " and mark it visited.", u, -1, "visit");
      for (const [v, , i] of adj[u]) {
        step(
          5,
          marked.has(v)
            ? v + " has already been visited."
            : "Follow " + u + " → " + v + ".",
          u,
          i,
          "compare",
        );
        if (!marked.has(v)) dfs(v);
      }
      todo.pop();
      step(
        8,
        "Finish " +
          u +
          (todo.length ? ". Return to " + todo.at(-1) + "." : "."),
        u,
      );
    }
    dfs(start);
  }
  if (id === "dijkstra") {
    step(1, "Set " + start + " to zero. Other distances begin at ∞.", start);
    while (true) {
      let u = null;
      for (const v of nodes) {
        if (marked.has(v) || dist[v] == null) continue;
        if (u === null) {
          u = v;
          continue;
        }
        step(
          6,
          "Compare distances " +
            v +
            " = " +
            dist[v] +
            " and " +
            u +
            " = " +
            dist[u] +
            ".",
          v,
          -1,
          "compare",
        );
        if (dist[v] < dist[u]) u = v;
      }
      if (!u) break;
      visit(u);
      step(8, "Settle " + u + " at distance " + dist[u] + ".", u, -1, "visit");
      for (const [v, w, i] of adj[u]) {
        const d = dist[u] + w;
        step(
          11,
          "Via " +
            u +
            ", is " +
            dist[u] +
            " + " +
            w +
            " < " +
            (dist[v] ?? "∞") +
            " for " +
            v +
            "?",
          u,
          i,
          "compare",
        );
        if (dist[v] == null || d < dist[v]) {
          dist[v] = d;
          step(12, "Improve " + v + " to " + d + ".", v, i, "write");
        }
      }
    }
  }
  if (id === "prim") {
    visit(start);
    step(1, "Grow a tree from " + start + ".", start);
    while (seen.length < nodes.length) {
      let best = -1;
      edges.forEach(([a, b, w], i) => {
        const crosses = marked.has(a) !== marked.has(b);
        step(
          6,
          a +
            b +
            (crosses ? " crosses the cut." : " stays on one side. Skip it."),
          null,
          i,
          "compare",
        );
        if (!crosses) return;
        if (best !== -1)
          step(
            7,
            "Is " + w + " cheaper than " + edges[best][2] + "?",
            null,
            i,
            "compare",
          );
        if (best === -1 || w < edges[best][2]) {
          best = i;
          step(
            8,
            "Keep " + a + b + " as the cheapest crossing so far.",
            null,
            i,
          );
        }
      });
      if (best < 0) {
        const v = nodes.find((v) => !marked.has(v));
        visit(v);
        step(
          10,
          "No crossing edge. Start a new tree at " + v + ".",
          v,
          -1,
          "visit",
        );
      } else {
        const [a, b, w] = edges[best],
          v = marked.has(a) ? b : a;
        visit(v);
        accept(best);
        step(
          14,
          "Add " + a + b + " with weight " + w + ". Reach " + v + ".",
          v,
          best,
          "write",
        );
      }
    }
  }
  if (id === "kruskal") {
    const parent = {},
      size = {};
    for (const v of nodes) {
      parent[v] = v;
      size[v] = 1;
    }
    function find(v) {
      if (parent[v] !== v) parent[v] = find(parent[v]);
      return parent[v];
    }
    const order = edges
      .map((_, i) => i)
      .sort((i, j) => edges[i][2] - edges[j][2] || i - j);
    step(1, "Begin with one set for every vertex.");
    step(
      2,
      "Order by weight: " +
        (order.map((i) => edges[i].join("")).join(" · ") || "no edges") +
        ".",
    );
    for (const i of order) {
      const [a, b, w] = edges[i];
      let x = find(a),
        y = find(b);
      step(
        6,
        a +
          " belongs to " +
          x +
          ", " +
          b +
          " to " +
          y +
          (x === y ? ". Skip this cycle." : ". Different sets."),
        null,
        i,
        "compare",
      );
      if (x === y) continue;
      if (size[x] < size[y]) [x, y] = [y, x];
      parent[y] = x;
      size[x] += size[y];
      accept(i);
      step(
        8,
        "Join the sets with " + a + b + " for weight " + w + ".",
        null,
        i,
        "write",
      );
    }
  }
  const result = mst
    ? (components === 1 ? "Minimum spanning tree" : "Minimum spanning forest") +
      " · weight " +
      total +
      " · components " +
      components
    : (dist ? "Settled" : "Visited") +
      " · " +
      seen.join(" → ") +
      (seen.length < nodes.length ? " · Other nodes are unreachable." : "");
  step(graphs[id][5].split("\n").length, result);
}

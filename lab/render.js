// Only validated numbers and A–H vertex labels are interpolated here.
const hot = (s, i) => (s.hot?.includes(i) ? "lit" : "");
const tiles = (items, s, join = "") =>
  items
    .map((v, i) => `<b class="tile ${hot(s, i)}">${v ?? "·"}</b>`)
    .join(join);
const chain = '<span aria-hidden="true"> → </span>';
function bars(s) {
  const top = Math.max(1, ...s.a);
  return (
    '<div class="bars">' +
    s.a
      .map((v, i) => {
        const dim = s.range && (i < s.range[0] || i > s.range[1]);
        return `<div class="${dim ? "dim" : hot(s, i)}"><i style="height:${Math.max(2, (v / top) * 80)}%"><b>${v}</b></i><small>${i}</small></div>`;
      })
      .join("") +
    "</div>"
  );
}
function tree(s, id) {
  const heap = id === "heap";
  const root = heap ? s.a.map((key, index) => ({ key, index })) : s.root;
  if (heap)
    root.forEach((node, i) => {
      node.left = root[i * 2 + 1];
      node.right = root[i * 2 + 2];
    });
  let depth = 0;
  const nodes = [],
    links = [];
  function place(node, d = 0) {
    if (!node) return;
    const left = place(node.left, d + 1);
    const point = { node, x: 32 + nodes.length * 48, y: 32 + 72 * d };
    depth = Math.max(depth, d);
    nodes.push(point);
    const right = place(node.right, d + 1);
    for (const child of [left, right])
      if (child)
        links.push(`<path d="M${point.x} ${point.y} L${child.x} ${child.y}"/>`);
    return point;
  }
  place(heap ? root[0] : root);
  if (!nodes.length) return "<small>Empty tree</small>";
  const w = nodes.length * 48 + 16,
    h = depth * 72 + 76;
  const shapes = nodes.map(({ x, y, node }) => {
    const active = s.hot.includes(heap ? node.index : node.key);
    const flag =
      id === "redblack" ? (node.red ? "R" : "B") : heap ? node.index : "";
    return `<g transform="translate(${x} ${y})" class="${node.red ? "red" : ""} ${active ? "lit" : ""}"><circle r="21"/><text y="5">${node.key}</text><text class="minor" y="35">${flag}</text></g>`;
  });
  return `<svg style="width:${w}px;min-width:${w * 0.68}px" viewBox="0 0 ${w} ${h}" role="img" aria-label="Tree in order: ${nodes.map((n) => n.node.key).join(", ")}">${links.join("")}${shapes.join("")}</svg>`;
}
function graph(s, editing, selected) {
  const pos = {};
  s.nodes.forEach((node, i) => {
    const phi = (2 * Math.PI * i) / s.nodes.length;
    pos[node] =
      s.nodes.length === 1
        ? [240, 166]
        : [240 + 192 * Math.sin(phi), 166 - 128 * Math.cos(phi)];
  });
  const labels = [],
    used = [];
  const paths = s.edges.map(([a, b, w], i) => {
    const [x, y] = pos[a],
      [u, v] = pos[b];
    const active = i === s.edge,
      chosen = s.chosen.includes(i);
    // Stagger weights on crossing chords. The editor also shows the exact edge list.
    let lx, ly;
    for (const f of [0.5, 0.32, 0.68, 0.22, 0.78, 0.42, 0.58]) {
      lx = x + (u - x) * f;
      ly = y + (v - y) * f;
      if (
        used.every(([a, b]) => Math.hypot(a - lx, b - ly) > 27) &&
        Object.values(pos).every(([a, b]) => Math.hypot(a - lx, b - ly) > 40)
      )
        break;
    }
    used.push([lx, ly]);
    labels.push(
      `<g transform="translate(${lx} ${ly})" class="weight ${active ? "lit" : ""}"><rect x="-14" y="-11" width="28" height="22" rx="4"/><text y="5">${w}</text></g>`,
    );
    return `<path d="M${x} ${y} L${u} ${v}" class="${chosen ? "chosen" : ""} ${active ? "edge" : ""}"/>`;
  });
  const dots = s.nodes.map((v) => {
    const [x, y] = pos[v];
    const label = v + (s.dist ? " " + (s.dist[v] ?? "∞") : "");
    return `<g transform="translate(${x} ${y})" class="vertex ${s.seen.includes(v) ? "visited" : ""} ${s.current === v || selected === v ? "lit" : ""}" ${editing ? `data-vertex="${v}" tabindex="0" role="button" aria-label="Select vertex ${v}"` : ""}><circle r="${s.dist ? 29 : 22}"/><text y="5">${label}</text></g>`;
  });
  return `<svg class="net" viewBox="0 0 480 332" role="${editing ? "group" : "img"}" aria-label="Undirected graph. ${s.edges.map((e) => e.join(" ")).join(", ")}">${[...paths, ...labels, ...dots].join("")}</svg>`;
}

export function render(viz, trail, id, s, editing, selected) {
  let html = "",
    note = "";
  if (s.nodes) {
    html = graph(s, editing, selected);
    if (id === "prim" || id === "kruskal")
      note =
        "Weight " +
        s.total +
        " · Edges " +
        (s.chosen.map((i) => s.edges[i].slice(0, 2).join("")).join(", ") ||
          "—");
    else
      note =
        "Order " +
        (s.seen.join(" → ") || "—") +
        " · " +
        (s.dist
          ? s.nodes.map((v) => v + "=" + (s.dist[v] ?? "∞")).join(" ")
          : (id === "dfs" ? "Stack " : "Queue ") +
            (s.todo.join(" ") || "empty"));
  } else if (s.n) {
    html = `<div class="board" style="--size:${s.n}">`;
    for (let r = 0; r < s.n; r++)
      for (let c = 0; c < s.n; c++) {
        const test = s.trial?.[0] === r && s.trial[1] === c;
        html += `<b class="${(r + c) % 2 ? "dark" : ""} ${test ? "lit" : ""}">${s.path[r] === c ? "♛" : test ? (s.conflict ? "×" : "○") : ""}</b>`;
      }
    html += "</div>";
    note =
      "Columns by row · " + (s.path.map((c) => c + 1).join(", ") || "none");
  } else if (s.stack) {
    html =
      '<div class="tokens">' +
      s.stack
        .map(
          (k, i) =>
            `<b class="tile ${i === s.stack.length - 1 ? "lit" : ""}">${k}!</b>`,
        )
        .join(chain) +
      "</div>";
    note =
      "Call depth " +
      s.stack.length +
      (s.value != null ? " · Returning " + s.value : "");
  } else if (s.root !== undefined || id === "heap") {
    html = tree(s, id);
    note =
      id === "redblack"
        ? "R = red · B = black · gold outline = active"
        : id === "heap"
          ? "Array · " + s.a.join(" ")
          : "Smaller keys go left · larger keys go right";
  } else if (s.buckets) {
    html =
      '<div class="buckets">' +
      s.buckets
        .map(
          (row, i) =>
            `<div><small>${i}</small> ${tiles(row, i === s.bucket ? s : {}, chain) || "—"}</div>`,
        )
        .join("") +
      "</div>";
  } else if (s.ops || id === "fibonacci") {
    const stack = id === "stack";
    html = `<div class="tokens ${stack ? "lifo" : ""}">${tiles(s.a, s, id === "list" ? chain : "") || "Empty"}</div>`;
    note = {
      stack: "Top ↑",
      queue: "Front ← dequeue · enqueue → back",
      list: "Head → tail",
      fibonacci: "Table · F(0) to F(" + (s.a.length - 1) + ")",
    }[id];
  } else {
    html = bars(s);
    note = s.tmp
      ? "Merge buffer · " + s.tmp.join(" ")
      : "Index starts at 0 · gold marks the active values";
  }
  viz.innerHTML = html;
  trail.innerHTML =
    (s.ops
      ? '<div class="ops">' +
        s.ops
          .map(
            (op, i) => `<b class="${s.opIndex === i ? "lit" : ""}">${op}</b>`,
          )
          .join("") +
        "</div>"
      : "") + (note || "");
}

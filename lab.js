export function run(mode, raw) {
  const states = [];
  if (mode < 2) {
    const [s, t, ...extra] = raw.split(";");
    const a = s.trim().split(/[ ,]+/).map(Number),
      target = Number(t);
    if (
      !s.trim() ||
      a.length > 14 ||
      a.some((v) => !Number.isInteger(v) || v < 1 || v > 99) ||
      extra.length ||
      (!mode && t !== undefined) ||
      (mode === 1 && (!t?.trim() || !Number.isInteger(target)))
    )
      throw Error(
        "Enter 1–14 whole numbers from 1 to 99." +
          (mode ? " Add a semicolon and a target." : ""),
      );
    const add = (text, ...hot) => states.push({ text, hot, a: [...a] });
    if (!mode) {
      add("Start with the first element as the sorted prefix.", 0);
      for (let i = 1; i < a.length; i++) {
        let j = i;
        add("Insert " + a[j] + " into the sorted prefix.", j);
        while (j > 0 && a[j - 1] > a[j]) {
          [a[j], a[j - 1]] = [a[j - 1], a[j]];
          add("Swap adjacent values to move the smaller one left.", j - 1, j);
          j--;
        }
      }
      add("Sorted in ascending order.");
    } else {
      a.sort((a, b) => a - b);
      let l = 0,
        r = a.length - 1;
      add("Sort the array before looking for " + target + ".");
      while (l <= r) {
        const m = (l + r) >> 1;
        if (a[m] === target) {
          add("Found " + target + " at sorted index " + m + ".", m);
          return states;
        }
        add(
          "Index " +
            m +
            " holds " +
            a[m] +
            ". Search the " +
            (a[m] < target ? "right" : "left") +
            " half.",
          m,
        );
        if (a[m] < target) l = m + 1;
        else r = m - 1;
      }
      add(target + " is absent.");
    }
    return states;
  }
  const edges = raw
    .trim()
    .toUpperCase()
    .split(/[ ,]+/)
    .map((pair) => {
      if (!/^[A-H][A-H]([1-9][0-9]?)?$/.test(pair) || pair[0] === pair[1])
        throw Error(
          "Use edges like AB3 BC2. Nodes A–H, positive weights 1–99.",
        );
      return [pair[0], pair[1], Number(pair.slice(2) || 1)];
    });
  const nodes = [...new Set(edges.flatMap(([a, b]) => [a, b]))].sort();
  if (
    !nodes.includes("A") ||
    edges.length > 14 ||
    new Set(edges.map(([a, b]) => [a, b].sort().join(""))).size !== edges.length
  )
    throw Error("Include A and use at most 14 distinct undirected edges.");
  const seen = [],
    dist = { A: 0 };
  const add = (text, current) =>
    states.push({
      text,
      nodes,
      edges,
      seen: [...seen],
      current,
      dist: mode === 4 ? { ...dist } : null,
    });
  add(
    "Start at A. " +
      (mode === 4
        ? "Labels show distance from A."
        : "Visit neighbours in alphabetical order."),
  );
  const adjacent = (u) =>
    edges
      .filter(([a, b]) => a === u || b === u)
      .map(([a, b, w]) => [a === u ? b : a, w])
      .sort();
  if (mode === 4) {
    while (true) {
      const u = nodes
        .filter((v) => !seen.includes(v) && dist[v] != null)
        .sort((a, b) => dist[a] - dist[b])[0];
      if (!u) break;
      seen.push(u);
      add("Settle " + u + " at distance " + dist[u] + ".", u);
      for (const [v, w] of adjacent(u))
        if (dist[v] == null || dist[u] + w < dist[v]) {
          dist[v] = dist[u] + w;
          add("Reach " + v + " via " + u + " with cost " + dist[v] + ".", v);
        }
    }
  } else {
    const todo = ["A"];
    while (todo.length) {
      const u = mode === 2 ? todo.shift() : todo.pop();
      if (seen.includes(u)) continue;
      seen.push(u);
      const next = adjacent(u)
        .map(([v]) => v)
        .filter((v) => !seen.includes(v));
      if (mode === 3) next.reverse();
      for (const v of next) if (mode === 3 || !todo.includes(v)) todo.push(v);
      add(
        "Visit " +
          u +
          ". " +
          (mode === 2 ? "Queue" : "Stack") +
          " · " +
          (todo.filter((v) => !seen.includes(v)).join(" ") || "empty"),
        u,
      );
    }
  }
  add(
    (mode === 4 ? "Settled" : "Visited") +
      " · " +
      seen.join(" → ") +
      (seen.length < nodes.length ? " · Other nodes are unreachable." : ""),
  );
  return states;
}
if (typeof document !== "undefined") {
  const $ = (s) => document.querySelector(s),
    sel = $("select"),
    input = $("#values"),
    chart = $("#chart");
  let states = [],
    i = 0,
    timer;
  function pause() {
    clearInterval(timer);
    timer = null;
    $("#play").textContent = "Play";
  }
  function paint() {
    const s = states[i];
    $("#explain").textContent = i + 1 + " / " + states.length + " · " + s.text;
    $("#step").disabled = i === states.length - 1;
    $("#back").disabled = i === 0;
    if ($("#step").disabled) pause();
    if (s.a) {
      chart.innerHTML = s.a
        .map(
          (v, k) =>
            `<div class="${s.hot.includes(k) ? "active" : ""}" style="height:${(100 * v) / Math.max(...s.a)}%">${v}</div>`,
        )
        .join("");
      return;
    }
    const pos = (v) => {
      const t = (s.nodes.indexOf(v) * 2 * Math.PI) / s.nodes.length;
      return [190 + 145 * Math.sin(t), 111 - 82 * Math.cos(t)];
    };
    chart.innerHTML =
      '<svg viewBox="0 0 380 225" role="img" aria-label="Graph from the entered edges">' +
      s.edges
        .map(([a, b, w]) => {
          const [x, y] = pos(a),
            [u, v] = pos(b);
          return (
            `<path stroke="#afa990" d="M${x} ${y} L${u} ${v}"/>` +
            (s.dist
              ? `<text x="${(x + u) / 2}" y="${(y + v) / 2 - 4}" fill="white">${w}</text>`
              : "")
          );
        })
        .join("") +
      s.nodes
        .map((v) => {
          const [x, y] = pos(v);
          return `<circle cx="${x}" cy="${y}" r="21" stroke="#d6ae58" fill="${s.current === v ? "#98431f" : s.seen.includes(v) ? "#535b39" : "#0c0e0b"}"/><text text-anchor="middle" font-size="13" x="${x}" y="${y + 5}" fill="white">${v}${s.dist ? " " + (s.dist[v] ?? "∞") : ""}</text>`;
        })
        .join("") +
      "</svg>";
  }
  function apply() {
    pause();
    try {
      states = run(sel.selectedIndex, input.value);
      i = 0;
      $("#error").textContent = "";
      paint();
    } catch (e) {
      $("#error").textContent = e.message;
    }
  }
  sel.onchange = () => {
    const m = sel.selectedIndex;
    $("#help").textContent = [
      "Numbers to sort",
      "Values followed by a semicolon and target",
      "Undirected edges from A",
      "Undirected edges from A",
      "Weighted edges from A",
    ][m];
    input.value = [
      "32 8 46 17 61 25 10",
      "32 8 46 17 61 25 10;25",
      "AB AC BD BE CF",
      "AB AC BD BE CF",
      "AB3 AC9 BC2 BD4 CE1 DE2",
    ][m];
    apply();
  };

  $("#lab form").onsubmit = (e) => {
    e.preventDefault();
    apply();
  };
  $("#reset").onclick = () => {
    pause();
    i = 0;
    paint();
  };
  $("#step").onclick = () => {
    pause();
    i++;
    paint();
  };
  $("#back").onclick = () => {
    pause();
    i--;
    paint();
  };
  $("#play").onclick = () => {
    if (timer) return pause();
    if (i === states.length - 1) {
      i = 0;
      paint();
    }
    $("#play").textContent = "Pause";
    timer = setInterval(() => {
      i++;
      paint();
    }, 760);
  };
  sel.onchange();
}

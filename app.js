const $ = (s) => document.querySelector(s),
  all = (s) => [...document.querySelectorAll(s)];
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const dialog = $("#search"),
  search = $("#search input"),
  menu = $("#menu");
function filter() {
  let n = 0;
  for (const a of all("#search a")) {
    a.hidden = !a.textContent
      .toLowerCase()
      .includes(search.value.toLowerCase().trim());
    if (!a.hidden) n++;
  }
  $("#search p").hidden = n > 0;
}
$("#cmd").onclick = () => {
  search.value = "";
  filter();
  dialog.showModal();
  search.focus();
};
search.oninput = filter;
search.onkeydown = (e) => {
  if (e.key === "ArrowDown" || e.key === "ArrowUp") {
    e.preventDefault();
    const matches = all("#search a:not([hidden])");
    matches.at(e.key === "ArrowDown" ? 0 : -1)?.focus();
    e.stopPropagation();
  }
  if (e.key === "Enter") {
    e.preventDefault();
    $("#search a:not([hidden])")?.click();
  }
};
dialog.onkeydown = (event) => {
  if (
    !event.target.matches("a") ||
    !["ArrowDown", "ArrowUp"].includes(event.key)
  )
    return;
  event.preventDefault();
  const matches = all("#search a:not([hidden])");
  const next =
    matches.indexOf(event.target) + (event.key === "ArrowDown" ? 1 : -1);
  (matches[next] || search).focus();
};
dialog.onclick = (e) => {
  if (e.target.closest("a")) dialog.close();
};
menu.onclick = () =>
  menu.setAttribute("aria-expanded", $("nav").classList.toggle("open"));
$("nav").onclick = () => {
  if ($("nav").classList.contains("open")) menu.click();
};
let keys = "";
document.addEventListener("keydown", (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
    e.preventDefault();
    dialog.open ? dialog.close() : $("#cmd").click();
    return;
  }
  if (e.key === "Escape" && $("nav").classList.contains("open")) menu.click();
  if (e.target.matches("input,select,textarea") || dialog.open) return;
  keys = (keys + e.key).slice(-3);
  if (keys === "cpp") document.body.classList.toggle("debug");
});
for (const a of all("nav a"))
  if (a.pathname === location.pathname && !a.hash) a.classList.add("on");
if ($(".art")) {
  const format = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Kolkata",
    hour: "2-digit",
    minute: "2-digit",
  });
  const tick = () =>
    ($("#clock").textContent = format.format(new Date()) + " IST");
  tick();
  setInterval(tick, 30000);
  const c = $("canvas"),
    ctx = c.getContext("2d"),
    art = $(".art");
  let x = -1,
    y = -1,
    frame = 0;
  function draw() {
    frame = 0;
    let w = c.clientWidth,
      h = c.clientHeight;
    if (!w || !h) return;
    c.width = w * 2;
    c.height = h * 2;
    ctx.scale(2, 2);
    ctx.lineWidth = 0.65;
    ctx.strokeStyle = "#cbb89123";
    function point(i, j) {
      const a = i - x,
        b = j - y,
        d = x < 0 ? 0 : 0.28 * Math.exp(-(a * a + b * b) / 8300);
      ctx.lineTo(i + a * d, j + b * d);
    }
    ctx.beginPath();
    for (let i = 0; i < w; i += w / 14) {
      ctx.moveTo(i, 0);
      for (let j = 0; j < h; j += 8) point(i, j);
    }
    for (let j = 0; j < h; j += w / 14) {
      ctx.moveTo(0, j);
      for (let i = 0; i < w; i += 8) point(i, j);
    }
    ctx.stroke();
    ctx.strokeStyle = "#d9c29985";
    ctx.setLineDash([2, 6]);
    ctx.beginPath();
    ctx.arc(w * 0.5, h * 0.48, w * 0.47, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.strokeStyle = "#d9c29950";
    ctx.beginPath();
    // A family of phase-shifted curves around the portrait.
    for (let i = 0; i < 23; i++) {
      for (let t = 0; t <= 1.001; t += 0.005) {
        const wave = Math.sin(t * 5 + i * 0.061 + (x < 0 ? 0 : (x / w) * 0.3));
        const v = h * (0.48 + wave * 0.26 + i * 0.007);
        if (t === 0) ctx.moveTo(0, v);
        else ctx.lineTo(t * w, v);
      }
    }
    ctx.stroke();
  }
  new ResizeObserver(draw).observe(c);
  if (!reduce && matchMedia("(pointer:fine)").matches) {
    art.onpointermove = (e) => {
      const r = c.getBoundingClientRect();
      x = e.clientX - r.left;
      y = e.clientY - r.top;
      if (!frame) frame = requestAnimationFrame(draw);
    };
    art.onpointerleave = () => {
      x = -1;
      draw();
    };
    for (const a of all(".gold")) {
      a.onpointermove = (e) => {
        const r = a.getBoundingClientRect();
        a.style.transform =
          "translate(" +
          (e.clientX - r.left - r.width / 2) * 0.08 +
          "px," +
          (e.clientY - r.top - r.height / 2) * 0.12 +
          "px)";
      };
      a.onpointerleave = () => (a.style.transform = "");
    }
  }
  const rail = $(".rail");
  function slide(dir) {
    const limit = rail.scrollWidth - rail.clientWidth;
    let left = rail.scrollLeft + dir * ($(".card").offsetWidth + 28);
    if (dir > 0 && rail.scrollLeft >= limit - 2) left = 0;
    if (dir < 0 && rail.scrollLeft < 1) left = limit;
    rail.scrollTo({ left, behavior: reduce ? "instant" : "smooth" });
  }
  $(".prev").onclick = () => slide(-1);
  $(".next").onclick = () => slide(1);
  const buttons = all("[data-ids]"),
    svg = $(".connections svg");
  function connect(i) {
    const btn = buttons[i],
      ids = btn.dataset.ids.split(" ");
    buttons.forEach((b, j) => b.setAttribute("aria-pressed", i === j));
    all(".skill").forEach((p, j) => (p.hidden = i !== j));
    svg.replaceChildren();
    const box = svg.getBoundingClientRect();
    for (const a of all(".connections a")) {
      const match = ids.includes(a.pathname.split("/")[2]);
      a.classList.toggle("related", match);
      if (!match || !box.height) continue;
      const mid = (el) =>
        ((el.getBoundingClientRect().top + el.offsetHeight / 2 - box.top) *
          100) /
        box.height;
      const path = document.createElementNS(svg.namespaceURI, "path");
      path.setAttribute(
        "d",
        `M0 ${mid(btn)} C50 ${mid(btn)} 50 ${mid(a)} 100 ${mid(a)}`,
      );
      svg.append(path);
    }
  }
  let active = 0;
  buttons.forEach((b, i) => (b.onclick = () => connect((active = i))));
  new ResizeObserver(() => connect(active)).observe($(".network"));
  const markers = all("section,footer");
  function indicate() {
    const id = markers
      .filter((el) => el.getBoundingClientRect().top < innerHeight * 0.45)
      .pop()?.id;
    for (const a of all("nav a")) a.classList.toggle("on", a.hash === "#" + id);
  }
  addEventListener("scroll", indicate, { passive: true });
  indicate();
}
if ($(".gallery")) {
  const images = all("figure");
  $(".gallery button").onclick = () =>
    images.forEach((f) => (f.hidden = !f.hidden));
}

const contact = $("#contactForm");
const [sender, message, prepared] = contact.querySelectorAll("input,textarea");
const contactLink = contact.querySelector("a");
const feedback = contact.querySelector("output");
contact.oninput = () => {
  feedback.textContent = "";
  prepared.hidden = contactLink.hidden = true;
  prepared.value = "";
};
contact.onsubmit = async (event) => {
  event.preventDefault();
  if (!sender.value.trim() || !message.value.trim()) {
    feedback.textContent = "Enter your name and message.";
    return;
  }
  const text = `Hi Hitpragya,\n\n${message.value.trim()}\n\n${sender.value.trim()}`;
  contactLink.hidden = false;
  try {
    await navigator.clipboard.writeText(text);
    feedback.textContent = "Copied. Open my profile and choose Message.";
  } catch {
    prepared.value = text;
    prepared.hidden = false;
    prepared.select();
    feedback.textContent =
      "Copy the selected text, then paste it into LinkedIn.";
  }
};
if ($("#prompt")) {
  const prompt = $("#prompt"),
    field = prompt.querySelector("input"),
    out = $(".terminal output");
  const paths = new Map([
    ["projects", "#projects"],
    ["skills", "#skills"],
    ["contact", "#contact"],
    ["resume", "/resume/"],
    ["play", "/playground/"],
    ["stats", "#coding"],
  ]);
  if (!reduce) {
    const example = "type help";
    let n = 0;
    field.placeholder = "";
    const animate = setInterval(() => {
      field.placeholder = example.slice(0, ++n);
      if (n === example.length) clearInterval(animate);
    }, 85);
  }
  prompt.onsubmit = (e) => {
    e.preventDefault();
    const word = field.value.trim().toLowerCase();
    if (paths.has(word)) {
      field.value = "";
      out.textContent = "";
      location.assign(paths.get(word));
      return;
    }
    out.textContent =
      word === "clear"
        ? ""
        : (word && word !== "help" ? "Try " : "") +
          [...paths.keys(), "clear"].join(" · ");
    field.value = "";
  };
  all("[data-tech]").forEach(
    (a) =>
      (a.onclick = () =>
        all("[data-ids]")[
          { React: 2, TypeScript: 0, "ROS 2": 4 }[a.dataset.tech] || 0
        ].click()),
  );
  const modal = $("#proof");
  modal.querySelector("button").onclick = () => modal.close();
  all("[data-preview]").forEach(
    (a) =>
      (a.onclick = (e) => {
        e.preventDefault();
        const img = modal.querySelector("img");
        img.src = a.href;
        img.alt = a.querySelector("img").alt;
        modal.showModal();
      }),
  );
  const sync = $("#sync");
  async function refresh() {
    try {
      const res = await fetch(
        "https://api.github.com/users/Hitpragya/repos?sort=pushed&per_page=10",
        { credentials: "omit", referrerPolicy: "no-referrer" },
      );
      if (!res.ok) return;
      const recent = (await res.json())
        .filter(
          (r) =>
            !r.private &&
            r.name.toLowerCase() !== "hitpragya.github.io" &&
            r.pushed_at &&
            r.owner.login === "Hitpragya" &&
            /^[\w.-]+$/.test(r.name),
        )
        .slice(0, 10);
      if (!recent.length) return;
      const items = recent.map((r) => {
        const a = document.createElement("a");
        a.href = "https://github.com/Hitpragya/" + r.name;
        for (const [el, value] of [
          ["time", r.pushed_at.slice(0, 10)],
          ["strong", r.name],
          ["span", (r.language || "Repo") + " ↗"],
        ]) {
          const node = document.createElement(el);
          node.textContent = value;
          a.append(node);
        }
        return a;
      });
      $("#coding .repos").replaceChildren(...items);
      sync.textContent = "Live from GitHub";
    } catch {}
  }
  if ("IntersectionObserver" in window) {
    const watcher = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        watcher.disconnect();
        refresh();
      }
    });
    watcher.observe(sync);
  }
}

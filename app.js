const $ = (s) => document.querySelector(s),
  all = (s) => [...document.querySelectorAll(s)];
const printButton = $("#print-document");
if (printButton) printButton.onclick = () => window.print();
const motion = matchMedia("(prefers-reduced-motion: reduce)");
let reduce = motion.matches;
motion.addEventListener("change", () => {
  reduce = motion.matches;
});
for (const surface of all(".card .screen")) {
  surface.addEventListener("pointermove", (event) => {
    if (reduce || event.pointerType !== "mouse") return;
    const bounds = surface.getBoundingClientRect();
    surface.style.setProperty("--px", event.clientX - bounds.left + "px");
    surface.style.setProperty("--py", event.clientY - bounds.top + "px");
  });
}
const dialog = $("#search"),
  search = $("#search input"),
  menu = $("#menu");
const normal = (text) =>
  text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();
const routes = all("#search a");
function filter() {
  const terms = normal(search.value).split(/\s+/);
  const matches = routes.filter((a) => {
    const haystack = normal(a.textContent + " " + a.dataset.keywords);
    a.hidden = !terms.every((term) => haystack.includes(term));
    return !a.hidden;
  });
  // Prefer title matches over secondary keywords. Preserve the original order on ties.
  const score = (a) => {
    const title = normal(a.textContent);
    return (
      Number(title.startsWith(terms.join(" "))) +
      terms.filter((t) => title.includes(t)).length
    );
  };
  matches.sort((a, b) => score(b) - score(a));
  $("#search > div").append(...matches);
  $("#search p").hidden = matches.length > 0;
  $("#match-count").textContent =
    matches.length + " results · ↑ ↓ navigate · Enter open";
  dialog.scrollTop = 0;
}
function openAnchor() {
  const target = document.getElementById(location.hash.slice(1));
  if (target?.matches("#terminal,#map,.book details")) {
    if (target.hidden) document.querySelector("#note-tools")?.reset();
    target.hidden = false;
    target.open = true;
    target.scrollIntoView({ block: "start" });
    (target.id === "terminal"
      ? $("#prompt input")
      : target.querySelector("summary")
    ).focus({ preventScroll: true });
  }
}
window.addEventListener("hashchange", openAnchor);
document.addEventListener("click", (e) => {
  const a = e.target.closest("a");
  if (a && a.href === location.href && a.hash)
    requestAnimationFrame(openAnchor);
});
openAnchor();
if ($("#log-filter"))
  $("#log-filter").onchange = (e) => {
    for (const item of all("[data-log]"))
      item.hidden = !!e.target.value && item.dataset.log !== e.target.value;
  };
$("#cmd").onclick = () => {
  if ($("nav").classList.contains("open")) menu.click();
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
menu.onclick = () => {
  const open = $("nav").classList.toggle("open");
  menu.setAttribute("aria-expanded", String(open));
  if (open) $("nav a").focus({ preventScroll: true });
  else menu.focus({ preventScroll: true });
};
document.addEventListener("pointerdown", (event) => {
  if ($("nav").classList.contains("open") && !event.target.closest("header"))
    menu.click();
});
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
  const c = $(".art canvas"),
    ctx = c.getContext("2d"),
    art = $(".art");
  let x = -1,
    y = -1,
    frame = 0;
  let phaseShift = 0;
  function draw() {
    frame = 0;
    const w = c.clientWidth, h = c.clientHeight;
    if (!w || !h) return;
    const scale = Math.min(devicePixelRatio, w < 480 ? 1.5 : 2);
    const width = Math.round(w * scale),
      height = Math.round(h * scale);
    if (c.width !== width || c.height !== height) {
      c.width = width;
      c.height = height;
    }
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    ctx.clearRect(0, 0, w, h);
    ctx.lineWidth = 0.65;
    ctx.strokeStyle = "#cbb89129";
    function point(i, j) {
      const a = i - x,
        b = j - y,
        d = x < 0 ? 0 : 0.28 * Math.exp(-(a * a + b * b) / 8300);
      ctx.lineTo(i + a * d + phaseShift * Math.sin(j / 50) * 5, j + b * d);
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
    // Two construction arcs echo the hills in the campus banner.
    ctx.strokeStyle = "#dfbd80bc";
    ctx.beginPath();
    ctx.arc(w * 0.56, h * 0.48, h * 0.46, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = "#dfc393";
    for (const angle of [Math.PI * 0.82, Math.PI * 1.77]) {
      ctx.beginPath();
      ctx.arc(
        w * 0.56 + Math.cos(angle + phaseShift * 0.25) * h * 0.46,
        h * 0.48 + Math.sin(angle + phaseShift * 0.25) * h * 0.46,
        2.5,
        0,
        Math.PI * 2,
      );
      ctx.fill();
    }
    ctx.strokeStyle = "#d9c29985";
    ctx.setLineDash([2, 6]);
    ctx.beginPath();
    ctx.arc(w * 0.56, h * 0.48, h * 0.485, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.strokeStyle = "#d9c29950";
    ctx.beginPath();
    // A family of phase-shifted curves around the portrait.
    for (let i = 0; i < 23; i++) {
      const phase = phaseShift * 0.55 + (x < 0 ? 0 : (x / w - 0.5) * 0.9);
      for (let t = 0; t <= 1.001; t += 0.01) {
        const wave = Math.sin(t * 8.6 + i * 0.073 + phase);
        const v =
          h * (0.59 + wave * 0.155 + i * 0.006 + 0.12 * Math.cos(4 * t));
        if (t === 0) ctx.moveTo(0, v);
        else ctx.lineTo(t * w, v);
      }
    }
    ctx.stroke();
  }
  function queueDraw() {
    if (!frame) frame = requestAnimationFrame(draw);
  }
  // Read the canvas size after layout instead of forcing a page reflow on scroll.
  let artHeight = 0;
  new ResizeObserver(([entry]) => {
    artHeight = entry.contentRect.height;
    followScroll();
    queueDraw();
  }).observe(c);
  let artVisible = true;
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(([entry]) => {
      artVisible=entry.isIntersecting;
      if(artVisible) followScroll();
    }).observe(art);
  }
  function followScroll() {
    if (!artVisible || !artHeight) return;
    const next = reduce
      ? 0
      : Math.min(1, Math.max(0, scrollY / artHeight));
    if (phaseShift === next) return;
    phaseShift = next;
    queueDraw();
  }
  addEventListener("scroll", followScroll, { passive: true });
  motion.addEventListener("change", () => {
    x = -1;
    followScroll();
    queueDraw();
  });
  if (matchMedia("(pointer:fine)").matches) {
    art.onpointermove = (e) => {
      if (reduce) return;
      const r = c.getBoundingClientRect();
      x = e.clientX - r.left;
      y = e.clientY - r.top;
      queueDraw();
    };
    art.onpointerleave = () => {
      x = -1;
      queueDraw();
    };
    for (const a of all(".gold")) {
      a.onpointermove = (e) => {
        if (reduce) return;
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
  const cards = all(".rail .card");
  const indicator = $(".rail-controls output");
  const projectButtons = all("[data-project]");
  projectButtons.forEach((button, i) => {
    button.onclick = () => {
      const card = cards[i];
      rail.scrollTo({
        left: card.offsetLeft - cards[0].offsetLeft,
        behavior: reduce ? "instant" : "smooth",
      });
      card.querySelector("a").focus({ preventScroll: true });
      if (card.getBoundingClientRect().top > innerHeight * 0.7)
        rail.scrollIntoView({ block: "start" });
    };
  });
  function updateRange() {
    const left = rail.getBoundingClientRect().left;
    const visible = cards.flatMap((card, index) => {
      const center =
        card.getBoundingClientRect().left + card.offsetWidth / 2 - left;
      return center >= 0 && center <= rail.clientWidth ? [index + 1] : [];
    });
    if (!visible.length) return;
    projectButtons.forEach((button, i) => {
      const state = String(visible.includes(i + 1));
      if (button.dataset.visible !== state) button.dataset.visible = state;
    });
    const text = visible.join("–") + " / " + cards.length;
    if (indicator.textContent !== text) indicator.textContent = text;
  }
  rail.addEventListener("scroll", updateRange, { passive: true });
  new ResizeObserver(() => requestAnimationFrame(updateRange)).observe(rail);
  function slide(dir) {
    const limit = rail.scrollWidth - rail.clientWidth;
    let left =
      rail.scrollLeft + dir * (cards[1].offsetLeft - cards[0].offsetLeft);
    if (dir > 0 && rail.scrollLeft >= limit - 2) left = 0;
    if (dir < 0 && rail.scrollLeft < 1) left = limit;
    rail.scrollTo({ left, behavior: reduce ? "instant" : "smooth" });
  }
  rail.onkeydown = (event) => {
    if (event.target !== rail) return;
    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      event.preventDefault();
      slide(event.key === "ArrowRight" ? 1 : -1);
    }
  };
  $(".prev").onclick = () => slide(-1);
  $(".next").onclick = () => slide(1);
  const buttons = all("[data-ids]"),
    svg = $(".connections svg");
  const picker = $("#skill-node");
  const evidence = $("#skill-evidence");
  function connect(i) {
    const btn = buttons[i],
      choice = picker.selectedOptions[0],
      fine = picker.selectedIndex > 0,
      ids = (fine ? choice.dataset.related : btn.dataset.ids).split(" ");
    evidence.replaceChildren();
    if (fine) {
      evidence.append(choice.dataset.text + " ");
      if (choice.dataset.url) {
        const anchor = document.createElement("a");
        anchor.href = choice.dataset.url;
        anchor.textContent = choice.dataset.url.endsWith(".jpg")
          ? "View certificate ↗"
          : "See context ↗";
        evidence.append(anchor);
      }
    }
    buttons.forEach((b, j) => b.setAttribute("aria-pressed", i === j));
    all(".skill").forEach((p, j) => (p.hidden = fine || i !== j));
    svg.replaceChildren();
    const box = svg.getBoundingClientRect();
    for (const a of all(".connections a")) {
      const match = ids.includes(
        a.pathname === "/playground/" ? "playground" : a.pathname.split("/")[2],
      );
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
  buttons.forEach(
    (b, i) =>
      (b.onclick = () => {
        picker.selectedIndex = 0;
        connect((active = i));
      }),
  );
  picker.onchange = () => {
    active = Number(picker.selectedOptions[0].dataset.group ?? active);
    connect(active);
  };
  const requestedSkill = new URL(location.href).searchParams.get("skill");
  if ([...picker.options].some((o) => o.value === requestedSkill)) {
    picker.value = requestedSkill;
    picker.dispatchEvent(new Event("change"));
  }
  const network = $(".network");
  const resizer = new ResizeObserver(() => requestAnimationFrame(() => connect(active)));
  if ("IntersectionObserver" in window) {
    const startGraph = new IntersectionObserver(([entry])=>{
      if(!entry.isIntersecting)return;
      startGraph.disconnect();
      resizer.observe(network);
    }, {rootMargin:"500px"});
    startGraph.observe(network);
  } else resizer.observe(network);
  const markers = all("main > section,footer");
  function indicate() {
    const id = markers
      .filter((el) => el.getBoundingClientRect().top < innerHeight * 0.45)
      .pop()?.id;
    for (const a of all("nav a")) {
      const active = a.hash === "#" + id;
      if (active === a.classList.contains("on")) continue;
      a.classList.toggle("on", active);
      if (active) a.setAttribute("aria-current", "location");
      else a.removeAttribute("aria-current");
    }
  }
  let pending = false;
  addEventListener("scroll", () => {
    if (pending) return;
    pending = true;
    requestAnimationFrame(() => {
      pending = false;
      indicate();
    });
  }, { passive: true });
  requestAnimationFrame(indicate);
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
    (sender.value.trim() ? message : sender).focus();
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
    prepared.focus();
    prepared.select();
    feedback.textContent =
      "Copy the selected text, then paste it into LinkedIn.";
  }
};
if ($("#prompt")) {
  const prompt = $("#prompt"),
    field = prompt.querySelector("input"),
    out = $(".terminal output");
  const commands = $("#command-list");
  const paths = new Map(
    all("#command-list a").map((a) => [a.textContent, a.getAttribute("href")]),
  );
  const recent = [];
  let position = 0;
  field.onkeydown = (e) => {
    if (!["ArrowUp", "ArrowDown"].includes(e.key)) return;
    e.preventDefault();
    position = Math.max(
      0,
      Math.min(recent.length, position + (e.key === "ArrowUp" ? -1 : 1)),
    );
    field.value = recent[position] || "";
  };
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
    field.value = "";
    commands.hidden = true;
    out.textContent = "";
    if (word === "clear") {
      recent.length = position = 0;
      return;
    }
    if (word === "help" || paths.has(word)) {
      recent.push(word);
      if (recent.length > 20) recent.shift();
      position = recent.length;
    }
    if (paths.has(word)) {
      location.assign(paths.get(word));
    } else if (word === "help") {
      commands.hidden = false;
      out.textContent =
        "Choose a destination or type its name. Clear resets history.";
    } else out.textContent = "Unknown command. Type help to list destinations.";
  };
  all("[data-tech]").forEach(
    (a) =>
      (a.onclick = () => {
        const picker = $("#skill-node");
        picker.value = a.dataset.tech;
        picker.dispatchEvent(new Event("change"));
      }),
  );
  const modal = $("#proof");
  modal.querySelector("button").onclick = () => modal.close();
  all("[data-preview]").forEach(
    (a) =>
      (a.onclick = (e) => {
        e.preventDefault();
        const img = modal.querySelector("img");
        img.src = a.href;
          modal.querySelector("a").href = a.href;
        img.alt = a.querySelector("img")?.alt || a.textContent.trim();
        modal.showModal();
      }),
  );
  const sync = $("#sync");
  async function refresh() {
    try {
      const res = await fetch(
        "https://api.github.com/users/Hitpragya/repos?sort=pushed&per_page=100",
        { credentials: "omit", referrerPolicy: "no-referrer" },
      );
      if (!res.ok) return;
      const recent = (await res.json())
        .filter(
          (r) =>
            r.private === false &&
            !r.fork &&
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
      sync.textContent = "Checked " + new Date().toLocaleDateString("en-GB", {day:"numeric", month:"short", year:"numeric"});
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

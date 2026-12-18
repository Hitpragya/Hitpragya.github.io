const $ = (selector) => document.querySelector(selector);
const all = (selector) => [...document.querySelectorAll(selector)];

const gallery = $(".gallery");
const figures = all(".gallery figure");
const zoom = $("#zoom");
const imageLink = $("[data-image-link]");
function readSlide() {
  const n = Number(new URLSearchParams(location.search).get("image"));
  return Number.isInteger(n) && n > 0 && n <= figures.length ? n - 1 : 0;
}
let slide = readSlide();

const recording = $(".walkthrough");
recording?.addEventListener("toggle", () => {
  const video = recording.querySelector("video");
  if (!recording.open) return video.pause();
  if (!video.hasAttribute("src")) {
    video.poster = recording.querySelector("img").src;
    video.src = recording.querySelector("a").href;
    video.hidden = false;
  }
});
$("#zoom [data-back]").onclick = () => showImage(-1);
$("#zoom [data-forward]").onclick = () => showImage(1);

function showImage(delta) {
  slide = (slide + delta + figures.length) % figures.length;
  figures.forEach((figure, i) => (figure.hidden = i !== slide));
  imageLink.href = "?image=" + (slide + 1) + "#gallery";
  const current = figures[slide].querySelector("img");
  $(".gallery output").textContent = slide + 1 + " / " + figures.length;
  if (zoom.open) {
    $("#zoom img").src = current.src;
    $("#zoom img").alt = current.alt;
    $("#zoom p").textContent = (slide + 1) + " / " + figures.length + " · " + current.alt;
  }
}
function enlarge() {
  zoom.showModal();
  showImage(0);
}
$("#zoom button").onclick = () => zoom.close();
$("[data-next]").onclick = () => showImage(1);
$("[data-prev]").onclick = () => showImage(-1);
$("[data-zoom]").onclick = enlarge;
for (const a of all(".gallery figure a")) {
  a.onclick = (e) => {
    if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    enlarge();
  };
}
for (const panel of [gallery, zoom]) {
  panel.onkeydown = (e) => {
    if (!["ArrowLeft", "ArrowRight"].includes(e.key)) return;
    e.preventDefault();
    showImage(e.key === "ArrowLeft" ? -1 : 1);
  };
}
let touch;
gallery.addEventListener(
  "touchstart",
  (e) => {
    touch = e.touches.length === 1 ? e.touches[0] : null;
  },
  { passive: true },
);
gallery.addEventListener(
  "touchend",
  (e) => {
    if (!touch) return;
    const dx = e.changedTouches[0].clientX - touch.clientX;
    const dy = e.changedTouches[0].clientY - touch.clientY;
    if (Math.abs(dx) > Math.max(50, Math.abs(dy) * 1.6))
      showImage(dx < 0 ? 1 : -1);
    touch = null;
  },
  { passive: true },
);
showImage(0);

const steps = all("[data-step]");
const nodes = all(".flow-map button");
const responsibilities = all("[data-component]");
function inspect(index) {
  nodes.forEach((node, i) => node.setAttribute("aria-pressed", i === index));
  responsibilities.forEach((p, i) => (p.hidden = i !== index));
}
nodes.forEach(
  (node, index) =>
    (node.onclick = () => {
      stop();
      const outgoing = steps.findIndex((s) => Number(s.dataset.from) === index);
      highlight(
        outgoing >= 0
          ? outgoing
          : steps.findIndex((s) => Number(s.dataset.to) === index),
      );
      inspect(index);
    }),
);
const play = $("#run-flow");
const descriptions = all(".step-copy");
const info = document.createElement("div");
info.className = "trace-info";
info.setAttribute("aria-live", "polite");
info.append(...descriptions);
$(".flow-controls").append(info);

function highlight(index) {
  inspect(-1);
  const { from, to } = steps[index].dataset;
  steps.forEach((step, i) => {
    step.setAttribute("aria-pressed", String(i === index));
    descriptions[i].hidden = i !== index;
  });
  nodes.forEach((node, i) => {
    node.classList.toggle("source", i === Number(from));
    node.classList.toggle("target", i === Number(to));
  });
  all("[data-route]").forEach((path, i) =>
    path.classList.toggle("chosen", i === index),
  );
}

let timer, onStop;
function stop() {
  clearInterval(timer);
  timer = null;
  play.textContent = "Play steps ▷";
  onStop?.();
  onStop = null;
}
function run(onStep, done, cancel) {
  stop();
  let index = 0;
  onStop = cancel;
  play.textContent = "Stop ■";
  const advance = () => {
    if (index === steps.length) {
      onStop = null;
      stop();
      done?.();
      return;
    }
    highlight(index);
    onStep?.(index);
    index++;
  };
  advance();
  timer = setInterval(advance, onStep ? 1750 : 3400);
}
steps.forEach(
  (step, i) =>
    (step.onclick = () => {
      stop();
      highlight(i);
    }),
);
play.onclick = () => (timer ? stop() : run());
highlight(0);
document.addEventListener("visibilitychange", () => {
  if (document.hidden) stop();
});
window.addEventListener("pagehide", stop);

const inputs = all(".scorer select");
if (inputs.length) {
  inputs[0].value = "2";
  const update = () => {
    const [skills, b, c] = inputs.map((input) => Number(input.value));
    if (inputs.length === 3) {
      $(".scorer output").textContent =
        skills +
        " × 4 + " +
        b +
        " + " +
        c +
        " + 6 = " +
        (skills * 4 + b + c + 6) +
        " points";
    } else {
      const score = skills * 10 + b;
      $(".scorer output").textContent =
        skills +
        " × 10 + " +
        b +
        " = " +
        score +
        " points · " +
        (score === 21
          ? "Tie"
          : score > 21
            ? "Candidate ranks first"
            : "Peer ranks first");
    }
  };
  inputs.forEach((input) => (input.onchange = update));
  update();
}
const plan = all(".planner select");
if (plan.length) {
  const estimate = () => {
    const [budget, team, factor] = plan.map((el) => Number(el.value));
    const hours = Math.max(
      2,
      Math.ceil((5 * 2 * factor) / (1 + 0.45 * (team - 1))),
    );
    const result =
      budget >= hours ? "Fits this week" : hours - budget + " h over budget";
    $(".planner output").textContent = hours + " h estimated · " + result;
  };
  plan.forEach((el) => (el.onchange = estimate));
  estimate();
}
if ($(".voice")) {
  const { startVoiceDemo } = await import("./voice-demo.js");
  startVoiceDemo(run, stop);
}

if ($("#scan")) {
  const { setupScan } = await import("./scan.js");
  setupScan($("#scan"));
}

const benchmark = $("#benchmark");
benchmark?.addEventListener("change", () => {
  const [full, partial] = benchmark.value.split(",").map(Number);
  $("#median").textContent = "Median lookup · Full sort " + full.toFixed(2) +
    " ms · Partial sort " + partial.toFixed(2) + " ms";
});

{
  const panel = document.querySelector(".topics");
  const filters = Array.from(panel.querySelectorAll("[aria-pressed]"));
  const chapters = Array.from(document.querySelectorAll(".chapter"));
  const entries = Array.from(document.querySelectorAll(".chapter details"));
  const expand = panel.querySelector(".expand");
  const visible = () => entries.filter((e) => !e.hidden);
  function update() {
    const shown = visible();
    const label = shown.every((e) => e.open) ? "Collapse all" : "Expand all";
    if (expand.textContent !== label) expand.textContent = label;
    const output=panel.querySelector("output");
    const count=shown.length+" milestones";
    if(output.textContent!==count) output.textContent=count;
  }
  function select(button) {
    filters.forEach((f) => f.setAttribute("aria-pressed", f === button));
    for (const entry of entries)
      entry.hidden =
        button !== filters[0] && entry.dataset.topic !== button.textContent;
    for (const chapter of chapters)
      chapter.hidden = !chapter.querySelector("details:not([hidden])");
    if (!visible().some((e) => e.open)) visible()[0].open = true;
    update();
  }
  for (const filter of filters)
    filter.onclick = () => {
      const timeline = document.querySelector(".chapters");
      const scrolled = timeline.getBoundingClientRect().top < 0;
      select(filter);
      if (scrolled) timeline.scrollIntoView({ block: "start" });
    };
  for (const entry of entries) entry.addEventListener("toggle", update);
  expand.onclick = () => {
    const open = visible().some((e) => !e.open);
    visible().forEach((e) => (e.open = open));
    update();
  };
  function reveal() {
    if (location.hash !== "#codefledge-story") return;
    const target = document.getElementById("codefledge-story");
    if (target.hidden) select(filters[0]);
    target.open = true;
    target.scrollIntoView({ block: "start" });
  }
  window.addEventListener("hashchange", reveal);
  document
    .querySelector('a[href="#codefledge-story"]')
    .addEventListener("click", () => {
      if (location.hash === "#codefledge-story") reveal();
    });
  panel.hidden = false;
  update();
  reveal();
}

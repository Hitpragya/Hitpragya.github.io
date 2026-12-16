{
  const root = document.querySelector(".dash");
  const chart = root.querySelector(".dchart");
  const scores = Array.from(chart.children).slice(1);
  const days = Array.from(root.querySelectorAll(".ddays button"));
  function explore(nodes, select, week = false) {
    nodes.forEach((button, i) => {
      button.onfocus =
        button.onclick =
        button.onpointerenter =
          () => select(button);
      button.onkeydown = (e) => {
        const delta = {
          ArrowRight: week ? 7 : 1,
          ArrowLeft: week ? -7 : -1,
          ArrowUp: -1,
          ArrowDown: 1,
          Home: -i,
          End: nodes.length - i - 1,
        }[e.key];
        if (delta !== undefined) {
          e.preventDefault();
          nodes[Math.max(0, Math.min(i + delta, nodes.length - 1))].focus();
        }
      };
    });
  }
  explore(scores, (button) => {
    chart
      .querySelector('[aria-pressed="true"]')
      .setAttribute("aria-pressed", "false");
    button.setAttribute("aria-pressed", "true");
    root.querySelector(".dread b").textContent = button.dataset.score;
    root.querySelector(".dread span").textContent = button.dataset.info;
  });
  explore(
    days,
    (button) => {
      root.querySelector(".dday").textContent =
        button.getAttribute("aria-label");
      if (
        button === document.activeElement ||
        document.activeElement?.parentElement !== button.parentElement
      ) {
        root.querySelector('.ddays [tabindex="0"]').tabIndex = -1;
        button.tabIndex = 0;
      }
    },
    true,
  );
  const scroll = root.querySelector(".dscroll");
  const showLatest = () => {
    scroll.scrollLeft = scroll.scrollWidth;
  };
  showLatest();
  if ("ResizeObserver" in window)
    new ResizeObserver(showLatest).observe(scroll);
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver((entries) => {
      for (const e of entries)
        if (e.isIntersecting) {
          e.target.classList.add("draw");
          observer.unobserve(e.target);
        }
    });
    root
      .querySelectorAll(".dchart,.dring,.dbar")
      .forEach((node) => observer.observe(node));
  }
}

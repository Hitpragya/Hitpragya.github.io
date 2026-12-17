{
  const root = document.querySelector(".dash");
  const chart = root.querySelector(".dchart");
  const scores = Array.from(chart.children).slice(1);

  function explore(nodes, select, week = false) {
    nodes.forEach((button, i) => {
      button.onfocus =
        button.onclick =
        button.onpointermove =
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
  // Build the calendar close to the viewport. Keep totals in the static HTML.
  const grid = root.querySelector(".ddays");
  function fillCalendar(){
    if(grid.childElementCount)return;
    const {start,counts,levels}=grid.dataset;
    const format = options=>new Intl.DateTimeFormat("en-GB",{...options,timeZone:"UTC"});
    const short=format({month:"short"});
    const long=format({day:"numeric",month:"short",year:"numeric"});
    const days=counts.split(",").map((value,i)=>{
      const date=new Date(Date.parse(start)+86400000*i);
      if(date.getUTCDate()===1 && i<levels.length-16){
        const label=document.createElement("time");
        label.textContent=short.format(date);
        label.style.gridColumn=1+Math.floor(i/7);
        label.style.gridRow=1;
        grid.append(label);
      }
      const button=document.createElement("button");
      button.type="button";
      button.tabIndex=i===levels.length-1?0:-1;
      button.dataset.shade=levels[i];
      button.setAttribute("aria-label",long.format(date)+" · "+value+" contribution"+(value==="1"?"":"s"));
      return button;
    });
    grid.append(...days);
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
  }
  if("IntersectionObserver" in window){
    const lazy = new IntersectionObserver(([entry])=>{
      if(entry.isIntersecting){lazy.disconnect();fillCalendar()}
    },{rootMargin:"950px"});
    lazy.observe(grid);
    chart.addEventListener("focusin",fillCalendar,{once:true});
  } else fillCalendar();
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

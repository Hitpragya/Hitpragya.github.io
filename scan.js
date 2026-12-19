// Offline analysis of one LaserScan message. Radians in, metres out.
export function analyseScan(scan) {
  const { angle_min, angle_increment, range_min, range_max, ranges } = scan ?? {};
  if (![angle_min, angle_increment, range_min, range_max].every(Number.isFinite) ||
      angle_increment === 0 || range_min < 0 || range_max <= range_min ||
      !Array.isArray(ranges) || !ranges.length || ranges.length > 20000 ||
      !Number.isFinite(angle_min + angle_increment * (ranges.length - 1)))
    throw new Error("Check the four numeric scan fields and provide 1–20,000 readings.");

  const points = [];
  let closest = null;
  ranges.forEach((r, i) => {
    if (!Number.isFinite(r) || r < range_min || r > range_max) return;
    const angle = angle_min + i * angle_increment;
    // Sensor coordinates. Zero radians points forward, positive angles turn left.
    const point = { forward: r * Math.cos(angle), left: r * Math.sin(angle), r };
    points.push(point);
    if (!closest || r < closest.r) closest = point;
  });
  return { points, closest, rejected: ranges.length - points.length };
}

export function setupScan(panel) {
  const field = panel.querySelector("textarea");
  const sample = field.value;
  const result = panel.querySelector("output");
  const canvas = panel.querySelector("canvas");
  const ctx = canvas.getContext("2d");
  const load=panel.querySelector("[data-load]");
  const pose=panel.querySelector("[data-pose]");
  const slider=pose.querySelector("input");
  let frames;
  function showPosition() {
    const index=Number(slider.value);
    const scan=frames[index];
    pose.querySelector("span").textContent=(index/10).toFixed(1)+" m · forward return "+scan.ranges[90].toFixed(2)+" m";
    field.value=JSON.stringify(scan);
    draw();
  }
  load.onclick=async()=>{
    if(!frames){
      load.disabled=true;
      try {
        const response=await fetch("/patrol.json");
        if(!response.ok)throw Error();
        frames=await response.json();
      }catch{
        result.textContent="Could not load example scans. Retry or paste a message.";
        return;
      }finally{load.disabled=false}
    }
    pose.hidden=false;
    slider.value="0";
    showPosition();
    slider.focus();
  };
  slider.oninput=showPosition;
  function draw() {
    ctx.clearRect(0, 0, 480, 480);
    try {
      const scan = JSON.parse(field.value);
      const { points, closest, rejected } = analyseScan(scan);
      const scale = 207 / Math.max(.01, ...points.map(p => p.r));
      ctx.strokeStyle = "#66533c";
      for (const radius of [69, 138, 207]) {
        ctx.beginPath();
        ctx.arc(240,240,radius,0,Math.PI * 2);
        ctx.stroke();
      }
      ctx.fillStyle = "#ded3bd";
      ctx.textAlign = "center";
      ctx.font = "15px monospace";
      ctx.fillText("FORWARD",240,21);
      ctx.fillRect(236,236,8,8);
      ctx.fillStyle = "#ffbd68";
      for (const p of points)
        ctx.fillRect(238 - p.left * scale, 238 - p.forward * scale, 4, 4);
      if (closest) {
        ctx.strokeStyle = "#fff";
        ctx.beginPath();
        ctx.arc(240 - closest.left * scale,240 - closest.forward * scale,9,0,Math.PI * 2);
        ctx.stroke();
      }
      const source = field.value === sample || !pose.hidden ? "Synthetic example" : "Your input";
      result.textContent = source + " · " + points.length + " valid · " + rejected +
        " excluded. " + (closest ? "Nearest return " + closest.r.toFixed(3) +
        " m. Outer ring " + (207 / scale).toFixed(2) + " m." : "No valid readings.");
    } catch (e) {
      result.textContent = e instanceof SyntaxError ? "Invalid JSON. Use null for unavailable readings." : e.message;
    }
  }
  panel.querySelector("[data-draw]").onclick = draw;
  panel.querySelector("[data-reset]").onclick = () => { pose.hidden=true; field.value = sample; draw(); };
  field.oninput = () => {
    pose.hidden=true;
    ctx.clearRect(0,0,480,480);
    result.textContent = "Choose Plot scan to analyse the edited input.";
  };
  draw();
}

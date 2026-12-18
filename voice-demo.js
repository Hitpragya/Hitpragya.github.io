export function startVoiceDemo(run, stop) {
  const $ = (s) => document.querySelector(s);
  const canvas = $(".voice canvas"),
    ctx = canvas.getContext("2d");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let preview = false,
    stream,
    context,
    analyser,
    samples,
    frame,
    timeout,
    request = 0;
  const mic = $("#mic"),
    state = $("#mic-state"),
    sample = $("#sample"),
    message = $("#voice-state");

  function paint(time = 0) {
    frame = null;
    let level = 0;
    if (analyser) {
      analyser.getByteTimeDomainData(samples);
      const power =
        samples.reduce((sum, n) => sum + (n - 128) ** 2, 0) / samples.length;
      level = Math.min(1, Math.sqrt(power) / 26);
    } else if (preview) level = 0.45 + 0.3 * Math.sin(time / 185);
    if (reduced.matches) level = 0;
    ctx.clearRect(0, 0, 500, 320);
    const phase = time * 0.00036;
    const radius = 116 + level * 16;
    const glow = ctx.createRadialGradient(250,160,0,250,160,radius);
    glow.addColorStop(0, "#fff6cb");
    glow.addColorStop(.055, "#ffaf48");
    glow.addColorStop(.26, "#e56c1844");
    glow.addColorStop(1, "#db691400");
    ctx.fillStyle = glow;
    ctx.fillRect(0,0,500,320);
    ctx.lineWidth = 1;
    for (let i = 0; i < 4; i++) {
      const angle = phase + i * Math.PI / 4;
      const minor = radius * (.27 + level * .14);
      for (let j = -1; j <= 1; j++) {
        ctx.strokeStyle = j ? "#ff9b353b" : "#ffb24eac";
        ctx.beginPath();
        ctx.ellipse(250,160,radius + j * 3,minor + j * 3,angle,0,2 * Math.PI);
        ctx.stroke();
      }
      const x = radius * Math.cos(phase * 5 + i);
      const y = minor * Math.sin(phase * 5 + i);
      ctx.fillStyle = "#ffe1aa";
      ctx.beginPath();
      ctx.arc(250 + x * Math.cos(angle) - y * Math.sin(angle),
        160 + x * Math.sin(angle) + y * Math.cos(angle), 2 + level * 2, 0, 2 * Math.PI);
      ctx.fill();
    }
    if (!reduced.matches && (preview || analyser))
      frame = requestAnimationFrame(paint);
  }
  function refresh() {
    cancelAnimationFrame(frame);
    paint();
  }
  function release() {
    request++;
    clearTimeout(timeout);
    stream?.getTracks().forEach((track) => track.stop());
    context?.close().catch(() => {});
    stream = context = analyser = samples = null;
    mic.textContent = "Use mic for orbit";
    state.textContent = "Microphone off.";
    refresh();
  }
  mic.onclick = async () => {
    if (stream || mic.textContent === "Cancel request") {
      release();
      return;
    }
    const id = ++request;
    mic.textContent = "Cancel request";
    state.textContent = "Waiting for microphone permission…";
    try {
      const input = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (id !== request || document.hidden) {
        input.getTracks().forEach((t) => t.stop());
        return;
      }
      stream = input;
      timeout = setTimeout(release, 15000);
      stream.getAudioTracks()[0].onended = release;
      mic.textContent = "Stop microphone";
      context = new AudioContext();
      analyser = context.createAnalyser();
      analyser.fftSize = 512;
      samples = new Uint8Array(analyser.fftSize);
      context.createMediaStreamSource(stream).connect(analyser);
      await context.resume();
      if (id !== request) return;
      state.textContent = "Microphone on · Sound level only";
      refresh();
    } catch {
      if (id !== request) return;
      release();
      state.textContent = "Microphone unavailable. Run a sample instead.";
    }
  };
  function reset() {
    preview = false;
    sample.textContent = "Run sample";
    refresh();
  }
  sample.onclick = () => {
    if (preview) {
      stop();
      return;
    }
    const select = $(".voice select");
    const result = select.value;
    const labels = [
      "Double clap · Listening",
      "Sample · “" + select.selectedOptions[0].text + "”",
      "Mapped action · " + result,
    ];
    preview = true;
    sample.textContent = "Stop sample";
    run(
      (i) => {
        message.textContent = labels[i];
      },
      () => {
        message.textContent = "Simulation complete · " + result;
        reset();
      },
      () => {
        reset();
        message.textContent = "Sample stopped.";
      },
    );
    refresh();
  };
  $(".voice select").onchange = () => {
    if (preview) stop();
  };
  function motion() {
    if (reduced.matches) release();
    mic.disabled = reduced.matches;
    if (!reduced.matches) state.textContent = "Microphone off.";
    if (reduced.matches)
      state.textContent = "Reduced motion on · Samples use text only.";
    refresh();
  }
  motion();
  reduced.addEventListener("change", motion);
  window.addEventListener("pagehide", release);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) release();
  });
}

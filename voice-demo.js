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
    for (let layer = 0; layer < 10; layer++) {
      ctx.strokeStyle = "rgba(93,186,255," + (0.11 + 0.04 * layer) + ")";
      ctx.beginPath();
      for (let i = 0; i <= 240; i++) {
        const angle = (i * Math.PI) / 120;
        const phase = time * 0.002 + layer * 0.21;
        const r =
          95 +
          layer * 1.4 +
          level * 24 +
          (6 + level * 15) * Math.sin(5 * angle + phase) +
          4 * Math.cos(3 * angle - phase);
        ctx.lineTo(250 + r * Math.cos(angle), 160 + r * Math.sin(angle));
      }
      ctx.stroke();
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
    mic.textContent = "Use mic for ring";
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

window.createToniCharacter = function (root, bubble) {
  const eyes = root.querySelectorAll(".tarif-toni__eye");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let timer, idle, hide, frame, last = -Infinity, priority = 0;
  function state(name, duration) {
    clearTimeout(timer);
    root.dataset.state = name;
    root.dataset.motion = ({ delighted: "celebrate", thinking: "thinking", listening: "thinking" })[name] || "idle";
    if (duration) timer = setTimeout(() => state(root.classList.contains("is-asking") ? "attentive" : "neutral"), duration);
  }
  function reset() {
    clearTimeout(idle);
    clearTimeout(hide);
    bubble.hidden = true;
    bubble.textContent = "";
    state("neutral");
    last = -Infinity;
    priority = 0;
  }
  function react(event) {
    const { type, mode, score, total, key } = event;
    if (mode === "exam" || type === "reset") { reset(); return; }
    if (root.hidden || root.matches(".is-minimized,.is-asking") || document.hidden) return;
    const data = window.ToniMemory.data;
    const gap = data.topics[key]?.gap || 0;
    const milestone = score >= Math.ceil(total / 2) && score - 1 < Math.ceil(total / 2);
    const signals = {
      correct: milestone ? [3, "delighted", "Über die Hälfte geschafft!"] : [1, "delighted", "Das passt. Wie würdest du es begründen?"],
      wrong: [2, "encouraging", gap >= 3 ? "Probieren wir ein Praxisbeispiel?" : "Möchtest du die beiden Begriffe vergleichen?"],
      complete: [4, "delighted", "Alle Stationen geschafft!"],
      idle: [1, "waiting", "Wenn du möchtest, habe ich eine Denkfrage für dich."]
    };
    clearTimeout(idle);
    if (type !== "idle") {
      bubble.hidden = true;
      idle = setTimeout(() => {
        if (type === "wrong" && gap >= 2) react({ ...event, type: "idle" });
        else if (!root.matches(".is-asking")) state("sleeping");
      }, 90000);
    }
    const signal = signals[type];
    if (!signal || (type === "wrong" && gap < 2)) return state("attentive", 2000);
    const [rank, mood, text] = signal;
    state(mood, 2600);
    if (data.frequency === "Aus" || (performance.now() - last < (data.frequency === "Selten" ? 120000 : 35000) && rank <= priority)) return;
    priority = rank;
    last = performance.now();
    bubble.textContent = "Toni · " + text;
    bubble.hidden = false;
    clearTimeout(hide);
    hide = setTimeout(() => bubble.hidden = true, 6000);
  }
  document.addEventListener("pointermove", e => {
    if (frame || reduced.matches || root.hidden || root.matches(".is-paused,.is-minimized") || !root.offsetWidth) return;
    frame = requestAnimationFrame(() => {
      frame = null;
      const r = root.querySelector(".tarif-toni__character").getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight) return;
      const x = Math.tanh((e.clientX - r.left - r.width / 2) / 110) * 4;
      const y = Math.tanh((e.clientY - r.top - r.height / 2) / 130) * 3;
      eyes.forEach(eye => eye.style.transform = `translate(${x}px,${y}px)`);
    });
  }, { passive: true });
  return { state, react, reset };
};

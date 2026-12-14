(() => {
  "use strict";

  if (window.__tarifToniLoaded) return;
  window.__tarifToniLoaded = true;

  const STORAGE_KEY = "tarif-toni-preferences";
  const dock = document.getElementById("toniDock");
  const compact = matchMedia("(max-width: 720px)");
  const themes = { blue: "Classic Blue", red: "Dark Red", violet: "Neon Violet" };
  const preferences = loadPreferences();
  let motionTimer;
  let sleepTimer;
  let returnFocus;
  let visible = true;

  dock.innerHTML = `
    <button type="button" class="tarif-toni__restore" hidden>Tarif Toni wieder einblenden</button>
    <button type="button" id="toniOpenBtn" aria-controls="toniPanel" aria-expanded="false">
      <span class="t-mini"></span><span>Tarif Toni <b>2.0</b><small></small></span>
      <span aria-hidden="true">›</span>
    </button>
    <aside class="tarif-toni" aria-label="Tarif Toni, digitaler Lernbegleiter">
      <button class="tarif-toni__character" type="button" aria-controls="toniPanel" aria-expanded="false" aria-label="Tarif Toni fragen">
        ${window.createToniRobot?.() || "Toni"}
      </button>
      <div class="t-intro">
        <h2>Tarif Toni <b>2.0</b></h2>
        <div class="tarif-toni__bubble" role="status"></div>
      </div>
      <button type="button" class="t-open-chat" aria-controls="toniPanel" aria-expanded="false"></button>
      <div class="tarif-toni__tools" role="group" aria-label="Tarif Toni steuern">
        <button type="button" data-toni-action="pause"></button>
        <button type="button" data-toni-action="minimize" title="Tarif Toni minimieren" aria-label="Tarif Toni minimieren">−</button>
        <button type="button" data-toni-action="hide" title="Tarif Toni ausblenden" aria-label="Tarif Toni ausblenden">×</button>
      </div>
      <section id="toniPanel" class="tarif-toni__ask" aria-label="Tarif Toni fragen" hidden>
        <div class="t-themes" role="group" aria-label="Glasfarbe">
          ${Object.entries(themes).map(([key, title]) =>
            `<button type="button" data-color="${key}" aria-label="${title}" title="${title}"><span></span>${title}</button>`
          ).join("")}
        </div>
        <p class="t-question" hidden></p>
        <p tabindex="-1" class="tarif-toni__answer" role="status" aria-atomic="true"></p>
        <div class="tarif-toni__source"></div>
        <div class="t-choices"></div>
        <div class="t-follow" role="group" aria-label="Zum Thema weiterlernen"></div>
        <div class="t-actions">
          <select class="t-placement" aria-label="Gesetzte Karte erklären" hidden></select>
          <button type="button" class="t-why">Warum passt das (nicht)?</button>
          <button type="button" class="t-practice">Karte üben</button>
          <button type="button" class="t-retry" hidden>Wiederholen</button>
          <button type="button" class="t-hint">Denkfrage zum Schritt</button>
          <button type="button" class="t-review">Mein Fortschritt</button>
        </div>
        <form class="tarif-toni__form">
          <input class="tarif-toni__input" type="text" maxlength="240" autocomplete="off" placeholder="Was ist ein Warnstreik?" aria-label="Kurze Frage an Tarif Toni" aria-describedby="toniNotice" required>
          <button class="tarif-toni__send" type="submit">Fragen</button>
        </form>
        <details class="t-profile" hidden></details>
        <p class="tarif-toni__notice" id="toniNotice">Antworten bleiben auf diesem Gerät. Externe Quellen brauchen Internet. Keine Rechtsberatung.</p>
      </section>
    </aside>`;

  const find = selector => dock.querySelector(selector);
  const root = find(".tarif-toni");
  const restore = find(".tarif-toni__restore");
  const opener = find("#toniOpenBtn");
  const toggle = find(".t-open-chat");
  const robot = find(".tarif-toni__svg");
  const questionEl = find(".t-question");
  const hint = find(".t-hint");
  const review = find(".t-review");
  const finale = document.createElement("div");
  finale.className = "t-finale";
  finale.setAttribute("aria-hidden", "true");
  document.getElementById("finalTitle").before(finale);
  const character = root.querySelector(".tarif-toni__character");
  const bubble = root.querySelector(".tarif-toni__bubble");
  const askPanel = root.querySelector(".tarif-toni__ask");
  const answerEl = root.querySelector(".tarif-toni__answer");
  const formEl = root.querySelector(".tarif-toni__form");
  const inputEl = root.querySelector(".tarif-toni__input");
  const sourceEl = root.querySelector(".tarif-toni__source");
  const pauseButton = root.querySelector('[data-toni-action="pause"]');

  function loadPreferences() {
    let saved;
    try { saved = JSON.parse(localStorage.getItem(STORAGE_KEY)); }
    catch { /* Restricted storage or malformed legacy settings. */ }
    return {
      paused: saved?.paused === true,
      minimized: saved?.minimized === true,
      hidden: saved?.hidden === true,
      theme: Object.hasOwn(themes, saved?.theme) ? saved.theme : "blue"
    };
  }

  function getMode() {
    return document.documentElement.dataset.gameMode === "learn"
      && document.getElementById("modeLearnBtn").classList.contains("active")
      && !document.getElementById("modeExamBtn").classList.contains("active") ? "learn" : "exam";
  }

  function setMotion(name, duration = 1800) {
    if (preferences.paused) name = "neutral";
    clearTimeout(motionTimer);
    clearTimeout(sleepTimer);
    dock.dataset.motion = name;
    if (name === "sleep" || dock.classList.contains("is-still")) return;
    if (name !== "neutral") motionTimer = setTimeout(() => setMotion("neutral"), duration);
    else sleepTimer = setTimeout(() => setMotion("sleep"), 60000);
  }

  function syncMotion() {
    const still = preferences.paused || preferences.hidden || preferences.minimized || document.hidden || !visible;
    const wasStill = dock.classList.contains("is-still");
    dock.classList.toggle("is-still", still);
    if (still) {
      dock.dataset.motion = "neutral";
      clearTimeout(motionTimer);
      clearTimeout(sleepTimer);
    } else if (wasStill) setMotion("neutral");
  }

  function showProgress({ correct, total, comparison }) {
    if (comparison) {
      bubble.textContent = "Musterlösung zum Vergleichen. Starte eine neue Runde, um selbst zu üben.";
    } else if (correct === total) {
      bubble.textContent = `Alle ${total} Stationen stimmen. Stark gemacht!`;
    } else if (correct > 0) {
      const encouragement = correct * 2 > total ? "Über die Hälfte geschafft!" : "Weiter so!";
      bubble.textContent = `${correct} von ${total} Stationen richtig. ${encouragement}`;
    } else {
      bubble.textContent = "Ich helfe dir beim nächsten Schritt.";
    }
    hint.disabled = comparison || correct === total;
  }

  const why = find(".t-why");
  const placement = find(".t-placement");
  const choices = find(".t-choices");
  const notice = find(".tarif-toni__notice");
  const intro = "Frage nach einem Begriff oder wähle eine gesetzte Karte aus.";
  const practice = find(".t-practice");
  let placementAnswer = false;

  function updatePracticeLabel() {
    practice.textContent = placement.value ? "Feld üben" : "Karte üben";
  }

  const learning = window.createToniLearning(askPanel, () => getMode() === "learn", result => {
    if (!result) {
      inputEl.value = "";
      clearAnswer(intro);
      return;
    }
    displayAnswer(result);
  });

  function clearAnswer(text) {
    learning.clear();
    questionEl.textContent = "";
    questionEl.hidden = true;
    sourceEl.replaceChildren();
    choices.replaceChildren();
    placementAnswer = false;
    answerEl.textContent = text;
  }

  function resetChat(resetProgress = true) {
    inputEl.value = "";
    const exam = getMode() === "exam";
    find(".t-actions").hidden = exam;
    formEl.hidden = exam;
    notice.hidden = exam;
    learning.reset(exam, resetProgress);
    placement.replaceChildren();
    placement.hidden = true;
    updatePracticeLabel();
    if (exam) {
      clearAnswer("Im Prüfungsmodus bleiben die Lernhilfen geschlossen. Nimm dir Zeit!");
      bubble.textContent = "Du schaffst das. Im Prüfungsmodus bleibe ich neutral.";
    } else {
      clearAnswer(intro);
      if (resetProgress) showProgress({ correct: 0, total: document.querySelectorAll(".slot").length });
    }
    updateLabels();
    setMotion("neutral");
  }

  function syncPlacement() {
    if (getMode() !== "learn") return;
    const round = window.getToniRound?.();
    if (!round) return;
    const previous = placement.value;
    placement.replaceChildren(new Option("Gesetzte Karte wählen", ""));
    for (const item of round.items) {
      placement.add(new Option(`Feld ${item.number} · ${item.label}`, item.key));
    }
    placement.hidden = !round.items.length;
    placement.value = round.selected ? "" : round.lastPlacement || "";
    updatePracticeLabel();
    if (placementAnswer || round.selected || previous !== placement.value) clearAnswer(intro);
  }

  function explain(text = "") {
    const round = window.getToniRound?.();
    if (!round) return;
    // Resolve explicit references first. A different or unknown card must
    // never silently fall back to the most recently filled slot.
    const numbers = [...text.matchAll(/(?:feld|station|schritt)\s*(\d+)/gi)];
    const clean = value => value.toLowerCase().replace(/[^a-zäöüß0-9]+/g, " ").trim();
    let rest = " " + clean(text.replace(/(?:feld|station|schritt)\s*\d+/gi, "")) + " ";
    rest = rest.replace(/\bwarnstreik\b/g, "warnstreiks");
    const named = [];
    for (const entry of [...round.items].sort((a, b) => b.label.length - a.label.length)) {
      const label = " " + clean(entry.label) + " ";
      if (rest.includes(label)) {
        named.push(entry);
        rest = rest.replace(label, " ");
      }
    }
    rest = rest.replace(/\b(warum|wieso|weshalb|ist|passt|passen|hier|das|diese|meine|die|der|den|zuordnung|wortkarte|karte|nicht|richtig|falsch|in|zu|auf|bei|an|im|erkläre|mir|bitte|gesetzt|zugeordnet)\b/g, "").trim();
    const key = numbers.length ? "s" + numbers[0][1] : named[0]?.key || placement.value;
    const item = round.items.find(entry => entry.key === key);
    if (rest || numbers.length > 1 || named.length > 1 || (numbers.length && named.length && named[0].key !== key)) {
      return { text: "Welche Zuordnung meinst du? Wähle eine einzelne gesetzte Karte oder nenne die Feldnummer." };
    }
    if (!item || (round.selected && !placement.value)) {
      return { text: round.selected ? `Setze „${round.selected}“ zuerst in ein Feld oder wähle eine bereits gesetzte Karte.` :
        "Setze zuerst eine Wortkarte ins Diagramm oder wähle eine belegte Station aus." };
    }
    placement.value = item.key;
    updatePracticeLabel();
    const notes = window.TARIFF_FLOW_ERROR_FEEDBACK;
    const target = notes[item.key];
    const card = notes[item.origin];
    const reason = target.contrasts?.[item.card] || target.reason;
    const contrast = item.correct || target.contrasts?.[item.card] ? "" :
      `\n\n„${item.label}“ hat eine andere Funktion. ${window.TARIFF_FLOW_LEARNING[item.origin].why}`;
    const evidence = item.correct ? [target] : [target, card];
    return {
      kind: "Spielmodell", lesson: item.key,
      text: `Feld ${item.number} · „${item.label}“ passt${item.correct ? "" : " nicht"}. ${reason}${contrast}`,
      sources: [...new Set(evidence.flatMap(note => [note.source, note.extraSource]).filter(Boolean))]
    };
  }

  function answerQuestion(question, action = "question") {
    if (getMode() !== "learn" || askPanel.hidden) return;
    const text = question.trim();
    if (!text) return;
    if (action === "question" && learning.handle(text)) return;
    const asksPlacement = action === "why" || action === "question" && /\b(passt|passen|zuordnung|zugeordnet|falsch|richtig|feld|station|karte|wortkarte|schritt)\b/i.test(text);
    let result;
    if (action === "hint") {
      const key = document.querySelector(".slot.is-focus-target")?.dataset.key;
      result = { lesson: key, text: window.TARIFF_FLOW_LEARNING[key]?.question || "Alle Stationen sind belegt." };
    } else if (action === "review") result = { text: bubble.textContent };
    else if (asksPlacement) result = explain(action === "why" ? "" : text);
    else result = window.ToniWissen.answer(text);
    if (!result) return;
    displayAnswer(result, text);
  }

  function displayAnswer(result, text = "") {
    if (getMode() !== "learn" || askPanel.hidden) return;
    questionEl.textContent = text;
    questionEl.hidden = !text;
    const lesson = result.lesson || learning.topic(result.title);
    learning.offer(lesson);
    placementAnswer = Boolean(lesson || result.exercise);
    window.ToniWissen.display(result, answerEl, sourceEl, choices, title => {
      answerQuestion(title);
      inputEl.focus({ preventScroll: true });
    });
    setMotion("explaining", 3800);
    answerEl.scrollIntoView({ block: "nearest" });
  }

  for (const control of [practice, find(".t-retry")]) {
    control.addEventListener("click", () => {
      if (getMode() !== "learn" || askPanel.hidden) return;
      learning.handle(control === practice ? "Karte üben" : "Wiederholen");
      answerEl.focus({ preventScroll: true });
    });
  }
  placement.addEventListener("change", () => {
    if (getMode() !== "learn") return;
    updatePracticeLabel();
    clearAnswer(intro);
  });
  window.addEventListener("tarif-toni:selection", syncPlacement);

  function updateLabels() {
    const label = getMode() === "learn" ? "Toni fragen" : "Motivation";
    opener.querySelector("small").textContent = label;
    toggle.textContent = askPanel.hidden ? label : "Chat schließen";
    character.setAttribute("aria-label", preferences.minimized ? "Tarif Toni vergrößern" : toggle.textContent);
    for (const button of [character, opener, toggle]) {
      button.setAttribute("aria-expanded", String(!askPanel.hidden));
    }
  }

  function setChat(open, trigger) {
    if (open) returnFocus = trigger;
    if (!open && askPanel.hidden) return;
    if (!open) resetChat(false);
    else syncPlacement();
    askPanel.hidden = !open;
    dock.classList.toggle("is-asking", open);
    updateLabels();
    layout();
    if (open) {
      setMotion("attention");
      dock.scrollIntoView({ block: "nearest" });
      (formEl.hidden ? toggle : inputEl).focus({ preventScroll: true });
    } else if (!preferences.hidden) {
      (returnFocus?.getClientRects().length ? returnFocus : character).focus();
    }
  }

  function layout() {
    const mini = compact.matches && !dock.hasAttribute("data-local-only") && askPanel.hidden && !preferences.hidden && !preferences.minimized;
    opener.hidden = !mini;
    root.hidden = mini || preferences.hidden;
    restore.hidden = !preferences.hidden;
    if (robot && !finale.contains(robot)) (mini ? find(".t-mini") : character).append(robot);
  }

  function emitState() {
    window.dispatchEvent(new CustomEvent("tarif-toni:state", { detail: { enabled: !preferences.hidden } }));
  }

  function syncPreferences() {
    if (preferences.hidden || preferences.minimized) setChat(false);
    root.classList.toggle("is-minimized", preferences.minimized);
    dock.classList.toggle("is-minimized", preferences.minimized);
    dock.classList.toggle("is-hidden", preferences.hidden);
    dock.dataset.theme = preferences.theme;
    for (const button of dock.querySelectorAll("[data-color]")) {
      button.setAttribute("aria-pressed", String(button.dataset.color === preferences.theme));
    }
    pauseButton.innerHTML = preferences.paused
      ? '<svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16"><path fill="currentColor" d="M3 1L14 8L3 15Z"/></svg>'
      : '<svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16"><path stroke="currentColor" stroke-width="3" d="M5 2V14M11 2V14"/></svg>';
    pauseButton.title = preferences.paused ? "Animation fortsetzen" : "Animation pausieren";
    pauseButton.setAttribute("aria-label", pauseButton.title);
    updateLabels();
    layout();
    syncMotion();
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(preferences)); }
    catch { /* Keep the in-memory preferences for this session. */ }
    emitState();
  }

  function enable(enabled) {
    preferences.hidden = !enabled;
    if (enabled) preferences.minimized = false;
    syncPreferences();
    if (enabled) setMotion("greeting", 2600);
  }

  for (const button of [character, opener, toggle]) {
    button.addEventListener("click", () => {
      if (preferences.minimized) {
        enable(true);
        (opener.hidden ? character : opener).focus();
      } else setChat(askPanel.hidden, button);
    });
    button.addEventListener("pointerenter", () => {
      if (["neutral", "sleep"].includes(dock.dataset.motion)) setMotion("attention");
    });
  }
  dock.addEventListener("keydown", event => {
    if (event.key === "Escape" && !askPanel.hidden) {
      event.stopPropagation();
      setChat(false);
    }
  });
  dock.addEventListener("pointerdown", () => setMotion("attention"), { passive: true });
  dock.addEventListener("click", event => {
    const button = event.target.closest("button");
    if (!button) return;
    if (button.dataset.color) preferences.theme = button.dataset.color;
    else if (button.dataset.toniAction === "pause") preferences.paused = !preferences.paused;
    else if (button.dataset.toniAction === "minimize") preferences.minimized = true;
    else if (button.dataset.toniAction === "hide") preferences.hidden = true;
    else return;
    syncPreferences();
    if (preferences.hidden) restore.focus();
    else if (preferences.minimized) character.focus();
    else if (button.dataset.color) setMotion("joy");
  });
  restore.addEventListener("click", () => {
    enable(true);
    (opener.hidden ? character : opener).focus();
  });

  formEl.addEventListener("submit", event => {
    event.preventDefault();
    answerQuestion(inputEl.value);
    inputEl.value = "";
  });
  for (const [button, action] of [[hint, "hint"], [review, "review"], [why, "why"]]) {
    button.addEventListener("click", () => answerQuestion(button.textContent, action));
  }

  window.addEventListener("tarif-toni:request-state", emitState);
  window.addEventListener("tarif-toni:set-enabled", event => enable(Boolean(event.detail?.enabled)));
  window.addEventListener("tarif-toni:reset", () => resetChat());
  window.addEventListener("tarif-toni:progress", event => {
    if (getMode() !== "learn" || !event.detail) return;
    syncPlacement();
    showProgress(event.detail);
  });
  window.addEventListener("tarif-toni:react", event => {
    if (getMode() !== "learn") return;
    const type = event.detail?.type;
    if (type === "correct" || type === "wrong") {
      const round = window.getToniRound?.();
      const item = round?.items.find(entry => entry.key === round.lastPlacement);
      if (item && item.correct === (type === "correct")) learning.record(item.key, item.correct);
    }
    if (preferences.hidden || preferences.minimized) return;
    if (type === "correct") setMotion("joy");
    if (type === "wrong") setMotion("error", 2500);
    if (type === "complete" && robot && document.querySelector("#finalOverlay.open")) {
      finale.dataset.theme = preferences.theme;
      finale.dataset.motion = "success";
      finale.classList.toggle("is-still", preferences.paused);
      finale.append(robot);
      setMotion("success", 3500);
    }
  });
  new MutationObserver(() => {
    if (!document.querySelector("#finalOverlay.open") && robot && finale.contains(robot)) {
      robot.remove();
      layout();
    }
  }).observe(document.getElementById("finalOverlay"), { attributes: true, attributeFilter: ["class"] });

  if ("IntersectionObserver" in window) {
    new IntersectionObserver(([entry]) => {
      if (visible === entry.isIntersecting) return;
      visible = entry.isIntersecting;
      syncMotion();
    }).observe(dock);
  }
  compact.addEventListener("change", layout);
  // Programmatic mode changes and user clicks use the same synchronous reset.
  // A mismatched mode indicator must also fail closed until both agree.
  const modeObserver = new MutationObserver(() => {
    if (find(".t-actions").hidden !== (getMode() === "exam")) resetChat();
  });
  modeObserver.observe(document.documentElement, { attributeFilter: ["data-game-mode"] });
  document.querySelectorAll(".mode-option").forEach(button =>
    modeObserver.observe(button, { attributeFilter: ["class"] }));
  document.addEventListener("visibilitychange", () => {
    syncMotion();
    finale.classList.toggle("is-still", document.hidden || preferences.paused);
  });
  window.addEventListener("pagehide", () => resetChat(false));
  resetChat();
  syncPreferences();
  setMotion("greeting", 2600);
})();

(() => {
  "use strict";

  if (window.__tarifToniLoaded) return;
  window.__tarifToniLoaded = true;

  const STORAGE_KEY = "tarif-toni-preferences";
  const DEFAULT_SOURCE_URL = "https://www.bpb.de/";
  const ALLOWED_SOURCE_HOSTS = new Set(["www.bpb.de", "bpb.de"]);
  const dock = document.getElementById("toniDock");
  const compact = matchMedia("(max-width: 720px)");
  const themes = { blue: "Classic Blue", red: "Dark Red", violet: "Neon Violet" };
  const preferences = loadPreferences();
  let activeAiController = null;
  let aiPending = false;
  let motionTimer;
  let sleepTimer;
  let returnFocus;
  let visible = true;
  let lastProgress = 0;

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
        <p class="tarif-toni__answer" role="status" aria-atomic="true"></p>
        <a class="tarif-toni__source" target="_blank" rel="noopener noreferrer"></a>
        <div class="t-actions">
          <button type="button" class="t-hint">Denkfrage zum Schritt</button>
          <button type="button" class="t-review">Mein Fortschritt</button>
        </div>
        <form class="tarif-toni__form">
          <input class="tarif-toni__input" type="text" maxlength="240" autocomplete="off" placeholder="Kurze Frage an Toni" aria-label="Kurze Frage an Tarif Toni" aria-describedby="tarifToniAiNotice" required>
          <button class="tarif-toni__send" type="submit">Fragen</button>
        </form>
        <p class="tarif-toni__notice" id="tarifToniAiNotice">Die kostenlose KI kann antworten. Sie kann Fehler machen. Gib keine persönlichen Daten ein.</p>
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
  const sendButton = root.querySelector(".tarif-toni__send");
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
    if (aiPending && name !== "thinking") return;
    if (preferences.paused && name !== "thinking") name = "neutral";
    clearTimeout(motionTimer);
    clearTimeout(sleepTimer);
    dock.dataset.motion = name;
    if (name === "thinking" || name === "sleep" || dock.classList.contains("is-still")) return;
    if (name !== "neutral") motionTimer = setTimeout(() => setMotion("neutral"), duration);
    else sleepTimer = setTimeout(() => setMotion("sleep"), 60000);
  }

  function syncMotion() {
    const still = preferences.paused || preferences.hidden || preferences.minimized || document.hidden || !visible;
    const wasStill = dock.classList.contains("is-still");
    dock.classList.toggle("is-still", still);
    if (still) {
      if (!aiPending) dock.dataset.motion = "neutral";
      clearTimeout(motionTimer);
      clearTimeout(sleepTimer);
    } else if (wasStill && !aiPending) setMotion("neutral");
  }

  function showProgress({ correct, total, comparison }) {
    lastProgress = correct;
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
    hint.disabled = aiPending || comparison || correct === total;
  }

  function resetChat(resetProgress = true) {
    cancelAiRequest();
    inputEl.value = "";
    questionEl.textContent = "";
    questionEl.hidden = true;
    sourceEl.removeAttribute("href");
    sourceEl.textContent = "";
    const exam = getMode() === "exam";
    find(".t-actions").hidden = exam;
    const notice = find(".tarif-toni__notice");
    notice.hidden = exam;
    if (!getAiApiUrl()) notice.textContent = "Diese Version nutzt ausschließlich das lokale Unterrichtsmaterial.";
    inputEl.placeholder = exam ? "Motivation anfordern" : "Kurze Frage an Toni";
    if (exam) {
      answerQuestion("");
      bubble.textContent = "Du schaffst das. Im Prüfungsmodus bleibe ich neutral.";
    } else {
      answerEl.textContent = "Stell mir eine Frage oder hol dir einen Denkanstoß zur nächsten offenen Station.";
      if (resetProgress) showProgress({ correct: 0, total: document.querySelectorAll(".slot").length });
    }
    updateLabels();
    setMotion("neutral");
  }

  function getKnowledge() {
    return Array.isArray(window.TARIFF_TONI_KNOWLEDGE) ? window.TARIFF_TONI_KNOWLEDGE : [];
  }

  function getSafeSource(source) {
    if (!source || typeof source.url !== "string") return { label: "bpb-Quellen im Spiel", url: DEFAULT_SOURCE_URL };
    try {
      const url = new URL(source.url, window.location.href);
      if (url.protocol === "https:" && ALLOWED_SOURCE_HOSTS.has(url.hostname)) {
        return { label: source.label || "bpb-Quellen im Spiel", url: url.href };
      }
    } catch {
      // Fallback below keeps Toni usable if source data is malformed.
    }
    return { label: "bpb-Quellen im Spiel", url: DEFAULT_SOURCE_URL };
  }

  function normalizeText(text) {
    return String(text || "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");
  }

  function scoreKnowledge(entry, question) {
    const normalizedQuestion = normalizeText(question);
    return (entry.keywords || []).reduce((score, keyword) => {
      return normalizedQuestion.includes(normalizeText(keyword)) ? score + 1 : score;
    }, 0);
  }

  function getFocusedStepTip() {
    if (getMode() !== "learn") return "";
    const key = document.querySelector(".slot.is-focus-target")?.dataset.key;
    return window.TARIFF_FLOW_LEARNING?.[key]?.question || "";
  }

  function findSourceTip(question) {
    const match = getKnowledge()
      .map(entry => ({ entry, score: scoreKnowledge(entry, question) }))
      .sort((a, b) => b.score - a.score).find(item => item.score > 0)?.entry;
    return {
      text: match?.tip || getFocusedStepTip() || "Wähle für deine Frage einen Begriff aus der Tarifrunde.",
      source: match
    };
  }

  function setSource(source, prefix = "Quelle") {
    const safeSource = getSafeSource(source);
    sourceEl.textContent = `${prefix}: ${safeSource.label}`;
    sourceEl.href = safeSource.url;
  }

  function showLocalTip(result, reason = "") {
    if (getMode() !== "learn") return;
    answerEl.textContent = reason ? `${reason} ${result.text}` : result.text;
    setSource(result.source, "Lokaler Quellentipp");
  }

  function getAiApiUrl() {
    if (dock.hasAttribute("data-local-only")) return "";
    const configured = typeof window.TARIF_TONI_API_URL === "string" ? window.TARIF_TONI_API_URL.trim() : "";
    if (configured) return configured;
    return /^https?:$/.test(window.location.protocol) ? "/api/tarif-toni-chat" : "";
  }

  function cancelAiRequest() {
    activeAiController?.abort();
    activeAiController = null;
    aiPending = false;
    review.disabled = false;
    hint.disabled = !getFocusedStepTip();
    formEl.removeAttribute("aria-busy");
    if (dock.dataset.motion === "thinking") setMotion("neutral");
    sendButton.disabled = false;
    inputEl.removeAttribute("aria-busy");
  }

  async function requestAiAnswer(question, localResult) {
    if (getMode() !== "learn") return;
    const apiUrl = getAiApiUrl();
    if (!apiUrl) {
      showLocalTip(localResult);
      setMotion("explaining", 3600);
      return;
    }

    aiPending = true;
    setMotion("thinking");
    review.disabled = true;
    hint.disabled = true;
    formEl.setAttribute("aria-busy", "true");
    sendButton.disabled = true;
    inputEl.setAttribute("aria-busy", "true");
    answerEl.textContent = "Tarif Toni prüft die Quellen und denkt kurz nach.";
    const controller = new AbortController();
    activeAiController = controller;
    const timeout = window.setTimeout(() => controller.abort(), 25_000);

    try {
      const response = await fetch(apiUrl, {
        method: "POST",
        signal: controller.signal,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: question, mode: "learn" })
      });
      const data = await response.json().catch(() => ({}));
      if (activeAiController !== controller) return;
      if (getMode() !== "learn") return;
      if (!response.ok || typeof data.reply !== "string" || !data.reply.trim()) throw new Error("AI unavailable");
      answerEl.textContent = data.reply.trim().slice(0, 900);
      setSource(data.source, data.kind === "ai" ? "KI-Antwort auf Basis von" : "Lokaler Quellentipp");
    } catch {
      // Explicit cancellation invalidates this request; a timeout keeps it current.
      if (activeAiController !== controller) return;
      showLocalTip(localResult, "Die kostenlose KI ist gerade nicht erreichbar.");
    } finally {
      window.clearTimeout(timeout);
      if (activeAiController === controller) {
        cancelAiRequest();
        if (getMode() === "learn") setMotion("explaining", 3600);
      }
    }
  }

  function answerQuestion(question) {
    if (getMode() === "exam") {
      cancelAiRequest();
      answerEl.textContent = "Im Prüfungsmodus bleibt die KI aus. Nimm dir Zeit. Du schaffst das!";
      sourceEl.textContent = "Prüfungsmodus: keine KI-Anfrage";
      sourceEl.removeAttribute("href");
      return;
    }
    const text = question.trim();
    if (!text || aiPending || askPanel.hidden) return;
    questionEl.textContent = text;
    questionEl.hidden = false;
    sourceEl.removeAttribute("href");
    sourceEl.textContent = "";
    requestAiAnswer(text, findSourceTip(text));
  }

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
    if (!open && aiPending) resetChat(false);
    askPanel.hidden = !open;
    dock.classList.toggle("is-asking", open);
    updateLabels();
    layout();
    if (open) {
      setMotion("attention");
      dock.scrollIntoView({ block: "nearest" });
      inputEl.focus({ preventScroll: true });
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
    if (aiPending) return;
    answerQuestion(inputEl.value);
    inputEl.value = "";
  });
  for (const button of [hint, review]) {
    button.addEventListener("click", () => {
      if (getMode() !== "learn" || aiPending || askPanel.hidden) return;
      questionEl.hidden = true;
      questionEl.textContent = "";
      answerEl.textContent = button === review ? bubble.textContent : getFocusedStepTip();
      sourceEl.removeAttribute("href");
      sourceEl.textContent = button === review ? "Aktuelle Runde" : "Denkfrage aus dem Unterrichtsmaterial";
      setMotion("explaining", 3800);
    });
  }

  window.addEventListener("tarif-toni:request-state", emitState);
  window.addEventListener("tarif-toni:set-enabled", event => enable(Boolean(event.detail?.enabled)));
  window.addEventListener("tarif-toni:reset", resetChat);
  window.addEventListener("tarif-toni:progress", event => {
    if (getMode() !== "learn" || !event.detail) return;
    if ((event.detail.correct !== lastProgress || event.detail.comparison) && !sourceEl.hasAttribute("href") && !aiPending) {
      answerEl.textContent = event.detail.comparison ? "Nutze die Fragezeichen an den Stationen zum Vergleichen." : "Wie kann ich dir beim nächsten Schritt helfen?";
      sourceEl.textContent = "";
    }
    showProgress(event.detail);
  });
  window.addEventListener("tarif-toni:react", event => {
    if (getMode() !== "learn" || preferences.hidden || preferences.minimized) return;
    const type = event.detail?.type;
    if (type === "correct") setMotion("joy");
    if (type === "wrong") setMotion("error", 2500);
    if (type === "complete" && robot && document.querySelector("#finalOverlay.open")) {
      if (aiPending) resetChat(false);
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

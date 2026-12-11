(() => {
  "use strict";

  if (window.__tarifToniLoaded) return;
  window.__tarifToniLoaded = true;

  const STORAGE_KEY = "tarif-toni-preferences";
  const DEFAULT_SOURCE_URL = "https://www.bpb.de/";
  const ALLOWED_SOURCE_HOSTS = new Set(["www.bpb.de", "bpb.de", "www.bmas.de", "www.igmetall.de", "www.gesetze-im-internet.de", "www.bundesarbeitsgericht.de"]);
  const root = document.createElement("aside");
  root.className = "tarif-toni";
  root.dataset.motion = "idle";
  root.setAttribute("aria-label", "Tarif Toni, digitaler Lernbegleiter");
  root.innerHTML = `
    <section class="tarif-toni__ask" aria-label="Tarif Toni fragen" hidden>
      <header><div><strong>Tarif Toni</strong><small id="toniStatus" role="status"></small></div>
        <button id="toniSettings" aria-expanded="false" aria-controls="toniOptions">Optionen</button>
        <button id="toniClose" aria-label="Chat minimieren">−</button>
      </header>
      <div id="toniOptions" hidden>
        <button id="toniClear">Verlauf löschen</button>
        <label>Erklärung <select id="toniDepth"></select></label>
        <label>Impulse <select id="toniFrequency"></select></label>
        <label><input id="toniVoice" type="checkbox"> Sprache aktivieren</label>
        <small>Nur auf Knopfdruck. Je nach Browser können Audio oder Text an externe Sprachdienste gehen. Ohne Unterstützung bleibt die Texteingabe.</small>
        <div id="toniPlayback" hidden>
          <label>Stimme <select id="toniVoices"></select></label>
          <label>Tempo <input id="toniSpeed" type="range" min="0.6" max="1.5" step="0.1" value="1"></label>
        </div>
        <strong>Lerngedächtnis auf diesem Gerät</strong>
        <div id="toniStats"></div>
        <button id="toniReset">Lerngedächtnis zurücksetzen</button>
      </div>
      <div id="toniStream" tabindex="0" aria-label="Gesprächsverlauf" role="region">
        <div id="toniLog">
          <p class="tarif-toni__answer" role="status" aria-live="polite"></p>
          <a class="tarif-toni__source" target="_blank" rel="noopener noreferrer"></a>
        </div>
      </div>
      <div id="toniActions">
        <div id="toniSuggestions"></div>
        <button id="toniKnown">Verstanden</button>
        <button id="toniAI">KI fragen</button>
        <button id="toniRead" hidden>Vorlesen</button>
      </div>
      <button id="toniCancel" hidden>Anfrage abbrechen</button>
      <p class="tarif-toni__notice" id="tarifToniAiNotice">„KI fragen“ sendet nur eine Themenfrage an OpenRouter Free. Sie kann Fehler machen. Gib keine persönlichen Daten ein. Keine Rechtsberatung.</p>
      <small id="toniAudioStatus" role="status"></small>
      <form class="tarif-toni__form">
        <input class="tarif-toni__input" type="text" maxlength="240" autocomplete="off" placeholder="Deine Frage …" aria-label="Kurze Frage an Tarif Toni" aria-describedby="tarifToniAiNotice">
        <button id="toniMic" type="button" aria-label="Mikrofon starten oder stoppen" hidden>Mikro</button>
        <button class="tarif-toni__send" type="submit">Fragen</button>
      </form>
    </section>
    <div class="tarif-toni__tools" aria-label="Tarif Toni steuern">
      <button class="tarif-toni__tool" data-toni-action="pause" type="button" title="Animation pausieren" aria-label="Animation pausieren">Ⅱ</button>
      <button class="tarif-toni__tool" data-toni-action="minimize" type="button" title="Tarif Toni minimieren" aria-label="Tarif Toni minimieren">−</button>
      <button class="tarif-toni__tool" data-toni-action="hide" type="button" title="Tarif Toni ausblenden" aria-label="Tarif Toni ausblenden">×</button>
    </div>
    <button class="tarif-toni__character" type="button" aria-label="Tarif Toni fragen">
      <svg class="tarif-toni__svg" viewBox="0 0 160 190" aria-hidden="true">
        <defs>
          <linearGradient id="toniMetal" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stop-color="#173d68"/><stop offset=".42" stop-color="#071a34"/>
            <stop offset=".72" stop-color="#0a2b4e"/><stop offset="1" stop-color="#020b1a"/>
          </linearGradient>
          <linearGradient id="toniChrome" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stop-color="#bff8ff"/><stop offset=".22" stop-color="#1288bf"/>
            <stop offset=".55" stop-color="#051a35"/><stop offset=".82" stop-color="#62ecff"/><stop offset="1" stop-color="#06274b"/>
          </linearGradient>
          <radialGradient id="toniEye"><stop offset=".2" stop-color="#fff"/><stop offset=".62" stop-color="#dffcff"/><stop offset="1" stop-color="#47dfff"/></radialGradient>
          <filter id="toniGlow"><feGaussianBlur stdDeviation="2.2" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
        </defs>
        <g class="tarif-toni__shell">
          <g class="tarif-toni__leg-left"><path d="M59 145 Q55 158 51 170" fill="none" stroke="url(#toniChrome)" stroke-width="9" stroke-linecap="round"/><path d="M38 174 Q52 164 64 174 Q61 183 40 182Z" fill="url(#toniMetal)" stroke="#45dcff" stroke-width="2"/></g>
          <g class="tarif-toni__leg-right"><path d="M101 145 Q105 158 109 170" fill="none" stroke="url(#toniChrome)" stroke-width="9" stroke-linecap="round"/><path d="M96 174 Q109 164 123 174 Q120 183 98 182Z" fill="url(#toniMetal)" stroke="#45dcff" stroke-width="2"/></g>
          <g class="tarif-toni__arm-left"><path d="M39 88 Q18 95 19 119 Q18 132 29 136" fill="none" stroke="url(#toniChrome)" stroke-width="9" stroke-linecap="round"/><circle cx="29" cy="138" r="8" fill="url(#toniMetal)" stroke="#45dcff" stroke-width="2"/></g>
          <g class="tarif-toni__arm-right"><path d="M121 88 Q142 95 141 119 Q142 132 131 136" fill="none" stroke="url(#toniChrome)" stroke-width="9" stroke-linecap="round"/><circle cx="131" cy="138" r="8" fill="url(#toniMetal)" stroke="#45dcff" stroke-width="2"/></g>
          <rect x="38" y="22" width="84" height="132" rx="42" fill="url(#toniMetal)" stroke="url(#toniChrome)" stroke-width="8"/>
          <rect x="47" y="31" width="66" height="114" rx="33" fill="none" stroke="#21ddff" stroke-width="2.5" filter="url(#toniGlow)" opacity=".92"/>
          <path d="M57 46 V32 Q57 8 80 8 Q103 8 103 32 V44" fill="none" stroke="url(#toniChrome)" stroke-width="9" stroke-linecap="round"/>
          <path d="M59 47 V31 Q59 12 80 12 Q101 12 101 31 V44" fill="none" stroke="#21ddff" stroke-width="2" filter="url(#toniGlow)"/>
          <g>
            <ellipse cx="65" cy="76" rx="20" ry="24" fill="url(#toniEye)" stroke="#0b82bb" stroke-width="3"/>
            <ellipse cx="95" cy="76" rx="20" ry="24" fill="url(#toniEye)" stroke="#0b82bb" stroke-width="3"/>
            <g class="tarif-toni__eye"><circle cx="68" cy="77" r="8" fill="#04162d"/><circle cx="71" cy="73" r="2.5" fill="#fff"/></g>
            <g class="tarif-toni__eye"><circle cx="98" cy="77" r="8" fill="#04162d"/><circle cx="101" cy="73" r="2.5" fill="#fff"/></g>
            <path class="tarif-toni__lid" d="M47 62 Q65 52 82 63 M79 63 Q96 52 113 62" fill="none" stroke="#071b34" stroke-width="6" stroke-linecap="round"/>
          </g>
          <g class="toni-mouth"><path d="M58 108 Q80 128 102 108 Q98 137 80 137 Q62 137 58 108Z" fill="#020b17" stroke="#28dfff" stroke-width="2"/>
          <path d="M66 116 Q80 124 94 116" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/>
          </g><g filter="url(#toniGlow)">
            <rect x="103" y="111" width="22" height="27" rx="5" fill="#9f1028" stroke="#ff7890" stroke-width="2"/>
            <path d="M108 131 L114 117 L120 131 M110 126 H118" fill="none" stroke="#fff" stroke-width="1.8" stroke-linejoin="round"/>
          </g>
          <path d="M48 142 Q80 155 112 142" fill="none" stroke="#42e6ff" stroke-width="3" filter="url(#toniGlow)"/>
        </g>
      </svg>
    </button>`;
  document.getElementById("toniDock").append(root);

  const restore = document.createElement("button");
  restore.className = "tarif-toni__restore";
  restore.type = "button";
  restore.hidden = true;
  restore.title = "Tarif Toni wieder einblenden";
  restore.setAttribute("aria-label", "Tarif Toni wieder einblenden");
  restore.textContent = "T";
  document.getElementById("toniDock").append(restore);

  const character = root.querySelector(".tarif-toni__character");
  const bubble = document.createElement("div");
  bubble.className = "toni-nudge tarif-toni__bubble";
  bubble.setAttribute("role", "status");
  document.getElementById("feedback").after(bubble);
  const askPanel = root.querySelector(".tarif-toni__ask");
  const answerEl = root.querySelector(".tarif-toni__answer");
  const formEl = root.querySelector(".tarif-toni__form");
  const inputEl = root.querySelector(".tarif-toni__input");
  const sendButton = root.querySelector(".tarif-toni__send");
  const sourceEl = root.querySelector(".tarif-toni__source");
  const pauseButton = root.querySelector('[data-toni-action="pause"]');
  function loadPreferences() {
    try { return { paused: false, minimized: false, hidden: false, ...JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}") }; }
    catch { return { paused: false, minimized: false, hidden: false }; }
  }

  function savePreferences() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(preferences)); }
    catch { /* Toni remains usable when storage is unavailable. */ }
  }

  function getMode() {
    return learning.ctx.mode === "learn" && document.querySelector('.mode-option.active')?.dataset.mode === "learn" ? "learn" : "exam";
  }

  const byId = id => root.querySelector("#" + id);
  const dock = document.getElementById("toniDock");
  const memory = window.ToniMemory;
  const learning = window.ToniLearning;
  const chat = window.createToniConversation(askPanel);
  const actor = window.createToniCharacter(root, bubble);
  const options = byId("toniOptions");
  const settings = byId("toniSettings");
  const ai = byId("toniAI");
  const cancel = byId("toniCancel");
  const depth = byId("toniDepth");
  const frequency = byId("toniFrequency");
  const known = byId("toniKnown");
  const speech = window.createToniSpeech(askPanel, actor.state, () => !askPanel.hidden && getMode() === "learn");
  const preferences = loadPreferences();
  const { getAiApiUrl, cancelAiRequest, requestAiAnswer, pending } = window.createToniAI({
    getMode, showLocalTip, setSource, refresh, actor, root, chat, inputEl, sendButton, answerEl
  });
  let current, opener;
  memory.depths.forEach(value => depth.add(new Option(value)));
  memory.frequencies.forEach(value => frequency.add(new Option(value)));
  depth.onchange = () => { memory.data.depth = depth.value; memory.save(); };
  frequency.onchange = () => { memory.data.frequency = frequency.value; memory.save(); actor.reset(); };

  function showOptions(open) {
    options.hidden = !open;
    settings.setAttribute("aria-expanded", String(open));
    if (!open) return;
    depth.value = memory.data.depth;
    frequency.value = memory.data.frequency;
    const stats = byId("toniStats");
    stats.textContent = (memory.writable ? "" : "Speicherung nicht verfügbar. ") + memory.data.completed + " abgeschlossene Lernrunden";
    for (const [id, t] of Object.entries(memory.data.topics)) {
      const row = document.createElement("p");
      row.textContent = window.TARIFF_FLOW_LEARNING[id].title + " · " + t.right + " richtig, " + t.wrong + " Fehler, " + t.hints + " Hilfen" +
        (t.understood ? " · verstanden" : "") + (t.gap ? " · wiederholen" : "");
      stats.append(row);
    }
    options.scrollTop = 0;
  }
  settings.onclick = () => showOptions(options.hidden);
  function refresh() {
    const exam = getMode() === "exam";
    const ctx = learning.ctx;
    settings.hidden = byId("tarifToniAiNotice").hidden = exam;
    byId("toniActions").hidden = exam || pending();
    cancel.hidden = !pending();
    ai.title = current?.prompt || "";
    ai.hidden = !current?.prompt || !getAiApiUrl();
    known.hidden = !current?.id;
    byId("toniStatus").textContent = exam ? "Prüfung · nur Bedienhilfe" :
      pending() ? "OpenRouter Free · denkt nach …" : (navigator.onLine ? "Lernmodus" : "Offline") + " · " + ctx.score + " von " + ctx.total + " richtig";
    const bar = byId("toniSuggestions");
    bar.replaceChildren();
    if (!exam) {
      const choices = current?.options || (current?.id ? ["Einfacher", "Beispiel", "Übungsfrage", "Hintergrund"] :
        [ctx.type === "wrong" ? "Warum ist das falsch?" : ctx.cardId ? "Meine Karte" : "Tipp", "Was ist ein Warnstreik?", "Schrittweise"]);
      if (!current?.options && learning.review()) choices.push("Wiederholen");
      for (const label of choices) {
        const button = document.createElement("button");
        button.textContent = label;
        button.onclick = () => { answerQuestion(label); inputEl.focus(); };
        bar.append(button);
      }
    }
    chat.scroll();
  }
  function reset() {
    cancelAiRequest();
    speech.reset();
    byId("toniSpeed").value = "1";
    chat.clear();
    learning.clear();
    current = null;
    inputEl.value = "";
    byId("toniStats").replaceChildren();
    depth.selectedIndex = frequency.selectedIndex = 0;
    showOptions(false);
    actor.reset();
    if (getMode() === "exam") answerQuestion("Bedienung");
    else answerEl.textContent = "Hallo! Wähle eine Karte oder frag mich nach einem Begriff. Ich gebe dir zuerst einen Denkanstoß.";
    refresh();
  }
  byId("toniClear").onclick = () => { reset(); inputEl.focus(); };
  byId("toniReset").onclick = () => {
    memory.reset();
    reset();
    answerEl.textContent = memory.writable ? "Lerngedächtnis und Verlauf gelöscht." : "Der Browser blockiert den Speicherzugriff.";
    inputEl.focus();
  };
  known.onclick = () => {
    if (!current?.id || getMode() === "exam") return;
    memory.record(current.id, "understood");
    known.hidden = true;
    actor.state("delighted", 1800);
    byId("toniStatus").textContent = "Als verstanden gespeichert";
  };
  function answerQuestion(question) {
    if (!question.trim() || pending()) return;
    speech.stop();
    if (getMode() === "exam") {
      answerEl.textContent = "Im Prüfungsmodus bleibt die KI aus. Wähle eine Karte und dann ein Feld. Mit „Prüfen“ gibst du die vollständig belegte Aufgabe ab.";
      sourceEl.textContent = "Prüfungsmodus: keine KI-Anfrage";
      sourceEl.removeAttribute("href");
      return;
    }
    chat.ask(question.trim());
    current = learning.answer(question.trim());
    if (current.source) showLocalTip(current);
    else answerEl.textContent = current.text;
    actor.state("explaining", 3600);
    refresh();
  }
  ai.onclick = () => {
    if (!current?.prompt || pending() || getMode() !== "learn") return;
    speech.stop();
    chat.ask(current.prompt);
    if (chat.cache.has(current.prompt)) {
      const cached = chat.cache.get(current.prompt);
      answerEl.textContent = cached.reply;
      setSource(cached.source, "KI-Antwort aus dem Sitzungsspeicher");
      refresh();
    } else if (!navigator.onLine) {
      showLocalTip(current, "Offline – ich nutze das Unterrichtsmaterial.");
      refresh();
    } else requestAiAnswer(current.prompt, current);
  };
  cancel.onclick = () => { cancelAiRequest(); inputEl.focus(); };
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

  function setSource(source, prefix = "Quelle") {
    const safeSource = getSafeSource(source);
    sourceEl.textContent = `${prefix}: ${safeSource.label}`;
    sourceEl.href = safeSource.url;
  }

  function showLocalTip(result, reason = "") {
    answerEl.textContent = reason ? `${reason} ${result.text}` : result.text;
    setSource(result.source, "Lokaler Quellentipp");
  }

  function setAskPanelOpen(open) {
    document.body.classList.toggle("toni-open", open);
    if (open) {
      opener = document.activeElement;
      document.body.append(root);
      actor.reset();
      actor.state("attentive");
    } else {
      cancelAiRequest();
      speech.stop();
      showOptions(false);
      actor.state("neutral");
      dock.append(root);
    }
    askPanel.hidden = !open;
    fitKeyboard();
    root.classList.toggle("is-asking", open);
    root.querySelector(".tarif-toni__tools").hidden = open;
    character.setAttribute("aria-expanded", String(open));
    refresh();
    character.tabIndex = open ? -1 : 0;
    if (open) inputEl.focus({ preventScroll: true });
    else if (opener?.isConnected) opener.focus({ preventScroll: true });
  }
  function minimize() {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches || !askPanel.animate) return setAskPanelOpen(false);
    speech.stop();
    cancelAiRequest();
    const animation = askPanel.animate([{ opacity: 1 }, { opacity: 0, translate: "0 8px" }], { duration: 150 });
    animation.onfinish = () => { if (!askPanel.hidden) setAskPanelOpen(false); };
  }
  byId("toniClose").onclick = minimize;
  function fitKeyboard() {
    if (askPanel.hidden || !window.visualViewport || innerWidth >= 960) return;
    root.style.setProperty("--toni-height", visualViewport.height + "px");
    root.style.setProperty("--toni-top", visualViewport.offsetTop + "px");
  }
  window.visualViewport?.addEventListener("resize", fitKeyboard);
  window.visualViewport?.addEventListener("scroll", fitKeyboard);
  root.onkeydown = event => {
    if (askPanel.hidden) return;
    if (event.key === "Escape") {
      event.stopPropagation();
      if (!options.hidden) { showOptions(false); settings.focus(); }
      else setAskPanelOpen(false);
    }
    if (event.key === "Tab" && matchMedia("(max-width:959px)").matches) {
      const items = [...askPanel.querySelectorAll("button,input,select,a[href],[tabindex]")].filter(el => el.offsetWidth && !el.disabled);
      if (event.target === (event.shiftKey ? items[0] : items.at(-1))) {
        event.preventDefault();
        (event.shiftKey ? items.at(-1) : items[0]).focus();
      }
    }
  };
  character.onclick = () => {
    if (preferences.minimized) { preferences.minimized = false; syncPreferences(); return; }
    setAskPanelOpen(askPanel.hidden);
  };
  formEl.onsubmit = event => {
    event.preventDefault();
    if (pending()) return;
    answerQuestion(inputEl.value);
    inputEl.value = "";
    inputEl.focus();
  };
  function emitState() {
    window.dispatchEvent(new CustomEvent("tarif-toni:state", { detail: { enabled: !preferences.hidden } }));
  }
  function syncPreferences() {
    root.hidden = preferences.hidden;
    restore.hidden = !preferences.hidden;
    root.classList.toggle("is-paused", preferences.paused);
    root.classList.toggle("is-minimized", preferences.minimized);
    pauseButton.textContent = preferences.paused ? "▶" : "Ⅱ";
    pauseButton.title = preferences.paused ? "Animation fortsetzen" : "Animation pausieren";
    pauseButton.setAttribute("aria-label", pauseButton.title);
    if (preferences.hidden || preferences.minimized) {
      if (!askPanel.hidden) setAskPanelOpen(false);
      actor.reset();
    }
    savePreferences();
    emitState();
  }
  root.querySelector(".tarif-toni__tools").onclick = e => {
    const action = e.target.closest("button")?.dataset.toniAction;
    if (action === "pause") preferences.paused = !preferences.paused;
    if (action === "minimize") preferences.minimized = true;
    if (action === "hide") preferences.hidden = true;
    syncPreferences();
  };
  restore.onclick = () => { preferences.hidden = preferences.minimized = false; syncPreferences(); };
  window.addEventListener("tarif-toni:set-enabled", event => {
    preferences.hidden = !event.detail.enabled;
    preferences.minimized = false;
    syncPreferences();
  });
  window.addEventListener("tarif-toni:request-state", emitState);
  window.addEventListener("tarif-toni:context", event => {
    const detail = event.detail;
    learning.update(detail);
    if (detail.type === "reset") reset();
    else {
      if (pending()) cancelAiRequest();
      current = null;
      refresh();
      actor.react(detail);
    }
  });
  window.addEventListener("online", refresh);
  window.addEventListener("offline", refresh);
  window.addEventListener("pagehide", reset);
  document.addEventListener("visibilitychange", () => { if (document.hidden) speech.stop(); });
  reset();
  syncPreferences();
})();

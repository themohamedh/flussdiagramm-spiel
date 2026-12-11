window.createToniAI = function ({
  getMode, showLocalTip, setSource, refresh, actor, root, chat, inputEl, sendButton, answerEl
}) {
  let activeAiController, fallback;
  function getAiApiUrl() {
    const configured = typeof window.TARIF_TONI_API_URL === "string" ? window.TARIF_TONI_API_URL.trim() : "";
    if (configured) return configured;
    return /^https?:$/.test(window.location.protocol) ? "/api/tarif-toni-chat" : "";
  }

  function cancelAiRequest(completed = false) {
    if (!completed && activeAiController && getMode() === "learn") showLocalTip(fallback, "Anfrage abgebrochen.");
    activeAiController?.abort();
    activeAiController = null;
    fallback = null;
    sendButton.disabled = false;
    inputEl.removeAttribute("aria-busy");
    if (root.dataset.state === "thinking") actor.state("explaining", 3000);
    refresh();
  }

  async function requestAiAnswer(question, localResult) {
    const apiUrl = getAiApiUrl();
    if (!apiUrl) {
      showLocalTip(localResult, "Die KI ist in dieser App-Version nicht verbunden.");
      return;
    }

    if (activeAiController || getMode() !== "learn") return;
    fallback = localResult;
    actor.state("thinking");
    sendButton.disabled = true;
    inputEl.setAttribute("aria-busy", "true");
    answerEl.textContent = "Tarif Toni prüft die Quellen und denkt kurz nach.";
    const controller = new AbortController();
    activeAiController = controller;
    refresh();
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
      if (!response.ok || typeof data.reply !== "string" || !data.reply.trim()) throw new Error("AI unavailable");
      answerEl.textContent = data.reply.trim().slice(0, 900);
      if (data.kind === "ai") chat.cache.set(question, { source: data.source, reply: answerEl.textContent });
      setSource(data.source, data.kind === "ai" ? "KI-Antwort auf Basis von" : "Lokaler Quellentipp");
    } catch {
      // Explicit cancellation invalidates this request; a timeout keeps it current.
      if (activeAiController !== controller) return;
      showLocalTip(localResult, "Die kostenlose KI ist gerade nicht erreichbar.");
    } finally {
      window.clearTimeout(timeout);
      if (activeAiController === controller) cancelAiRequest(true);
    }
  }

  return { getAiApiUrl, cancelAiRequest, requestAiAnswer, pending: () => Boolean(activeAiController) };
};

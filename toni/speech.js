window.createToniSpeech = function (panel, state, allowed) {
  const find = id => panel.querySelector("#" + id);
  const enabled = find("toniVoice");
  const mic = find("toniMic");
  const read = find("toniRead");
  const voices = find("toniVoices");
  const status = find("toniAudioStatus");
  const input = panel.querySelector("input[type=text]");
  const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  const synth = window.speechSynthesis;
  const canRead = synth && window.SpeechSynthesisUtterance;
  let recognition, speech;
  function refresh() {
    const active = enabled.checked && allowed();
    mic.hidden = !active || !Recognition;
    read.hidden = find("toniPlayback").hidden = !active || !canRead;
    enabled.disabled = !Recognition && !canRead;
    mic.textContent = recognition ? "Stopp" : "Mikro";
    read.textContent = speech ? "Stopp" : "Vorlesen";
  }
  function stop() {
    const current = recognition;
    recognition = null;
    current?.abort();
    if (speech) { speech = null; synth.cancel(); }
    status.textContent = "";
    state("attentive");
    refresh();
  }
  function populate() {
    const selected = voices.value;
    voices.replaceChildren(new Option("Deutsch · System", ""));
    for (const voice of synth.getVoices().filter(v => /^de(-|_|$)/i.test(v.lang))) {
      voices.add(new Option(voice.name, voice.voiceURI, false, voice.voiceURI === selected));
    }
  }
  enabled.onchange = () => {
    stop();
    if (enabled.checked && canRead) populate();
  };
  synth?.addEventListener?.("voiceschanged", () => { if (enabled.checked) populate(); });
  mic.onclick = () => {
    const cancel = recognition;
    stop();
    if (cancel || !allowed() || !enabled.checked || !Recognition) return;
    try {
      const current = recognition = new Recognition();
      current.lang = "de-DE";
      current.onresult = e => {
        if (recognition !== current || !allowed()) return;
        input.value = e.results[0][0].transcript.slice(0, 240);
        input.focus();
      };
      current.onerror = () => {
        if (recognition !== current) return;
        status.textContent = "Mikro nicht verfügbar. Schreib mir deine Frage.";
      };
      current.onend = () => {
        if (recognition !== current) return;
        recognition = null;
        state("attentive");
        refresh();
      };
      current.start();
      state("listening");
      refresh();
    } catch { stop(); status.textContent = "Bitte nutze die Texteingabe."; }
  };
  read.onclick = () => {
    const cancel = speech;
    stop();
    if (cancel || !allowed() || !enabled.checked || !canRead) return;
    const utterance = speech = new SpeechSynthesisUtterance(panel.querySelector(".tarif-toni__answer").textContent);
    utterance.lang = "de-DE";
    utterance.rate = Number(find("toniSpeed").value);
    utterance.voice = synth.getVoices().find(v => v.voiceURI === voices.value) || null;
    utterance.onend = utterance.onerror = e => {
      if (speech !== utterance) return;
      speech = null;
      state("attentive");
      if (e.type === "error") status.textContent = "Vorlesen nicht verfügbar.";
      refresh();
    };
    state("speaking");
    refresh();
    try { synth.speak(utterance); } catch { stop(); status.textContent = "Vorlesen nicht verfügbar."; }
  };
  refresh();
  return { stop, reset() { enabled.checked = false; stop(); voices.replaceChildren(); } };
};

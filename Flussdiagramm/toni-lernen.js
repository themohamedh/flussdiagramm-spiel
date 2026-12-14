// Practice uses the same lessons and evidence as the diagram. Only a chosen
// presentation preference can outlive the current round.
window.createToniLearning = function (panel, allowed, show) {
  "use strict";
  const lessons = window.TARIFF_FLOW_LEARNING;
  const notes = window.TARIFF_FLOW_ERROR_FEEDBACK;
  const topics = new Map([
    ["Kündigung", "s1"], ["Warnstreik", "s2"], ["Tarifverhandlung", "s3"],
    ["Friedenspflicht", "s4"], ["Streik", "s6"], ["Aussperrung", "s7"],
    ["Einigung", "s9"], ["Urabstimmung", "s10"], ["Schlichtung", "s11"], ["Tarifvertrag", "s15"]
  ]);
  // Short versions of the classroom examples from the original learning aid.
  const simple = {
    s1: "Eine Seite kündigt den alten Tarifvertrag. Bis zum Ende kann er noch gelten.",
    s2: "Beschäftigte legen kurz die Arbeit nieder. Damit unterstützen sie ihre Forderungen.",
    s3: "Beide Seiten stellen ihre Wünsche und Angebote vor.",
    s4: "Ein erfolgloses Gespräch beendet die Friedenspflicht nicht automatisch.",
    s5: "Beide Seiten finden früh einen Kompromiss.",
    s6: "Die Beschäftigten legen gemeinsam die Arbeit nieder, um Druck zu machen.",
    s7: "Die Arbeitgeberseite schließt Beschäftigte zeitweise von der Arbeit aus.",
    s8: "Auch während des Streiks können beide Seiten weiter verhandeln.",
    s9: "Ein Vorschlag liegt auf dem Tisch. Er kann noch eine Zustimmung brauchen.",
    s10: "Die Mitglieder stimmen im Spiel über den Vorschlag ab.",
    s11: "Eine neutrale Person hilft beiden Seiten, einen Kompromiss zu finden.",
    s12: "Beide Seiten besprechen den Vorschlag aus der Schlichtung.",
    s13: "Auch nach einem langen Streit finden beide Seiten einen Kompromiss.",
    s14: "Die Stimmen sind ausgezählt. Jetzt zeigt sich, ob der Vorschlag genug Unterstützung hat.",
    s15: "Der neue Tarifvertrag hält die vereinbarten Regeln schriftlich fest."
  };
  const pairs = { s1:"s15", s2:"s6", s3:"s11", s4:"s10", s5:"s13", s6:"s2", s7:"s6",
    s8:"s3", s9:"s14", s10:"s14", s11:"s3", s12:"s3", s13:"s5", s14:"s9", s15:"s9" };
  const follow = panel.querySelector(".t-follow");
  const profile = panel.querySelector(".t-profile");
  const retry = panel.querySelector(".t-retry");
  const storageKey = "tarif-toni-learning";
  const depths = ["Automatisch", "Einfach", "Beispiel", "Hintergrund", "Übungsfrage"];
  const gaps = new Map();
  let depth = depths[0];
  let subject;
  let quizNumber = 0;

  function record(id, right) {
    if (!allowed() || !lessons[id]) return;
    const count = (gaps.get(id) || 0) + (right ? -1 : 1);
    if (count > 0) gaps.set(id, count);
    else gaps.delete(id);
    retry.hidden = !gaps.size;
  }

  function clear() {
    subject = null;
    follow.replaceChildren();
  }

  function reset(exam, newRound) {
    clear();
    if (exam || newRound) {
      gaps.clear();
      quizNumber = 0;
    }
    retry.hidden = !gaps.size;
    profile.open = false;
    profile.hidden = exam;
    profile.replaceChildren();
    if (exam) return;
    depth = depths[0];
    profile.innerHTML = `
      <summary>Lerneinstellungen</summary>
      <label>Übungen starten mit <select aria-label="Übungsformat"></select></label>
      <p>Automatisch zeigt nach Fehlern ein Beispiel, sonst eine Übungsfrage. Nur das gewählte Format wird beim Speichern auf diesem Gerät gemerkt. Fehler bleiben bis zum Neustart der Runde im Arbeitsspeicher.</p>
      <button type="button" class="t-save">Format speichern</button>
      <button type="button" class="t-forget">Lerndaten löschen</button>
      <p role="status"></p>`;
    const select = profile.querySelector("select");
    const status = profile.querySelector("[role=status]");
    for (const label of depths) select.add(new Option(label, label));
    try {
      const stored = JSON.parse(localStorage.getItem(storageKey));
      if ([1, 2, 3].includes(stored?.version) && depths.includes(stored.depth)) {
        depth = stored.depth;
        status.textContent = "Gespeichertes Format · " + depth;
      } else if (stored) status.textContent = "Alte Lerndaten lassen sich hier löschen.";
    } catch { status.textContent = "Gespeicherte Einstellungen sind nicht verfügbar."; }
    select.value = depth;
    select.onchange = () => {
      if (!allowed()) return;
      depth = select.value;
      status.textContent = "Auswahl gilt im offenen Chat. Zum Behalten speichern.";
    };
    profile.querySelector(".t-save").onclick = () => {
      if (!allowed() || !depths.includes(depth)) return;
      try {
        localStorage.setItem(storageKey, JSON.stringify({ version: 3, depth }));
        status.textContent = "Gespeichertes Format · " + depth;
      } catch { status.textContent = "Speichern nicht möglich. Das Format bleibt vorerst aktiv."; }
    };
    profile.querySelector(".t-forget").onclick = () => {
      if (!allowed()) return;
      depth = select.value = depths[0];
      gaps.clear();
      retry.hidden = true;
      quizNumber = 0;
      show(null);
      try {
        localStorage.removeItem(storageKey);
        status.textContent = "Lerndaten gelöscht.";
      } catch { status.textContent = "Runde zurückgesetzt. Auf den Gerätespeicher ist kein Zugriff möglich."; }
    };
  }

  function action(label, run) {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = label;
    button.onclick = () => {
      if (!allowed() || !follow.contains(button)) return;
      run();
      panel.querySelector(".tarif-toni__answer").focus({ preventScroll: true });
    };
    follow.append(button);
  }

  function offer(id) {
    clear();
    if (!allowed() || !lessons[id]) return;
    subject = id;
    for (const style of ["Einfacher", "Beispiel", "Hintergrund", "Übungsfrage"]) {
      action(style, () => practice(id, style));
    }
  }

  function practice(id, style) {
    if (!allowed()) return;
    const lesson = lessons[id];
    if (!lesson) {
      show({ text: "Wähle eine Wortkarte oder eine gesetzte Karte aus. Du kannst auch zuerst eine Fachfrage stellen." });
      return;
    }
    if (style === "Automatisch") style = gaps.has(id) ? "Beispiel" : "Übungsfrage";
    const note = notes[id];
    const sources = [note.source, note.extraSource].filter(Boolean);
    const reply = text => show({ kind: "Spielmodell", text, sources, lesson: id });
    if (style === "Übungsfrage") {
      show({ exercise: true, text: "Übungsfrage · Welche Karte passt zum Beispiel?\n" + lesson.example });
      subject = id;
      const options = [id, pairs[id]];
      if ((++quizNumber + Number(id.slice(1))) % 2) options.reverse();
      for (const option of options) action(lessons[option].title, () => {
        const right = option === id;
        record(id, right);
        reply((right ? "Das passt! " : "Vergleiche noch einmal. ") + lesson.title + " · " + lesson.why +
          (right ? "" : "\n" + lesson.question));
      });
    } else {
      const detail = style === "Beispiel" ? lesson.example :
        style === "Hintergrund" ? lesson.why + "\n" + lesson.question : simple[id];
      reply(lesson.title + " · " + detail);
    }
  }

  function current() {
    const round = window.getToniRound();
    return panel.querySelector(".t-placement").value || round?.selectedKey || subject;
  }
  function handle(text) {
    if (!allowed()) return false;
    const query = text.toLowerCase().replace(/[.!?]+$/, "").trim();
    if (/^(einfach(er)?|kürzer|kannst du mir das einfacher erklären)$/.test(query)) practice(subject || current(), "Einfach");
    else if (/^(ein )?beispiel( bitte)?$/.test(query)) practice(subject || current(), "Beispiel");
    else if (/^(hintergrund|ausführlicher|mehr)$/.test(query)) practice(subject || current(), "Hintergrund");
    else if (/^(übung|übungsfrage|quiz)$/.test(query)) practice(subject || current(), "Übungsfrage");
    else if (query === "karte üben") practice(current(), depth);
    else if (query === "wiederholen") {
      const [id] = [...gaps].sort((a,b) => b[1] - a[1])[0] || [];
      if (id) practice(id, "Übungsfrage");
      else show({ text: "Zurzeit gibt es keine offenen Übungen. Wähle eine Karte zum Üben." });
    } else return false;
    return true;
  }
  return { clear, reset, record, handle, offer, topic: title => topics.get(title) };
};

(() => {
  const memory = window.ToniMemory;
  const topics = window.TONI_TOPICS;
  const lessons = window.TARIFF_FLOW_LEARNING;
  const normalize = value => value.toLowerCase().replaceAll("ae", "ä").replaceAll("ue", "ü").replaceAll("oe", "ö");
  const terms = Object.entries(topics).flatMap(([id, [words]]) =>
    words.split("|").map(word => [normalize(word), id])).sort(([a], [b]) => b.length - a.length);
  const prompts = {
    s1: "Kündigung", s2: "Warnstreik", s3: "Tarifautonomie", s4: "Friedenspflicht",
    s6: "Streik", s7: "Aussperrung", s10: "Urabstimmung", s11: "Schlichtung", s15: "Tarifvertrag"
  };
  const ctx = { mode: "learn", focus: "s1", total: 15, score: 0 };
  let subject;
  let previous;
  let hintIndex = 0;
  let quiz;
  const title = id => topics[id][0].split("|")[0];

  function practice(id, source) {
    // Contrast related concepts without exposing slot numbers or board order.
    const pairs = { s1:"s15", s2:"s6", s3:"s11", s4:"s10", s5:"s13", s6:"s2", s7:"s6",
      s8:"s3", s9:"s14", s10:"s14", s11:"s3", s12:"s3", s13:"s5", s14:"s9", s15:"s9" };
    const other = pairs[id];
    const options = [title(id), title(other)];
    if (Math.random() < 0.5) options.reverse();
    quiz = { id, other, options, source };
    return { text: "Welcher Begriff passt zu diesem Beispiel? " + lessons[id].example, options, source };
  }

  function clear() { quiz = subject = previous = null; hintIndex = 0; }

  function update(event) {
    clear();
    if (event.mode === "exam" || event.type === "reset") {
      Object.keys(ctx).forEach(k => delete ctx[k]);
      Object.assign(ctx, event);
      return;
    }
    Object.assign(ctx, event);
    const action = { correct: "right", wrong: "wrong", hint: "hints", complete: "complete" }[event.type];
    if (action) memory.record(event.key, action);
  }

  function review() {
    return Object.keys(memory.data.topics).filter(id => memory.data.topics[id].gap > 0)
      .sort((a,b) => memory.data.topics[b].gap - memory.data.topics[a].gap)[0];
  }

  function answer(question) {
    if (ctx.mode !== "learn") return null;
    const q = normalize(question);
    if (quiz) {
      const { id, other, options, source } = quiz;
      quiz = null;
      const choice = options.find(label => normalize(label) === q);
      if (choice) {
        const right = choice === title(id);
        memory.record(id, right ? "right" : "wrong");
        return right ? { id, source, text: "Das passt! " + topics[id][1] } :
          { id, source, text: "Vergleiche noch einmal. " + topics[other][1] + " " + topics[id][2] };
      }
    }
    const explicit = terms.find(([word]) => new RegExp(`(?:^|[^a-zäöüß])${word}(?:e|en|s|n|er)?(?:$|[^a-zäöüß])`).test(q))?.[1];
    const mistake = ctx.type === "wrong" && /falsch|fehler|passt.*nicht/.test(q);
    const card = ctx.cardId?.replace(/^c/, "s");
    const follow = /einfach|kürzer|ausführlich|genauer|mehr|warum|wieso|beispiel|schritt|hintergrund|vertief|übung|übungsfrage|denkfrage|tipp|hilfe|nochmal|karte|was nun|wiederhol|erklär|weiter|verstehe|lösung/.test(q);
    if (/wie weit|spielstand|fortschritt/.test(q)) return { text: ctx.score + " von " + ctx.total + " richtig bei " + (ctx.attempts || 0) + " Versuchen." };
    if (!mistake && !explicit && !follow) return { text: "Dazu fehlen mir sichere Angaben. Meinst du die aktuelle Karte oder ein Thema wie Schlichtung?" };
    if (ctx.type !== "wrong" && /warum.*falsch/.test(q) && !explicit) return { text: "Welche Karte meinst du? Ich sehe gerade keine neue Fehlzuordnung." };
    const id = mistake ? ctx.key : explicit || (/wiederhol/.test(q) && review()) ||
      (/karte/.test(q) && card) || (/tipp|weiter/.test(q) && ctx.type === "correct" && ctx.focus) ||
      subject || ctx.key || card || ctx.focus || review();
    if (!lessons[id]) return { text: "Welchen Begriff möchtest du besprechen?" };
    if (id !== subject) clear();
    const guided = !explicit && !subject && !card && !ctx.key;
    subject = id;
    const lesson = lessons[id];
    const [, simple, clue] = topics[id];
    const stats = memory.data.topics[id] || {};
    const depth = memory.data.depth;
    const level = stats.gap > 0 || stats.hints >= 3 && !stats.right && !stats.understood ? "Schrittweise" : stats.understood || stats.right >= 2 ? "Hintergrund" : "Einfach";
    const style = /einfach|kürzer|verstehe/.test(q) ? "Einfach" :
      /beispiel/.test(q) ? "Beispiel" : /übung|frage|wiederhol/.test(q) ? "Übungsfrage" :
      /ausführlich|genauer/.test(q) ? "Ausführlich" : /hintergrund|vertief|mehr/.test(q) ? "Hintergrund" :
      mistake || /tipp|schritt|hilfe|lösung|weiter/.test(q) || guided ? "Schrittweise" :
      depth === "Automatisch" ? level : depth;
    const hints = [clue, lesson.question, "Stell dir diese Situation vor. " + lesson.example];
    const formats = {
      Einfach: simple,
      Ausführlich: lesson.why + " " + lesson.caveat,
      Beispiel: "Beispiel aus dem Unterricht · " + lesson.example,
      Schrittweise: hints[((stats.gap || 1) - 1 + hintIndex) % hints.length],
      Hintergrund: "Modell und Praxis · " + lesson.caveat,
      Übungsfrage: lesson.question
    };
    let text = formats[style];
    if (style === "Schrittweise") hintIndex++;
    if (text === previous) text = style === "Beispiel" ? lesson.question : formats.Beispiel;
    previous = text;
    if (id === "s2" && /unterschied|vergleich/.test(q) && /\bstreik\b/.test(q)) text = lesson.caveat + " Im Modell ist der spätere Streik auf längeren Druck angelegt.";
    if (mistake && lessons[card]) text = "Deine Karte „" + lessons[card].title + "“ im Vergleich zu Schritt " + id.slice(1) + ". " + topics[card][1] + " " + text;
    if (/nachwirkung/.test(q)) text = "Nach Ablauf gelten die Rechtsnormen des Tarifvertrags weiter, bis eine andere Abmachung sie ersetzt (§ 4 Abs. 5 TVG).";
    else if (/tarifbindung/.test(q)) text = lesson.caveat;
    const source = id === "s3" ? { label: "BMAS · Tarifautonomie", url: window.TARIFF_FLOW_SOURCES[1].url } :
      id === "s15" ? { label: "TVG §§ 1–5", url: "https://www.gesetze-im-internet.de/tvg/" } :
      window.TARIFF_FLOW_ERROR_FEEDBACK[id].source;
    if (style === "Übungsfrage") return practice(id, source);
    memory.record(id, "hints");
    return { text, source, id, prompt: prompts[id] && "Erkläre " + prompts[id] + " mit einer Denkfrage." };
  }
  window.ToniLearning = { ctx, update, answer, review, clear };
})();

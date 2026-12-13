// One offline catalogue for the diagram and the negotiation simulator.
// Use whole topics only. Never treat a stray substring as a legal question.
(() => {
  "use strict";
  const laws = "https://www.gesetze-im-internet.de/";
  const tvg = n => ({ label: "§ " + n + " TVG", url: laws + "tvg/__" + n + ".html" });
  const gg = { label: "Art. 9 Abs. 3 GG", url: laws + "gg/art_9.html" };
  const bag = { label: "BAG · 1 AZR 160/14, S. 19–24", url: "https://www.bundesarbeitsgericht.de/wp-content/uploads/2021/01/1-AZR-160-14.pdf#page=19" };
  const igm = { label: "IG Metall · Ablauf der Tarifrunde", url: "https://www.igmetall.de/tarif/wie-laufen-tarifverhandlungen-ab" };
  const law = "Recht", practice = "Praxis der IG Metall", game = "Spielmodell";
  const topics = [
    ["Tarifvertrag", /tarifvertrage?|neuer tv|schriftform|haustarifvertrag|tv/, law,
      "Ein Tarifvertrag regelt Rechte und Pflichten der Tarifparteien und kann etwa Arbeitsbedingungen festlegen. Er braucht die Schriftform. Auch ein einzelner Arbeitgeber kann mit der Gewerkschaft einen Tarifvertrag schließen.", tvg(1), tvg(2)],
    ["Tarifparteien", /tarifparteien|tarifvertragsparteien|gewerkschaft(?:en)?|arbeitgeber(?:verband|verbande)?/, law,
      "Auf Beschäftigtenseite verhandelt die Gewerkschaft. Gegenüber sitzt ein einzelner Arbeitgeber oder eine Arbeitgebervereinigung.", tvg(2)],
    ["Tarifautonomie", /tarifautonomie|koalitionsfreiheit/, law,
      "Beschäftigte und Arbeitgeber dürfen sich zusammenschließen, um ihre Arbeits- und Wirtschaftsbedingungen zu gestalten. Die Tarifparteien handeln die Bedingungen selbst aus.", gg, tvg(2), igm],
    ["Tarifbindung", /tarifbindung|tarifgebunden(?:heit)?|geltungsbereich/, law,
      "Für Arbeitsbedingungen gelten die Tarifnormen grundsätzlich unmittelbar und zwingend, wenn beide Seiten tarifgebunden sind und das Arbeitsverhältnis in den Geltungsbereich fällt. Auch eine Allgemeinverbindlicherklärung kann die Geltung erweitern.", tvg(3), tvg(4), tvg(5)],
    ["Nachwirkung", /nachwirkung|nachwirken|weitergelten/, law,
      "Nach Ablauf des Tarifvertrags wirken seine Rechtsnormen weiter, bis eine andere Abmachung sie ersetzt. Diese Nachwirkung betrifft die Normen des Vertrags. Die Friedenspflicht ist gesondert zu prüfen.", tvg(4), bag],
    ["Friedenspflicht", /friedenspflicht|friedenszeit/, "Rechtsprechung",
      "Die relative Friedenspflicht schützt die tariflich geregelten Gegenstände während der Laufzeit vor Arbeitskampf. Eine erfolglose Verhandlungsrunde beendet sie nicht. Im BAG-Fall war der Schutz ausdrücklich erweitert. Gespräche über diese Themen blieben möglich.", bag],
    ["Betriebsrat", /betriebsrat|betriebsrate|betrvg/, law,
      "Betriebsrat und Arbeitgeber dürfen gegeneinander keine Arbeitskampfmaßnahmen ergreifen. Das lässt Arbeitskämpfe tariffähiger Parteien unberührt. Für den Tarifvertrag ist die Gewerkschaft die Verhandlungspartnerin.", { label: "§ 74 Abs. 2 BetrVG", url: laws + "betrvg/__74.html" }, tvg(2)],
    ["Tarifregister", /tarifregister|bmas/, "Amtliche Information",
      "Das Bundesarbeitsministerium führt das Tarifregister. Darin werden etwa Abschluss, Änderung und Aufhebung von Tarifverträgen eingetragen.", { label: "BMAS · Tarifregister", url: "https://www.bmas.de/DE/Arbeit/Arbeitsrecht/Tarifvertraege/Tarifregister/tarifregister.html" }],
    ["Kündigung", /kundigung|kuendigung|kundigungsfrist|kundigen|laufzeit/, practice,
      "Die IG Metall beschließt die Kündigung des bisherigen Tarifvertrags zusammen mit den neuen Forderungen. Verhandlungen beginnen häufig schon vor dem Vertragsende. Die Kündigung beendet den Vertrag also nicht sofort.", igm],
    ["Tarifforderung", /tarifforderung(?:en)?|forderung(?:en)?|tarifkommission/, practice,
      "Mitglieder besprechen ihre Ziele. Tarifkommissionen und Vorstand beschließen daraus Forderungen für die Verhandlungen. Im Spiel ist eine Lohnforderung daher noch kein vereinbarter Lohn.", igm],
    ["Tarifverhandlung", /tarifverhandlung(?:en)?|verhandlung(?:en|srunde[n]?)?|tarifrunde[n]?/, practice,
      "Gewerkschaft und Arbeitgeberseite suchen einen Kompromiss, oft über mehrere Termine. Gespräche können auch während eines Streiks weitergehen. Die drei nummerierten Runden gehören zum Spielmodell.", igm],
    ["Warnstreik", /warnstreiks?|kurzstreik/, practice,
      "Ein Warnstreik ist eine kurze Arbeitsniederlegung. Nach Ende der Friedenspflicht kann er laufende Verhandlungen begleiten und den Druck auf die Arbeitgeberseite erhöhen.", igm, { label: "bpb · Streik und Warnstreik", url: "https://www.bpb.de/kurz-knapp/hintergrund-aktuell/547428/faq-was-ist-ein-streik/" }],
    ["Streik", /streiks?|streiken|erzwingungsstreik|arbeitskampf|streikrecht/, "Rechtsprechung und Praxis",
      "Beim Streik legen Beschäftigte gemeinsam die Arbeit nieder, um Forderungen durchzusetzen. Im Tarifkonflikt müssen die Ziele tariflich regelbar sein und die Friedenspflicht wahren. Die IG Metall beschreibt den Erzwingungsstreik als letztes Mittel.", bag, igm],
    ["Aussperrung", /aussperrung|aussperren/, "Arbeitskampf",
      "Bei einer Aussperrung schließt die Arbeitgeberseite Beschäftigte von der Arbeit aus. Beim Streik legen Beschäftigte selbst die Arbeit nieder. Die Aussperrung ist im Diagramm eine mögliche Reaktion.", { label: "bpb · Aussperrung", url: "https://www.bpb.de/kurz-knapp/lexika/lexikon-der-wirtschaft/18739/aussperrung/" }, { label: "IG Metall · Aussperrung", url: "https://www.igmetall.de/tarif/tariflexikon/aussperrung-heiss" }],
    ["Urabstimmung", /urabstimmung(?:en)?|abstimmung|streikmandat|streikbeschluss|75 prozent/, practice,
      "Bei der IG Metall müssen mindestens 75 Prozent der aufgerufenen Mitglieder für den Erzwingungsstreik stimmen. Eine zweite Abstimmung betrifft die Annahme des Ergebnisses und das Streikende. Die Quote beschreibt dieses Verfahren. Im Simulator ist sie eine Spielregel.", igm],
    ["Schlichtung", /schlichtung|schlichter(?:in)?|vermittlung|schlichtungsverfahren/, "Verfahren",
      "Eine neutrale Person kann einen Kompromiss vorschlagen. Im Spiel entscheiden die Parteien über die Annahme. Im BAG-Fall war für die Dauer der Schlichtung ausdrücklich eine umfassende Friedenspflicht vereinbart.", { label: "bpb · Schlichtung", url: "https://www.bpb.de/kurz-knapp/lexika/recht-a-z/323996/schlichtung/" }, bag],
    ["Einigung", /einigung|tarifeinigung|verhandlungsergebnis|kompromiss|ergebnis/, practice,
      "Ein Verhandlungsergebnis hält den ausgehandelten Kompromiss fest. Bei der IG Metall kann noch eine Entscheidung der Tarifkommission folgen. Das Ergebnis allein ist noch kein fertiger Tarifvertrag.", igm, tvg(1)],
    ["Spielregeln", /spielregeln?|simulator|kennzahlen|ruckhalt|zustimmung|spielmodell/, game,
      "Im Simulator setzt du vor jedem Zug ein Ziel. Die sechs Werte zeigen die Folgen im erfundenen Fall. Bei der Urabstimmung liegt der Ja-Anteil im Modell zehn Punkte unter dem Mitgliederrückhalt. Das ist keine Prognose.", { label: "Spielregeln und Quellen", url: "./simulator.html#modell" }]
  ].map(([title, pattern, kind, text, ...sources]) => ({
    title, pattern: new RegExp("\\b(?:" + pattern.source + ")\\b"), kind, text, sources
  }));

  const questionWords = /\b(was|ist|bedeutet|heisst|wie|wann|wer|wo|warum|wozu|wieso|gibt|es|geht|funktioniert|eine[nmr]?|ein|der|die|das|den|dem|des|im|in|bei|zum|zur|fur|von|man|du|erklare|erklar|bitte|kurz|endet|gilt|beginnt|sind|darf|kann|wird|gemacht|genau|eigentlich|relative|toni)\b/g;
  const normalize = text => text.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .replace(/ß/g, "ss").replace(/%/g, " prozent ").replace(/[^a-z0-9]+/g, " ").trim();

  function answer(question, simulator = false) {
    const query = normalize(question);
    const available = topics.filter(topic => simulator || topic.kind !== game);
    // Explicit questions with overlapping terms take precedence over the glossary.
    const byTitle = title => available.find(topic => topic.title === title);
    if (/^wer (darf|kann) (einen )?tarifvertrag (abschliessen|aushandeln)$/.test(query)) return byTitle("Tarifparteien");
    if (/^fur wen gilt (ein |der )?tarifvertrag$/.test(query)) return byTitle("Tarifbindung");
    if (/^(was passiert |was gilt )?nach (dem )?(ende|ablauf) (des |eines )?tarifvertrags$/.test(query)) return byTitle("Nachwirkung");
    if (/^(warum |woher kommen (die )?)?75 prozent( bei (der )?urabstimmung)?$/.test(query)) return byTitle("Urabstimmung");
    if (/^(was ist der )?unterschied zwischen (warnstreik und streik|streik und warnstreik)$/.test(query)) {
      return {
        kind: practice,
        text: "Ein Warnstreik ist eine kurze Arbeitsniederlegung während der Tarifrunde. Für einen Erzwingungsstreik sieht die IG Metall nach gescheiterten Verhandlungen eine Urabstimmung vor. Beide sind Formen des Streiks.",
        sources: byTitle("Warnstreik").sources
      };
    }
    const matches = available.filter(topic => topic.pattern.test(query));
    if (matches.length === 1) {
      const topic = matches[0];
      const rest = query.replace(topic.pattern, "").replace(questionWords, "").trim();
      if (!rest) return topic;
    }
    return {
      text: matches.length > 1 ? "Welche dieser Fragen meinst du? Wähle ein Thema." :
        "Dazu habe ich keine eindeutige Antwort. Wähle einen Begriff oder frage zum Beispiel „Was ist ein Warnstreik?“",
      choices: matches.length ? matches : available.filter(t => ["Friedenspflicht", "Warnstreik", "Urabstimmung", "Schlichtung"].includes(t.title)),
      sources: []
    };
  }

  function display(result, output, links, choices, choose) {
    output.textContent = [result.kind, result.text].filter(Boolean).join(" · ");
    links.replaceChildren();
    choices.replaceChildren();
    for (const source of result.sources || []) {
      const link = document.createElement("a");
      link.href = source.url;
      link.textContent = source.label;
      link.rel = "noopener noreferrer";
      link.target = "_blank";
      links.append(link);
    }
    for (const topic of result.choices || []) {
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = topic.title;
      button.addEventListener("click", () => choose(topic.title));
      choices.append(button);
    }
  }
  window.ToniWissen = { answer, display, topics };
})();

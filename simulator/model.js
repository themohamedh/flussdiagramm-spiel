export const roles = [
  [
    "Arbeitnehmer",
    "Du bist Mitglied der Gewerkschaft. Sichere dein Einkommen und bring die Anliegen deines Teams ein.",
  ],
  [
    "Gewerkschaftsvertreter",
    "Du verhandelst für die Mitglieder. Halte den Rückhalt und erreiche einen tragfähigen Abschluss.",
  ],
  [
    "Arbeitgeber",
    "Du vertrittst den Betrieb. Binde Fachkräfte und halte die Kosten im Rahmen.",
  ],
];

export const sectors = [
  {
    name: "Pflege und Gesundheitswesen",
    site: "Klinikum Uferblick",
    story:
      "Am privaten, nicht kirchlichen Krankenhaus sind 40 Stellen offen. Dienste bleiben unbesetzt. Für mehr Lohn stehen zunächst 3 % im Budget.",
    limit:
      "Die Parteien sichern hier die notwendige Patientenversorgung vor jeder Aktion durch einen Notdienst. Nur abkömmliche Teams beteiligen sich.",
    pressure: "Planbare Eingriffe verschieben sich.",
    extra: "80 € monatliche Schichtzulage",
    expiry:
      "Die Gewerkschaft hat den Entgelttarifvertrag gekündigt. Heute endet die Kündigungsfrist.",
    ask: 7,
    bid: 3,
    initial: [34, 60, 54, 68, 0, 52],
  },
  {
    name: "Öffentlicher Dienst",
    site: "Stadt Lindenhafen",
    story:
      "Im Bürgeramt stapeln sich Anträge. Die Stadt hat 2 % mehr für Personal eingeplant. Vor allem die unteren Entgeltgruppen spüren steigende Mieten.",
    limit:
      "Hier verhandeln Tarifbeschäftigte über ihre Entgelte. Für Beamtinnen und Beamte gilt ein Streikverbot. Dringende Fälle werden im Modell weiter betreut.",
    pressure: "Die Wartezeit für Termine steigt.",
    extra: "mindestens 120 € mehr im Monat",
    expiry: "Der befristete Entgelttarifvertrag der Stadt läuft heute aus.",
    ask: 6,
    bid: 2,
    initial: [42, 63, 61, 58, 0, 59],
  },
  {
    name: "Industrie",
    site: "Nordwerk Antriebstechnik",
    story:
      "Das Werk schreibt Gewinne, aber die Aufträge sinken. Die Leitung plant 2,5 % mehr für Löhne ein und möchte Geld für neue Maschinen zurückhalten.",
    limit:
      "Die Aktionen betreffen hier nur die reguläre Fertigung. Ein Sicherheitsteam verhindert Schäden an den Anlagen.",
    pressure: "Ein Liefertermin gerät in Gefahr.",
    extra: "600 € Einmalzahlung",
    expiry:
      "Die Kündigungsfrist für den Haustarifvertrag zum Entgelt endet heute.",
    ask: 8,
    bid: 2.5,
    initial: [45, 54, 39, 62, 0, 48],
  },
];

export const metrics = [
  "Zufriedenheit",
  "Gesprächsbereitschaft",
  "Wirtschaftliche Belastung",
  "Mitgliederrückhalt",
  "Fortschritt",
  "Vertrauen",
];
export const percent = (n) => n.toLocaleString("de-DE") + " %";
export const outcomes = ["deal", "failed"];
export const phases = [
  "Auftakt",
  "Forderung",
  "Verhandlung",
  "Konflikt",
  "Ergebnis",
];

export function phaseQuestion(stage) {
  const topic = {
    expiry: "Friedenspflicht",
    demand: "Tarifforderung",
    round: "Tarifverhandlung",
    counter: "Tarifvertrag",
    conflict: "Warnstreik",
    warning: "Warnstreik",
    vote: "Urabstimmung",
    strike: "Streik",
    mediation: "Schlichtung",
  }[stage];
  return `Was bedeutet ${topic}?`;
}

export function start(sector, role) {
  if (
    !Number.isInteger(sector) ||
    !sectors[sector] ||
    !Number.isInteger(role) ||
    !roles[role]
  )
    throw Error("Auswahl ungültig");
  const { initial, ask, bid } = sectors[sector];
  return {
    sector,
    role,
    values: initial,
    ask,
    bid,
    extra: false,
    stage: "expiry",
    history: [],
  };
}

// Each option describes a joint reaction to a role-specific intervention.
// The six effects always follow the order of metrics above.
export function scene(s) {
  const x = sectors[s.sector];
  const [, ready, cost, support, progress, trust] = s.values;
  const byRole = (...texts) => texts[s.role];
  const option = (title, effect, next, changes, patch = {}) => ({
    title,
    effect,
    next,
    changes,
    patch,
  });
  const step = (phase, title, text, tip, ...options) => ({
    phase,
    title,
    text,
    tip,
    options,
  });
  const packageText = s.extra ? " · " + x.extra : "";
  const midpoint = (s.ask + s.bid) / 2;
  const sign = (rate, extra = s.extra) =>
    option(
      byRole(
        "Im Team für Annahme werben",
        "Dem Abschluss zustimmen",
        "Das Paket verbindlich anbieten",
      ),
      "Die Gremien stimmen zu. Gewerkschaft und Arbeitgeber unterzeichnen den neuen Tarifvertrag für zwölf Monate.",
      "deal",
      [
        Math.round((rate - x.bid) * 4) + (extra ? 6 : 1),
        8,
        Math.round((rate - s.bid) * 5) + (extra && !s.extra ? 6 : 0),
        3,
        100 - progress,
        6,
      ],
      { bid: rate, extra },
    );
  const reject = option(
    byRole(
      "Gegen das Paket argumentieren",
      "Vorschlag zurückweisen",
      "Finanzierung ablehnen",
    ),
    "Eine Seite lehnt ab. Für diese Runde gibt es keinen gemeinsamen Text.",
    "failed",
    [-8, -14, -3, -5, -12, -12],
  );
  const mediate = option(
    byRole(
      "Für Vermittlung werben",
      "Schlichtung beantragen",
      "Neutrale Vermittlung anbieten",
    ),
    "Beide Seiten vereinbaren eine Kampfpause und hören eine unabhängige Person an.",
    "mediation",
    [2, 12, 2, -3, 9, 10],
  );
  const ballot = option(
    byRole(
      "Für einen Streik stimmen",
      "Um ein Streikmandat werben",
      "Beim bisherigen Angebot bleiben",
    ),
    "Nach gescheiterten Gesprächen lässt die Gewerkschaft abstimmen. Der Konflikt mobilisiert Mitglieder.",
    "vote",
    [-3, -6, 5, 8, 2, -5],
  );
  switch (s.stage) {
    case "expiry":
      return step(
        0,
        "Der Vertrag endet",
        x.expiry +
          " Die Löhne stehen neu zur Verhandlung. Wie bereitest du dich vor?",
        "Die relative Friedenspflicht schützt geregelte Themen. Hier endet sie mit der Laufzeit, ohne Zusatzvereinbarung. Nachwirkung bedeutet, dass die Tarifnormen für bisher erfasste Arbeitsverhältnisse bis zu einer anderen Abmachung weitergelten können.",
        option(
          byRole(
            "Kollegen nach Prioritäten fragen",
            "Mitgliederbefragung starten",
            "Personalbedarf mit Teams klären",
          ),
          "Die Teams fühlen sich gehört. Die Befragung kostet Zeit.",
          "demand",
          [7, -2, 2, 9, 3, 3],
        ),
        option(
          byRole(
            "Kosten der Schichten auflisten",
            "Budgetdaten anfordern",
            "Kalkulation offenlegen",
          ),
          "Gemeinsame Zahlen decken Einsparungen auf und schaffen Vertrauen. Einige Mitglieder vermissen persönliche Gespräche.",
          "demand",
          [-1, 8, -2, -4, 6, 9],
        ),
      );
    case "demand":
      return step(
        1,
        "Was zählt beim Lohn?",
        "Die Tarifkommission diskutiert für zwölf Monate entweder " +
          percent(x.ask) +
          " oder " +
          percent(x.ask - 1) +
          " mit Zusatz. Die Arbeitgeberseite kalkuliert mit " +
          percent(x.bid) +
          ".",
        "Die Kommission bündelt die Anliegen der Mitglieder. Eine dauerhafte Erhöhung wirkt anders als ein einmaliger Betrag oder eine gezielte Zulage.",
        option(
          byRole(
            "Für höhere Grundlöhne werben",
            "Forderung beschließen",
            "Enges Budget vorgeben",
          ) +
            " · " +
            percent(s.role === 2 ? x.bid : x.ask),
          "Die Gewerkschaft fordert " +
            percent(x.ask) +
            ". Die Leitung bietet " +
            percent(x.bid) +
            ". Die große Lücke polarisiert.",
          "round",
          [5, -6, 2, 7, 10, -4],
        ),
        option(
          byRole(
            "Gezielte Entlastung vorschlagen",
            "Paket fordern",
            "Spielraum für ein Paket schaffen",
          ) +
            " · " +
            x.extra,
          "Die Gewerkschaft fordert " +
            percent(x.ask - 1) +
            " mit Zusatz. Die Leitung bietet " +
            percent(x.bid) +
            " mit demselben Zusatz.",
          "round",
          [4, 7, 7, -2, 14, 5],
          { ask: x.ask - 1, extra: true },
        ),
      );
    case "round": {
      const open = ready + trust >= 115;
      const bid = open ? midpoint : s.bid + 0.5;
      const initiative = byRole(
        option(
          "Konkrete Lohnabrechnungen anonymisiert vergleichen",
          "Dein Team zeigt die Lücke im Haushaltsbudget. Die Leitung erhöht um 0,75 Punkte, die Forderung bleibt stehen.",
          "counter",
          [6, 5, 4, 6, 12, 4],
          { bid: s.bid + 0.75 },
        ),
        option(
          "Ein Mandat für frühe Schlichtung einholen",
          "Die Mitglieder stimmen einer Vermittlung zu. Die Leitung willigt ein, bevor ein Warnstreik zur Debatte steht.",
          "mediation",
          [1, 9, -2, 4, 15, 6],
        ),
        option(
          "Investitionen verschieben und Reserven freigeben",
          "Die Leitung bietet einen Punkt mehr. Die kurze Entlastung im Budget geht auf Kosten künftiger Investitionen.",
          "counter",
          [6, 7, -4, 2, 14, 2],
          { bid: s.bid + 1 },
        ),
      );
      return step(
        2,
        "Erste Verhandlungsrunde",
        "Forderung und Angebot liegen " +
          percent(s.ask - s.bid).replace(" %", "") +
          " Prozentpunkte auseinander. " +
          (open
            ? "Beide Seiten sind offen für größere Schritte."
            : "Die Leitung will nur vorsichtig nachlegen."),
        "Vertrauen und Gesprächsbereitschaft bestimmen hier den Spielraum für ein Gegenangebot. Höhere Zusagen belasten das Budget.",
        option(
          byRole(
            "Kompromiss im Team ausloten",
            "Gegenforderung senken",
            "Angebot nachbessern",
          ),
          "Die Gewerkschaft geht einen halben Punkt zurück. Die Leitung erhöht auf " +
            percent(bid) +
            ".",
          "counter",
          [5, 8, 6, -3, 23, 7],
          { bid, ask: s.ask - 0.5 },
        ),
        option(
          byRole(
            "Öffentlich für die Forderung eintreten",
            "Forderung bekräftigen",
            "Budgetgrenze verteidigen",
          ),
          "Die Positionen verhärten sich. Die erste Runde endet ohne Annäherung.",
          "conflict",
          [-5, -9, 3, 6, 4, -9],
        ),
        initiative,
      );
    }
    case "counter":
      return step(
        2,
        "Das Gegenangebot",
        "Auf dem Tisch liegen " +
          percent(s.bid) +
          packageText +
          ". Die Kommission hält eine Einigung für möglich.",
        "Ein Kompromiss braucht Zustimmung auf beiden Seiten. Einzelne Beschäftigte können Einfluss nehmen, schließen den Tarifvertrag hier aber nicht selbst ab.",
        sign(s.bid),
        mediate,
        option(
          byRole(
            "Mehr Rückhalt organisieren",
            "Weiterverhandeln verlangen",
            "Weitere Zugeständnisse ausschließen",
          ),
          "Eine zweite Runde bleibt ergebnislos. Die Gewerkschaft berät über Druckmittel.",
          "conflict",
          [-3, -9, 2, 6, 3, -7],
        ),
      );
    case "conflict":
      return step(
        3,
        "Die Gespräche stocken",
        x.limit,
        "Ein Warnstreik ist eine kurze Arbeitsniederlegung. Im Spiel ruft die Gewerkschaft nach erfolglosen Gesprächen für ein tariflich regelbares Ziel dazu auf. Auch hier gelten Friedenspflicht und Verhältnismäßigkeit.",
        option(
          byRole(
            "Am Warnstreik teilnehmen",
            "Zum Warnstreik aufrufen",
            "Ausfälle überbrücken und abwarten",
          ),
          "Die Gewerkschaft ruft zu zwei Stunden Warnstreik auf. " + x.pressure,
          "warning",
          [-3, -4, 9, 7, 6, -4],
        ),
        mediate,
      );
    case "warning":
      return step(
        3,
        "Nach dem Warnstreik",
        x.pressure +
          " Die Leitung bietet einen halben Prozentpunkt mehr, wenn jetzt eine Einigung gelingt.",
        "Ein Warnstreik kann Bewegung bringen, aber auch Beziehungen belasten. Vergleiche das neue Angebot mit der Ausgangsforderung.",
        sign(s.bid + 0.5),
        mediate,
        ballot,
        ...(s.role === 0
          ? [
              option(
                "Im Team gegen einen längeren Streik werben",
                "Die Gespräche scheitern. Vor der Abstimmung überzeugt dein Team einige Unentschlossene. Die Mehrheit entscheidet unabhängig von deiner Stimme.",
                "vote",
                [1, 3, 1, -6, 1, 2],
              ),
            ]
          : []),
      );
    case "vote": {
      const yes = support - 10;
      const passed = yes >= 75;
      return step(
        3,
        "Urabstimmung · " + percent(yes) + " Ja",
        "Die fiktive Gewerkschaft verlangt 75 % Ja-Stimmen für einen längeren Streik. " +
          (passed
            ? "Das Mandat liegt vor. " + x.limit
            : "Die Schwelle wurde verfehlt. Es gibt keinen Streikaufruf."),
        "Die Urabstimmung ist ein internes Verfahren. Die 75 % sind hier eine Satzungsregel, keine allgemeine gesetzliche Hürde. Im Modell liegt der Ja-Anteil zehn Punkte unter dem Rückhalt.",
        ...(passed
          ? [
              option(
                byRole(
                  "Dem Streikaufruf folgen",
                  "Befristeten Streik ausrufen",
                  "Während des Streiks am Limit festhalten",
                ),
                "Die Gewerkschaft ruft zum Streik auf. Drei Tage Ausfall kosten Geld und belasten die Teams. " +
                  x.pressure,
                "strike",
                [-10, -8, 17, -6, 6, -8],
              ),
            ]
          : [reject]),
        mediate,
      );
    }
    case "strike": {
      const bid = Math.min(s.ask, s.bid + (cost >= 80 ? 1 : 1.5));
      return step(
        3,
        "Dritter Streiktag",
        "Die Leitung kann jetzt " +
          percent(bid) +
          packageText +
          " anbieten. " +
          (cost >= 80
            ? "Die hohe Belastung begrenzt den Spielraum."
            : "Für einen Neustart sind Reserven da."),
        "Druck kann ein neues Angebot auslösen. Zugleich können Ausfälle den Spielraum verkleinern. Die Gewerkschaft kann den Streik hier für Gespräche aussetzen.",
        sign(bid),
        mediate,
        reject,
      );
    }
    case "mediation":
      return step(
        3,
        "Der Schlichtungsvorschlag",
        "Die Schlichtung empfiehlt die Mitte zwischen den letzten festen Positionen. " +
          percent(midpoint) +
          packageText +
          " für zwölf Monate. Die Entscheidung bleibt bei den Parteien.",
        "Die Parteien haben hier eine freiwillige Schlichtung vereinbart. Der Vorschlag bindet sie in diesem Verfahren erst, wenn beide zustimmen.",
        sign(midpoint),
        reject,
      );
    default:
      throw Error("Keine offene Szene");
  }
}

export function advance(s, index) {
  const current = scene(s);
  const choice = current.options[index];
  if (!Number.isInteger(index) || !choice)
    throw Error("Unbekannte Entscheidung");
  const values = s.values.map((n, i) =>
    Math.min(
      i === 4 && choice.next !== "deal" ? 99 : 100,
      Math.max(0, n + choice.changes[i]),
    ),
  );
  return {
    ...s,
    ...choice.patch,
    stage: choice.next,
    values,
    history: [
      ...s.history,
      {
        index,
        stage: s.stage,
        title: current.title,
        choice: choice.title,
        effect: choice.effect,
        delta: values.map((n, i) => n - s.values[i]),
        alternatives: current.options
          .filter((o) => o !== choice)
          .map((o) => o.title + " – " + o.effect),
      },
    ],
  };
}

// A declared intention is compared with the direction of the actual change.
// Reducing financial strain is the only goal for which a decrease is intended.
export function aligned(record) {
  return record.delta[record.goal] * (record.goal === 2 ? -1 : 1) > 0;
}

export function questions(s) {
  const visited = (key) => s.history.some((item) => item.stage === key);
  return [
    [
      "Wann endet hier die relative Friedenspflicht zum Entgelt?",
      "Sobald die Kündigung abgeschickt ist",
      "Mit Ablauf der Laufzeit oder Kündigungsfrist",
      1,
      "Die geregelten Themen sind bis zum Fristende geschützt.",
    ],
    visited("vote")
      ? [
          "Woher kommen die 75 %?",
          "Aus der fiktiven Gewerkschaftssatzung",
          "Aus dem Tarifvertragsgesetz",
          0,
          "Die Abstimmung folgt internen Regeln. Eine allgemeine gesetzliche 75-%-Quote gibt es nicht.",
        ]
      : visited("mediation")
        ? [
            "Wer entscheidet hier über den Schlichtungsvorschlag?",
            "Beide Tarifparteien",
            "Die Schlichtung allein",
            0,
            "Die Parteien haben hier eine unverbindliche Empfehlung vereinbart.",
          ]
        : [
            "Wer unterzeichnet in dieser Runde?",
            "Gewerkschaft und Arbeitgeber",
            "Ein einzelnes Teammitglied und der Betriebsrat",
            0,
            "Bei diesem Haustarifvertrag verhandelt die Gewerkschaft mit einem einzelnen Arbeitgeber.",
          ],
    [
      [
        "Was ist im Klinikfall vor einem Warnstreik zu klären?",
        "Die Versorgung darf vollständig ausfallen",
        "Der Notdienst für notwendige Versorgung",
        1,
        "Menschenleben dürfen durch den Streik nicht gefährdet werden.",
      ],
      [
        "Für wen gilt das Beamtenstreikverbot?",
        "Für alle Beschäftigten der Stadt",
        "Für Beamtinnen und Beamte",
        1,
        "Ein Arbeitsvertrag bei der Stadt begründet kein Beamtenverhältnis.",
      ],
      [
        "Wie wirkt die Einmalzahlung im Werk?",
        "Sie erhöht jeden Monatslohn dauerhaft",
        "Sie wird einmal ausgezahlt",
        1,
        "Die Zahlung geht hier nicht in den Grundlohn ein.",
      ],
    ][s.sector],
  ];
}

export function decide(s, index, goal) {
  if (!Number.isInteger(goal) || !metrics[goal]) throw Error("Ungültiges Ziel");
  const next = advance(s, index);
  next.history.at(-1).goal = goal;
  return next;
}

export function encode(s) {
  return JSON.stringify([
    s.sector,
    s.role,
    s.history.map((h) => [h.index, h.goal]),
    s.answers || [],
  ]);
}

// Never display arbitrary strings or trust scores from storage.
export function decode(raw) {
  const [sector, role, steps, answers] = JSON.parse(raw);
  if (
    !Array.isArray(steps) ||
    steps.length > 12 ||
    !Array.isArray(answers) ||
    answers.length > 3 ||
    answers.some((n) => n !== 0 && n !== 1)
  )
    throw Error("Ungültiger Spielstand");
  const state = steps.reduce(
    (s, [index, goal]) => decide(s, index, goal),
    start(sector, role),
  );
  if (answers.length && !outcomes.includes(state.stage))
    throw Error("Verfrühte Auswertung");
  return { ...state, answers };
}

import {
  roles,
  sectors,
  metrics,
  phases,
  percent,
  outcomes,
  start,
  scene,
  decide,
  questions,
  phaseQuestion,
  aligned,
  encode,
  decode,
} from "./model.js";

const main = document.querySelector("main");
const storage = document.querySelector("#storage");
const sound = document.querySelector("#audio");
const key = "tarif-simulator:1";
const goals = [
  "Zufriedenheit erhöhen",
  "Gespräche fördern",
  "Belastung senken",
  "Mitglieder mobilisieren",
  "Fortschritt erzielen",
  "Vertrauen stärken",
];
let state,
  saved,
  sector = 0,
  audio;
let enabled = false;

try {
  const raw = localStorage.getItem(key);
  if (raw) saved = decode(raw);
} catch {
  storage.textContent = "Kein lesbarer Spielstand. Du kannst trotzdem spielen.";
}

function save() {
  saved = state;
  try {
    if (state) localStorage.setItem(key, encode(state));
    else localStorage.removeItem(key);
    storage.textContent = state ? "Auf diesem Gerät gespeichert." : "";
  } catch {
    storage.textContent =
      "Lokaler Speicher nicht verfügbar. Änderungen gelten nur bis zum Verlassen der Seite.";
  }
}

function chime() {
  if (!enabled) return;
  try {
    audio ??= new AudioContext();
    const tone = audio.createOscillator(),
      gain = audio.createGain();
    tone.frequency.value = state?.stage === "deal" ? 740 : 520;
    gain.gain.value = 0.045;
    gain.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + 0.17);
    tone.connect(gain).connect(audio.destination);
    tone.start();
    tone.stop(audio.currentTime + 0.18);
  } catch {
    sound.disabled = true;
    sound.textContent = "Kein Ton verfügbar";
    enabled = false;
  }
}
sound.onclick = () => {
  enabled = !enabled;
  sound.textContent = enabled ? "Ton an" : "Ton aus";
  chime();
  sound.setAttribute("aria-pressed", enabled);
};

const icons = [
  '<circle cx="24" cy="15" r="8"/><path d="M7 41v-4a17 12 0 0 1 34 0v4M17 26l7 8 7-8"/>',
  '<path d="M6 17h10L40 7v30L16 27H6zM16 17v10l5 14h-8L9 27M33 11v22"/>',
  '<rect x="4" y="13" width="40" height="28" rx="5"/><path d="M16 13V7h16v6M4 23q20 9 40 0M24 24v7"/>',
];
function toni(message, tip) {
  return `<aside class="${state?.stage === "deal" ? "celebrate" : state?.stage === "failed" ? "reflect" : ""}"><img src="./simulator/toni.svg" alt="" width="88" height="88">
    <div><b>Tarif Toni</b><p>${message}</p>
    <details class="toni-help">
      <summary>Toni fragen</summary>
      ${tip ? `<p>${tip}</p><button type="button" data-question>${phaseQuestion(state.stage)}</button>` : ""}
      <form id="toniForm">
        <label for="toniInput">Deine Frage</label>
        <div class="toni-field">
          <input id="toniInput" maxlength="240" autocomplete="off" placeholder="Was ist eine Schlichtung?" aria-describedby="toniNotice" required>
          <button type="submit" class="primary">Fragen</button>
        </div>
      </form>
      <p id="reply" role="status" aria-atomic="true"></p>
      <div class="toni-links"></div>
      <div class="toni-choices"></div>
      <small id="toniNotice">Fragen bleiben auf diesem Gerät. Externe Quellen brauchen Internet. Keine Rechtsberatung.</small>
    </details></div></aside>`;
}

function intro() {
  const x = sectors[sector];
  return `<div class="intro"><div class="hero-copy">
    <div class="label">Tarifrunde verstehen · 1.0</div>
    <h1 tabindex="-1">Tarifverhandlungs-<wbr>Simulator</h1>
    <p>Ein Betrieb, drei Perspektiven. Was ist dir eine Einigung wert?</p></div></div>
    ${
      saved
        ? `<section class="resume"><b>${sectors[saved.sector].site} · ${roles[saved.role][0]}</b>
    <button class="primary" data-action="resume">${saved.answers?.length === 3 ? "Auswertung öffnen" : "Fortsetzen"}</button>
    <button data-action="clear">Runde löschen</button></section>`
        : ""
    }
    <section class="scenario">
      <div class="label">01 &nbsp; Branche wählen</div>
      <div class="tabs">${sectors.map((item, i) => `<button data-sector="${i}" aria-pressed="${sector === i}">${item.name}</button>`).join("")}</div>
      <div aria-live="polite"><h2>${x.site}</h2><p>${x.story}</p></div>
    </section>
    <div class="label">02 &nbsp; Mit einer Rolle starten</div>
    <div class="roles">${roles
      .map(
        ([name, desc], i) => `<button data-role="${i}">
      <span class="icon"><svg viewBox="0 0 48 48" aria-hidden="true">${icons[i]}</svg></span>
      <strong>${name}</strong><span>${desc}</span><b>Runde starten →</b></button>`,
      )
      .join("")}</div>
    ${toni("Ich begleite dich durch die Runde. Du setzt vor jedem Zug ein Ziel. Wir schauen danach gemeinsam, wie deine Entscheidung gewirkt hat. Die Hilfe funktioniert auch offline.")}`;
}

const signed = (n) => (n > 0 ? "+" + n : String(n));
function dashboard() {
  const last = state.history.at(-1);
  return `<section class="stats"><h2>Stimmungsbild</h2>
    <div class="meters">${metrics
      .map(
        (
          name,
          i,
        ) => `<div><div class="row"><span>${name}</span><b>${state.values[i]} ${last ? `<small>(${signed(last.delta[i])})</small>` : ""}</b></div>
      <div class="track"><div style="width:${state.values[i]}%"></div></div></div>`,
      )
      .join("")}</div>
    <small>Unterrichtsmodell · 0 bis 100<br>In Klammern steht die letzte Änderung. Mehr Belastung bedeutet mehr Kostendruck.</small>
    <details><summary>Deine Rolle</summary>${roles[state.role][1]}</details></section>`;
}
function play(current) {
  const last = state.history.at(-1);
  const x = sectors[state.sector];
  return `<section><div class="label">Zug ${state.history.length + 1} · ${phases[current.phase]}</div>
    <h1 tabindex="-1">${current.title}</h1>
    ${current.phase === 0 ? `<p>${x.story}</p>` : ""}
    <p>${current.text}</p>
    ${current.phase >= 2 ? `<div class="terms">Forderung <b>${percent(state.ask)}</b> · Letztes festes Angebot <b>${percent(state.bid)}</b>${state.extra ? " · " + x.extra : ""}</div>` : ""}
    <label for="goal">Mein Ziel für diesen Zug</label>
    <select id="goal"><option value="">Ziel wählen …</option>${goals.map((goal, i) => `<option value="${i}">${goal}</option>`).join("")}</select>
    <div class="options">${current.options.map((o, i) => `<button data-index="${i}" disabled><span>${"ABC"[i]}</span>${o.title}</button>`).join("")}</div>
    </section>
    ${toni(last ? last.effect + " " + feedback(last) : "Überlege, wessen Interessen du vertrittst. Du beeinflusst die Reaktion der anderen Seite, kannst sie aber nicht bestimmen.", current.tip)}`;
}

function feedback(h) {
  return `Ziel „${goals[h.goal]}“ ${aligned(h) ? "erreicht" : "verfehlt"} (${signed(h.delta[h.goal])}).`;
}
function result() {
  const x = sectors[state.sector];
  const deal = state.stage === "deal";
  const answers = state.answers || [];
  const quiz = questions(state);
  const correct = quiz.filter((q, i) => q[3] === answers[i]).length;
  const hits = state.history.filter(aligned).length;
  const example = state.history.find((h) => !aligned(h)) || state.history[0];
  const complete = answers.length === quiz.length;
  const indicator = [0, 3, 2][state.role];
  const difference = state.values[indicator] - x.initial[indicator];
  const reflection = [
    "Wie erklärst du dem Team die Folgen für sein Einkommen?",
    "Welche Interessen der Mitglieder blieben offen?",
    "Wie wirkt sich das Ergebnis auf Personalbindung und Budget aus?",
  ][state.role];
  const q = quiz[answers.length];
  return `<section class="result ${deal ? "deal" : "failed"}">
    <div class="label">Ergebnis · ${state.history.length} Entscheidungen</div>
    <h1 tabindex="-1">${deal ? "+" + percent(state.bid) + " für zwölf Monate" : "Keine Einigung"}</h1>
    <p>${state.history.at(-1).effect} ${!deal ? "Die letzte Forderung lag bei " + percent(state.ask) + ", das letzte feste Angebot bei " + percent(state.bid) + ". Die Tarifnormen wirken im Modell nach." : ""} ${deal && state.extra ? "Vereinbart ist zudem die Paketregelung „" + x.extra + "“." : ""}</p>
    ${
      complete
        ? `<div class="terms"><b>${correct}/3</b> Fachfragen richtig · <b>${hits}/${state.history.length}</b> Ziele erreicht</div>
      <p>Die Zielquote zeigt, wie oft sich dein gewählter Wert in die gewünschte Richtung bewegt hat. Auch ein verfehltes Ziel kann ein sinnvoller Kompromiss sein.</p>
      <button class="primary" data-action="home">Andere Rolle spielen</button>`
        : `<h2>Fachcheck · ${answers.length + 1}/3</h2><p>${q[0]}</p><div class="options">${[0, 1].map((i) => `<button data-answer="${i}">${q[i + 1]}</button>`).join("")}</div>`
    }
    ${answers.map((answer, i) => {
      const right = quiz[i][3] === answer;
      return `<p class="answer ${right ? "correct" : "review"}"><b>${right ? "Richtig" : "Noch einmal prüfen"} · ${quiz[i][0]}</b><br>Deine Antwort war „${quiz[i][answer + 1]}“. ${quiz[i][4]}</p>`;
    }).join("")}
    </section>
    ${toni(complete ? `Als ${roles[state.role][0]} hast du „${example.choice}“ gewählt. ${feedback(example)} ${metrics[indicator]} lag zu Beginn bei ${x.initial[indicator]} und liegt jetzt bei ${state.values[indicator]} (${signed(difference)}). ${reflection} ${correct === 3 ? "Alle drei Fachfragen hast du richtig eingeordnet." : "Schau dir besonders diese Frage an – " + quiz.find((q, i) => q[3] !== answers[i])[0]}` : feedback(state.history.at(-1)) + " Prüfe jetzt dein Fachwissen. Der Lohn entscheidet nicht über deine Bewertung.")}`;
}
function journal() {
  if (!state.history.length) return "";
  return `<section class="log"><h2>Dein Verlauf</h2>${state.history
    .map(
      (h, i) => `<details ${outcomes.includes(state.stage) ? "open" : ""}>
    <summary>${i + 1} · ${h.title}</summary>
    <b>${h.choice}</b><p>${h.effect} ${feedback(h)}</p>
    <small>${metrics.map((m, i) => m + " " + signed(h.delta[i])).join(" · ")}</small>
    <h3>Alternativen</h3><ul>${h.alternatives.map((t) => `<li>${t}</li>`).join("")}</ul></details>`,
    )
    .join("")}</section>`;
}
function game() {
  const end = outcomes.includes(state.stage);
  const current = end ? null : scene(state);
  return `<div class="top"><b>${sectors[state.sector].site} · ${roles[state.role][0]}</b><button data-action="home">Zur Auswahl</button></div>
    <ol>${phases.map((p, i) => `<li ${(current?.phase ?? 4) === i ? 'aria-current="step"' : ""}>${p}</li>`).join("")}</ol>
    <div class="layout"><div>${end ? result() : play(current)}</div>${dashboard()}</div>
    ${journal()}`;
}
function render(focus = "h1") {

  main.innerHTML = state ? game() : intro();
  if (focus) main.querySelector(focus).focus({ preventScroll: true });
  if (focus === "h1") window.scrollTo(0, 0);
}

function ask(question) {
  const reply = main.querySelector("#reply");
  const input = main.querySelector("#toniInput");
  window.ToniWissen.display(
    window.ToniWissen.answer(question, true),
    reply,
    main.querySelector(".toni-links"),
    main.querySelector(".toni-choices"),
    ask,
  );
  input.value = "";
  input.focus({ preventScroll: true });
  reply.scrollIntoView({ block: "nearest" });
}

main.addEventListener("submit", event => {
  if (event.target.id !== "toniForm") return;
  event.preventDefault();
  ask(main.querySelector("#toniInput").value);
});
main.addEventListener("keydown", event => {
  const help = event.target.closest(".toni-help");
  if (event.key === "Escape" && help?.open) {
    help.open = false;
    help.querySelector("summary").focus();
  }
});
main.onchange = (event) => {
  if (event.target.id === "goal") {
    for (const button of main.querySelectorAll("[data-index]"))
      button.disabled = !event.target.value;
  }
};
main.onclick = (event) => {
  const button = event.target.closest("button");
  if (!button || button.disabled) return;
  const d = button.dataset;
  if (d.question !== undefined) return ask(button.textContent);
  if (d.sector !== undefined) {
    sector = +d.sector;
    return render('[data-sector="' + sector + '"]');
  }
  if (d.action === "home") {
    sector = state.sector;
    state = null;
  } else if (d.action === "resume") state = saved;
  else {
    if (d.action === "clear") {
      if (!confirm("Gespeicherte Runde löschen?")) return;
      state = null;
    } else if (d.role !== undefined) {
      if (
        saved &&
        !confirm("Neue Runde starten und den bisherigen Spielstand ersetzen?")
      )
        return;
      state = start(sector, +d.role);
    } else if (d.index !== undefined)
      state = decide(state, +d.index, +document.querySelector("#goal").value);
    else if (d.answer !== undefined)
      state = { ...state, answers: [...(state.answers || []), +d.answer] };
    else return;
    save();
  }
  chime();
  render();
};
render(null);
if (
  "serviceWorker" in navigator &&
  window.isSecureContext &&
  !window.Capacitor
) {
  navigator.serviceWorker.register("./service-worker.js").catch(() => {});
}

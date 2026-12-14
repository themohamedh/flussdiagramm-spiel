import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import vm from "node:vm";
import { phaseQuestion } from "../simulator/model.js";

const window = {};
vm.runInNewContext(readFileSync(new URL("../toni-wissen.js", import.meta.url), "utf8"), { window });
const { answer, topics } = window.ToniWissen;

test("Each topic can be selected by name and has a checked source host", () => {
  const hosts = new Set(["www.gesetze-im-internet.de", "www.bmas.de", "www.bundesarbeitsgericht.de",
    "www.igmetall.de", "www.bpb.de"]);
  for (const topic of topics) {
    assert.equal(answer(topic.title, true), topic, topic.title);
    assert.ok(topic.sources.length);
    for (const source of topic.sources) {
      if (topic.kind === "Spielmodell") {
        assert.equal(source.url, "./simulator.html#modell");
        continue;
      }
      const url = new URL(source.url);
      assert.equal(url.protocol, "https:");
      assert.ok(hosts.has(url.hostname) && source.label);
    }
  }
});

for (const [stage, fact, link] of [
  ["expiry", /relative Friedenspflicht/, /1-AZR-160-14/],
  ["demand", /Tarifkommissionen/, /igmetall/],
  ["round", /mehrere Termine/, /igmetall/],
  ["counter", /Schriftform/, /tvg\/__1/],
  ["conflict", /kurze Arbeitsniederlegung/, /igmetall/],
  ["warning", /kurze Arbeitsniederlegung/, /igmetall/],
  ["strike", /Erzwingungsstreik/, /1-AZR-160-14/],
  ["vote", /75 Prozent/, /igmetall/],
  ["mediation", /neutrale Person/, /schlichtung/]
]) {
  test("Simulator phase " + stage + " uses the curated answer", () => {
    const result = answer(phaseQuestion(stage), true);
    assert.match(result.text, fact);
    assert.match(result.sources[0].url, link);
  });
}

test("Only defined topics receive answers, unrelated and ambiguous requests are clarified", () => {
  for (const question of ["Wetter?", "Darf ich morgen streiken?", "Streik oder Warnstreik?", "Busstreik",
    "Schlichtung und Urabstimmung", "Streikgeld?", "Tarifvertrag und Urlaubstage", "Wie hoch ist mein Lohn?"]) {
    const result = answer(question);
    assert.equal(result.sources.length, 0, question);
    assert.ok(result.choices.length, question);
  }
  assert.equal(answer("Warnstreik und Streik").choices.length, 2);
  assert.match(answer("Was ist eine Aussperrung?").text, /Arbeitgeberseite/);
  assert.match(answer("Wann endet die Friedenspflicht?").text, /Laufzeit/);
  assert.match(answer("Was bedeutet Nachwirkung?").sources[0].url, /tvg\/__4/);
  assert.match(answer("Betriebsrat").sources[0].url, /betrvg\/__74/);
});

test("Common questions keep law, union practice and fictional scoring distinct", () => {
  assert.equal(answer("Wer darf einen Tarifvertrag abschließen?").title, "Tarifparteien");
  assert.equal(answer("Für wen gilt der Tarifvertrag?").title, "Tarifbindung");
  assert.equal(answer("Was gilt nach Ablauf des Tarifvertrags?").title, "Nachwirkung");
  assert.match(answer("Was ist der Unterschied zwischen Warnstreik und Streik?").text, /Erzwingungsstreik/);
  assert.equal(answer("Warum 75 %?").kind, "Praxis der IG Metall");
  assert.equal(answer("Spielregeln", true).kind, "Spielmodell");
  assert.equal(answer("Spielregeln").sources.length, 0);
});

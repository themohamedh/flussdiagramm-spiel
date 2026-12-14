import { test, expect } from "@playwright/test";

function trackUnexpectedRequests(page) {
  const requests = [];
  page.on("request", request => {
    if (request.method() !== "GET" || ["xhr", "fetch"].includes(request.resourceType()) ||
        !request.url().startsWith("http://127.0.0.1:4173/")) requests.push(request.url());
  });
  return requests;
}

for (const path of ["/", "/Flussdiagramm/"]) {
  test("Lokale Fragen, Auswahl und Prüfungsgrenze " + path, async ({ page, isMobile }) => {
    const requests = trackUnexpectedRequests(page);
    await page.goto(path);
    const open = page.locator("#toniOpenBtn:visible, .t-open-chat:visible");
    if (isMobile) await open.tap();
    else await open.press("Enter");
    const input = page.locator(".tarif-toni__input");
    const answer = page.locator(".tarif-toni__answer");
    const ask = async question => {
      await input.fill(question);
      await input.press("Enter");
    };
    await expect(input).toBeFocused();
    await page.locator(".t-why").click();
    await expect(answer).toContainText("Setze zuerst");
    await ask("Was ist ein Betriebsrat?");
    await expect(answer).toContainText("Arbeitskampfmaßnahmen");
    await expect(page.locator(".tarif-toni__source a").first()).toHaveAttribute("href", /betrvg\/__74/);
    await ask("Streik oder Warnstreik?");
    await expect(page.locator(".t-choices button")).toHaveCount(2);
    await page.locator(".t-choices button").getByText("Warnstreik", { exact: true }).click();
    await expect(answer).toContainText("kurze Arbeitsniederlegung");
    await ask("Wie spät ist es?");
    await expect(answer).toContainText("keine eindeutige Antwort");
    await expect(page.locator("#toniDock a")).toHaveCount(0);
    await page.locator('[data-card-id="c2"]').click();
    await ask("Warum passt das nicht?");
    await expect(answer).toContainText("Warnstreiks");
    await page.locator('[data-key="s3"]').click();
    await ask("Warum passt das nicht?");
    await expect(answer).toContainText("kein Verhandlungstermin");
    await ask("Warum passt der Warnstreik nicht in Feld 3?");
    await expect(answer).toContainText("kein Verhandlungstermin");
    await page.locator('[data-card-id="c3"]').click();
    await page.locator('[data-key="s3"]').click();
    await page.locator(".t-why").click();
    await expect(answer).toContainText("Verhandlungsrunde“ passt.");
    await ask("Warum passt der Streik nicht?");
    await expect(answer).toContainText("Welche Zuordnung");
    await ask("Warum passt das in Feld 3?");
    await expect(answer).toContainText("Verhandlungsrunde“ passt.");
    await ask("Warum passt das in Feld 2 und Feld 3?");
    await expect(answer).toContainText("Welche Zuordnung");
    await page.locator('[data-card-id="c1"]').click();
    await page.locator('[data-key="s1"]').click();
    await page.selectOption(".t-placement", "s3");
    await page.locator(".t-why").click();
    await expect(answer).toContainText("Feld 3");
    await page.locator('[data-key="s3"]').click();
    await expect(answer).not.toContainText("Verhandlungsrunde");
    await ask("Nachwirkung");
    await input.fill("Entwurf");
    await page.locator("#modeExamBtn").click();
    await expect(input).toHaveValue("");
    await expect(input).toBeHidden();
    await expect(page.locator("#toniDock a, #toniDock option, .t-choices button")).toHaveCount(0);
    await expect(answer).toContainText("Prüfungsmodus");
    await page.locator("#modeLearnBtn").click();
    await expect(answer).not.toContainText(/Entwurf|Nachwirkung/);
    expect(requests).toEqual([]);
  });

  test("Spielauswertung und Musterlösung lassen Toni in der Prüfung gesperrt " + path, async ({ page }) => {
    const requests = trackUnexpectedRequests(page);
    await page.goto(path);
    await page.locator("#modeExamBtn").click();
    await page.locator("#toniOpenBtn:visible, .t-open-chat:visible").click();
    const dock = page.locator("#toniDock");
    const checkToni = async () => {
      // Exercise the guards even if the hidden controls are triggered directly.
      expect(await dock.evaluate(el => {
        el.querySelector(".tarif-toni__input").value = "Was ist ein Warnstreik?";
        el.querySelector("form").requestSubmit();
        el.querySelectorAll(".t-actions button").forEach(button => button.click());
        return window.getToniRound();
      })).toBeNull();
      await expect(dock.locator(".t-actions, form").filter({ visible: true })).toHaveCount(0);
      await expect(dock.locator("option, a, .t-choices button")).toHaveCount(0);
      await expect(dock.locator(".t-question")).toBeEmpty();
      await expect(dock.locator(".tarif-toni__answer")).toContainText("Im Prüfungsmodus");
      await expect(dock.locator(".tarif-toni__bubble")).toContainText("bleibe ich neutral");
      expect(requests).toEqual([]);
    };
    const fill = (first, last, swap) => page.evaluate(({ first, last, swap }) => {
      for (let i = first; i <= last; i++) {
        const card = swap && i <= 2 ? 3 - i : i;
        document.querySelector('[data-card-id="c' + card + '"]').click();
        document.querySelector('[data-key="s' + i + '"]').click();
      }
    }, { first, last, swap });
    const explanations = ".slot-learning-btn:not([hidden]), [data-info-key]:not([hidden])";
    const prematureFeedback = page.locator(
      ".slot.correct, .slot.wrong, .slot.try-again-shake, .connector.correct, #feedback details, " + explanations
    );
    await fill(1, 14, true);
    await page.locator("#checkBtn").click();
    await expect(page.locator("#solveBtn")).toBeDisabled();
    await expect(prematureFeedback).toHaveCount(0);
    await checkToni();

    await fill(15, 15, false);
    await expect(page.locator("#solveBtn")).toBeEnabled();
    await expect(prematureFeedback).toHaveCount(0);
    await checkToni();
    await page.locator("#checkBtn").click();
    await expect(page.locator(".slot.wrong")).toHaveCount(2);
    await expect(page.locator(".slot.correct")).toHaveCount(13);
    await expect(page.locator("#feedback details li")).toHaveCount(2);
    await expect(page.locator(explanations)).toHaveCount(0);
    await checkToni();

    await page.locator("#solveBtn").click();
    await expect(page.locator(".slot.correct")).toHaveCount(15);
    await expect(page.locator(".connector.correct").first()).toBeAttached();
    await expect(page.locator("#finalOverlay")).toBeHidden();
    for (const selector of ['[data-slot-key="s1"]', '[data-info-key="streik"]']) {
      await page.locator(selector).click();
      await expect(page.locator("#infoPopup")).toBeVisible();
      await page.locator("#closeInfoBtn").click();
    }
    await checkToni();

    await page.locator("#resetBtn").click();
    await fill(1, 15, false);
    await page.locator("#checkBtn").click();
    await expect(page.locator("#learningSummary")).toContainText("alle Zuordnungen korrekt");
    await expect(page.locator("#mistakeAnalysis")).toContainText("Keine fehlerhaften Stationen");
    await page.keyboard.press("Escape");
    await expect(page.locator(".slot-learning-btn:not([hidden])")).toHaveCount(15);
    await checkToni();
  });

  test("Alle 15 Karten jeweils passend und unpassend " + path, async ({ page }) => {
    await page.goto(path);
    await page.locator("#toniOpenBtn:visible, .t-open-chat:visible").click();
    const results = await page.evaluate(() => {
      const output = [];
      for (let i = 1; i <= 15; i++) {
        for (const field of [i % 15 + 1, i]) {
          const slot = document.querySelector('[data-key="s' + field + '"]');
          const card = document.querySelector('[data-card-id="c' + i + '"]');
          card.click();
          slot.click();
          document.querySelector(".t-why").click();
          const answer = document.querySelector(".tarif-toni__answer").textContent;
          const note = window.TARIFF_FLOW_ERROR_FEEDBACK["s" + field];
          output.push({
            label: answer.includes(card.textContent.trim()),
            verdict: answer.includes(i === field ? "“ passt." : "“ passt nicht."),
            reason: answer.includes(note.contrasts?.["c" + i] || note.reason),
            link: document.querySelector(".tarif-toni__source a")?.href === note.source.url
          });
          slot.click();
        }
      }
      return output;
    });
    expect(results).toEqual(Array(30).fill({ label: true, verdict: true, reason: true, link: true }));
  });
}

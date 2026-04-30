import { expect } from "@playwright/test";
import { createBdd } from "playwright-bdd";
import { PlaywrightHomePage } from "../pages/PlaywrightHomePage";

/**
 * Ab playwright-bdd v8 kommen Given/When/Then aus createBdd().
 * Das ermöglicht typsichere Fixtures und bessere IDE-Unterstützung.
 */
const { Given, When, Then } = createBdd();

// ── GIVEN ────────────────────────────────────────────────

Given("ich die Playwright-Startseite öffne", async ({ page }) => {
  const startseite = new PlaywrightHomePage(page);
  await startseite.besuchen();
  // { page } wird automatisch von Playwright injiziert (Fixture Injection)
  // Du musst den Browser nicht selbst öffnen oder schließen
});

// ── WHEN ─────────────────────────────────────────────────

When("ich auf {string} klicke", async ({ page }, linkText: string) => {
  // {string} ist ein Cucumber-Ausdruck:
  // Er matcht den Text in Anführungszeichen aus der .feature-Datei
  // und übergibt ihn hier als Parameter linkText
  const startseite = new PlaywrightHomePage(page);
  await startseite.linkKlicken(linkText);
});

// ── THEN ─────────────────────────────────────────────────

// Then(
//   "sehe ich den Seitentitel {string}",
//   async ({ page }, erwarteterTitel: string) => {
//     // toContainText() wartet automatisch, bis der Text erscheint (auto-wait)
//     // Kein manuelles "sleep" oder "wait" nötig
//     await expect(page.locator("h1")).toContainText(erwarteterTitel);
//   }
// );

Then("ist die Seite erfolgreich geladen", async ({ page }) => {
  // Prüft: eine h1 existiert und ist sichtbar – egal welcher Text drin steht
  await expect(page.locator("h1")).toBeVisible();
});

Then("enthält die URL {string}", async ({ page }, teilUrl: string) => {
  await expect(page).toHaveURL(new RegExp(teilUrl));
});
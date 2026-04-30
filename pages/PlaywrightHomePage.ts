import { Page, Locator } from "@playwright/test";

/**
 * Page Object Model (POM) für die Playwright-Startseite.
 *
 * Ein POM kapselt alle Interaktionen mit einer Seite an einem Ort.
 * Vorteile:
 *   - Selektoren nur einmal pflegen
 *   - Tests bleiben schlank und lesbar
 *   - Bei UI-Änderungen nur diese Datei anpassen
 */
export class PlaywrightHomePage {
  readonly heading: Locator;

  constructor(private readonly page: Page) {
    this.heading = page.locator("h1");
  }

  /** Öffnet die Startseite (baseURL aus playwright.config.ts) */
  async besuchen(): Promise<void> {
    await this.page.goto("/");
  }

  /** Klickt einen Link anhand seines sichtbaren Textes */
  async linkKlicken(linkText: string): Promise<void> {
    await this.page.getByRole("link", { name: linkText, exact: true }).click();
  }
}